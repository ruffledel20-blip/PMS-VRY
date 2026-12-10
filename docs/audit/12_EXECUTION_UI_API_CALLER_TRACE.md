# PMS-VRY Execution Hierarchy UI-to-API Caller Trace

**Reviewed ref:** `audit/repository-review`  
**Method:** Static caller tracing in `index.html`, `Presentation.html`, `Security.gs`, and `Code.gs`. No UI was executed and no source was changed.

## 1. Both large UI templates contain hierarchy workflows

The main dashboard `index.html` and `Presentation.html` each contain parallel execution hierarchy UI code. Both call the legacy save/archive/delete API endpoints. A rename must update and test both templates unless a separate runtime/template audit proves one is not reachable.

## 2. Current UI/API semantic mapping

| User-visible entity | UI selector/type | API function | Current stored tab | Current record ID |
|---|---|---|---|---|
| Project | Project context | Project endpoints | `Projects` | `Project_ID` |
| Module | `MAIN_WBS` / UI form prefix `mwbs` | `apiSaveMainWbs()` | `Main_WBS` | `Main_WBS_ID` |
| Activity | `ACTIVITY` / UI form prefix `act` | `apiSaveActivity()` | `Activities_Schedule` | `Activity_ID` |
| Task | `SUB_ACTIVITY` | `apiSaveSubActivity()` | `Sub_Activities` | `Sub_Activity_ID` |
| Sub-Task | `TASK` | `apiSaveTask()` | `Tasks` | `Task_ID` |

The UI also uses old parent types `MAIN_WBS`, `ACTIVITY`, and `SUB_ACTIVITY`. The current `TASK` token identifies a Sub-Task record in several paths. This is consistent with the storage collision previously documented.

## 3. UI surfaces and callers found

- Both templates provide an “Add Task” action that calls `setExecutionChildKind_('SUB_ACTIVITY')`.
- Both templates construct Task payloads with `Sub_Activity_ID`, and Sub-Task payloads with `Task_ID`.
- Both templates call `apiSaveSubActivity()` for Task and `apiSaveTask()` for Sub-Task.
- Both templates use `apiArchiveExecutionRecord()` with the same legacy type tokens.
- Module/Activity archive and delete use `apiSetWbsRecordArchived()` and `apiDeleteWbsRecord()`.
- Quality Acceptance UI uses `ACTIVITY`, `SUB_ACTIVITY`, and `TASK` as the selectable node type values; the last two map to Task and Sub-Task.
- Both templates include hierarchy table rendering, Gantt/baseline lookup, and progress/export representations using legacy identifiers.
- `Security.gs` has an API allowlist, argument schemas, object-field schemas, response contracts, and validation special cases keyed by the old API function names. These must be updated together with the endpoints.

## 4. Migration implications

A canonical API and UI migration should introduce explicit mapping in one place:
- Canonical entity keys: `PROJECT`, `MODULE`, `ACTIVITY`, `TASK`, `SUB_TASK`.
- Canonical API direction: `apiSaveModule`, `apiSaveActivity`, `apiSaveTask`, `apiSaveSubTask` (Project endpoints remain Project-named).
- Canonical parent keys: `MODULE`, `ACTIVITY`, `TASK` where a parent type is required.
- Canonical payload fields: entity-specific ID and parent fields, subject to table-specific mapping and compatibility.
- Display labels: Project, Module, Activity, Task, Sub-Task.

These are design targets, not permission to change endpoints or data. Legacy aliases must remain until both templates, all API contracts, integrations, exports, and tests are migrated.

## 5. Verification still required

- Confirm whether `Presentation.html` is loaded by any route, menu, include, or published workflow; do not infer it is unused.
- Trace every archive/delete/edit control and every HTML form to its API call.
- Compare the duplicated client logic for drift and test both UI paths.
- Verify response shape mappings in the dispatcher and idempotency wrapper.
- Add regression tests that assert each UI action edits only the correct entity/table and that Task/Sub-Task parent constraints are preserved.

**Status:** Static UI-to-API mapping completed for the primary hierarchy paths. Runtime UI and deployment reachability remain unverified.
