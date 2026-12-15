# User Identity, Authentication and Permission Matrix Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Current-source semantics for Users, Auth_Credentials, Auth_Sessions, Role_Permissions and Project_Assignments; account lifecycle, authorization identity and matrix uniqueness.  
**Evidence boundary:** Repository source and manifest only. No live account, credential, session or assignment rows were read.

## 1. Account identity and login

- `Users.User_ID` is the stable account key. `Email` is a normalized Google sign-in identity when present; password-only non-Administrator accounts may have no Email. A nonblank email is unique. `Full_Name` is required; Position and Department labels are optional. Department_Or_Team mirrors Department for compatibility. Role_Name and Role_ID mirror the same supported role value; Role_ID is not a Roles-table FK.
- Supported roles are Administrator, Project Director, Project Manager, Assistant Project Manager, Management, Project Team Member and Client. Administrator authority additionally requires the email to be present in the trusted Administrator allowlist; a Users.Role_Name value alone never confers global authority.
- `Is_Active` gates Google and password session resolution. Deactivation also revokes active Project_Assignments and Auth_Sessions. Reactivation does not restore prior Project assignments; explicit reassignment is required.

## 2. Password credentials and sessions

- Auth_Credentials is optional for Google-only accounts and permits at most one credential per User_ID. Username is lowercase, unique, 3–64 characters and restricted to letters, digits, dot, underscore and hyphen. Initial password length is at least 12 characters. Password_Salt and Password_Hash are generated and must never be exposed. Failed_Attempts increments under ScriptLock; five failures lock the credential for 15 minutes; successful login and administrator reset clear the lock state.
- Password login requires exactly one active username match, exactly one matching active User, and rejects Administrator accounts. Successful sessions store a random bearer token's SHA-256 digest, not the raw token.
- Auth_Sessions.User_ID is the account FK. Username is a password-login snapshot; Identity_Email is a verified Google OAuth snapshot and must still match Users.Email when the session is resolved. Auth_Method is PASSWORD or GOOGLE_OAUTH. Sessions expire after eight hours and Revoked_At is populated by logout, account changes, deactivation and password reset.
- Destructive account operations validate per-user Session_ID uniqueness; token lookup also rejects duplicate Token_Hash matches. The current source does not establish a full global Auth_Sessions FK/unique-key preflight outside these paths; import preflight must cover it before migration.

## 3. Project assignment identity and lifecycle

- Project_Assignments.Project_ID is required and validated against Projects. New rows carry User_ID plus User_Email where the account has an email. Legacy rows may have blank User_ID and resolve by uniquely matching User_Email.
- When User_ID exists, User_Email must match that same Users row. The current authorization/synchronization logic OR-matches User_ID and User_Email; a mismatched pair can grant scope to two accounts or cause either account's sync/deactivation to mutate the row. This is the already-open **PMS-SEC-005**, not a new finding.
- One active assignment per User/Project is enforced during synchronization. Assignment_Status and Is_Active are dual lifecycle controls; blank legacy Is_Active is treated as active unless a terminal status is present. Deactivation preserves assignment history by changing active rows to Inactive and does not reactivate them automatically.
- Project_Role and Assigned_Role are synchronized role snapshots, not separate role FKs. Assigned_By is an actor/migration snapshot; Assigned_At and Assignment_Date capture creation; Last_Updated records later lifecycle changes.

## 4. Permission matrix duplicate identity — PMS-SEC-009

The effective-permission resolver builds a map keyed by normalized Role_Name + Module_Name. If duplicate rows exist for the same pair, later rows overwrite earlier rows in iteration order; no general duplicate-identity rejection occurs before the map is used. The additive seed similarly builds an object map from existing rows and silently retains one row for a duplicate key. Only the special Management policy update explicitly rejects duplicate Role_Name/Module_Name identities.

Impact: duplicate permission rows can produce row-order-dependent effective grants or restrictions and can be silently carried forward by initialization. This undermines the intended single configurable permission record per role/resource pair and makes the effective policy difficult to audit.

Required design: enforce unique normalized (Role_Name, Module_Name) as a composite key; validate both values against the supported role/resource vocabularies; fail closed on duplicate or unknown pairs before effective-permission calculation, seeding or administration; preserve conflicting legacy rows for explicit reconciliation rather than deleting or choosing one automatically.

## 5. Account deletion and history

Permanent user deletion is blocked when Project_Assignments history exists, or when Sub-Task, Unified Action or Quality Action ownership references the User_ID/email, or a pending Change Approval is assigned to the email. It snapshots and removes credentials, sessions and assignments transactionally, and preserves the audit log. Other event-time email/display fields remain snapshots rather than FKs and are not rewritten. Account deactivation is the preferred path when assignment history exists.

## 6. Control status

The field dictionary now records all fields in the five identity/access tables. Existing PMS-SEC-005 and PMS-GOV-004/PMS-SCH-027 remain open and distinct. New PMS-SEC-009 / DEP-073 / XWP-024 / TST-SEC-004 records the duplicate permission identity defect. No application source, runtime manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.

## 7. Reconciliation against DEC-008 and DEC-009 — current-source revalidation

### 7.1 DEC-009: configurable permissions versus current role ceilings

DEC-009 is binding: Administrator-configurable module/action permissions are the policy control, not immutable role ceilings. Current Security.gs does not fully implement that decision for non-Administrator roles. getEffectiveRolePermissions_ combines each configured Can_* flag with getRolePermissionCeiling_ using logical AND; a configured TRUE cannot grant an action that the hard-coded ceiling sets FALSE. Missing rows also inherit the ceiling. seedDefaultPermissions_ seeds those same ceiling values and preserves explicit settings, but the resolver continues to cap them. This revalidates the carried-forward PMS-SEC-001 and PMS-SEC-003; no duplicate finding is added.

Required interpretation: Role_Permissions must be able to grant or revoke supported module/action permissions for non-Administrator roles, subject only to independent system safeguards that are explicitly retained and documented. Project assignment scope, record ownership, approval segregation, archived-Project write protection, trusted Administrator identity and other non-configurable security invariants remain independent gates; they are not a reason to retain a blanket role/action ceiling. Build a complete action inventory to distinguish genuine invariants from old role policy restrictions before implementation.

### 7.2 Page visibility versus configurable View permission

getRolePageAccess_ remains a separate hard-coded role-to-page map and is attached to the authenticated context as pageAccess. The effective module View grant is calculated separately. assertPermission_ checks the module/action permission for backend data access, but the page-access map is not derived from the configured View grant. Therefore a View grant/revocation can fail to control page visibility consistently, even where backend access is denied. This revalidates PMS-SEC-004. The target design is one authoritative configured View policy feeding page visibility and backend authorization, with project assignment checks still enforced independently.

### 7.3 DEC-008: trusted global Administrator boundary

buildAuthenticatedUserContext_ sets isAdmin and isGlobalViewer from the trusted-Administrator identity result; a Users.Role_Name value alone does not establish global authority. assertPermission_ permits the trusted Administrator shortcut only after authentication and retains archived-Project safeguards. This is consistent with DEC-008 as a system-level invariant and should remain separate from ordinary configurable permissions. A non-Administrator role, including Project Director/Manager/APM, must not receive global authority merely from a role label or broad module grants.

### 7.4 PMS-SEC-009 duplicate permission identity

getEffectiveRolePermissions_ stores configured rows in an object keyed by module name after filtering on normalized role, so later duplicate rows overwrite earlier rows. seedDefaultPermissions_ similarly maps normalized Role_Name + Module_Name without duplicate rejection and may continue with the last encountered row. initializeDefaultRolePermissions performs a post-seed duplicate-pair check and throws if duplicates exist, but that owner-run bootstrap is not invoked by ordinary authentication/resolution and does not make the resolver fail closed. PMS-SEC-009 therefore remains independently verified and open. Enforce duplicate/unknown-pair validation before any effective permission calculation, seeding or administrative update; preserve conflicting legacy rows for explicit reconciliation.

### 7.5 PMS-SEC-010 global PMO snapshot read scope

apiGetSnapshotsAndTemplatesData filters Project-labelled snapshots against visible Project IDs but returns rows whose Project_ID is blank or PORTFOLIO unconditionally. The endpoint requires a privileged management role and Projects.view, but those checks do not make the caller a trusted global viewer. Since DEC-008 reserves global authority to a trusted Administrator, this revalidates PMS-SEC-010: only ctx.isGlobalViewer may read PORTFOLIO/blank-scope snapshots. Project-labelled snapshots remain visible only when their Project_ID is in the caller's authorized assignment set. Legacy unscoped rows remain restricted pending controlled review; do not relabel or delete them.

### 7.6 Required reconciliation sequence

1. Preserve trusted Administrator global authority as a separate authentication invariant (DEC-008).
2. Replace blanket non-Administrator role ceilings with the Administrator-configured module/action matrix (DEC-009), while retaining individually documented assignment, ownership, approval-segregation, archive and other genuine safeguards.
3. Make page visibility consume the same configured View decision as backend module access (PMS-SEC-004).
4. Fail closed on duplicate/unknown permission identities before resolution or seeding (PMS-SEC-009).
5. Restrict PORTFOLIO/blank PMO snapshot reads to ctx.isGlobalViewer (PMS-SEC-010); Project snapshots remain assignment-scoped.
6. TEST each action grant/revocation across UI, page navigation, direct API, project assignment, trusted/non-trusted Administrator identity and historical snapshot visibility. No implementation or TEST data mutation is authorized in this audit pass.

## 8. UI page and action-gate reconciliation — 2026-12-14

Static source review revalidated DEC-008/009 against `Security.gs`, `Code.gs`, `index.html` and `Presentation.html`.

### Effective action flags remain role-capped

- `getEffectiveRolePermissions_()` combines each stored `Can_*` value with `getRolePermissionCeiling_()` using `Boolean(ceiling[action] && configuredValue)`. A configured TRUE cannot grant an action above the hard-coded role ceiling.
- Missing permission rows inherit the ceiling because the configured value defaults to TRUE before the AND. `seedDefaultPermissions_()` also fills missing/blank fields from the same ceiling policy.
- This revalidates PMS-SEC-001 / PMS-SEC-003. DEC-009 remains binding; ordinary business action grants/revocations must be governed by the Administrator-configured matrix, subject to individually documented independent safeguards.

### Page visibility is a separate hard-coded policy

- `getRolePageAccess_()` returns a role-based page map independently of configured `Can_View` flags. Both HTML templates use `pageAccess` in `applyRoleNavigation_()`, `switchView()` and `selectProjectTab()`.
- Examples of fixed page restrictions include Project Register (privileged roles), Procurement/Financial Monitoring (privileged roles or Management), and Excel Import/Export (privileged roles). A configured View grant cannot make a page visible when the role map denies it; a visible page can still have its backend data request denied by `assertPermission_()` when its module View flag is false.
- `assertPageAccess_()` is defined in Security.gs, but no invocation was found in the reviewed source. Backend data/mutation endpoints instead rely on `assertPermission_()`, which checks the effective module/action flag and independently enforces Project assignment. Page visibility is therefore a UI gate, not a substitute for backend authorization.
- This revalidates PMS-SEC-004. Align page visibility with the same configured View decision used by backend module access, retaining separate trusted-Administrator, assignment and other documented safeguards.

### PMO role gates require explicit classification

- `assertPrivilegedManagementRole_()` hard-codes Administrator, Project Director, Project Manager and Assistant Project Manager before the endpoint's Projects View/Edit check. It is used by PMO alert, schedule-risk, digest, escalation, snapshot, cross-module-work, system-readiness and Client Presentation scope/generation paths.
- The matching client helper `canManageProject_()` repeats the role allowlist to show/hide PMO header tools, archived-Project filters and cutover controls. The UI helper is not backend authorization; the server-side role guard is the effective restriction.
- These PMO role checks are not the trusted global Administrator boundary in DEC-008. Each endpoint must be classified as either a genuine independent system safeguard or an ordinary project-scoped action that must use the configured module/action matrix. The source and current decision log do not establish a blanket binding exemption for all PMO functions.
- Preserve trusted Administrator-only global access, Users/Permissions administration, Audit Logs, database backup/template/import and other explicitly protected system operations. Do not remove a genuine safeguard merely to satisfy configurability.

### Administrator permission matrix UI

Both HTML templates render Role Permissions Matrix as a read-only table. The reviewed view has no row edit controls, permission checkboxes or save action. This confirms PMS-SEC-002: the Administrator cannot maintain the binding matrix through the current page.

### 8.1 Endpoint-by-endpoint PMO gate classification

The current `SYSTEM_MODULES` inventory contains no dedicated `Escalations`, `PMO_Snapshots`, `PMO_Digest`, `Cross_Module_Work`, `System_Readiness` or `Client_Presentations` resource key. Several endpoints therefore use broad `Projects.view` / `Projects.edit` checks plus the fixed privileged-role allowlist instead of a resource-specific configured action.

| Endpoint | Current module/action gate after role allowlist | Audit classification |
|---|---|---|
| `apiGetPortfolioData` (includeArchived=true) | `Portfolio.view` plus `isPrivilegedProjectRole_()` | Archived-Project visibility is role-gated in backend and UI; classify as a separately configurable view action or a documented safeguard, while preserving assignment scope. |
| `apiGetAlertThresholdsData` | `Projects.view`; also checks source-module View flags for source data | Read path; preserve per-source View checks, classify the extra privileged-role gate. |
| `apiGetScheduleRiskData` | `Projects.view`; also checks source-module View flags | Read path; same classification as alert data. |
| `apiBuildUnifiedPmoDigest` | `Projects.view`; composes other reporting endpoints | Read/compose path; ensure each included source remains permission-scoped. |
| `apiDispatchPmoDigestEmail` | `Projects.view` | Side-effecting dispatch has no separate Export/dispatch action check; map to a supported configurable action or document an independent safeguard. |
| `apiGetDigestTriggerStatus` | `Projects.view`; non-Administrators receive redacted recipient configuration | Read path; retain redaction. `apiSaveDigestTriggerConfig` separately requires trusted Administrator. |
| `apiGetEscalationsData` | `Projects.view` | No dedicated Escalations resource/action exists in `SYSTEM_MODULES`; define explicit resource/action ownership or a documented Projects-level policy. |
| `apiUpsertEscalationItem` | `Projects.edit` | Create/update is covered by broad Projects.edit; no dedicated Escalations Create/Edit action exists. |
| `apiGetSnapshotsAndTemplatesData` | `Projects.view` | No dedicated PMO snapshot View key; additionally preserve PMS-SEC-010 global-snapshot scope restriction. |
| `apiCapturePmoSnapshot` | `Projects.edit` | Snapshot creation is covered by broad Projects.edit; global capture remains trusted-Administrator-only through project-optional semantics. |
| `apiGetCrossModuleWorkData` | `Projects.view`; also checks source-module View flags | Read path; preserve per-source View checks and classify the extra role gate. |
| `apiGetSystemReadinessStatus` | `Projects.view` | System-readiness diagnostics have no dedicated resource key; determine whether this is a system safeguard or configurable read action. |
| `apiGetPresentationScopeOptions` | `Projects.view` | No dedicated Client Presentation View/Manage key; also returns bearer-token material under existing DEP-084 review. |
| `apiGenerateClientPresentation` | `Projects.edit` | Deck generation/publication is covered by broad Projects.edit; no dedicated presentation action exists. Preserve DEC-007 zero-cost gates and bearer-token protections. |

The PMO guard list is therefore not one uniform action. WBS and execution-node archive/restore operations also use a fixed role gate: `assertPrivilegedWbsRole_()` requires Administrator/Project Director/Project Manager/APM and then checks `WBS_Structure.edit`; `apiSetWbsRecordArchived()` and `apiArchiveExecutionRecord()` use that same edit action for both archive and restore. The active-Project, Project assignment, ancestry, child-reference and audit safeguards remain separate. Archive/restore is not represented in `PERMISSION_ACTIONS_` and must be classified as a configurable lifecycle sub-action or a documented safeguard. Read, mutation, email dispatch, scheduling administration, snapshot capture and public-deck generation require separate classifications. The Project Register also renders Edit and Archive/Restore controls without consulting the effective Projects action flags; backend calls are still checked by Projects.edit. The action vocabulary currently contains only view/create/edit/delete/approve/import/export, and apiArchiveProject maps both archive and restore to Projects.edit. Future UI and backend contracts must agree on whether lifecycle actions are separate grants or documented Projects.edit sub-actions. A further role-based archive-view gate exists in apiGetPortfolioData(): includeArchived is accepted only for isPrivilegedProjectRole_ roles after Portfolio.view, while both UI templates expose the include-archived control only through canManageProject_(). Project assignment still scopes the visible Project set. Decide whether archived-Project visibility is a separately configurable view action or a documented safeguard; do not let it become an undocumented role ceiling. The permission design must decide whether these are explicit resource keys or documented sub-actions under Projects; do not silently assume Projects.edit is the correct grant for every operation.

### Disposition

Revalidated and expanded PMS-SEC-001/002/003/004. Added DEP-100 and XWP-051 to track the cross-component page/action gate contract; expanded TST-SEC-001. No new audit finding was created and no binding decision changed. TST-SEC-001 remains NOT_STARTED. No permission rows, accounts, assignments, endpoints, TEST data or production resources were accessed or changed.

## 9. Archived Project ordinary update versus restore authorization — 2026-12-14

Current source confirms a separate archived-state write bypass:

- `assertPermission_()` blocks non-view actions for archived Projects when the permission module is not `Projects`, but exempts the entire `Projects` module so the dedicated restore operation can proceed.
- `apiUpdateProject()` also uses `Projects.edit` and does not independently reject archived Projects. Its allowed field list includes ordinary metadata and `Project_Status` (validated to exclude `Archived`), so archived Project metadata can still be edited.
- `apiArchiveProject()` uses the same `Projects.edit` permission for both archive and restore. The normal update endpoint does not write `Is_Archived`, but the broad central exception permits non-lifecycle updates.
- This is recorded separately as PMS-SEC-014 / DEP-101 / XWP-052 / TST-SEC-009. The required behavior is archived read-only for ordinary updates, with a narrow authorized restore path. Archive/restore action semantics remain part of DEC-009 permission design; do not silently change existing grants or historical data.
- No endpoint was invoked and no Project row was read or changed. The acceptance test remains NOT_STARTED.


## 8. Pending Change Approval assignee and User email-change reconciliation — 2026-12-14

- `Code.gs apiUpdateUser()` allows a trusted Administrator to change a User's email and updates the corresponding `Project_Assignments.User_Email` values through `syncUserProjectAssignments_()`. The update path does not rebind or block pending `Change_Approvals.Assigned_To` values for that User.
- `Change_Approvals` stores the current assignee as email only; it has no stable `Assigned_To_User_ID`. `Governance.gs apiRecordChangeApproval()` resolves the assigned email to exactly one active same-Project User with the required role and requires `Assigned_To === ctx.email` for Approved/Rejected decisions. After a User email change, the pending approval remains assigned to the old email and cannot be decided by the same user under the new email until an Administrator manually reassigns/delegates the stage.
- Completed `Assigned_To`, `Decision_By` and `Delegated_From` values are historical attribution and must remain immutable. The pending assignment is a live reference and needs separate handling.
- Added **PMS-GOV-011 / DEP-113**. Target behavior: atomically rebind pending approvals to the stable User_ID/new email through an auditable reassignment, or block email change until explicit Administrator reassignment. Add stable `Assigned_To_User_ID` to the target schema; keep email as a mutable snapshot.
- No live User/Project_Assignment/Change_Approval row was accessed or changed. No account update, delegation, email, TEST or Production action was performed.

## 9. Task assignee, email-change and deletion-guard consumer reconciliation — 2026-12-14

- apiSaveTask accepts Assigned_To_User_ID and Assigned_To_Email but does not resolve the User, verify active status, verify same-Project assignment or require ID/email consistency (PMS-GOV-004). The active index.html editor reads and submits only Assigned_To_Email; the API constructs an own Assigned_To_User_ID property even when the UI omitted it, so normalizeExecutionChildPayload_ retains it as undefined and the record writer stores blank. preserveExecutionFields_ therefore does not preserve the previous stable ID on an ordinary edit (PMS-SCH-027).
- apiGetProjectWbsAndSchedule returns raw Task rows; the UI displays only the email label. The schedule CSV exports both fields. Team Workload is a separate identity domain and does not prove Task assignee identity; Employee_ID must not be assumed equal to Users.User_ID (PMS-WKR-002).
- assertUserDeletionHasNoGovernedReferences_ checks Task.User_ID and matches Assigned_To_Email only to the User's current email. apiUpdateUser synchronizes Project_Assignments.User_Email but does not update Task.Assigned_To_Email. If the stable Task User_ID was cleared by a UI edit, a later email change can leave the old email unmatched by the deletion guard. This is an interaction of existing PMS-GOV-004, PMS-SCH-027 and PMS-GOV-011; no duplicate finding was added.
- Target contract: internal assignees use stable User_ID plus matching email snapshot and same-Project active assignment; external contacts use an explicit external identity type. Omitted User_ID on edit preserves existing identity; explicit unassignment clears the pair together. Email change cannot orphan active assignment or bypass deletion protection.
- User deletion guard also protects Unified Action and Quality Action Owner_User_ID references, Project_Assignments history and pending Change Approval email assignments. Deactivation revokes sessions/active assignments but preserves governed records and historical attribution.
- No live User/Task/Project_Assignment/Approval row was accessed or changed. No account update/deletion or test was executed.

## Meeting chair identity classification correction — 2026-12-14

Meeting Chair_Email is checked against exactly one active same-Project User at record creation, but no User_ID is stored and meeting transition paths do not re-resolve or update it. It is therefore an immutable event-time chair identity snapshot, not a live User FK. Meeting user deletion is protected independently by Project_Assignments history, because every valid chair had an active same-Project assignment at creation. Attendees_JSON remains a bounded free-text list and may include external participants.


## 17. Target permission grant integration with Project_Assignments — 2026-12-15

The target authorization grant parent is the exact source Project_Assignments.Assignment_ID (ASG identifier), not a role name. User_ID is the canonical principal; Project_ID is the scope; Project_Role and Assigned_Role are descriptive snapshots.

Current-source lifecycle findings relevant to grant effectiveness:
- syncUserProjectAssignments_ updates Project_Role/Assigned_Role on existing active assignments when a user's role changes; target grants must remain unchanged.
- Removing a Project marks its assignment Inactive and Is_Active=FALSE. Re-adding that Project creates a new Assignment_ID; prior grants must not transfer.
- User deactivation deactivates active assignments and revokes sessions. User reactivation does not restore old assignments; explicit reassignment is required.
- isProjectAssignmentActive_ currently treats blank status and missing/blank Is_Active as active. Target grant resolution must require explicit Active and true values; malformed/unknown/blank lifecycle data denies pending controlled review.
- Security identity and assignment resolution currently OR-match User_ID and User_Email. Reuse PMS-SEC-005: stable User_ID must govern target authorization; mismatched nonblank identity pairs deny. Legacy email-only rows may be resolved only when unique and explicitly reviewed.

This section defines target authorization behavior only. It does not normalize historical assignment rows or change the current schema/runtime.
