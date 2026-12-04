# WorkSphere -- Frontend Progress Documentation

**Version:** 1.0\
**Documentation date:** 4 December 2026\
**Scope:** Frontend foundation completed so far

------------------------------------------------------------------------

## 1. Purpose and scope

This is the living technical record of the WorkSphere frontend work
completed or discussed so far. It documents the technology choices,
folder structure, design system, reusable UI foundation, authentication
integration, state management, API communication, route guards, current
observations, and pending work.

Completed, pending, and not-yet-confirmed items are kept distinct. This
document does not claim that the full frontend or production application
is complete.

## 2. Product overview

WorkSphere is a multi-tenant project management and workflow automation
platform. Its planned capabilities include organizations, teams,
projects, milestones, tasks, subtasks, comments, attachments, workflow
automation, notifications, activity history, dashboards, and analytics.

The frontend uses Next.js and React and communicates with the Express
backend through versioned REST APIs. Authentication uses backend-managed
HttpOnly cookies.

## 3. Frontend technology stack

  Area                       Technology
  -------------------------- -----------------------------
  Framework                  Next.js 16.4.6
  UI library                 React 19.3.0
  Language                   TypeScript
  Styling                    Tailwind CSS 4.3.3
  Global client state        Redux Toolkit + React-Redux
  Server state and caching   TanStack Query
  HTTP client                Axios
  Forms                      React Hook Form
  Validation                 Zod
  Icons                      lucide-react
  Notifications              Sonner
  Package manager            npm

Run these commands from `apps/web`:

``` bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
```

`npm run typecheck` runs TypeScript validation without emitting compiled
files.

## 4. Frontend folder structure

The frontend lives in `apps/web`. The following is the current
progress-oriented structure based on the implementation discussed:

``` text
apps/web/
└── src/
    ├── app/
    │   ├── dashboard/
    │   │   └── layout.tsx
    │   ├── login/
    │   │   └── page.tsx
    │   ├── register/
    │   │   └── page.tsx
    │   ├── globals.css
    │   ├── layout.tsx
    │   └── page.tsx
    ├── components/
    │   ├── ui/
    │   │   ├── input.tsx
    │   │   ├── password-input.tsx
    │   │   ├── button.tsx
    │   │   └── form-field.tsx
    │   ├── shared/
    │   │   ├── auth-layout.tsx
    │   │   ├── protected-route.tsx
    │   │   └── guest-route.tsx
    │   └── layout/
    │       └── (created; layout components pending)
    ├── features/
    │   └── auth/
    │       ├── components/
    │       │   ├── login-form.tsx
    │       │   └── register-form.tsx
    │       └── schemas/
    │           └── auth.schema.ts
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
    │   └── auth/
    │       └── auth.service.ts
    └── types/
        ├── api.types.ts
        └── auth.types.ts
```

This is not intended to imply that all future feature modules or
supporting files already exist.

## 5. Approved design system

The approved design system is **WorkSphere -- Frontend Design System
v1.0**.

### 5.1 Visual direction

-   Modern, professional, minimal, and easy to understand.
-   Dark theme is the default.
-   Light theme and a theme toggle are part of the approved direction.
-   Brand identity uses Electric Blue and Cyan.
-   Responsive behavior is required across desktop, tablet, and mobile.

### 5.2 Color tokens

  Token              Value
  ------------------ -----------
  Primary            `#0D8BFF`
  Primary Dark       `#0057D9`
  Cyan               `#16C7E8`
  Background         `#0B1120`
  Surface            `#151D2B`
  Elevated Surface   `#1E293B`
  Border             `#334155`
  Primary Text       `#F8FAFC`
  Secondary Text     `#94A3B8`
  Success            `#22C55E`
  Warning            `#F59E0B`
  Danger             `#EF4444`

### 5.3 Typography, spacing, and shape

-   Font direction: Inter.
-   Page titles: approximately 28--32px; section titles: 20--24px.
-   Card titles: 16--18px; body: 14--16px; supporting text: 12--14px.
-   Spacing scale uses a 4px base.
-   Typical card padding: 20--24px; section gap: 24px; form spacing:
    16px.
-   Control radius: 6--8px; buttons: 8px; cards: 12--16px; modals: 16px.

### 5.4 Planned application shell

The approved shell direction includes a sidebar with WorkSphere branding
and organization switcher; navigation for Dashboard, Projects, Tasks,
Milestones, Teams, Organization, Reports, Notifications, Profile, and
Settings; and a topbar with search, theme, notifications, and profile
controls.

The desktop sidebar is intended to be collapsible, with a mobile drawer
on smaller screens. The `components/layout` folder has been created, but
Sidebar, Topbar, and AppLayout are still pending.

## 6. Reusable UI foundation

### 6.1 Input --- `src/components/ui/input.tsx`

Reusable input based on React input attributes. Supports error styling
and full-width presentation, uses the WorkSphere theme, and uses
`forwardRef` so parent components and form libraries can access the
underlying input.

### 6.2 PasswordInput --- `src/components/ui/password-input.tsx`

Reuses the shared Input component and provides show/hide password
behavior using local state and eye / eye-off icons.

### 6.3 Button --- `src/components/ui/button.tsx`

Reusable button with primary, secondary, outline, ghost, and danger
variants; small, medium, and large sizes; loading state; and full-width
presentation. Uses `forwardRef`.

### 6.4 FormField --- `src/components/ui/form-field.tsx`

Shared form wrapper supporting label, `htmlFor`, required indicator,
helper text, and error message.

### 6.5 Reuse convention

When a UI pattern repeats, prefer a shared component instead of
duplicating markup and styles. Add abstractions when they provide real
reuse; avoid unnecessary abstraction for one-off elements.

## 7. Authentication frontend

Login and registration screens have been implemented and user-tested.

### 7.1 Shared authentication layout

File: `src/components/shared/auth-layout.tsx`

The approved split-screen design has WorkSphere branding, product
statement, supporting copy, laptop/dashboard illustration, and feature
labels on the left; a compact authentication card on the right. Desktop
is intended to fit within one screen without scrolling. Mobile scrolling
is allowed when needed.

### 7.2 Login

Files: - `src/app/login/page.tsx` -
`src/features/auth/components/login-form.tsx` -
`src/features/auth/schemas/auth.schema.ts`

The login form uses shared UI components, the login thunk, and the
shared Zod login schema. It includes navigation to registration.

### 7.3 Registration

Files: - `src/app/register/page.tsx` -
`src/features/auth/components/register-form.tsx` -
`src/features/auth/schemas/auth.schema.ts`

The registration form uses shared UI components and the shared Zod
registration schema, and calls the registration service.
`confirmPassword` is frontend-only and is not sent to the backend.

The backend registration flow does not automatically create a login
session. The registration success state therefore links the user to
login rather than assuming the user is authenticated.

## 8. Redux state management

Redux Toolkit is used for global client-side state.

### 8.1 Store and typed hooks

`src/redux/store.ts` creates the store with `configureStore` and
combines `auth`, `organization`, and `ui` reducers. It exports inferred
`AppStore`, `RootState`, and `AppDispatch` types.

`src/redux/hooks.ts` provides typed React-Redux hooks.

### 8.2 Redux provider

`src/redux/provider.tsx` is a client-side provider that creates the
store and makes it available to the component tree.

### 8.3 Auth slice

`src/redux/slices/authSlice.ts` maintains: - `user` -
`isAuthenticated` - `isLoading` - `error` - `isInitialized` -
`isLoggingIn`

The slice includes async flows for login, current-user retrieval,
logout, and session initialization, plus reducers for setting/clearing
credentials and updating loading/error state.

`initializeAuth` attempts to retrieve the current user. If that fails,
it attempts a refresh and then retrieves the current user again. If both
attempts fail, it resolves to a logged-out state.

### 8.4 Other slices

`organizationSlice.ts` and `uiSlice.ts` are registered in the store for
organization and interface state. Their full feature integration will
continue as corresponding screens are built.

## 9. API communication and authentication cookies

### 9.1 Axios client

`src/lib/api-client.ts`: - Uses the configured API base URL, with a
local development fallback. - Uses a 15-second timeout. - Enables
`withCredentials` so browser cookies are sent with API requests. - Sets
JSON content type for normal JSON requests. - Uses a separate refresh
client and shared refresh promise to avoid concurrent refresh
requests. - For eligible 401 responses, attempts session refresh and
retries the original request once. - Excludes login, registration,
refresh, and logout endpoints from automatic retry.

**Known follow-up:** The refresh interceptor does not currently clear
Redux auth state automatically when refresh fails. This should be
addressed and tested during session hardening.

### 9.2 Auth service

`src/services/auth/auth.service.ts` provides functions for registering,
logging in, retrieving the current user, refreshing a session, and
logging out.

API logic is kept in service modules or Redux async thunks rather than
being embedded in visual components.

### 9.3 Cookie-based session handling

The backend manages HttpOnly cookies. The frontend does not store access
or refresh tokens in local storage.

Cookie names: - `ws_access_token` - `ws_refresh_token`

The browser sends cookies to the API through credentialed requests. The
backend is responsible for setting, rotating, revoking, and clearing
them.

## 10. Authentication initialization and route guards

### 10.1 AuthInitializer

`src/providers/auth-initializer.tsx` dispatches `initializeAuth` once
when the provider mounts. A ref prevents duplicate dispatch from the
component's own effect lifecycle.

### 10.2 AppProviders

`src/providers/app-providers.tsx` composes the Redux provider,
AuthInitializer, and TanStack Query provider. A Suspense wrapper and
loading fallback are also present.

### 10.3 ProtectedRoute

`src/components/shared/protected-route.tsx`: 1. Reads `isAuthenticated`
and `isInitialized` from Redux. 2. Shows a spinner while authentication
is not initialized. 3. Redirects unauthenticated users to `/login`. 4.
Renders protected content only after initialization confirms
authentication.

The dashboard route layout uses this component in
`src/app/dashboard/layout.tsx`.

### 10.4 GuestRoute

`src/components/shared/guest-route.tsx`: 1. Reads authentication state
from Redux. 2. Shows a spinner until initialization completes. 3.
Redirects authenticated users to `/dashboard`. 4. Renders guest-only
content for unauthenticated users.

Login and Register pages are wrapped with GuestRoute.

### 10.5 Security boundary

Route guards control frontend navigation and presentation. They do not
replace backend authentication, authorization, role checks, or tenant
isolation. Protected APIs must continue to validate sessions and
permissions on the server.

## 11. Current route behavior and development observation

Expected behavior: - Valid session: opening `/login` or `/register`
redirects to `/dashboard`. - No valid session: login and registration
pages are accessible. - No valid session: opening `/dashboard` redirects
to `/login`. - A loading spinner may appear while the session is
checked.

During development, the user observed login/register redirecting to the
dashboard after a previous successful login and confirmed that they had
not logged out. This is consistent with GuestRoute behavior when the
session remains valid.

The dashboard page UI has not yet been implemented. Therefore,
redirecting to `/dashboard` may currently result in a 404. This is a
missing page implementation and does not by itself prove that route
protection is broken.

For temporary guest-flow testing, the user can use the application
logout flow once a UI control is wired, or clear the development cookies
in browser developer tools. Manual cookie deletion is only a development
workaround; it does not replace the backend logout API.

## 12. Backend capabilities available for frontend integration

The backend has implemented and manually tested core APIs for: -
Authentication: register, login, current user, refresh, logout. -
Organizations: create and list. - Teams: create/list teams and
add/list/remove team members. - Projects: create, list, get, update,
delete. - Milestones: create, list, get, update, delete. - Tasks:
create, list, get, update, delete. - Subtasks: create, list, update,
toggle completion, delete. - Task comments: create, list, update,
delete. - Task attachments: upload, list, get, delete, with Cloudinary
storage.

Backend stack: Express, TypeScript, PostgreSQL using `pg`, manually
written SQL migrations, JWT, bcrypt, and cookie-based sessions. Backend
authorization and tenant isolation remain authoritative.

## 13. Verification completed and limits

-   Login and registration screens were implemented and user-tested.
-   ProtectedRoute and GuestRoute components were created.
-   Dashboard route layout was connected to ProtectedRoute.
-   Login and registration pages were connected to GuestRoute.
-   TypeScript checks were requested during implementation; the user
    reported the relevant setup steps as complete.
-   Authenticated redirect behavior was observed after a previous login.
    Since the user had not logged out, redirecting to `/dashboard` was
    expected.
-   Dashboard page UI is still pending and `/dashboard` may show 404.

A complete automated frontend test suite, end-to-end suite, production
build, and production deployment are not confirmed as completed.

## 14. Pending frontend work

Planned next steps: 1. Implement `src/components/layout/sidebar.tsx`. 2.
Implement `src/components/layout/topbar.tsx`. 3. Implement
`src/components/layout/app-layout.tsx`. 4. Apply the application shell
to protected application routes. 5. Build the Dashboard UI using the
approved design. 6. Continue with Projects, Project Details, Tasks,
Milestones, Teams, Organization, Profile, Settings, and other approved
screens. 7. Integrate screens with the existing backend APIs. 8. Add
loading, empty, error, and success states. 9. Add and verify a
user-facing logout control that calls the backend logout flow. 10. Add
automated tests and accessibility checks.

## 15. Development conventions

-   Keep API calls in service modules, not directly in visual
    components.
-   Use Redux for global client state such as authentication, active
    organization, and global UI state.
-   Use TanStack Query for server data fetching, caching, and mutations.
-   Use React Hook Form and Zod for forms and validation.
-   Reuse shared UI components when patterns repeat.
-   Keep route pages thin and move feature UI into feature components.
-   Keep secrets in environment files; never commit `.env` or
    `.env.local`.
-   Do not store JWTs in local storage; use backend-managed HttpOnly
    cookies.
-   Keep backend authorization and tenant isolation authoritative.
-   After meaningful changes, run `npm run typecheck`; run lint/build
    checks at suitable milestones.

## 16. Progress summary

  Area                                               Status
  -------------------------------------------------- -----------------------------
  Next.js, TypeScript, Tailwind foundation           Completed
  Redux store and typed hooks                        Completed
  TanStack Query provider                            Completed
  Shared Axios client and auth service               Completed
  Auth initialization provider                       Completed
  Reusable Input, PasswordInput, Button, FormField   Completed
  Shared split-screen AuthLayout                     Completed
  Login page                                         Implemented and user-tested
  Register page                                      Implemented and user-tested
  ProtectedRoute component                           Created
  GuestRoute component                               Created
  Dashboard route layout guard                       Connected
  Login/Register guest guards                        Connected
  Dashboard page UI                                  Pending
  Sidebar / Topbar / AppLayout                       Pending
  User-facing logout control                         Pending
  Full frontend feature pages                        Pending
  Automated frontend test suite                      Not yet confirmed

------------------------------------------------------------------------

**Living-document note:** Update this document as new frontend modules
are implemented. Keep completed, in-progress, and pending items distinct
so the project record remains accurate.
