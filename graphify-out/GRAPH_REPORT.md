# Graph Report - Mushpoint  (2026-11-30)

## Corpus Check
- 372 files · ~169,966 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 15 file(s) not represented in the graph (top: (none) 10, .example 2, .conf 2)

## Summary
- 2759 nodes · 5606 edges · 159 communities (141 shown, 18 thin omitted)
- Extraction: 97% EXTRACTED · 3% INFERRED · 0% AMBIGUOUS · INFERRED: 180 edges (avg confidence: 0.89)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `7f62d89d`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- export.spec.ts
- idea.ts
- SQL Driver & Test DB
- Security Workflow
- env.ts
- src/types.ts
- CalendarView.svelte
- File Structure
- Global Constraints
- svelte
- with
- devDependencies
- app.ts
- ideas/+page.svelte
- ui.ts
- api/types.ts
- Goal Detail Page
- ImageSlot
- vision-board/+page.svelte
- SubgoalRow.svelte
- Goal Progress Logic
- Phase 1 API Plan
- CommandPalette.svelte
- tasks/+page.svelte
- app/package.json
- format.ts
- app.ts
- Self-review notes
- VisionItemDrawer.svelte
- api/ideas.ts
- tauri.conf.json
- Phase 2 Web Client Plan
- TaskRow.svelte
- Bug Log & App Shell
- TaskRow.svelte
- routes/routes.spec.ts
- db/repo/task.ts
- Project Docs & TODO
- fixtures.ts
- DashboardGoalsPanel.svelte
- CI Steps
- Screens
- TaskListView.svelte
- dependencies
- createExternalModules
- Auth Init & Profile
- kanban.ts
- Runtime Config
- App TS Config
- Hosted Roadmap
- Icon.svelte
- Auth Flow Docs
- SubgoalCard.svelte
- UI redesign: flat surface, dense rows
- tasks/+page.svelte
- taskColumn
- Hosted Server Design
- Docker Compose DB
- devDependencies
- App Scripts
- dueLabel
- Phase 2 Design Spec
- +layout.svelte
- dependencies
- CI Concurrency
- Server TS Config
- login/+page.svelte
- Server Design Docs
- Dependabot
- .execute
- MobileQuickAdd.svelte
- kanban.ts
- CI Job Env
- AppError
- RLS as Isolation Boundary
- Mobile Responsive Plan
- CI Defaults
- Writing Guidelines Skill
- CI Postgres Service
- Web Client README
- Popover Positioning
- Design Guide
- CI Job Graph
- Architecture decisions
- SvelteKit Static Adapter
- mushpoint-design
- DashboardTasksToday.svelte
- CI E2E Secrets
- vision-board/+page.svelte
- Web-only Cutover
- vitest@^4.1.3
- GoalPlant.svelte
- build.rs
- main.rs
- pool.ts
- post-checkout
- App Types
- Robots.txt
- Wrench Icon
- app
- api/index.ts
- DashboardOnTime.svelte
- By chapter
- api-service.yaml
- web-service.yaml
- data
- kind-config.yaml
- containers
- spec
- spec
- configmap-web.yaml
- dashboard.k6.js
- request
- api-deployment.yaml
- namespace.yaml
- livenessProbe
- readinessProbe
- securityContext
- template
- resources
- DashboardCalendar.svelte
- main.ts
- app_src_lib_components_ui_index_button
- Design
- routes/+page.svelte
- dueLabel
- GoalsEmptyState.svelte
- @types/node@^24.13.3
- Paper airplane for empty task views
- server/package.json
- GoalSidebar.svelte
- Paper airplane empty state Implementation Plan
- Unlit campfire for empty streaks
- Review Focus
- habitColors.ts
- Campfire empty state Implementation Plan
- DashboardOnTime.spec.ts
- scripts
- routes/visionItems.ts
- api/ideas.ts
- openapi.spec.ts
- typescript@^6.0.2
- welcome/+page.svelte
- ideaList.ts
- layout.spec.ts
- a11y.e2e.ts
- crumbs.ts
- mobile.e2e.ts
- api/settings.ts
- @axe-core/playwright
- prettier-plugin-tailwindcss@^0.7.2
- svelte-check@^4.4.6
- @sveltejs/adapter-auto@^7.0.1
- tsx
- typescript@^7.0.2

## God Nodes (most connected - your core abstractions)
1. `request()` - 60 edges
2. `svelte` - 57 edges
3. `mushpoint-design` - 50 edges
4. `AppError` - 34 edges
5. `nowIso()` - 31 edges
6. `Phase 1 API Server Implementation Plan` - 30 edges
7. `Mushpoint (root README)` - 30 edges
8. `createApp()` - 29 edges
9. `SqlDriver` - 28 edges
10. `AppError` - 27 edges

## Surprising Connections (you probably didn't know these)
- `Task 9: Tasks screen` --references--> `statusTone()`  [INFERRED]
  docs/superpowers/plans/2026-11-21-ui-redesign.md → app/src/lib/statusTone.ts
- `Builder's calls` --references--> `dueLabel()`  [INFERRED]
  docs/superpowers/specs/2026-11-30-goal-cards-design.md → app/src/lib/format.ts
- `V2 Authentication (Supabase Auth)` --references--> `changePassword()`  [INFERRED]
  docs/security/asvs-l1.md → app/src/lib/auth/session.svelte.ts
- `Task 5: SubgoalRow rework and "Other tasks" mode` --references--> `toggleComplete()`  [INFERRED]
  docs/superpowers/plans/2026-11-30-goal-detail-layout.md → app/src/lib/components/goals/SubgoalRow.svelte
- `Approaches` --references--> `SubgoalRow`  [INFERRED]
  docs/superpowers/specs/2026-11-30-goal-detail-layout-design.md → server/src/repo/subgoal.ts

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Browser-to-API Authenticated Request Flow** — docs_auth_getaccesstoken, docs_auth_request, docs_auth_createverifier, docs_auth_withuser, docs_auth_own_rows_policy [EXTRACTED 1.00]
- **Production Security Hardening** — todo_rate_limiting, todo_idor_sweep, todo_security_scanning, todo_web_csp_headers, todo_zod_validation [EXTRACTED 1.00]
- **Account deletion flow (images, rows, auth user, tombstone)** — docs_superpowers_plans_2026_11_08_phase_2_web_client_delete_account_route, docs_superpowers_plans_2026_11_08_phase_2_web_client_removeallfor, docs_superpowers_plans_2026_11_08_phase_2_web_client_deleteallrows, docs_superpowers_plans_2026_11_08_phase_2_web_client_authadmin, docs_superpowers_plans_2026_11_08_phase_2_web_client_deleted_users_tombstone [EXTRACTED 1.00]
- **Per-request user isolation flow (verify token, set app.user_id, RLS)** — docs_superpowers_plans_2026_11_06_phase_1_api_server_authenticate, docs_superpowers_plans_2026_11_06_phase_1_api_server_createverifier, docs_superpowers_plans_2026_11_06_phase_1_api_server_makehandle, docs_superpowers_plans_2026_11_06_phase_1_api_server_withuser, docs_superpowers_plans_2026_11_06_phase_1_api_server_0001_init_sql [EXTRACTED 1.00]
- **Account Deletion and Recovery Flow** — docs_auth_account_deletion_tombstone, docs_auth_finishdeletion, app_readme_route_guard, server_readme_account_deletion, docs_auth_user_tables_test [INFERRED 0.85]

## Communities (159 total, 18 thin omitted)

### Community 0 - "export.spec.ts"
Cohesion: 0.10
Nodes (34): express, jose, supertest, createVerifier(), createMemoryAuthAdmin(), createMemoryImageStore(), OPERATIONS, pool (+26 more)

### Community 1 - "idea.ts"
Cohesion: 0.24
Nodes (9): IdeaRow, listTags(), map(), mapTag(), TagRow, tagsForIdea(), Idea, IdeaInput (+1 more)

### Community 2 - "SQL Driver & Test DB"
Cohesion: 0.11
Nodes (14): QueryResult, SqlDriver, createPgDriver(), toPg(), bootstrapUser(), DEFAULT_CATEGORIES, pool, users (+6 more)

### Community 3 - "Security Workflow"
Cohesion: 0.05
Nodes (46): name, permissions, runs-on, steps, name, runs-on, steps, strategy (+38 more)

### Community 4 - "env.ts"
Cohesion: 0.18
Nodes (14): deleteUsers(), APP_ROOT, ENV_FILE, loadE2eEnv(), REQUIRED_VARS, requireE2eEnv(), serviceKeyHeaders(), USERS_FILE (+6 more)

### Community 5 - "src/types.ts"
Cohesion: 0.10
Nodes (23): list(), map(), reorder(), VisionItemRow, visionItemInput, CellState, DayCell, GOAL_STATUS_LABELS (+15 more)

### Community 6 - "CalendarView.svelte"
Cohesion: 0.15
Nodes (30): addDays(), compareDates(), fromUtcDate(), toUtcDate(), weekdayOf(), expectedDays(), isExpectedOn(), stateOf() (+22 more)

### Community 7 - "File Structure"
Cohesion: 0.12
Nodes (16): File Structure, Global Constraints, Review Focus, Task 10: Goals and goal detail, Task 11: Ideas, Task 12: Vision board, Task 13: Settings, account and auth pages, Task 14: Cleanup (+8 more)

### Community 8 - "Global Constraints"
Cohesion: 0.28
Nodes (11): listCategories(), getGoal(), listGoals(), listSubgoals(), listTasks(), listVisionItems(), load(), load() (+3 more)

### Community 9 - "svelte"
Cohesion: 0.05
Nodes (25): Props, { title, count, tier = 'rail', sub, actions }, { open, title, onClose }, phrase, PHRASES, Props, changed, input (+17 more)

### Community 10 - "with"
Cohesion: 0.06
Nodes (29): activeStatus, busy, closeMoveMenu(), columns, dragOverStatus, drop(), filtering, FIRST_PAGES (+21 more)

### Community 11 - "devDependencies"
Cohesion: 0.14
Nodes (14): esbuild, @types/express, @types/multer, @types/pg, @types/supertest, devDependencies, esbuild@^0.28.2, supertest@^7.3.1 (+6 more)

### Community 12 - "app.ts"
Cohesion: 0.05
Nodes (43): apiVersion, name, image, imagePullPolicy, livenessProbe, name, ports, readinessProbe (+35 more)

### Community 13 - "ideas/+page.svelte"
Cohesion: 0.05
Nodes (29): activeDay, busy, byDay, closeDay(), dayPanel, dayPanelClose, dayPanelLeft, dayPanelTop (+21 more)

### Community 14 - "ui.ts"
Cohesion: 0.20
Nodes (5): dayDots(), defaultSelectedDay(), DOTS_SHOWN, DotTone, dotTone()

### Community 16 - "api/types.ts"
Cohesion: 0.09
Nodes (21): CellState, GOAL_STATUS_LABELS, GOAL_STATUSES, GoalDetail, GoalInput, RECURRENCE_LABELS, RECURRENCE_OPTIONS, RECURRENCES (+13 more)

### Community 17 - "Goal Detail Page"
Cohesion: 0.05
Nodes (37): anchorNote, error, form, {
		open,
		goals,
		subgoals,
		task = null,
		prefillDueDate = null,
		onClose,
		onSaved
	}, parentOptions, Props, shake, subgoalsByGoal (+29 more)

### Community 18 - "ImageSlot"
Cohesion: 0.14
Nodes (14): ErrorKind, UNREACHABLE_MESSAGE, configured, configureHttp(), HttpOptions, Method, onUnauthenticated, setup() (+6 more)

### Community 19 - "vision-board/+page.svelte"
Cohesion: 0.06
Nodes (27): { items, class: className = '' }, preview, Props, announcement, board, dragId, dragOverId, drop() (+19 more)

### Community 20 - "SubgoalRow.svelte"
Cohesion: 0.12
Nodes (15): addTask(), busy, confirmingDelete, count, done, expanded, newTaskRecurrence, pendingComplete (+7 more)

### Community 21 - "Goal Progress Logic"
Cohesion: 0.18
Nodes (21): average(), countsTowardProgress(), goalProgress(), subgoalProgress(), taskCompletion(), fromIdeaIds(), getDetail(), GoalRow (+13 more)

### Community 22 - "Phase 1 API Plan"
Cohesion: 0.14
Nodes (26): JSON Error Format {kind, message}, Phase 1 API Server Implementation Plan, authenticate middleware, bootstrapUser with pg_advisory_xact_lock, createApp / Deps, createMemoryImageStore, createPgDriver / toPg (?N to $N), createPool (pg Pool, bigint as number) (+18 more)

### Community 23 - "CommandPalette.svelte"
Cohesion: 0.09
Nodes (24): Idea, Task, active, choose(), data, error, hits, input (+16 more)

### Community 24 - "tasks/+page.svelte"
Cohesion: 0.05
Nodes (37): setActiveTheme(), setStreakGraceDays(), { compact = false, class: className = '', iconSize = 16 }, dark, label, otherTheme, Props, tabId() (+29 more)

### Community 25 - "app/package.json"
Cohesion: 0.07
Nodes (37): Handle, categoryInput, completionBody, date, flag, goalDeleteQuery, goalInput, goalListQuery (+29 more)

### Community 26 - "format.ts"
Cohesion: 0.07
Nodes (27): overdue, Props, shown, { tasks, onMutated, onError, class: className = '' }, color, { goal, category, onEdit, onDelete }, Props, p (+19 more)

### Community 27 - "app.ts"
Cohesion: 0.12
Nodes (30): pg, createApp(), Deps, Verifier, AuthAdmin, authenticate(), errorHandler(), INTERNAL (+22 more)

### Community 28 - "Self-review notes"
Cohesion: 0.12
Nodes (21): sharp, createSupabaseAuthAdmin(), jpegWithGps(), solid(), ascii(), AVATAR_SIZE, checkedUpload(), createSupabaseImageStore() (+13 more)

### Community 29 - "VisionItemDrawer.svelte"
Cohesion: 0.08
Nodes (28): exportAccount(), removeAvatar(), setAvatar(), busy, clearAvatar(), confirmPassword, currentPassword, deleteConfirmed (+20 more)

### Community 30 - "api/ideas.ts"
Cohesion: 0.21
Nodes (10): createGoal(), deleteGoal(), setGoalStatus(), updateGoal(), promoteIdea(), goalInput, requestMock, withQuery() (+2 more)

### Community 31 - "tauri.conf.json"
Cohesion: 0.07
Nodes (28): apiVersion, command, env, image, imagePullPolicy, name, resources, securityContext (+20 more)

### Community 32 - "Phase 2 Web Client Plan"
Cohesion: 0.20
Nodes (19): Phase 2 Web Client Implementation Plan, account.ts getProfile / setUsername / deleteAccount, AccountSettings.svelte and SidebarUser.svelte, Client AppError / ErrorKind (adds unauthenticated), AuthAdmin / createSupabaseAuthAdmin, DELETE /api/account route, deleteAllRows account repo, deleted_users tombstone (0004_deleted_users.sql) (+11 more)

### Community 33 - "TaskRow.svelte"
Cohesion: 0.20
Nodes (15): Goal, GoalSummary, StreakCard, Subgoal, dashboardStats(), monthCells(), OnTimeDay, overdueTasks() (+7 more)

### Community 34 - "Bug Log & App Shell"
Cohesion: 0.13
Nodes (17): SvelteKit App HTML Shell (app.html), Bug Log, Goal Status Change Feedback (archive confirm, completion celebration), Orphaned Tasks on Goal Delete (fixed: prompt user), Subgoal Delete Confirmation, Mushpoint (root README), Data Model (goals, subgoals, tasks, ideas, vision_items, deleted_users...), Retired Desktop App (Tauri + SQLite, tag desktop-sqlite-final) (+9 more)

### Community 35 - "TaskRow.svelte"
Cohesion: 0.06
Nodes (36): toggle(), done, pendingDone, Props, serverDone, { task, onMutated, onError, onDone, disabled = false }, toggle(), apply() (+28 more)

### Community 36 - "routes/routes.spec.ts"
Cohesion: 0.10
Nodes (14): KEPT, USER_TABLES, A, authAdmin, B, C, D, E (+6 more)

### Community 37 - "db/repo/task.ts"
Cohesion: 0.20
Nodes (14): Recurrence, shiftYear(), DAYS, tasksByDay(), changeYear(), addDays(), fromUtcDate(), isExpectedOn() (+6 more)

### Community 38 - "Project Docs & TODO"
Cohesion: 0.12
Nodes (16): Themes via mushpoint-design CSS Custom Properties, Legibility Floor (WCAG 2 AA + APCA Lc thresholds), Future Cloud Deployment (phase 4), Planned Local Kubernetes kind Cluster (phase 3), Themes (nocturne, coquette) from mushpoint-design, Production Readiness TODO, CI Pipeline (GitHub Actions, Dependabot, npm audit), Data Safety (backups, PITR, restore drill) (+8 more)

### Community 39 - "fixtures.ts"
Cohesion: 0.18
Nodes (10): test, usernameFor(), PUBLIC_ROUTES, SIGNED_IN_ROUTES, WIDTHS, readUsers(), runIdOf(), PNG (+2 more)

### Community 40 - "DashboardGoalsPanel.svelte"
Cohesion: 0.05
Nodes (39): Category, colorOf, columns, { goals, categories, class: className = '' }, Props, shown, color, { idea, category, onEdit, onDelete, onPlant } (+31 more)

### Community 41 - "CI Steps"
Cohesion: 0.15
Nodes (20): steps, steps, steps, lighthouse, name, runs-on, steps, steps (+12 more)

### Community 42 - "Screens"
Cohesion: 0.05
Nodes (25): error, form, isValidUrl(), {
		open,
		categories,
		goal = null,
		prefill = null,
		create = createGoal,
		onClose,
		onSaved
	}, Props, shake, submit(), submitting (+17 more)

### Community 43 - "TaskListView.svelte"
Cohesion: 0.09
Nodes (18): options, Props, { tasks, status = $bindable(), query = $bindable() }, columns, fullLine(), goalOf(), goalTitle, Props (+10 more)

### Community 44 - "dependencies"
Cohesion: 0.15
Nodes (13): express-rate-limit, multer, pino, zod, dependencies, express@^5.3.0, express-rate-limit@^8.7.4, jose@^6.2.15 (+5 more)

### Community 45 - "createExternalModules"
Cohesion: 0.08
Nodes (22): Adding CD later, Branch flow, CI/CD pipeline, `ci.yml`: does it build and work, Dependabot, Secrets, `security.yml`: is it safe to ship, What deploys (+14 more)

### Community 46 - "Auth Init & Profile"
Cohesion: 0.20
Nodes (18): deleteAccount(), getProfile(), Profile, isPublicRoute(), getAccessToken(), signOut(), removeAccount(), leave() (+10 more)

### Community 47 - "kanban.ts"
Cohesion: 0.13
Nodes (16): SubgoalDetail, TaskSummary, draw(), handlers, subgoal(), subgoalMark(), taskCount(), GoalStats (+8 more)

### Community 49 - "Runtime Config"
Cohesion: 0.19
Nodes (9): config, FakeSession, supabase, AppConfig, fetchConfig(), FIELDS, loadConfig(), resetConfigCache() (+1 more)

### Community 50 - "App TS Config"
Cohesion: 0.14
Nodes (13): compilerOptions, allowJs, checkJs, esModuleInterop, forceConsistentCasingInFileNames, moduleResolution, resolveJsonModule, rewriteRelativeImportExtensions (+5 more)

### Community 51 - "Hosted Roadmap"
Cohesion: 0.18
Nodes (12): Hosted Mushpoint Roadmap Plan (phases 1-3), bootstrapUser default categories and settings, Ingress single origin (/ web, /api API, limit-rps), Kubernetes Manifests, kind Cluster and Runbook (Task 16), Migration Kubernetes Job using API image, Roadmap Review Focus (isolation, auth, bootstrap, tz, images), withUser per-request transaction scope, Server Dockerfile (node:24-slim multi-stage) (+4 more)

### Community 52 - "Icon.svelte"
Cohesion: 0.20
Nodes (10): { items, isCurrent }, Props, markup, { name, size = 20, label, weight = 1.8, class: className = '' }, Props, AppIconName, appIcons, iconMarkup() (+2 more)

### Community 53 - "Auth Flow Docs"
Cohesion: 0.20
Nodes (10): PKCE Email Callback (/auth/callback), Root Layout Route Guard (+layout.ts), How Sign-In and Data Access Work (auth.md), completeCallback(), finishDeletion(), getAccessToken(), onUnauthenticated() 401 Callback, request() in app/src/lib/api/http.ts (+2 more)

### Community 54 - "SubgoalCard.svelte"
Cohesion: 0.16
Nodes (12): chart, { goal }, Props, compareDates(), dayNumber(), earliest(), GanttChart, ganttChart() (+4 more)

### Community 55 - "UI redesign: flat surface, dense rows"
Cohesion: 0.13
Nodes (14): 1. Tokens (kit `css/theme.css`), 2. Primitives (kit `svelte/` + `utils/ui.ts`), 3. Shell (`app/src/routes/+layout.svelte` and `components/shell`), 4. Screens (one PR each, in this order), 5. Reference-to-Mushpoint mapping, Approaches considered, Calls I made (flag any you disagree with), Constraints (+6 more)

### Community 56 - "tasks/+page.svelte"
Cohesion: 0.06
Nodes (27): { compact = false }, Props, DUE_OPTIONS, filtering, goalOptions, {
		goals = [],
		query = $bindable(),
		due = $bindable(),
		goalFilter = $bindable()
	}, Props, DueFilter (+19 more)

### Community 57 - "taskColumn"
Cohesion: 0.28
Nodes (10): TaskStatus, shownColumn(), shownColumn(), taskColumn(), displayColumn(), filterTasks(), isInertToday(), tasks (+2 more)

### Community 58 - "Hosted Server Design"
Cohesion: 0.21
Nodes (7): mushpoint_app non-owner Postgres role, 0001_init.sql schema with RLS, Hosted Mushpoint Design Spec, Express 5 API Server on Node, Supabase JWKS Token Verification, Private Bucket Images via Signed URLs, Supabase (Postgres, auth, storage)

### Community 59 - "Docker Compose DB"
Cohesion: 0.15
Nodes (12): environment, healthcheck, image, ports, POSTGRES_PASSWORD, interval, retries, test (+4 more)

### Community 60 - "devDependencies"
Cohesion: 0.17
Nodes (12): devDependencies, prettier@^3.8.1, prettier-plugin-svelte@^3.5.1, svelte@^5.55.2, @sveltejs/vite-plugin-svelte@^7.0.0, tailwindcss@^4.2.2, vitest@^4.1.12, vitest (+4 more)

### Community 61 - "App Scripts"
Cohesion: 0.17
Nodes (12): scripts, build, check, check:watch, dev, format, lint, prepare (+4 more)

### Community 62 - "dueLabel"
Cohesion: 0.12
Nodes (15): addDirectTask(), Global Constraints, Goal Detail Plant Sidebar Implementation Plan, Task 6: Page layout, e2e, cleanup, Accessibility, Approaches, Builder's calls, Compact strip (below `lg`) (+7 more)

### Community 63 - "Phase 2 Design Spec"
Cohesion: 0.18
Nodes (8): optimistic() helper with per-key sequencing, Two-user Playwright E2E with admin-created users, Phase 2 Web Client Design Spec, Delete Account Flow (storage, rows, auth user), Phase 2 Risks (Supabase pause, signed URL expiry), Supabase Browser Auth (PKCE, localStorage session), Unique Usernames via profiles table, Vite /api Proxy (no CORS)

### Community 64 - "+layout.svelte"
Cohesion: 0.04
Nodes (35): auth, failedUrl, initial, { name, url, class: sizing = 'size-8 text-sm' }, Props, showImage, leaving, { open, username, avatarUrl, settingsCurrent, onClose } (+27 more)

### Community 65 - "dependencies"
Cohesion: 0.20
Nodes (10): dependencies, mushpoint-design@git+https://github.com/Vu1nea/Mushpoi..., @supabase/auth-js@^2.119.0, vite@^8.3.8, name, private, type, version (+2 more)

### Community 66 - "CI Concurrency"
Cohesion: 0.18
Nodes (10): concurrency, cancel-in-progress, group, name, on, pull_request, push, permissions (+2 more)

### Community 67 - "Server TS Config"
Cohesion: 0.18
Nodes (10): compilerOptions, esModuleInterop, module, moduleResolution, noEmit, skipLibCheck, strict, target (+2 more)

### Community 68 - "login/+page.svelte"
Cohesion: 0.09
Nodes (22): PUBLIC_ROUTES, safeNext(), EMAIL_NOT_CONFIRMED, resendConfirmation(), busy, deleted, email, error (+14 more)

### Community 69 - "Server Design Docs"
Cohesion: 0.29
Nodes (6): createVerifier() JWT Verifier (jose, ES256/RS256), Additive Migrations 0001-0005, Mushpoint API Server README, API Container Image (node:24-slim, migrateCli), Live Smoke Test Results 2026-11-08, Supabase Setup (asymmetric JWT keys, private vision bucket 5 MB)

### Community 70 - "Dependabot"
Cohesion: 0.18
Nodes (10): dependency-type, dev-dependencies, interval, updates, directory, groups, package-ecosystem, schedule (+2 more)

### Community 71 - ".execute"
Cohesion: 0.09
Nodes (54): Task 1: Ideas carry a category (server), deleteAllRows(), exportAllRows(), CategoryRow, create(), duplicateNameAsValidation(), get(), list() (+46 more)

### Community 72 - "MobileQuickAdd.svelte"
Cohesion: 0.10
Nodes (15): kind, KINDS, { onAdded, onError, class: className = '', stacked = false }, Props, QuickAddKind, submit(), submitting, title (+7 more)

### Community 73 - "kanban.ts"
Cohesion: 0.27
Nodes (9): dueTone(), filterTasks(), groupByStatus(), moveTargets(), NO_FILTER, PAGE_SIZE, pageOf(), recentFirst() (+1 more)

### Community 74 - "CI Job Env"
Cohesion: 0.29
Nodes (7): defaults, env, name, runs-on, PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD, app, env

### Community 75 - "AppError"
Cohesion: 0.12
Nodes (12): AppError, ErrorKind, MAX_TEXT, parseDateOrThrow(), parseTimezone(), RFC-3339, ProfileRow, StoredProfile (+4 more)

### Community 76 - "RLS as Isolation Boundary"
Cohesion: 0.18
Nodes (8): own_rows RLS Policy (FORCE ROW LEVEL SECURITY), withUser() Transaction Scope, Error Shape { kind, message }, First-Request Bootstrap (settings + 5 default categories, advisory lock), mushpoint_app Role (NOBYPASSRLS), API Request Lifecycle (authenticate, withUser tx, afterCommit, errorHandler), API Conventions (/api base, bearer auth, X-Timezone, error shape), IDOR Sweep Test (23 id-taking routes)

### Community 77 - "Mobile Responsive Plan"
Cohesion: 0.25
Nodes (7): Bottom tab bar + top bar + menu sheet on phones, FormModal as bottom sheet below md, KanbanBoard one column at a time via Tabs on mobile, Mobile-first with md (768px) shell breakpoint, Playwright iPhone 13 / Pixel 7 projects + no-overflow check, Mobile responsiveness plan, Touch affordances (pointer-coarse, 40px hit areas, 16px inputs)

### Community 78 - "CI Defaults"
Cohesion: 0.25
Nodes (8): run, server, defaults, working-directory, defaults, name, runs-on, services

### Community 80 - "CI Postgres Service"
Cohesion: 0.29
Nodes (7): services, POSTGRES_PASSWORD, env, image, options, ports, postgres

### Community 81 - "Web Client README"
Cohesion: 0.33
Nodes (5): Mushpoint Web Client README, Manual Email Flow Checklist, Runtime config.json (apiUrl, supabaseUrl, supabaseAnonKey), Configuration Reference (server/.env, config.json, .env.e2e), Calculated Progress (goal averages children, only done tasks count)

### Community 83 - "Design Guide"
Cohesion: 0.40
Nodes (5): DESIGN.md Landing Page Design Prompt, Image-First Workflow (brand-kit sheet, then opening section), Landing Page Look (#fbf4ea ground, #7a1f33 brand, EB Garamond + Host Grotesk), Landing Page Sections (header, hero, logos, features, process, testimonials, pricing, FAQ, closing, footer), Design Starting Values (colors, type sizes, spacing, corners)

### Community 84 - "CI Job Graph"
Cohesion: 0.20
Nodes (10): name, runs-on, env, name, needs, runs-on, HAS_SECRETS, jobs (+2 more)

### Community 85 - "Architecture decisions"
Cohesion: 0.50
Nodes (4): 1. Own API in front of Postgres, rather than Supabase alone, 2. Supabase-hosted Postgres, rather than self-hosted, 3. One flat sheet instead of nested cards, Architecture decisions

### Community 86 - "SvelteKit Static Adapter"
Cohesion: 0.40
Nodes (3): @sveltejs/adapter-static@^3.0.11, config, @sveltejs/adapter-static

### Community 87 - "mushpoint-design"
Cohesion: 0.05
Nodes (33): { children }, error, form, Props, { subgoal, onClose, onSaved }, submitting, titleMissing, adding (+25 more)

### Community 88 - "DashboardTasksToday.svelte"
Cohesion: 0.14
Nodes (14): columns, empty, Filter, filter, finished, goalTitle, isDone(), open (+6 more)

### Community 89 - "CI E2E Secrets"
Cohesion: 0.40
Nodes (5): E2E_PASSWORD, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY, SUPABASE_URL, env

### Community 90 - "vision-board/+page.svelte"
Cohesion: 0.13
Nodes (11): actionError, busy, { data }, deletingItem, drawerOpen, editingItem, items, pendingOrder (+3 more)

### Community 91 - "Web-only Cutover"
Cohesion: 0.50
Nodes (3): MUSHPOINT_TARGET=web Build Target, Web-only cutover (delete Tauri/SQLite), SQLite to Postgres Port of Repos

### Community 92 - "vitest@^4.1.3"
Cohesion: 0.11
Nodes (29): AppError, AuthState, CallbackResult, callbackUrl(), changeEmail(), changePassword(), check(), completeCallback() (+21 more)

### Community 93 - "GoalPlant.svelte"
Cohesion: 0.14
Nodes (12): removeRow(), { progress }, Props, stage, PlantStage, plantStage(), Global Constraints, Goal Cards Implementation Plan (+4 more)

### Community 94 - "build.rs"
Cohesion: 0.10
Nodes (18): Changes, Children, How long we keep it, Mushpoint privacy policy, Storage on your device, What we hold, Who else handles your data, Why we hold it (lawful basis) (+10 more)

### Community 95 - "main.rs"
Cohesion: 0.13
Nodes (18): buildPostman(), CAPTURED, Folder, FOLDERS, goalBody, item(), Method, OPEN (+10 more)

### Community 96 - "pool.ts"
Cohesion: 0.10
Nodes (14): DIR, migrate(), owner, createPool(), pool, A, app, B (+6 more)

### Community 97 - "post-checkout"
Cohesion: 0.11
Nodes (17): nginx.ingress.kubernetes.io/limit-burst-multiplier, nginx.ingress.kubernetes.io/limit-rps, nginx.ingress.kubernetes.io/proxy-body-size, apiVersion, paths, kind, metadata, annotations (+9 more)

### Community 102 - "app"
Cohesion: 0.29
Nodes (4): @sveltejs/kit@^2.70.4, @tailwindcss/vite@^4.2.2, @sveltejs/kit, @tailwindcss/vite

### Community 103 - "api/index.ts"
Cohesion: 0.07
Nodes (13): DayCell, task, pending, Props, card, { streaks, onMutated, onError, class: className = '' }, top, cells (+5 more)

### Community 104 - "DashboardOnTime.svelte"
Cohesion: 0.11
Nodes (16): average, days, hovered, measured, PAD, picked, plotW, points (+8 more)

### Community 105 - "By chapter"
Cohesion: 0.13
Nodes (15): By chapter, Gaps to act on, Not applicable at Level 1, OWASP ASVS 4.0.3 Level 1 walk, V10 Malicious code, V11 Business logic, V12 Files and resources, V13 API (+7 more)

### Community 106 - "api-service.yaml"
Cohesion: 0.15
Nodes (12): apiVersion, kind, metadata, name, namespace, name, port, targetPort (+4 more)

### Community 107 - "web-service.yaml"
Cohesion: 0.15
Nodes (12): apiVersion, kind, metadata, name, namespace, name, port, targetPort (+4 more)

### Community 108 - "data"
Cohesion: 0.18
Nodes (10): apiVersion, data, LOG_LEVEL, PORT, SUPABASE_URL, TRUST_PROXY, kind, metadata (+2 more)

### Community 109 - "kind-config.yaml"
Cohesion: 0.18
Nodes (10): apiVersion, containerPort, hostPort, protocol, kind, name, nodes, extraPortMappings (+2 more)

### Community 110 - "containers"
Cohesion: 0.20
Nodes (10): env, envFrom, image, imagePullPolicy, lifecycle, name, ports, volumeMounts (+2 more)

### Community 111 - "spec"
Cohesion: 0.22
Nodes (9): app, maxSurge, maxUnavailable, matchLabels, spec, replicas, selector, strategy (+1 more)

### Community 112 - "spec"
Cohesion: 0.22
Nodes (9): type, runAsNonRoot, seccompProfile, securityContext, terminationGracePeriodSeconds, volumes, spec, emptyDir (+1 more)

### Community 113 - "configmap-web.yaml"
Cohesion: 0.25
Nodes (7): apiVersion, data, config.json, kind, metadata, name, namespace

### Community 114 - "dashboard.k6.js"
Cohesion: 0.43
Nodes (5): authHeaders(), dashboard(), options, setup(), tickHabit()

### Community 115 - "request"
Cohesion: 0.14
Nodes (20): createCategory(), deleteCategory(), updateCategory(), request(), createSubgoal(), deleteSubgoal(), setSubgoalComplete(), updateSubgoal() (+12 more)

### Community 116 - "api-deployment.yaml"
Cohesion: 0.33
Nodes (5): apiVersion, kind, metadata, name, namespace

### Community 117 - "namespace.yaml"
Cohesion: 0.40
Nodes (4): apiVersion, kind, metadata, name

### Community 118 - "livenessProbe"
Cohesion: 0.50
Nodes (4): livenessProbe, failureThreshold, httpGet, periodSeconds

### Community 119 - "readinessProbe"
Cohesion: 0.50
Nodes (4): readinessProbe, failureThreshold, httpGet, periodSeconds

### Community 120 - "securityContext"
Cohesion: 0.50
Nodes (4): securityContext, allowPrivilegeEscalation, capabilities, readOnlyRootFilesystem

### Community 121 - "template"
Cohesion: 0.50
Nodes (4): app, labels, template, metadata

### Community 122 - "resources"
Cohesion: 0.67
Nodes (3): resources, limits, requests

### Community 123 - "DashboardCalendar.svelte"
Cohesion: 0.14
Nodes (13): KINDS, byDay, cells, monthLabel, now, offset, Props, shown (+5 more)

### Community 124 - "main.ts"
Cohesion: 0.16
Nodes (13): Config, loadConfig(), REQUIRED, base, authAdmin, config, images, pool (+5 more)

### Community 126 - "app_src_lib_components_ui_index_button"
Cohesion: 0.11
Nodes (12): cancel(), input, {
		label,
		inputLabel,
		placeholder,
		onAdd,
		extra,
		onCancel,
		open = $bindable(false)
	}, link, onKeydown(), Props, base, title (+4 more)

### Community 127 - "Design"
Cohesion: 0.12
Nodes (16): Accessibility, Approaches, Builder's calls, Card, top to bottom, Design, Empty states, Ideas as seed packets, Ideas have a category (+8 more)

### Community 128 - "routes/+page.svelte"
Cohesion: 0.15
Nodes (11): items, Props, { stats, class: className = '' }, buildUpcomingFeed(), DashboardStats, actionError, { data }, dated (+3 more)

### Community 129 - "dueLabel"
Cohesion: 0.15
Nodes (12): Accessibility, Approaches, Builder's calls, Card, top to bottom, Design, Edge cases, Goal cards with growing plants, Intent (+4 more)

### Community 130 - "GoalsEmptyState.svelte"
Cohesion: 0.23
Nodes (8): GoalStatus, canCreate, { filter, narrowed, onCreate, onClear }, Props, GoalFilter, load(), readFilter(), FILTERS

### Community 132 - "Paper airplane for empty task views"
Cohesion: 0.20
Nodes (9): Approaches, Builder's calls, Design, Drawing, Intent, Motion, Paper airplane for empty task views, Scope (+1 more)

### Community 133 - "server/package.json"
Cohesion: 0.18
Nodes (10): @types/node@^26.6.6, directories, test, engines, node, @types/node, name, private (+2 more)

### Community 134 - "GoalSidebar.svelte"
Cohesion: 0.11
Nodes (14): descriptionOpen, dueInline, editButton, editingNote, longDescription, longMotivation, motivationOpen, overdue (+6 more)

### Community 135 - "Paper airplane empty state Implementation Plan"
Cohesion: 0.29
Nodes (6): newTask(), Global Constraints, Paper airplane empty state Implementation Plan, Review Focus, Task 1: Drawing and empty state in the tasks list, Task 2: Dashboard "Tasks today"

### Community 136 - "Unlit campfire for empty streaks"
Cohesion: 0.29
Nodes (6): Approaches, Builder's calls, Design, Intent, Scope, Unlit campfire for empty streaks

### Community 137 - "Review Focus"
Cohesion: 0.33
Nodes (5): Global Constraints, Idea seed packets Implementation Plan, Review Focus, Task 2: Packet, card and empty state (app), Task 3: Page, drawers and e2e

### Community 138 - "habitColors.ts"
Cohesion: 0.40
Nodes (4): colorOf(), HABIT_COLORS, HabitColor, habitColor()

### Community 139 - "Campfire empty state Implementation Plan"
Cohesion: 0.40
Nodes (4): Campfire empty state Implementation Plan, Global Constraints, Review Focus, Task 1: Campfire and both places

### Community 140 - "DashboardOnTime.spec.ts"
Cohesion: 0.18
Nodes (8): dueThisMonth, task, today, task, today, dayKey(), itemsByDueDay(), onTimeByDay()

### Community 141 - "scripts"
Cohesion: 0.18
Nodes (11): scripts, build, check, db:down, db:up, dev, migrate, openapi (+3 more)

### Community 142 - "routes/visionItems.ts"
Cohesion: 0.19
Nodes (10): Branch flow, Commands, Mushpoint, Rules that are easy to break, V4 Access control, Ctx, isOwnImagePath(), goalsRouter() (+2 more)

### Community 143 - "api/ideas.ts"
Cohesion: 0.27
Nodes (8): createIdea(), deleteIdea(), getIdea(), listIdeas(), listIdeaTags(), updateIdea(), IdeaInput, load()

### Community 144 - "openapi.spec.ts"
Cohesion: 0.33
Nodes (7): buildOpenApi(), error(), json(), Method, Op, operation(), out

### Community 146 - "welcome/+page.svelte"
Cohesion: 0.25
Nodes (8): setUsername(), USERNAME_PATTERN, busy, error, leaving, saving, submit(), username

### Community 147 - "ideaList.ts"
Cohesion: 0.32
Nodes (5): Tag, filterIdeas(), IdeaListFilter, ideas, tagSummary()

### Community 149 - "a11y.e2e.ts"
Cohesion: 0.29
Nodes (4): PUBLIC_ROUTES, SIGNED_IN_ROUTES, THEMES, WCAG_TAGS

### Community 150 - "crumbs.ts"
Cohesion: 0.50
Nodes (3): Crumb, crumbsFor(), SECTIONS

### Community 151 - "mobile.e2e.ts"
Cohesion: 0.29
Nodes (3): NARROW, ROUTES, TABS

### Community 152 - "api/settings.ts"
Cohesion: 0.60
Nodes (3): getSettings(), Settings, load()

## Knowledge Gaps
- **44 isolated node(s):** `RFC-3339`, `./.svelte-kit/tsconfig.json`, `RFC-3339`, `robots.txt (allow all crawling)`, `Wrench Icon SVG` (+39 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 1367 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **18 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `By chapter` connect `By chapter` to `format.ts`, `routes/visionItems.ts`?**
  _High betweenness centrality (0.128) - this node is a cross-community bridge._
- **Are the 2 inferred relationships involving `request()` (e.g. with `index.spec.ts` and `lib/images.spec.ts`) actually correct?**
  _`request()` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `RFC-3339`, `./.svelte-kit/tsconfig.json`, `RFC-3339` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `export.spec.ts` be split into smaller, more focused modules?**
  _Cohesion score 0.09647058823529411 - nodes in this community are weakly interconnected._
- **Why does `OWASP ASVS 4.0.3 Level 1 walk` connect `By chapter` to `Auth Flow Docs`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **Should `SQL Driver & Test DB` be split into smaller, more focused modules?**
  _Cohesion score 0.10823529411764705 - nodes in this community are weakly interconnected._
- **Why does `How Sign-In and Data Access Work (auth.md)` connect `Auth Flow Docs` to `Bug Log & App Shell`, `Server Design Docs`, `Project Docs & TODO`, `RLS as Isolation Boundary`, `Web Client README`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._