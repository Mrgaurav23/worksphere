# WorkSphere -- Frontend Design System v1.0

**Product:** WorkSphere -- Multi-Tenant Project Management & Workflow
Automation Platform\
**Status:** Initial Design System\
**Default Theme:** Dark\
**Brand Identity:** Electric Blue + Cyan\
**Frontend:** Next.js, React, TypeScript, Tailwind CSS\
**State Management:** Redux Toolkit + React-Redux\
**API Communication:** Axios\
**Server State:** TanStack Query

------------------------------------------------------------------------

## 1. Design Philosophy

WorkSphere ka interface modern, professional, minimal aur easy to
understand hona chahiye.

### Core principles

1.  Simplicity -- unnecessary UI elements avoid karna.
2.  Consistency -- har page par same visual language.
3.  Reusability -- common UI components reusable hon.
4.  Accessibility -- readable text, keyboard navigation aur clear focus
    states.
5.  Responsiveness -- desktop, tablet aur mobile support.
6.  Scalability -- future modules existing design system mein easily fit
    hon.

## 2. Brand Color Palette

### Primary colors

  Token              Hex       Usage
  ------------------ --------- ------------------------------------
  Primary            #0D8BFF   Primary buttons, active navigation
  Primary Dark       #0057D9   Hover and pressed states
  Cyan               #16C7E8   Highlights, links, progress
  Background         #0B1120   Main dark background
  Surface            #151D2B   Cards and panels
  Surface Elevated   #1E293B   Dropdowns and modals
  Border             #334155   Borders and separators
  Text Primary       #F8FAFC   Main text
  Text Secondary     #94A3B8   Supporting text

### Semantic colors

  Token         Hex       Usage
  ------------- --------- -------------------------------
  Success       #22C55E   Completed, active
  Warning       #F59E0B   Pending, approaching deadline
  Danger        #EF4444   Errors, overdue, delete
  Information   #0D8BFF   Information and updates

### Color usage rules

-   Primary blue is reserved for important actions.
-   Cyan is used for secondary highlights.
-   Green, amber and red indicate semantic status.
-   Large areas should use neutral surfaces, not bright accent colors.
-   Text contrast must remain readable.

## 3. Theme System

### Dark Theme

-   Default theme on first visit.
-   Deep navy background.
-   Dark cards and elevated surfaces.
-   White primary text and muted secondary text.

### Light Theme

-   Light neutral background.
-   White cards and panels.
-   Dark primary text.
-   Same blue and cyan brand accents.

### Theme behaviour

1.  Theme toggle remains in the top navigation.
2.  First-time users get Dark Mode.
3.  User-selected theme is remembered.
4.  Theme changes apply consistently across all pages.
5.  Components use semantic theme tokens instead of hardcoded colors.

## 4. Typography

**Recommended font:** Inter

  Element           Size       Weight
  ----------------- ---------- --------
  Page heading      28--32px   700
  Section heading   20--24px   600
  Card heading      16--18px   600
  Body text         14--16px   400
  Supporting text   12--14px   400
  Button text       14px       600

Typography should remain consistent across the application.

## 5. Spacing System

Use a consistent 4px-based spacing scale.

  Token   Size
  ------- ------
  1       4px
  2       8px
  3       12px
  4       16px
  5       20px
  6       24px
  8       32px
  10      40px
  12      48px
  16      64px

Suggested defaults: - Card padding: 20--24px. - Section gap: 24px. -
Form field gap: 16px. - Page content padding: 24--32px.

## 6. Shape, Borders and Shadows

  Element          Specification
  ---------------- ---------------------
  Small controls   6--8px radius
  Buttons          8px radius
  Cards            12--16px radius
  Modals           16px radius
  Inputs           8px radius
  Borders          1px subtle border
  Shadows          Soft and restrained

Avoid excessive shadows and decorative gradients.

## 7. Application Layout

### Sidebar

Contains: - WorkSphere logo. - Organization switcher. - Dashboard. -
Projects. - Tasks. - Milestones. - Teams. - Organization. - Reports. -
Notifications. - Profile. - Settings.

Sidebar behaviour: - Active navigation uses primary blue. - Icons use
Lucide React. - Desktop sidebar can collapse. - Mobile sidebar becomes a
drawer. - Navigation visibility respects user permissions.

### Top Navigation

Contains: - Global search. - Keyboard shortcut indicator. - Theme
toggle. - Notifications. - User profile menu.

### Main Content

-   Breadcrumbs where appropriate.
-   Page title and description.
-   Primary action button.
-   Main content sections.
-   Responsive content layout.

## 8. Reusable Component Library

### Foundation components

Button, IconButton, Input, Textarea, Select, Checkbox, Radio, Switch,
Label, Separator.

### Navigation components

Sidebar, Topbar, Breadcrumbs, Tabs, Dropdown Menu, Pagination.

### Data display components

Card, DataTable, Badge, Avatar, AvatarGroup, ProgressBar, StatCard,
Tooltip.

### Overlay components

Modal / Dialog, Drawer, Popover, Confirmation Dialog, Context Menu.

### Feedback components

Toast, Alert, Skeleton, Empty State, Error State, Loading Indicator.

### Form components

FormField, FormLabel, FormError, FormDescription, FormSection.

Components should support TypeScript props, variants, disabled states
and accessibility.

## 9. Page Design Standards

Every listing page should follow a common structure: 1. Page title and
description. 2. Create action. 3. Summary cards where useful. 4. Search
and filters. 5. Data table. 6. Row actions. 7. Pagination. 8. Loading,
empty and error states.

### CRUD interaction standard

  Action    UI behaviour
  --------- ----------------------------
  Create    Modal or drawer
  Read      Details page or view modal
  Update    Pre-filled form
  Delete    Confirmation dialog
  Success   Success notification
  Failure   Clear error message

Destructive actions must never happen without confirmation.

## 10. Approved Page Inventory

### Main workspace

1.  Dashboard
2.  Projects
3.  Project Details
4.  Tasks
5.  Task Details
6.  Milestones
7.  Teams
8.  Team Details
9.  Organization Management
10. Organization Details

### Authentication

11. Login
12. Registration
13. Forgot Password
14. Reset Password
15. Email Verification
16. Invitation Acceptance

### User and application

17. User Profile
18. Settings
19. Notifications
20. Activity Logs
21. Reports & Analytics
22. Invitations

### UI states

23. Empty States
24. Loading States
25. Error States
26. Access Denied
27. Not Found

## 11. Responsive Design

### Desktop

-   Persistent sidebar.
-   Full topbar.
-   Multi-column dashboard.
-   Full data tables.

### Tablet

-   Collapsible sidebar.
-   Reduced card columns.
-   Responsive table handling.

### Mobile

-   Drawer-based navigation.
-   Compact topbar.
-   Single-column cards.
-   Stacked forms.
-   Mobile-friendly table or list layouts.
-   Touch-friendly action controls.

## 12. Accessibility

-   Semantic HTML.
-   Keyboard navigation.
-   Visible focus indicators.
-   Accessible labels.
-   Sufficient contrast.
-   Meaningful icon labels.
-   Confirmation for destructive actions.
-   Status must not depend on color alone.

## 13. Frontend Architecture Rules

-   Keep reusable components separate from feature modules.
-   Keep API calls outside presentation components.
-   Use Axios for HTTP communication.
-   Use TanStack Query for server-state fetching, caching and mutations.
-   Use Redux Toolkit for global client state such as authentication,
    active organization and UI state.
-   Use React Hook Form and Zod for form handling and validation.
-   Keep TypeScript types organized by feature.
-   Keep route-level pages thin and compose them from feature
    components.
-   Implement role and tenant permissions on the backend; frontend
    visibility is not a security boundary.

## 14. Backend Integration Rules

Existing backend modules: - Authentication - Organizations - Teams -
Projects - Milestones - Tasks - Subtasks - Comments - Attachments

The frontend must consume actual backend API contracts.

Future UI modules must be marked as planned until corresponding backend
functionality is available.

## 15. Design Approval Rules

-   Approved visual direction must remain consistent.
-   New pages should reuse existing design patterns.
-   New components must use design tokens.
-   Do not introduce arbitrary brand colors.
-   Major visual changes require review.
-   Mockup sample data must not be mistaken for real application data.

------------------------------------------------------------------------

**Document status:** WorkSphere Frontend Design System v1.0 -- Initial
baseline.

**Next stage:** Convert the approved design system into the frontend
architecture and implementation checklist before starting page
development.
