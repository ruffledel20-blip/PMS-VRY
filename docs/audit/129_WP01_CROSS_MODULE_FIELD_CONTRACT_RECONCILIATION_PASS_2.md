# 129 — WP-01 Cross-Module Field Contract Reconciliation — Pass 2

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source manifest:** `DatabaseSchemaManifest.gs` at the reviewed branch head  
**Related documents:** 108, 110–121, 127–128  
**Status:** Additional cross-module field-contract draft; not approved for schema generation or migration  
**Safety:** Static manifest and source review only. No live spreadsheet, Apps Script runtime, TEST or Production environment was accessed.

## 1. Manifest reconciliation

The current runtime manifest contains **47 tables and 771 declared headers**. This is a source-level inventory; it does not prove that live spreadsheets have matching tabs, headers or rows.

Document 114 covers the five core hierarchy tables (157 current fields). Document 115 covers the principal typed execution references and several module-level references. This pass reconciles additional fields and JSON references in dependent tables that can affect hierarchy migration, schedule, approvals, evidence, reporting, and historical snapshots.

The canonical JSON schema remains absent and the runtime manifest remains non-authoritative. This document does not promote the runtime manifest to schema authority.

## 2. Correction to Document 114

Document 114, Project table, currently classifies `Progress_Method` as a decimal percentage. That is a documentation error.

**Correct contract:**
- Current physical field: `Projects.Progress_Method`
- Canonical field: `Progress_Method`
- Logical type: controlled enum/key, not numeric percentage.
- Canonical keys: `APPROVED_ACTIVITY_WEIGHTS`, `MANUALLY_APPROVED_WBS_WEIGHTS`, `QUANTITY_BASED_ACCOMPLISHMENT`, `ACCEPTED_QUANTITY_BASED_ACCOMPLISHMENT`, `DURATION_BASED_WEIGHTING`.
- Legacy display labels are accepted only by a versioned compatibility adapter.
- Unknown values block recalculation and require reconciliation; they must not silently default to a different method.

This correction follows H-DEC-05 in Document 108. The field remains Project configuration, not an execution-node weight or progress percentage.

## 3. Additional field contracts

### 3.1 Change_Requests — 19 fields

| Current field | Target contract |
|---|---|
| Change_Request_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK; every baseline, approval, supporting document and typed affected-node reference must resolve within this Project. |
| Title | Required bounded text. |
| Description | Optional text; preserve exact submitted content. |
| Rationale | Required text; preserve decision rationale. |
| Status | Controlled Change Request workflow state; separate from execution Status. Use existing transition function/state machine, not free-form text. |
| Requested_By | Stable `Requested_By_User_ID` plus historical email snapshot for new records; preserve legacy text. |
| Requested_At | Server timestamp instant. |
| Impact_Assessment_JSON | Versioned structured JSON. Existing area-level affected/summary contract remains compatible. If individual execution nodes are identified, add a typed `affectedExecutionNodes[]` structure with node type and ID; derive Module/Activity/Task/Sub Task ancestry server-side. Never infer node type from an untyped ID or hide node IDs in narrative summary text. |
| Supporting_Document_IDs_JSON | Typed list of immutable Document_Register record IDs; every document must belong to the same Project and resolve to the submitted revision. |
| Source_Baseline_ID / Source_Baseline_Revision | Required source baseline provenance for submission; same Project and exact revision. |
| Approved_Baseline_ID / Approved_Baseline_Revision | Set only by the approved transition; same Project and next consecutive approved revision. |
| Decision | Decision/reason text; immutable decision history should be preserved through audit. |
| Decision_By | Stable actor User_ID plus email snapshot for new records. |
| Decision_At | Server timestamp instant. |
| Created_At / Updated_At | Server timestamps. |

**Source observation:** `apiSaveChangeRequest` captures the latest Project baseline, validates supporting documents through the governance evidence helper, and stores impact assessment JSON. `apiTransitionChangeRequest` validates source/approved baseline ownership and revision order. The impact JSON currently does not define typed execution-node IDs. Preserve the baseline gates and add typed node references only where the change scope actually identifies affected execution nodes.

### 3.2 Change_Approvals — 15 fields

| Current field | Target contract |
|---|---|
| Change_Approval_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Change_Request_ID | Required same-Project Change_Request FK. |
| Stage_Key | Stable controlled approval-stage key. |
| Stage_Order | Positive integer, unique within the Change Request approval chain. |
| Required_Role | Workflow eligibility metadata only; not a permission grant. |
| Assigned_To | Replace email-only authority with `Assigned_To_User_ID` plus email snapshot. Resolve one active User and active Project Assignment. |
| Status | Controlled approval-stage state: Pending, Approved, Rejected, Skipped; transition authority and reasons enforced server-side. |
| Decision | Decision/reason; required for rejection/skip as appropriate. |
| Decision_By | Stable actor User_ID plus email snapshot. |
| Decision_At | Server timestamp instant. |
| Comments | Optional bounded text. |
| Delegated_From | Stable delegating actor identity plus display snapshot; only where delegation policy permits. |
| Due_At | Timestamp instant, not date-only. |
| Skip_Reason | Required when stage is Skipped. |

**Authorization distinction:** the assigned approver's workflow eligibility and the caller's Project/module `Can_Approve` permission are separate checks. A matching `Required_Role` or `Project_Role` must never independently grant API access. Existing separation-of-duties checks (including requester cannot approve/reject own change) remain.

**Source observation:** `apiRecordChangeApproval` resolves the assigned user by email and compares role metadata to `Required_Role`; decision actors are checked against the assigned email, and Administrator skip requires a reason. This needs a stable User_ID migration and a separate review against P0-D-04. Do not remove workflow eligibility checks merely because they are not permission grants.

### 3.3 Project_Calendars — 8 fields

| Current field | Target contract |
|---|---|
| Calendar_Version_ID | Immutable opaque version-record ID. |
| Calendar_ID | Stable logical calendar ID. |
| Version | Positive monotonically increasing integer within Calendar_ID. |
| Definition_JSON | Versioned canonical calendar definition (working week, holidays, exceptions, timezone and effective rules). |
| Definition_Hash | Deterministic hash of canonicalized definition; immutable. |
| Created_By | Stable actor User_ID plus email snapshot for new records. |
| Created_At | Server timestamp instant. |
| Change_Reason | Required reason for a new version; preserve prior versions. |

Calendar definitions are immutable after creation. A correction creates a new version; it does not overwrite a version already assigned to a Project or captured in a baseline.

### 3.4 Project_Calendar_Assignments — 11 fields

| Current field | Target contract |
|---|---|
| Calendar_Assignment_ID | Immutable opaque ID. |
| Project_ID | Required Project FK. |
| Calendar_ID | Required logical calendar FK. |
| Calendar_Version | Required exact immutable calendar version. |
| Assignment_Version | Positive consecutive Project assignment version. |
| Status | Controlled assignment state; one effective active assignment at a time. |
| Effective_From / Effective_To | Strict date-only boundaries; inclusive/exclusive convention must be explicit and consistent. |
| Assigned_By | Stable actor User_ID plus email snapshot. |
| Assigned_At | Server timestamp instant. |
| Supersedes_Assignment_ID | Optional FK to prior assignment in same Project; no cycles. |

A baseline records Calendar_ID, Calendar_Version, Assignment_Version and Definition_Hash. Schedule calculations must not silently switch to the latest calendar version after a baseline or calculation has captured a prior version.

### 3.5 Document_Register — 26 fields

Hierarchy-linked use is primarily through evidence references, not a direct execution-node FK.

| Current field(s) | Target contract |
|---|---|
| Document_Record_ID | Immutable opaque document-record/revision ID; evidence links target this exact record. |
| Project_ID | Required Project FK; every evidence consumer validates same-Project ownership. |
| Document_Number | Stable logical document number; unique according to Project/document-control policy. |
| Revision | Controlled revision identifier; a new revision creates a new record and does not mutate a previously referenced revision. |
| Status | Controlled Document Control lifecycle state; only eligible/approved records may be used where evidence policy requires. |
| Transmittal_Number and Issued/Received By/At/Comments fields | Preserve transmittal provenance; actor fields become stable User_ID plus email snapshot where the actor is an application user. |
| Reviewer_Comments | Preserve review history; do not overwrite prior review decisions. |
| Submitted_By / Submitted_At | Submitter identity and server timestamp. |
| Reviewed_By / Reviewed_At | Reviewer identity and server timestamp. |
| Approved_By / Approved_At | Approver identity and server timestamp. |
| Expiry_Date | Strict date-only; expired evidence is not treated as currently valid where the workflow requires validity. |
| Drive_File_ID | External file identifier; access classification and permission checks remain separate from execution-node access. |
| Supersedes_Document_Record_ID | Optional same-Project FK to the exact prior document revision; no cycles. |
| Created_By / Created_At / Updated_At | Actor attribution and server timestamps. |

Quality, EVM, Change Requests, Unified Actions and other evidence lists must reference Document_Record_ID values, validate Project scope and retain the exact referenced revision. Do not replace an old evidence ID with the latest revision automatically.

### 3.6 Quality_Actions — 13 fields

- `Quality_Action_ID`: immutable primary ID.
- `Project_ID`: required Project FK.
- `NCR_ID`: required same-Project NCR FK; the action's execution ancestry is derived through the NCR and its linked Inspection, not independently guessed.
- `Action_Type`, `Status`: controlled action/workflow catalogues with server-enforced transitions.
- `Description`: required bounded text.
- `Owner_User_ID`: stable User_ID; must resolve an active Project Assignment when assignment is required.
- `Owner_Email`: display/history snapshot only.
- `Due_Date`: strict date-only.
- `Verification_Method`: controlled method or bounded text per approved catalogue.
- `Verified_By`: stable actor User_ID plus email snapshot; independent verification rules apply.
- `Verified_At`: server timestamp.
- `Evidence_Document_IDs_JSON`: typed Document_Record_ID list, same-Project and revision-checked.

A Quality Action remains linked to its NCR. Do not add a second independent execution-node reference unless a separate business need is approved; otherwise the NCR/Inspection typed node remains the single source of ancestry.

### 3.7 EVM_Actual_Costs — 18 fields

- `Actual_Cost_ID`: immutable primary ID.
- `Project_ID`: required Project FK.
- `Cost_Baseline_ID` + `Baseline_Revision`: exact approved same-Project cost baseline provenance.
- `Cost_Date`: strict date-only and inside its control period.
- `Control_Period`: controlled period key in the referenced baseline.
- `Cost_Category`: controlled category.
- `Description`: bounded descriptive text.
- `Actual_Cost_Amount`: nonnegative decimal money.
- `Currency_Code`: ISO 4217; must match approved baseline currency.
- `Source_Financial_ID`: optional same-Project Financial_Monitoring FK; category must match and duplicate source posting is rejected.
- `Evidence_Document_IDs_JSON`: typed same-Project Document_Record_ID list.
- `Approval_Status`: controlled submitted/approved/rejected state; only approved costs contribute.
- `Submitted_By` / `Approved_By`: stable actor User_ID plus email snapshot.
- `Submitted_At` / `Approved_At`: server timestamps.
- `Record_Revision`: positive integer incremented on governed updates.

Actual Cost is a financial record, not an execution node. Do not add hierarchy ancestry merely because it is included in the same Project or may have a Financial_Monitoring Module reference.

### 3.8 EVM_Period_Snapshots and EVM_Period_Controls

- Both tables require Project_ID, exact Cost_Baseline_ID and Baseline_Revision, Control_Period and server-generated calculation/submission/approval timestamps and actor identity.
- `EVM_Period_Snapshots.Earned_Value_Evidence_IDs_JSON` is a typed list of EV_Evidence_ID values; `Actual_Cost_Record_IDs_JSON` is a typed list of Actual_Cost_ID values. Validate every ID against the same Project, baseline revision and period before snapshot creation.
- `EVM_Period_Controls.Evidence_Document_IDs_JSON` is a typed Document_Record_ID list.
- Calculated money and performance indices must use the baseline currency and validated source records; do not accept client-computed totals as authoritative.
- Snapshot and control records are immutable after finalization/approval except through a governed correction/revision path. Preserve the calculation basis and record revisions.

These tables summarize typed evidence; they do not introduce a new execution-node reference.

### 3.9 Weekly_Reports — 25 fields

- `Report_ID`: immutable primary ID; `Project_ID` required.
- `Main_WBS_ID`: Module-level scope only; canonical target `Module_ID`, optional where the report is Project-wide.
- `Reporting_Week` / `Reporting_Period`: normalized period key and explicit date boundaries; do not infer dates from a free-form label.
- `Overall_Planned_Progress` / `Overall_Actual_Progress`: report snapshots, not authoritative execution-node progress inputs.
- `Ongoing_Activities`, `Accomplishments`, `Pending_Activities`, `Issues_Encountered`, `Mitigation_Measures`, `Next_Steps`, `Key_Accomplishments`, `Activities_Completed`, `Planned_Activities`, `Major_Concerns`, `Risks_and_Issues`, `Management_Attention_Required`, `Management_Support_Needed`: narrative/reporting content; do not parse free text into typed hierarchy references.
- `Responsible_Team_Lead`: descriptive text unless an approved assignment workflow changes its meaning.
- `Submitted_By`: stable actor User_ID plus email snapshot for new records.
- `Submission_Date`: timestamp or date-only must be normalized consistently; verify current source semantics before migration.
- `Project_Status`: Project-status snapshot, not execution-node Status.
- `Remarks`: bounded text.

Weekly Reports remain reporting snapshots. They must not be used as a second progress ledger or double-counted with Progress_Updates.

### 3.10 Client_Presentations — 13 fields

- `Deck_ID`: immutable primary ID; `Project_ID` required.
- `Deck_Title`, `Focus_Scope`, `Audience_Tone`, `Custom_Prompt`: bounded presentation configuration text; prompt content is untrusted input and must not override authorization or data-scope rules.
- `Selected_WBS_JSON`: typed list of Module_ID values only; validate every Module against the same Project and allowed archive/publication policy.
- `Deck_JSON`: immutable generated presentation snapshot with explicit schema version; preserve historical content and do not silently regenerate during hierarchy migration.
- `Share_Token`: high-entropy bearer token; store only a secure hash in the target design, scope to one Project/deck, support revocation/expiry, and do not expose it in ordinary API responses or logs.
- `Created_By`, `Created_At`, `Updated_At`: stable actor identity plus email snapshot and server timestamps.
- `Status`: controlled draft/published/revoked lifecycle.

The current presentation selection is Module-level. Do not automatically add Task/Sub Task details to historical decks. New publication must use the verified Project data resolver and independently authorized fields; WBS-R-028 remains open for active-container bypass.

### 3.11 Meetings — 20 fields

Meeting records are Project-scoped governance records and do not currently contain a typed execution-node reference. `Attendees_JSON`, `Agenda_JSON` and `Decisions_JSON` are structured content, not implicit hierarchy foreign keys. Keep minutes/decisions as narrative unless a specific typed action or Change Request is created. Chair/attendee/held/closed actor fields must distinguish stable User_ID from historical email/display snapshots. Status follows the existing Scheduled → Held/Cancelled → Closed state machine; Held/Closed require minutes.

### 3.12 PMO_Snapshots and Escalations

- `PMO_Snapshots`: aggregate Project/portfolio metrics and capture metadata. It is an immutable reporting snapshot, not an execution-node source of truth. Preserve the captured values and calculation timestamp; do not recompute historical snapshots during hierarchy migration.
- `Escalations`: `Source_Type` and `Owner_Email` do not constitute a typed source-record reference or stable identity. Do not infer a hierarchy node from title/notes. If future escalation-to-record linking is required, add `Source_Entity_Type` + `Source_Entity_ID` and stable `Owner_User_ID` through a versioned contract; current schema does not provide this link.

## 4. Scope and non-inference rules

1. A Module-level foreign key remains Module-level. Do not convert it to Activity/Task/Sub Task because those levels now exist.
2. Narrative fields, JSON summaries and display names are not foreign keys. Only explicit typed fields or schema-versioned typed JSON arrays can carry hierarchy identity.
3. A Project-level record does not become a hierarchy record merely because its content mentions an Activity.
4. Evidence references point to immutable Document_Register revision records, not merely document numbers or latest revisions.
5. EVM cost records remain financial records; source Financial_ID is not an execution-node ID.
6. Unified_Actions remains Activity-only for WBS_Schedule sources in the initial migration unless a separate business requirement approves Task/Sub Task action sources. Do not expand supported source types as a side effect of renaming tables.
7. Preserve historical JSON snapshots, audit logs, API idempotency responses, Change Set journals and Client Decks. New schema versions must not rewrite old records.
8. Any new typed execution-node reference stores type and ID; ancestry is derived and checked by the shared resolver in Document 117.

## 5. Sequence contract operational clarification

H-DEC-01 already selects server-managed positive integer sibling order in increments of ten. To make that deterministic:
- Create allocates the next value under the same lock as the parent/child validation and write.
- Existing archived siblings reserve their sequence; new records do not reuse their values.
- Client payloads cannot set or patch Sequence directly.
- A reorder is a distinct authorized operation over one immediate sibling set, with expected revisions, lock, complete before-images, atomic write/readback and audit.
- Reorder accepts an ordered list of typed sibling IDs, not arbitrary numeric Sequence values.
- The server assigns 10, 20, 30… in the requested order. If a reorder fails, restore the complete prior sibling sequence set.
- Stable ID is the final deterministic tie-breaker for diagnostic display only; a duplicate persisted Sequence is a data-integrity error and must be diagnosed, not silently sorted into validity.
- Migration preserves legacy relative order and records any tie/invalid-value resolution in a staging report; it does not rewrite live source values.

This clarifies implementation mechanics within the existing delegated H-DEC-01 recommendation; it does not introduce a new business decision.

## 6. Remaining full-dictionary work

This pass does not claim completion of the full 771-field dictionary. The remaining field-by-field work must still cover:
- Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments and the new Project_Assignment_Permissions target;
- System_Settings and all environment/security/configuration fields;
- Project Register and core hierarchy fields not fully source-verified;
- Project Controls and module-level registry fields (Milestones, Deliverables, Permits, Risks, Issues, Repository_Links, Approvals, Team_Workload, Procurement_Logistics, Financial_Monitoring);
- every EVM, Quality, Document Control, Change Management, meeting, reporting, snapshot, escalation, audit, API ledger and Change Set field not fully specified above;
- requiredness, nullability, defaults, mutability, uniqueness, foreign keys, allowed values, precision, sensitivity, retention and export/public visibility for each field.

Do not create the canonical JSON schema until the complete 771-field contract and all target additions are reconciled.

## 7. Readiness and safety

WP-01 remains OPEN. WBS-R-010, WBS-R-011 and WBS-R-026 remain unresolved in source. WBS-R-022/023 remain open until request/response validators and tests exist. WBS-R-024/025 remain open. The environment resolver findings WBS-R-027/028 are prerequisites for any runtime or TEST work.

No application source edit, schema generation, Apps Script execution, spreadsheet read/write, Script Properties change, migration, deployment, merge or Production action was performed or authorized by this document.