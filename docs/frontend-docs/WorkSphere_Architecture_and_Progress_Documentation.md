# WorkSphere — Architecture, Folder Structure & Project Progress Documentation

**Version:** 3.0  
**Documentation date:** 5 December 2026  
**Project:** Multi-Tenant Project Management & Workflow Automation Platform  
**Project status:** Active development

> **Accuracy statement:** This document combines (1) implementation details recorded and confirmed during the WorkSphere project, (2) the previously supplied progress documentation, and (3) clearly labeled target architecture recommendations. A target folder or component is not claimed to exist unless it is marked as implemented/known. The repository was not directly inspected during this documentation update; validate the tree against the current checkout before treating it as an exact file inventory.

---

# 1. Executive overview

WorkSphere is a multi-tenant project management and workflow automation platform. It is being developed as a monorepo with:

- **Web application:** Next.js App Router, React, TypeScript, Tailwind CSS.
- **API application:** Node.js, Express, TypeScript.
- **Relational database:** PostgreSQL accessed through `pg`.
- **Authentication:** JWT access/refresh session model with backend-managed HttpOnly cookies.
- **Frontend state:** Redux Toolkit for global client state and TanStack Query for server state.
- **File storage:** Cloudinary for task attachments.
- **Planned supporting services:** Redis/BullMQ for background jobs and a Python FastAPI service for analytics.

The confirmed frontend work includes authentication, protected application shell, organization switching, dashboard, project listing and details, and Task CRUD. Backend APIs have also been implemented and manually tested for several additional domains. The frontend for Teams, Subtasks, Comments, and Attachments is not confirmed complete.

## 1.1 Status vocabulary

| Label | Meaning |
|---|---|
| **Implemented and confirmed** | The implementation was reported working by the user |
| **Implemented / manually tested** | Implementation and manual testing were recorded |
| **Partially implemented** | Some layers exist; full user-facing workflow is not complete |
| **Backend available** | API capability exists; frontend integration is pending or unconfirmed |
| **Target / planned** | Architecture or feature direction, not claimed as implemented |

---

# 2. Product scope

## 2.1 Product domains

| Domain | Purpose | Current known state |
|---|---|---|
| Authentication | Register, login, session refresh, logout | Backend + frontend core flow implemented |
| Organizations | Tenant boundary and organization membership | Create/list/switch frontend confirmed |
| Teams | Organize members inside an organization | Backend available; frontend not complete |
| Projects | Group project work | Backend + frontend CRUD confirmed |
| Milestones | Track project checkpoints | Backend + frontend service/hooks; dedicated UI unconfirmed |
| Tasks | Track actionable work | Backend + frontend CRUD confirmed |
| Subtasks | Break tasks into smaller work items | Backend available; frontend pending |
| Comments | Collaboration on tasks | Backend available; frontend pending |
| Attachments | Files associated with tasks | Backend available; frontend pending |
| Dashboard | Overview of project/task/milestone state | Frontend implemented and confirmed |
| Activity / notifications | User awareness and history | Planned or partial; complete workflow not confirmed |
| Automation / analytics | Workflow rules and insights | Wider architecture direction; not confirmed complete |

## 2.2 Multi-tenancy principle

An organization is the tenant boundary. User access to organization-owned resources is expected to be validated by the backend using membership and role information.

The frontend's active organization selection is a navigation and data-fetching context. It is **not** a security boundary. Every protected API operation must independently verify:

1. The authenticated user/session.
2. The user's membership in the requested organization.
3. The user's role/permission for the operation.
4. That the target resource belongs to the requested organization and parent resource.

---

# 3. System architecture

## 3.1 High-level logical architecture

```mermaid
flowchart TB
    U[User / Browser]
    WEB[Next.js Web App]
    API[Express REST API]
    AUTH[Authentication + RBAC + Tenant Checks]
    DB[(PostgreSQL)]
    CLOUD[Cloudinary]
    REDIS[(Redis)]
    WORKER[BullMQ Worker]
    PY[Python FastAPI Analytics Service]

    U --> WEB
    WEB -->|HTTPS / JSON / cookies| API
    API --> AUTH
    AUTH --> DB
    API -->|File upload / delivery integration| CLOUD
    API -.->|Planned async jobs| REDIS
    REDIS -.-> WORKER
    WORKER -.-> PY
    PY -.-> DB
```

**Diagram interpretation**
- The browser uses the Next.js application.
- The web application calls the Express API using versioned REST endpoints.
- The Express API is the trusted boundary for authentication, authorization, tenant isolation, and database access.
- PostgreSQL is the system of record for relational application data.
- Cloudinary is the external file-storage integration recorded for task attachments.
- Redis/BullMQ and the Python analytics service are shown as target architecture components. Their complete integration is not confirmed.

## 3.2 Runtime / deployment view

```mermaid
flowchart LR
    subgraph Local_Development
        Browser[Browser :3000]
        Next[apps/web - Next.js]
        Express[apps/api - Express :8000]
        Postgres[(PostgreSQL 17)]
        Compose[infra/docker-compose.yml]
        Compose -. manages .-> Postgres
        Browser --> Next
        Next -->|/api/v1| Express
        Express --> Postgres
    end
    Express --> Cloudinary[Cloudinary - external storage]
```

Known local endpoints:
- Frontend: `http://localhost:3000`
- API: `http://localhost:8000`
- API base path: `/api/v1`

The local database is run using Docker Compose from `infra/docker-compose.yml`. The recorded database is `worksphere_db`, with a `worksphere_user` account. Do not publish real credentials.

## 3.3 Frontend component architecture

```mermaid
flowchart TB
    App[Next.js App Router]
    Root[Root Layout]
    Providers[AppProviders]
    Redux[Redux Provider]
    AuthInit[AuthInitializer]
    Query[TanStack Query Provider]
    Routes[Route Groups / Pages]
    Guard[ProtectedRoute / GuestRoute]
    Layout[AppLayout]
    Features[Feature UI]
    Hooks[Feature Hooks]
    Services[API Service Modules]
    Axios[Shared Axios API Client]
    API[Express API]

    App --> Root --> Providers
    Providers --> Redux
    Providers --> AuthInit
    Providers --> Query
    Root --> Routes
    Routes --> Guard
    Guard --> Layout
    Layout --> Features
    Features --> Hooks
    Hooks --> Services
    Services --> Axios
    Axios --> API
```

**Separation of responsibilities**
- `app/`: route entry points and route-level layouts.
- `components/`: reusable UI and application-shell components.
- `features/`: feature-specific forms, dialogs, schemas, hooks, and UI.
- `services/`: API request functions and response-facing types.
- `lib/`: shared infrastructure such as Axios client and API error handling.
- `redux/`: global client state.
- `providers/`: application-wide provider composition.
- TanStack Query: server data, caching, mutation lifecycle, and query invalidation.
- Redux: authentication, active organization, and global UI state.

## 3.4 Backend request architecture

```mermaid
sequenceDiagram
    participant Browser
    participant Next as Next.js UI
    participant Axios as Axios API Client
    participant API as Express API
    participant Auth as Auth / RBAC / Tenant Middleware
    participant Service as Feature Service
    participant DB as PostgreSQL

    Browser->>Next: User action
    Next->>Axios: Call feature service
    Axios->>API: HTTP request + HttpOnly cookies
    API->>Auth: Authenticate and authorize
    Auth->>DB: Resolve user, membership, tenant scope
    DB-->>Auth: Identity and membership data
    Auth-->>API: Authorized request context
    API->>Service: Execute domain operation
    Service->>DB: Parameterized SQL
    DB-->>Service: Result
    Service-->>API: Domain result
    API-->>Axios: JSON response
    Axios-->>Next: Response / error
    Next-->>Browser: Updated UI
```

This sequence is a logical description of the known architecture. Exact middleware names and all internal backend layers have not been inventoried in this documentation task.

## 3.5 Authentication lifecycle

```mermaid
sequenceDiagram
    participant User
    participant Web as Next.js Frontend
    participant Redux as Auth Slice
    participant API as Express Auth API
    participant DB as PostgreSQL

    User->>Web: Open application
    Web->>Redux: initializeAuth()
    Redux->>API: GET current user (cookie credentials)
    alt Valid access session
        API->>DB: Validate session/user
        DB-->>API: User
        API-->>Redux: Current user
        Redux-->>Web: Authenticated
    else Access request fails
        Redux->>API: Refresh session
        API->>DB: Validate and rotate refresh session
        DB-->>API: Updated session
        API-->>Redux: Refresh success
        Redux->>API: Retrieve current user again
        API-->>Redux: Current user
        Redux-->>Web: Authenticated
    else Refresh also fails
        Redux-->>Web: Logged-out state
    end
```

Known cookie names:
- `ws_access_token`
- `ws_refresh_token`

Recorded token settings:
- Access token: 15 minutes.
- Refresh token: 7 days.
- Refresh token hash: SHA-256.
- Refresh rotation: transaction with `SELECT FOR UPDATE`.
- Cookies: HttpOnly, SameSite Lax, Secure in production.

Known follow-up: the Axios refresh interceptor was noted as not automatically clearing Redux auth state when refresh fails. Review this separately from the initialization flow.

---

# 4. Technology decisions

## 4.1 Frontend stack

| Area | Technology |
|---|---|
| Framework | Next.js 16.4.6 (App Router) |
| UI library | React 19.3.0 |
| Language | TypeScript |
| CSS | Tailwind CSS 4.3.3 |
| Global client state | Redux Toolkit + React-Redux |
| Server state | TanStack Query |
| HTTP | Axios |
| Forms | React Hook Form |
| Validation | Zod |
| Icons | lucide-react |
| Toasts | Sonner |
| Package manager | npm |

## 4.2 Backend / infrastructure stack

| Area | Technology / recorded choice |
|---|---|
| Runtime | Node.js |
| API framework | Express |
| Language | TypeScript |
| Database | PostgreSQL 17 |
| DB driver | `pg` |
| Schema changes | Manual SQL migrations |
| Password hashing | bcrypt |
| Session tokens | JWT access + refresh |
| File storage | Cloudinary |
| Containers | Docker / Docker Compose |
| Background processing | Redis + BullMQ (target / planned integration) |
| Analytics service | Python FastAPI (target / planned integration) |

**Important:** Prisma was removed from the chosen implementation. The active approach is raw SQL through `pg` and manually written migrations.

---

# 5. Detailed repository and folder structure

This section intentionally separates the **known implementation tree** from the **recommended target organization**. It does not claim every target folder exists.

## 5.1 Monorepo root

```text
WorkSphere/
├── apps/
│   ├── web/                         # Implemented Next.js application
│   └── api/                         # Implemented Express API
├── infra/
│   └── docker-compose.yml           # Known local infrastructure file
├── README.md                        # Root project overview (update with supplied README)
└── WorkSphere_Architecture_and_Progress_Documentation.md
```

The root tree above is a compact overview. Only paths explicitly recorded in the project context are identified as known.

## 5.2 Frontend — known implementation paths

```text
apps/web/
└── src/
    ├── app/
    │   ├── dashboard/
    │   │   ├── layout.tsx
    │   │   ├── page.tsx
    │   │   ├── projects/
    │   │   │   ├── page.tsx
    │   │   │   ├── projects-client.tsx
    │   │   │   └── [projectId]/
    │   │   │       ├── page.tsx
    │   │   │       └── project-details-client.tsx
    │   │   └── tasks/
    │   │       ├── page.tsx
    │   │       ├── tasks-client.tsx
    │   │       └── [taskId]/
    │   │           ├── page.tsx
    │   │           └── task-details-client.tsx
    │   ├── login/
    │   │   └── page.tsx
    │   ├── register/
    │   │   └── page.tsx
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    │
    ├── components/
    │   ├── ui/
    │   │   ├── input.tsx
    │   │   ├── password-input.tsx
    │   │   ├── button.tsx
    │   │   ├── form-field.tsx
    │   │   └── select.tsx
    │   ├── shared/
    │   │   ├── auth-layout.tsx
    │   │   ├── protected-route.tsx
    │   │   └── guest-route.tsx
    │   └── layout/
    │       ├── card.tsx
    │       ├── badge.tsx
    │       ├── stat-card.tsx
    │       ├── progress.tsx
    │       ├── avatar.tsx
    │       ├── dialog.tsx
    │       ├── breadcrumbs.tsx
    │       ├── page-header.tsx
    │       ├── data-table.tsx
    │       ├── sidebar-nav-item.tsx
    │       ├── sidebar-section.tsx
    │       ├── organization-switcher.tsx
    │       ├── sidebar-logo.tsx
    │       ├── sidebar-user.tsx
    │       ├── sidebar.tsx
    │       ├── search-input.tsx
    │       ├── notification-button.tsx
    │       ├── theme-toggle.tsx
    │       ├── topbar.tsx
    │       └── app-layout.tsx
    │
    ├── features/
    │   ├── auth/
    │   │   ├── components/
    │   │   │   ├── login-form.tsx
    │   │   │   └── register-form.tsx
    │   │   └── schemas/
    │   │       └── auth.schema.ts
    │   ├── organizations/
    │   │   ├── components/
    │   │   │   └── organization-create-dialog.tsx
    │   │   └── hooks/
    │   │       └── use-organizations.ts
    │   ├── projects/
    │   │   ├── components/
    │   │   │   ├── create-project-dialog.tsx
    │   │   │   ├── edit-project-dialog.tsx
    │   │   │   └── delete-project-dialog.tsx
    │   │   └── hooks/
    │   │       └── use-projects.ts
    │   ├── milestones/
    │   │   └── hooks/
    │   │       └── use-milestones.ts
    │   └── tasks/
    │       ├── components/
    │       │   ├── create-task-dialog.tsx
    │       │   ├── edit-task-dialog.tsx
    │       │   └── delete-task-dialog.tsx
    │       ├── hooks/
    │       │   └── use-tasks.ts
    │       └── schemas/
    │           └── task.schema.ts
    │
    ├── lib/
    │   ├── api-client.ts
    │   └── api-error.ts
    ├── providers/
    │   ├── app-providers.tsx
    │   ├── auth-initializer.tsx
    │   └── query-provider.tsx
    ├── redux/
    │   ├── hooks.ts
    │   ├── provider.tsx
    │   ├── store.ts
    │   └── slices/
    │       ├── authSlice.ts
    │       ├── organizationSlice.ts
    │       └── uiSlice.ts
    ├── services/
    │   ├── auth/
    │   │   └── auth.service.ts
    │   ├── organizations/
    │   │   └── organization.service.ts
    │   ├── projects/
    │   │   └── project.service.ts
    │   ├── milestones/
    │   │   └── milestone.service.ts
    │   └── tasks/
    │       └── task.service.ts
    ├── types/
    │   ├── api.types.ts
    │   └── auth.types.ts
    └── utils/
        └── status-variants.ts
```

**Tree notes**
- This is a progress-oriented inventory of paths recorded in the conversation.
- `dashboard/page.tsx` is shown because the dashboard UI was later confirmed. If the current repository uses a different route file arrangement, update this tree to match it.
- Some exact files may have additional siblings not listed here.
- `utils/status-variants.ts` was recorded as created by the user; verify its exact filename in the current repository.
- The tree does not imply that a dedicated Milestones page, Teams page, Subtasks UI, Comments UI, or Attachments UI exists.

## 5.3 Frontend folder responsibilities

| Folder | Responsibility | What belongs there |
|---|---|---|
| `app/` | Next.js routing | Route pages, route layouts, thin server wrappers |
| `components/ui/` | Basic reusable controls | Button, input, select, form field |
| `components/layout/` | Reusable application layout/presentation | Sidebar, topbar, cards, tables, dialogs |
| `components/shared/` | Cross-feature shared components | Auth layout, route guards |
| `features/<domain>/components/` | Domain-specific UI | Forms, dialogs, feature-specific views |
| `features/<domain>/hooks/` | Feature behavior and query orchestration | TanStack Query hooks, mutations |
| `features/<domain>/schemas/` | Feature form validation | Zod schemas |
| `services/<domain>/` | HTTP/API functions and data types | Request methods, response types |
| `lib/` | Shared infrastructure | Axios client, API error normalization |
| `providers/` | App-wide provider setup | Redux, Query, auth initialization |
| `redux/` | Global client state | Store, slices, typed hooks |
| `types/` | Shared TypeScript types | API/auth shared contracts |
| `utils/` | Small pure helpers | Status-to-badge mappings |

### Recommended feature-module pattern

When a new domain is added, follow this pattern only where the files are needed:

```text
features/<domain>/
├── components/       # Feature UI: dialogs, forms, panels
├── hooks/            # Queries and mutations
└── schemas/          # Zod validation schemas

services/<domain>/
└── <domain>.service.ts
```

Do not create empty folders or duplicate components just to match a template. Reuse existing UI components first.

## 5.4 Backend — known paths and safe target organization

The backend details recorded with certainty are:
- Application root: `apps/api/`
- Entry point used by dev script: `src/server.ts`
- Migration runner: `src/scripts/migrate.ts`
- Build output: `dist/server.js`
- Express + TypeScript
- PostgreSQL through `pg`
- Manually written SQL migrations

The complete backend source tree was not supplied for this documentation update. Therefore, the following is a **recommended organization**, not a claim that these exact folders/files already exist:

```text
apps/api/
├── src/
│   ├── server.ts                  # Known dev entry point
│   ├── app.ts                     # Suggested: Express app composition
│   ├── config/                    # Suggested: env/config parsing
│   ├── database/                  # Suggested: pg pool and transaction helpers
│   ├── migrations/                # Suggested: numbered SQL migrations
│   ├── scripts/
│   │   └── migrate.ts             # Known migration runner
│   ├── middleware/                # Suggested: auth, validation, error handling
│   ├── modules/
│   │   ├── auth/                  # Suggested domain module
│   │   ├── organizations/
│   │   ├── teams/
│   │   ├── projects/
│   │   ├── milestones/
│   │   ├── tasks/
│   │   ├── subtasks/
│   │   ├── comments/
│   │   └── attachments/
│   ├── utils/                     # Suggested shared helpers
│   └── types/                     # Suggested shared API types
├── package.json
└── tsconfig.json
```

If the current API uses `controllers/`, `routes/`, `repositories/`, or `services/` at a different level, preserve the actual structure rather than moving files solely to match this proposal.

## 5.5 Suggested backend domain layering

A clean domain module can use these responsibilities if they match the existing codebase:

```text
domain module
  route       -> declares HTTP endpoint and middleware
  controller  -> translates HTTP request/response
  service     -> business rules and transaction orchestration
  repository  -> parameterized SQL and database reads/writes
  validation  -> request schema validation
```

This is an architectural convention, not an assertion that every module currently has all five layers.

## 5.6 Infrastructure and future services

```text
infra/
└── docker-compose.yml       # Known local Compose file

apps/
├── web/                     # Next.js frontend
└── api/                     # Express API

services/                    # Target location only; not confirmed present
├── worker/                  # Planned Redis/BullMQ background processing
└── analytics/               # Planned Python FastAPI analytics service
```

The `services/` directory above is a suggested future monorepo organization only. Do not create it until those services are actually introduced.

---

# 6. Database design and tenant boundaries

## 6.1 Recorded migration domains

| Migration | Tables/domain recorded |
|---|---|
| 000 | Migration tracking |
| 001 | Users, organizations, memberships, invitations, sessions |
| 002 | Teams |
| 003 | Projects |
| 004 | Milestones |
| 005 | Tasks and subtasks |
| 006 | Comments |
| 007 | Attachments |
| 008 | Attachment resource type |

The migration runner is recorded at `apps/api/src/scripts/migrate.ts`.

## 6.2 Conceptual entity relationship

```mermaid
erDiagram
    USERS ||--o{ ORGANIZATION_MEMBERSHIPS : joins
    ORGANIZATIONS ||--o{ ORGANIZATION_MEMBERSHIPS : contains
    ORGANIZATIONS ||--o{ TEAMS : contains
    ORGANIZATIONS ||--o{ PROJECTS : owns
    PROJECTS ||--o{ MILESTONES : has
    PROJECTS ||--o{ TASKS : contains
    MILESTONES o|--o{ TASKS : groups
    TASKS ||--o{ SUBTASKS : breaks_into
    TASKS ||--o{ COMMENTS : receives
    TASKS ||--o{ ATTACHMENTS : may_have
```

**ERD caution:** This is a conceptual domain map derived from the migration domains and project scope. It is not a column-accurate schema diagram. Exact table names, columns, cardinalities, and every FK must be checked in the SQL migrations.

## 6.3 Tenant integrity

The project record notes composite tenant-aware foreign keys for many resources. Continue to enforce organization ownership in database constraints where appropriate and in backend authorization checks. Do not rely on client-provided `organizationId` without validating membership and resource ownership on the server.

---

# 7. Authentication, authorization, and request flow

## 7.1 Auth design

- Passwords are hashed using bcrypt (recorded rounds: 12).
- Access JWT lifetime: 15 minutes.
- Refresh JWT lifetime: 7 days.
- Refresh token is stored hashed with SHA-256.
- Refresh rotation is transaction-based and uses `SELECT FOR UPDATE`.
- Cookies: `ws_access_token`, `ws_refresh_token`.
- Cookies are HttpOnly and SameSite Lax; Secure is enabled in production.
- Refresh cookie path is scoped to `/api/v1/auth`.

## 7.2 Frontend session initialization

`AuthInitializer` dispatches `initializeAuth` when providers mount. The recorded flow attempts to fetch the current user; if that fails, it attempts refresh and then fetches the current user again. If both attempts fail, Redux settles into a logged-out state.

## 7.3 RBAC and tenant isolation

Recorded roles:
- Platform: `USER`, `SUPER_ADMIN`
- Organization: `OWNER`, `ORG_ADMIN`, `PROJECT_MANAGER`, `TEAM_MEMBER`, `AUDITOR`

The project record notes that active organization members can read tasks while manager roles can create/update/delete tasks. Treat backend rules as authoritative; confirm all exact permission matrices in the current middleware/service implementation before documenting them as a full RBAC policy.

## 7.4 Security boundary

- Frontend route guards only control navigation and rendering.
- API middleware/services must validate identity, role, membership, and tenant ownership.
- Do not store JWTs in localStorage.
- Do not expose secrets in client-side environment variables.
- Refresh failure state handling and additional CSRF/session hardening remain follow-ups.

---

# 8. Frontend feature implementation details

## 8.1 Application shell

**Status: Implemented and user-confirmed.**

Recorded components include:
- `sidebar.tsx`
- `topbar.tsx`
- `app-layout.tsx`
- `organization-switcher.tsx`
- `theme-toggle.tsx`
- `notification-button.tsx`
- sidebar logo/user/navigation components

The shell is integrated into the protected dashboard layout. The user confirmed the layout/sidebar behavior.

## 8.2 Organizations

**Status: Core flow implemented and user-confirmed.**

Known files:
- `services/organizations/organization.service.ts`
- `features/organizations/hooks/use-organizations.ts`
- `features/organizations/components/organization-create-dialog.tsx`
- Redux organization slice

Confirmed behavior:
- Create organization.
- Fetch/list user's organizations.
- Switch active organization.
- Newly created organization becomes active.
- Active organization persists across refresh using localStorage keyed by user ID.

The user requested no new sorting of organizations; preserve existing query order unless requirements change.

## 8.3 Dashboard

**Status: Implemented and user-confirmed.**

The dashboard UI and `useDashboardData` hook are recorded as implemented. The hook fetches projects and aggregates project task/milestone data using TanStack Query queries.

## 8.4 Projects

**Status: Listing, CRUD, and details implemented and user-confirmed.**

Known files:
- `services/projects/project.service.ts`
- `features/projects/hooks/use-projects.ts`
- `app/dashboard/projects/page.tsx`
- `app/dashboard/projects/projects-client.tsx`
- `features/projects/components/create-project-dialog.tsx`
- `features/projects/components/edit-project-dialog.tsx`
- `features/projects/components/delete-project-dialog.tsx`
- `app/dashboard/projects/[projectId]/page.tsx`
- `app/dashboard/projects/[projectId]/project-details-client.tsx`

Confirmed behavior:
- Project listing and search/status filter.
- Create, edit, delete dialogs.
- Delete requires typing project name.
- Project details fetches project, tasks, and milestones.
- Project details includes stats/progress and edit/delete actions.
- Breadcrumbs and reusable cards/stats/progress/badges/buttons are reused.

## 8.5 Milestones

**Status: Service/hooks implemented; dedicated page/UI not confirmed.**

Known files:
- `services/milestones/milestone.service.ts`
- `features/milestones/hooks/use-milestones.ts`

The hooks support project milestone reads, details, create, update, and delete. Milestones are consumed in Project Details and task forms. Do not claim a dedicated Milestones management page is complete.

## 8.6 Tasks

**Status: Listing, details, and CRUD implemented and user-confirmed.**

Known files:
- `services/tasks/task.service.ts`
- `features/tasks/hooks/use-tasks.ts`
- `features/tasks/schemas/task.schema.ts`
- `features/tasks/components/create-task-dialog.tsx`
- `features/tasks/components/edit-task-dialog.tsx`
- `features/tasks/components/delete-task-dialog.tsx`
- `app/dashboard/tasks/page.tsx`
- `app/dashboard/tasks/tasks-client.tsx`
- `app/dashboard/tasks/[taskId]/page.tsx`
- `app/dashboard/tasks/[taskId]/task-details-client.tsx`

Confirmed behavior:
- Tasks listing across projects in active organization.
- Statistics: total, completed, in progress, overdue.
- Search and table display of priority, status, due date, and actions.
- View navigation to task details.
- Details show description, priority, status, project, assigned user identifier, progress, and timeline.
- Create Task dialog.
- Edit Task dialog.
- Delete Task confirmation dialog; exact task title must be typed.
- User confirmed Task CRUD working.

Task assignment is currently optional/unassigned in the create flow while Teams frontend is deferred. Edit preserves the existing `assigned_to` value. A full team/member picker is not complete.

## 8.7 Backend domains with frontend still pending

- Teams: backend team/member operations were manually tested; full frontend management UI is not confirmed.
- Subtasks: backend create/list/update/toggle/delete capability is recorded; frontend workflow pending.
- Comments: backend CRUD capability is recorded; frontend workflow pending.
- Attachments: backend upload/list/get/delete with Cloudinary is recorded; frontend workflow pending.

---

# 9. Reusable component and code ownership rules

| Concern | Preferred location |
|---|---|
| Route entry / server wrapper | `app/` |
| Reusable primitives | `components/ui/` |
| Shared application layout | `components/layout/` |
| Cross-feature shared UI | `components/shared/` |
| Domain-specific dialogs/forms | `features/<domain>/components/` |
| Query/mutation logic | `features/<domain>/hooks/` |
| Form validation | `features/<domain>/schemas/` |
| API functions/types | `services/<domain>/` |
| HTTP client/error normalization | `lib/` |
| Global state | `redux/` |
| App provider composition | `providers/` |
| Small pure helper functions | `utils/` |

**Mandatory project preference:** Before writing repeated Tailwind JSX, inspect the existing component library and reuse it. If a pattern genuinely repeats and no reusable component exists, create one. Avoid duplicating dialogs, forms, badges, tables, and buttons. Keep feature business logic out of presentation-only shared components.

---

# 10. Current progress matrix

| Feature | Backend | Frontend |
|---|---|---|
| Authentication | Implemented and manually tested | Login/register, init, guards implemented |
| Organizations | Create/list | Create/switch/persistence confirmed |
| Teams | Team/member APIs tested | Full UI pending |
| Projects | CRUD tested | Listing, dialogs, details confirmed |
| Milestones | CRUD tested | Service/hooks; dedicated UI unconfirmed |
| Tasks | CRUD tested | Listing, details, create/edit/delete confirmed |
| Subtasks | CRUD tested | Frontend pending |
| Comments | CRUD tested | Frontend pending |
| Attachments | Cloudinary CRUD | Frontend pending |
| Dashboard | Data endpoints consumed | UI/data confirmed |
| Notifications | Complete backend workflow not confirmed | UI component exists; full flow unconfirmed |
| Automation | Planned | Planned |
| Analytics | FastAPI direction planned | Not confirmed |

---

# 11. Known limitations and engineering follow-ups

1. Axios refresh failure does not yet automatically clear Redux auth state.
2. Teams frontend and team member picker are pending.
3. Task assignment remains optional/unassigned in the create form.
4. Dedicated Milestones management UI is not confirmed.
5. Subtasks, comments, and attachments frontend workflows are pending.
6. Additional CSRF/session hardening remains a follow-up.
7. File signature validation and Cloudinary/database consistency need review.
8. Review pagination and multi-project query scaling as data volume grows.
9. Password reset, email verification delivery, and MFA are not recorded as complete.
10. A complete automated frontend test suite, E2E suite, accessibility audit, recent production build verification, and production deployment are not confirmed.

---

# 12. Recommended implementation roadmap

## Phase A — Finish task collaboration
1. Review existing subtask endpoints/service contract.
2. Implement subtask service/hooks if not already present in frontend.
3. Add subtask create/list/update/toggle/delete UI in Task Details.
4. Add task comments UI and mutations.
5. Add task attachment upload/list/open/delete UI based on actual API response shape.

## Phase B — Teams and assignment
1. Build Teams listing and management UI using existing backend routes.
2. Build team member management.
3. Add reusable organization member picker.
4. Integrate task assignee selection and display names.

## Phase C — Project and organization completeness
1. Dedicated Milestones management page and dialogs.
2. Organization settings/invitations based on actual API support.
3. Activity timeline.
4. Complete notification workflow and verify logout control.

## Phase D — Hardening and delivery
1. Unit/component tests.
2. API integration and end-to-end tests.
3. Responsive and accessibility review.
4. Tenant isolation/RBAC review.
5. Refresh failure and CSRF/session hardening.
6. Docker/CI/build/deployment verification.
7. Update this documentation after each user-confirmed milestone.

---

# 13. Local development reference

Recorded local versions:
- Node.js `22.20.0`
- npm `10.9.3`
- PostgreSQL 17 in Docker

Start local database from repository root:

```bash
docker compose -f infra/docker-compose.yml up -d
```

Backend from `apps/api`:

```bash
npm install
npm run db:migrate
npm run dev
```

Frontend from `apps/web`:

```bash
npm install
npm run dev
```

Frontend checks (run only if scripts exist in the current package):

```bash
npm run typecheck
npm run lint
npm run build
```

Never commit `.env`, `.env.local`, JWT secrets, database passwords, or Cloudinary credentials.

---

# 14. Overall status summary

| Area | Status |
|---|---|
| Monorepo and SQL migration foundation | Implemented for recorded domains |
| Backend auth/session APIs | Implemented and manually tested |
| Frontend Redux, Query, Axios, providers | Implemented |
| Login/register and route guards | Implemented and user-tested |
| Reusable UI and application shell | Implemented; shell user-confirmed |
| Organization create/list/switch | Implemented and user-confirmed |
| Dashboard | Implemented and user-confirmed |
| Projects listing/CRUD/details | Implemented and user-confirmed |
| Milestone service/hooks | Implemented; dedicated UI unconfirmed |
| Tasks listing/details/CRUD | Implemented and user-confirmed |
| Teams frontend | Pending |
| Subtasks/comments/attachments frontend | Pending |
| Workflow automation/analytics | Planned |
| Complete automated tests/E2E/accessibility | Not confirmed |
| Production deployment | Not confirmed |

**Living-document rule:** Update this document as implementation progresses. Keep actual code, user-confirmed behavior, backend-only capability, and target architecture clearly distinguished.
