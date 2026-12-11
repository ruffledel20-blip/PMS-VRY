# 100 — Legacy Role Policy, Module and Page Vocabulary Reconciliation

**Branch:** `audit/repository-review`  
**Related decision:** P0-D-04, Document 95  
**Related documents:** 96, 98, 99  
**Related findings:** PMS-SEC-003, PMS-SEC-007, PMS-SEC-008, PMS-DATA-021  
**Review type:** Static authorization vocabulary and transition analysis  
**Status:** Vocabulary inventory verified; final page/module/action mapping remains pending.  
**Safety:** No source, permission rows, spreadsheet, Script Properties or deployment changed.

## 1. Current legacy policy shape

The current `Security.gs` defines:
- 27 `SYSTEM_MODULES`.
- 7 fixed `REQUIRED_SYSTEM_ROLES`.
- 7 generic `PERMISSION_ACTIONS_`.
- A role-to-module/action ceiling in `getRolePermissionCeiling_`.
- A separate role-to-page map in `getRolePageAccess_`.
- A `Role_Permissions` table that may reduce, but cannot exceed, the server-side role ceiling.
- A role-based permission map generated in `buildAuthenticatedUserContext_` and stored in `ctx.permissions`; page visibility is stored separately in `ctx.pageAccess`.

The current seed function expects 7 × 27 = 189 role/module combinations. This is a legacy matrix count, not the size of the new Project assignment permission table.

## 2. Exact module vocabulary

The 27 current `SYSTEM_MODULES` values, in source order:

1. `Portfolio`
2. `Projects`
3. `WBS_Schedule`
4. `WBS_Structure`
5. `Schedule_Activities`
6. `Dependencies`
7. `Gantt_Chart`
8. `Progress`
9. `Milestones`
10. `Deliverables`
11. `Permits`
12. `Risks`
13. `Issues`
14. `Repository`
15. `Weekly_Reports`
16. `Team_Workload`
17. `Approvals`
18. `Change_Management`
19. `Action_Register`
20. `Meeting_Management`
21. `Document_Control`
22. `Quality_Management`
23. `Procurement_Logistics`
24. `Financial_Monitoring`
25. `Excel_Import_Export`
26. `Users_Admin`
27. `Audit_Logs`

These are current stored/runtime module keys. They are not yet a final statement that all 27 should appear as independent toggles. The endpoint/page/data-flow census must decide which are:
- Project-scoped grantable modules.
- Derived aggregate/page groupings.
- Global Administrator-only functions.
- Public/share-token scopes.
- Internal data services that should not be independently exposed as navigation pages.

### 2.1 Known aliases and naming reconciliation

`assertPermission_` currently normalizes:
- `Procurement` and `Procurement & Logistics` → `Procurement_Logistics`.
- `Financials` and `Financial Monitoring` → `Financial_Monitoring`.

Other source paths use human-readable labels, dynamic control-registry module keys, report keys and legacy names. Do not globally replace these strings. Create a canonical key map and explicit legacy aliases per endpoint/table/page.

## 3. Exact generic action vocabulary

Current source action values:
- `view`
- `create`
- `edit`
- `delete`
- `approve`
- `import`
- `export`

These are the initial generic action controls for the Administrator matrix. The endpoint review must determine whether some operations require more precise actions, such as submit, review, verify, archive, restore, publish, administer, assign or reconcile.

Do not add every possible verb as a generic checkbox by default. Prefer:
- A small consistent generic module/action matrix.
- Separate domain/workflow authorization rules for transitions that cannot safely be expressed as generic CRUD.
- Explicitly documented extra actions only where a real endpoint requires them.

For example, Quality verification and approval are not interchangeable; a user with generic Quality edit permission must not automatically verify their own work. Change Set reconciliation remains trusted Administrator-only even though it also checks Approvals.approve. Database reset/import/backup remain global Administrator-only and must not be enabled by a Project-level import/export toggle.

## 4. Legacy fixed role vocabulary

The seven current role values:
- `Administrator`
- `Project Director`
- `Project Manager`
- `Assistant Project Manager`
- `Management`
- `Project Team Member`
- `Client`

Target treatment:
- Only a trusted Administrator has a Global Role.
- The other six labels may remain as descriptive Project_Role vocabulary if useful, but must not grant permissions.
- Existing `Users.Role_Name`, `Users.Role_ID`, `Project_Assignments.Assigned_Role` and `Role_Permissions` values are legacy data during migration.
- Do not bulk-convert these roles to grants. A Project Manager title does not automatically imply Edit, Approve, Finance or any other action.
- The Administrator may optionally use reviewed presets later, but each saved grant is explicit and the preset never remains an authorization authority.

Current `getRolePermissionCeiling_` grants the three Project leadership roles broad non-admin permissions; Management is largely read-only; Project Team Member has a mixed create/edit/view policy; Client is a restricted read-only subset. Those historic ceilings must not be silently copied into the new permission table.

## 5. Exact current page-access keys

The current `getRolePageAccess_` map contains:
- `Portfolio`
- `Project_Register`
- `Users_Permissions`
- `Project_Overview`
- `WBS_Schedule`
- `Gantt_Chart`
- `Project_Progress`
- `Milestones`
- `Deliverables`
- `Permits`
- `Risks`
- `Issues`
- `Repository`
- `Weekly_Reports`
- `Approvals`
- `Change_Management`
- `Action_Register`
- `Meeting_Management`
- `Document_Control`
- `Quality_Management`
- `Team_Workload`
- `Procurement_Logistics`
- `Financial_Monitoring`
- `Excel_Import_Export`
- `Audit_Logs`

This page list is not identical to the 27 module list:
- `WBS_Structure`, `Schedule_Activities` and `Dependencies` are module/action keys but not independent page keys in this map.
- `Project_Register`, `Users_Permissions` and `Project_Overview` are page keys that do not have identically named module keys.
- `Portfolio` currently appears as both a module and a page, but in the target model ordinary portfolio visibility must be derived from each Project's module grants.
- `Excel_Import_Export` has a page key, while export endpoints also authorize the actual source module. Database import is a global Administrator-only operation.

Therefore a one-to-one string equality between page name and module name is insufficient.

## 6. Target page-to-module/action mapping requirements

Create a canonical mapping with, at minimum:
- `Page_Key`
- `Display_Label`
- `Scope_Type` (Project, Global Administrator, Portfolio Aggregate, Public Token)
- `Required_Project_Module` and `Required_Action`, where applicable
- `Composite_Sections` for pages containing multiple modules
- `Project_ID_Source`
- `Navigation_Visibility_Rule`
- `Server_Endpoint_Enforcement`
- `Sensitive_Field_Projection`
- `Legacy_Page_Alias`
- `Test_Cases`

Provisional mapping principles:
- Project Register: Project-specific `Projects.view`; ordinary users see only assigned Projects where the required grant exists. Creating a Project is Administrator-only.
- Project Overview: show Project metadata under `Projects.view`; every module section is independently gated by its own Project grant.
- WBS Schedule: map to schedule read capability; Module structure, Activity, dependency and Gantt mutations use their own explicit module/action grants.
- Progress, Quality, Document Control, Governance, EVM, Procurement, Financials and Workload: map each page to the relevant module view grant and each operation to the matching action plus workflow rules.
- Portfolio: aggregate only Projects and module sections individually visible to the user; no ordinary-user global Portfolio grant.
- Users & Permissions, global Audit Logs, trusted-admin/security settings, database transfer and permission administration: trusted Administrator-only.
- Public client presentation: separate share-token policy and field projection; not an ordinary Project page grant.

This is a design framework, not the final mapping. Confirm each entry against actual endpoint and template callers before implementing it.

## 7. Legacy authorization functions requiring transition

The following source constructs must be replaced, retired or retained only as migration compatibility:
- `REQUIRED_SYSTEM_ROLES` for ordinary authorization.
- `getRolePermissionCeiling_`.
- `getEffectiveRolePermissions_`.
- `getRolePageAccess_`.
- `seedDefaultPermissions_`.
- `initializeDefaultRolePermissions()`.
- `applyManagementViewAllPagesPolicy_()`.
- `buildAuthenticatedUserContext_` role-derived `permissions` and `pageAccess`.
- Direct `ctx.permissions` and `ctx.pageAccess` reads in server endpoints and HTML templates.
- Fixed-role helpers `isPrivilegedProjectRole_`, `assertPrivilegedManagementRole_`, `assertPrivilegedWbsRole_` and role branches in `assertScheduleActivityPermission_`.

Do not execute the existing permission seed/bootstrap/editor functions as part of this audit or migration. They mutate the legacy Role_Permissions table and must not be repurposed to create the new Project permission matrix.

## 8. New permission matrix key contract — refinement

The proposed unique identity remains one row per:
`Assignment_ID + Module_Name`.

Additional rules:
- `Assignment_ID` is the primary scope anchor. `Project_ID` may be stored as a denormalized validation key but must match the linked Project_Assignments row.
- User identity is resolved through the assignment's immutable `User_ID`, not a mutable email.
- A Project permission row must never be looked up by email, Project_Role, Assigned_Role or global role.
- The matrix's module keys must be from the canonical module catalogue after the page/module classification is complete.
- Global-only modules/functions must not be grantable in this table.
- For every applicable action, store an explicit Boolean. Missing, blank, malformed or duplicate rows fail closed.
- If a module does not support an action, the UI should not offer that toggle and the server must reject unsupported grants.
- Permission changes must be versioned/audited and immediately reflected in subsequent requests.

The final dictionary must define whether unsupported action fields are always stored false or omitted from the module's schema. Prefer a consistent fixed action-column shape if the table remains a single row per module, but enforce module-specific supported-action metadata centrally.

## 9. Open decisions and gates

No new owner business decision is required to continue the technical mapping. The delegated project-manager direction is to:
1. Complete endpoint/page/action mapping and source evidence.
2. Determine each module's supported action set.
3. Reconcile module keys and page aliases without global string replacement.
4. Define the complete JSON canonical dictionary before adding the new table.
5. Build offline tests for resolver, assignment identity, per-Project separation, deny-by-default and page mapping.
6. Verify isolated TEST project/spreadsheet identity and backup/restore before any runtime migration.
7. Obtain separate implementation approval before source edits and explicit approval before TEST data writes or production release.

No code or live data has been changed.
