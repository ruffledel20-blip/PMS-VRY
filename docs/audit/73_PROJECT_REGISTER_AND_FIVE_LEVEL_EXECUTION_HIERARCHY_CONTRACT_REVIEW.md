# 73 — Project Register and Five-Level Execution Hierarchy Contract Review — Pass 1

**Branch:** `audit/repository-review`  
**Review type:** Read-only schema, save/read API, hierarchy, progress, archive and caller trace  
**Status:** Project and execution hierarchy first semantic pass completed; live spreadsheet rows and deployed runtime remain unverified.

## 1. Scope and method

Reviewed the runtime schema projection, central database access/registry, Project and execution save/read/lifecycle paths, pure execution progress calculator, current UI callers, and prior hierarchy/owner-decision evidence.

Primary source files:
- `DatabaseSchemaManifest.gs`
- `Database.gs`
- `Code.gs`
- `ExecutionHierarchyProgress.gs`
- `index.html`
- Prior audit documents 47, 53, 55, 60–67, 69, 72

This is static source inspection only. No Google Sheet, Project, hierarchy row, user assignment, Script Property, trigger, deployed application, export, import or backup was accessed or changed. No Apps Script function or browser workflow was executed.

## 2. Canonical hierarchy and current physical storage

The canonical business hierarchy is:

**Project → Module → Activity → Task → Sub-Task**

Current physical storage remains legacy-named:

| Canonical entity | Current sheet | Current primary ID | Parent relationship |
|---|---|---|---|
| Project | Projects | Project_ID | None |
| Module | Main_WBS | Main_WBS_ID | Project_ID |
| Activity | Activities_Schedule | Activity_ID | Project_ID + Main_WBS_ID |
| Task | Sub_Activities | Sub_Activity_ID | Project_ID + Main_WBS_ID + Activity_ID |
| Sub-Task | Tasks | Task_ID | Project_ID + Main_WBS_ID + Activity_ID + Sub_Activity_ID; Parent_Type/Parent_ID |

The manifest's intended target storage names remain Projects, Modules, Activities, Tasks and Sub_Tasks, with canonical IDs Project_ID, Module_ID, Activity_ID, Task_ID and Sub_Task_ID. Storage alignment remains PENDING and the manifest is not authoritative for fresh initialization.

**Critical legacy collision:** `Sub_Activity_ID` identifies a Task in the current `Sub_Activities` sheet, while `Task_ID` identifies a Sub-Task in the current `Tasks` sheet. Never globally rename either field or regenerate IDs. Any canonical mapping must be table- and relationship-specific.

## 3. Project Register contract

### 3.1 Current Project fields

The manifest declares 27 Project fields:

- Identity and descriptive: `Project_ID`, `Project_Name`, `Client`, `Project_Description`, `Project_Category`, `Project_Location`, `Remarks`.
- Ownership/team: `Project_Manager`, `Project_Team`.
- Commercial: `Contract_Value`, `Approved_Budget`, `Currency`.
- Dates: `Contract_Start_Date`, `Contract_Completion_Date`, `Actual_Start_Date`, `Forecast_Completion_Date`, `Actual_Completion_Date`.
- Progress/configuration: `Progress_Method`, `WBS_Hierarchy_Depth`, `Overall_Planned_Progress`, `Overall_Actual_Progress`.
- State: `Project_Status`, `Project_Health`, `Priority`, `Is_Archived`.
- Audit timestamps: `Created_At`, `Updated_At`.

### 3.2 Save-path controls observed

`apiCreateProject()`:
- Acquires a ScriptLock and checks Projects:create.
- Requires a nonblank Project_Name; Client is captured but is not required by this server path (the UI may impose its own requirement).
- Rejects an explicitly supplied duplicate Project_ID; otherwise generates an ID.
- Validates nonnegative Contract_Value and Approved_Budget and progress values in 0–100.
- Defaults Category, Currency, Progress_Method, WBS depth, status, health and priority.
- Creates a creator Project_Assignment and a Project audit event.
- Attempts compensating cleanup if assignment/audit creation fails.

`apiUpdateProject()`:
- Acquires a ScriptLock, checks Projects:edit and resolves the Project through duplicate-aware ID lookup.
- Uses an allowlist of editable fields and validates Project_Status, monetary values and overall progress.
- Updates Updated_At and uses the shared save/audit helper.
- Does not visibly reject an archived Project. The Project Register exposes Edit for archived rows shown to privileged users. This is already recorded as an unresolved archive/edit policy in Document 61, not reclassified here as a defect.

`apiArchiveProject()`:
- Uses a dedicated soft-archive/restore workflow, stores Is_Archived and Project_Status, preserves hierarchy records and records audit history.
- Uses JavaScript truthiness for archiveFlag rather than requiring an actual Boolean; this remains PMS-DATA-020.

### 3.3 Existing Project data-contract findings retained

- **PMS-DATA-018:** WBS_Hierarchy_Depth coercion/clamping; Currency free text/default USD; Progress_Method, Project_Health and Priority lack complete strict field-specific allowlists; monetary scale/rounding incomplete.
- **PMS-DATA-019:** Project creation writes date-only values to timestamp-semantic Created_At, Assigned_At and Assignment_Date fields.
- **PMS-DATA-020:** archiveFlag is not strictly Boolean-validated.
- **PMS-DB-002:** physical hierarchy storage is not aligned with canonical target tables/IDs.
- **PMS-NAME-001/002/003:** table-aware legacy IDs, endpoint names and cross-module hierarchy fields require explicit adapters.

Project_Manager, Project_Team, Responsible_Team_Lead and Responsible_Person require a deliberate distinction between a User reference, an email snapshot, and free-text display value. Do not assume these are interchangeable or silently turn text into foreign keys.

## 4. Five-level save and parent-validation paths

### 4.1 Module — `apiSaveMainWbs()`

Observed controls:
- ScriptLock and privileged project/WBS authorization.
- Resolves updates by Main_WBS_ID and verifies Project ownership.
- Requires active Project and nonblank Module_Name.
- Rejects ordinary edits to archived Modules.
- Enforces active Module WBS_Code uniqueness within the Project, case-insensitively.
- Preserves hidden fields from the existing row during edit.
- Writes Module identity, Project_ID, WBS metadata, sequence, weight, schedule, progress, status and archive state through the shared save/audit helper.

Existing weakness retained: Sequence uses `Number(payload.Sequence) || 0`, so fractions/coercible values may pass and invalid/falsy values become zero (**PMS-DATA-017**).

### 4.2 Activity — `apiSaveActivity()`

Observed controls:
- ScriptLock, permission check and duplicate-aware Activity ID lookup.
- Existing record Project ownership and archive checks.
- Requires a same-Project active Module parent; Activity must not be orphaned.
- Reparenting invokes descendant/reference safety checks.
- Predecessor validation checks Project ownership, archive/self-reference and dependency graph safety.
- Preserves fields not exposed by the current edit form.
- Saves/audits, recalculates progress and uses compensating rollback for related writes.

Activity's legacy dependency fields and Schedule_Dependencies rows must remain reconciled through their existing compatibility rules. Do not remove one merely because another representation exists.

### 4.3 Task — `apiSaveSubActivity()`

The legacy endpoint name is not the canonical entity name. It currently saves a Task into `Sub_Activities`, with primary ID `Sub_Activity_ID`.

Observed controls:
- ScriptLock, privileged WBS role and active Project.
- Duplicate-aware Task ID lookup, Project ownership and archive check.
- Requires an immediate Activity parent.
- Resolves and persists Module + Activity ancestry.
- Prevents unsafe reparenting where downstream records reference the Task.
- Normalizes name, code, sequence, responsible person, unit, quantity, weight, schedule, progress and status.
- Preserves legacy fields and recalculates progress with rollback.

### 4.4 Sub-Task — `apiSaveTask()`

The legacy endpoint name saves a Sub-Task into the current `Tasks` sheet, primary ID `Task_ID`.

Observed controls:
- ScriptLock, privileged WBS role and active Project.
- Duplicate-aware Sub-Task ID lookup, Project ownership and archive check.
- Requires `Parent_Type = SUB_ACTIVITY`, the legacy token for an immediate Task parent. Direct Module or Activity parents are rejected.
- Resolves the Task → Activity → Module ancestry and stores all denormalized parent keys.
- Supports explicit Parent_Type/Parent_ID and a legacy inference adapter for older records.
- Prevents unsafe reparenting, saves/audits and recalculates progress with rollback.

These controls are valuable and must be retained when canonical endpoint names and request fields are introduced.

### 4.5 Shared parent resolver and reparent safety

The shared resolver verifies same-Project ownership and active parents at each level. The parent chain is not accepted merely because the caller supplies matching redundant IDs. It resolves the immediate parent, derives ancestors and validates consistency.

Reparent safety checks descendants and cross-module references such as progress, Quality, Quality Acceptance, EVM and Unified Actions. Any future hierarchy selector, canonical API or migration adapter must reuse this protection rather than reimplement a weaker local check.

## 5. Progress calculation and approved reporting policy

### 5.1 Existing pure calculator

`calculateExecutionHierarchyProgress_()` is a pure function; it does not write to Sheets. It:
- Rejects missing/duplicate IDs in each supplied entity set.
- Requires every supplied row to belong to the requested Project.
- Validates Activity → Module, Task → Activity → Module and Sub-Task → Task → Activity → Module ancestry.
- Rejects missing/inconsistent parent references and archived immediate parents.
- Keeps leaf reported progress separate from calculated parent progress.
- Supports Approved Activity Weights, Manually Approved WBS Weights, Quantity-Based Accomplishment, Accepted Quantity-Based Accomplishment and Duration-Based Weighting.
- Requires manually approved sibling weights to total 100% within tolerance; it does not silently normalize them.
- Derives parent progress from immediate children and returns explicit update sets.

The calculator validates only the rows passed to it. Its caller must supply a complete and correctly filtered Project hierarchy. The current API reader filters active records by Project before invoking the relevant calculations.

### 5.2 H-DEC-11 is approved but current Team Member reporting remains Activity-only

Document 67 approved that Team Members report at the lowest applicable execution node: Sub-Task when present, otherwise Task, otherwise Activity. Parent progress is rolled up; submissions, approvals and calculated progress remain distinct; legacy Activity-level Progress Logs remain supported.

The current Progress Log implementation remains Activity-only:
- UI payload includes Module and Activity scope, not Task/Sub-Task execution-node references.
- `apiSaveProgressLog()` and `apiReviewProgressLog()` use Activity scope.
- Team Members can submit/edit their own Submitted logs but cannot approve/apply them.
- Only privileged users can apply approved logs to the Activity schedule.
- An Activity with active Tasks or direct Sub-Tasks is rejected for Activity-level schedule synchronization.
- Task/Sub-Task save endpoints require privileged WBS roles and are not a Team Member child-progress submission workflow.

This is a confirmed implementation gap against the approved H-DEC-11 business policy, not an unresolved owner decision.

**New finding: PMS-REL-006 — approved Task/Sub-Task Team Member progress reporting is not represented in the Progress Log contract.**

Required design:
1. Add a versioned execution-node reference contract (node type + opaque node ID) for Activity, Task and Sub-Task, with legacy Activity fields/adapters preserved.
2. Enforce the lowest-applicable-node rule server-side; prevent reporting against a parent where active lower-level children exist.
3. Resolve and validate the complete Project ancestry; reject archived, missing, duplicate or foreign-Project nodes.
4. Keep submission, review/approval, evidence and application of progress separate.
5. Apply the Project's configured progress method and approved weight/quantity/unit contract. Do not assume simple averaging or treat missing denominators as zero.
6. Roll up parent progress from children without double-counting.
7. Preserve historical Activity Progress Logs; do not infer or fabricate child references.
8. Add Team Member read/write scoping to the assigned execution node and preserve reviewer separation.
9. Design and test both HTML templates and all readers/reports/exports before any source or schema change.

No implementation or schema change is authorized by recording this requirement.

## 6. Project_Role / Assigned_Role owner decision applied

Document 72 records the owner's definitions:
- `Assigned_Role` is the application module/function access role.
- `Project_Role` is the person's role within the Project.

The current source conflicts with that separation:
- `apiCreateProject()` creates the creator assignment with both fields set to `ctx.role`.
- `syncUserProjectAssignments_()` derives one role from the user's global `Role_Name/Role_ID` and writes it into both fields on new and existing active assignments.
- `apiUpdateUser()` profile/role synchronization also writes the global role into both fields for active assignments.
- The User Administration UI does not expose a separate per-Project Project_Role value in the reviewed caller paths.

**New finding: PMS-DATA-021 — assignment synchronization overwrites Project_Role with the application access role.**

This is now a confirmed source-level semantic conflict with the owner-approved definition, not an unresolved policy question.

Required correction design:
1. Assigned_Role must be derived from the approved application access-role source and validated against the existing controlled system-role vocabulary.
2. Project_Role must be a separate Project-scoped value, independently captured and preserved during application role/email changes.
3. A global role update must not rewrite Project_Role. A Project_Role update must not alter Assigned_Role.
4. Project creation must not silently invent a project function from the creator's application role. Use an explicit Project_Role input/default only after the UI and business default are documented; otherwise preserve blank/unset as an explicit state.
5. Existing assignment rows require read-only inventory and owner-approved mappings before any correction. Do not bulk replace historical Project_Role values.
6. Project team views and reports should display Project_Role; authorization must use Assigned_Role and server-side Role_Permissions ceilings.
7. Assignment change audit must capture the two fields independently.

The owner decision does not authorize code or row updates. Any implementation requires isolated TEST, backup/restore, regression tests and explicit approval.

## 7. Assignment and Task assignee references

- Project_Assignments is lifecycle history; deactivation and reactivation preserve prior rows, and hard deletion is restricted where assignment history exists.
- PMS-SEC-003 remains open: some assignment readers/writers match User_ID OR email. The authoritative rule is populated User_ID first; email fallback only for blank legacy User_ID with unique resolution; conflicting identity fails closed.
- Sub-Task schema and server normalization support `Assigned_To_User_ID` and `Assigned_To_Email`. The current dynamic form has an Assignee Email field; the reviewed index.html caller does not send Assigned_To_User_ID. This is a UI/server contract parity item. Do not infer a user identity from free text without unique resolution.
- Keep `Project_Role` (project function), `Assigned_Role` (application access), `Assigned_To_User_ID` (Sub-Task assignee identity) and `Assigned_To_Email` (legacy/contact snapshot) semantically distinct.

## 8. Archive, restore and deletion

Observed lifecycle controls:
- Project archive is soft-delete; hierarchy rows and IDs remain stored.
- Module archive blocks while active Activity/Task/Sub-Task descendants exist.
- Activity archive blocks while active Task/Sub-Task descendants exist.
- Task archive blocks while active Sub-Tasks exist.
- Archive checks governed cross-module references, including Progress, Quality, Quality Acceptance, EVM, Dependencies and Unified Actions; ambiguous/missing Project ownership blocks rather than being ignored.
- Restore resolves and validates the parent chain and stored ancestry before clearing archive state.
- Hard deletion uses Change Set cross-module deletion safety checks; Activity/Module deletion recalculates Project progress and attempts rollback if roll-up fails.
- PMS-DATA-020 remains open for strict Boolean archiveFlag validation.
- Project edit while archived remains an owner policy/lifecycle question documented in Document 61.

No archive, restore or delete operation was executed.

## 9. Findings retained and new findings

Existing findings remain open unless explicitly resolved elsewhere:
- PMS-DB-001 / PMS-DB-002 / PMS-DB-003
- PMS-NAME-001 / PMS-NAME-002 / PMS-NAME-003
- PMS-DATA-003 / PMS-DATA-008 / PMS-DATA-014 / PMS-DATA-015 / PMS-DATA-016 / PMS-DATA-017 / PMS-DATA-018 / PMS-DATA-019 / PMS-DATA-020
- PMS-SEC-003 and PMS-AUDIT-002
- PMS-REL-004 / PMS-REL-005
- P0-D-03 is RESOLVED by Document 72.

New findings for central register:
- **PMS-DATA-021:** Project_Role is overwritten with application access role by assignment synchronization and project creation.
- **PMS-REL-006:** approved Task/Sub-Task Team Member progress reporting is not represented in the current Activity-only Progress Log contract.

## 10. Static acceptance tests required

1. Project_ID and each hierarchy primary ID are nonblank, unique and immutable.
2. Every hierarchy row resolves to one existing Project.
3. Every Module/Activity/Task/Sub-Task immediate parent and full ancestry is correct and same-Project.
4. Duplicate/missing IDs and foreign keys fail read-only diagnostics before any Map index is built.
5. Sub-Task Parent_Type/Parent_ID matches the immediate Task and legacy inference is limited to documented historical rows.
6. Reparenting checks all descendant and cross-module references before write.
7. All five progress methods validate correct field families, weights, quantities, units and denominators.
8. Parent progress is derived from immediate children; no parent/child double-counting.
9. H-DEC-11 lowest-applicable-node policy is enforced for Team Member progress submissions.
10. Submission, approval and applied/calculated progress remain separate; legacy Activity logs remain readable.
11. Project_Role and Assigned_Role can be independently created/updated; global access-role change never rewrites Project_Role.
12. Project team display uses Project_Role; permission evaluation uses Assigned_Role and Role_Permissions, never Project_Role.
13. Sub-Task assignee User_ID/email identity resolves uniquely and consistently.
14. Archive/restore/delete preserve governed references, audit and rollback behavior; archive flags require strict Booleans.
15. Project create/assignment timestamp fields follow explicit date-only versus instant semantics.
16. Both HTML templates and all API/read/report/export callers retain backward compatibility through versioned adapters.

## 11. Status and next phase

- Project Register and five-level hierarchy: first semantic source pass completed.
- Save/parent validation and progress calculation: substantial source safeguards confirmed.
- Project_Role/Assigned_Role source conflict and H-DEC-11 implementation gap: recorded for central findings reconciliation.
- Live data validity, actual Project_Role vocabulary, assignment rows, child assignee identity quality, deployed behavior, and TEST workflow: **NOT VERIFIED**.
- No application source, spreadsheet, Script Property, trigger, deployment, branch setting, or production configuration changed.

**Next review:** Schedule dependencies, Project calendars, baselines and change-controlled schedule relationships. At the next holistic checkpoint, reconcile Documents 71–73, the central findings register, approved decisions and modernization roadmap before moving into another major workstream.
