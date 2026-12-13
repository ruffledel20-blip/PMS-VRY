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

## 7. Remaining field semantics and registry validation

The full root-source pass confirmed the following table-specific contracts:

- **Milestones:** `Milestone_Name` is marked required in the UI; `Milestone_Status` options are Pending, In Progress, Completed, Delayed and Missed. Baseline_Date, Forecast_Date and Actual_Date are optional date inputs. The shared backend writer does not enforce the required name, status domain or date format.
- **Deliverables:** `Deliverable_Description` is marked required; Revision_Number is a free-text label (the UI placeholder is `Rev 0`), not a numeric sequence. Internal_Submission_Date, Client_Submission_Date and Actual_Submission_Date are optional date inputs. Approval_Status options are Not Submitted, Under Internal Review, Submitted to Client, Approved, Approved with Comments and Rejected. General_Status options are Not Started, In Progress, Submitted, Approved, Delayed and Closed. Priority options are Low, Medium, High and Critical. The backend does not enforce these values or date formats.
- **Risks:** Risk_Description is marked required; Current_Status UI options are Open, Mitigating, Monitoring, Escalated and Closed; Target_Resolution_Date is an optional date input. Probability/Impact validation remains separately tracked by PMS-GOV-006. The generic backend writer does not enforce the description, status or date contracts.
- **Issues:** Issue_Subject is marked required; Priority options are Low, Medium, High and Critical; Issue_Status options are Open, In Progress, Escalated, Resolved and Closed; Due_Date and Resolution_Date are optional date inputs. The generic backend writer does not enforce the subject, enum or date contracts.

The endpoint's security argument schema requires only an object payload; no nested `API_V2_OBJECT_SCHEMAS_` entry supplies registry-specific requiredness or domain validation. This is recorded as PMS-GOV-007 / DEP-068 / XWP-019 / TST-GOV-004. The field dictionary now distinguishes UI-only requiredness and domains from backend-enforced contracts. No historical values were changed.

## 8. Baseline lifecycle, snapshot validation and deletion protections

- Project_Baselines creation assigns the next Project-local Revision_Number under ScriptLock. Change Requests capture the latest baseline ID/revision when created; submission rechecks that the source is the latest approved baseline. Approval requires the source and target to be the latest consecutive approved revisions in the same Project. Change Set journal reconciliation rechecks both recorded ID/revision pairs and snapshot validity.
- The schemaVersion 3 snapshot writer always emits `mainWbs`, `activities`, `subActivities`, `tasks`, `dependencies` and `scheduleCalendar`. The approval/history validator currently requires only `mainWbs`, `activities`, `dependencies` and calendar state; it does not require `subActivities` or `tasks`, nor check that embedded rows belong to the baseline's Project. Added PMS-SCH-029 / DEP-066 / XWP-017 / TST-SCH-004. The writer's Project filters are preserved; validation must be strengthened before canonical approval/import, without rewriting historical snapshots.
- No ordinary Project_Baselines delete/archive API or UI path was found in the complete 16-file root-source scan. The only delete is guarded compensation when baseline creation fails. No restore endpoint for a baseline was identified; Change Request baseline transitions are controlled by source/target revision validation.
- Meetings have create and transition paths only: Scheduled to Held/Cancelled, then Held to Closed. Cancellation requires a reason; Held/Closed requires minutes. Meetings may be a Unified Action source, but no meeting delete/archive endpoint was found in the root source scan.
- Milestones, Deliverables, Risks and Issues have no Is_Archived column in the current manifest and no dedicated archive endpoint. Their normal removal path is the Project Controls delete endpoint. Risk and Issue deletion checks Unified Action references; no separate Milestone/Deliverable FK consumer was found in this source pass. Historical report snapshots are not persisted by these readers.

## 9. Full Notifications source census

The complete root-source scan covered all 16 root `.gs`/`.html` files. There is no Notifications table in the 47-table manifest, no Notifications key in `DB_CONFIG.TABS`, and no active Notifications writer, reader, API endpoint or UI data consumer. The only case-insensitive source matches are prose/comment references to stakeholder notifications. Notifications is therefore not an unclassified manifest table; it is absent from the current runtime schema and root-source application contract. Revisit only if a concrete notification subsystem or external integration is introduced.

## 10. Control status

PMS-SCH-029, PMS-REP-001 and PMS-GOV-007 are audit findings only. No application code, manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.

## 11. Change Request and approval field semantics

- Change_Request_ID is generated with the CR prefix. Project_ID is the required owning Project. Requested_At and Created_At are creation timestamps; Decision_At is stamped on each successful status transition; Updated_At is refreshed on create and transition.
- Change Request status is a controlled state machine: Draft→Submitted/Withdrawn, Submitted→InReview/Withdrawn, InReview→Approved/Rejected/Withdrawn; final states are terminal. Submission checks impact assessment completeness and approved document evidence.
- Source_Baseline_ID/Revision are captured at creation from the latest Project baseline and revalidated as the latest approved source at submission. Approved_Baseline_ID/Revision are set on approval and must identify the next consecutive approved revision in the same Project. Change Set journal reconciliation rechecks both pairs.
- Change_Approval_ID is generated with the CHGAPP prefix. Each approval row belongs to one same-Project Change Request. Stage_Key and positive Stage_Order are unique within that request. Assigned_To must resolve to an active same-Project User whose role matches Required_Role. Status is Pending/Approved/Rejected/Skipped; decisions are immutable, only the assigned approver may approve/reject, and only an Administrator may skip with a reason. Due_At is optional but strictly validated as YYYY-MM-DD.
- Change Approval stages cannot be permanently deleted through the Project Controls delete path. Submitted or decided Change Requests cannot be deleted; draft/withdrawn deletion is still blocked when approvals, EVM cost baselines or Change Set journal rows reference the request.
- The remaining Change Request and Change Approval fields with source evidence have been classified in FIELD_DICTIONARY_BASELINE.csv. No new finding was required in this pass; these contracts reinforce the existing cross-ledger provenance and approval-segregation design.

## 12. Complete Project Controls registry coverage

The shared registry configuration contains seven registries: Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals. The generic `apiSaveProjectControlRecord` path is used by all seven. The earlier PMS-GOV-007 evidence is therefore broadened to all seven forms:

- Permits requires Permit_Name and Government_Agency in the UI; Permit_Status options are Not Started, Preparing Docs, Submitted, Under Review, Approved, Issued, Expired and Rejected. Its five date fields are optional HTML date inputs. Required_Documents and Pending_Requirements are free text, not JSON document references.
- Repository requires Repository_Name and Repository_URL in the UI. Cloud_Storage_Provider and Access_Classification have UI dropdown domains. The backend only prefixes `https://` when the URL lacks a scheme; it does not validate URL syntax or resource existence.
- Approvals requires Approval_Description in the UI. Approval_Category, Approval_Status and Priority have UI dropdown domains; the three date fields are optional HTML date inputs. Requesting_Person and Approving_Person_Or_Authority are free-text labels, not User FKs.

These are all current UI contracts, not server-side validation. The field dictionary now records all seven registries and distinguishes browser-required/domain metadata from backend enforcement. PMS-GOV-007, DEP-068, XWP-019 and TST-GOV-004 now explicitly cover all seven. No runtime source or historical data was changed.

## 12. Snapshot foreign-key and consumer reconciliation — 2026-12-13

Revalidated Project_Baselines.Snapshot_JSON under PMS-SCH-029 across the snapshot writer, Change Request/Change Set validators, Gantt and Project Controls readers, UI clients and schedule CSV export.

- Writer: buildProjectBaselineSnapshotUnderLock_ emits schemaVersion 3 with mainWbs, activities, subActivities, tasks, dependencies and scheduleCalendar. Each row array is filtered to the owning Project; active schedule dependencies only are captured. The calendar block preserves the current immutable Calendar_ID, Version, Assignment_Version and Definition_Hash, or an explicit unassigned state.
- Approval/history validator: assertChangeApprovalBaselineSnapshot_ requires schemaVersion 3, mainWbs, activities and dependencies arrays plus valid calendar state. It does not require subActivities/tasks arrays or validate embedded row Project_ID ownership. getApprovedProjectBaselines_ applies this validator to every approved baseline; Change Request transitions and Change Set validation reuse it.
- Gantt reader/UI: apiGetGanttAndBaselines returns raw Project_Baselines rows without invoking the approval/history validator. Both index.html and Presentation.html parse Snapshot_JSON directly and use snap.mainWbs || [], snap.activities || [], snap.subActivities || [] and snap.tasks || []; malformed JSON is silently ignored by the display catch block. The baseline selector/table displays metadata, while the selected baseline overlay depends on these embedded arrays.
- Project Controls and portfolio readers: apiGetProjectControlsInputs and apiGetPortfolioControlsSummary call buildAppsScriptBaselineSummary_. That helper requires only snapshot.activities; missing subActivities/tasks are treated as empty arrays and can still yield available=true. It does not validate schemaVersion or embedded row Project_ID ownership before comparing IDs/dates. This is a separate reader behavior under the same PMS-SCH-029 contract gap.
- Export: the scoped schedule CSV includes Project_Baselines as raw rows, including Snapshot_JSON; no snapshot normalization is applied. This preserves the stored payload but does not independently validate it.
- Lifecycle: no ordinary baseline delete/archive API was found; deletion is only transaction compensation after failed creation. Historical snapshots remain immutable. Full database import still lacks row-level FK/snapshot preflight under PMS-MIG-002.

Disposition: expand PMS-SCH-029 / DEP-066 / XWP-017 / TST-SCH-004 with the Gantt, Project Controls, portfolio and raw export consumers. No new finding is required. TST-SCH-004 remains NOT_STARTED. Do not rewrite, regenerate or repair historical Snapshot_JSON.
