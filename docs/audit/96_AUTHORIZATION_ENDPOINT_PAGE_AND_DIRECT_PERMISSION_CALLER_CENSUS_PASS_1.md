# 96 — Authorization Endpoint, Page and Direct-Permission Caller Census — Pass 1

**Branch:** `audit/repository-review`  
**Related decision:** P0-D-04, Document 95  
**Related findings:** PMS-SEC-003, PMS-SEC-007, PMS-SEC-008, PMS-DATA-021, PMS-AUDIT-002  
**Review type:** Static source scan and caller classification  
**Status:** Pass 1 completed; exhaustive endpoint/data-flow classification remains open.  
**Safety:** No application source, spreadsheet, permission row, Script Property, trigger or deployment was changed or executed.

## 1. Purpose and boundary

The owner-approved target replaces ordinary-user fixed role permissions with explicit Project-assignment/module/action grants. Before implementation, every path that authorizes, filters, returns or mutates protected data must be mapped.

This pass scanned:
- `Security.gs`
- `Code.gs`
- `Governance.gs`
- `EVM.gs`
- `ChangeSet.gs`
- `index.html`
- `Presentation.html`
- `ClientDeck.html`

The scan identifies direct central authorization calls, direct permission-map consumers, page access consumers and custom role gates. It is a first-pass textual/caller map, not a complete call graph. Dynamic dispatch, indirect HTML/template loading, menu/trigger/editor entrypoints, imported integrations and runtime reachability remain to be reconciled.

## 2. Current authorization architecture confirmed

### 2.1 Central policy and context

Static source review confirms:
- `Security.gs` defines 27 `SYSTEM_MODULES` and seven generic actions: view, create, edit, delete, approve, import and export.
- `REQUIRED_SYSTEM_ROLES` currently contains seven role values.
- `getRolePermissionCeiling_` hard-codes the module/action ceiling for each ordinary role.
- `getEffectiveRolePermissions_` combines those ceilings with `Role_Permissions`; missing rows inherit the role ceiling and configured rows can reduce it.
- `getRolePageAccess_` independently constructs a page access map from role names.
- `buildAuthenticatedUserContext_` derives `ctx.permissions` from `Users.Role_Name/Role_ID`, derives `ctx.pageAccess` from the same role, and separately collects Project IDs from Project_Assignments.
- `assertProjectAssignment_` currently checks Project membership, not per-Project module/action grants.
- `assertPageAccess_` checks the role-derived page map, then optionally checks Project membership.
- `assertPermission_` checks the role-derived module/action map and Project membership.
- The trusted Administrator path is separate in authentication and must remain protected by the trusted Administrator allowlist.

These are observed source behaviors; no live permission records or deployed requests were tested.

### 2.2 First-pass source occurrence counts

Counts below are source scan matches/line hits, not unique endpoints or proof of runtime reachability. Repeated checks and helper definitions can appear more than once.

| File | Source size | Authorization observations |
|---|---:|---|
| Security.gs | 2,456 lines | Central role ceilings, role-page map, context builder, assignment/page/permission guards |
| Code.gs | 10,864 lines | Approximately 67 lines containing `assertPermission_`; 7 assignment-guard lines; 34 direct permission-map reference lines; 36 role-gate/helper reference lines |
| Governance.gs | 1,397 lines | Approximately 40 lines containing central permission/assignment guards; direct permission-map read in governance data |
| EVM.gs | 1,130 lines | EVM Project guard delegates to `assertPermission_('Financials', action, pid)` |
| ChangeSet.gs | 1,375 lines | Three central approval-permission call lines and one explicit assignment recheck |
| index.html | 8,772 lines | Five pageAccess-related lines, direct module permission reads, permission-table rendering and Users_Admin visibility check |
| Presentation.html | 7,617 lines | Five pageAccess-related lines, permission-table rendering and Users_Admin visibility check |
| ClientDeck.html | 138 lines | No direct central permission/page map reference found in this pass; public share-token route remains separate |

Do not use these counts as the final endpoint total. Multi-line calls, multiple calls on one line, wrappers, dynamic module/action variables and indirect dispatch require a structured follow-up pass.

## 3. Direct permission-map and page-map consumers

### 3.1 Code.gs direct consumers

The following function families directly inspect `ctx.permissions` or use the role value instead of relying solely on a central guard:

| Function | Observed behavior / migration concern |
|---|---|
| `apiGetBootstrapData` | Returns permission/page maps and uses Users_Admin visibility; current response exposes the role-derived map to both UIs. |
| `apiGetProjectOverviewData` | Uses per-module view checks to decide which data sections are returned. Must evaluate each module against the selected Project. |
| `apiGetPortfolioData` | Project-less portfolio endpoint; filters Project membership and uses module permissions. Requires per-Project filtering and cross-Project aggregation rules. |
| `apiGetProjectRegisterData` | Uses role-derived page access without a selected Project; archived Project access has an additional role gate. |
| `apiGetProjectWbsAndSchedule` | Returns action flags and uses privileged-role checks for WBS management. Must derive each UI capability from explicit action grants. |
| `assertPrivilegedWbsRole_` | Adds a fixed-role restriction before the WBS module permission check. |
| `assertScheduleActivityPermission_` | Adds fixed-role restrictions and Team Member ownership logic before central permission check. Ownership is a separate business rule; role dependency requires explicit policy replacement. |
| `apiGetGanttAndBaselines` | Reads WBS_Schedule and Projects permission maps and returns edit/approve/manage flags. Composite data needs independent section authorization. |
| `apiGetProjectControlRegistry` | Uses module and WBS_Schedule view permissions to return registry rows and capability flags. |
| `apiSaveProgressLog` | Uses Project role to decide whether progress may be applied to schedule; this is a workflow/business rule, not merely a navigation permission. |
| `apiGetProjectReferenceNames` | Filters returned reference data by module view grants. |
| `apiGetTeamWorkloadData` | Reads Team_Workload permission map directly for returned capabilities/data. |
| `apiGetProcurementFinancialData` | Checks both Procurement_Logistics and Financial_Monitoring, then reads both permission maps. |
| `apiGetExecutiveDashboardData` | Builds dashboard sections from multiple module view grants. Each section must remain independently authorized. |
| `apiGetAlertThresholdsData` | Uses privileged management role and multiple module view grants. Scope and authority must be split. |
| `apiGetScheduleRiskData` | Uses privileged management role and per-module view checks. |
| `apiGetCrossModuleWorkData` | Uses privileged management role and per-module view checks. Cross-module scope must be explicit. |
| `apiGetProjectControlsInputs` | Uses several module permission reads to return schedule, finance, quality, risks, issues and milestone sections. |
| `apiGetPortfolioControlsSummary` | Project-less portfolio summary uses per-module permission checks; must avoid aggregation of unauthorized Projects/modules. |

Additional role-gate call sites include PMO digest build/dispatch/status, escalation, snapshot/template, system readiness, presentation scope/generation and other management functions. These require classification into Project-scoped Administrator-configurable actions, global Administrator-only operations, portfolio operations or public/share-token flows. Do not automatically translate every privileged-role check into a generic `approve` or `edit` permission.

### 3.2 Governance.gs

- `apiGetGovernanceData` directly checks module view permissions when composing governance data.
- Meeting, Change Management, Approvals, Action Register, Document Control and Quality workflows use central permission checks and often repeat `assertProjectAssignment_` before and after acquiring a ScriptLock.
- These repeated checks should be reviewed for consistent context re-resolution and locking behavior, not blindly removed.
- Approval actions retain workflow-stage, actor, self-approval and status-transition rules in addition to generic module permission.

### 3.3 EVM.gs and ChangeSet.gs

- EVM centralizes Project authorization through `evmRequireProject_`, which delegates to `assertPermission_('Financials', action, pid)`. Preserve its additional Project-active, actor, baseline, evidence, source-ledger, approval and reconciliation controls.
- Change Set application/review uses `Approvals/approve` and Project assignment checks. Preserve its fingerprint, idempotency, lock, transaction journal, rollback and reconciliation protections.
- The caller census must map each EVM and Change Set endpoint to the exact module/action and identify any Project-less or cross-module reads.

## 4. Custom role-based gates requiring explicit replacement

The following fixed-role helper patterns were identified:
- `isPrivilegedProjectRole_`
- `assertPrivilegedManagementRole_`
- `assertPrivilegedWbsRole_`
- `assertScheduleActivityPermission_`

Observed dependent behaviors include:
- Project archive visibility and archived Project Register access.
- WBS Module/Task/Sub-Task creation, editing, archive and delete.
- WBS depth configuration and schedule-control capabilities.
- Team Member-specific Activity editing based on assignment/creator email.
- Progress-log ability to apply approved progress to the schedule.
- PMO management, digest, escalation, snapshot, system readiness and presentation operations.

Target treatment:
1. Replace role-based authorization with explicit Administrator-managed Project action grants where the operation is genuinely Project-scoped.
2. Keep global platform/security administration Administrator-only.
3. Keep ownership, assignment-to-record, separation-of-duties, self-approval, quality verification, evidence and workflow-state controls as independent business rules.
4. Do not use Project_Role as a permission fallback.
5. For behaviors currently tied to “Team Member” or “Manager” role, decide from source/business semantics whether the rule should become an explicit permission, a record-ownership constraint, or a workflow policy. Do not silently discard the behavior.

## 5. Frontend consumers

Both `index.html` and `Presentation.html` contain parallel role-derived UI authorization behavior:
- Navigation and view switching read `APP_STATE.ctx.pageAccess`.
- Project workspace/tab selection reads the page map.
- Finance navigation visibility reads the page map.
- The governance module renderer reads `APP_STATE.ctx.permissions`.
- The initialization path renders a permission table from the context permission map.
- Users_Admin visibility is separately read from the permission map.

The target UI must receive a Project-specific effective permission summary for the selected Project, not a single global ordinary-user permission map. On Project switch, the UI must replace the permission context. On missing/ambiguous context, hide protected UI and rely on the backend to deny. Both templates must be migrated and tested together unless the template inventory proves one is not active. ClientDeck remains governed by its separate public token model.

## 6. Preliminary scope classification

| Scope | Examples found | Target treatment |
|---|---|---|
| Project-scoped | WBS, schedule, progress, Quality, document control, governance, workload, procurement, finance, EVM, approvals | Assignment-specific module/action grants |
| Global Administrator-only | Users_Admin, global Audit_Logs, trusted-admin allowlist, Script Properties, security/bootstrap/migration administration | Trusted Administrator only |
| Portfolio / cross-Project | Portfolio data, Project Register, executive dashboard, portfolio controls, PMO snapshots/digests | Filter every Project and each module; define aggregate rules; no implied global access |
| Composite multi-module | Project Overview, Gantt/baselines, Project Controls, procurement/financial summary, executive dashboard, cross-module work | Independently authorize every returned section and every source read |
| Public/share-token | Client presentation deck and published presentation routes | Preserve separate token scope, expiry/revocation and field projection; do not use Project permission as a token substitute |
| Project-less / unresolved | Some Project create/view, management, readiness, digest, trigger and system endpoints | Classify endpoint-by-endpoint; ordinary-user access denied until scope is explicit |

This table is provisional. It does not establish that every listed route is reachable or that every endpoint is correctly scoped today.

## 7. Required next census pass

The next pass must produce an endpoint-level register with, for every callable server function:
- Function name and refreshed source line range.
- API allowlist/schema exposure and caller(s).
- Project_ID source (argument, payload, record lookup or absent).
- Required module/action or global Administrator rule.
- Assignment and record-ownership checks.
- Data tables read/written and Project filter.
- Composite response sections and per-section permission.
- Page/tab/navigation mapping.
- Export/report/background trigger/menu/editor/public route reachability.
- Additional workflow rules (approval, self-approval, evidence, ownership, archive, ancestry).
- Legacy compatibility behavior and required tests.

Priority sequence:
1. Finish all Code.gs endpoints and dynamic module/action registry callers.
2. Complete Governance.gs, EVM.gs, ChangeSet.gs and other server files, including triggers/editor functions.
3. Map `PMS_API_ALLOWLIST_`, API request/response schemas and direct RPC exposure.
4. Map both HTML templates' page/tab/module/action consumers.
5. Classify all Project-less, portfolio, composite and public routes.
6. Reconcile each module/action to the canonical dictionary and new Project_Assignment_Permissions table.
7. Update the findings/roadmap before implementation planning.

## 8. Open prerequisites and safety

- PMS-SEC-003 User_ID/email resolution is not implemented consistently.
- PMS-SEC-007 duplicate legacy Role_Name/Module_Name rows are not diagnosed/fail-closed consistently.
- PMS-DATA-021 global role synchronization into Project_Role/Assigned_Role remains in source.
- PMS-AUDIT-002 actor User_ID and exact Assignment_ID attribution remains incomplete.
- Current TEST Script ID, TEST spreadsheet ID, environment guards and backup/restore are NOT VERIFIED.
- Live assignment, permission, user and audit rows have not been inspected.
- No source code, schema, permission row, spreadsheet, Script Property, trigger or deployment has been changed.

The target architecture is approved; implementation remains gated by the complete caller census, canonical field contract, isolated TEST verification and separate implementation approval.
