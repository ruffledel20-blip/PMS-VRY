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
