# Cross-Module Reference Contract Review

**Status:** Static source review; TEST/runtime verification pending  
**Source reviewed:** `audit/repository-review`  
**Scope:** Project Controls registers, Unified Actions, Change Requests, Approvals, Document Register, and meeting governance.

## 1. Project and Module references

The inspected manifest declares these project-control relationships:

| Table | Primary ID | Project reference | Optional Module reference | Important business fields |
|---|---|---|---|---|
| Risks | `Risk_ID` | `Project_ID` | `Related_Main_WBS_ID` | `Probability`, `Impact_Level`, derived `Risk_Rating`, `Risk_Owner`, `Target_Resolution_Date`, `Current_Status` |
| Issues | `Issue_ID` | `Project_ID` | `Related_Main_WBS_ID` | `Issue_Subject`, `Responsible_Person`, `Priority`, `Due_Date`, `Resolution_Date`, `Issue_Status` |
| Permits | `Permit_ID` | `Project_ID` | `Related_Main_WBS_ID` | `Permit_Name`, `Government_Agency`, `Responsible_Person`, `Permit_Status`, submission/approval/validity/expiration dates |
| Milestones | `Milestone_ID` | `Project_ID` | `Main_WBS_ID` | `Milestone_Name`, `Responsible_Person`, `Milestone_Status`, `Baseline_Date`, `Forecast_Date`, `Actual_Date` |
| Deliverables | `Deliverable_ID` | `Project_ID` | `Main_WBS_ID` | `Deliverable_Description`, `Responsible_Person`, revision, internal/client/actual submission dates, `Approval_Status`, `General_Status` |

**Naming implication:** `Main_WBS_ID` and `Related_Main_WBS_ID` are legacy references to the Module level, not to the entire hierarchy. A canonical API/data dictionary should expose `Module_ID` and map the two legacy fields by table and business meaning. Do not globally rename either field or assume all tables use the same column.

## 2. Unified Actions are polymorphic source references

The `Unified_Actions` table stores:
- `Action_ID` — action identity.
- `Project_ID` — owning project.
- `Source_Module` — source domain key.
- `Source_Record_ID` — source record identity.
- `Owner_User_ID` and `Owner_Email` — assigned owner.
- `Due_Date`, `Status`, priority, escalation, and evidence metadata.

The server-side `assertUnifiedActionSource_()` maps each supported `Source_Module` value to one or more source tables and their primary-ID columns. It scans the selected source domain and requires exactly one match, verifies project ownership, rejects archived source records, and applies an additional active-execution check for Activity sources.

This is a **polymorphic reference**, not a conventional single-table foreign key. Its integrity depends on the source-module catalogue, the per-module primary-ID mapping, uniqueness, project ownership, and lifecycle rules.

Supported source domains observed in the inspected function include Risks, Issues, Change Management, Approvals, Document Control, Quality Management, WBS Schedule (Activity), Weekly Reports, and Meetings.

**Migration requirement:** preserve the pair `Source_Module` + `Source_Record_ID` as a single semantic relationship. Canonicalize the source-module keys through a versioned mapping; do not rename or reinterpret either field independently. Any new source type needs an explicit table/ID resolver and tests for zero, one, and ambiguous matches.

## 3. Change Requests, approvals, and document evidence

The manifest and governance code show these links:
- Change Request: `Change_Request_ID`, `Project_ID`, `Source_Baseline_ID` + `Source_Baseline_Revision`, optional `Approved_Baseline_ID` + revision, and `Supporting_Document_IDs_JSON`.
- Change Approval: `Change_Approval_ID` and `Change_Request_ID`; stage order, required role, assigned approver, and decision status are validated by the approval workflow.
- Document Register: `Document_Record_ID`, `Project_ID`, and optional `Supersedes_Document_Record_ID` to express document revision lineage.
- Multiple governed records store document references in JSON arrays, including Change Requests, Unified Actions, Quality records, and EVM evidence/cost/control records.

The inspected delete guards prevent deletion of a document while supported evidence/revision references remain, reject malformed JSON evidence metadata rather than assuming it is safe, and preserve approved document revisions as immutable records. Change Request deletion is also blocked in submitted or decided workflow states and while approval, baseline, or change-set journal references exist.

**Migration requirement:** JSON-encoded ID arrays are still relationships and must be parsed, validated, mapped, and reconciled during migration. Preserve revision lineage and evidence references; do not treat JSON columns as ordinary free text.

## 4. Governance records

Meeting records are created with a Project reference and capture meeting type, title, date, chair, attendees, agenda, minutes, decisions, and status. The inspected transition logic is a state machine:
- Scheduled → Held or Cancelled
- Held → Closed
- Cancelled and Closed are terminal

Moving a meeting to Held or Closed requires minutes. Chair and attendee data have project-user validation/normalization paths. These workflow semantics should be captured in the data dictionary and not flattened into a generic project status enum.

## 5. Important constraints for canonical naming

1. Canonical hierarchy remains Project → Module → Activity → Task → Sub-Task.
2. Use canonical external/API fields such as `Project_ID`, `Module_ID`, `Activity_ID`, `Task_ID`, and `Sub_Task_ID`; retain table-specific storage aliases until a separately approved migration.
3. Preserve `Source_Module` + `Source_Record_ID` as a polymorphic reference pair.
4. Preserve JSON evidence arrays and document supersession links as typed relationships.
5. Keep separate status catalogues and transition rules for Risks, Issues, Permits, Milestones, Deliverables, Unified Actions, Change Requests, Approvals, Meetings, and Documents.
6. Do not regenerate IDs or infer foreign keys from display names.
7. Retain project ownership, Module ownership, active/archive checks, approval constraints, delete guards, audit logging, and locking.

## 6. Verification still required

This is static source inspection only. No live spreadsheet records, Apps Script properties, triggers, or deployed UI were inspected. The following must be tested against a disposable TEST spreadsheet and Apps Script project before implementation:
- Every relationship has nonblank, unique source IDs and valid Project/Module ownership.
- Unified Action source resolution returns exactly one match and rejects missing, duplicate, wrong-project, and archived sources.
- Change Request → Approval → Baseline relationships remain intact.
- Document evidence arrays and supersession chains survive export/import and a dry-run migration.
- Meeting state transitions and required minutes remain enforced.
- Archive/delete protections still block records with governed references.
- Counts, IDs, ownership, and report outputs reconcile before and after migration.

No application code, spreadsheet data, or production configuration was changed during this review.


## 7. Save-time Module-reference validation gap (static finding)

The shared `apiSaveProjectControlRecord()` path calls `changeSetValidateProjectReferences_('risk', pid, cleanRecord)` for registry records whenever either `Main_WBS_ID` or `Related_Main_WBS_ID` is supplied. The validator always checks `Main_WBS_ID`, but checks `Related_Main_WBS_ID` only when its domain argument is exactly `risk`.

Because the shared registry configuration includes Risks, Issues, and Permits, the current call causes:
- Risk `Related_Main_WBS_ID`: checked against the Module table and project owner.
- Issue `Related_Main_WBS_ID`: not checked by this validator on this save path.
- Permit `Related_Main_WBS_ID`: not checked by this validator on this save path.
- Milestone/Deliverable `Main_WBS_ID`: checked by the common path.

**Potential impact:** An Issue or Permit could be saved with a Module reference that is missing or belongs to another Project, unless another validation path rejects it. The inspected generic save function did not show an equivalent table-specific check for those two fields. This is not yet runtime-reproduced and does not establish that bad records currently exist.

**Recommended correction:** Make reference validation entity/table-aware. Validate `Related_Main_WBS_ID` for Risks, Issues, and Permits, and `Main_WBS_ID` for Milestones and Deliverables, all against the Module primary ID and same-project ownership. Do not pass every record through the Risk domain as a shortcut.

**Required TEST cases:** For each of Risks, Issues, and Permits, submit (1) a valid same-project Module ID, (2) a missing Module ID, (3) a Module ID owned by another Project, and (4) a blank optional Module reference. Confirm valid/blank cases follow the intended policy and missing/cross-project references are rejected before any write. Confirm audit log and record state remain unchanged for rejected requests.
