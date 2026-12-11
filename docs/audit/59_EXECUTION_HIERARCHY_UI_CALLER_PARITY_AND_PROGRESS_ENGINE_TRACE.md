# 59 — Execution Hierarchy UI Caller Parity and Progress Engine Trace

**Branch:** `audit/repository-review`  
**Source files:** `index.html`, `Presentation.html`, `Code.gs`, `Database.gs`, `ExecutionHierarchyProgress.gs`  
**Related documents:** 12, 19, 47–53, 55, 58  
**Review type:** Read-only source trace and exact function-body comparison  
**Status:** Partial UI/progress trace; not a full browser/runtime test.

## 1. Executive result

Both `index.html` and `Presentation.html` contain the same main execution hierarchy load, Module save, Activity save, Task/Sub-Task dynamic form, archive, parent-option, predecessor-option, and child-save helper functions in the reviewed sections.

The comparison found one small source difference in `editActivity`:
- `Presentation.html` calls `onActivityMainWbsChange(item.Main_WBS_ID || '')` after restoring the Module selection.
- `index.html` does not make that call.
The rest of the compared helper bodies were identical. This difference needs a DOM/UI behavior check before either copy is changed; it is not yet classified as a defect.

Both templates call the same server data endpoint and the same legacy save APIs. This confirms that neither template should be deleted based only on file size or apparent duplication.

## 2. UI data load contract

`loadProjectWbsSchedule()` calls `apiGetProjectWbsAndSchedule(pid)`. On success it:
- stores the response in `APP_STATE.wbsData`;
- refreshes parent options;
- toggles structure and Activity panels according to server permissions;
- populates WBS dropdowns;
- renders hierarchy tree and dependency table.

The server endpoint:
- requires project-scoped `WBS_Schedule:view`;
- rejects missing/archived Project;
- loads active Module, Activity, Task and Sub-Task rows for the selected Project;
- loads active project dependencies;
- builds execution-hierarchy CPM summary when helper is available, retaining Activity-only compatibility fallback;
- returns `mainWbs`, `activities`, `subActivities`, `tasks`, `dependencies`, permission flags, metadata, and the five-level active hierarchy.

UI response names remain legacy data properties. They are not canonical stored table names; migrate through explicit adapters.

## 3. Module and Activity form callers

### Module
- Edit loads a Module from `APP_STATE.wbsData.mainWbs` by `Main_WBS_ID`.
- Fields restored include ID, name, responsible team lead, WBS weight, baseline dates, status and remarks.
- Save payload includes Project_ID, Main_WBS_ID, Module_Name, Responsible_Team_Lead, WBS_Weight, baseline dates, Status and Remarks.
- Calls `apiSaveMainWbs` with an idempotency key; on success resets form and reloads hierarchy.

### Activity
- Edit loads from `APP_STATE.wbsData.activities` by Activity_ID.
- Fields restored include Activity_ID, Module parent, name, responsible person, Activity_Weight, Target_Quantity, Unit_Of_Measure, baseline dates, forecast finish, predecessor, dependency type, lag/lead, status and critical flag.
- Save payload includes these fields and calls `apiSaveActivity` with an idempotency key.
- The two templates differ only in the additional `onActivityMainWbsChange` call in Presentation edit mode among the compared function bodies. Confirm whether that call only refreshes dependent UI options before making either template the single source.

**Not exposed by these forms:** Module Sequence and Task/Sub-Task Sequence are not user inputs. Activity form also does not expose every manifest field; server edit paths preserve omitted fields where reviewed.

## 4. Task/Sub-Task dynamic form caller contract

Legacy UI kind values:
- `SUB_ACTIVITY` means canonical Task, current table Sub_Activities, current ID Sub_Activity_ID.
- `TASK` means canonical Sub-Task, current table Tasks, current ID Task_ID.

Parent selector:
- Task kind offers Activity parent.
- Sub-Task kind offers Task parent.
- The form uses selected-project data arrays to populate options.
- Edit mode reconstructs legacy Parent_Type/Parent_ID from explicit fields or denormalized ancestry fallback.

Edit mode restores code, name, responsible/assigned email, weight, quantities, unit, baseline dates, actual progress, status, description and the managed predecessor relationship.

Payload details:
- Common payload includes Project_ID, Parent_Type, Parent_ID, Description, `Sequence: ''`, Unit, quantities, baseline dates, actual progress and Status.
- Task adds Sub_Activity_ID, Activity_ID, Sub_Activity_Code/Name, Responsible_Person and Activity_Weight.
- Sub-Task adds Task_ID, Task_Code/Name, Assigned_To_Email and Task_Weight.
- The UI does not send Assigned_To_User_ID in this form, despite the server/schema field existing. This is an integration gap to review with the user/assignment identity contract; do not infer the UI should remove or create user assignment fields without an approved design.
- The form does not expose actual dates, durations, planned progress, reported progress, or Sequence input.

### Two-call save boundary

The UI:
1. Calls `apiSaveSubActivity` or `apiSaveTask` to save the Task/Sub-Task record.
2. After receiving its generated ID, calls `apiSaveExecutionDependency` to create/update/clear its managed predecessor link.
3. If dependency update fails, the UI warns that the record was saved but the dependency was not updated, then reloads the hierarchy.

This is an intentional partial-success boundary in the current UI flow. Do not describe the combined operation as atomic. Preserve the warning and recovery behavior until a separately designed transaction boundary is approved.

## 5. Progress engine — pure calculation contract

`calculateExecutionHierarchyProgress_` is a pure calculator; it does not write Sheets. It accepts project, method, Module, Activity, Task, Sub-Task rows, and accepted quantity totals.

Observed safeguards:
- Requires Project_ID and one of the five supported Progress_Method keys.
- Validates each hierarchy table's IDs are nonblank/unique and every row has the requested Project_ID.
- Verifies Activity → Module, Task → Activity + Module, and Sub-Task → Task + Activity + Module ancestry.
- Rejects invalid direct parent relationships for Sub-Tasks.
- Rejects archived immediate parents.
- Preserves legacy parent inference only when explicit Parent_Type is blank; explicit Parent_Type without Parent_ID is rejected.
- Uses Reported_Planned_Progress / Reported_Actual_Progress when Progress_Input_Initialized is true; otherwise falls back to the legacy Planned_Progress / Actual_Progress.
- Parent progress is derived from immediate children; leaf progress uses reported values or method-specific quantity calculations.
- Quantity-based actual progress is Actual_Quantity / Target_Quantity, capped at 100%.
- Accepted-quantity actual progress uses accepted totals by execution node, requires a positive target, and caps at 100%.
- Duration-based weighting uses positive Baseline_Duration.
- Approved Activity Weights uses Module WBS_Weight, Activity/Task Activity_Weight, and Sub-Task Task_Weight.
- Manually Approved WBS Weights requires each sibling allocation to total 100% within 0.01; no automatic normalization is applied.
- Calculated averages are rounded to two decimal places; unavailable inputs return null rather than invented zero.

## 6. Progress persistence and compatibility path

`recalculateProjectProgressEngine_`:
- Acquires ScriptLock.
- Resolves Project and validates supported method.
- Loads active Module and Activity rows and optional active Task/Sub-Task rows.
- Checks Module IDs and cross-project parent ownership before progress writes.
- When Task/Sub-Task rows exist, initializes legacy progress into Reported_* fields where needed, invokes the pure hierarchy calculator, batch-updates Activity/Task/Module derived progress, and updates Project overall progress.
- Captures before-images and expected after-images so failed recalculation can attempt guarded restoration.
- When there are no active Task/Sub-Task rows, uses the older Activity → Module → Project progress path. Keep this compatibility path until the transition and legacy data census are complete.

## 7. UI and progress contract gaps / decisions

1. **PMS-DATA-014:** Task/Sub-Task generic normalizer uses Number coercion; Boolean and whitespace behavior remain.
2. **H-DEC-01:** UI sends blank Sequence for both child kinds; Module save defaults/coerces Sequence to zero.
3. **Assigned_To_User_ID:** schema/server support exists but the shared child form only sends Assigned_To_Email. Confirm desired identity assignment UX and email fallback policy.
4. **Progress input coverage:** child form exposes only Actual_Progress; server supports preserving/reporting planned and actual values. Confirm whether hiding planned progress is intentional.
5. **Progress compatibility:** old Activity-only path remains active when there are no Task/Sub-Task rows; test migration boundary before removal.
6. **Template difference:** Presentation editActivity refreshes Module-dependent UI state while index does not. Confirm the effect of `onActivityMainWbsChange` and reconcile only after a browser-level test.
7. **Accepted Quantity presentation:** server schedule response aggregates accepted quantity into Activity rows for UI display, while the progress persistence engine can calculate accepted quantities at Activity, Task and Sub-Task nodes. Confirm whether this difference is intentional display simplification or an omitted UI capability.
8. **No runtime test:** no browser, Apps Script, spreadsheet, or live user state was exercised.

## 8. Offline static test requirements

1. Assert both templates call `apiGetProjectWbsAndSchedule` and use the same response keys.
2. Assert Module/Activity/Task/Sub-Task save endpoint and payload mappings.
3. Assert compared function bodies remain equal, with an explicit allowlisted test for the one editActivity difference until reconciled.
4. Assert Task parent selector only exposes Activity and Sub-Task selector only exposes Task.
5. Assert Sequence remains intentionally blank until owner decision.
6. Assert the two-call record-save/dependency-save order and partial-success warning remain.
7. Assert UI does not silently drop edit fields or legacy fallbacks.
8. Assert five progress methods and per-method weight/quantity semantics.
9. Assert Reported_* preservation and Activity-only fallback remain.
10. Assert hierarchy uniqueness, ancestry, and project-scope checks.
11. Assert no tests call Apps Script, Google services, or live spreadsheet APIs.

## 9. Next work

1. Trace the Project save API and all UI fields for the Project-level dictionary.
2. Trace hierarchy tree, report/export, Gantt quick-update, progress log, Quality and EVM readers of hierarchy IDs.
3. Inspect import/backup/restore/archive/delete compatibility across all five hierarchy entities.
4. Reconcile the canonical schema source and owner decisions.
5. Implement the free offline static tests only after the contract census is stable.

No user action is required. No application source, spreadsheet, Script Properties, triggers, deployments, or production settings changed.
