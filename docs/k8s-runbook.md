# Kubernetes runbook

How to run Mushpoint on Kubernetes with the manifests in [`deploy/k8s/`](../deploy/k8s): locally
on [k3d](https://k3d.io/) (k3s in Docker), and later on a shared k3s or DigitalOcean (DOKS)
cluster. Also how to operate it: roll out, roll back, scale, rotate secrets, tear down. The
database, auth and image storage stay on Supabase; nothing stateful runs in the cluster.

> **Status:** the local k3d walkthrough below ran end to end on 2026-12-09 (see
> [Verification log](#verification-log)). Production (`overlays/prod`) has not been deployed yet.

## Who owns what

The cluster is shared by several apps and run by its own owner. This repo ships only what
belongs to Mushpoint, all inside the `mushpoint` namespace.

| The app (this repo) | The cluster owner |
| --- | --- |
| Deployments, Services, the `HTTPRoute`, ConfigMaps | Installing k3s or DOKS, upgrades, nodes |
| The `api-secrets` Secret's contents | A Gateway API controller (Traefik) and its `GatewayClass` |
| Image tags per environment | The shared Gateway `public` in namespace `gateway`, its HTTPS listener |
| Migrations (run by the API pods) | cert-manager and the TLS certificate for each app's hostname |
| | Passing the real client address through (see [Client IP](#client-ip)) |

The convention every app relies on: **one Gateway named `public` in namespace `gateway`**,
accepting routes from all namespaces. An app attaches to it with an `HTTPRoute` that names its
hostname. [`deploy/local-cluster/`](../deploy/local-cluster) has the cluster-side pieces for k3d
only, so the app can be run without a cluster owner.

## Layout

```
deploy/
  k8s/
    base/                 everything Mushpoint runs, the same in every environment
    overlays/local/       k3d: local image tags, mushpoint.localhost
    overlays/prod/        GHCR images by git SHA, the real hostname
  local-cluster/          k3d only, cluster-side: cluster config, Traefik Gateway API, Gateway
  secret.example.yaml     shape of the api-secrets Secret (never applied)
```

Kustomize (built into kubectl as `kubectl apply -k`) combines `base/` with one overlay. An
overlay changes only what differs: image tags, the hostname, the Supabase project, the web config.

| In `base/` | What it is |
| --- | --- |
| `namespace.yaml` | The `mushpoint` namespace, with Pod Security `restricted` enforced: the API server refuses pods that run as root, can escalate privileges, keep capabilities or skip seccomp. |
| `networkpolicy.yaml` | Default deny in and out, then: DNS for every pod; in from the gateway's proxy only; out from the API to ports 5432, 6543 and 443 only. See [Network policies](#network-policies). |
| `pdb.yaml` | PodDisruptionBudgets: a node drain or cluster upgrade keeps at least one API and one web pod running. |
| `limits.yaml` | ResourceQuota (what the namespace may take from the shared cluster: 10 pods, 1 CPU and 1 Gi memory requested, 2 Gi limits, no LoadBalancer or NodePort Services) and LimitRange (defaults for containers that set no resources). |
| `kustomization.yaml` | Lists the files below and generates `api-config` (`PORT`, `TRUST_PROXY=1`, `LOG_LEVEL`, `DB_POOL_MAX=5`). |
| `api-deployment.yaml` | 2 API pods. An init container runs migrations first (see [Migrations](#migrations)). Liveness `GET /api/healthz` (process up), readiness `GET /api/readyz` (database reachable). Rolling update with no unavailable pods; a 5 s `preStop` sleep, then the API drains for up to 20 s inside a 30 s grace period. Non-root, read-only root filesystem, all capabilities dropped, no Kubernetes API token mounted. Replicas prefer different nodes (soft rule: a single node still runs both, and a rollout can leave them together until the next reschedule). |
| `api-service.yaml`, `web-service.yaml` | Cluster-internal port 80 to each Deployment's `http` port. |
| `web-deployment.yaml` | 2 nginx pods serving the static build, `config.json` mounted from `web-config`. Same hardening as the API; `/tmp` is the only writable path. |
| `httproute.yaml` | Attaches to the shared Gateway for this app's hostname. One origin: `/api` to the API, `/` to the SPA, so no CORS. |

| In each overlay | What it is |
| --- | --- |
| `kustomization.yaml` | Image tags, hostname. |
| `api.env` | `SUPABASE_URL` for the API. **Gitignored**: copy `api.example.env` and fill it in. |
| `config.json` | The SPA's runtime config (API path, Supabase URL, publishable key). Every browser downloads it, so nothing in it is secret, but it stays out of git by choice. **Gitignored**: copy `config.example.json` and fill it in. |
| `supabase-ca.crt` | Supabase's CA certificate, you add it (see [Database connection](#database-connection)). Public, so it is committed. |

ConfigMaps generated from these files get a hash of their contents in their name, and the
Deployments' references follow it. Changing `config.json` or an `api-config` value therefore
rolls the pods on the next apply; no manual restart.

Not in the manifests: rate limiting and body-size limits at the edge. The API enforces both itself
(600 requests/min per IP per pod, 5 MB uploads, 1 MB JSON). A gateway-wide limit, if wanted, is
the cluster owner's (for example a Traefik `RateLimit` middleware).

## Prerequisites

Docker, [k3d](https://k3d.io/#installation) and kubectl. A Supabase project, set up as in the
root README.

Docker must use **cgroup v2** (`docker info --format "{{.CgroupVersion}}"` prints `2`): from
Kubernetes 1.35 the kubelet refuses cgroup v1, and `k3d cluster create` then hangs waiting for a
server that has exited. Current Docker Desktop on WSL2 uses v2; very old versions (4.13) report
v1 and need updating.

## Database connection

### Local option: the dev compose database

For a first k3d run that cannot touch Supabase's database, point both URLs at the dev Postgres
from `server/docker-compose.yml` (start it with `npm run db:up` in `server/`). Pods reach your
machine as `host.k3d.internal`:

```
MIGRATE_DATABASE_URL=postgres://postgres:postgres@host.k3d.internal:54329/postgres
DATABASE_URL=postgres://mushpoint_app:mushpoint_app@host.k3d.internal:54329/postgres
MUSHPOINT_APP_PASSWORD=mushpoint_app
```

No TLS is needed: `host.k3d.internal` counts as local, like `localhost`. Sign-in and image
storage still use the Supabase project in the overlay. Switch to Supabase below when you want to
test the production-style connection.

### Supabase

The API reaches Supabase Postgres over the internet, so the connection must be encrypted and the
server verified. The API and the migrations refuse to start when a non-local database URL lacks
`sslmode=verify-full`.

1. **Use the pooler host.** `db.<ref>.supabase.co` is IPv6-only unless the project has the IPv4
   add-on, and most clusters (k3d, k3s on a VPS, DigitalOcean) have no IPv6 egress. Use the
   Supavisor pooler from the dashboard (Connect > Method), host
   `aws-0-<region>.pooler.supabase.com` (or `aws-1-…`), with the user written as
   `<role>.<project-ref>`, for example `mushpoint_app.abcdefgh`:
   - `DATABASE_URL`: **transaction** pooler, port 6543. Each request is one transaction and its
     user setting and lock are transaction-local (`server/src/db/scope.ts`), so connections can
     be shared between transactions, and pods can be added without running out of them.
   - `MIGRATE_DATABASE_URL`: the same **transaction** pooler, port 6543, as the owner
     (`postgres.<ref>`). A migration run is one transaction with a transaction-scoped lock, so
     it needs no session. (The session pooler on 5432 also works in principle, but on
     2026-12-09 it reset every connection after ~20 s for this project while 6543 worked.)
   - The dashboard's string always shows the `postgres` user and no `sslmode`; change the user
     for `DATABASE_URL`, and percent-encode special characters in passwords (`@` is `%40`).
2. **Get Supabase's CA certificate.** Dashboard > Database settings > SSL configuration >
   Download certificate. Save it as `supabase-ca.crt` in the overlay
   (`deploy/k8s/overlays/local/` or `prod/`). It is public. Rendering fails until it exists.
   The current one is `Supabase Root 2021 CA`, valid until 2031-04-26; replace it before then.
3. **Point both URLs at it.** Append
   `?sslmode=verify-full&sslrootcert=/etc/mushpoint/supabase-ca.crt` to `DATABASE_URL` and
   `MIGRATE_DATABASE_URL` in `deploy/api-secrets.env` (shape in `../secret.example.yaml`).
4. **Enforce SSL on the server too.** Database settings > SSL configuration > Enforce SSL on
   incoming connections, on every project. The API's `verify-full` covers only the API; this makes
   Postgres refuse plaintext from any client (psql, GUIs, scripts).
5. **Size the pool.** Each API pod opens up to `DB_POOL_MAX` client connections (5) to the
   transaction pooler, which shares a smaller set of Postgres connections among them; the
   client limit (Database > Connection pooling) is in the hundreds. Each running migration
   holds one Postgres connection for its transaction.

`sslmode=require` is refused on purpose: node-pg treats it as `verify-full` today but will switch
to libpq's meaning (encrypt, verify nothing) in its next major version.

## Bring it up locally (k3d)

Run from the repo root.

```sh
# 1. Cluster (cluster-owner work, done here by you)
k3d cluster create --config deploy/local-cluster/k3d-config.yaml
# Turn on Traefik's Gateway API support; k3s redeploys Traefik with it.
kubectl apply -f deploy/local-cluster/traefik-gateway-api.yaml
# k3s ships the Gateway API types; Traefik registers the `traefik` GatewayClass.
kubectl wait --for=condition=Accepted gatewayclass/traefik --timeout=180s
kubectl apply -f deploy/local-cluster/gateway.yaml

# 2. Images: build locally and copy them into the cluster (no registry needed)
docker build -t mushpoint-api:local server
docker build -t mushpoint-web:local app
k3d image import mushpoint-api:local mushpoint-web:local -c mushpoint

# 3. Config and secrets
# In deploy/k8s/overlays/local/: copy api.example.env to api.env and config.example.json to
# config.json, fill both in (gitignored). supabase-ca.crt is already there.
kubectl apply -f deploy/k8s/base/namespace.yaml
# deploy/api-secrets.env is gitignored; one KEY=value per line, keys as in secret.example.yaml.
kubectl -n mushpoint create secret generic api-secrets --from-env-file=deploy/api-secrets.env

# 4. Everything else. API pods migrate before they start.
kubectl apply -k deploy/k8s/overlays/local
kubectl -n mushpoint rollout status deploy/api deploy/web
```

Open `http://mushpoint.localhost:8080`. Add `http://mushpoint.localhost:8080/auth/callback` to the
Supabase project's redirect URLs first, or email links will not come back to the cluster.

To see what an overlay produces without applying it: `kubectl kustomize deploy/k8s/overlays/local`.

### Open it on your phone (Tailscale)

[Tailscale](https://tailscale.com) puts your PC and phone on a private network (a "tailnet").
`tailscale serve` then publishes the cluster at `https://<machine>.<tailnet>.ts.net` with a real
certificate, reachable only from devices signed in to your tailnet. Nothing is opened to the
internet and no router port is forwarded. HTTPS matters: the Supabase client needs a secure
context for sign-in, which a plain `http://100.x.y.z:8080` would not be.

One-time setup:

1. Install Tailscale on the PC (`winget install --id Tailscale.Tailscale`) and on the phone, and
   sign in to the same account on both.
2. In the admin console (https://login.tailscale.com/admin/dns), keep MagicDNS on and turn on
   **HTTPS Certificates**.
3. On the PC: `tailscale serve --bg 8080`. It prints the `https://….ts.net` URL. The setting
   survives reboots; `tailscale serve reset` removes it.
4. Add `https://<machine>.<tailnet>.ts.net/auth/callback` to the Supabase project's redirect URLs.

The local overlay's route already accepts `*.ts.net` hosts, so no cluster change is needed. Check
from the PC: `curl https://<machine>.<tailnet>.ts.net/api/healthz` should answer `{"status":"ok"}`;
a 404 means the Host header did not reach the route as expected.

The first request to a new name can take a few seconds while Tailscale gets the certificate. The
API sees every request as coming from the same address (the proxy), so per-IP rate limits are
shared across your devices; fine for personal use.

To share it outside your tailnet (public internet) use `tailscale funnel` instead, but that is a
public deployment: treat it like production (custom SMTP, Supabase settings, rate limits).

## Network policies

`base/networkpolicy.yaml` drops all traffic in and out of the namespace, then allows:

| Pods | In | Out |
| --- | --- | --- |
| api | From the gateway proxy, on `http` | DNS; TCP 6543 (Postgres, transaction pooler, API and migrate init container), 5432 (session pooler or direct, if used) and 443 (Supabase Auth and Storage), to any address |
| web | From the gateway proxy, on `http` | DNS only |

The local overlay adds `allow-dev-db.yaml`: TCP 54329 out from the API, for the dev compose
database. It does nothing once `api-secrets` points at Supabase.

Supabase's addresses are not fixed, so egress is limited by port, not by address. Kubelet probes
come from the node and are not affected.

**The gateway selector is cluster-specific.** `allow-from-gateway` admits pods labelled
`app.kubernetes.io/name: traefik` in `kube-system`, which is where k3s runs Traefik. On a cluster
where the gateway controller lives elsewhere (DigitalOcean, a Traefik installed by Helm into its
own namespace), add a patch in that overlay, or every request will time out at the gateway:

```yaml
patches:
  - target: { kind: NetworkPolicy, name: allow-from-gateway }
    patch: |-
      - op: replace
        path: /spec/ingress/0/from/0
        value:
          namespaceSelector:
            matchLabels: { kubernetes.io/metadata.name: traefik }
          podSelector:
            matchLabels: { app.kubernetes.io/name: traefik }
```

Find the right labels with `kubectl get pods -A -l app.kubernetes.io/name=traefik --show-labels`.

Check the rules hold (each should fail with "Connection refused" or a timeout):

```sh
# From another namespace to the API
kubectl run np-test -n default --rm -i --restart=Never --image=busybox:1.37 -- \
  wget -q -T 5 -O /dev/null http://api.mushpoint.svc/api/healthz
# From web to the internet
kubectl -n mushpoint exec deploy/web -- wget -q -T 5 -O /dev/null https://example.com
```

## Production

The same steps, minus `deploy/local-cluster/`, which the cluster owner replaces with the real
Gateway (HTTPS listener, cert-manager certificate, HTTP-to-HTTPS redirect).

1. In `deploy/k8s/overlays/prod/`: set the hostname in `kustomization.yaml`; create `api.env`
   and `config.json` from their `.example` files. Both are gitignored, so whoever deploys needs
   them on disk (a GitOps tool will need them from a secret manager instead).
2. Set both image tags (`newTag`) to the full git SHA CI pushed to GHCR; CI publishes every commit
   that passes on `dev` or `main` (see [`ci-cd.md`](ci-cd.md)). GHCR packages start private: either
   make both public on GitHub (neither image contains secrets), or give the namespace an image
   pull secret made from a token with `read:packages`.
3. Create `api-secrets` as above, then `kubectl apply -k deploy/k8s/overlays/prod`.
4. Add `https://<hostname>/auth/callback` to Supabase's redirect URLs. If the app uses a custom
   Supabase domain, add it to the CSP (`app/svelte.config.js`).

### Client IP

The API limits requests per client address, so it must see the browser's address, not a
load balancer's. `TRUST_PROXY=1` tells it to trust exactly one proxy hop (the Gateway's
`X-Forwarded-For`). The cluster owner makes sure the Gateway itself sees the real address:

- **k3s with ServiceLB:** set `externalTrafficPolicy: Local` on Traefik's Service.
- **DigitalOcean Load Balancer:** enable PROXY protocol on it
  (`service.beta.kubernetes.io/do-loadbalancer-enable-proxy-protocol: "true"` on Traefik's
  Service) and tell Traefik's entrypoints to accept it. PROXY protocol is not an
  `X-Forwarded-For` hop, so `TRUST_PROXY` stays 1.

Check (cluster owner): with Traefik's access log on, the client address of requests to the
hostname should be public, not 10.x or 172.x. The API does not log client addresses.

## Migrations

Each API pod has an init container, `migrate`, that runs `node dist/db/migrateCli.js` as the
database owner before the API container starts. So a new version never serves before its
migrations are applied, and a deploy is one `kubectl apply -k`.

- Applied migrations are skipped. The whole run is one transaction holding
  `pg_advisory_xact_lock`, so pods starting together take turns, a failed migration leaves the
  schema unchanged, and it works through the transaction pooler. Migration files must be
  transaction-safe: no `CREATE INDEX CONCURRENTLY`, no `VACUUM`.
- Migrations only add, so old pods keep serving on the newer schema during a rollout. There is no
  down-migration; a bad migration is fixed with a new one.
- The owner credentials (`MIGRATE_DATABASE_URL`, `MUSHPOINT_APP_PASSWORD`) are in the init
  container's environment only; the API container cannot see them.
- A failed migration keeps the new pod in `Init:Error` or `Init:CrashLoopBackOff`; the old pods
  keep serving because the rollout allows no unavailable pods.

```sh
kubectl -n mushpoint logs deploy/api -c migrate    # one pod's migration output
```

## Day-to-day operations

```sh
kubectl -n mushpoint get pods,svc,httproute
kubectl -n mushpoint logs deploy/api -f          # JSON lines; never contain tokens or query strings
kubectl -n mushpoint scale deploy/api --replicas=3
```

### Roll out a new version

```sh
docker build -t mushpoint-api:v2 server
k3d image import mushpoint-api:v2 -c mushpoint
# Set newTag: v2 for mushpoint-api in deploy/k8s/overlays/local/kustomization.yaml, then
kubectl apply -k deploy/k8s/overlays/local
kubectl -n mushpoint rollout status deploy/api
```

The web image works the same way. In production the tag is the full git SHA CI pushed.

### Roll back

Set the previous tag in the overlay and apply again; the overlay in git stays the source of truth.
For an emergency, before fixing git:

```sh
kubectl -n mushpoint rollout history deploy/api
kubectl -n mushpoint rollout undo deploy/api            # previous revision
```

### Change runtime config

Edit `config.json`, `api.env` or a value in the overlay's `kustomization.yaml`, then
`kubectl apply -k deploy/k8s/overlays/<env>`. The ConfigMap's name changes with its contents, so
the affected pods roll by themselves.

### Rotate `SUPABASE_SERVICE_KEY`

1. In the Supabase dashboard, create a new secret key (keep the old one active).
2. Update `deploy/api-secrets.env`, then replace the Secret and restart the API:

   ```sh
   kubectl -n mushpoint create secret generic api-secrets --from-env-file=deploy/api-secrets.env \
     --dry-run=client -o yaml | kubectl apply -f -
   kubectl -n mushpoint rollout restart deploy/api
   kubectl -n mushpoint rollout status deploy/api
   ```

3. Check an image upload and an account deletion work, then revoke the old key in Supabase.

The database passwords rotate the same way: change the password in Postgres, update the env file,
replace the Secret, restart.

### See the probes work

```sh
# Readiness: point the API at a dead database; pods go NotReady and leave the Service,
# liveness stays green so they are not restarted.
kubectl -n mushpoint set env deploy/api -c api DATABASE_URL=postgres://x:y@127.0.0.1:1/none
kubectl -n mushpoint get pods -w
kubectl -n mushpoint rollout undo deploy/api

# Self-healing: delete a pod mid-use; the page keeps working on the other replica.
kubectl -n mushpoint delete "$(kubectl -n mushpoint get pod -l app=api -o name | head -1)"
```

## Tear down

```sh
k3d cluster delete mushpoint
```

## Incidents

| Symptom | First check |
| --- | --- |
| Every page shows "service unavailable" | `kubectl -n mushpoint get pods`: API pods NotReady means `/api/readyz` cannot reach Postgres. Check Supabase status and `DATABASE_URL`. |
| Nothing answers on the hostname | `kubectl -n mushpoint describe httproute mushpoint`: the route's status must say `Accepted` by the Gateway. Not accepted means the Gateway `public` is missing, in another namespace, or does not allow routes from `mushpoint`. |
| API pods stuck in `Init:Error` / `Init:CrashLoopBackOff` | A migration failed: `kubectl -n mushpoint logs <pod> -c migrate`. Old pods keep serving. |
| API exits at start-up naming `sslmode=verify-full` | The database URL is remote and lacks `?sslmode=verify-full&sslrootcert=...`. See [Database connection](#database-connection). |
| API pods NotReady, logs show `self-signed certificate in certificate chain` | `supabase-ca.crt` in the overlay is missing or belongs to a different project. |
| API pods NotReady, logs show `ENETUNREACH` or `ENOTFOUND` | The URL uses the IPv6-only `db.<ref>.supabase.co`; switch to the pooler host (port 6543 for both URLs). |
| Pods stuck in `CreateContainerConfigError` | The `api-secrets` Secret is missing or lacks a key: `kubectl -n mushpoint describe pod <pod>`. |
| Sign-in works, every API call is 401 | `SUPABASE_URL` in the overlay's `api.env` does not match the project in `config.json`. |
| Bursts of 429 for everyone at once | The API sees one address for all clients: see [Client IP](#client-ip). |
| Pods restart in a loop | `kubectl -n mushpoint logs <pod> --previous`. A missing required env var stops the API at start-up with its name. |

Contacts: _owner to fill in (who is paged, Supabase account owner, where status is posted)._

## Verification log

| Date | Who | Result |
| --- | --- | --- |
| 2026-11-20 | Claude | Manifests parsed, references cross-checked. Both images run read-only with `/tmp` writable; `/api/healthz` 200, `/api/readyz` 500 without a database, SIGTERM drains and exits. kind not installed on this machine, so the cluster walkthrough is not yet run. |
| 2026-12-09 | Claude, with the owner | Full k3d walkthrough on Windows (Docker Desktop 4.102, cgroup v2; k3d 5.9, k3s 1.35.5, kubectl 1.37), dev compose database via `host.k3d.internal`. GatewayClass accepted, Gateway programmed, both Deployments ready, migrations applied by the init container. Through the gateway: `/api/healthz` and `/api/readyz` 200, `/`, `/goals`, `/config.json` 200, `/api/categories` 401 without a token, CSP/HSTS/X-Frame-Options present, unknown host 404. Found and fixed: the API image's `USER node` failed `runAsNonRoot` (now `USER 1000`). Sign-in in a browser not yet tried. |
| 2026-12-07 | Claude | Moved to Kustomize (base + local/prod overlays), Gateway API `HTTPRoute`, migrations as an init container, k3d instead of kind. Both overlays render with `kubectl kustomize` (kubectl 1.25); generated ConfigMap names resolve in the Deployments. k3d and Docker not available here, so still not run on a cluster. |
| 2026-12-09 | Claude | Namespace hardening on k3d: Pod Security `restricted` admits both Deployments; after the rollout `/api/healthz`, `/api/readyz`, `/`, `/config.json` 200 via the gateway, `/api/categories` 401. API reaches Supabase JWKS on 443 and the dev database on 54329; API to port 80 and web to the internet refused; a pod in `default` cannot reach the API Service. No service account token in the pods. Quota in use: 4 pods, 250m CPU, 320Mi requested, 1Gi limits. Replicas rescheduled onto different nodes. `*.ts.net` hosts route (200), unknown hosts 404. |
| 2026-12-09 | Claude, with the owner | k3d cluster against the Supabase project: both URLs on the transaction pooler (6543) with `verify-full`. Migrations applied from the init container; API connects as `mushpoint_app` with `rolbypassrls = false`; `/api/readyz` 200. Owner signed in through `http://mushpoint.localhost:8080` and created a goal. The session pooler (5432) reset every connection after ~20 s, hence migrations moved to a single transaction. |
