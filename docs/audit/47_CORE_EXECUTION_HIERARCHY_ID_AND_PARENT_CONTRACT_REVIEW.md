# 47 — Core Execution Hierarchy ID, Parent, and Migration Contract Review

## 1. Scope and safety

Read-only static review of the save/update and parent-resolution paths for Project → Module → Activity → Task → Sub-Task, the pure progress calculator, and the read-only schema audit.

Files reviewed: `Code.gs`, `Database.gs`, `ExecutionHierarchyProgress.gs`, `DatabaseSchemaAudit.gs`, and `DatabaseSchemaManifest.gs`.

No endpoint was invoked. No spreadsheet, ID, hierarchy record, dependency, baseline, audit entry, Script Property, or deployment was accessed or changed.

## 2. Current storage identity map

The current application storage is still legacy-named. The table-aware identity map is:

| Canonical entity | Current tab | Current primary ID | Parent reference(s) |
|---|---|---|---|
| Project | `Projects` | `Project_ID` | None |
| Module | `Main_WBS` | `Main_WBS_ID` | `Project_ID` |
| Activity | `Activities_Schedule` | `Activity_ID` | `Project_ID`, `Main_WBS_ID` |
| Task | `Sub_Activities` | `Sub_Activity_ID` | `Project_ID`, `Main_WBS_ID`, `Activity_ID` |
| Sub-Task | `Tasks` | `Task_ID` | `Project_ID`, `Main_WBS_ID`, `Activity_ID`, `Sub_Activity_ID`, `Parent_Type`, `Parent_ID` |

This mapping is intentionally table-aware. `Sub_Activity_ID` is the Task identity in the Task table; `Task_ID` is the Sub-Task identity in the Sub-Task table. The same legacy field name can mean a different entity in a different table. Never apply global text replacement or regenerate IDs.

Target tab/ID names remain a migration design, not an approved schema change. Proposed canonical IDs are Project_ID, Module_ID, Activity_ID, Task_ID, and Sub_Task_ID. Preserve existing values and all cross-module references through explicit table-specific adapters.

## 3. Save and update controls observed

### Module

`apiSaveMainWbs()`:

- Acquires a ScriptLock.
- Checks privileged project role, project assignment, and WBS permission.
- Resolves the existing Module by `Main_WBS_ID`; the shared ID lookup rejects duplicate matches.
- Verifies the Project exists and is not archived.
- Prevents ordinary editing of archived Modules.
- Checks nonblank Module name and validates numeric/progress/duration inputs through existing field helpers.
- Checks `WBS_Code` uniqueness within the Project for active Modules, including a post-generated-ID check on create.
- Uses the shared save/audit helper, which reads back the written record and compensates on failure.

### Activity

`apiSaveActivity()`:

- Acquires a ScriptLock and verifies permission before resolving a caller-supplied Activity ID.
- Uses duplicate-aware ID lookup and verifies Project ownership.
- Requires an existing Module parent in the same Project; archived parents are rejected by the ownership/parent checks.
- Prevents reparenting where downstream references make it unsafe.
- Validates predecessor references, project ownership, self-dependency and dependency cycles.
- Manages only its own hierarchy-created dependency rows and preserves separately managed dependency rows.
- Recalculates progress and compensates the Activity, dependencies, progress, and audit state if a later step fails.

### Task

`apiSaveSubActivity()` is the current Task save endpoint:

- Acquires a ScriptLock, checks privileged role and active Project, and resolves the Task by `Sub_Activity_ID`.
- Verifies the Task belongs to the supplied Project and is not archived.
- Requires an immediate Activity parent and resolves its Module ancestry.
- Prevents unsafe reparenting where downstream references exist.
- Preserves fields not exposed by the edit form, uses the shared save/audit helper, and recalculates progress with compensating rollback.

### Sub-Task

`apiSaveTask()` is the current Sub-Task save endpoint:

- Acquires a ScriptLock, checks privileged role and active Project, and resolves the Sub-Task by `Task_ID`.
- Verifies Project ownership and archive state.
- Accepts only `Parent_Type = SUB_ACTIVITY`; direct Module or Activity parents are rejected.
- Resolves the immediate Task parent and verifies Task → Activity → Module ancestry.
- Infers a legacy parent only when editing rows that predate explicit Parent_Type/Parent_ID fields.
- Prevents unsafe reparenting, preserves hidden fields, audits the write, and recalculates progress with compensating rollback.

### Shared ID and write helpers

- `findRecordRowById_()` rejects duplicate primary-ID matches instead of silently choosing the first row.
- `updateRecordById_()` independently rejects duplicate primary-ID matches and makes the primary key immutable.
- `insertRecordWithGeneratedId_()` generates the next available ID under a ScriptLock and checks the candidate against existing IDs. It verifies/compensates an append if the Sheets write throws.
- `saveRecordAndAuditUnderLock_()` requires the lock, verifies persisted after-images, writes the audit event, and attempts exact-image rollback if a later step fails.

These are important controls. Preserve them during API renaming and storage migration.

## 4. Parent and ancestry contract

The inspected shared resolver `resolveExecutionParent_()` applies these relationships:

- Module parent: the Module belongs to the same Project and is active.
- Activity parent: the Activity belongs to the same Project; its Module exists, belongs to the same Project, and is active.
- Task parent: the Task belongs to the same Project; its Activity and Module exist, belong to the same Project, are active, and the stored Module ancestry matches the Activity's Module.
- Sub-Task parent: only a Task parent is allowed. The Sub-Task stores the corresponding Module, Activity, and Task references plus `Parent_Type = SUB_ACTIVITY` and `Parent_ID = Sub_Activity_ID`.

`assertExecutionReparentSafe_()` checks relevant descendant, progress, Quality, Quality Acceptance, EVM, and Unified Action references before allowing reparenting. Do not bypass this check when introducing canonical API names or a new parent selector.

## 5. Progress calculation controls

`calculateExecutionHierarchyProgress_()` is a pure calculator and does not write to Sheets. It:

- Rejects missing or duplicate IDs in each supplied hierarchy set.
- Requires every supplied row's `Project_ID` to match the calculation Project.
- Requires each Activity to have a valid Module parent.
- Requires each Task to have a valid Activity parent and matching Module ancestry.
- Requires each Sub-Task to have exactly one immediate Task parent and consistent Module/Activity/Task ancestry.
- Rejects archived immediate parents.
- Keeps leaf reported progress separate from derived parent progress.
- Applies the selected weighting method and does not silently normalize manually approved sibling weights.

The caller's project-scoped input selection and archive filtering still need separate verification; the calculator only validates the rows it receives.

## 6. Existing diagnostic weakness — PMS-DB-003

The read-only `DatabaseSchemaAudit.gs` performs useful table/header and parent-chain checks, but its hierarchy diagnostics remain weaker than the progress calculator:

- It creates Module, Activity, and Task `Map` indexes without first rejecting blank or duplicate IDs. Duplicate keys silently overwrite an earlier row.
- It does not independently require nonblank/unique `Task_ID` for Sub-Tasks.
- It does not load the Projects table during the hierarchy audit and therefore does not prove that each Module's `Project_ID` is nonblank and references an existing Project.
- A Module with no descendants and a blank/invalid Project_ID may therefore escape the current parent-chain checks.
- The current read-only audit is also blocked by the manifest/fresh-initialization validator coupling already recorded as PMS-DB-001.

This extends, but does not create a duplicate of, **PMS-DB-003**. The diagnostic must validate every primary ID and Project foreign key before building maps, and it must report all defects without modifying data. It must remain separate from fresh-initialization authorization.

## 7. Contract issues already tracked; do not duplicate

- **PMS-DB-002:** current storage tab/ID mapping is not aligned to the canonical hierarchy.
- **PMS-DB-003:** read-only audit misses blank/duplicate hierarchy IDs and requires complete Project FK validation.
- **PMS-NAME-001:** legacy hierarchy IDs have table-specific meanings and must not be globally renamed.
- **PMS-NAME-002:** legacy API names and record-type tokens mismatch the canonical entity names.
- **PMS-DATA-003:** hierarchy Status request schemas are broad strings rather than explicit table-specific vocabularies.
- **PMS-DATA-008:** generic numeric coercion accepts values such as booleans/numeric strings in some paths; use strict field-specific parsers.
- **PMS-DB-001:** read-only diagnostics are coupled to fresh-initialization approval.
- **PMS-DOC-001:** canonical schema source documentation is absent at the manifest-declared path.

No additional confirmed save-path authorization bypass or parent-ownership defect was established in this focused static pass. This does not mean all historical records or all indirect callers are valid.

## 8. Canonical migration and adapter requirements

Before any tab or primary-ID migration:

1. Complete the field-level dictionary for Project, Module, Activity, Task, and Sub-Task, including type, null/blank behavior, enum, ownership, archive, and reparent rules.
2. Define canonical API endpoints and request/response fields while retaining legacy endpoint adapters for existing clients.
3. Use explicit table-specific mappings:
   - `Main_WBS_ID` → canonical `Module_ID` for Module identity and every Module FK.
   - `Sub_Activity_ID` → canonical `Task_ID` only when it is the Task primary key or Task FK.
   - `Task_ID` → canonical `Sub_Task_ID` only when it is the Sub-Task primary key.
   - `WBS_ID` and `Parent_Type` aliases must be mapped by source table and record type.
4. Inventory all references in Quality, Quality Acceptance, EVM, dependencies, baselines, progress, reports, archive/restore, export/import, and both HTML templates.
5. Create staging tables on an isolated TEST copy; preserve every current ID and legacy field until reconciliation passes.
6. Reconcile row counts, nonblank/unique IDs, Project FKs, parent ancestry, archive state, dependency cycles, external references, progress calculations, audit history, and EVM evidence.
7. Test create/update/reparent/archive/restore/delete/export/import and rollback paths using legacy and canonical API callers.
8. Cut over TEST only after backup/restore rehearsal and explicit approval. Production remains a separate decision.

## 9. Safety

No source code or database data was changed. This review does not authorize tab/header renaming, ID migration, endpoint removal, parent-field changes, data repair, fresh initialization, or production deployment. Zero-cost tools and a verified isolated TEST environment remain mandatory.
