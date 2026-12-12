# 134 — WP-01 Progress, Weekly Reporting, Schedule Baseline and Audit Source-Parity Review

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source files:** `Code.gs`, `EVM.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`  
**Related documents:** 108, 110–121, 129, 132, 133  
**Status:** Source-parity review; implementation gaps recorded for reconciliation  
**Safety:** Static source inspection only. No Apps Script execution, spreadsheet rows, TEST or Production resources were accessed.

## 1. Purpose

Documents 115 and 129 provide field-level working contracts for Progress_Updates, Weekly_Reports, Project_Baselines, Audit_Logs, EVM evidence and actual costs. This pass compares those contracts with the current API writers and review paths, concentrating on attribution, execution-node scope, lifecycle and snapshot integrity.

## 2. Progress_Updates — source-parity findings

### Current source behavior

Reviewed:
- `apiGetProgressAndWeeklyReports` — `Code.gs`
- `apiSaveProgressLog` — `Code.gs`
- `apiReviewProgressLog` — `Code.gs`
- `assertProgressLogScopeImmutable_`, `assertProgressLogDecisionTransition_` and `assertProgressLogActivityLeaf_` — `Code.gs`

Confirmed:
1. Current persisted linkage remains `Main_WBS_ID` + `Activity_ID`; no typed `Execution_Node_Type` / `Execution_Node_ID`, Task or Sub Task ancestry is persisted by this workflow.
2. Schedule synchronization is explicitly Activity-only. It rejects an Activity that has active Tasks or direct legacy Sub Tasks. This protects against parent/descendant double counting, but does not implement the already-approved H-DEC-11 lowest-applicable-node workflow.
3. The save path verifies Project ownership and active state for a supplied Module and Activity, and checks that the Activity belongs to the selected Module.
4. Progress Log scope is immutable on update; a different scope requires a new log.
5. Approved/Rejected decisions cannot be changed through the ordinary decision transition. Reviewed logs require a controlled correction process.
6. Team Members are forced to submit under the current actor's name/email and can edit only their own unreviewed logs. However, the non-Team-Member branch accepts client-supplied `Submitted_By` and `Submitted_By_Email`.
7. The save path accepts `Approval_Status` from the payload for non-Team Members. If the caller has the current Progress approve permission, it can set the record to Approved or Rejected through the general save endpoint. In that path, `Approved_By` is also accepted from the payload rather than always being stamped from the authenticated actor. The dedicated review endpoint correctly stamps the actor's identity.
8. `Log_Date` is trimmed/defaulted but the reviewed save path does not call the strict real-date validator. `Quantity_Accomplished` is nonnegative numeric and `Reported_Progress_Pct` is constrained to 0–100.
9. The update/create and optional Activity progress synchronization use Script Lock, persisted readback, audit and compensating rollback. Preserve these safeguards when replacing the Activity-only workflow.
10. The reader filters Team Member logs by email snapshot/legacy text. The target reader must use stable User_ID ownership and per-Project permissions, not email text parsing or role-derived identity.

### Required target contract

- One typed lowest-applicable execution-node reference: Activity when it has no Tasks; Task when it has no Sub Tasks; otherwise Sub Task.
- Server-resolved Project/Module/Activity/Task/Sub Task ancestry, with immutable submission-time ancestry.
- Stable `Submitted_By_User_ID` and `Approved_By_User_ID`; email/name are snapshots only.
- Ordinary submit/update endpoints always stamp the authenticated submitter. Only the dedicated review workflow may set review decision and approver, and it stamps the authenticated reviewer.
- Submitter cannot approve own record where independent review is required.
- Strict real date-only validation, explicit quantity UOM/precision, and controlled approval states.
- Corrections create traceable successor/correction records; they do not overwrite reviewed evidence.
- Preserve existing lock/readback/audit/rollback and Activity legacy compatibility.

### New source-parity finding

**WBS-R-029 — P1: Progress Log attribution and approval fields are client-controlled in the general save path.**

The non-Team-Member branch of `apiSaveProgressLog` accepts supplied submitter attribution and permits a caller with approve permission to set Approval_Status and Approved_By through the general save endpoint. This is distinct from WBS-R-010's legacy role-based authorization gate: even after the new permission resolver is introduced, the writer must make actor attribution server-owned and isolate review decisions in the dedicated review operation.

Required tests:
- Client-supplied submitter identity is ignored/rejected for every ordinary create/update path.
- Client-supplied approver identity/status is ignored/rejected by ordinary save.
- Only the dedicated review endpoint can approve/reject and it stamps authenticated User_ID.
- Submitter/reviewer separation is enforced using stable User_ID.
- Team Member cannot read/edit another user's log by changing email text.
- Activity/Task/Sub Task lowest-node rules and invalid-parent diagnostics are consistent across save, review, progress calculation, Gantt, reports and export.

## 3. Weekly_Reports — source-parity findings

Reviewed `apiSaveWeeklyReport`, `apiDeleteWeeklyReport` and `apiGetProgressAndWeeklyReports` in `Code.gs`.

Confirmed:
- Create/update uses the `Weekly_Reports` action permission and a Script Lock.
- Update verifies existing record Project ownership; the Project must be active.
- Optional `Main_WBS_ID` must resolve to an active Module in the same Project.
- At least one of `Reporting_Week` or `Reporting_Period` is required, but the current writer stores each as trimmed text; it does not enforce a canonical week key, date range, ISO week/year or chronology.
- Planned/actual overall progress values are constrained to 0–100; omitted values on create inherit the current Project values.
- `Project_Status` is sourced from the Project record before payload fallback.
- Report narrative fields are stored as trimmed text. Several fields are compatibility/derived aliases (for example Accomplishments/Key_Accomplishments and Next_Steps/Planned_Activities).
- `Submitted_By` is a name/email text snapshot and `Submission_Date` is a server timestamp.
- Delete is blocked while a Unified Action references the report and uses an audit/rollback helper.
- The reader returns weekly reports only when the caller has Weekly_Reports view permission.

Target rules:
- Preserve the distinction between reporting-period key, reporting-period start/end dates and submission timestamp; do not overload a free-text period label as a date.
- Define canonical period identity (recommended ISO week-year key or explicit period start/end) and uniqueness per Project.
- Stable `Submitted_By_User_ID` plus immutable email/name snapshots.
- Keep narrative text bounded and escaped at presentation/export boundaries.
- Define whether reports are submitted/finalized/reviewed; do not infer an approval workflow from the current single Submitted_By field.
- Keep Module association typed and same-Project; execution-node association requires a separate typed target design.
- Preserve Unified Action reference protection and audited delete behavior.

No new finding is raised here; the period-key and attribution questions remain part of the full dictionary and API contract backlog.

## 4. Project_Baselines — source-parity findings

Reviewed `buildProjectBaselineSnapshotUnderLock_` and `apiCreateProjectBaseline` in `Code.gs`.

Confirmed:
- Baseline creation requires WBS_Schedule approve permission and an active Project.
- An unapplied approved Change Request blocks a new baseline.
- Creation runs under Script Lock and calculates the next Project-specific revision.
- Snapshot capture reads source sheets directly while the lock is held, avoiding cached cross-table drift.
- Snapshot JSON schema version is currently 3 and records capture timestamp, calendar assigned/unassigned state, calendar ID/version, assignment version and definition hash.
- It captures this Project's Module, Activity, Task and Sub Task source rows and active dependency rows. Optional Task/Sub Task sheets are represented as empty arrays if absent.
- The API response deliberately omits Snapshot_JSON; the persisted snapshot is the historical baseline artifact.
- Audit and compensating rollback protect failed creation.

Target rules:
- Keep baseline snapshots immutable and versioned; never regenerate a historical snapshot from current live records.
- Preserve source physical table identity, legacy IDs, typed node identity and immutable ancestry at capture time.
- Retain the exact schedule calendar provenance; an unassigned calendar must remain explicit, not be interpreted as a calendar-applied schedule.
- Add canonical schema version and migration provenance without rewriting historical Snapshot_JSON.
- Ensure baseline capture uses the shared strict hierarchy resolver and rejects duplicate/malformed IDs or invalid ancestry instead of snapshotting invalid rows as valid canonical nodes.
- Continue to distinguish schedule baselines from EVM cost baselines and their separate approval lifecycles.

## 5. Audit_Logs — source-parity findings

Reviewed `writeAuditLog_` in `Security.gs`.

Current ten-field record:
- `Audit_ID`: generated immutable row ID.
- `Timestamp`: server timestamp.
- `User_Email`, `User_Name`: actor display snapshots.
- `Action`, `Module_Name`, `Record_ID`: event classification and target identity.
- `Previous_Value`, `Updated_Value`: JSON-serialized before/after payloads.
- `Reason_For_Change`: reason text.

Target requirements:
- Add stable `Actor_User_ID`; retain email/name as snapshots.
- Use canonical module/entity keys and typed entity identity so equal IDs across tables cannot be confused.
- Preserve exact historical JSON snapshots; never rewrite old audit payloads during table/field migration.
- Apply explicit redaction/allowlist rules before serializing snapshots. Password material, session tokens, share tokens, API keys, credentials and other secrets must never enter Previous_Value or Updated_Value.
- Bound payload size and define truncation/attachment strategy without silently dropping material audit evidence.
- Restrict audit read/export separately from ordinary module View permissions; retain append-only semantics and governed retention.
- Audit failures must remain visible and must not be silently swallowed on security-sensitive mutations.

The actor ID, sensitivity, retention and export contracts remain open in the complete field dictionary.

## 6. EVM_Earned_Value_Evidence and EVM_Actual_Costs — source-parity refinement

Reviewed the creation/review paths and shared reference validation in `EVM.gs`.

Confirmed:
- Both ledgers are anchored to the latest approved Cost Baseline ID and revision.
- Evidence/actual-cost date must fall within the baseline's declared Control_Period.
- Currency must match the approved baseline.
- Evidence and actual costs begin in Submitted state; review is a separate operation and requires the current baseline revision and an open period.
- Submitter cannot approve own Earned Value evidence; the source uses actor email for this comparison, so target must use stable User_ID.
- Document evidence must resolve to approved same-Project Document Register records.
- Actual Cost may link to a Financial_Monitoring record and duplicate non-rejected source links are rejected.
- EVM calculation requires every cumulative control period to have exactly one matching Approved period control and reconciles approved ledger counts/totals before calculating a snapshot.
- Snapshot provenance stores the exact Earned Value and Actual Cost record IDs included.

Important compatibility rule:
- Current `Sub_Activity_ID` means Task; current `Task_ID` means Sub Task. The EVM validator uses the legacy physical names accordingly. The canonical migration must map them by table and typed entity, not by global field-name replacement.
- The current validator permits a typed execution target with optional Activity ancestry and validates Module ancestry. It must be aligned with the one shared strict resolver and the approved five-level parent chain before canonical storage is adopted.
- The exact evidence target must be one executable node or one explicitly supported Quality Acceptance source. Do not allow a caller to combine multiple independent execution targets.
- Source Acceptance, evidence and Actual Cost references must remain immutable after approval; corrections use governed adjustment lineage.

No duplicate EVM finding is created. Existing EVM numeric, currency, source-link, approval and immutable snapshot controls are retained as acceptance requirements.

## 7. Field dictionary updates required

The working dictionary must add/confirm:
- Progress Log: actor IDs, approval actor IDs, typed execution node, ancestry snapshot, UOM, strict Log_Date, correction lineage.
- Weekly Report: canonical period identity, stable submitter ID, narrative length/sensitivity, Module FK and report lifecycle.
- Project Baseline: snapshot schema version, capture actor ID, source ancestry, calendar provenance and immutability.
- Audit Log: actor ID, typed target entity, redaction, size, retention and export controls.
- EVM evidence/actual cost: stable submitter/approver IDs, typed node target, strict reference cardinality, correction lineage and exact currency/period/baseline identity.

Every unresolved field remains explicitly unresolved; this document does not approve a schema or authorize migration.

## 8. WP-01 status and safety

This pass adds WBS-R-029 and refines existing Progress, EVM, baseline and audit contracts. It does not resolve WBS-R-010, WBS-R-011, WBS-R-026, WBS-R-027 or WBS-R-028. The complete 771-field dictionary, canonical JSON source, generated runtime manifest, offline tests and verified TEST migration rehearsal remain outstanding.

No source code, manifest, live spreadsheet, Script Property, Apps Script project, TEST or Production resource was changed or accessed.