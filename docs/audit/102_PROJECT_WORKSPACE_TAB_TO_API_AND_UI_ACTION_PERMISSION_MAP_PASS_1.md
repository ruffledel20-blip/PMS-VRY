# 102 — Project Workspace Tab-to-API and UI Action Permission Map — Pass 1

**Branch:** `audit/repository-review`  
**Related decision:** P0-D-04, Document 95  
**Related documents:** 96, 99, 100, 101  
**Review type:** Static HTML-to-API and UI capability mapping  
**Status:** Principal workspace loader mapping completed; nested controls, report/export and full action parity remain open.  
**Safety:** No source, HTML, data, permission rows or deployment changed.

## 1. Purpose

Document 101 records the page/tab names. This document maps the principal workspace tabs to their data-loading endpoints and current client-side permission sources. It focuses on the two dashboard templates and their shared module patterns.

## 2. Principal tab-to-endpoint mapping

| Page / tab | Current data loader | Other relevant endpoints | Target module/action mapping |
|---|---|---|---|
| Portfolio | `apiGetPortfolioData` | `apiGetPortfolioControlsSummary` (index refresh); `apiGetExecutiveDashboardData`, PMO alert/risk summaries | Derived aggregate of per-Project grants; no global ordinary-user Portfolio grant |
| Project Register | `apiGetProjectRegisterData` | `apiCreateProject`, `apiUpdateProject`, `apiArchiveProject` | Per-Project Projects.view/edit; Project creation Administrator-only; archive/restore retains separate lifecycle rule |
| Users & Permissions | `apiGetBootstrapData`, `apiGetUsersList`, `apiGetRoleAccessAdminData` | `apiCreateUser`, `apiUpdateUser`, `apiToggleUserStatus`, `apiAdminResetPassword`, `apiAdminDeleteUser` | Trusted Administrator-only; replace legacy Role & Access Admin panel with Project permission matrix |
| Project Overview | `apiGetProjectOverviewData` | `apiGetProjectReferenceNames` (details/reference lookup) | Project metadata under Projects.view; every module section separately authorized |
| WBS and Schedule | `apiGetProjectWbsAndSchedule` | `apiSaveMainWbs`, `apiSaveActivity`, `apiSaveSubActivity`, `apiSaveTask`, `apiSaveExecutionDependency`, archive/delete endpoints, `apiGetProjectCalendar` | WBS_Schedule.view; WBS_Structure, Schedule_Activities and Dependencies actions independently |
| Gantt Chart | `apiGetGanttAndBaselines` | `apiQuickUpdateGanttActivity`, `apiCreateProjectBaseline`, `apiRecalculateWeightedProgress`, calendar assignment/version endpoints | Gantt_Chart.view plus specific WBS_Schedule edit/approve and Project_Calendar operations; keep baseline approval rules |
| Project Progress | `apiGetProgressAndWeeklyReports` | `apiSaveProgressLog`, `apiReviewProgressLog`, `apiRecalculateWeightedProgress` | Progress.view/create/edit/approve; retain lowest-node reporting, ownership, evidence and approval rules |
| Weekly Reports | `apiGetProgressAndWeeklyReports` | `apiSaveWeeklyReport`, `apiDeleteWeeklyReport` | Weekly_Reports.view/create/edit/delete/export; keep report period/submitter policy |
| Milestones / Deliverables / Permits / Risks / Issues / Repository / Approvals | `apiGetProjectControlRegistry(projectId, registryKey)` | `apiSaveProjectControlRecord`, `apiDeleteProjectControlRecord`, `apiGetProjectModuleReportData` | Dynamic registry key resolves a canonical module/action. Must validate key against registry config and per-Project grant. |
| Team Workload | `apiGetTeamWorkloadData` | `apiGetProjectEmployeeDirectory`, `apiSaveTeamWorkloadAssignment`, `apiDeleteTeamWorkloadAssignment` | Team_Workload.view/create/edit/delete/export; resource roll-up must remain scoped to authorized Projects |
| Procurement | `apiGetProcurementFinancialData` | `apiSaveProcurementItem`, `apiDeleteProcurementItem` | Procurement_Logistics.view/create/edit/delete/export |
| Financial Monitoring | `apiGetProcurementFinancialData` | `apiSaveFinancialItem`, `apiDeleteFinancialItem`, EVM endpoints | Financial_Monitoring.view/create/edit/delete/export and Financials/EVM-specific actions; finance feature flag is not authorization |
| Change Management / Action Register / Meetings / Document Control / Quality Management | `apiGetGovernanceData` (index.html) | Governance create/transition/review/approve/verify endpoints | Separate Change_Management, Action_Register, Meeting_Management, Document_Control and Quality_Management grants; preserve workflow and separation-of-duties controls |
| CSV/report exports | Current selected-tab export controls | `apiExportScopedDatasetCsv`, `apiGetProjectModuleReportData` | Explicit export grant for the exact source module and Project; UI should hide export action when not granted |

The table describes the principal observed loader path. A nested UI panel may call additional endpoints; complete form-by-form and action-by-action tracing remains in progress.

## 3. Current UI permission sources observed

### 3.1 Global role-derived context

Both templates currently use:
- `APP_STATE.ctx.pageAccess` for top-level page/tab visibility.
- `APP_STATE.ctx.permissions` for some module-specific UI controls.
- `APP_STATE.ctx.role` / `APP_STATE.ctx.user.roleName` through `canManageProject_()`.
- `APP_STATE.ctx.isAdmin` for selected administrative controls.

These fields are derived from the legacy global role and are incompatible with independently configured Project grants.

### 3.2 Endpoint-returned permission flags

Several loaders return a local `permissions` object:
- `apiGetProjectControlRegistry` → `APP_STATE.registryState.permissions`.
- `apiGetProgressAndWeeklyReports` → `APP_STATE.phase8State.permissions`.
- `apiGetTeamWorkloadData` → `APP_STATE.workloadState.permissions`.
- `apiGetProcurementFinancialData` → `APP_STATE.procFinState.permissions`.

These are currently derived from `ctx.permissions` and are more local to their module UI, but still originate from the global role map. They should be projections of the server-resolved Project-specific grants.

### 3.3 Fixed-role UI helpers and actions

- `canManageProject_()` returns true for Administrator, Project Director, Project Manager and Assistant Project Manager. It is used for PMO tools and other privileged UI visibility. Replace each use with the specific module/action capability or Administrator-only rule; do not simply change the helper to true for all users.
- `canManageUsers_()` checks the role label for Administrator. Retain the UI convenience check only if it reads a trusted Administrator flag from a sanitized session context; backend APIs remain authoritative.
- `renderGovernanceModule_()` reads `APP_STATE.ctx.permissions[moduleName]` to decide whether to show create forms. This must use the selected Project's explicit create grant.
- `exportScopedDataset()` can be invoked from the UI when the selected tab shows an export control. Backend export checks exist, but the UI should also reflect the exact module's export grant.
- Registry table Edit/Delete controls use endpoint-returned `st.permissions.edit/delete`; these should become explicit Project permission projections.
- Workload and procurement/financial forms use endpoint-returned create/edit flags; preserve separate submodule permissions so permission to view Procurement does not reveal Financial records and vice versa.

## 4. Composite and mixed-module sections

### 4.1 Project Overview

`apiGetProjectOverviewData` returns Project metadata plus schedule, deliverables, milestones, risks, issues and weekly narrative data. The target response must independently check:
- Projects.view for Project metadata.
- WBS_Schedule view for Module/Activity/Task/Sub-Task schedule sections.
- Deliverables.view, Milestones.view, Risks.view and Issues.view for their respective sections.
- Weekly_Reports.view for narrative content.

A visible Project Overview page must not imply access to every section.

### 4.2 Procurement and Financial Monitoring

The same loader serves two subtabs. The backend currently checks both Procurement_Logistics.view and Financial_Monitoring.view before reading both datasets, and returns separate permission flags. Target behavior:
- Check each submodule independently.
- If only Procurement is allowed, return Procurement rows and no Financial rows/summary.
- If only Financial is allowed, return Financial rows and no Procurement rows/summary.
- UI displays only the permitted subtab.
- Finance feature setting may disable the feature, but must never grant access when permission is absent.

### 4.3 Governance and Quality

`apiGetGovernanceData` composes multiple governance datasets. The index template renders separate tabs and forms for Change Management, Action Register, Meetings, Document Control and Quality. Target behavior:
- Return only datasets for which the user has the corresponding Project module view grant.
- Create/edit/approve/verify controls are individually gated by their action grants.
- Workflow rules (self-approval, stage approvals, verification evidence, recipient identity, hierarchy ancestry) remain enforced even if generic action is granted.
- Presentation.html does not currently expose the five governance/quality tab mappings found in index.html; preserve this difference pending template-use verification.

## 5. Required target UI authorization object

The browser should receive a minimal, selected-Project-specific projection, for example:
- `Project_ID`
- `Assignment_ID` (only if needed for UI diagnostics; never as authority supplied back by client)
- `permissionVersion` or equivalent refresh marker
- `modules[moduleKey].view/create/edit/delete/approve/import/export` Boolean values for only applicable actions
- `pages[pageKey]` Boolean values derived from the canonical page map
- `isGlobalAdministrator` Boolean derived server-side for trusted Administrator UI

The server must re-resolve the identity and grants on every protected request. It must not trust client-supplied permission objects, Assignment_ID or the permission version as proof of authorization.

## 6. Action visibility and server enforcement

For every UI action:
- View button/tab requires view.
- New/Create form requires create.
- Edit button/form requires edit.
- Delete button requires delete.
- Approve/reject/close/verify controls require the appropriate specific action and workflow policy.
- Export/download requires export for the source module.
- Import requires import for that module only where the operation is a Project-scoped data import; database-wide import remains Administrator-only.
- Calendar, baseline, WBS archive, Project archive, Change Set, EVM and Quality actions may need additional domain controls beyond generic CRUD.

The backend remains the security boundary. Hiding a button is not authorization, and direct RPC calls must fail without the required server-side grant.

## 7. Next steps

1. Map every tab to all data endpoints and every form/button to its mutation endpoint.
2. Reconcile registry keys with the canonical module catalogue.
3. Map export buttons and report endpoints to exact module export grants.
4. Map EVM screens and all hidden/secondary endpoints, including those not directly visible in Presentation.html.
5. Map the legacy Role & Access Admin panel to the new Administrator-managed permission matrix.
6. Build page/action contract tests and a per-Project UI state test harness.
7. Only after full endpoint and UI map is complete, implement the new context in an isolated TEST project.

No source or runtime change was made.
