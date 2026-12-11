# 83 — Progress, Workload, Weekly Report, Meeting and Document Field Dictionary — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — canonical field-level dictionary  
**Review type:** Read-only manifest, UI, source and approved-policy reconciliation  
**Status:** Draft semantic profile; not approved for schema change, data repair, migration or production use.

## 1. Scope

This pass profiles:
- Progress_Updates (12 fields)
- Team_Workload (19 fields)
- Weekly_Reports (25 fields)
- Meetings (20 fields)
- Document_Register (26 fields)

Sources: DatabaseSchemaManifest.gs, Code.gs, Governance.gs, Security.gs, Documents 38, 40, 42, 54, 64, 67, 73 and 82.

No live progress, workload, weekly report, meeting, document, Drive or user-assignment records were inspected. No Apps Script function or browser workflow was executed. No source or data changed.

## 2. Progress_Updates — 12 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Log_ID | Opaque progress-log identity | Nonblank, unique. |
| Project_ID | FK to Project | Required; same Project as hierarchy refs. |
| Main_WBS_ID | Legacy Module FK | Optional compatibility reference; canonical Module_ID. |
| Activity_ID | Legacy Activity FK | Current save path supports Activity only; H-DEC-11 requires typed Activity/Task/Sub-Task node reference. |
| Log_Date | Date-only | UI uses date input; server lacks strict real YYYY-MM-DD parser (PMS-DATA-013). |
| Quantity_Accomplished | Optional non-negative decimal quantity | Fractional values allowed; define precision and inherited unit. No unit field exists on this table. |
| Reported_Progress_Pct | Percentage 0–100 | Distinguish submitted report from approved/applied schedule progress. |
| Submitted_By | Submitter identity snapshot | Team Member self-submission restrictions; stable User_ID recommended. |
| Submitted_By_Email | Submitter email snapshot | Compatibility/display; must not override User_ID. |
| Approval_Status | Progress review state | Submitted/Approved/Rejected; separate from Activity/Task status. |
| Approved_By | Reviewer identity snapshot | Stable User_ID recommended; submitter must not approve own record. |
| Notes | Supporting narrative | Define length and sensitivity. |

**H-DEC-11 approved gap / PMS-REL-006:** current Daily Progress Log UI/API supports Activity references only. Team Members must be able to report at the lowest applicable Activity/Task/Sub-Task node. Future contract requires node type + ID, complete ancestry, Project assignment scope, evidence, separate submission/approval/calculated progress and no double-counting. Preserve legacy Activity-level logs.

## 3. Team_Workload — 19 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Assignment_ID | Opaque workload-assignment identity | Nonblank, unique. Distinct from Project_Assignments.Assignment_ID. |
| Employee_ID | Employee identity/reference | Determine whether Users.User_ID, external HR ID or legacy employee code; do not assume. |
| Employee_Name | Display-name snapshot | Not a principal key. |
| Position | Descriptive position | Keep separate from Project_Role and Users.Position until readers are reconciled. |
| Department_Or_Team | Descriptive organizational value | Keep separate from Users.Department and Project_Role. |
| Main_Scope_Of_Responsibility, Supporting_Scope | Descriptive scope text | Define length and structured/free-text semantics. |
| Assigned_Project_ID | FK to Project | Project scope for workload assignment; distinct from Project_ID and employee identity. |
| Main_WBS_ID | Optional Module FK | Legacy name; canonical Module_ID. |
| Assignment_Start_Date, Assignment_End_Date | Date-only | Strict real dates; define inclusive/exclusive boundary and end-before-start validation. |
| Workload_Allocation_Pct | Percentage/decimal allocation | UI currently 0–200 in integer steps; preserve over-allocation visibility until owner confirms policy. Define precision and whether >100 is permitted. |
| Assignment_Status | Workload assignment state | Distinct from Project_Assignments.Assignment_Status; exact enum/transition needs source inventory. |
| Project_Manager_Remarks | Descriptive text | Define length/sensitivity. |
| Record_Revision | Positive integer revision | Stale-write protection for governed Change Set. |
| Change_Set_ID, Change_Request_ID | Opaque transaction/provenance refs | Validate same-Project journal/request. |
| Updated_By | Actor identity snapshot/reference | Stable User_ID recommended. |
| Updated_At | Timestamp instant | Latest update time. |

**Identity distinction:** Employee_ID, Employee_Name and Assigned_Project_ID have different meanings. Do not use Employee_Name as identity or conflate workload assignment with Project_Assignments access membership.

## 4. Weekly_Reports — 25 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Report_ID | Opaque weekly report identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Reporting_Week | Period key/label | Current free text; define canonical ISO week-year key or another explicit standard. |
| Reporting_Period | Date range representation | Current free text; target start/end date-only fields or versioned structured range. |
| Main_WBS_ID | Optional Module FK | Legacy name; canonical Module_ID. Define Project-wide versus Module-scoped uniqueness. |
| Ongoing_Activities, Accomplishments, Pending_Activities, Issues_Encountered, Mitigation_Measures, Next_Steps | Narrative report fields | Text; define length and whether Markdown/plain text is allowed. |
| Responsible_Team_Lead | Person identity/display reference | Resolve User_ID/email/free-text semantics. |
| Overall_Planned_Progress, Overall_Actual_Progress | Percentage 0–100 | Define source/period and distinction from Project Register values. |
| Management_Support_Needed | Narrative or Boolean-like field | Current UI/source semantics require exact profile; do not infer from name. |
| Project_Status | Project status snapshot/key | Must preserve Project status vocabulary; define point-in-time snapshot versus live reference. |
| Key_Accomplishments, Activities_Completed, Planned_Activities, Major_Concerns, Risks_and_Issues, Management_Attention_Required | Additional narrative fields | Preserve distinct legacy report fields until UI/report/export consumer mapping is complete. |
| Submitted_By | Submitter identity snapshot | Current save overwrites on each edit; decide original submitter versus last editor. |
| Submission_Date | Timestamp instant | Current save overwrites on every edit; distinguish initial submission from last update. |
| Remarks | Descriptive text | Define length/sensitivity. |

**PMS-WKR-001:** current UI fields are free text; server does not reconcile Reporting_Week with Reporting_Period, enforce date-range format, uniqueness or overlap. There is no explicit review state/version. Define one report per Project + optional Module + period only if this matches business practice. Preserve both original submission attribution and later editor attribution in a future versioned contract.

## 5. Meetings — 20 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Meeting_ID | Opaque meeting identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Meeting_Type | Meeting category key/text | Exact vocabulary and whether controlled enum require UI/source inventory. |
| Title | Required short text | Define length. |
| Meeting_Date | Date-only | Strict real YYYY-MM-DD. |
| Chair_Email | Chair identity email | Must resolve to one active Project user; stable User_ID recommended. |
| Attendees_JSON | Versioned JSON array of attendee entries | Current UI permits names or emails; not all attendees are necessarily registered Users. Define type, deduplication and privacy. |
| Agenda_JSON | Versioned JSON object/array | Validate shape, size and unknown-key behavior. |
| Minutes | Narrative text | Required for Held/Closed transitions; define length and retention. |
| Decisions_JSON | Versioned JSON object/array | Validate shape, size and relationship to follow-up actions. |
| Status | Meeting-specific state machine | Scheduled → Held → Closed or Scheduled → Cancelled; separate from all other module states. |
| Cancellation_Reason | Bounded text | Required when Cancelled. |
| Created_By, Updated_By, Held_By, Closed_By | Actor identity snapshots | Stable User_ID recommended; preserve email snapshots for history. |
| Created_At, Updated_At, Held_At, Closed_At | Timestamp instants | Event-specific times; nullable until the corresponding transition. |

**Observed controls:** active Project assignment, active chair resolution, up to 100 attendee text values, JSON validation, minutes required for Held/Closed, cancellation reason required, distinct permission for Closed and audit attribution.

## 6. Document_Register — 26 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Document_Record_ID | Opaque internal document-record identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Document_Number | Project/document-control identifier | Define uniqueness scope, numbering pattern and immutable/revision behavior. |
| Title | Required document title | Define length. |
| Document_Type | Document category key | Exact controlled vocabulary and legacy aliases need inventory. |
| Revision | Document revision identifier | Define string/sequence semantics and supersession ordering. |
| Status | Document-control state machine | Draft/UnderReview/Rejected/Approved observed; preserve separate state machine. |
| Transmittal_Number | Transmittal identifier | Define uniqueness and relationship to external transmittal records. |
| Transmittal_Issued_By, Transmittal_Received_By | Actor/recipient identity snapshots | Determine User_ID/email/name or external organization representation. |
| Transmittal_Issued_At, Transmittal_Received_At | Timestamp instants | Event times; null until issued/received. |
| Transmittal_Receipt_Comments, Reviewer_Comments | Narrative text | Define length and retention. |
| Submitted_By, Reviewed_By, Approved_By | Actor identity snapshots | Stable User_ID recommended; preserve historical email/name. |
| Submitted_At, Reviewed_At, Approved_At | Timestamp instants | Separate lifecycle events; nullable until event. |
| Expiry_Date | Date-only | Strict real date; define blank/no-expiry and expiry action. |
| Drive_File_ID | External Google Drive file identifier | Not Document_Record_ID and not proof of file existence/access; validate through permitted Drive service only in approved TEST/production workflow. Never expose without access policy. |
| Supersedes_Document_Record_ID | Self-FK to prior document record | Same Project; no cycles; revision progression and supersession chain. |
| Created_By | Creator identity snapshot | Stable User_ID recommended. |
| Created_At, Updated_At | Timestamp instants | Creation/latest update. |

**Observed lifecycle issue:** a rejected latest revision has no visible correction/resubmission path and blocks the next revision until latest is Approved (PMS-DOC-002). Do not change this policy without defining correction, resubmission, supersession and audit behavior.

## 7. Cross-table invariants and findings

1. Progress log hierarchy refs must resolve within Project and agree with Module/Activity/Task/Sub-Task ancestry.
2. H-DEC-11 requires Team Member progress reporting at the lowest applicable execution node; preserve Activity history and no-double-counting roll-up.
3. Workload Assigned_Project_ID is the Project scope; it is not the same as Employee_ID or a Project access assignment.
4. Weekly report period identity must be consistent across week key, date range, Project and optional Module scope.
5. Meeting chair must be active Project user; attendees may remain external/name-only if policy permits.
6. Document_Record_ID and Drive_File_ID are distinct identities; Drive file existence/access must not be inferred from the string.
7. Document supersession must remain same-Project and acyclic.
8. All actor fields need stable User_ID in future contracts where an internal user is required, while retaining historical snapshots.
9. Keep workflow states distinct across Progress, Weekly Reports, Meetings, Documents and Quality.

Existing findings retained:
- PMS-REL-006: Team Member Task/Sub-Task progress submission missing.
- PMS-DATA-013: Progress Log date strict validation.
- PMS-DATA-009: workload over-allocation semantics/UI max 200.
- PMS-WKR-001: weekly reporting period and attribution policy.
- PMS-DOC-002: rejected document revision correction/resubmission.
No new finding is created in this pass.

## 8. Remaining contract decisions

- Progress quantity unit inheritance, aggregation and rounding.
- Whether workload >100% is permitted and up to what limit.
- Weekly report period format, uniqueness, overlap, revision and original submitter attribution.
- Meeting type vocabulary, attendee identity/privacy and JSON schema.
- Document type/revision vocabulary, expiry behavior and rejected revision correction path.
- Which identity fields are internal User_ID references versus external names/emails.
- Field sensitivity and retention for minutes, reports, evidence and Drive identifiers.

## 9. Disposition

This pass profiles five tables but does not complete all UI/API/report/export/permission/retention mappings. No field is Approved or Ready for TEST contract. No source/schema/data changes are authorized.

No live records, Drive files, meetings, progress logs or user identities were inspected. No application source, spreadsheet, Script Property, trigger or deployment changed.
