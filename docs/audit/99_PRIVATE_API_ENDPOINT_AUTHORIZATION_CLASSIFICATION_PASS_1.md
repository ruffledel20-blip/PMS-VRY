# 99 — Private API Endpoint Authorization Classification — Pass 1

**Branch:** `audit/repository-review`  
**Related decision:** P0-D-04, Document 95  
**Related reviews:** Documents 96 and 98  
**Related findings:** PMS-SEC-003, PMS-SEC-007, PMS-SEC-008, PMS-DATA-021, PMS-API-002, PMS-API-003  
**Status:** All private allowlisted endpoint definitions located; first-pass authorization classifications and high-priority target rules recorded. Detailed table/data-flow mapping remains open.  
**Safety:** Static source review only; no code, data, Script Properties, triggers or deployments changed.

## 1. Inventory coverage

The 107 names in `PMS_API_ALLOWLIST_` were matched to 107 function definitions in the inspected source tree:

| Source file | Allowlisted endpoint definitions |
|---|---:|
| Code.gs | 73 |
| Governance.gs | 21 |
| EVM.gs | 10 |
| ChangeSet.gs | 2 |
| Security.gs | 1 |
| **Total** | **107** |

This confirms that each private allowlist name has a corresponding function definition in the reviewed source files. It does not establish runtime reachability or prove every internal/indirect caller has been discovered. The explicit dispatcher exceptions `apiLoginWithPassword` and `apiLogout` are not included in the 107-name private allowlist.

## 2. Authorization patterns traced

### 2.1 Direct Project module/action checks

A substantial group calls `assertPermission_(module, action, projectId)` directly. The target resolver can replace the source of ordinary-user module/action grants at this central guard, but it must also:
- resolve exactly one active Project assignment by authoritative User_ID;
- load explicit grants for that Assignment_ID and Project_ID;
- default deny missing/unknown/duplicate rows;
- preserve archived Project restrictions;
- enforce record Project ownership and ancestry;
- retain workflow-specific approval/evidence/ownership checks.

Do not simply make `assertPermission_` return true for all authenticated users. The existing Project assignment check is membership-only and must be upgraded to validate the assignment identity and then evaluate the module/action grant.

### 2.2 Shared helper authorization

Several endpoint families delegate to helpers. The source-level function scan must not be interpreted as a finding that these endpoints lack authorization.

| Endpoint family | Shared helper | Existing check | Target classification |
|---|---|---|---|
| EVM (10 endpoints) | `evmRequireProject_` in EVM.gs | `Financials` action through `assertPermission_`; active Project check | Project-scoped Financials module/action; preserve actor, baseline, evidence, self-approval and period controls |
| WBS Module/Task/Sub-Task and archive operations | `assertPrivilegedWbsRole_` | Project assignment + fixed privileged role + `WBS_Structure` action | Replace fixed role with explicit WBS_Structure action grant; preserve ancestry, ownership, archive/reference guards |
| Activity scheduling | `assertScheduleActivityPermission_` | Project assignment + role-specific owner restriction + `Schedule_Activities` action | Replace role privilege with action grant; retain record-owner rule as a separate business rule if still required |
| Database backup/template/import/Start Fresh | `assertDatabaseTransferAdmin_` | Trusted Administrator check | Global Administrator-only; never a Project permission toggle |
| Calendar assignment | `assignProjectCalendarToProject_` in Database.gs | `WBS_Schedule.edit` + assignment check, rechecked under lock | Project-scoped WBS_Schedule.edit |
| Change Set application | `changeSetRequireProject_` in ChangeSet.gs | `Approvals.approve`, active Project, verified actor | Project-scoped Approvals.approve plus immutable approved-request/baseline/journal invariants |
| Change Set journal reconciliation | Endpoint-level check | `Approvals.approve` plus `ctx.isAdmin === true` | Trusted Administrator-only reconciliation; preserve evidence/fingerprint/journal identity checks |

### 2.3 Special endpoint controls confirmed

- `apiAdminDeleteUser` and `apiAdminResetPassword` call `assertAdministrator_`.
- `apiUpdateUser` calls `assertAdministrator_`.
- `apiCreateProjectCalendarVersion` calls `assertAdministrator_`.
- `apiCreateUser` and `apiToggleUserStatus` use `Users_Admin` permissions; target must make Users_Admin global Administrator-only.
- `apiGetUsersList` requires `Users_Admin.view`; target global Administrator-only.
- Database transfer operations call `assertDatabaseTransferAdmin_`, which checks authenticated `ctx.isAdmin === true`.
- `apiReconcileChangeSetJournal` checks both Approvals.approve and trusted Administrator status.
- Public `apiGetPublishedClientDeckByToken` is not a private allowlisted endpoint and remains separately governed.

## 3. Project-less and portfolio endpoint classification

These routes are particularly important because ordinary users no longer have a global role permission map.

### 3.1 Project creation

`apiCreateProject(payload)` currently calls `assertPermission_('Projects', 'create', null)`. The current guard treats Projects.create as Project-optional, allowing role-based creation without an existing Project assignment. The creator is then automatically assigned to the new Project and both `Assigned_Role` and `Project_Role` are copied from the creator's current role.

**Target decision under P0-D-04:** Project creation is a platform-level operation because no Project assignment exists yet against which a grant could be checked. Make it trusted Administrator-only in the target design. After creation, the Administrator explicitly configures the creator's assignment and module/action permissions. Do not copy a global role into Assigned_Role or Project_Role. This is a target design rule only; no code/data changed.

### 3.2 Project Register and portfolio

- `apiGetProjectRegisterData(filters)` currently uses `assertPageAccess_('Project_Register')` without a Project_ID, then filters records to `ctx.assignedProjectIds` for non-admin users. Archived visibility is controlled by fixed privileged role.
- `apiGetPortfolioData(filters)` currently checks `Portfolio.view` without a Project_ID, reads the role-derived module permission map, and filters Project rows by assigned Project IDs or global viewer status. Module visibility is common across all visible Projects.
- `apiGetPortfolioControlsSummary(filters)` delegates to portfolio data, then aggregates module tables according to the same role-derived permission map.
- `apiGetExecutiveDashboardData`, `apiGetAlertThresholdsData`, `apiGetScheduleRiskData`, `apiGetCrossModuleWorkData`, `apiBuildUnifiedPmoDigest`, `apiGetEscalationsData`, `apiGetSnapshotsAndTemplatesData` and related PMO routes may accept an optional active Project and aggregate accessible Projects when it is absent.

**Target rule:** There is no ordinary-user global Portfolio grant. For each Project in an aggregate, independently evaluate its active assignment and its module/action grants. Aggregate only the records/metrics for which the user has the necessary module permission in that particular Project. Do not use a permission from Project A to read the same module in Project B. Archived Project access is a separate Administrator/explicit policy decision, not a fixed-role fallback.

### 3.3 Bootstrap and session context

- `apiGetSessionContext()` returns the authenticated context.
- `apiGetBootstrapData()` returns a scoped context, Project scope, allowlisted UI settings and a Users list when the current role-derived Users_Admin.view permission is present.
- The current context contains role-derived `permissions` and `pageAccess` fields used by the frontend.

**Target rule:** Return a minimal, sanitized identity/session payload. Do not expose a single global ordinary-user permission map. Return only Project memberships and, after a Project is selected, a Project-specific effective permission summary suitable for rendering the UI. User directory data and permission administration are trusted Administrator-only. Never send credential/session token material to the browser as part of the context object.

## 4. Composite endpoint data-leak prevention

The following endpoints require section-by-section permission filtering, not one broad Projects.view check:
- `apiGetProjectOverviewData`
- `apiGetPortfolioData`
- `apiGetPortfolioControlsSummary`
- `apiGetExecutiveDashboardData`
- `apiGetAlertThresholdsData`
- `apiGetScheduleRiskData`
- `apiGetCrossModuleWorkData`
- `apiGetProjectControlsInputs`
- `apiGetGanttAndBaselines`
- `apiGetProjectWbsAndSchedule`
- `apiGetProcurementFinancialData`
- `apiGetProjectReferenceNames`
- `apiGetGovernanceData`
- `apiGetProjectControlRegistry`
- `apiGetProjectModuleReportData`
- `apiGetProjectEmployeeDirectory`
- `apiGetProgressAndWeeklyReports`
- `apiGetTeamWorkloadData`
- `apiGetEvmProjectData`
- PMO digest, alerts, snapshots and presentation scope/generation endpoints.

For each returned section:
1. Identify the exact source module/table.
2. Resolve the selected Project or the set of visible Projects.
3. Check that user's grant for that module in each Project.
4. Filter rows by the exact Project foreign key (including special keys such as Assigned_Project_ID).
5. Omit or explicitly mark unavailable sections when permission is absent.
6. Do not return sensitive fields merely because a related module is visible.
7. Preserve unique-ID, ancestry, ownership and business validation.

The existing implementation often reads a global role-derived permission map once and uses it across every assigned Project. That behavior is incompatible with independent Project-specific grants and must be replaced.

## 5. Page and navigation target

- Page access must be derived from a canonical page-to-module/action mapping for the currently selected Project.
- A Project workspace page requires a valid Project assignment and the corresponding module view grant.
- Composite pages require their defined section grants; page visibility must not imply access to every section.
- Global pages (Users_Admin, Audit_Logs, security/configuration, backup/import/reset, permission management) remain trusted Administrator-only.
- Navigation visibility is supplementary. Direct RPC, report/export and internal endpoint calls must enforce permissions on the server.
- On Project switch, replace the entire effective permission context; never reuse a previous Project's grant map.
- Public client deck links retain their separate token/field-projection contract.

## 6. High-priority target changes before implementation

1. Replace ordinary-user role-derived authorization in `buildAuthenticatedUserContext_`, `assertPermission_`, `assertPageAccess_` and every direct `ctx.permissions` / `ctx.pageAccess` consumer.
2. Make the only Global Role the trusted Administrator identity/allowlist. Legacy Users.Role_Name and Role_ID must not grant ordinary-user global or Project permissions.
3. Implement the additive `Project_Assignment_Permissions` contract from Document 95.
4. Change `apiCreateProject` to trusted Administrator-only; after creation, configure assignment and grants explicitly.
5. Make Users_Admin, Audit_Logs, security/configuration, backup/import/reset and permission management global Administrator-only.
6. Convert WBS fixed-role checks to explicit module/action grants while preserving owner/ancestry/archive/reference rules.
7. Convert all portfolio/composite readers to per-Project/per-module filtering.
8. Replace role-based page access in both HTML templates with selected-Project permission summaries.
9. Resolve PMS-SEC-003 identity matching and PMS-SEC-007 duplicate permission diagnostics before cutover.
10. Correct role-copy synchronization (PMS-DATA-021); no assignment role field should become a permission fallback.
11. Preserve authentication wrappers, API allowlist, request validation, response contracts, durable idempotency and Change Set transaction controls.

## 7. Remaining endpoint census work

This pass has located all 107 endpoint definitions and traced the major shared authorization helpers. It is not yet an exhaustive per-endpoint contract because:
- Some endpoint functions delegate through dynamic module/action registries or nested helpers.
- Every endpoint's exact table readers/writers and Project filter still needs line-by-line review.
- Trigger, menu, editor, background digest and public link reachability requires a separate pass.
- API request nested field semantics and response contract coverage remain separate work.
- The role-based business restrictions must be separated from permission checks endpoint-by-endpoint.

Continue with exact per-endpoint source locations, dynamic permission resolver aliases, table access and HTML page mapping. No implementation is authorized until that register and TEST safety gates are complete.

## 8. Status

| Item | Status |
|---|---|
| 107 private allowlist names matched to definitions | Verified static |
| Shared authorization helper families | First-pass traced |
| Project creation target = Administrator-only | Technical target adopted under delegated authority |
| Portfolio/composite per-Project permission filtering | Target adopted |
| Bootstrap/session sanitization | Target adopted |
| Exact per-endpoint table/data-flow map | Pending |
| Complete page-to-module/action map | Pending |
| Trigger/menu/editor/public route census | Pending |
| Source code or data changes | None |
| Runtime/TEST verification | Not performed |
