# 95 — Owner-Approved Administrator-Managed Project Permission Matrix

**Branch:** `audit/repository-review`  
**Decision:** P0-D-04 — APPROVED by the owner on 11 December 2026  
**Related finding:** PMS-SEC-008; PMS-SEC-003; PMS-SEC-007; PMS-DATA-021; PMS-AUDIT-002  
**Status:** Target architecture approved; source implementation, data migration and deployment are NOT authorized.  
**Safety:** Static source review and documentation only. No live records, permissions, Script Properties, deployment or production configuration were changed.

## 1. Owner decision

The owner approved the recommendation that ordinary users should not receive application access through fixed role-permission packages. Instead:

1. **Administrator is the only Global Role.** Only a trusted Administrator has platform-wide authority.
2. Every ordinary user's access is explicitly configured by an Administrator for each Project assignment.
3. The Administrator can independently toggle which application modules the user may access and which supported actions they may perform within that Project.
4. A user's permissions may differ between Projects.
5. `Project_Role` remains a descriptive operational function (for example, Site Engineer or Project Manager). It never grants application access.
6. Existing fixed roles and `Role_Permissions` must not remain the effective authorization source for ordinary users after the controlled transition.
7. No default grant is inferred from a user's title, `Project_Role`, legacy `Assigned_Role`, email, global profile metadata or client-supplied data.

This decision supersedes the role-intersection recommendation in Document 94. Document 94 remains a historical record of the earlier proposal; this document is authoritative for the revised target design.

## 2. Target authorization model

### 2.1 Global authority

- A trusted, authenticated Administrator retains global application authority.
- The existing trusted Administrator allowlist remains a separate security control; the text value `Administrator` in a Project assignment must never confer global authority.
- Ordinary users are authenticated identities without a global application permission grant. Their access is evaluated only in a valid Project context.
- Existing non-Administrator `Users.Role_Name` / `Role_ID` values are legacy role metadata during transition. They must not grant global or Project access in the target model. Their exact storage/retirement treatment requires a read-only inventory and compatibility plan.
- No ordinary user may access global administration, global audit or platform configuration merely because of a legacy role value.

### 2.2 Project-scoped permission grants

For an ordinary user and a requested Project:

`allow(user, Project, Module, Action)` requires all of:
- The authenticated principal resolves to exactly one valid user record.
- Exactly one active Project_Assignments row resolves to that immutable User_ID and Project_ID.
- The assignment is active and its Project exists and is eligible for the requested operation.
- Exactly one valid permission row exists for that Assignment_ID and Module_Name.
- The requested action is explicitly TRUE in that row.
- Any additional business/workflow controls (approval separation, ownership, ancestry, archive state, evidence, etc.) also pass.

**Default is deny.** Missing, blank, unknown, duplicate, inactive, conflicting or malformed permission/assignment data must not grant access.

A Project assignment proves membership only; it does not automatically grant module access. Each Project/module/action grant is independent.

### 2.3 Supported action vocabulary

Retain the existing central action vocabulary as the initial baseline:
- `view`
- `create`
- `edit`
- `delete`
- `approve`
- `import`
- `export`

Do not add broad actions such as `manage` unless a caller inventory proves a real operation cannot be expressed safely through the existing actions. Approval, verification, publish, restore, archive, administer and other sensitive workflows may require additional domain rules even when a generic action is granted. A permission toggle is necessary but never overrides separation-of-duties or business validation.

## 3. Permission storage design

### 3.1 Recommended additive table

Introduce a new child table in the canonical schema design, provisionally named **Project_Assignment_Permissions**. It stores one row per Project_Assignment and module.

Proposed fields (draft; final field semantics and names must be reconciled with the canonical dictionary before implementation):

| Field | Purpose |
|---|---|
| Assignment_Permission_ID | Stable unique row ID |
| Assignment_ID | Foreign key to one Project_Assignments row |
| Project_ID | Denormalized scope key; must equal the linked assignment's Project_ID |
| Module_Name | Stable canonical module key |
| Can_View | Explicit view grant |
| Can_Create | Explicit create grant |
| Can_Edit | Explicit edit grant |
| Can_Delete | Explicit delete grant |
| Can_Approve | Explicit approve grant |
| Can_Import | Explicit import grant |
| Can_Export | Explicit export grant |
| Created_At | Creation timestamp |
| Updated_At | Last update timestamp |
| Updated_By_User_ID | Stable Administrator actor ID |
| Reason_For_Change | Required administrative reason / change context |

Enforce:
- Unique nonblank `Assignment_Permission_ID`.
- Exactly one row per `Assignment_ID + Module_Name`.
- Valid module key from the canonical module catalogue.
- Valid existing active/inactive assignment reference; historical rows remain attributable.
- `Project_ID` must exactly match the linked assignment's Project_ID.
- All action values must be explicit Boolean values at API boundaries.
- No row or blank/unknown action value means deny, not inherit.
- No browser-supplied User_ID, Project_ID, Assignment_ID or permission flags are trusted without server-side resolution and authorization.
- Writes use a ScriptLock, validate all rows before mutation, record before/after values and have a recoverable rollback strategy.

The new table is additive and is not yet part of the runtime manifest. Do not create it in any spreadsheet until the full dictionary, TEST isolation and migration gates are satisfied.

### 3.2 Why one row per assignment/module

This structure gives the Administrator a clear matrix: select a user and Project, then toggle each action for each module. It avoids opaque JSON permission blobs, supports table-level validation, can be audited field by field and allows a Project's permission set to be compared or exported deterministically.

### 3.3 Existing Role_Permissions and Assigned_Role

- `Role_Permissions` is not the target runtime authorization source for ordinary users.
- Existing role rows must be preserved during discovery and transition; do not delete or rewrite them during the audit.
- They may later be retained as optional Administrator-selected templates/presets only if the user experience explicitly shows that a preset is merely a starting point and the Administrator reviews/saves the resulting individual grants. A preset must never silently become continuing authorization authority. This optional feature is not required for the first implementation.
- `Project_Assignments.Assigned_Role` is no longer the target permission source. Treat it as a legacy access-role field during transition; do not silently repurpose it or delete it. Inventory readers/writers and define a compatibility/deprecation plan.
- `Project_Assignments.Project_Role` remains descriptive and independent. Changes to it must never change permissions.
- Updating a user's profile or legacy global role must never silently rewrite Project permission rows or Project_Role.

## 4. Module and page scope rules

The existing runtime defines 27 module keys and seven generic actions. These are an inventory starting point, not automatic approval to expose every module/action combination.

Before implementation, classify every module and page as:
1. **Project-scoped:** grantable per assignment and Project.
2. **Global Administrator-only:** never grantable through a Project permission row (at minimum `Users_Admin` and `Audit_Logs`, plus platform settings and security administration).
3. **Portfolio / cross-Project:** may aggregate only Projects for which the user has the necessary Project-scoped permission; never treat this as unrestricted global access.
4. **Public/share-token:** remains governed by its separate token/projection contract; a Project permission row must not replace or broaden public-link rules.
5. **Project-less / ambiguous:** blocked from ordinary-user access until its data scope is explicitly defined.

The Project Register, Portfolio, Project Overview, exports, Gantt, dashboards and composite Project Controls endpoints need special scrutiny because one request may read several modules or several Projects. A permission to view one module must not expose fields/records from another module. For multi-module endpoints, each returned data section must be separately authorized and omitted or explicitly unavailable when its permission is absent.

Build and maintain a canonical page-to-module/action mapping. For a Project workspace page, page access requires a selected Project and the mapped module's `view` grant (or an explicitly documented set of grants for a composite page). Global pages remain Administrator-only. Navigation visibility is a usability feature only; every API, export and direct RPC remains independently protected.

## 5. Administrator permission-management experience

The future UI should provide:
1. Select a User.
2. Select one of that user's active Project assignments.
3. Display the canonical module list.
4. Display only the supported actions relevant to each module.
5. Let the Administrator independently enable/disable each action.
6. Show the current saved permissions, unsaved changes and a clear Save/Cancel boundary.
7. Require a reason for permission changes and display the impact summary before saving.
8. Show who last changed the permissions and when.
9. Provide a read-only permission summary for the selected user/Project.
10. Make revocation clear and immediate for subsequent authorization checks; do not rely on a stale browser cache.

No bulk “give all permissions” action should be the default. If a future convenience action is added, it must show the exact resulting grants and require explicit confirmation.

## 6. Authorization enforcement and source remediation

Static source inspection confirms the current architecture is role-driven:
- `Security.gs` defines `SYSTEM_MODULES`, `REQUIRED_SYSTEM_ROLES`, `PERMISSION_ACTIONS_`, `getRolePermissionCeiling_`, `getEffectiveRolePermissions_` and `getRolePageAccess_`.
- `buildAuthenticatedUserContext_` derives `ctx.permissions` from `Users.Role_Name/Role_ID` and derives Project membership separately.
- `assertProjectAssignment_` currently checks membership only.
- `assertPageAccess_` currently evaluates role-based page access.
- `assertPermission_` currently evaluates `ctx.permissions` before/alongside Project membership.
- `Code.gs` contains direct `ctx.permissions` consumers in composite data endpoints, and custom role-based gates such as `isPrivilegedProjectRole_`, `assertPrivilegedManagementRole_`, `assertPrivilegedWbsRole_` and `assertScheduleActivityPermission_`.
- `syncUserProjectAssignments_` currently copies the global role into both `Assigned_Role` and `Project_Role` for existing/new assignments.
- User create/update/deactivate, database security migration, bootstrap, API allowlist, index.html and Presentation.html also require caller review.

Required target changes (not yet implemented):
1. Build a single server-side Project authorization context from the authenticated User_ID, requested Project_ID and exactly one active assignment.
2. Resolve module/action grants from Project_Assignment_Permissions only.
3. Make global Administrator status depend only on the trusted global Administrator identity/allowlist, never a Project assignment or client field.
4. Replace role-based page authorization with a page-to-module/action mapping plus explicit global-page rules.
5. Replace direct `ctx.permissions` reads with a centralized permission-check API. Composite endpoints must check every module before reading/returning its data.
6. Replace custom “privileged Project role” gates with explicit permission grants plus independent business constraints. Do not let Project_Role or legacy Assigned_Role bypass permission checks.
7. Classify every projectOptional / Project-less API. Portfolio/cross-Project responses must filter every Project and module independently.
8. Keep public presentation/share-token authorization separate.
9. Correct assignment identity resolution under PMS-SEC-003: populated User_ID is authoritative; email fallback only when User_ID is blank and uniquely resolved; conflicts fail closed.
10. Correct PMS-SEC-007 duplicate Role_Name/Module_Name diagnostics for legacy/template data; for the new table, duplicate Assignment_ID/Module_Name rows must fail closed.
11. Remove role-copy behavior from `syncUserProjectAssignments_` and user lifecycle writers. Project membership changes must not create implicit module grants. New assignment defaults to no permissions until an Administrator explicitly configures it.
12. Preserve workflow controls such as self-approval blocks, independent Quality verification, archive rules, ownership restrictions, and hierarchy ancestry validation.

## 7. Audit, privilege protection and session behavior

Every permission change must record:
- Stable Administrator actor User_ID and safe display identity.
- Target User_ID, Project_ID, Assignment_ID, module and action(s).
- Before and after permission values.
- Timestamp and mandatory reason.
- Result (success/failure) without recording credentials, bearer tokens or sensitive configuration.

Permission-management APIs must require trusted global Administrator authorization. They must not accept an ordinary user's self-declared role or permission. Ordinary users cannot create, edit, delete or approve their own grants.

Permission revocation must be effective on the next protected request. Avoid long-lived cached Project permissions. If caching is necessary, key by authenticated User_ID + Project_ID + Assignment_ID + permission version and invalidate on every grant change, assignment change, deactivation or account revocation. The safer first implementation is to re-resolve the permission rows per request using the existing uncached/short-lived security approach.

Retain the existing session authentication, token hashing, expiry, revocation and trusted Administrator controls. Do not conflate authentication (who the user is) with authorization (what the user may do).

## 8. Legacy transition and data safety

1. Read-only inventory all Users, Project_Assignments and Role_Permissions in a verified TEST copy before planning conversion. Live records have not been inspected.
2. Classify trusted Administrators, ordinary accounts, duplicate/conflicting identities, inactive assignments, duplicate assignments, legacy Assigned_Role values, Project_Role values and current role-permission rows.
3. Produce a per-user/per-Project proposed permission matrix. Do not infer grants from Project_Role. Do not automatically convert a legacy role to a full permission set.
4. Provide an Administrator review screen or export showing every proposed module/action grant, including denied-by-default gaps.
5. Keep the old authorization path and new permission path separately testable in TEST until parity and intentional changes are understood.
6. Back up TEST, rehearse restore, apply a reviewed migration to TEST only, read back every permission row and compare counts/unique keys/Project ancestry.
7. Test all APIs, pages, exports, reports, triggers, public links, direct RPC calls, session changes and multi-Project scenarios.
8. Production conversion requires a separate written migration plan and explicit owner approval. No production write or deployment is authorized here.

## 9. Minimum acceptance tests

**Global Administrator**
- Trusted Administrator has the existing global authority.
- Ordinary user with legacy `Role_Name = Administrator` but not on the trusted allowlist is denied global Administrator status.
- Project `Project_Role = Administrator` or legacy `Assigned_Role = Administrator` does not grant global authority.
- Global Users_Admin, Audit_Logs and platform settings are not grantable through Project permission rows.

**Project isolation**
- User has different module/action grants in Projects A and B; the results differ exactly by Project_ID.
- Project A permission cannot authorize Project B.
- Assignment membership without a permission row grants no module access.
- Missing, inactive, duplicate, ambiguous or conflicting assignment denies access.
- A permission row whose Project_ID does not match its Assignment_ID is rejected.
- Duplicate Assignment_ID + Module_Name rows fail closed.

**Action enforcement**
- View-only cannot create/edit/delete/approve/import/export.
- Create does not imply edit; edit does not imply delete; approve does not imply create/edit.
- Direct RPC, API, export, report, background and composite endpoints enforce the same rules.
- Hidden UI controls cannot bypass backend authorization.
- Revocation blocks the next protected request and does not wait for a long cache expiry.

**Field and workflow protection**
- Project_Role changes never alter access.
- Legacy Assigned_Role and Users.Role_Name changes never silently alter permission rows.
- Self-approval, Quality verification, ownership, archive and ancestry controls remain effective even when a generic action is granted.
- Multi-module response sections do not leak unauthorized data.

**Audit and lifecycle**
- Permission changes record actor, target, Project, Assignment, module/action, before/after, timestamp and reason.
- Deactivation or assignment termination removes access immediately without deleting historical audit/permission history.
- Permission-management endpoints are Administrator-only and cannot be invoked by a forged client payload.

## 10. Implementation sequence and gates

1. Complete the exhaustive permission endpoint/page/caller census, including all `assertPermission_`, `assertProjectAssignment_`, `assertPageAccess_`, direct `ctx.permissions`/`ctx.pageAccess` reads, custom role gates, API schemas/allowlists, exports, triggers, menus, public links and both HTML templates.
2. Fix/fully specify PMS-SEC-003 identity resolution and add read-only duplicate diagnostics for PMS-SEC-007.
3. Complete the module/action and page-to-module classification, including Project-less and composite endpoints.
4. Add the new table to the canonical JSON dictionary only after full field semantics, unique keys, sensitivity, writers/readers and tests are specified.
5. Design pure offline permission resolver tests using Node built-ins only; no npm package or paid CI.
6. Verify a separate TEST Apps Script project, TEST spreadsheet, Script ID, spreadsheet ID, environment guards and backup/restore. Current TEST isolation is NOT VERIFIED.
7. Implement in small source changes on a feature branch after a separate implementation approval; keep `main` and production untouched.
8. Test new permission management and all API/page callers in TEST; compare with the read-only legacy inventory.
9. Only after TEST evidence, prepare a separate production migration/release proposal. Production changes require explicit approval.

## 11. Current status and owner actions

| Item | Status |
|---|---|
| Administrator-only Global Role principle | Owner-approved |
| Per-Project individually toggled module/action grants | Owner-approved |
| Project_Role descriptive only | Owner-approved (Document 72; reaffirmed) |
| New Project_Assignment_Permissions table | Recommended target; dictionary design pending |
| Exact module/action applicability | Pending exhaustive caller census |
| Page-to-module/action map | Pending |
| Legacy assignment/role conversion | Pending read-only inventory and reviewed mapping |
| Source code changes | Not authorized |
| TEST data/schema writes | Not authorized; TEST isolation unverified |
| Production data/schema/deployment changes | Not authorized |

No user action is required at this audit stage. The next task is to complete the permission census and turn the draft table/module/page design into a fully evidenced contract.


## 12. Additional target rules adopted after endpoint census (Document 99)

The first-pass endpoint census confirms that certain operations have no Project assignment context or span multiple Projects. Under the owner-approved model and delegated project-management authority, the following target rules are adopted:

1. **Project creation is trusted Administrator-only.** A new Project has no existing Project_Assignment against which an ordinary user's Project permission can be checked. The Administrator creates the Project, then explicitly creates/activates the desired Project assignments and configures each user's permissions. No ordinary-user global Projects.create permission is introduced.
2. **Portfolio access is derived, not global.** An ordinary user's portfolio/register/summary is the aggregate of Projects to which they have an active assignment and the specific module grants they hold in each Project. There is no ordinary-user global Portfolio permission. Project A grants never carry into Project B.
3. **Composite endpoint responses are section-authorized.** Every returned module section and source table must be authorized for the relevant Project. Missing module permission means the section is omitted or explicitly unavailable; one broad Projects.view check does not authorize all other module data.
4. **Session/bootstrap context is minimized.** The browser receives only sanitized identity/session information, permitted Project membership and a Project-specific effective permission summary for the selected Project. Do not expose a global ordinary-user permission map, unrestricted user directory, credential, session token, or sensitive server context.
5. **Global administration is not grantable in the Project matrix.** User administration, global audit, trusted-admin allowlist, security/platform configuration, database backup/template/import/reset and permission management remain trusted Administrator-only.
6. **Existing workflow controls remain independent.** Owner restrictions, self-approval prevention, Quality verification, evidence, ancestry, archive state, Change Set journal and EVM controls are not removed merely because a module action is granted.

These are target architecture decisions only. They do not authorize source edits, permission-table creation, TEST writes, production changes or deployment. Exact module/page applicability and data-source mapping remain subject to the endpoint census and canonical dictionary.


## 13. Legacy module and page vocabulary contract (Document 100)

Document 100 records the exact existing 27 module keys, seven generic action keys, seven legacy role labels and 25 page-access keys. The target matrix must not assume a one-to-one page/module mapping: for example, Project_Register, Users_Permissions and Project_Overview are page keys, while WBS_Structure, Schedule_Activities and Dependencies are module keys without identical page keys.

The final module/action catalogue must be derived from endpoint and UI callers. A module may not support every generic action; unsupported toggles must not be displayed and the server must reject unsupported grants. Portfolio is an aggregate derived from per-Project grants, not an ordinary user's global permission. Global Administrator-only functions remain outside the Project permission table. Existing role-seed/bootstrap functions must not be run to create the new matrix.

The exact vocabulary, alias rules, page mapping fields and migration constraints are in Document 100. No source or data change is authorized.


## 14. Frontend page-context requirement (Document 101)

Document 101 confirms that both dashboard templates use a global role-derived `APP_STATE.ctx.pageAccess` map for navigation and Project tabs. The target design replaces this with a Project-specific effective permission summary loaded after selecting a Project. Switching Projects must clear the prior permission/data context, and composite pages must render only individually authorized sections. Every server endpoint remains independently enforced; client visibility is never authorization.

The two templates have different tab maps: index.html contains 21 label/key entries; Presentation.html contains 16 and omits five governance/quality tab mappings. Preserve both until their deployment/use is verified. Do not force parity or delete template content based only on this static comparison. See Document 101 for the exact maps and regression tests.


## 15. Workspace tab-to-API action contract (Document 102)

Document 102 maps principal workspace tabs to their data-loader endpoints, mutation endpoints and current UI permission sources. It confirms that the global role-derived `ctx.permissions` and `ctx.pageAccess` are used alongside endpoint-returned permission objects in registry, progress, workload and procurement/financial UI state. All must be replaced with server-projected grants for the selected Project.

Composite Project Overview, Governance/Quality and Procurement/Financial responses require independent authorization for each module section. The same Procurement/Financial loader must not require both permissions before returning either dataset; each permitted section must be filtered separately. Export controls must reflect the exact source module's export grant. The old Role & Access Admin panel must be replaced with the Administrator-managed Project permission matrix. Full form/button and endpoint parity remains in progress; see Document 102.
