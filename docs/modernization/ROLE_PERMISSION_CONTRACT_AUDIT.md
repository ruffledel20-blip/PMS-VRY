# Role Permission Contract Audit

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** CURRENT SOURCE VERIFIED; TARGET CONTRACT PROPOSED, NOT IMPLEMENTED  
**Related decisions/findings:** DEC-008, DEC-009, DEC-013; PMS-SEC-001, PMS-SEC-002, PMS-SEC-003, PMS-SEC-009, PMS-SEC-014, PMS-SEC-018–022, PMS-UI-001; DEP-073, DEP-100–112

## 1. Current schema contract

The `ROLE_PERMISSIONS` table is physically represented by the `Role_Permissions` tab and currently has ten manifest headers:

`Permission_ID, Role_Name, Module_Name, Can_View, Can_Create, Can_Edit, Can_Delete, Can_Approve, Can_Import, Can_Export`.

The field dictionary contains ten corresponding field definitions. `Permission_ID` is a generated PRM identifier; `Role_Name` is classified against `REQUIRED_SYSTEM_ROLES`; `Module_Name` is a controlled resource key against `SYSTEM_MODULES`; the seven `Can_*` fields are Boolean permission flags.

Current code declares:
- 27 `SYSTEM_MODULES` resource keys.
- 7 `REQUIRED_SYSTEM_ROLES`: Administrator, Project Director, Project Manager, Assistant Project Manager, Management, Project Team Member and Client.
- 7 `PERMISSION_ACTIONS_`: view, create, edit, delete, approve, import and export.

DEC-013 additionally binds archive and restore as separate actions. The current manifest, dictionary, action vocabulary and Role_Permissions table do not yet contain `Can_Archive` or `Can_Restore`.

## 2. Current resolver and seed behavior

### Effective permission resolver

`getEffectiveRolePermissions_()` currently:
- builds a map keyed by normalized `Role_Name + Module_Name`;
- silently lets a later duplicate row overwrite an earlier row;
- loops only the known `SYSTEM_MODULES` keys;
- applies `getRolePermissionCeiling_()` as a hard-coded cap;
- allows configured flags to reduce but not exceed the role ceiling;
- treats a missing role/resource row as inheriting the server-side role ceiling;
- treats a missing role/resource row as the role ceiling; for an existing row, a blank flag evaluates false in the resolver, although the additive seed later fills blank cells from the role ceiling.

This conflicts with DEC-009's Administrator-configurable grants and creates row-order-dependent behavior under duplicate identities (DEP-073 / PMS-SEC-009). Missing permission data must not silently inherit broad access in the target design.

### Additive seed

`seedDefaultPermissions_()`:
- seeds every required role/resource pair using `getRolePermissionCeiling_()`;
- fills blank existing action cells from that same ceiling;
- preserves explicit TRUE/FALSE values;
- maps existing rows by normalized role/resource identity, so duplicate rows are not rejected and later rows can replace earlier rows in the in-memory map;
- has no lifecycle fields yet.

The owner-run `initializeDefaultRolePermissions()` bootstrap is not an Administrator-managed runtime permission editor. Do not repurpose the current ceiling-based seed as a silent grant migration.

### Duplicate and unknown identities

`getEffectiveRolePermissions_()` and `seedDefaultPermissions_()` do not reject duplicate normalized role/resource rows. Unknown resource rows do not become entries in the effective map because only `SYSTEM_MODULES` is iterated; unknown roles do not match a normalized required role. They are not consistently surfaced as integrity exceptions. `applyManagementViewAllPagesPolicy_()` has a special duplicate check, but that does not protect the general resolver or seed.

## 3. Current Administrator management API and UI

- `apiGetRoleAccessAdminData()` is a read endpoint. It returns role-permission rows and user rows only to an Administrator context; user fields matching password/secret/token/hash are stripped.
- No authenticated role-permission create/update/delete endpoint was found in the reviewed Code.gs function inventory. The UI path therefore has no runtime save action for the matrix.
- The active `index.html` renders the Role Permissions Matrix as a read-only table. Root `Presentation.html` was removed on 2026-12-14 after the source-inventory-wide reference scan; `ClientDeck.html` is the public deck viewer, not an Administrator permission-management template.
- The active template derives `roleHeaders` with `Object.keys(roleRows[0]).slice(0, 8)`. The current ten-column schema therefore hides at least `Can_Import` and `Can_Export` in the rendered matrix. Future Archive/Restore columns would also be hidden by this fixed slice.
- The matrix has no demonstrated per-change reason/confirmation or permission-change audit write path.

This is more than a UI polish issue: DEC-009 is not operationally configurable through the current Administrator UI/API.

## 4. Recommended target contract

The following is the recommended fail-closed design. It is a technical proposal and does not authorize schema or runtime changes.

### Identity and validation

1. Canonical identity is one normalized `Role_Name + Module_Name` pair per row. Enforce it through preflight and write-time validation; the spreadsheet must not be treated as if it has a native composite unique constraint.
2. Validate every role against the approved role registry and every resource against the approved resource registry. Unknown role/resource values are integrity exceptions, never grant sources.
3. Duplicate normalized pairs must fail closed for that pair and be surfaced to the trusted Administrator. Never select first-row-wins or last-row-wins. Preserve conflicting historical rows until an explicit reconciliation decision; do not auto-delete or merge them.
4. Resolve a non-Administrator action only from one unambiguous permission row and one valid explicit Boolean field. Missing row, missing column, blank, malformed value, unknown action or duplicate identity means DENY.
5. Trusted Administrator global authority remains derived from the trusted identity control under DEC-008, not from a configurable permission row or the text value `Administrator` alone.

### Action fields

- Retain the existing seven action fields.
- **Superseded by the binding target grant model:** do not add `Can_Archive` or `Can_Restore` to the legacy `Role_Permissions` table. DEC-016 defines Assignment_ID-scoped `Permission_Grants` with `Resource_Key` and `Action_Key`; DEC-019 binds the nine-action applicability matrix. Archive/Restore must be represented as separate canonical Action_Key grants for Projects, Modules, Activities, Tasks and Sub_Tasks after WP-03 physical schema closure. No Edit-to-lifecycle inference or historical grant migration is permitted.
- The PMO resource matrix proposes only one additional common action verb: `dispatch` for manual digest email sending. Deck generation uses `create`; bearer-token operations are separated into a `Client_Presentation_Tokens` resource using existing View/Edit/Archive actions. Add `Can_Dispatch` only if that resource/action matrix is approved; do not add generic `publish` or `manage_links` verbs without a source-backed need.
- Unsupported actions for a resource resolve to DENY; the UI should display only applicable actions while preserving the canonical schema contract.

### Seed and migration

- Do not infer Archive/Restore from Edit or any other existing grant.
- Do not infer missing row grants from a role ceiling.
- Build a read-only preflight report for missing, duplicate, unknown and malformed role/resource/action records before any migration.
- Produce a reviewed explicit role/resource/action mapping. Only after approval should a deterministic TEST migration add or update rows.
- The seed/bootstrap must never overwrite explicit TRUE/FALSE values, select one of duplicate rows, or silently create broad grants. Missing non-Administrator grants should remain denied until the approved mapping is applied.
- Keep the trusted Administrator global identity outside ordinary project-role grants; if an Administrator row is retained for display, it must not be the source of global authority.

### Administrator management contract

- Provide a trusted-Administrator-only write endpoint with strict role/resource/action/value validation.
- The endpoint must reject unknown actions, duplicate identities, ambiguous target rows and attempts to change trusted Administrator identity controls.
- Require an explicit reason for each grant/revocation. Record actor identity, role, resource, action, previous value, new value and reason in the existing append-only audit trail; permission changes must not be silently overwritten.
- Use lock-protected, single-row updates with read-back verification. Do not expose a browser-only permission editor without backend enforcement.
- Both templates must render the complete action matrix from the server-provided schema, not a hard-coded first-eight-column slice. The UI must reflect effective grants and distinguish trusted global authority from ordinary role grants.

### Page and endpoint parity

- Page visibility must derive from the same effective resource View grants unless a page is explicitly classified as trusted-Administrator-only system administration.
- Every backend endpoint must independently enforce the effective action; UI hiding is not authorization.
- Project assignment, record ownership, active/archived Project constraints, source-module View checks, approval segregation and other genuine system invariants remain independent of module/action grants.
- DEC-013 Archive/Restore actions must be enforced separately from Edit for Projects, Modules, Activities, Tasks and Sub_Tasks, using only those canonical resource keys.

## 5. Design decisions still required

The following remain open for the next design pass:
- Approve the proposed resource keys in `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` and decide whether to add the single proposed `dispatch` action field; token management is proposed as a separate resource using existing View/Edit/Archive actions.
- Review the proposed initial Archive/Restore role mapping; it is not approved.
- Define how an administrator may grant a permission to a role/resource where no current row exists, while preserving uniqueness and audit history.
- Define the exact fail-closed presentation for duplicate/unknown rows so administrators can remediate them without granting access.
- Decide whether permission-change audit events require additional fields or can be represented fully by the existing Audit_Logs contract.

## 6. Status

The current schema, resolver, seed, API and UI behavior above is source-verified. The target contract is a recommendation, not an approved implementation specification. No source code, manifest, dictionary, Role_Permissions row, Script Property, TEST data or production resource was changed.


## 7. Continuation audit addendum — 2026-12-14

### Current-source authorization findings linked to this contract

The latest source/UI audit extended the permission contract beyond the resolver itself:

- **PMS-SEC-018 / DEP-107:** public `initializeDefaultRolePermissions()` is outside the private API allowlist and relies on active/effective-user equality as an owner check. In the documented execute-as-user WebApp mode this is not proof of script-owner identity; the helper can add Role_Permissions rows and fill blank flags from role ceilings. Keep the seeder editor-only/private and auditable.
- **PMS-SEC-019 / DEP-108:** duplicate public `initializeFirstAdministrator` declarations exist in `FreshDatabaseAdminBootstrap.gs` and `InitialSetup.gs`, with incompatible signatures and bootstrap responsibilities. The actual Apps Script declaration resolution was not inspected. Give each bootstrap operation a unique private/editor-only entry point and one owner-verified sequence.
- **PMS-SEC-020 / DEP-110:** generic `apiSaveProjectControlRecord()` permits Deliverables/Approvals `Approval_Status` outcomes under Create/Edit without the corresponding Approve grant. The target writer must require the matching Approve action for approval decisions.
- **PMS-SEC-021 / DEP-111:** Progress Log schedule synchronization writes linked Activity progress without explicit `WBS_Schedule.edit`; both Progress save/review paths need the separate schedule action when sync is requested.
- **PMS-SEC-022 / DEP-112:** WBS Module/Activity/Task/Sub-Task Archive and Restore endpoints still use `WBS_Structure.edit` plus a hard-coded privileged-role gate. DEC-013 now requires separate `Modules`, `Activities`, `Tasks` and `Sub_Tasks` Archive/Restore actions.
- **PMS-SEC-001:** `assertPrivilegedWbsRole_()` also hard-codes a privileged-role list for ordinary Module/Task/Sub-Task Create/Edit, blocking otherwise Administrator-configured grants to other project roles under DEC-009.
- **PMS-SEC-003 / PMS-UI-001:** active UI page/action visibility, export controls and inline forms remain out of parity with the effective resource/action contract and DEC-010. The Role Permissions Matrix remains read-only; there is no authenticated Administrator write endpoint.

### Canonical target implications

1. The action resolver must recognize all approved actions, including `archive` and `restore`, and reject unknown actions. Any additional PMO action/resource (for example `dispatch`) remains a proposal until the resource/action matrix is approved.
2. All non-Administrator business actions derive from one unique normalized role/resource row with explicit valid Boolean fields. Missing/blank/malformed/duplicate/unknown data denies; no role ceiling or missing-row inheritance grants access.
3. Trusted Administrator global authority remains identity-derived. A role label or ordinary permission row cannot confer global authority.
4. Every cross-resource write must explicitly identify the source action and any required target-resource action. In particular, approval outcomes and Progress-to-schedule synchronization cannot be inferred from Create/Edit or role names.
5. Archive/Restore remain separate from Edit for Projects, Modules, Activities, Tasks and Sub_Tasks. No existing Edit grant is translated into either lifecycle action without the separately reviewed mapping.
6. Permission administration requires a trusted-Administrator-only writer with reason, actor, before/after values, lock, read-back and audit. The active UI must render the complete schema dynamically, not slice the first eight fields.

### Current checkpoint

Current live registers contain **99 unique nonblank audit findings** and **108 unique dependencies**. The role permission contract remains source-audited and target-not-implemented. No schema, source, Role_Permissions row, Script Property, deployment setting, TEST data or Production resource was changed. The actual Apps Script project order and deployment execution setting remain uninspected.


## Canonical permission resource namespace — 2026-12-14

The current source permission namespace includes `WBS_Structure`, `WBS_Schedule`, `Schedule_Activities` and `Dependencies`. A source scan across the 15 root `.gs`, `.html` and `.js` files found 13, 71, 11 and 26 literal occurrences respectively; these are raw text occurrence counts, not a count of unique permission-gate call sites. `SYSTEM_MODULES` explicitly registers the first four names as resources.

`WBS_Structure` is used by the privileged WBS helper and audit attribution for Module/Activity operations, while the existing permission contract and DEC-013 assign Archive/Restore actions to that legacy resource for Module, Activity, Task and Sub-Task lifecycle. `WBS_Schedule` and `Schedule_Activities` are separate current permission resources for schedule and Activity UI/API access. The canonical target hierarchy has no WBS entity; these names must not be copied as target permission keys.

**PMS-SEC-023 (HIGH / OPEN)** records this target namespace conflict. The recommended mapping is: `WBS_Structure` → `Modules`, `Activities`, `Tasks`, `Sub_Tasks`; `Schedule_Activities` → `Activities`; `WBS_Schedule` → `Project_Schedule`; `Dependencies` → `Schedule_Dependencies`. Keep `Gantt_Chart` separate only if a distinct Gantt permission is required; otherwise fold it into `Project_Schedule`. The mapping is a recommendation, not yet binding. The exact resource namespace must be approved before DEC-013 is amended or the permission target matrix is frozen.

Archive and Restore remain separate from Edit and must be independently configurable for each canonical entity. Existing Edit grants must not be translated into lifecycle grants. Old permission grants must be mapped only through explicit review; no automatic grant expansion, compatibility aliases, dual-write or runtime fallback is acceptable. Preserve trusted Administrator identity, Project assignment/scope, ownership, ancestry, child/reference protections and audit traceability.

Added DEP-125, TST-SEC-013 and XWP-061. No permission rows were read or changed, no endpoint was invoked, and no source/runtime/TEST/Production resource was modified. DECISION_LOG remains unchanged pending approval of the exact resource namespace.


## 8. Binding canonical resource namespace — 2026-12-14

DEC-014 and CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md establish the 28-resource base target namespace. The five canonical hierarchy resources are Projects, Modules, Activities, Tasks and Sub_Tasks. The two schedule resources are Project_Schedule and Schedule_Dependencies. Gantt is a Project_Schedule capability, not a separate base permission resource. Existing non-hierarchy feature resources remain as listed in the namespace audit.

The current source identifiers WBS_Structure, WBS_Schedule, Schedule_Activities, Dependencies and Gantt_Chart are source evidence only. They must not appear as target Role_Permissions.Module_Name values, API capability keys, audit resource labels, UI permission keys or runtime aliases.

DEC-013 lifecycle grants now apply independently to Projects, Modules, Activities, Tasks and Sub_Tasks. Add explicit Can_Archive and Can_Restore fields to the target permission contract. The seven current action fields remain; dispatch is not added as a common action by this decision.

This closes the naming approval question only. It does not close endpoint/action applicability, role-grant migration, Administrator permission UI/API, fail-closed preflight, or source/UI/report parity. No implementation or permission-row migration is authorized by the naming decision.


## 9. Source-era resource alias reconciliation — 2026-12-14

The full 15-file root source scan identified permission identities beyond the hierarchy/schedule keys. Current source call sites also use `Procurement` and `Financials` as permission resources, and `resolvePhase10PermCtx_` tries legacy/display aliases including `Financial Monitoring`, `Procurement & Financials` and `Budget & Financials`. These are not members of the canonical `SYSTEM_MODULES` registry and must not become target resource identities.

The target identities are `Procurement_Logistics` and `Financial_Monitoring` only. Apply these canonical resources consistently to create/edit/delete/view/export checks, resolver calls, UI capability flags, audit attribution and report/export configuration. The resolver must not iterate legacy aliases or fall back from a missing feature grant to `Projects.view`; trusted Administrator global authority remains identity-derived and must be handled as a separate explicit path.

The source scan also confirms that the current target mapping must replace:
- `WBS_Structure` with independent `Modules`, `Activities`, `Tasks`, `Sub_Tasks` checks as appropriate to the record type.
- `WBS_Schedule` and `Gantt_Chart` with `Project_Schedule`.
- `Schedule_Activities` with `Activities`.
- `Dependencies` with `Schedule_Dependencies`.
- `Procurement` and its display aliases with `Procurement_Logistics`.
- `Financials` and its display aliases with `Financial_Monitoring`.

This is namespace reconciliation, not permission-grant migration. Existing role/resource/action values must be snapshotted and classified; no automatic alias acceptance, broad grant fan-out or grant expansion is allowed.


## 10. Endpoint crosswalk implications — 2026-12-14

The first high-risk endpoint crosswalk is recorded in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 32. It establishes separate Modules/Activities/Tasks/Sub_Tasks CRUD and lifecycle grants; Activity dependency changes require Schedule_Dependencies actions; calendar assignment uses Project_Schedule; and Module reference lists use Modules.view. Procurement and Financial Monitoring create/edit/delete/export paths must use their canonical feature resources without aliases or Projects.view fallback.

The target permission resolver must not preserve the current source behavior of missing-row role-ceiling inheritance or last-row-wins duplicate handling. Every configurable action must derive from one unique explicit role/resource row; missing, duplicate, unknown, blank or malformed data denies. Trusted Administrator authority remains separate.


## 11. Assignment-scoped grant identity — target clarification

This section supersedes the earlier target-design assumptions in this audit that a unique Role_Name + Module_Name row is the effective non-Administrator grant identity. That composite key accurately describes the current source Role_Permissions table, but it is not the target grant identity.

The previously approved target requirement is Project Assignment-scoped:
- Effective grant key = Assignment_ID + exact canonical Resource_Key.
- Each of the nine actions is an explicit Boolean value on that assignment/resource grant.
- Project_Role and Assigned_Role are descriptive snapshots only. A role change does not alter grants.
- A new Project Assignment receives no grants by default; missing grant records/actions deny.
- Each Project Assignment is evaluated independently. A grant on one Project cannot confer access to another.
- Trusted Administrator global authority remains identity-derived and outside ordinary assignment grants.

The current Role_Permissions table remains a source migration artifact keyed by Role_Name + Module_Name. Its rows must be snapshotted and classified, not copied or fanned out to all assignments with the same role. Any migration requires explicit per-assignment evidence and approved mapping. The candidate physical target table name Project_Assignment_Permissions is not approved by this audit and must not be implemented before schema review.

DEC-008 and DEC-009 remain binding: Administrator-configurable module/action permissions are retained, but the grant scope is the Project Assignment rather than a global role label. The 28-resource × nine-action applicability matrix is independent of assignment grant values. No role-specific TRUE/FALSE matrix is authorized.


## 12. Administrator-only system administration and assignment grant editor

The previously approved security boundary keeps user administration, Project Assignment management, permission matrix/grant administration, Audit_Logs, System Readiness, triggers, Script Properties and database backup/import/reset trusted-Administrator-only. Users_Admin is not an ordinary assignment-grant resource for non-Administrators; all Users_Admin actions are classified Administrator-only or unsupported by section 57.

The future assignment-grant reader/writer must authenticate trusted Administrator identity directly. Projects.view, Users_Admin.view or a role label is not sufficient. The writer targets one Assignment_ID + canonical Resource_Key record, requires a reason, validates the exact active Project_Assignments row, and audits actor/Assignment_ID/User_ID/Project_ID/resource/action/before/after. It must not bulk-grant by role or mutate other assignments. The UI selects one Project Assignment and displays role snapshots only as non-authoritative metadata.

No grant editor, API, schema or runtime change is implemented.


## 13. Assignment lifecycle integration and identity fail-closed requirements

The target permission resolver must use Project_Assignments.Assignment_ID as the grant parent identity and stable User_ID as the authenticated principal. Project_ID is resolved through the assignment. Project_Role/Assigned_Role remain display snapshots only.

An assignment grant is effective only while its exact assignment is valid:
- Assignment_ID is unique and resolves to one Project_Assignments row.
- User_ID matches the authenticated user; User_Email, when present, matches the same user.
- Project_ID matches the requested active Project.
- Assignment_Status is exactly Active and Is_Active is explicitly true.
- One unique grant row exists for Assignment_ID + canonical Resource_Key and the requested action is explicitly true and applicable.

Current source behavior is more permissive: blank Assignment_Status and blank/missing Is_Active are treated active; identity matching uses User_ID OR User_Email. Reuse PMS-SEC-005 and fail closed in the target. Do not silently repair historical rows.

When a user role changes, existing Assignment_ID values remain and role snapshots update; grant rows do not. When an assignment is removed or a User is deactivated, its grants become ineffective immediately and historical grant rows remain. Reactivation does not restore prior assignments; re-assignment creates a new Assignment_ID with no inherited grants.


## 14. Proposed assignment-grant storage and transaction contract

ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 61 defines the candidate Project_Assignment_Permissions relation and Administrator API/UI contract. Key design points:
- unique Assignment_ID + Resource_Key; exactly 28 rows per assignment;
- nine required Boolean action fields, initialized FALSE;
- Project/User scope derived from Project_Assignments, not duplicated;
- Grant_Version for stale-write rejection;
- trusted-Administrator-only read/write;
- required reason, before/after audit, ScriptLock, read-back and rollback;
- role changes do not alter grants; inactive assignments make grants ineffective; re-assignment creates a new Assignment_ID with all-FALSE grants;
- Role_Permissions remains source migration evidence and is never fanned out by role.

All names and fields are proposals pending schema approval. No manifest, dictionary, code, UI, permission or assignment row was changed.


## 15. Field-level grant and audit schema proposal

See ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 62 for the exact source-to-target crosswalk. The proposed grant row uses Assignment_Permission_ID, Assignment_ID, Resource_Key, nine strict Boolean action fields, Grant_Version and actor/timestamp/reason metadata. Assignment_ID + Resource_Key is the unique business key. The target audit event replaces source Module_Name with Resource_Key and records Actor_User_ID, Project_ID, Assignment_ID, Event_Type, Record_ID, before/after JSON and mandatory reason.

The existing generated-ID helper and writeAuditLog_ behavior are source evidence only. The target transaction must hold ScriptLock across validation, grant update, audit append, read-back and rollback, with Expected_Grant_Version conflict detection. Exact table/audit field names, ID prefix and field order remain unapproved.

## 16. Uploaded sample workbook — permission source-row inventory (2026-12-16)

The read-only inventory of `Sample Legacy Google Sheet Database.xlsx` confirms:

- `Role_Permissions`: 189 data rows, exactly seven roles × 27 source resource names.
- The seven roles are Administrator, Assistant Project Manager, Client, Management, Project Director, Project Manager and Project Team Member.
- Permission_ID values are unique, contiguous and ordered from PRM-0001 through PRM-0189. Every one of the seven source action cells is explicitly 0 or 1; there are no blank or invalid action values. No duplicate Permission_ID or duplicate Role_Name + source resource pair was found.
- The five source-era hierarchy/schedule resource keys are `WBS_Structure`, `WBS_Schedule`, `Schedule_Activities`, `Dependencies` and `Gantt_Chart`.
- The six canonical DEC-014 resource keys absent from the source permission table are `Modules`, `Activities`, `Tasks`, `Sub_Tasks`, `Project_Schedule` and `Schedule_Dependencies`.
- The workbook contains one active Administrator User and one active Project Assignment linking that User to `PRJ-BSCS`. It contains no other assignment examples from which to infer non-Administrator assignment-grant migration.



The source action counts below are the number of TRUE/1 cells among each role's 27 source-resource rows. They are inventory statistics only, not target grant recommendations.

| Source role | Rows | View | Create | Edit | Delete | Approve | Import | Export |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Administrator | 27 | 27 | 27 | 27 | 27 | 27 | 27 | 27 |
| Assistant Project Manager | 27 | 25 | 25 | 25 | 25 | 25 | 25 | 25 |
| Client | 27 | 15 | 0 | 0 | 0 | 0 | 0 | 0 |
| Management | 27 | 24 | 0 | 0 | 0 | 0 | 0 | 0 |
| Project Director | 27 | 25 | 25 | 25 | 25 | 25 | 25 | 25 |
| Project Manager | 27 | 25 | 25 | 25 | 25 | 25 | 25 | 25 |
| Project Team Member | 27 | 21 | 13 | 13 | 0 | 0 | 0 | 1 |

### 16.1 Migration interpretation

The source matrix is complete for its own seven-role/27-resource shape, but it is not the target grant structure. The target remains Assignment_ID × canonical Resource_Key, with the binding 28-resource namespace and independent action grants. The one sample Administrator assignment does not justify role-based grant fan-out or creation of grants for any other assignment.

Do not map `WBS_Structure`, `WBS_Schedule`, `Schedule_Activities`, `Dependencies` or `Gantt_Chart` to one or more target resources by assumption. In particular, do not derive grants for the six missing canonical resources from the source role rows. Preserve each source row as migration evidence; create target grants only through an explicit reviewed resource/action mapping and the approved assignment scope. Trusted Administrator authority remains identity-derived and is not represented by configurable assignment grants.

The workbook's permission row counts and identity IDs match the metadata previously recorded for the user-supplied Production tables, but the original pasted Production row bodies have not been recovered in this conversation. The workbook is labelled and treated as a sample legacy database; exact cell-for-cell equivalence with Production is not established. TEST and DEVELOP snapshots remain unconfirmed.

This is a source-row inventory only. It does not approve the proposed grant table, seed values, role mapping, permission migration, schema or implementation. No permission rows or runtime resources were changed.

## 17. Sample source-resource to canonical namespace crosswalk — no grant fan-out

The 27 source resource names divide into 22 exact-name matches with the DEC-014 namespace and five source-era schedule/hierarchy keys. Exact-name match is a namespace crosswalk only; it does not approve action applicability, role-derived grants or automatic migration.

### 17.1 Exact-name resource matches

The following 22 source keys have exact canonical resource-name matches: `Projects`, `Portfolio`, `Progress`, `Milestones`, `Deliverables`, `Permits`, `Risks`, `Issues`, `Repository`, `Weekly_Reports`, `Team_Workload`, `Approvals`, `Change_Management`, `Action_Register`, `Meeting_Management`, `Document_Control`, `Quality_Management`, `Procurement_Logistics`, `Financial_Monitoring`, `Excel_Import_Export`, `Users_Admin` and `Audit_Logs`.

Three of these are not ordinary assignment-grant surfaces: `Users_Admin`, `Audit_Logs` and system database Import/Export remain trusted-Administrator-only under DEC-008/009. Their exact name match does not permit a non-Administrator assignment grant. The remaining exact-name matches still require action applicability and endpoint/UI parity review.

### 17.2 Five source-era keys requiring endpoint-level decomposition

| Source-only key | Target resource disposition | Migration rule |
|---|---|---|
| `WBS_Structure` | Modules, Activities, Tasks and Sub_Tasks | One source gate currently covers multiple entity operations. Split by the exact target entity and action; never fan one source grant out to all four. |
| `WBS_Schedule` | No single one-to-one target key | The source gate is used across hierarchy/schedule readers and writers. Resolve every endpoint to its exact target resource set, including any Project_Schedule, Schedule_Dependencies, Milestones or Deliverables contributor; require all applicable source grants atomically. |
| `Schedule_Activities` | Activities; Schedule_Dependencies where an Activity dependency edge is changed | Activity Create/Edit must use Activities. A dependency mutation additionally requires the dependency resource; the old grant cannot authorize both by itself. |
| `Dependencies` | Schedule_Dependencies; Activities as a second resource for Activity dependency edits | Require the exact dependency action and the applicable Activity action before node lookup or mutation. |
| `Gantt_Chart` | Project_Schedule | DEC-014 binds Gantt to Project_Schedule; no separate Gantt grant survives. |

The six canonical keys `Modules`, `Activities`, `Tasks`, `Sub_Tasks`, `Project_Schedule` and `Schedule_Dependencies` are absent from the sample source Role_Permissions rows. They must not be populated by copying a broad source grant or by role-based expansion.

### 17.3 Action and identity conversion constraints

- Source actions are View, Create, Edit, Delete, Approve, Import and Export. The target adds independently controlled Archive and Restore under DEC-013. No Edit-to-Archive/Restore translation is permitted.
- Source identity is Role_Name + source resource. Target identity is Assignment_ID + canonical Resource_Key; Project_Role and Assigned_Role are descriptive snapshots only.
- The workbook has one active Administrator assignment. Administrator global authority remains identity-derived; it does not generate an assignment grant row. The workbook contains no non-Administrator assignment sample, so it cannot establish assignment-specific target grant values.
- No target permission rows, default grants, grant fan-out or migration seed values are approved by this crosswalk. Conflicting or ambiguous source grants remain unchanged pending explicit review.

This crosswalk is based on the uploaded sample workbook, current endpoint source evidence and binding DEC-008/009/013/014. It records the resource mapping boundary, not a completed permission migration.

## 18. Deterministic source-action versus canonical applicability exception report — 2026-12-16

The 189 source permission rows were compared read-only with the binding DEC-014 namespace and the 28-resource × nine-action applicability matrix in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 57. This comparison evaluates action applicability only; it does not create assignment grants.

### 18.1 Comparison population

- 154 source rows use one of the 22 exact-name canonical resource keys (22 resources × seven roles).
- The 22 Administrator rows are excluded from assignment-grant comparison because Administrator authority is identity-derived and global.
- 132 non-Administrator source rows remain for action-applicability comparison.
- The other 35 source rows are the five source-era resource keys × seven roles and remain unmapped pending endpoint-level decomposition.

### 18.2 Unsupported and conditional source TRUE cells

Among the 132 non-Administrator exact-name rows, source TRUE cells compare with the target applicability matrix as follows:

| Target applicability | Source TRUE cells | Treatment |
|---|---:|---|
| S — source-supported | 324 | Candidate only; still requires explicit Assignment_ID mapping and trusted-Administrator review. |
| N — unsupported | 147 | Must not be migrated as target grants. |
| A — trusted Administrator only | 6 | Must not become assignment grants. These are Import/Export on Excel_Import_Export for the three broad-privilege source roles. |
| SYS — system-generated only | 0 | No source TRUE cell observed. |
| C — conditional | 12 | Require exact operation/state preauthorization and safeguards; source TRUE alone is insufficient. |

Per-role counts across the 22 exact-name source resources are:

| Non-Administrator source role | S | N | A | SYS | C |
|---|---:|---:|---:|---:|---:|
| Project Director | 85 | 49 | 2 | 0 | 4 |
| Project Manager | 85 | 49 | 2 | 0 | 4 |
| Assistant Project Manager | 85 | 49 | 2 | 0 | 4 |
| Management | 19 | 0 | 0 | 0 | 0 |
| Project Team Member | 40 | 0 | 0 | 0 | 0 |
| Client | 10 | 0 | 0 | 0 | 0 |

The 147 N cells are distributed as follows: Portfolio 18; Projects 9; Progress 6; Milestones 6; Deliverables 3; Permits 6; Risks 6; Issues 6; Repository 6; Weekly_Reports 6; Team_Workload 6; Approvals 3; Change_Management 12; Action_Register 12; Meeting_Management 9; Document_Control 6; Quality_Management 3; Procurement_Logistics 6; Financial_Monitoring 3; Excel_Import_Export 15.

The 12 C cells are three source-role grants each for Deliverables.Approve, Approvals.Delete, Document_Control.Delete and Quality_Management.Delete. These actions remain subject to the exact conditional restrictions in section 57; they are not blanket delete/approve grants.

The N/A/C exceptions occur in the three source roles with broad all-action source ceilings: Project Director, Project Manager and Assistant Project Manager. The Client, Management and Project Team Member rows produced no unsupported/Administrator-only/conditional TRUE cells among the 22 exact-name resource rows in this comparison.

### 18.3 Migration consequences

1. Do not copy the 147 N source TRUE cells into the target.
2. Do not copy the six A cells into assignment grants; preserve the trusted-Administrator-only boundary.
3. Do not copy the 12 C cells without their exact target operation/state conditions and independent safeguards.
4. Treat the 297 S cells as candidates only. They remain role-keyed source evidence and cannot be fanned out to every Assignment_ID carrying the same role.
5. The five source-era resource rows remain unresolved; no grant may be expanded to the six absent canonical resource keys.
6. Source Archive/Restore actions do not exist. Target Archive/Restore remain independent, initially FALSE, and applicable only to Projects, Modules, Activities, Tasks and Sub_Tasks under DEC-013/section 57.

This report sharpens PMS-SEC-023 and DEP-125. It does not close either item, approve target grant values or authorize migration. No permission row, assignment, grant, source file, runtime resource or environment was changed.

## 19. Per-action disposition of the five source-era resource rows — 2026-12-16

The five source-era resource rows were inspected for all seven roles. The compact action strings below use source order View/Create/Edit/Delete/Approve/Import/Export; `1` means TRUE and `0` means FALSE.

| Source-only resource key | Administrator | Project Director / Project Manager / Assistant Project Manager | Management | Project Team Member | Client |
|---|---|---|---|---|---|
| `WBS_Structure` | 1111111 | 1111111 | 1000000 | 0000000 | 1000000 |
| `WBS_Schedule` | 1111111 | 1111111 | 1000000 | 1000000 | 1000000 |
| `Schedule_Activities` | 1111111 | 1111111 | 1000000 | 1110000 | 1000000 |
| `Dependencies` | 1111111 | 1111111 | 1000000 | 1110000 | 1000000 |
| `Gantt_Chart` | 1111111 | 1111111 | 1000000 | 1000000 | 1000000 |

Administrator rows remain global identity evidence, not assignment grants.

### 19.1 Action-specific target dispositions supported by the existing endpoint crosswalk

- `WBS_Structure` currently spans Modules, Activities, Tasks and Sub_Tasks. Under section 57, Approve and Import are N for all four target resources; Delete is N for Tasks and Sub_Tasks but S for Modules and Activities. For the three broad-privilege source roles, this produces 30 unsupported N cells (24 Approve/Import plus six Task/Sub-Task Delete cells). View/Create/Edit/Export are individually applicable but cannot be fanned out from the combined source row to four target resources without explicit assignment-level review.
- `Schedule_Activities` is an Activity source gate. The candidate target is Activities, with an additional Schedule_Dependencies grant required when an Activity dependency edge is changed. Approve and Import are N for Activities; the three broad-privilege source roles have six such unsupported cells. Project Team Member's View/Create/Edit values are source-supported candidates only.
- `Dependencies` is a dependency-edge source gate. The candidate target is Schedule_Dependencies; Activity dependency edits also require Activities. Approve and Import are N, and Delete is C (logical deactivation with historical edge preservation). The three broad-privilege source roles have six N cells and three C cells; no blanket Delete grant may be copied.
- `Gantt_Chart` maps to Project_Schedule under binding DEC-014. Project_Schedule Create, Delete and Import are N; the three broad-privilege source roles have nine unsupported cells. View/Edit/Approve/Export are S candidates only.
- `WBS_Schedule` is a broad multi-resource gate, not a one-to-one resource alias. Its seven source actions cannot be copied to Project_Schedule or another single target key. Resolve every endpoint and included data source to its exact target resource/action; composite reads/exports require complete source preauthorization. The three broad-privilege source roles have all seven source flags TRUE, so treating this key as a single target grant would materially over-authorize.

### 19.2 Closure result

The 35 source rows are now inventoried and classified by source action pattern. Four keys have evidence-backed target candidates with the action restrictions above; `WBS_Schedule` remains an endpoint-level multi-resource decomposition. No source-era key becomes a target resource. No assignment grants are produced, and no broad source row is expanded to multiple canonical resources.

This completes the source-row inventory for the five source-era keys, not the permission migration. The 35 rows remain migration exceptions until the endpoint-level candidate mapping is explicitly reviewed against the active TEST/DEVELOP/PRODUCTION evidence and the Assignment_ID scope. No source row, target grant, runtime schema or environment was changed.

