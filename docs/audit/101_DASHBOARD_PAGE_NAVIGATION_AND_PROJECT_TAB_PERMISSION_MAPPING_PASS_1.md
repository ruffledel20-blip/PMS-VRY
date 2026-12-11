# 101 — Dashboard Page Navigation and Project Tab Permission Mapping — Pass 1

**Branch:** `audit/repository-review`  
**Related decision:** P0-D-04, Document 95  
**Related documents:** 96, 99, 100  
**Review type:** Static HTML page/tab authorization review  
**Status:** Page/tab caller mapping pass 1 completed; final canonical mapping and endpoint parity remain open.  
**Safety:** No HTML/source, permission data or deployment changed.

## 1. Scope

Reviewed the page navigation, tab mapping and context refresh paths in:
- `index.html` (8,772 lines)
- `Presentation.html` (7,617 lines)

The two templates use a similar `PMS_SERVER_RUN` RPC proxy and a role-derived `APP_STATE.ctx.pageAccess` map. This pass is static and does not prove which template is currently served, published, linked or used by all users. Both must be preserved and tested until the deployment/template inventory establishes their use.

## 2. Exact tab mappings

### 2.1 index.html — 21 label/key entries

| UI tab label | Legacy page key |
|---|---|
| Project Overview | Project_Overview |
| WBS and Schedule | WBS_Schedule |
| Gantt Chart | Gantt_Chart |
| Project Progress | Project_Progress |
| Milestones | Milestones |
| Deliverables | Deliverables |
| Permits | Permits |
| Risks | Risks |
| Issues | Issues |
| Repository | Repository |
| Weekly Reports | Weekly_Reports |
| Team Workload | Team_Workload |
| Approvals | Approvals |
| Procurement and Logistics | Procurement_Logistics |
| Procurement & Logistics | Procurement_Logistics |
| Financial Monitoring | Financial_Monitoring |
| Change Management | Change_Management |
| Action Register | Action_Register |
| Meetings | Meeting_Management |
| Document Control | Document_Control |
| Quality Management | Quality_Management |

The two Procurement labels are aliases for one key.

### 2.2 Presentation.html — 16 label/key entries

Presentation.html contains the first 16 entries above through Financial Monitoring. It does not include these five index.html tab mappings:
- Change Management → Change_Management
- Action Register → Action_Register
- Meetings → Meeting_Management
- Document Control → Document_Control
- Quality Management → Quality_Management

This is a confirmed source difference, not yet a defect: Presentation.html may intentionally expose a narrower workflow surface. Confirm template purpose, page loading and published/deployment use before aligning or removing anything.

## 3. Current client-side access behavior

Both templates:
- Read `APP_STATE.ctx.pageAccess` in `applyRoleNavigation_()`.
- Hide Project Register and Users & Permissions navigation according to `Project_Register` and `Users_Permissions`.
- Hide Project workspace tabs based on the mapped page key.
- Use `switchView()` to check Portfolio, Project Overview, Project Register and Users & Permissions page keys.
- Use `selectProjectTab()` to check the selected tab's page key.
- Use `pageAccess.Financial_Monitoring` to show/hide the finance sub-navigation.
- Use a client-side `APP_STATE.allProjects` list to constrain which Project the user may select.
- Receive `pRes.context` from `apiGetPortfolioData()` and replace `APP_STATE.ctx` with it.
- Refresh the context through `apiGetSessionContext()`, then replace `APP_STATE.ctx` and refresh the UI when role/assignment state changes.

The page map is currently built server-side from a fixed role, not from the selected Project's individual grants. The UI therefore cannot accurately represent different permissions for the same user in different Projects.

### 3.1 Difference in tab revalidation

- `index.html` refreshes the selected tab when `pageAccess[key] === false`; an undefined key is not caught by that particular refresh condition, although `selectProjectTab()` separately rejects anything not exactly true.
- `Presentation.html` refreshes when `pageAccess[key] !== true`.

The new implementation should use one explicit boolean decision and clear the previous Project's permission context whenever the selected Project changes.

## 4. Target client context and navigation design

Replace the global ordinary-user `pageAccess` map with a Project-specific effective permission summary.

Recommended lifecycle:
1. Authenticate and return minimal session identity.
2. Load the Projects for which the user has an active, uniquely resolved assignment; do not yet assume every module is accessible.
3. When a Project is selected, request its server-authorized Project context.
4. The server resolves the immutable User_ID, one active Assignment_ID and Project_ID, then loads the explicit module/action grants.
5. Return only the effective view/action flags required by the current UI, plus a version/refresh marker if needed.
6. Rebuild navigation for that Project using a canonical page-to-module/action map.
7. On Project switch, clear the old context before loading the new one; do not briefly show previous Project tabs/data.
8. On permission revocation, refresh/re-resolve on the next protected request and clear stale UI state.
9. Every server endpoint independently enforces the same grant. Client-side visibility never authorizes data access.

### 4.1 Page access rules

- Project workspace pages require a selected Project, an active assignment and the mapped module's view permission.
- Composite pages show only sections for which the user has permission in that Project.
- Project Overview may remain available with Project metadata, but each schedule, finance, quality, risk, workload and reporting section is independently filtered.
- Portfolio is an aggregate, not a global ordinary-user grant. It is assembled from each Project's accessible sections.
- Project Register lists only Projects for which the user has the required Project-level Projects.view permission; no permission on Project A exposes Project B.
- Users & Permissions, global Audit Logs, trusted-admin/security settings and database transfer are Administrator-only.
- Finance visibility is controlled by the actual Project Financial_Monitoring view grant plus any separately approved feature-enable setting; a global page flag alone is insufficient.
- Public ClientDeck remains a separate share-token route.

## 5. Page mapping fields required

The canonical page-to-module map should include:
- `Page_Key` (legacy key)
- `Display_Label`
- `Template_Key` (`index`, `presentation`, or shared)
- `Scope_Type`
- `Required_Module_Key`
- `Required_Action` (normally view)
- `Composite_Module_Keys` where applicable
- `Project_ID_Required`
- `Admin_Only`
- `Feature_Flag_Key` if applicable
- `Legacy_Label_Aliases`
- `Endpoint_Enforcement_References`
- `Test_Cases`

Do not derive authorization from tab label strings. Use stable canonical keys, with labels only for display.

## 6. Required parity and regression tests

1. Every page/tab key resolves to exactly one canonical page mapping.
2. No page is visible to an ordinary user without a valid selected Project context and required view grant.
3. Project A permissions do not influence Project B navigation.
4. Switching from a Project with Financials.view to one without it removes the Finance tab and clears any cached Finance data.
5. Revoking a grant prevents the next server request and refreshes/hides the UI.
6. A composite page shows only permitted sections and server returns no unauthorized section data.
7. Direct RPC calls fail even when a user manually unhides a button or changes client state.
8. Global administration pages remain unavailable to ordinary users regardless of Project_Role or legacy Assigned_Role.
9. index.html and Presentation.html both map their actual tabs correctly; their intentional differences are documented.
10. Public share-token presentation access remains unaffected by ordinary Project permission changes except where the public token contract explicitly requires it.
11. Existing workflow controls and form validation remain intact.

## 7. Open work

- Confirm which Apps Script HTML templates are served by doGet, included by template calls, linked from menus or published through separate routes.
- Complete exact page-to-endpoint-to-module/action mapping for every page and nested panel.
- Reconcile the 25 server page keys, 21 index.html tab mappings and 16 Presentation.html tab mappings.
- Map all module views and action controls in both templates, not just navigation tabs.
- Replace page access only after backend authorization resolver and Project-specific context are designed and tested.
- Preserve ClientDeck's public token security separately.

No HTML or source changes were made; no runtime or deployment test was performed.
