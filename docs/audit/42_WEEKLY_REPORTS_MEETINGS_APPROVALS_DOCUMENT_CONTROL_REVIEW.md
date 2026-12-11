# 42 — Weekly Reports, Meetings, Project Approvals, and Document Control Review

## Scope and method

Read-only static review of the Weekly Reports and governance workflows, tracing server-side functions, manifest fields, permission checks, and visible UI callers on `audit/repository-review`.

Files inspected: `Code.gs`, `Governance.gs`, `DatabaseSchemaManifest.gs`, `Security.gs`, and `index.html`. Existing document 27 was reconciled rather than duplicated. No live spreadsheet records, Drive files, Script Properties, triggers, deployments, or Apps Script runtime were accessed. No application source or data was changed.

## 1. Weekly Reports

### Storage and UI contract

The `Weekly_Reports` table uses `Report_ID` as its record key and stores `Project_ID`, `Reporting_Week`, `Reporting_Period`, optional legacy Module reference `Main_WBS_ID`, narrative fields, planned/actual progress percentages, submitter text, `Submission_Date`, and remarks.

The UI presents both Reporting Week and Reporting Period as required free-text fields. Examples are `Week 47 / W47-2026` and `2026-11-16 to 2026-11-22`. The server, however, accepts either field being nonblank; it does not visibly parse or reconcile the week label with the date range. It does not visibly reject duplicate reports for the same Project/Module/week or overlapping reporting periods.

The server validates supplied progress percentages as 0–100 and validates an optional Module reference against the same Project and active state. It uses project-scoped `Weekly_Reports` create/edit permissions, an active Project check, ScriptLock, and the audited persistence helper. Deletion checks Project ownership and blocks deletion while a Unified Action references the report.

### Attribution and workflow semantics

Every save, including an update to an existing `Report_ID`, writes `Submitted_By` from the current actor and resets `Submission_Date` to the current timestamp. The table has no explicit report status, submit/review state, or immutable version field. This is distinct from Daily Progress Logs, which have their own Submitted/Approved/Rejected review path.

The visible save form calls the save endpoint directly and uses the shared client idempotency wrapper. No separate Weekly Report submit/review endpoint or review status transition was found in the inspected path. This may be the intended narrative-report design; confirm whether Weekly Reports are editable working records or formal submitted records before adding workflow states.

### Finding PMS-WKR-001

**Severity:** Medium (reporting integrity; static finding).

**Evidence:** `apiSaveWeeklyReport()` requires only one of `Reporting_Week` or `Reporting_Period` to be present, treats both as strings, and does not visibly validate date-range syntax, week/year agreement, overlap, or duplicate reporting periods. The UI uses text inputs for both. Updates also replace the submitter display and submission timestamp.

**Potential impact:** Inconsistent week labels/date ranges, duplicate period reports, unreliable week-based dashboards, and misleading original-submission attribution after an edit.

**Recommendation:** Decide a canonical reporting key and period contract (for example, ISO week-year plus validated start/end date-only values), define whether one report is allowed per Project + Module scope + period, and decide whether edits preserve original submission attribution or create a revision/audit event. Do not assume every report must be one-per-project-week: Module-scoped reporting and existing business practice must be considered.

**Verification:** In TEST, cover valid and invalid week labels, date ranges, week/year boundary cases, duplicate and overlapping periods, project-wide versus Module-scoped reports, edits by another authorized editor, and dashboard/export sorting. Preserve existing narrative fields and report aliases.

## 2. Meetings

### Data and workflow

The `Meetings` table stores `Meeting_ID`, `Project_ID`, `Meeting_Type`, `Title`, date-only `Meeting_Date`, `Chair_Email`, JSON attendee and agenda fields, minutes, JSON decisions, status, cancellation reason, and created/updated/held/closed actor and timestamps.

Creation requires `Meeting_Management:create`, active project assignment, and an active Project. The Meeting Date uses the shared strict date-only parser. A supplied chair email must resolve to an active project user. Attendees are accepted as up to 100 required text values; the UI explicitly permits names or email addresses, so they are not all resolvable user identities. Agenda and Decisions are validated as JSON objects.

The server transition graph is `Scheduled → Held → Closed` or `Scheduled → Cancelled`. Held and Closed require nonblank minutes; Cancelled requires a reason. Status changes use project-scoped edit permission, except Closed requires approve permission. Actor and timestamp metadata are recorded and changes use the shared audited persistence helper.

### Design decisions / limitations to preserve

- The schema records a date but no meeting start time, end time, duration, or explicit meeting timezone. Do not infer these fields or convert date-only values to timestamps without a business requirement.
- The UI allows attendee names or emails; only the chair is validated as a project user. Decide whether attendees are descriptive text or must be registered project users before tightening validation.
- Agenda and Decisions are JSON object contracts, not attachment stores. The inspected Meeting schema has no direct file attachment field. Meeting evidence or related documents should use the governed Document Register/evidence relationship rather than inventing a file field.
- The Meeting lifecycle is a dedicated state machine. Do not reuse the Unified Action or Change Approval status vocabulary.

No new confirmed Meeting security or lifecycle defect was established by this static pass. Runtime tests and attendee/timezone business decisions remain open.

## 3. Project Approvals versus Change Approvals

Two distinct data structures exist and must remain distinct in the canonical dictionary and API contracts:

| Concept | Table | Primary ID | Purpose |
|---|---|---|---|
| General Project Approval record | `Approvals` | `Approval_ID` | Project-level approval register: category, description, requester, approving authority, submission/required/actual dates, Approval_Status, priority, pending requirements, remarks. |
| Change Request approval stage | `Change_Approvals` | `Change_Approval_ID` | Ordered stage under a `Change_Request_ID`, with Stage_Key/Stage_Order, Required_Role, Assigned_To, Status, decision actor/time, comments, delegation, due date, and skip reason. |

The shared Project Controls registry configuration maps `Approvals` to the general `Approvals` table and `Approval_ID`. The governance data endpoint separately reads `Change_Approvals` and returns it as `changeApprovals`; it does not return the general `Approvals` registry rows in that governance payload.

The change-stage endpoint `apiRecordChangeApproval()` uses the `Approvals` permission module but writes `Change_Approvals`. It validates the parent Change Request, ordered stage, project user, role match, decision actor, delegation, and immutable recorded decisions. The existing Unified Action source-key ambiguity (PMS-REL-003) remains: legacy source key `Approvals` resolves to `Change_Approvals / Change_Approval_ID`, not general `Approvals / Approval_ID`.

**Canonical contract:** use explicit source keys such as `PROJECT_APPROVAL_RECORD` and `CHANGE_APPROVAL_STAGE` in any future API/Unified Action adapter. Preserve legacy source-key mapping during compatibility migration. Do not rename either ID or infer that an `Approval_ID` can identify a change stage.

## 4. Document Control

Document 27 already records the revision lifecycle and rejection dead-end as PMS-DOC-002; this review reconfirms rather than duplicates that finding.

- `Document_Record_ID` identifies one revision record; `Document_Number` groups revisions; `Revision` is sequential; `Supersedes_Document_Record_ID` points to the preceding approved revision; `Drive_File_ID` identifies a Google Drive file; `Transmittal_Number` identifies the issued transmittal.
- Creation requires the next sequential revision. When prior revisions exist, the latest revision must be Approved before another can be created. A new revision links to the latest approved record and begins Draft.
- Submission transitions Draft → UnderReview and issues a per-project transmittal number with actor/time metadata.
- Receipt acknowledgement requires the authenticated recipient to be an active project user and is immutable once recorded.
- Approval and rejection require Document_Control approve permission and only operate on UnderReview records. Approved document revisions are immutable through the governed delete path.
- Shared governance evidence validation accepts only unique, existing, same-project, Approved Document_Record_ID references.
- Document deletion checks references from Change Requests, Unified Actions, Quality evidence, EVM evidence, and document supersession links; malformed JSON evidence metadata fails closed.

### PMS-DOC-002 reconfirmation

A rejected latest revision cannot be edited/resubmitted through an inspected endpoint, and the next revision is blocked until the latest revision is Approved. The UI exposes create, submit, approve, reject, and transmittal acknowledgement, but no correction/resubmission action for the rejected record. Keep the existing owner decision open; do not silently change revision sequencing or weaken the approved-document evidence rule.

### Additional verification boundary

The UI supplies a `Drive_File_ID` value. This static review did not inspect Google Drive ACLs, file existence, file ownership, or whether a file's permissions match the PMS Project. A stored Drive ID is not proof that a recipient can access the file or that the file is restricted appropriately. Verify the intended Drive sharing model in TEST before claiming end-to-end document confidentiality.

## 5. Canonical dictionary additions

- Weekly Report `Reporting_Week`: currently free text; target should be a defined ISO week-year or other approved period key.
- Weekly Report `Reporting_Period`: currently free text; target should be a validated date-only start/end pair or a documented single-string serialization with strict parser.
- Weekly Report `Submitted_By` and `Submission_Date`: current save path overwrites both on edit; define original-submission versus last-updated attribution explicitly.
- Meeting `Meeting_Date`: date-only, strict real date; no time or timezone stored.
- Meeting `Attendees_JSON`, `Agenda_JSON`, `Decisions_JSON`: JSON arrays/objects with separate schemas; attendee entries are currently display text.
- General Project Approval and Change Approval Stage IDs and state machines remain separate.
- Document `Drive_File_ID` is an external Google Drive file identifier, not a PMS document record identifier or an access-control guarantee.

## 6. Safety and next steps

No source application code, spreadsheet, Script Properties, trigger, deployment, or production data was changed or accessed. The review remains static and is not runtime verification.

Next safe work is to consolidate the new Weekly Report period/attribution contract and Meeting field semantics into the canonical dictionary, then prepare TEST-only acceptance cases. Business decisions are needed on Weekly Report uniqueness/revision semantics, Meeting attendee identity and whether time-of-day is required, and the rejected Document revision procedure. General Project Approval and Change Approval must remain distinct in the canonical schema and relationship map.
