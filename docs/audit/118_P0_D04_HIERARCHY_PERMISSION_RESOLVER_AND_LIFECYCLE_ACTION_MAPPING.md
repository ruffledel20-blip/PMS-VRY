# 118 — P0-D-04 Hierarchy Permission Resolver and Lifecycle Action Mapping

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Finding addressed:** WBS-R-010 (P0), with WBS-R-017 and lifecycle permission alignment  
**Authority:** Owner-approved Document 95; delegated PM authority Document 68  
**Related documents:** 95, 97, 103, 106, 108, 110, 111, 113, 116, 117  
**Status:** Target authorization contract; not implemented or runtime-tested  
**Safety:** Design only. No user, assignment, permission, spreadsheet, Script Property or application source was changed or read from a live environment.

## 1. Purpose

Define the single authorization contract for Project and Execution Hierarchy actions under owner-approved P0-D-04.

This document does not create new permission columns or infer grants from roles. It specifies how the approved Project Assignment + per-Module action matrix must be applied to hierarchy writers, readers, UI capability projections, archive/restore and hard-delete operations.

## 2. Authoritative permission record

One row per active Project Assignment and Module:

**Unique business key:** `Assignment_ID + Project_ID + Module_Name`

**Primary key:** `Assignment_Permission_ID`

| Field | Type | Rule |
|---|---|---|
| Assignment_Permission_ID | Opaque string ID | Immutable, unique |
| Assignment_ID | FK | Must resolve exactly one Project_Assignments row |
| Project_ID | FK | Must match Assignment.Project_ID |
| Module_Name | Controlled module key | Exact canonical module key |
| Can_View | Boolean | Strict Boolean |
| Can_Create | Boolean | Strict Boolean |
| Can_Edit | Boolean | Strict Boolean |
| Can_Delete | Boolean | Strict Boolean; reversible archive/restore permission |
| Can_Approve | Boolean | Strict Boolean |
| Can_Import | Boolean | Strict Boolean |
| Can_Export | Boolean | Strict Boolean |
| Created_At | Timestamp | Server-generated |
| Updated_At | Timestamp | Server-generated |
| Updated_By_User_ID | User FK | Trusted Administrator actor |
| Reason_For_Change | Text | Required for permission change |

- Missing permission row denies all actions.
- Duplicate business-key rows fail closed.
- Revoked assignments make all associated permission rows ineffective.
- Retain revoked permission rows with all Boolean fields false.
- New Project Assignments receive complete deny-by-default permission rows.
- No default grant is inferred from Project_Role, Assigned_Role, title, department, email or client payload.

## 3. Identity and assignment resolution

The resolver must apply these checks in order:

1. Resolve the authenticated session to one stable User_ID.
2. Confirm the Users record exists exactly once and is active.
3. Resolve exactly one Project_Assignments row for User_ID + Project_ID.
4. Require explicit `Assignment_Status=Active` and `Is_Active=true`; blank/unknown values deny.
5. Resolve exactly one Project_Assignment_Permissions row for Assignment_ID + Project_ID + Module_Name.
6. Validate all seven action fields as strict Booleans. Malformed values deny; no truthy coercion.
7. Evaluate the requested action.
8. Apply independent workflow, record ownership, Project scope and hierarchy ancestry rules.
9. Re-check permission under the mutation lock immediately before a write.

Identity compatibility:
- Populated User_ID is authoritative.
- Email fallback is allowed only when User_ID is blank and the email uniquely resolves one active user.
- If supplied User_ID and email resolve to different identities, deny/quarantine.
- Duplicate active assignments deny.
- Team_Workload.Employee_ID is not a User_ID alias.

## 4. Role and global Administrator semantics

- `Project_Role` is descriptive only.
- `Assigned_Role` is legacy/deprecated and is not a target permission source.
- `Role_Permissions` is legacy compatibility data and must not grant ordinary Project permissions.
- Global Administrator is a separate trusted identity/profile path. It must be verified through the trusted Administrator allowlist and authenticated User_ID/session identity, not inferred from a Project Assignment role.
- Global Administrator bypass is narrow and separately logged.
- A user with Project_Role or Assigned_Role text equal to Administrator but without trusted global Administrator status receives only explicit Project Assignment permission grants.

## 5. Canonical module/action mapping

### 5.1 Module and Activity/Task/Sub Task actions

| Operation | Module key | Required action grant |
|---|---|---|
| Read Module/Activity/Task/Sub Task and schedule | WBS_Schedule | Can_View |
| Create Module | WBS_Schedule | Can_Create |
| Edit Module | WBS_Schedule | Can_Edit |
| Create Activity | WBS_Schedule | Can_Create |
| Edit Activity | WBS_Schedule | Can_Edit |
| Create Task | WBS_Schedule | Can_Create |
| Edit Task | WBS_Schedule | Can_Edit |
| Create Sub Task | WBS_Schedule | Can_Create |
| Edit Sub Task | WBS_Schedule | Can_Edit |
| Create dependency | WBS_Schedule | Can_Create |
| Edit dependency | WBS_Schedule | Can_Edit |
| Remove/disable dependency | WBS_Schedule | Can_Delete |
| Read Gantt, CPM, baseline and hierarchy data | WBS_Schedule | Can_View, plus section-specific permissions where data crosses modules |
| Capture/approve WBS schedule baseline | WBS_Schedule | Can_Approve |
| Import hierarchy data | WBS_Schedule | Can_Import |
| Export hierarchy data | WBS_Schedule | Can_Export |

### 5.2 Project lifecycle

| Operation | Module key | Required action grant |
|---|---|---|
| Read Project | Projects | Can_View |
| Create Project | Projects | Can_Create |
| Edit Project | Projects | Can_Edit |
| Archive Project | Projects | Can_Delete |
| Restore Project | Projects | Can_Delete |
| Permanent hard delete Project | Global Administrator only | No Project Can_Delete grant is sufficient |

Project archive currently uses `Projects.edit`; change it to the approved `Projects.Can_Delete` action. Archive/restore are separate API actions and separate audit events, but both use the existing Can_Delete Boolean. Do not add Can_Archive or Can_Restore columns without owner approval.

### 5.3 Module/Activity/Task/Sub Task lifecycle

| Operation | Module key | Required action grant |
|---|---|---|
| Archive Module/Activity/Task/Sub Task | WBS_Schedule | Can_Delete |
| Restore Module/Activity/Task/Sub Task | WBS_Schedule | Can_Delete |
| Permanent hard delete Module/Activity/Task/Sub Task | Global Administrator only | No Project Can_Delete grant is sufficient |

Hard delete remains strongly guarded by current and historical reference checks, audit, readback and rollback. Administrator status does not bypass data-integrity safeguards.

## 6. Endpoint adoption matrix

| Current endpoint/helper | Required target behavior |
|---|---|
| `apiSaveMainWbs` | WBS_Schedule.create/edit based on create vs update |
| `apiSaveActivity` | WBS_Schedule.create/edit; strict Module ancestry |
| `apiSaveSubActivity` | WBS_Schedule.create/edit; strict Activity ancestry |
| `apiSaveTask` | WBS_Schedule.create/edit; strict Task parent and User_ID assignment |
| `apiSaveExecutionDependency` | WBS_Schedule.create/edit/delete based on relationship operation |
| `apiGetProjectWbsAndSchedule` | WBS_Schedule.view; per-section permission filters for embedded data |
| `apiGetGanttAndBaselines` | WBS_Schedule.view; baseline/controls sections separately filtered |
| `apiCreateProjectBaseline` | WBS_Schedule.approve plus existing baseline workflow and Change Request gate |
| `apiSetWbsRecordArchived` | WBS_Schedule.delete (Can_Delete) for both archive and restore |
| `apiArchiveExecutionRecord` | WBS_Schedule.delete (Can_Delete) for both archive and restore |
| `apiDeleteWbsRecord` | Trusted global Administrator only; reference guards remain |
| `apiArchiveProject` | Projects.delete (Can_Delete), not Projects.edit |
| `apiSaveProjectWbsDepth` | Fixed compatibility no-op; no depth mutation; if retained, canonical WBS_Schedule.view or explicit deprecation policy |
| WBS/Gantt capability projections | Derive flags from same resolver; never from fixed role helper |

## 7. UI capability projections

The UI receives a capability projection derived from the same server resolver:
- `canViewWbs`
- `canCreateWbs`
- `canEditWbs`
- `canArchiveWbs`
- `canRestoreWbs`
- `canApproveWbs`
- `canImportWbs`
- `canExportWbs`
- `canHardDeleteWbs` (true only for trusted global Administrator, and only when the backend reference checks permit)

The UI must hide/disable controls when the projection is false, but the backend must re-resolve authorization for every operation. UI flags are not security controls.

The seven stored Booleans remain exactly as owner-approved. `canArchiveWbs` and `canRestoreWbs` are projections of `Can_Delete`; `canHardDeleteWbs` is a separate trusted Administrator check, not a Project grant.

## 8. Fail-closed error contract

| Condition | Required result |
|---|---|
| No active Project Assignment | Deny |
| Assignment_Status blank/unknown | Deny |
| Is_Active false/blank/unknown | Deny |
| Missing permission row | Deny |
| Duplicate permission rows | Deny and raise integrity diagnostic |
| Wrong Project_ID or Assignment_ID | Deny |
| Malformed Boolean | Deny |
| Project_Role/Assigned_Role implies privilege without grants | Deny |
| Legacy Role_Permissions row grants action | Ignore for target authorization |
| Permission revoked between UI load and write | Re-resolve under lock; deny |
| Can_Edit true but Can_Delete false | Edit permitted; archive/restore denied |
| Can_Delete true | Archive/restore permitted; permanent hard delete still denied to non-Administrator |
| Trusted Administrator hard delete with active references | Deny; integrity safeguards remain |

## 9. Migration and reconciliation requirements

Before switching runtime authorization:
1. Inventory all Users, Project_Assignments and Role_Permissions rows.
2. Diagnose identities as Valid, Incomplete, Ambiguous, Conflicting, Invalid or Historical.
3. Do not let diagnostic results grant access.
4. Create one deny-by-default permission row for each active Project Assignment and every canonical module.
5. Reconcile each grant explicitly; do not infer from Assigned_Role or Project_Role.
6. Duplicate or conflicting rows remain denied and quarantined.
7. Preserve revoked assignments and all-false permission history.
8. Test all seven actions, including archive/restore and hard delete.
9. Verify UI capability projections match backend outcomes.
10. Rehearse rollback of permission migration and audit history.

## 10. Required tests

Use Document 111 HIER-SEC-001 through HIER-SEC-017 and add:
- duplicate permission row for same Assignment_ID/Project_ID/Module_Name;
- missing row for one module while another module remains granted;
- Project_Role and Assigned_Role contain Administrator but no trusted global Admin identity;
- Can_Delete false blocks archive and restore even when Can_Edit true;
- Can_Delete true permits archive/restore but not hard delete;
- Projects archive requires Projects.Can_Delete;
- Module/Activity/Task/Sub Task archive requires WBS_Schedule.Can_Delete;
- hard delete is denied to every non-Administrator and still blocked for Administrator when references exist;
- UI capability flags match every API response and server denial.

## 11. Readiness

This contract resolves the intended permission mapping but does not resolve WBS-R-010 in source. The finding remains P0 until all listed endpoints/helpers use the approved resolver and the positive/negative permission tests pass in verified TEST.

No permission row, source code, schema, live data, TEST or production setting was changed or accessed. No runtime test or migration was executed.
