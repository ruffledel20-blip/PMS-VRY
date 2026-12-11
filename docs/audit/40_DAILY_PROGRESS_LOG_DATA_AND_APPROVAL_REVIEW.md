# 40 — Daily Progress Log Data and Approval Contract Review

## Scope and method

Read-only static trace of the Daily Progress Log form, API gateway registration, save/review operations, hierarchy synchronization, and schema headers.

Files inspected:
- `index.html` — Daily Progress Log form, payload construction, edit workflow, and review controls.
- `Code.gs` — `apiSaveProgressLog()`, `apiReviewProgressLog()`, and supporting validation/rollback helpers.
- `Security.gs` — private API allowlist and request-schema registration.
- `DatabaseSchemaManifest.gs` and the canonical dictionary — Progress_Updates field inventory.

No API request was executed and no records or source application code were changed. Runtime and historical data remain unverified.

## 1. Record identity and scope

Progress_Updates uses `Log_ID` as the record identifier and `Project_ID` as the project owner. The optional hierarchy references are:
- `Main_WBS_ID`: current Module ID;
- `Activity_ID`: current Activity ID.

On update, `assertProgressLogScopeImmutable_()` prevents changing the original Module and Activity scope. Older callers may omit these fields; the server preserves the existing scope. Both save and review verify project ownership. Activity selection verifies that the Activity belongs to the selected Module and that both are active.

This is a positive control. The canonical dictionary should map these legacy fields explicitly to Module_ID and Activity_ID without globally renaming them.

## 2. Date-only field contract

The UI renders `Log_Date` as a required HTML date input, so normal browser submissions produce a date-only string. The server save path, however, converts the supplied value to trimmed text and defaults a missing value to the current date; it does not visibly parse and validate a real `YYYY-MM-DD` date.

A direct API caller can therefore potentially submit a malformed or impossible date string. Such values may later affect chronology, reporting, audit interpretation, and synchronization to Activity Actual_Start_Date / Actual_Finish_Date.

### New finding: PMS-DATA-013 — Progress Log date is not visibly validated as a real date-only value

- **Severity:** Medium (data integrity and reporting risk).
- **Area:** Progress / date semantic contract / API validation.
- **Evidence:** `apiSaveProgressLog()` accepts `payload.Log_Date` through generic string normalization and does not visibly call a strict date-only parser. The UI uses `<input type="date">`, but this is not a server-side boundary.
- **Potential impact:** Direct API calls or future integrations may store malformed/impossible dates; downstream sorting, reporting, and Activity actual-date synchronization may behave inconsistently.
- **Recommendation:** Define `Log_Date` as a date-only field with strict real `YYYY-MM-DD` validation at the API boundary. Preserve the current default-to-today behavior only when the field is genuinely omitted and confirm that this default is intended. Do not add a future-date or past-date restriction without business approval.
- **Verification:** In TEST, submit valid leap days, invalid calendar dates, malformed strings, timestamps, blank, omitted, and valid ordinary dates through both UI and direct API. Verify stored values and downstream report/synchronization behavior.
- **Status:** Confirmed static absence of visible strict date validation; runtime behavior and historical data not inspected.

## 3. Quantity and progress semantics

The UI permits fractional `Quantity_Accomplished` values with a 0.01 step and displays progress as a percentage from 0 to 100 with a 0.01 step. The server treats quantity as an optional non-negative number and progress as an optional 0–100 percentage; the form requires progress. The generic numeric conversion behavior is already tracked by **PMS-DATA-008** and should not be duplicated.

The table has no unit field. The Activity may have target/actual quantity fields, but the Progress Log record itself does not identify a unit. Before enforcing quantity-to-target comparisons, confirm whether quantities are expected to inherit the selected Activity's unit, whether a log can represent more than one unit, and how quantity is aggregated across logs.

The Progress Log is an observation/submission record, not an independently authoritative schedule update. Its optional application to the live Activity is gated by reviewer/privileged role logic and leaf-Activity checks.

## 4. Approval and schedule synchronization

The save path:
- requires Progress create/edit permission and an active project;
- prevents ordinary editing after Approved or Rejected;
- restricts Project Team Members to their own records;
- preserves submitter identity for team members;
- uses separate Submitted/Approved/Rejected decision logic;
- requires approval permission for terminal review decisions;
- writes the log and audit record under ScriptLock;
- verifies persisted after-images;
- only applies schedule changes when the caller is privileged and the requested workflow conditions permit it;
- recalculates project progress after synchronization;
- attempts guarded compensation for failed persistence, audit, or rollup operations.

The review endpoint independently requires Progress approve permission, revalidates project and hierarchy ownership, prevents duplicate identical review transitions, and optionally applies approved progress to the Activity. Self-service Team Member submissions cannot directly update live schedule progress.

These safeguards must be preserved. Do not simplify Progress Logs into direct Activity edits or bypass the review process during canonical API naming changes.

## 5. Canonical dictionary additions

| Field | Canonical semantic type | Required contract |
|---|---|---|
| `Log_ID` | Opaque record ID | Nonblank unique string; preserve historical IDs |
| `Project_ID` | Project foreign key | Required; must resolve to one project |
| `Main_WBS_ID` | Module foreign key (legacy name) | Optional; same project, active; immutable after creation |
| `Activity_ID` | Activity foreign key | Optional; same project, active, and belongs to selected Module |
| `Log_Date` | Date-only | Strict real YYYY-MM-DD; no implicit timezone conversion |
| `Quantity_Accomplished` | Decimal quantity | Optional non-negative; fractional precision currently UI 0.01; unit inherited/defined by business decision |
| `Reported_Progress_Pct` | Percentage | 0–100; current UI precision 0.01; strict numeric parser |
| `Submitted_By` | Display identity | Team Member identity server-derived; privileged actor override policy documented |
| `Submitted_By_Email` | Normalized email | Team Member identity server-derived |
| `Approval_Status` | Progress workflow enum | Preserve exact Submitted/Approved/Rejected transitions and reviewer authority |
| `Approved_By` | Reviewer identity | Server-derived on approval |
| `Notes` | Free text | Define length limit and output escaping |

## 6. TEST acceptance checklist

1. Date-only parser: valid dates, leap days, impossible dates, malformed separators, timestamps, whitespace, blank, omitted.
2. Project ownership: wrong project ID, duplicate/missing log ID, inactive project.
3. Hierarchy: Module-only log, Activity-only log, matching Module/Activity, mismatched ancestry, archived Module/Activity, cross-project references.
4. Immutability: attempt to change Module/Activity scope during edit; legacy caller omits fields and original scope remains.
5. Team Member ownership: own vs another user's log; spoofed Submitted_By and Submitted_By_Email; reviewed log edit.
6. Workflow: valid Submitted→Approved/Rejected, invalid/repeated transitions, unauthorized review, self-approval constraints as applicable.
7. Schedule sync: no sync before approval, no sync for non-leaf Activity, approved leaf Activity, quantity/progress values, rollup recalculation, failed write/audit rollback.
8. Numeric contract: boolean, whitespace, numeric string, fraction, negative, boundary, precision, and unit semantics. Reuse PMS-DATA-008 coverage.
9. Reports/exports: chronology, date formatting, project scoping, approval filters, quantity aggregation and missing unit.

## 7. Conclusion and implementation boundary

Progress Logs have substantial project, identity, workflow, hierarchy, review, audit, locking, and rollback protections. The key newly identified gap is strict server-side validation of the date-only `Log_Date` field. Quantity unit inheritance and aggregation remain business/data-dictionary decisions.

No application code, database schema, production records, workflow policy, or deployment was changed.
