# 58 — P0 Execution Hierarchy Save API and Parent-Ancestry Source Trace

**Branch:** `audit/repository-review`  
**Source files:** `Code.gs`, `Database.gs`, `DatabaseSchemaManifest.gs`, `ExecutionHierarchyProgress.gs`, `index.html`, `Presentation.html`  
**Related documents:** 07–10, 12–20, 30–31, 43, 47–48, 50–53, 55  
**Review type:** Read-only static source trace  
**Status:** Partial source map; not a complete UI/report/export/restore caller census.

## 1. Canonical hierarchy versus current storage

| Canonical entity | Save API | Current table | Current key | ID generator pattern observed |
|---|---|---|---|---|
| Project | Project save path (separate trace required) | Projects | Project_ID | Not mapped in this document |
| Module | `apiSaveMainWbs` | Main_WBS | Main_WBS_ID | MWBS prefix, 3-digit suffix |
| Activity | `apiSaveActivity` | Activities_Schedule | Activity_ID | ACT prefix, 4-digit suffix |
| Task | `apiSaveSubActivity` | Sub_Activities | Sub_Activity_ID | SAC prefix, 4-digit suffix |
| Sub-Task | `apiSaveTask` | Tasks | Task_ID | TSK prefix, 4-digit suffix |

**Important:** Generated prefixes are implementation details, not the canonical ID type. IDs should remain opaque strings. Do not infer entity identity from a prefix or globally rename physical fields.

## 2. Module save path — `apiSaveMainWbs`

Observed source behavior:
- Acquires ScriptLock unless caller already owns it.
- Requires privileged WBS role and project-scoped authorization.
- Resolves update target by `Main_WBS_ID`; rejects missing ID target, foreign Project ownership, archived Module, and archived Project.
- Requires Project_ID and nonblank Module_Name.
- Preserves fields not exposed by the current edit form.
- Stores `WBS_Level: 1`, `WBS_Type: 'Module'`, blank `Parent_WBS_ID`, and Project_ID.
- Stores Module-specific name/description, responsible team lead, WBS weight, baseline/actual dates and durations, progress, status, archive flag, and remarks.
- Uses `Sequence: Number(payload.Sequence) || 0`; fractions/numeric coercion and invalid-to-zero fallback remain the previously recorded PMS-DATA-017 concern.
- Module code uniqueness is Project-scoped, case-insensitive, and excludes archived Modules. The create path performs a post-generation uniqueness check through the save helper callback.
- Writes through `saveRecordAndAuditUnderLock_`; record/audit helper dependencies and generated-ID integrity remain covered by prior database review.

**Contract:** Module belongs directly to one Project. Current storage ID is `Main_WBS_ID`; target canonical ID is `Module_ID`.

## 3. Activity save path — `apiSaveActivity`

Observed source behavior:
- Uses ScriptLock; verifies schedule activity permission, project assignment, and owner-specific restrictions for Project Team Members.
- Resolves existing Activity by Activity_ID; rejects missing/foreign/archived records.
- Requires active Project, nonblank Activity_Name, and a valid active Module in the same Project.
- Explicitly rejects missing Module parent; Activities belong directly to Module.
- Reparenting is blocked while governed references exist.
- Optional predecessor must resolve to an active Activity in the same Project; self-dependency and cycles are rejected.
- Dependency type is normalized to FS/SS/FF/SF; lag/lead must be a whole number of working days.
- Numeric inputs include nonnegative Activity_Weight/quantities/duration and 0–100 progress; date fields are trimmed but strict real-date parsing is not consistently enforced.
- Status is trimmed/defaulted to Not Started; no entity-specific server allowlist was found in this save path.
- Writes Activity to Activities_Schedule, then synchronizes the Activity form's managed single-predecessor relationship in Schedule_Dependencies.
- Existing independently managed CPM relationships are preserved; only the form-owned legacy relationship is updated/deactivated.
- Recalculates project progress.
- Record/dependency/progress writes share a compensation boundary; audit failure also triggers compensation of Activity, dependency and progress state.
- Returns `{ success, activity, rollSummary }`.

**Important relationship distinction:** Activity's legacy `Predecessor_ID` and the normalized Schedule_Dependencies table are coordinated but not interchangeable with every separately managed CPM dependency.

## 4. Task save path — `apiSaveSubActivity`

Observed source behavior:
- Requires privileged WBS role, active Project, and same-Project ownership.
- Current Task record is stored in `Sub_Activities` and identified by `Sub_Activity_ID`.
- Resolves parent through `resolveExecutionParent_('ACTIVITY', Activity_ID, Project_ID)`.
- Parent Activity and its Module must exist, be active, and belong to the same Project; Activity.Module ancestry is verified.
- Reparenting is blocked when governed child/cross-module references exist.
- Maps legacy fields into normalized generic names: Sub_Activity_Name → Name, Sub_Activity_Code → Code, Activity_Weight → Weight.
- Writes inherited ancestry including Project_ID, Main_WBS_ID and Activity_ID; storage table does not declare Parent_Type/Parent_ID fields in the manifest, so returned generic ancestry extras are not physical Task columns.
- Sequence is optional in payload; absent value is stored blank. If supplied, current generic Number coercion accepts fractions and Boolean/numeric-string coercion risks remain.
- Quantities, weight, durations are nonnegative generic numbers; progress 0–100; no strict date-only parser or entity-specific status allowlist is applied here.
- Preserves omitted edit fields and legacy reported-progress values through `preserveExecutionFields_`.
- Uses `saveRecordAndAuditUnderLock_`, then recalculates project progress; recalculation failure invokes compensating restoration.

**Canonical meaning:** This API creates/updates Task, not Sub-Task. Its legacy function name and ID field must remain behind a compatibility adapter until all callers migrate.

## 5. Sub-Task save path — `apiSaveTask`

Observed source behavior:
- Requires privileged WBS role, active Project, and same-Project ownership.
- Current Sub-Task record is stored in `Tasks` and identified by `Task_ID`.
- Parent type is resolved from explicit payload, existing stored Parent_Type, or legacy ancestry fields.
- Only `Parent_Type === 'SUB_ACTIVITY'` is accepted. Direct Module and Activity parents are explicitly rejected.
- Parent_ID resolves to a Task row in `Sub_Activities`; resolver validates same Project, active Task, active Activity, active Module, and exact ancestry.
- Legacy `Sub_Activity_ID` is the Task parent FK; `Parent_Type/Parent_ID` also store explicit legacy discriminator/reference.
- Existing Task parent and denormalized ancestry are compared; reparenting is blocked while governed references exist.
- Maps Task_Weight to generic Weight and preserves Assigned_To_User_ID and Assigned_To_Email.
- Writes denormalized Project_ID, Main_WBS_ID, Activity_ID and Sub_Activity_ID ancestry.
- Sequence is optional and blank when omitted; generic Number coercion if supplied.
- Quantities, weight and durations are nonnegative generic numbers; progress 0–100; no strict date-only parser or entity-specific status allowlist is applied in this save path.
- Preserves omitted fields in edit mode; uses `saveRecordAndAuditUnderLock_` then recalculates project progress with compensation on failure.

**Canonical meaning:** This API creates/updates Sub-Task, not Task. The physical Tasks table and Task_ID are legacy naming and must not be renamed without a complete migration.

## 6. Parent resolver and reparent invariants

`resolveExecutionParent_` maps:
- `MAIN_WBS` → Main_WBS row; returns Project + Module ancestry.
- `ACTIVITY` → Activity row; verifies its Module exists, is active and belongs to same Project.
- `SUB_ACTIVITY` → Task row in Sub_Activities; verifies Activity and Module ancestry and same Project.

The helper supports three parent types for compatibility. The Sub-Task save API imposes the stricter rule that only SUB_ACTIVITY (canonical Task) may be its immediate parent.

Reparent safety checks scan dependent rows:
- Activity references in Task, Sub-Task, Progress Updates, Quality, Quality Acceptance, NCR, EVM evidence, and Unified Actions.
- Task references in Sub-Task, Progress Updates, Quality, Quality Acceptance, NCR, EVM evidence, and Unified Actions.
- Sub-Task references in Progress Updates, Quality, Quality Acceptance, NCR, EVM evidence, and Unified Actions.
- Matching references with missing/foreign Project ownership block reparenting; references are not silently ignored.

## 7. Dependency node resolution

`findExecutionScheduleNode_` searches Activity, Task (`Sub_Activities`), and Sub-Task (`Tasks`) IDs across the three tables and requires exactly one matching row. It then verifies project ownership and non-archived state.

`apiSaveExecutionDependency`:
- Requires project-scoped dependency create or edit permission before node lookup.
- Rejects self-dependency, Activity successor (Activity dependency remains managed by Activity editor), invalid dependency types/lag, cycles, duplicate active pair, and overwriting a relationship owned by another workflow.
- Manages only the execution-hierarchy-owned relationship marker `Linked via Execution Hierarchy`; separately managed relationships remain intact.
- Audits and compensates dependency changes on failure.

## 8. Archive/restore contract

`apiArchiveExecutionRecord` uses legacy record tokens:
- `SUB_ACTIVITY` → Task in Sub_Activities / Sub_Activity_ID.
- `TASK` → Sub-Task in Tasks / Task_ID.

Archive blocks active child Tasks when archiving a Task; checks cross-module references, Quality, Quality Acceptance, EVM evidence, Unified Actions and active dependencies; validates every matched reference has same Project ownership.

Restore reconstructs ancestry from the current parent and rejects stored ancestry conflicts. Restoring a Task resolves Activity → Module; restoring a Sub-Task resolves its legacy parent discriminator and checks every stored ancestry field against the resolved parent.

Do not replace legacy archive tokens with canonical names until all UI, API, import, report and external callers are inventoried and an explicit compatibility adapter is ready.

## 9. Source-level gaps and owner decisions

1. **PMS-DATA-014 / 017:** Sequence and child numeric normalization remains permissive. No change until field-specific semantic decisions and tests exist.
2. **PMS-DATA-015:** Module, Activity, Task, Sub-Task status values are not all enforced by entity-specific server allowlists in these save paths.
3. **PMS-DATA-016:** Date-only strings are trimmed, not uniformly validated as real YYYY-MM-DD dates.
4. **H-DEC-01:** Task/Sub-Task Sequence has no UI input and blank is persisted; Module Sequence coerces to zero. Owner decision still required.
5. **Legacy terminology:** `apiSaveMainWbs`, `apiSaveSubActivity`, `apiSaveTask`, `SUB_ACTIVITY`, `TASK`, `Main_WBS_ID`, `Sub_Activity_ID`, `Task_ID` intentionally remain legacy names in existing contracts. Add canonical adapters, do not globally replace.
6. **Global ID collision scope:** dependency node resolver rejects a same ID appearing in multiple hierarchy tables, but generated prefixes are not a substitute for explicit per-table primary-key uniqueness checks in the database diagnostic.

No new independent defect is opened by this source trace. Existing data-contract findings are strengthened by exact save-path evidence.

## 10. Static acceptance tests to add later

1. Module save maps to Main_WBS/Main_WBS_ID and requires an active Project.
2. Activity save maps to Activities_Schedule/Activity_ID and requires active same-Project Module parent.
3. Task save maps to Sub_Activities/Sub_Activity_ID and requires active same-Project Activity parent plus Module ancestry.
4. Sub-Task save maps to Tasks/Task_ID and requires legacy SUB_ACTIVITY parent resolving to Task; direct Activity/Module parent fails.
5. Every denormalized parent ID agrees with the immediate-parent chain and Project_ID.
6. Archived parent or archived Project rejects child creation/update.
7. Reparent is blocked when governed references exist or have missing/foreign Project ownership.
8. Dependency node ID ambiguity across hierarchy tables is rejected.
9. Activity-managed predecessor updates preserve separately managed CPM relationships.
10. Save, dependency, progress roll-up and audit failures retain existing compensation behavior.
11. Sequence, date, numeric and status parity tests are added only after owner decisions.
12. Legacy endpoint names and record tokens map through explicit compatibility adapters; no global string replacement.

## 11. Next work

1. Trace UI callers in both `index.html` and `Presentation.html` to each save API and dependency API, including edit-mode field population and save ordering.
2. Trace progress engine readers/writers for Project/Module/Activity/Task/Sub-Task fields.
3. Trace reports, exports, backups/imports, archive/restore/delete and quality/EVM cross-module field references.
4. Complete Project save path and the canonical source-manifest authority review.
5. Then finalize offline Node static tests. Do not execute Apps Script runtime or database operations until TEST identity and explicit approval are verified.

No user action is required now. No application code, spreadsheet, Script Properties, trigger, deployment, or production configuration changed.
