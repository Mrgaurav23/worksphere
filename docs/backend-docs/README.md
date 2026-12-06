# WorkSphere

WorkSphere is a **multi-tenant project management and workflow automation platform** under active development.

This repository is organized as a monorepo. The current known implementation includes a Next.js frontend, an Express/TypeScript API, PostgreSQL, and Docker-based local infrastructure.

> **Project status:** Authentication, organization flow, dashboard, Projects, Project Details, and Task CRUD are implemented and user-confirmed. Teams, Subtasks, Comments, and Attachments frontend workflows remain pending or unconfirmed. This project is not represented as production-ready.

## Architecture at a glance

```mermaid
flowchart TB
    User[Browser / User]
    Web[Next.js Web App]
    API[Express REST API]
    Auth[Authentication + RBAC + Tenant Validation]
    DB[(PostgreSQL)]
    Cloud[Cloudinary]
    Redis[(Redis - planned)]
    Worker[BullMQ Worker - planned]
    Analytics[Python FastAPI - planned]

    User --> Web
    Web -->|REST /api/v1 + HttpOnly cookies| API
    API --> Auth
    Auth --> DB
    API --> Cloud
    API -.-> Redis
    Redis -.-> Worker
    Worker -.-> Analytics
```

The browser talks to Next.js; the web application calls the Express API. The API is responsible for authentication, authorization, organization membership, tenant isolation, and PostgreSQL access. Cloudinary is used for task attachment storage. Redis/BullMQ and Python FastAPI are target architecture components; their complete integration is not confirmed.

## Repository layout

```text
WorkSphere/
├── apps/
│   ├── web/                 # Next.js frontend
│   └── api/                 # Express + TypeScript API
├── infra/
│   └── docker-compose.yml   # Local infrastructure configuration
├── README.md
└── WorkSphere_Architecture_and_Progress_Documentation.md
```

A detailed frontend tree, folder responsibilities, backend target structure, architecture diagrams, database-domain map, implementation status, and roadmap are in the [Architecture & Progress Documentation](./WorkSphere_Architecture_and_Progress_Documentation.md).

## Technology stack

### Frontend
- Next.js 16.4.6 (App Router)
- React 19.3.0
- TypeScript
- Tailwind CSS 4.3.3
- Redux Toolkit + React-Redux
- TanStack Query
- Axios
- React Hook Form + Zod
- lucide-react
- Sonner

### Backend and infrastructure
- Node.js + Express + TypeScript
- PostgreSQL 17 through `pg`
- Manually written SQL migrations
- JWT access/refresh session model
- bcrypt password hashing
- HttpOnly cookies
- Cloudinary for task attachment storage
- Docker / Docker Compose

**Database note:** Prisma is not the active database layer. PostgreSQL is accessed using `pg` and manually written SQL migrations.

## Current implementation

### Implemented and user-confirmed
- Frontend foundation and shared providers.
- Redux state management and TanStack Query.
- Axios client with credentialed requests and refresh retry.
- Login and registration screens.
- Authentication initialization and protected/guest route guards.
- Reusable UI library and application shell.
- Organization create/list/switch and active organization persistence.
- Dashboard UI/data aggregation.
- Projects listing, search/status filtering, create/edit/delete.
- Project Details page.
- Tasks listing and details.
- Task Create, Read, Update, Delete workflows.

### Backend available; frontend pending or unconfirmed
- Teams and team-member APIs.
- Milestone CRUD APIs; frontend service/hooks exist, dedicated management UI is not confirmed.
- Subtask CRUD APIs.
- Task comment CRUD APIs.
- Task attachment APIs using Cloudinary.

### Planned / not confirmed
- Teams/member management UI and task assignee picker.
- Subtasks, Comments, Attachments frontend workflows.
- Dedicated Milestones management page.
- Activity history, full notification workflows, automation, and analytics UI.
- Complete automated test suite, E2E, accessibility audit, and production deployment.

## Local development

Recorded environment versions: Node.js `22.20.0`, npm `10.9.3`.

### 1. Start PostgreSQL

From repository root:

```bash
docker compose -f infra/docker-compose.yml up -d
```

The recorded local database is PostgreSQL 17, database `worksphere_db`, user `worksphere_user`. Confirm current Compose/environment configuration before running migrations.

### 2. Configure environment

Set the API database connection, JWT secrets, and Cloudinary credentials using the variables expected by the current API code.

Frontend local API URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Never commit `.env`, `.env.local`, or real credentials. Exact backend variable names should be taken from the current API configuration rather than guessed.

### 3. Run backend

From `apps/api`:

```bash
npm install
npm run db:migrate
npm run dev
```

Known scripts:
- `dev`: `tsx watch src/server.ts`
- `build`: `tsc`
- `start`: `node dist/server.js`
- `db:migrate`: `tsx src/scripts/migrate.ts`

API local address: `http://localhost:8000`  
API base path: `/api/v1`

### 4. Run frontend

From `apps/web`:

```bash
npm install
npm run dev
```

Frontend local address: `http://localhost:3000`

Other scripts recorded in the project setup (use only if present in `package.json`):

```bash
npm run typecheck
npm run lint
npm run build
npm run start
```

## Authentication and tenant security

- Backend-managed HttpOnly cookies: `ws_access_token`, `ws_refresh_token`.
- Axios uses `withCredentials`.
- JWTs are not stored in localStorage.
- Registration does not automatically log the user in.
- Frontend route guards only control navigation and rendering.
- Backend must enforce authentication, RBAC, membership, and tenant/resource ownership on every protected operation.

## Development conventions

- Keep API requests in service modules and feature hooks.
- Redux is for global client state; TanStack Query is for server state.
- Use React Hook Form and Zod for forms.
- Reuse shared UI components before writing repeated Tailwind JSX.
- Create reusable components for genuinely repeated patterns.
- Keep route pages thin and feature UI in feature modules.
- Never commit secrets.
- Mark a feature complete only after its behavior has been tested.

## Documentation

- [Architecture, Folder Structure & Progress Documentation](./WorkSphere_Architecture_and_Progress_Documentation.md)
- [PDF version](./WorkSphere_Architecture_and_Progress_Documentation.pdf)

