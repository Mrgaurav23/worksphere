# WorkSphere – Backend Technical Documentation

**Product:** WorkSphere – Multi-Tenant Project Management & Workflow Automation Platform  
**Document:** Backend Technical Documentation  
**Version:** 1.0 – Current implementation record  
**Status:** Based on the implementation and tests confirmed during the WorkSphere project sessions  
**Backend stack:** Node.js, Express, TypeScript, PostgreSQL, `pg`, JWT, bcrypt, Multer, Cloudinary

> **Documentation boundary:** This document records the backend implementation details available from the project work completed so far. Where an exact route mount, schema detail, validation rule, or implementation behaviour was not explicitly confirmed, it is marked for verification rather than guessed. This is an implementation record, not a claim that every planned production feature is complete.

---

# 1. Backend Overview

WorkSphere is designed as a multi-tenant project management and workflow platform. A user can belong to multiple organizations, and organization-owned resources are isolated by organization membership.

The backend provides REST APIs for:

- Authentication and session management
- Organizations and memberships
- Teams and team memberships
- Projects and project memberships
- Milestones
- Tasks and subtasks
- Task comments
- Task attachments

The backend is built with Express and TypeScript. PostgreSQL is the primary relational database. Database access uses the `pg` package and manually written SQL migrations; Prisma is not used in the current implementation.

## 1.1 High-level architecture

```text
Next.js Frontend
       |
       | HTTP / JSON / multipart form-data
       v
Express REST API (Node.js + TypeScript)
       |
       +---- Authentication middleware
       |
       +---- Controllers
       |
       +---- Services (business rules)
       |
       +---- Repositories (SQL queries via pg)
       |
       +---- PostgreSQL
       |
       +---- Cloudinary (task attachment files)
```

Redis/BullMQ, Python/FastAPI analytics, workflow automation, notifications, and activity/audit logging are part of the wider WorkSphere roadmap, but are not recorded here as completed backend modules.

## 1.2 Architectural responsibilities

| Layer | Responsibility |
|---|---|
| Routes | Define HTTP methods, paths, middleware and controller mapping |
| Middleware | Authentication and request/file processing |
| Controllers | Read request input, validate it, call services and form HTTP responses |
| Services | Enforce business rules, membership checks, authorization and workflows |
| Repositories | Execute parameterized SQL and map database records |
| Utilities | Password hashing, JWT, token hashing and Cloudinary operations |
| Config | Environment-driven external service configuration |
| Database migrations | Create and evolve PostgreSQL schema in ordered SQL files |

## 1.3 Key architectural decisions

- TypeScript is used for backend implementation.
- Express is used to expose REST endpoints.
- PostgreSQL is accessed using `pg`.
- SQL migrations are written and maintained manually.
- Passwords are hashed using bcrypt.
- Access and refresh tokens use JWT.
- Refresh tokens are stored as hashes in the database.
- Organization membership is the basis of tenant access.
- Business logic is separated from HTTP controllers and SQL repositories.
- Task attachment binaries are stored in Cloudinary; metadata is stored in PostgreSQL.

---

# 2. Technology Stack and Environment

| Area | Technology | Current use |
|---|---|---|
| Runtime | Node.js | Backend runtime |
| Language | TypeScript | Type-safe backend code |
| HTTP framework | Express | REST API |
| Database | PostgreSQL 17.12 | Persistent relational data |
| Database driver | `pg` 8.23.1 | Parameterized SQL and transactions |
| Authentication | `jsonwebtoken` | Access and refresh JWTs |
| Password security | `bcrypt` | Password hashing and comparison |
| Validation | Zod | Request input validation |
| Security middleware | Helmet | HTTP security headers |
| CORS | cors | Cross-origin configuration |
| Cookies | cookie-parser | Cookie parsing |
| Development runner | tsx | TypeScript development execution |
| File upload | Multer | Temporary disk upload handling |
| File storage | Cloudinary | Attachment binary storage |
| Temporary files | Node `os` and `fs` | Temporary upload and cleanup |

## 2.1 Local development environment

The development environment recorded during implementation:

- Operating system: Windows
- Editor: Visual Studio Code
- Terminal: Git Bash
- Node.js: v22.20.0
- npm: 10.9.3
- PostgreSQL container: PostgreSQL 17.12
- Docker: 29.9.3
- Docker Compose: v5.7.0

Python 3.15.1 was present in the environment, but the Python analytics service is not included as a completed backend module in this document.

## 2.2 Backend package scripts

The API package has the following scripts:

```json
{
  "dev": "tsx watch src/server.ts",
  "build": "tsc",
  "start": "node dist/server.js",
  "db:migrate": "tsx src/scripts/migrate.ts"
}
```

Run commands from `apps/api`:

```bash
npm run dev
npm run build
npm run db:migrate
```

The API was configured to run locally on port `8000`.

## 2.3 Environment variables

The backend uses environment configuration for database connectivity, JWT signing and Cloudinary.

Known variable names:

```env
DATABASE_URL=

JWT_ACCESS_SECRET=
JWT_REFRESH_SECRET=
JWT_ACCESS_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

CLOUDINARY_CLOUD_NAME=
CLOUDINARY_API_KEY=
CLOUDINARY_API_SECRET=
```

**Security rules:**

- Never commit `.env`.
- Never paste secret values into documentation, issue trackers or chat.
- Keep separate credentials for development and production.
- Rotate secrets if they are accidentally exposed.
- Validate required environment variables at application startup.

The JWT utility currently uses 15-minute access-token and 7-day refresh-token lifetimes in its implementation; the environment expiry values are present, but the utility was noted to hardcode those durations. Confirm this before relying on the environment values as configurable settings.

---

# 3. Project Structure

The following is the backend structure and file naming recorded during implementation. It is a functional map, not a generated full directory listing; verify the live repository for any additional files.

```text
apps/
└── api/
    ├── database/
    │   └── migrations/
    │       ├── 000_migration_tracking.sql
    │       ├── 001_initial_schema.sql
    │       ├── 002_teams.sql
    │       ├── 003_projects.sql
    │       ├── 004_milestones.sql
    │       ├── 005_tasks.sql
    │       ├── 006_task_comments.sql
    │       ├── 007_task_attachments.sql
    │       └── 008_attachment_resource_type.sql
    ├── src/
    │   ├── config/
    │   │   └── cloudinary.ts
    │   ├── controllers/
    │   │   ├── task-comment.controller.ts
    │   │   └── task-attachment.controller.ts
    │   ├── middleware/
    │   │   ├── auth.middleware.ts
    │   │   └── upload.middleware.ts
    │   ├── repositories/
    │   │   ├── user.repository.ts
    │   │   ├── session.repository.ts
    │   │   ├── task-comment.repository.ts
    │   │   └── task-attachment.repository.ts
    │   ├── routes/
    │   │   ├── task-comment.routes.ts
    │   │   └── task-attachment.routes.ts
    │   ├── scripts/
    │   │   └── migrate.ts
    │   ├── services/
    │   │   ├── task-comment.service.ts
    │   │   └── task-attachment.service.ts
    │   ├── utils/
    │   │   ├── password.util.ts
    │   │   ├── jwt.util.ts
    │   │   ├── token.util.ts
    │   │   └── cloudinary.util.ts
    │   ├── app.ts
    │   └── server.ts
    ├── .env
    ├── package.json
    └── tsconfig.json
```

Repositories, services, controllers and route files also exist for the organization, team, project, milestone, task and subtask modules. Their exact filenames should be checked in the current source tree before using this tree as a literal file manifest.

---

# 4. Database and Migration System

## 4.1 Database configuration

The local PostgreSQL container is named:

`worksphere-postgres`

Database:

`worksphere_db`

Database user:

`worksphere_user`

PostgreSQL version recorded:

`17.12`

The API connects through `DATABASE_URL`.

## 4.2 Migration runner

A custom migration runner was implemented instead of Prisma migrations.

Location:

`apps/api/src/scripts/migrate.ts`

Migration directory:

`apps/api/database/migrations`

The runner:

1. Reads migration files from the migrations directory.
2. Accepts files matching the naming pattern `^\d{3}_.+\.sql$`.
3. Sorts migrations by filename.
4. Uses the `schema_migrations` table to identify applied migrations.
5. Executes each unapplied migration inside a database transaction.
6. Records the migration as applied.
7. Commits on success.
8. Rolls back the migration transaction on failure.

Migration tracking table is created by:

`000_migration_tracking.sql`

**Important migration rule:** Once a migration has been applied in a shared or persistent environment, do not edit that historical migration to change the schema. Add a new numbered migration instead.

## 4.3 Migration history

| Migration | Purpose | Recorded status |
|---|---|---|
| `000_migration_tracking.sql` | Migration tracking table | Created |
| `001_initial_schema.sql` | Users, organizations, memberships, invitations, sessions | Applied |
| `002_teams.sql` | Teams and team memberships | Applied |
| `003_projects.sql` | Projects and project memberships | Applied |
| `004_milestones.sql` | Project milestones | Applied |
| `005_tasks.sql` | Tasks and subtasks | Applied |
| `006_task_comments.sql` | Task comments | Applied |
| `007_task_attachments.sql` | Task attachment metadata | Applied |
| `008_attachment_resource_type.sql` | Cloudinary resource type column and constraint | Applied |

The user confirmed successful migration execution for the feature migrations through 008.

---

# 5. Database Schema

This section summarizes the recorded schema design. For exact column types, defaults, constraints and indexes, the authoritative source is the corresponding SQL migration file.

## 5.1 Initial schema – migration 001

### `users`

Stores user account identity and authentication information.

Recorded fields include:

- `id` – UUID primary key
- `name`
- `email`
- `password_hash`
- `platform_role`
- `email_verified_at`
- timestamps

Email uniqueness is enforced case-insensitively using a unique index/constraint on `lower(email)`.

The application repository exposes safe user records without the password hash. Login uses a dedicated lookup that includes `password_hash`.

### `organizations`

Stores tenant organizations.

Recorded fields include:

- UUID identifier
- Organization name and slug
- `created_by`
- timestamps

The organization slug is unique.

### `memberships`

Connects users to organizations and defines organization-level roles.

Recorded concepts:

- Organization ID
- User ID
- Organization role
- Membership status
- Timestamps
- Unique `(organization_id, user_id)`

A user can therefore belong to multiple organizations, with a separate role in each organization.

### `invitations`

The initial schema includes an invitation table with token hash, expiry and revocation-related fields. The table exists in the schema; a complete invitation API workflow was not confirmed as implemented.

### `sessions`

Stores refresh-session records.

Recorded concepts:

- User/session identity
- Refresh-token hash
- Expiration
- Revocation
- Timestamps

Refresh tokens are stored as hashes, not as plaintext token values.

### Enumerations

Platform role:

- `USER`
- `SUPER_ADMIN`

Organization role:

- `OWNER`
- `ORG_ADMIN`
- `PROJECT_MANAGER`
- `TEAM_MEMBER`
- `AUDITOR`

Membership status:

- `ACTIVE`
- `SUSPENDED`

## 5.2 Teams – migration 002

### `teams`

Stores organization-owned teams.

Recorded fields include:

- Team ID
- Organization ID
- Name
- Description
- Creator membership
- Timestamps

A team name is unique within an organization.

### `team_memberships`

Connects teams with organization members.

The schema uses composite foreign-key relationships to ensure the team and member belong to the same organization.

Team membership removal is implemented as a DELETE operation. A membership status column was not part of this table design.

## 5.3 Projects – migration 003

### `projects`

Stores projects under an organization.

Recorded fields include:

- Project ID
- Organization ID
- Name and description
- Status
- Start date and due date
- Creator membership
- Timestamps

Project status values:

- `PLANNING`
- `ACTIVE`
- `ON_HOLD`
- `COMPLETED`
- `CANCELLED`

A composite unique key on `(id, organization_id)` supports tenant-safe foreign keys.

### `project_memberships`

Connects project members with a project.

Project-level roles:

- `PROJECT_MANAGER`
- `MEMBER`
- `VIEWER`

Composite foreign keys link project and organization membership to preserve tenant consistency.

## 5.4 Milestones – migration 004

### `milestones`

Stores milestones associated with projects.

Recorded fields include:

- Milestone ID
- Organization ID
- Project ID
- Name/title and description
- Status
- Due date
- Completion timestamp
- Timestamps

Milestone statuses:

- `NOT_STARTED`
- `IN_PROGRESS`
- `COMPLETED`
- `BLOCKED`

A composite uniqueness constraint on `(id, project_id, organization_id)` was added to support task-to-milestone tenant-safe references.

## 5.5 Tasks and subtasks – migration 005

### `tasks`

Stores work items within projects.

Recorded fields include:

- Task ID
- Organization ID
- Project ID
- Optional milestone ID
- Title and description
- Status
- Priority
- Optional assigned membership
- Creator membership
- Start and due dates
- Completion timestamp
- Timestamps

Task statuses:

- `TODO`
- `IN_PROGRESS`
- `IN_REVIEW`
- `COMPLETED`
- `CANCELLED`

Task priorities:

- `LOW`
- `MEDIUM`
- `HIGH`
- `URGENT`

Constraints include project/organization consistency, milestone/project/organization consistency, membership references and a date validation check.

A later unique constraint on `(id, organization_id)` supports tenant-safe comment and attachment references.

### `subtasks`

Stores smaller checklist items under a task.

Recorded concepts include:

- Subtask ID
- Task ID
- Organization ID
- Title
- Completion flag
- Creator membership
- Completion timestamp
- Timestamps

**Known schema hardening item:** The recorded migration has a task foreign key on `tasks(id)` and a separate organization foreign key. A composite `(task_id, organization_id)` foreign key would provide stronger protection against mismatched tenant references and should be evaluated in a later migration.

## 5.6 Task comments – migration 006

### `task_comments`

Stores comments associated with tasks.

Recorded fields:

- Comment ID
- Task ID
- Organization ID
- User ID
- Content
- Timestamps

The task reference uses a composite foreign key to `(tasks.id, tasks.organization_id)` and cascades when the task is deleted.

The author is linked to organization membership.

Content is constrained to 1–5000 characters.

A unique constraint on `tasks(id, organization_id)` was added before creating the composite task reference. The migration was then confirmed successful.

## 5.7 Task attachments – migrations 007 and 008

### `task_attachments`

Stores metadata for uploaded files. The binary file itself is stored in Cloudinary.

Recorded fields:

- Attachment ID
- Task ID
- Organization ID
- Uploader membership
- Original file name
- Secure file URL
- Cloudinary public ID
- File type
- File size
- Resource type
- Creation timestamp

The task/organization relationship uses a composite foreign key with cascading deletion.

File size is constrained to be greater than zero and at most 10 MB.

Migration 008 adds:

- `resource_type VARCHAR(20) NOT NULL DEFAULT 'raw'`
- A check constraint permitting `image`, `raw`, or `video`

The resource type is used when deleting the asset from Cloudinary.

---

# 6. Authentication and Session Management

## 6.1 Password utilities

File:

`apps/api/src/utils/password.util.ts`

Implemented functions:

- `hashPassword`
- `comparePassword`

bcrypt salt rounds:

`12`

Passwords are stored as bcrypt hashes. Plaintext passwords must never be stored or returned by API responses.

## 6.2 JWT utilities

File:

`apps/api/src/utils/jwt.util.ts`

Implemented capabilities:

- Create access token
- Create refresh token
- Verify access token
- Verify refresh token
- Validate required JWT secret environment configuration

Recorded token lifetimes:

- Access token: 15 minutes
- Refresh token: 7 days

The token payload includes the user ID and token type. The access-token middleware expects a valid access token.

## 6.3 Refresh token hashing

File:

`apps/api/src/utils/token.util.ts`

Refresh tokens are hashed using SHA-256 before storage. This reduces the impact of a database disclosure because the stored value is not a reusable plaintext refresh token.

## 6.4 Session repository

File:

`apps/api/src/repositories/session.repository.ts`

Recorded operations:

- Create a session
- Rotate a session refresh-token hash
- Revoke a session by token hash

Refresh rotation uses a transaction and `SELECT ... FOR UPDATE` to lock the session row while rotating the token, reducing concurrent refresh races.

## 6.5 Authentication service

File:

`apps/api/src/services/auth.service.ts`

Recorded operations:

- Register user
- Login user
- Refresh user session
- Logout user

The login flow looks up the user with the password hash and compares the supplied password using bcrypt.

## 6.6 Authentication controller and routes

Controller:

`apps/api/src/controllers/auth.controller.ts`

Routes recorded:

| Method | Route | Purpose |
|---|---|---|
| POST | `/register` | Create account |
| POST | `/login` | Authenticate user |
| GET | `/me` | Return current authenticated user |
| POST | `/refresh` | Rotate/refresh session |
| POST | `/logout` | Revoke session |

The `/me` route is protected by authentication middleware. The exact full route prefix is defined where the auth router is mounted in `app.ts`; check that file before copying a full URL into API documentation.

Password reset, email verification delivery and multi-factor authentication were not confirmed as completed workflows.

## 6.7 Authentication middleware

File:

`apps/api/src/middleware/auth.middleware.ts`

The middleware:

1. Reads the access token from the configured request authorization mechanism.
2. Verifies the JWT.
3. Extracts the user ID.
4. Attaches the authenticated user to the request.
5. Rejects invalid or missing authentication.

The request extension is represented by `AuthRequest`, which adds an optional `user.id`.

The exact token transport and cookie/header behaviour should be verified from the current middleware and controller code before frontend integration.

---

# 7. Authorization and Multi-Tenant Isolation

Multi-tenancy is a core backend rule.

## 7.1 Organization membership

A user must have an active membership in an organization before accessing its organization-owned resources.

The organization membership lookup is reused by team, project, milestone, task, comment and attachment services.

## 7.2 Organization roles

| Role | Recorded purpose |
|---|---|
| OWNER | Organization owner |
| ORG_ADMIN | Organization administration |
| PROJECT_MANAGER | Project and work management |
| TEAM_MEMBER | Regular team member |
| AUDITOR | Read/audit-oriented role |

## 7.3 Manager authorization

For team/project/milestone/task management and attachment deletion, the recorded manager role set is:

- `OWNER`
- `ORG_ADMIN`
- `PROJECT_MANAGER`

The exact permissions differ by service and operation; do not assume every role has identical access to every resource.

## 7.4 Tenant-safe database relationships

The schema uses composite foreign keys in several resource tables to ensure related records belong to the same organization.

Examples recorded:

- Team and team membership
- Project and project membership
- Milestone and project
- Task and project/milestone
- Task comment and task
- Task attachment and task

## 7.5 Security boundary

Frontend role-based visibility is only a user-experience feature. Backend services must independently enforce authentication, active membership, resource ownership and role permissions.

---

# 8. Organization Module

The organization module supports the initial multi-tenant workspace.

Recorded capabilities:

- Create organization
- List organizations associated with the authenticated user
- Create organization and OWNER membership in one transaction
- Use organization membership to establish access to tenant resources

Organization creation is transactional: the organization record and its creator's OWNER membership are created together.

The organization controller and routes were implemented and tested through the project workflow.

**Not confirmed as complete:** invitation acceptance/revocation APIs, organization member administration APIs, organization deletion, organization settings and organization switching endpoint. The initial schema includes invitations, but a complete invitation service/API was not confirmed.

The exact route paths and mount prefix should be read from the current organization route file and `app.ts`.

---

# 9. Teams Module

## 9.1 Database

Migration:

`002_teams.sql`

Tables:

- `teams`
- `team_memberships`

## 9.2 Repository

File:

`apps/api/src/repositories/team.repository.ts`

Recorded functions:

- `createTeam`
- `findTeamsByOrganizationId`
- `findOrganizationMembership`
- `findTeamById`
- `addTeamMember`
- `findTeamMembers`
- `removeTeamMember`

## 9.3 Service

File:

`apps/api/src/services/team.service.ts`

Recorded operations:

- Create organization team
- Get organization teams
- Add member to team
- Get team members
- Remove member from team

Service checks include active organization membership and manager role checks for management operations.

## 9.4 Controller and routes

The team controller and route module were implemented. Router mount recorded:

`/api/v1/teams`

The five team operations were tested successfully:

- Create team
- List teams
- Add team member
- List team members
- Remove team member

Check the current `team.routes.ts` file for exact HTTP methods and path suffixes before writing frontend API constants.

---

# 10. Projects Module

## 10.1 Database

Migration:

`003_projects.sql`

Tables:

- `projects`
- `project_memberships`

## 10.2 Repository

File:

`apps/api/src/repositories/project.repository.ts`

Recorded functions:

- `createProject`
- `findProjectsByOrganizationId`
- `findProjectById`
- `updateProject`
- `deleteProject`

## 10.3 Service

File:

`apps/api/src/services/project.service.ts`

Recorded responsibilities:

- Verify active organization membership
- Verify project access
- Apply manager role checks
- Create project
- List organization projects
- Get project details
- Update project
- Delete project

## 10.4 Controller and route contract

The following action suffixes and request shapes were recorded:

| Method | Module-relative path | Notes |
|---|---|---|
| POST | `/project-create` | Create project |
| GET | `/organization/:organizationId/get-all-projects` | List projects |
| GET | `/:projectId/organization/:organizationId/get-project` | Get project |
| PATCH | `/:projectId/update-project` | `organizationId` is in body |
| DELETE | `/:projectId/delete-project` | Organization/project context is in query |

The router mount prefix should be confirmed from `app.ts`.

All five project APIs were tested successfully.

---

# 11. Milestones Module

## 11.1 Database

Migration:

`004_milestones.sql`

Milestones belong to a project and organization.

## 11.2 Repository

File:

`apps/api/src/repositories/milestone.repository.ts`

Recorded operations:

- Create milestone
- List milestones
- Find milestone
- Update milestone
- Delete milestone

Completion timestamp handling is tied to milestone status: completion time is set when the status becomes `COMPLETED` and reset when it is moved away from completed.

## 11.3 Service and authorization

File:

`apps/api/src/services/milestone.service.ts`

Recorded checks:

- Active organization membership
- Project existence and organization relationship
- Manager role for management actions

## 11.4 Route contract

| Method | Module-relative path |
|---|---|
| POST | `/milestone-create` |
| GET | `/project/:projectId/organization/:organizationId/get-all-milestones` |
| GET | `/:milestoneId/project/:projectId/organization/:organizationId/get-milestone` |
| PATCH | `/:milestoneId/update-milestone` |
| DELETE | `/:milestoneId/delete-milestone` |

All five milestone APIs were tested successfully. Confirm the router mount prefix from `app.ts`.

---

# 12. Tasks Module

## 12.1 Database

Migration:

`005_tasks.sql`

Tables:

- `tasks`
- `subtasks`

Task status and priority are represented by PostgreSQL enums.

## 12.2 Repository

File:

`apps/api/src/repositories/task.repository.ts`

Recorded functions:

- `createTask`
- `findTasksByProjectId`
- `findTaskById`
- `updateTask`
- `deleteTask`

The update query uses `COALESCE`/`CASE` patterns to handle optional fields and completion timestamps. When editing this logic, verify how the query distinguishes an omitted field from an explicit `NULL`.

## 12.3 Service

File:

`apps/api/src/services/task.service.ts`

Recorded responsibilities:

- Verify active organization membership
- Verify project and task relationship
- Verify optional milestone belongs to the relevant project/organization
- Verify assignee membership
- Validate dates
- Apply manager permissions to management operations
- Create, list, retrieve, update and delete tasks

Active organization members can read tasks. The manager roles recorded for task management are OWNER, ORG_ADMIN and PROJECT_MANAGER.

## 12.4 Route contract

| Method | Module-relative path |
|---|---|
| POST | `/task-create` |
| GET | `/project/:projectId/organization/:organizationId/get-all-tasks` |
| GET | `/:taskId/project/:projectId/organization/:organizationId/get-task` |
| PATCH | `/:taskId/update-task` |
| DELETE | `/:taskId/delete-task` |

Update body includes project and organization context. Delete uses query parameters for project and organization context.

All five task APIs were tested successfully.

---

# 13. Subtasks Module

Subtasks are child checklist items associated with a task.

## 13.1 Repository

File:

`apps/api/src/repositories/subtask.repository.ts`

Recorded functions:

- Create subtask
- List subtasks
- Find subtask
- Update subtask
- Toggle completion
- Delete subtask

## 13.2 Service behaviour

The service verifies active membership and validates project/task/subtask access.

A recorded authorization refinement item remains: active organization members could update/delete subtasks in the implementation described during development. Consider restricting those actions to managers and/or the subtask author, according to the final product permission model.

## 13.3 Route contract

| Method | Module-relative path |
|---|---|
| POST | `/subtask-create` |
| GET | `/task/:taskId/get-all-subtasks` |
| PATCH | `/:subtaskId/task/:taskId/update-subtask` |
| PATCH | `/:subtaskId/task/:taskId/toggle-completion` |
| DELETE | `/:subtaskId/task/:taskId/delete-subtask` |

All five subtask APIs were tested successfully. Confirm the router mount prefix from `app.ts`.

---

# 14. Task Comments Module

## 14.1 Database

Migration:

`006_task_comments.sql`

Table:

`task_comments`

The migration initially required a supporting unique constraint on `tasks(id, organization_id)`. That constraint was added before creating the comment table's composite foreign key, after which the migration succeeded.

## 14.2 Repository

File:

`apps/api/src/repositories/task-comment.repository.ts`

Recorded functions:

- `createTaskComment`
- `findTaskCommentsByTaskId`
- `findTaskCommentById`
- `updateTaskComment`
- `deleteTaskComment`

Comment listing joins the users table to include the author's name.

Create/update repository return records with a temporary blank `user_name` value in the described implementation; verify whether the current service/controller enriches that field before returning it to the client.

## 14.3 Service rules

File:

`apps/api/src/services/task-comment.service.ts`

Recorded operations:

- Create comment
- Get task comments
- Edit comment
- Delete comment

Checks include:

- Active organization membership
- Task and project relationship
- Comment existence
- Comment content length
- Only the comment author can edit or delete their comment

## 14.4 Route contract

Router mount:

`/api/v1/comments`

| Method | Path |
|---|---|
| POST | `/comment-create` |
| GET | `/task/:taskId/organization/:organizationId/get-all-comments` |
| PATCH | `/:commentId/task/:taskId/update-comment` |
| DELETE | `/:commentId/task/:taskId/delete-comment` |

Request context:

- Create body: `taskId`, `projectId`, `organizationId`, `content`
- Get: task and organization in path; project ID in query
- Update: comment/task in path; project/organization/content in body
- Delete: comment/task in path; project/organization in query

Error mapping recorded:

- `UNAUTHORIZED` → 401
- `ACTIVE_MEMBERSHIP_REQUIRED` → 403
- `PROJECT_NOT_FOUND`, `TASK_NOT_FOUND`, `COMMENT_NOT_FOUND` → 404
- `COMMENT_FORBIDDEN` → 403
- `INVALID_COMMENT_CONTENT` → 400
- Unmapped errors → 500

The comments module and its Postman tests were confirmed complete.

---

# 15. Task Attachments Module

## 15.1 Database

Migrations:

- `007_task_attachments.sql`
- `008_attachment_resource_type.sql`

PostgreSQL stores attachment metadata. Cloudinary stores the uploaded file.

## 15.2 Upload middleware

File:

`apps/api/src/middleware/upload.middleware.ts`

Recorded behaviour:

- Multer disk storage
- Temporary destination uses `os.tmpdir()`
- Temporary filename uses a UUID plus the original extension
- One file per request
- Maximum file size: 10 MB
- MIME allowlist includes JPEG, PNG, WebP, PDF, plain text, DOC, DOCX, XLS and XLSX
- Field name: `attachment`

**Security limitation:** The recorded upload filter validates MIME type, but MIME type alone does not prove the file's actual contents. Magic-byte/file-signature validation remains a recommended hardening task.

## 15.3 Cloudinary configuration and utilities

Configuration:

`apps/api/src/config/cloudinary.ts`

Utility:

`apps/api/src/utils/cloudinary.util.ts`

Recorded functions:

- `uploadToCloudinary(filePath, folder)`
- `deleteFromCloudinary(publicId, resourceType)`

Upload uses Cloudinary `resource_type: "auto"` and returns:

- Secure URL
- Public ID
- Resource type
- Format
- Byte size

Deletion accepts successful deletion and an already-missing asset response.

## 15.4 Attachment repository

File:

`apps/api/src/repositories/task-attachment.repository.ts`

Recorded functions:

- `createTaskAttachment`
- `findTaskAttachments`
- `findTaskAttachmentById`
- `deleteTaskAttachment`

The repository stores file metadata and joins the users table to return uploader names when listing attachments.

## 15.5 Attachment service

File:

`apps/api/src/services/task-attachment.service.ts`

### Upload flow

1. Verify active organization membership.
2. Verify project/task access.
3. Validate uploaded file size.
4. Upload the temporary file to Cloudinary.
5. Use a tenant/task-specific Cloudinary folder:
   `worksphere/organizations/{organizationId}/tasks/{taskId}`
6. Insert attachment metadata into PostgreSQL.
7. If database insertion fails, attempt to delete the uploaded Cloudinary asset as compensation.
8. Remove the temporary local file in a `finally` cleanup path.

The user confirmed that the temporary file was removed after a successful upload.

### Read flow

- List task attachments after membership and task access checks.
- Fetch an attachment by ID after verifying task/project/organization context.

### Delete flow

1. Verify membership and task access.
2. Verify uploader identity or manager role.
3. Delete the Cloudinary asset using public ID and resource type.
4. Delete the PostgreSQL metadata record.

**Known reliability risk:** Cloudinary is deleted before the database row. If Cloudinary deletion succeeds but the database delete fails, the database can retain a stale attachment record. A retry/reconciliation mechanism or soft-delete/outbox approach should be considered before production.

## 15.6 Attachment route contract

Router mount:

`/api/v1/attachments`

| Method | Path |
|---|---|
| POST | `/attachment-upload` |
| GET | `/task/:taskId/get-all-attachments` |
| GET | `/:attachmentId/task/:taskId/get-attachment` |
| DELETE | `/:attachmentId/task/:taskId/delete-attachment` |

Request context:

- Upload: multipart form-data with `taskId`, `projectId`, `organizationId`, `attachment`
- List/get: `projectId` and `organizationId` are supplied in query parameters
- Delete: `projectId` and `organizationId` are supplied in query parameters

The upload route is protected by authentication middleware. Multer errors are mapped for file-size limits, file-count limits and unsupported MIME types.

## 15.7 Attachment verification completed

The user confirmed successful Postman tests for:

- Upload
- Database metadata insertion
- Cloudinary asset creation
- Temporary-file cleanup
- List attachments
- Get attachment by ID
- Wrong ID returning 404
- Delete attachment
- Cloudinary asset deletion
- Database metadata deletion
- Unauthorized delete returning 403

---

# 16. API Error Handling and Validation

Zod is used for request validation in controllers/modules where recorded.

Controllers generally:

1. Read route parameters, query values and request body.
2. Validate required values and UUIDs.
3. Retrieve the authenticated user ID.
4. Call the relevant service.
5. Map known service errors to HTTP status codes.
6. Return a structured JSON response.

The comments controller has explicitly recorded error mappings. Other controllers should be checked individually before assuming identical response envelopes or error codes.

Recommended frontend integration practice:

- Treat 400 as invalid request/input.
- Treat 401 as missing/invalid authentication.
- Treat 403 as authenticated but not authorized.
- Treat 404 as missing resource.
- Treat 500 as unexpected server failure.
- Do not expose raw database errors to end users.

---

# 17. API Testing Record

The following modules were confirmed tested by the user using Postman:

| Module | Tested operations |
|---|---|
| Organizations | Create and list |
| Teams | Create, list, add member, list members, remove member |
| Projects | Create, list, get, update, delete |
| Milestones | Create, list, get, update, delete |
| Tasks | Create, list, get, update, delete |
| Subtasks | Create, list, update, toggle completion, delete |
| Comments | Create, list, update own comment, delete own comment |
| Attachments | Upload, list, get, delete; positive and negative cases |

Authentication endpoints were implemented. The project context confirms organization and feature APIs were tested, but does not provide a complete test-case transcript for every authentication edge case.

This record is based on manual Postman testing. It does not imply automated integration or end-to-end test coverage.

---

# 18. Known Gaps and Production Hardening

The following items were identified during implementation and should be tracked rather than silently treated as complete.

## 18.1 Authentication and account lifecycle

- Verify access-token transport and refresh-cookie security settings.
- Confirm JWT expiry values are configured rather than hardcoded.
- Add/verify password reset workflow.
- Add/verify email verification workflow.
- Add invitation acceptance and revocation APIs.
- Add tests for refresh-token reuse, expiry and concurrent rotation.
- Consider rate limiting for login and registration.

## 18.2 Authorization

- Review subtask update/delete permissions.
- Audit every service for active membership checks.
- Verify project-level role enforcement where project memberships are used.
- Ensure every resource lookup includes tenant context.
- Add authorization tests for cross-organization IDs.

## 18.3 Database integrity

- Evaluate composite task/organization foreign key for subtasks.
- Review indexes against real list/filter queries.
- Add database-level constraints for any important validation currently enforced only in services.
- Document all actual constraints directly from migration SQL.

## 18.4 File upload and storage

- Validate file signatures/magic bytes, not only MIME type.
- Add robust Cloudinary/database delete reconciliation.
- Consider cleanup for temporary files left behind by process crashes.
- Add pagination to attachment listing.
- Review file access and download authorization.
- Consider malware scanning depending on deployment/security requirements.

## 18.5 Observability and operations

- Add structured logging with request IDs.
- Add centralized error middleware and safe production error responses.
- Add health checks for API and database.
- Add backup/restore procedure for PostgreSQL.
- Add monitoring for Cloudinary failures.
- Add automated integration tests for tenant isolation and authorization.

## 18.6 Planned modules not documented as complete

The wider product plan includes these items, but they were not confirmed as completed backend functionality in the implementation record:

- Activity/audit log API
- Notifications
- Workflow automation
- Redis/BullMQ workers
- Python/FastAPI analytics service
- Email delivery integration
- Webhook processing and signature verification
- Password reset and email verification flows
- Full invitation lifecycle
- Production deployment and CI/CD

---

# 19. Recommended Continuation Strategy

When backend work resumes, use this order:

1. Inspect current source and migration files to reconcile this document with the exact repository state.
2. Create a central API contract reference with exact full paths, request schemas and response examples.
3. Add automated tests for authentication, tenant isolation and role authorization.
4. Harden subtask tenant constraints and permissions.
5. Harden file validation and Cloudinary/DB deletion reliability.
6. Implement invitation lifecycle and remaining account lifecycle flows.
7. Implement activity logs and notifications.
8. Continue planned automation, analytics, integrations and deployment work.

---

# 20. Source of Truth and Maintenance

This document summarizes the implementation state recorded during the WorkSphere build sessions. The source code and SQL migrations in the repository remain authoritative.

When updating this document:

- Update the relevant module section when implementation changes.
- Include exact endpoint methods and full mounted paths from route files and `app.ts`.
- Record request and response examples from actual Postman/API tests.
- Distinguish implemented, tested, partially implemented and planned features.
- Never include secret values, access tokens, refresh tokens or private credentials.
- Add a dated change log when publishing a new documentation version.

**Document status:** WorkSphere Backend Technical Documentation v1.0 – implementation record, pending final source-tree verification.
