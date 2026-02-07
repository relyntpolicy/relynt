---
name: Admin dashboard and tenant onboarding
overview: Implement an admin-only dashboard (path or subdomain) for onboarding tenants, an approved-email-only signup flow tied to access requests, and client workspace onboarding steps. This requires new backend tables and APIs, frontend auth wiring, and clear separation between admin and client experiences.
todos: []
isProject: false
---

# Admin dashboard and tenant onboarding

## Current state

- **Request access** ([RequestAccessSection.tsx](frontend/components/sections/RequestAccessSection.tsx)): Form collects name, email, company, message but does not call any API; submissions are not stored.
- **Login / Signup** ([login/page.tsx](frontend/app/login/page.tsx), [signup/page.tsx](frontend/app/signup/page.tsx)): UI only; no Supabase Auth integration (no `signInWithPassword` / `signUp`).
- **Dashboard** ([app/(app)/app/layout.tsx](frontend/app/(app)/app/layout.tsx)): Uses internal demo API (X-Admin-Key); single "Workspace" placeholder; no real session or org context from auth.
- **Backend**: Has `POST /internal/create-org`, `POST /internal/claim-org`, `POST /internal/bootstrap-demo`, `POST /internal/set-org-slack`. No access-request storage, no "list/delete tenants" admin APIs, no concept of admin users or approved signups.

---

## Architecture overview

```mermaid
flowchart LR
  subgraph public_site
    RequestAccess[Request Access form]
    Signup[Signup - approved email only]
    Login[Login]
  end
  subgraph admin_area
    AdminDashboard[Admin dashboard]
    Approve[Approve request]
    Onboard[Onboard tenant UI]
    Remove[Remove tenant]
  end
  subgraph client_area
    ClientDashboard[Client app dashboard]
    SettingsOnboarding[Settings onboarding steps]
  end
  RequestAccess -->|POST /api/access-requests| Backend
  Backend -->|access_requests table| DB[(DB)]
  AdminDashboard -->|X-Admin-Key| InternalAPI[Internal API]
  InternalAPI -->|create-org claim-org bootstrap| Backend
  Approve --> InternalAPI
  Signup -->|Supabase signUp| Auth[Supabase Auth]
  Signup -->|check approved email| Backend
  Login --> Auth
  Auth --> ClientDashboard
  ClientDashboard -->|JWT + org| DashboardAPI[Dashboard API]
  ClientDashboard --> SettingsOnboarding
```



---

## Phase 1: Data model and backend for access requests and admin

**1.1 New Supabase migration**

- **Table `access_requests**`: `id` (uuid), `email` (text, unique per approved), `company_name` (text), `name` (text), `message` (text nullable), `status` (enum: `pending` | `approved` | `rejected`), `org_id` (uuid nullable, FK to organizations), `created_at`, `updated_at`, `approved_at` (timestamptz nullable), `approved_by` (text nullable, admin identifier), `claimed_at` (timestamptz nullable). Index on `email`, `status`.
- **Table `admin_users**` (or use app_metadata): Store who can access the admin dashboard. Simplest: `admin_users(id, email, invited_by_email, created_at)`. Alternative: Supabase `app_metadata.role = 'admin'` set via dashboard or backend for specific user IDs (no new table). Recommend **env-based first**: `RELYNT_ADMIN_EMAILS=you@company.com,other@company.com` in backend; add table + invite flow later.

**1.2 Backend: access request API**

- **POST /api/access-requests** (public, rate-limited): Body `{ name, email, company_name?, message? }`. Insert into `access_requests` with `status: 'pending'`. Return 201. (Implement in backend; frontend will call it. Optionally add a simple captcha or rate limit by IP.)
- **GET /internal/access-requests**: Requires X-Admin-Key. Returns list of access requests (all or filter by status). Used by admin dashboard.
- **POST /internal/access-requests/:id/approve**: Requires X-Admin-Key. Body optional e.g. `{ org_slug? }`. Logic: (1) Create org via existing `create-org` logic (org_name from company_name, owner_email from request email); (2) Set `access_requests.org_id`, `status = 'approved'`, `approved_at`, `approved_by`; (3) If owner already exists in Auth, create membership (as create-org does). Return org_id and instructions (e.g. "User can sign up with this email").
- **POST /internal/access-requests/:id/reject**: Set status to `rejected`.

**1.3 Backend: admin identity and tenant management**

- **Admin check**: Middleware or API layer that, for admin routes, accepts either (a) X-Admin-Key (server-side only, for server-to-server or server-rendered admin UI), or (b) Supabase JWT where the user’s email is in `RELYNT_ADMIN_EMAILS` (or in `admin_users` table when added). So: add **GET /internal/admin/me** or similar that requires JWT and returns 200 only if email is admin (so frontend can protect admin pages).
- **List tenants**: **GET /internal/organizations** (X-Admin-Key or admin JWT). Select from `organizations` (and optionally join counts: agents, members). Return list for admin UI.
- **Remove tenant**: **DELETE /internal/organizations/:id** (X-Admin-Key or admin JWT). Soft-delete or cascade: decide policy (e.g. delete org and related data, or mark inactive). Implement according to policy.

Keep existing internal create-org, claim-org, bootstrap-demo, set-org-slack; the new approve endpoint can call into the same logic.

---

## Phase 2: Admin dashboard (UI)

**2.1 URL strategy**

- **Option A (recommended for first release)**: Path-based admin: `**/admin**` (e.g. `relyntpolicy.com/admin`). Single Next.js app; no DNS or hosting changes. Use middleware to protect `/admin/*`: require valid session and admin email (call backend GET /internal/admin/me or check server-side).
- **Option B**: Subdomain `**admin.relyntpolicy.com**`. Same app: in Next.js middleware, read `request.headers.get('host')` (or `x-forwarded-host`); if host is `admin.relyntpolicy.com`, rewrite to `/admin` (or serve a dedicated layout under a route group keyed by host). Requires DNS and hosting to route the subdomain to the same app.

Implement Option A first; document how to switch to Option B (middleware + optional rewrite).

**2.2 Admin layout and auth**

- **Routes**: `app/(admin)/admin/layout.tsx` and pages under `app/(admin)/admin/`: e.g. `dashboard/page.tsx`, `tenants/page.tsx`, `tenants/onboard/page.tsx` (or onboard as modal/section on tenant detail), `access-requests/page.tsx`, `settings/page.tsx` (invite admin employees later).
- **Layout**: Dedicated admin shell: sidebar (Dashboard, Access requests, Tenants, Settings), top bar with admin user email. No client nav (Overview, Agents, etc.).
- **Auth**: Admin login must use the same Supabase Auth (email/password or OAuth). On load of any `/admin` route: if no session, redirect to `/login?next=/admin`. If session exists, call **GET /internal/admin/me** with Bearer token; if 403 (not admin), redirect to `/app` or show "Access denied". Store admin state in context or from the me response.
- **Server-side**: For pages under `(admin)`, optionally use a server component or API route that validates session (Supabase getSession) and admin status (backend or env list) so that direct URL access is protected even if client is slow.

**2.3 Access requests page**

- **GET /internal/access-requests** to list requests. Table: name, email, company, message, status, created at. Actions: Approve, Reject.
- **Approve**: Call **POST /internal/access-requests/:id/approve**. Show success and copy: "Invite sent; user can sign up at /signup with email X and set password."
- **Reject**: Call **POST /internal/access-requests/:id/reject**. Refresh list.

**2.4 Tenants page**

- **GET /internal/organizations** to list orgs. Table: org name, slug, id, created at, member/agent counts if available. Actions: View/Onboard, Remove.
- **Onboard (per tenant)**: Reuse existing internal flows in a clear UI: show org name and id; form or steps to (1) Run bootstrap (bootstrap-demo with that org_id) and show credential once, (2) Optional: set Slack (set-org-slack). Link to "Create org" manually (create-org) for tenants not coming from access requests.
- **Remove**: Confirm dialog then **DELETE /internal/organizations/:id**.

**2.5 Invite other admins (later)**

- **Settings**: Form "Invite admin by email". Backend: insert into `admin_users` (or send invite link that sets app_metadata). Invitee signs up or logs in; admin check includes them. Can be Phase 3.

---

## Phase 3: Approved-email-only signup and login

**3.1 Request-access form persistence**

- In [RequestAccessSection.tsx](frontend/components/sections/RequestAccessSection.tsx), on submit: POST to backend **POST /api/access-requests** with `{ name, email, company_name, message }`. On success show "Thanks — we've received your request...". Backend stores in `access_requests` with `status: 'pending'`.

**3.2 Signup: only approved emails**

- In [signup/page.tsx](frontend/app/signup/page.tsx): Form fields: email, password, confirm password. (Remove company name from signup; it’s already on the access request.)
- Before calling Supabase `signUp`: Call backend **GET /api/access-requests/check?email=...** (public). Backend returns 200 with `{ allowed: true, company_name?: string }` if there is an approved request for that email and `claimed_at` is null; otherwise 200 `{ allowed: false }` or 404.
- If not allowed: show "This email is not approved for signup. Request access first."
- If allowed: Supabase `auth.signUp({ email, password })`. On success, backend must **claim** the request: set `claimed_at = now()`, and create membership for the new user to `access_requests.org_id` (call claim-org with that org_id and the new user’s id from Supabase). Claim can be triggered by: (a) Supabase Auth webhook (user created) calling an internal endpoint with user id and email, or (b) frontend after signUp calling **POST /api/claim-invite** with session (backend reads user id and email from JWT, finds approved access_request by email, creates membership, sets claimed_at). (b) is simpler and works with existing claim-org.
- **POST /api/claim-invite** (authenticated): Requires valid Supabase JWT. Body optional. Backend: get user id and email from JWT; find `access_requests` where email = and status = 'approved' and claimed_at is null; if found, call existing claim-org logic (insert membership for that user_id and org_id), set claimed_at; return org_id and org name. Frontend then redirects to `/app` (with org context).

**3.3 Login**

- In [login/page.tsx](frontend/app/login/page.tsx): Wire form to Supabase `signInWithPassword({ email, password })`. On success, redirect to `next` query param or `/app`. Session will be used by (app) layout and dashboard API.

**3.4 App layout: session and org**

- Protect `(app)/app/*`: if no Supabase session, redirect to `/login?next=/app`.
- Load user memberships (from backend or Supabase RPC) to get current org(s). Sidebar shows **company name** (org name) as workspace label instead of "Workspace". If multiple orgs, show switcher (dropdown or sidebar item) and send `X-Organization-Id` with dashboard API requests (backend auth plugin already supports this).
- Ensure dashboard API calls use Supabase JWT (Bearer) and optional X-Organization-Id; stop using X-Admin-Key for the main client dashboard (keep demo page as-is or behind a feature flag). So: Overview, Agents, Policies, Receipts should use `/v1/dashboard/*` with user token; only Demo can keep internal demo endpoints.

---

## Phase 4: Client onboarding steps in Settings

**4.1 Per-tenant onboarding checklist**

- Backend: **GET /v1/dashboard/onboarding-checklist** (authenticated, org-scoped). Returns steps and completion: e.g. create agent (count > 0), create policy (count > 0), create connector (count > 0), optional: configure Slack. Reuse pattern from [GET /internal/demo/onboarding-checklist](backend/src/routes/internal/index.ts) but for the current user’s org (from JWT + memberships).
- Frontend: New or refactor [app/(app)/app/settings/onboarding/page.tsx](frontend/app/(app)/app/settings/onboarding/page.tsx). If request has valid org (not demo-only): fetch `/v1/dashboard/onboarding-checklist`, show steps with progress (e.g. checkmarks), links to Agents, Policies, Connectors, Settings. Step-by-step copy: "Create your first agent", "Add a policy", "Connect a tool", etc. If no org (shouldn’t happen after claim), show empty state.

**4.2 Post-login redirect for new users**

- After login or after claim-invite: if you want to emphasize onboarding, redirect to `/app/settings/onboarding` instead of `/app` when the checklist is incomplete; otherwise redirect to `/app` and show a banner "Complete setup" linking to settings/onboarding.

---

## Phase 5: Subdomain and invite admins (optional)

**5.1 Subdomain (admin.relyntpolicy.com)**

- Next.js middleware: read host; if `admin.<yourdomain>`, rewrite to `/admin` or set a header used by layout. Ensure login redirect and cookies work for that host (same site or configured domain).
- Deploy: ensure DNS points admin.relyntpolicy.com to the same app (e.g. Vercel project); add host in project settings if needed.

**5.2 Invite employees to admin**

- Add `admin_users` table and **POST /internal/admin/invite** (admin-only): body `{ email }`. Insert row; optionally send email with magic link to signup/login and then they get admin access once their email is in the table. Admin check: allow if user email is in env RELYNT_ADMIN_EMAILS or in admin_users.

---

## Implementation order (step-by-step)

1. **Migration**: Add `access_requests` table (and optionally `admin_users`).
2. **Backend**: POST /api/access-requests (public), GET/approve/reject internal access-requests; GET /internal/admin/me (admin check by email); GET /internal/organizations, DELETE /internal/organizations/:id; GET /api/access-requests/check, POST /api/claim-invite (authenticated).
3. **Frontend – Request access**: Wire form to POST /api/access-requests.
4. **Frontend – Auth**: Wire login (Supabase signInWithPassword) and signup (check approved email, Supabase signUp, then POST /api/claim-invite). Protect (app) routes with session.
5. **Frontend – App layout**: Load org from memberships; show company name; use Bearer + X-Organization-Id for dashboard API where applicable.
6. **Frontend – Admin**: Create (admin) route group; admin layout and auth (redirect if not admin); Access requests page; Tenants page with list, onboard (bootstrap + Slack), remove. Use X-Admin-Key from server-side (e.g. Next API routes that proxy to backend with key) or admin JWT for GET /internal/admin/me and internal calls.
7. **Backend**: GET /v1/dashboard/onboarding-checklist for current org.
8. **Frontend – Settings onboarding**: Consume checklist API; show step-by-step UI; optional post-login redirect to onboarding when incomplete.

---

## Security and configuration

- **Admin key**: Keep X-Admin-Key for server-side and internal scripts; do not expose in client for admin UI if you add JWT-based admin check. Prefer Next.js API routes that proxy to the backend with the key.
- **CORS**: Allow frontend origin for public endpoints (e.g. POST /api/access-requests).
- **Rate limiting**: Add for POST /api/access-requests and login/signup to prevent abuse.
- **Env**: Backend: `RELYNT_ADMIN_EMAILS` (comma-separated). Frontend: no admin key in browser; use server-side proxy or admin JWT only.

---

## Files to add or change (summary)


| Area                          | Action                                                                                                                                                             |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Backend migrations            | New migration: `access_requests` (and optionally `admin_users`)                                                                                                    |
| Backend routes                | New: public access-request create + check; internal access-request list/approve/reject; internal admin/me, organizations list/delete; claim-invite (authenticated) |
| Backend config                | RELYNT_ADMIN_EMAILS or admin_users lookup                                                                                                                          |
| Frontend RequestAccessSection | POST to backend on submit                                                                                                                                          |
| Frontend login/signup         | Supabase Auth + approved-email check + claim-invite call                                                                                                           |
| Frontend (app) layout         | Session guard; load org; show company name; use JWT for dashboard                                                                                                  |
| Frontend (admin)              | New route group and pages; admin layout; protect by admin check                                                                                                    |
| Dashboard API                 | Use JWT for client app; add GET /v1/dashboard/onboarding-checklist                                                                                                 |
| Settings onboarding           | Fetch checklist for current org; step-by-step UI                                                                                                                   |


This plan keeps client and admin experiences separate, uses approved emails as the single source of truth for who can sign up, and reuses existing create-org, claim-org, and bootstrap-demo flows for onboarding tenants from the admin dashboard.