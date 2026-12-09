// Hosts that only ever reach a database on this machine or the Docker host:
// the dev compose database, CI's service container, and the same compose
// database seen from a local k3d cluster (host.k3d.internal).
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]', 'host.docker.internal', 'host.k3d.internal']);

/**
 * Refuses a remote database URL that would send the password and user data
 * unencrypted or to an unverified server. node-pg speaks plaintext unless the
 * URL sets `sslmode`; `verify-full` checks the certificate chain (against
 * `sslrootcert` when given, e.g. Supabase's CA) and the host name.
 *
 * Throws naming `name` only: the URL holds a password and must not reach logs.
 */
export function assertDatabaseTls(url: string, name: string): void {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new Error(`${name} is not a valid postgres:// URL`);
  }
  if (LOCAL_HOSTS.has(parsed.hostname)) return;
  if (parsed.searchParams.get('sslmode') !== 'verify-full') {
    throw new Error(
      `${name} points at a remote database, so it must use sslmode=verify-full ` +
        '(with sslrootcert for a private CA such as Supabase); see docs/k8s-runbook.md'
    );
  }
}
