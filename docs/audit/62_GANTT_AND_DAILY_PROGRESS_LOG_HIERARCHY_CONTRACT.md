# 62 — Gantt Quick-Update and Daily Progress Log Hierarchy Contract

**Branch:** `audit/repository-review`  
**Source files:** `Code.gs`, `index.html`, `Presentation.html`, `Database.gs`  
**Related documents:** 39–40, 47–53, 55, 58–61  
**Review type:** Read-only static UI/server trace  
**Status:** Partial Gantt/Progress Log contract; no runtime or browser test.

## 1. Executive result

The Gantt quick-update API remains Activity-only. It updates Activity schedule dates, duration, variance, reported progress, status and critical flag, then recalculates project progress with compensation/audit safeguards.

Daily Progress Logs are also Activity-scoped:
- UI selects Module and Activity only; there are no Task or Sub-Task selectors or foreign keys in the Progress Log payload.
- Server allows Project Team Members to submit/edit their own logs, but only privileged users may apply approved logs to the live schedule.
- Applying a log to schedule requires the Activity to be a leaf. An Activity with active Tasks or direct Sub-Tasks is rejected; the message directs users to update child execution records instead.
- The Task/Sub-Task form APIs require privileged WBS roles, so the normal Team Member Progress Log workflow does not directly apply progress to Task/Sub-Task records.

This creates an important product-policy gap for the five-level hierarchy: the approved method for Team Members to report progress against Task/Sub-Task work is not represented by the current Progress Log UI/server contract. Do not assume it is intended to be Activity-only; owner decision required.

## 2. Gantt reader and update

`apiGetGanttAndBaselines(projectId)`:
- Requires Gantt_Chart:view; WBS_Schedule:view gates schedule records.
- Returns active Modules, Activities, Tasks, Sub-Tasks, dependencies and schedule baselines for the Project.
- Builds execution-hierarchy CPM when available, with Activity-only compatibility fallback.
- Applies project calendar mapping only when a calendar is assigned and the CPM/date mapping succeeds.
- Returns edit/control/approval capability flags.

`apiQuickUpdateGanttActivity(activityId, updates)`:
- Requires WBS_Schedule:edit and exact Project ownership; rejects archived Activity.
- Updates Activity baseline/forecast/actual dates, calculated baseline duration and schedule variance.
- Optional Planned_Progress and Actual_Progress are validated 0–100 and copied into Reported_* with Progress_Input_Initialized.
- Optional Status is trimmed but not validated against an Activity status allowlist in this endpoint.
- Optional Is_Critical is normalized to TRUE/FALSE.
- Writes Activity, recalculates progress, audits and compensates the Activity/progress/audit state if the transaction fails.

**Boundary:** This quick-update endpoint does not directly update Task/Sub-Task schedule dates or progress. Child predecessor links use the separate execution dependency endpoint; child record data uses the Task/Sub-Task save endpoints.

## 3. Daily Progress Log read contract

`apiGetProgressAndWeeklyReports(projectId)`:
- Requires Progress:view.
- Project Team Members see only their own logs using Submitted_By_Email, with legacy Submitted_By text fallback.
- Weekly reports are returned only when Weekly_Reports:view is granted.
- Module options are returned only with WBS_Schedule:view.
- Activity options are limited to active Activities whose Status is Not Started or In Progress and whose Actual_Progress is below 100 or unavailable.
- Project metadata is an allowlist gated by Projects:view.
- The UI receives Module and Activity option arrays only; no Task/Sub-Task options or identity fields are included.

## 4. Daily Progress Log write and review contract

`apiSaveProgressLog(projectId, payload, applyToSchedule)`:
- Requires Progress:create or Progress:edit; Project must be active.
- Update preserves immutable Module/Activity scope; reviewed logs cannot be edited through ordinary save.
- Project Team Members may edit only their own Submitted logs and cannot choose their own approval result.
- Log_Date is date-only, defaulting to current script-timezone date.
- Quantity_Accomplished is nonnegative numeric; Reported_Progress_Pct is 0–100.
- Payload contains Main_WBS_ID and Activity_ID only; no Task_ID, Sub_Activity_ID or execution node type.
- Project Team Members may submit/edit logs but cannot apply them directly to schedule.
- Only privileged roles, Approved status and explicit apply request permit schedule synchronization.
- When applying, Activity must be a leaf: active Tasks or direct Sub-Tasks block application.
- Applying writes Activity actual progress, preserved reported values, quantity, system-driven Status (Completed at 100; In Progress above zero), and actual dates if missing; then recalculates hierarchy progress.
- Log, Activity, progress and audit writes use read-back checks and guarded compensation.

`apiReviewProgressLog`:
- Requires Progress:approve and active Project.
- Only Approved or Rejected decisions are accepted.
- Approved/Rejected decisions cannot be reversed through ordinary workflow.
- Revalidates Project, Activity and Module ancestry.
- If Approved + applyToSchedule, Activity must still be a leaf and progress is synchronized with read-back, rollup and compensation.
- If no reported percentage exists, the review can be approved without applying Activity progress.

## 5. Team Member progress gap — owner decision required

Current state:
- Task/Sub-Task save endpoints use `assertPrivilegedWbsRole_`; Project Team Members cannot use those privileged WBS mutation paths.
- The Progress Log form and API accept only Module + Activity scope.
- The server blocks applying an Activity log to schedule when the Activity has active Tasks or direct Sub-Tasks.
- No Task/Sub-Task Progress Log relationship fields or child progress submission endpoint were found in the reviewed UI/server paths.

Possible policy directions (not approved):
1. Keep Team Member reporting Activity-only and require Task/Sub-Task progress to be entered by privileged managers.
2. Extend Progress Log to one explicit execution node type/ID (Activity, Task, Sub-Task), with parent ancestry validation and leaf-only rules.
3. Add a separate governed child-progress submission workflow with approval and evidence.

Before deciding, confirm whether assigned Team Members should report directly against Tasks/Sub-Tasks, and who may approve/apply that progress. Do not broaden permissions or add fields until the owner decides.

## 6. UI parity and minor differences

- Both templates call apiGetGanttAndBaselines, apiQuickUpdateGanttActivity, apiGetProgressAndWeeklyReports, apiSaveProgressLog and apiReviewProgressLog.
- The Daily Progress Log form exposes Module and Activity only and labels its checkbox “Sync Activity Progress (leaf Activities only)”.
- index.html's Submitted By input references the registered-employee datalist; Presentation.html does not. Team Member identity is server-derived; non-Team Member attribution remains a text field.
- No Task/Sub-Task selectors or IDs appear in the form payload.
- Gantt quick-edit is Activity-only; child dependencies are handled through the execution hierarchy dependency endpoint.

## 7. Static acceptance tests

1. Gantt API returns active hierarchy nodes and Project-scoped dependencies/baselines.
2. Gantt quick-update rejects foreign/archived Activity and validates 0–100 progress.
3. Gantt update preserves Reported_* inputs and performs rollback/read-back on failure.
4. Daily Progress Log API scopes Team Member reads/edits to own identity.
5. Team Members cannot approve or apply logs directly.
6. Reviewed logs cannot be edited/reversed through ordinary save.
7. Log scope Module/Activity is immutable on update.
8. Activity sync rejects archived/foreign Module/Activity and non-leaf Activity.
9. Progress Log sync updates Activity, then hierarchy rollup, with compensation.
10. If child-node reporting is approved, add tests for Task/Sub-Task FK, node type, ancestry, assignee identity and approval state; do not preemptively implement.
11. Assert both HTML templates retain the current Activity-only payload until a new approved contract is introduced.

## 8. Next work

1. Trace Quality and EVM execution-node references and accepted quantity application.
2. Trace Gantt/Progress Log UI field parity and all remaining cross-module readers.
3. Complete Project_Assignments lifecycle and actor attribution review.
4. Complete import/backup/restore/archive/delete coverage and canonical manifest authority.
5. Finalize owner decisions and implement the free offline static test suite.

No user action is required now. No application source, spreadsheet, Script Properties, triggers, deployments or production settings changed.


## Approved owner decisions — H-DEC-11 and H-DEC-12 (Document 67)

H-DEC-11 is APPROVED: Team Members may report at the lowest applicable execution level (Sub-Task when present; otherwise Task; otherwise Activity). Parent progress is calculated by controlled roll-up under the Project's approved progress method, quantity and weighting contract. Never double-count parent and child progress. Preserve existing Activity-level Progress Logs. Submission, approval and calculated progress remain separate; no automatic completion status on submission.

H-DEC-12 is APPROVED: Quality Inspections and NCRs may directly target exactly one Activity, Task or Sub-Task. Resolve and validate complete parent ancestry and Project ownership; linked NCR/Inspection references must be compatible. Quality Actions remain linked to NCR and retain their current workflow. Existing Activity-level records remain supported.

Exact schemas, APIs, formulas, compatibility migration and source edits remain pending design and separate approval. See Document 67.
