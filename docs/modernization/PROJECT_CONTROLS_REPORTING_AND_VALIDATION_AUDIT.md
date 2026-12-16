# Project Controls Reporting and Validation Audit (Milestones, Deliverables and Permits)

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Read-only audit of Milestones and Deliverables reporting projections and server-side validation for Project Controls registries.  
**Result:** Two confirmed findings; no runtime or data changes.

## 1. Reporting field-contract mismatch — PMS-REP-003

The active reporting APIs resolve the physical tabs through `DB_CONFIG.TABS`, so they read the current `Milestones`, `Deliverables` and `Permits` tables. Their projection definitions nevertheless use stale/legacy field names:

| Reporting projection | Current manifest/UI field | Stale API field |
|---|---|---|
| Milestone title | `Milestone_Name` | correct in Phase 15/20 |
| Milestone status | `Milestone_Status` | `Status` |
| Milestone deadline | `Forecast_Date` (baseline/actual dates also exist) | `Target_Date`, `Due_Date`, `Planned_Date`, `Milestone_Date` |
| Deliverable title | `Deliverable_Description` | `Deliverable_Name` |
| Deliverable status | `General_Status` plus `Approval_Status` | `Status` then `Approval_Status` |
| Deliverable dates | `Internal_Submission_Date`, `Client_Submission_Date`, `Actual_Submission_Date` | `Due_Date`, `Target_Date`, `Submission_Date`, `End_Date` |
| Deliverable owner | `Responsible_Person` | `Owner`, `Assignee`, `Lead` |
| Permit status | `Permit_Status` | `Status` (then `Approval_Status`) |
| Permit dates | `Expected_Approval_Date`, `Expiration_Date`, `Submission_Date`, `Validity_Start_Date` | `Target_Date`, `Expiry_Date`, `Due_Date`, `Application_Deadline` |

Evidence:
- `Code.gs apiGetScheduleRiskData` defines stale date/status/title fields for both registries (around lines 7593–7690).
- `Code.gs apiGetCrossModuleWorkData` repeats the stale status/date/title/owner projections (around lines 8630–8785).
- Both APIs are called from `index.html` and `Presentation.html`; schedule-risk output also feeds the unified PMO digest and related report surfaces.
- The actual current columns are in `DatabaseSchemaManifest.gs` Milestones/Deliverables/Permits definitions and `index.html REGISTRY_SCHEMAS`.

Impact: records can appear with fallback titles/statuses, be counted as missing target dates, or be omitted from overdue/due-soon classifications even when current manifest date/status fields are populated across all three registries. The same mismatch affects both UI clients and digest consumers.

Required design: use the field dictionary as the report projection contract; define date precedence per registry (for example Forecast_Date for milestone forecast and the intended deliverable submission date), status completion semantics and title/owner mapping. Do not infer a new business date from a similarly named legacy field. Add current-field fixtures to both UI and digest tests.

## 2. Registry backend validation gap — PMS-GOV-007

The Project Controls UI declares required text fields and dropdown/date controls, but `apiSaveProjectControlRecord` copies the caller payload and persists it after Project ownership and optional Module-reference checks. It does not validate the registry-specific required text fields, status/priority domains or date strings. The Security argument contract accepts an object payload; there is no nested `API_V2_OBJECT_SCHEMAS_` contract for this endpoint.

Affected UI-required fields:
- Milestones: `Milestone_Name`
- Deliverables: `Deliverable_Description`
- Permits: `Permit_Name`, `Government_Agency`
- Risks: `Risk_Description`
- Issues: `Issue_Subject`
- Repository: `Repository_Name`, `Repository_URL`
- Approvals: `Approval_Description`

The UI also supplies workflow-specific status/category/priority/provider/classification lists and HTML date inputs. Those lists are not backend whitelists, and HTML date inputs do not protect direct API callers. Repository_URL is only scheme-prefixed when missing a scheme; its syntax and resource existence are not checked. Risk Probability/Impact is separately recorded as PMS-GOV-006 and is not duplicated here.

Required design: specify requiredness, enum values and date formats per registry; validate them at the backend boundary and keep the UI consistent. Historical unsupported values must be preserved and reported as exceptions, not silently normalized.

## 3. Source-scan disposition

The reporting functions are actively invoked by both `index.html` and `Presentation.html`; this is not merely dead legacy code. Both findings therefore remain OPEN and affect WP-03/WP-05/WP-06/WP-07/WP-08 design and acceptance.

No code, database, schema manifest, spreadsheet, binding, TEST data or production data was modified.

## 4. Active-template correction — 2026-12-14

The schedule-risk and cross-work reporting APIs remain active, but their current UI caller is index.html only. Presentation.html was removed on 2026-12-14 after the source-reference scan; the PMO digest remains an independent consumer. PMS-REP-003 and TST-REP-002 therefore apply to the active index.html and digest paths, not to a second HTML client. The reporting field mismatch and registry backend validation gap remain open.

## 5. Scalar Project Control references and external URL classification — 2026-12-14

Issues, Risks, Permits and Repository_Links use optional scalar Related_Main_WBS_ID values; Milestones and Deliverables use scalar Main_WBS_ID. When supplied, the writer validates exact-one same-Project Main_WBS ownership. These are not JSON source arrays. Repository_Links.Repository_URL is an external HTTP(S) locator; the writer adds https:// when needed but does not verify syntax, destination existence or access. Permit Required_Documents/Pending_Requirements are free-text descriptions, not Document_Register ID arrays. Existing PMS-GOV-007 requiredness/enum/date validation and PMS-REP-003 report mapping remain open; no new finding/dependency was added. Presentation.html is removed; active report consumers are index.html and PMO digest.

## 6. Project Control and WBS deletion-consumer parity — 2026-12-14

Current delete-safety source review confirms Main_WBS deletion checks all direct live scalar Main_WBS references recorded in RELATIONSHIP_REGISTER, plus Tasks.Parent_Type/Parent_ID and Unified_Actions WBS_Structure source references. Activity deletion checks schedule dependencies (including inactive), Tasks/Sub_Activities, Progress, EVM evidence, Quality records and Unified_Actions WBS_Schedule references. Missing/inconsistent ownership blocks. Risks/Issues deletion blocks while Unified Actions reference them; Permits/Repository_Links/Milestones/Deliverables have no current downstream FK consumer, while their outgoing Main_WBS links prevent deleting the parent. Full matrix is in ANCILLARY_MODULE_REFERENCE_AUDIT.md section 14. No new finding/dependency.


## 7. Risk, Issue and Approval source-contract reconciliation — 2026-12-16

This bounded review reused the existing field dictionary, schema inventory, relationship register, acceptance crosswalk, PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md, active Code.gs, Governance.gs and index.html. It did not repeat unrelated source audits.

### Shared Project Controls writer and scope

- CONTROLS_REGISTRY_CONFIG maps Risks → Risks/Risk_ID, Issues → Issues/Issue_ID, and the Approval registry → Approvals/Approval_ID. The Approval registry is distinct from the separate Change_Approvals/Change_Approval_ID staged workflow.
- apiSaveProjectControlRecord requires an active Project, checks the resource's Create or Edit action, verifies update-record ownership and stamps Project_ID from the authorized endpoint. A supplied Related_Main_WBS_ID is checked against an exact active same-Project Module by the shared reference validator. The target field is Related_Module_ID; it is optional and does not replace the owning Project_ID.
- apiGetProjectControlRegistry and the governance reader return Project-filtered records; the active index.html registry renders the corresponding fields. apiDeleteProjectControlRecord requires the resource Delete action, active Project and exact Project ownership. Risk and Issue deletion additionally checks their Unified_Actions polymorphic source references; the existing source/relationship and parent-deletion safeguards remain in force.

### Risks

- Risk_ID is a generated stable identity; Project_ID is the required owning Project. Optional Related_Main_WBS_ID maps only to a verified canonical Module reference.
- Risk_Description is UI-required but not backend-required. Probability and Impact_Level are rendered as 1–5 dropdowns but neither select has an explicit required flag and the backend does not validate the domains. computeRiskRatingLabel_ maps blank or unrecognized values to 3, so invalid input can produce a plausible derived rating. This is the existing PMS-GOV-006 defect, not a new finding.
- The source UI domains are Probability: Rare, Unlikely, Possible, Likely, Almost Certain; Impact_Level: Negligible, Minor, Moderate, Major, Catastrophic. Risk_Rating is a derived score/band, not an independently entered source value. The target contract must require valid explicit inputs before derivation; it must not rewrite historical invalid inputs.
- Current_Status is Risk-specific (Open, Mitigating, Monitoring, Escalated, Closed); the backend currently accepts arbitrary values. Risk_Owner is an optional free-text label, not a Users FK. Cause, potential impact, mitigation, contingency and remarks are optional text. Target_Resolution_Date is an optional UI date string with no strict server-side parser. Updated_By is an actor identity snapshot, not a live User FK. Record_Revision and Updated_At remain PARTIAL_EVIDENCE: Change Set revision/timestamp behavior is evidenced, but creation and all non-Change-Set writer ownership are not fully reconciled.

### Issues

- Issue_ID is generated and stable; Project_ID owns the record; the optional related Module remains a same-Project reference.
- Issue_Subject is UI-required but not backend-required. Priority is presented as Low/Medium/High/Critical; Issue_Status is presented as Open, In Progress, Escalated, Resolved or Closed. Neither domain is enforced by the shared backend writer.
- Due_Date and Resolution_Date are optional UI date values without strict backend parsing. Responsible_Person is a free-text display label, not a Users FK. Description, Impact, Course_Of_Action, Corrective_Action and Remarks are optional text. Issues.Impact is not Risks.Impact_Level and is not covered by TST-GOV-003.
- Risk and Issue report/delete/source consumers remain as recorded in the relationship and ancillary-module audits. No new reporting precedence or actor identity semantics are inferred here.

### Approval registry and staged Change Approvals

- The generic Approvals registry is stored in Approvals with Approval_ID. Approval_Description is UI-required but not backend-required. Category, Approval_Status and Priority have UI option lists but no backend domain enforcement; the three date fields are optional UI date values without strict server validation. Requesting_Person and Approving_Person_Or_Authority are free-text labels, not authenticated actor snapshots or Users FKs. Pending_Requirements and Remarks are optional text.
- Approval_Status includes final outcomes (Approved, Approved with Conditions, Rejected). The generic writer currently authorizes only Create or Edit based on record existence and does not require Approvals.approve when those outcomes are created or changed. This is the existing HIGH PMS-SEC-020 finding. Metadata Create/Edit must remain distinct from the approval decision action; the target contract must not allow a generic payload to bypass Approve.
- Separately, Governance.gs apiRecordChangeApproval writes staged rows to Change_Approvals. It currently uses Edit for Pending status whether the stage is new or existing, and Approve for Approved/Rejected/Skipped even when no stage exists. This permits the wrong Create/Edit/Approve boundary for stage creation/decision. The issue is already tracked by DEP-128 and TST-SEC-016; do not duplicate it or conflate it with the generic Approval registry.

### Canonical disposition and acceptance limits

The matrix and crosswalk now record source-backed dispositions for the Risk, Issue and Approval field candidates. Ordinary fields persist as canonical fields; Risk_Rating is a derived output; actor labels remain snapshots/free text as specified; and the source Module link is represented by canonical Related_Module_ID. The dictionary metadata statuses are unchanged. The matrix retains proposed/remediation-required target contracts; physical type, length, nullability, defaults, generator/consumer parity and migration row mappings are not approved by this review.

Acceptance links reuse TST-GOV-003 for Risk Probability/Impact/derived rating and TST-SEC-001 for the generic Approval action-grant boundary. TST-SEC-016 remains specific to the separate Change Approval stage lifecycle. TST-SCH-002 remains structural-only. The existing acceptance register has no dedicated field-behavior scenario for Issue requiredness/status/priority/date contracts or the Approval registry's requiredness/enums/dates; record this as a genuine coverage gap for acceptance closure without inventing an ID in this tranche. All scenarios remain NOT_STARTED.

No application source, schema, database, spreadsheet, Apps Script, TEST or Production resource was changed or accessed. No test, migration, import/export or deployment was executed. No new finding, dependency, relationship or acceptance ID was created.
