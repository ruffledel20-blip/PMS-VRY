# 135 — WP-01 Change Set, Execution Editor and Canonical Storage Consumer Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source files:** `ChangeSet.gs`, `Code.gs`, `DatabaseSchemaManifest.gs`, `index.html`, `Presentation.html`  
**Related documents:** 103, 108, 109, 114–121, 129–134  
**Status:** Static source-consumer reconciliation  
**Safety:** Read-only source inspection. No application code, spreadsheet, Script Property, Apps Script project or deployment was changed or executed.

## 1. Purpose

This pass follows the canonical hierarchy references through the generic Change Set adapter and the two principal UI templates. It checks that the current physical storage names, typed relationships, editor payloads and delete guards are represented consistently before the canonical table migration is designed.

## 2. Change Set domain adapter

### Current physical bindings

`changeSetDomainConfig_` is still explicitly bound to the current physical schema:
- `scope` → `Main_WBS / Main_WBS_ID`
- `schedule` → `Activities_Schedule / Activity_ID`
- `cost` → Financial Monitoring
- `resources` → Team Workload
- risk, documents and quality → their current registries.

The generic adapter is intentionally conservative:
- Generic create is disabled.
- Updates are allowlisted to descriptive/administrative fields.
- Sequence, weights, quantities, dates, progress, status, dependency and workflow fields are blocked from generic updates.
- Record revision and project ownership are checked.
- Duplicate referenced IDs fail closed.
- Module deletion checks direct references across Activities, Progress, Weekly Reports, Module-level registries, Tasks, Sub-Tasks, Financial/Procurement/Workload, Quality, EVM evidence and Unified Actions.
- The adapter runs its reads, preflight, writes, audit and compensation under one Script Lock.

### Migration requirements

1. Keep Change Set's narrow field allowlists. Do not broaden them to support the canonical hierarchy migration.
2. Replace the current physical table/ID bindings only as part of the same controlled migration that moves the authoritative records.
3. Translate every delete/reference guard to the canonical tables and typed references. In particular, the present Module-delete guard enumerates current physical tables and fields; it must not be left pointing at legacy tables after cutover.
4. Preserve the legacy-to-canonical ID mapping and the domain discriminator in Change Set history. Equal raw IDs from different entity tables must never be treated as the same entity.
5. Preserve the existing revision, approval, audit, lock, before-image, read-back and rollback controls.
6. Add explicit tests that every current reference type blocks deletion and that the equivalent canonical reference type blocks deletion after migration.
7. Keep baseline, progress, dependency, allocation and workflow changes on dedicated domain APIs; generic Change Set must not become a back door around their validation.

No separate defect is raised against the current Change Set adapter. Its current-table binding is expected before migration; the migration plan must explicitly account for it.

## 3. Execution editor — current source and UI parity

### Backend source

Reviewed `apiSaveSubActivity`, `apiSaveTask`, `apiSaveExecutionDependency` and their supporting parent resolver in `Code.gs`.

Confirmed:
- Task records are stored in `Sub_Activities` with `Sub_Activity_ID`.
- Sub-Task records are stored in `Tasks` with `Task_ID`.
- A new Sub-Task must have immediate parent type `SUB_ACTIVITY`; direct Module and Activity parents are rejected.
- Parent ancestry is resolved server-side and the save record receives the resolved Project/Module/Activity/Task references.
- Existing legacy parent inference remains on update for compatibility, but invalid direct-parent relationships cannot be newly submitted.
- Sub-Task assignment fields include both `Assigned_To_User_ID` and `Assigned_To_Email`; the backend normalization persists both. The unresolved identity validation remains WBS-R-011.
- Child save recalculates Project progress under the same Script Lock and has rollback support if recalculation fails.
- Dependency changes are a separate API call, with their own lock, permission, cycle detection, duplicate checks, audit and compensation. This remains WBS-R-012, not a new finding.

### Two UI templates

`index.html` and `Presentation.html` contain matching execution editor behavior:
- Both offer Task creation under Activity and Sub-Task creation under Task.
- Both send Sub-Task assignment as `Assigned_To_Email` only; neither sends `Assigned_To_User_ID`.
- Both submit `Sequence` as an empty string in the common editor payload.
- Both save the child record first, then invoke the dependency endpoint separately.
- Both present an explicit warning if the record was saved but the dependency update failed.
- Both use the same legacy parent fallback in the tree renderer for records without `Parent_Type`.

The UI parity is useful, but the two templates are duplicated implementations. The future drawer conversion must preserve behavioral parity and add automated parity checks so one template cannot silently drift.

### Reconciliation with existing findings

- Email-only assignment payload remains WBS-R-011.
- Separate child/dependency transactions remain WBS-R-012.
- Empty Sequence payload and current normalization/ordering rules remain WBS-R-013.
- Legacy direct-parent rendering compatibility remains WBS-R-026.
- Existing dependency cycle/duplicate/ownership protections must be retained.
- No duplicate finding is created for these known issues.

## 4. Canonical manifest and runtime projection

The current `DatabaseSchemaManifest.gs` explicitly records both:
- the required target mapping (`Modules`, `Activities`, `Tasks`, `Sub_Tasks`); and
- the current internal mapping (`Main_WBS`, `Activities_Schedule`, `Sub_Activities`, `Tasks`).

It marks storage alignment as PENDING and the manifest as not authoritative for fresh initialization. This is a deliberate migration warning, not permission to initialize or mutate a database.

The same manifest already contains typed execution-node fields in certain target-domain structures, including Quality Acceptance and EVM Evidence. Their presence does not prove that all execution records, API writers, readers, UI forms, reports or migrations use one shared typed-node contract.

Target requirements:
- Maintain one canonical hierarchy mapping source and generate the Apps Script runtime projection deterministically.
- Treat the physical table name plus primary key as the entity identity; never infer entity type from an ID string alone.
- Retain legacy IDs and explicit mapping records through migration.
- Migrate all readers and writers as a coordinated cutover, including Change Set, dependencies, progress, Gantt/CPM, baselines, Quality, EVM, reporting, export, import, backup/restore and audit.
- Keep the target hierarchy rule: Project → Module → Activity → Task → Sub Task, with Task and Sub Task optional only where permitted by the canonical rules.
- Do not interpret a future target header in the manifest as evidence that the live database already has that field.

## 5. UI/reporting consumer implications

Both templates render the same physical hierarchy and use the same current IDs. Their Gantt and hierarchy exports use the existing legacy names and levels. The migration therefore needs a consumer inventory for:
- tree rendering and expand/collapse;
- parent selectors and child editors;
- dependency predecessor selectors;
- Gantt and baseline comparisons;
- progress logs and weekly report forms;
- hierarchy CSV/HTML exports;
- procurement, financial, workload, risk and issue Module references;
- generated client presentation content.

The future shared drawer framework should consume canonical API view models rather than repeat physical storage field names in each form.

## 6. WP-01 status

This pass confirms that the Change Set adapter is conservative today but remains tied to current physical tables, and that both UI templates share the same known execution-editor gaps. No new WBS-R finding is raised; existing WBS-R-011, -012, -013 and -026 remain the authoritative records.

WP-01 remains open. Outstanding closure work includes the complete typed field dictionary, complete reader/writer/caller matrix, canonical schema source and deterministic generator, resolution of all approved decision-register entries, environment isolation verification, offline migration/contract tests, and a controlled TEST migration/rollback rehearsal.

No source code or manifest was modified. No Apps Script function was executed. No spreadsheet data, TEST resource or Production resource was accessed or modified.