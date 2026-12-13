# Project Controls and Baseline Source Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Read-only source review of Project Controls registries, risk scoring, Meetings and Project_Baselines.  
**Result:** One new confirmed finding; no runtime or data changes.

## 1. Project Controls registry identity and ownership

- `CONTROLS_REGISTRY_CONFIG` maps Milestones, Deliverables, Risks and Issues to their physical tables, ID columns and generated ID prefixes (MIL, DEL, RSK and ISS).
- `apiSaveProjectControlRecord` requires a Project_ID, verifies the Project is active, enforces the selected record's Project ownership on update, and uses the shared generated-ID/audit writer.
- `insertRecordWithGeneratedId_` runs under ScriptLock, checks the candidate against existing IDs in the target table, then appends the record. These writer contracts support classifying the four registry IDs as generated table-local primary keys; they do not prove that historical duplicate IDs are absent.
- The registry writer validates supplied `Main_WBS_ID` and `Related_Main_WBS_ID` references against an active Module in the same Project. The Module association is optional; Project_ID remains record ownership. This matches the established project-wide versus Module-scoped reporting model.
- `Responsible_Person`, `Risk_Owner` and similar labels are free text in these forms; no User foreign-key contract is established by this writer.

## 2. Risk scoring validation finding

**Finding:** PMS-GOV-006 (MEDIUM, OPEN)  
**Dependency:** DEP-065  
**Cross-work-package group:** XWP-016  
**Acceptance test:** TST-GOV-003

Evidence:
- `index.html`, `REGISTRY_SCHEMAS.Risks` (lines 3470–3471): Probability and Impact labels include an asterisk, but neither field sets `required: true`. The select renderer emits no required attribute for selects without that metadata and provides no blank option, so an untouched form defaults to its first option.
- `Code.gs`, `apiSaveProjectControlRecord` (lines 5220–5272): the Risk branch derives Risk_Rating but does not validate Probability or Impact against the allowed five-value domains before saving.
- `Code.gs`, `computeRiskRatingLabel_` (lines 5192–5214): parseable values are accepted, while blank or unrecognized values fall through to score 3. The parser also uses `parseInt`, so malformed numeric-prefixed strings can be accepted as a valid score.

Required design:
1. Define the exact accepted stored values for Probability and Impact.
2. Require explicit UI selection and enforce the same whitelist at the backend boundary.
3. Reject blank, malformed, out-of-range and unsupported values; do not substitute 3.
4. Calculate Risk_Rating only after both source values pass validation.
5. Keep historical invalid values unchanged and surface them as review exceptions until explicitly reconciled.

No source-code fix is made in this audit.

## 3. Project_Baselines

- `apiCreateProjectBaseline` requires WBS_Schedule.Approve and an active Project.
- Baseline_ID is generated using the shared ID helper; Revision_Number is assigned as the next Project-local revision under ScriptLock.
- Approved_By is a display snapshot of authenticated Full_Name and email; Approved_Date is generated as yyyy-MM-dd.
- Snapshot_JSON is generated from a Project-scoped schemaVersion 3 snapshot, including the schedule/calendar basis and execution records. It is immutable historical evidence; preserve schemaVersion 3 snapshots unchanged.
- No normal baseline deletion workflow was identified in the inspected Code.gs functions; the observed deletion is compensation for a failed create transaction. This is not proof that no other source file contains a maintenance path.

## 4. Meetings and Notifications

- `Governance.gs` `apiSaveMeetingRecord` requires an existing active Project and project assignment. A supplied Chair_Email must resolve to an active registered User with an active assignment to the same Project.
- Attendees are stored as a JSON list of text labels, capped at 100; they are not resolved to Users and may include external attendees.
- Meeting status transitions are Scheduled → Held or Cancelled, then Held → Closed. Minutes are required before Held or Closed. Event actor fields are email snapshots.
- The inspected Code.gs/Governance.gs paths expose meeting creation and transition; a dedicated meeting delete writer was not identified in this pass.
- No active Notifications writer/reader was found in the inspected Code.gs, Governance.gs, ChangeSet.gs, EVM.gs, index.html and Presentation.html files. Notifications remains unclassified pending a complete root-source scan; absence in these files is not evidence that the manifest table is unused.

## 5. Field dictionary reconciliation

The field dictionary was updated for:
- Generated primary IDs and required Project foreign keys for Milestones, Deliverables, Risks, Issues and Project_Baselines.
- Optional canonical Module references for Milestones, Deliverables, Risks and Issues.
- Project_Baselines revision, actor snapshot, date and immutable snapshot semantics.
- Risk Probability/Impact's current unvalidated input state.

These updates describe current source behavior. They do not approve the future canonical JSON schema or authorize runtime changes.

## 6. Control and safety status

- One new finding was recorded: PMS-GOV-006.
- No application source, database, schema manifest, spreadsheet, binding, TEST data or production data was modified.
- No migration, deployment, paid service or production operation was performed.
