# 89 — Quality, Progress and EVM Writer/Reader/API Caller Matrix — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — field-level writer/reader/caller matrix  
**Review type:** Read-only source, API schema and UI caller census  
**Status:** First-pass static matrix; live records and runtime behavior NOT VERIFIED.

## 1. Scope

Reviewed Governance.gs, EVM.gs, Code.gs, Database.gs, Security.gs, DatabaseSchemaManifest.gs, index.html and Presentation.html. Focused on Progress_Updates, Quality_Inspections, Quality_NCR, Quality_Actions, Quality_Acceptance and EVM cost/evidence/actual-cost/period-control/snapshot tables.

No live progress, quality, EVM, document or financial records were inspected. No Apps Script function, UI workflow or API was executed. No source/data changed.

## 2. Progress_Updates caller matrix

| Operation | Principal functions/callers | Fields and controls |
|---|---|---|
| Create/update | Code.gs apiSaveProgressLog | Log_ID, Project_ID, Main_WBS_ID, Activity_ID, Log_Date, Quantity_Accomplished, Reported_Progress_Pct, Submitted_By/Email, Approval_Status, Notes. Project scope, Team Member self-record rules, immutable scope on update, lock, audit and rollback. |
| Review | Code.gs apiReviewProgressLog | Approval_Status, Approved_By, applyToSchedule; separate reviewer permission and submitter restrictions. |
| Hierarchy synchronization | Code.gs shouldApplyProgressLogToSchedule_ and progress helpers; ExecutionHierarchyProgress.gs calculator | Approved progress may apply to a leaf Activity; parent roll-up is separate and avoids double-counting. |
| UI | index.html and Presentation.html Daily Progress Log forms | Both call apiSaveProgressLog and apiReviewProgressLog; current payload is Activity/Module scoped. |
| API contract | Security.gs private API allowlist, request schema and response schema | Current request has Project_ID, payload object and optional Boolean applyToSchedule; response schema includes log and roll summary. |

**Gaps:** H-DEC-11 requires Task/Sub-Task progress submissions. Current UI/API is Activity-only (PMS-REL-006). Log_Date has no visible strict real date-only validation (PMS-DATA-013). Quantity unit is not stored on the log and requires explicit inheritance/aggregation semantics.

## 3. Quality Inspection caller matrix

- Create/update: Governance.gs apiSaveQualityInspection.
- Result: Governance.gs apiRecordQualityInspectionResult.
- UI: index.html Quality form submitGovernanceForm_ calls apiSaveQualityInspection; no matching Quality caller was found in Presentation.html.
- Read: shared Project Controls registry and Quality data readers; Document_Register approved-document lookup.
- Fields: Inspection_ID, Project_ID, Activity_ID, WBS_ID, ITP_Reference, Checklist_Revision, Inspection_Type, Requested_By/At, Inspection_Date, Inspector, Result, Evidence_Document_IDs_JSON, Status.
- Create controls: Quality_Management create permission, active Project/assignment, Activity and Module same-Project validation, lock/audit.
- Result controls: approve permission, existing requested/scheduled record, Pass/Fail/Conditional result, date, inspector text, approved evidence document; writes Completed.

**H-DEC-12 / PMS-REL-004:** current contract lacks typed Task/Sub-Task references and full ancestry. Direct child-node support and linked NCR parity remain pending.

## 4. Quality NCR caller matrix

- Create: Governance.gs apiCreateQualityNcr.
- Transition/closure: Governance.gs apiTransitionQualityNcr.
- UI: index.html form calls apiCreateQualityNcr and apiTransitionQualityNcr.
- Fields: NCR_ID, Project_ID, Inspection_ID, Activity_ID, WBS_ID, Description, Severity, Containment_Status, Root_Cause, Disposition, Status, Raised_By/At, Verified_By/At, Closure_Evidence_JSON.
- Create validates Project, optional Inspection Project ownership, Activity/Module Project ownership, severity required text and audit.
- Transition graph: Open → Containment → CorrectiveAction → Verification → Closed; Verification may return to CorrectiveAction. Closure requires passed verification and approved evidence.

**Gaps:**
- H-DEC-12 direct Task/Sub-Task references and complete ancestry absent (PMS-REL-004).
- Linked Inspection is checked for Project ownership but its Activity/Module ancestry is not visibly compared with NCR ancestry (PMS-REL-004).
- Severity is generic server text despite UI Minor/Major/Critical (PMS-DATA-012).
- NCR raiser may perform final verification/closure; no stable identity independence check (PMS-QUAL-001).

## 5. Quality Actions caller matrix

- Create: Governance.gs apiCreateQualityAction.
- Transition: Governance.gs apiTransitionQualityAction.
- Verify: Governance.gs apiVerifyQualityAction.
- UI: index.html calls create/verify and transition endpoints.
- Fields: Quality_Action_ID, Project_ID, NCR_ID, Action_Type, Description, Owner_User_ID, Owner_Email, Due_Date, Status, Verification_Method, Verified_By/At, Evidence_Document_IDs_JSON.
- Create validates same-Project NCR and active Project user owner; Owner_User_ID/Owner_Email must agree.
- Status graph: Open → InProgress → ReadyForVerification → Verified; failed verification may return to InProgress.
- Verification requires Quality_Management approve permission, ReadyForVerification state, passed result and approved evidence.

**PMS-QUAL-001:** apiVerifyQualityAction records current actor as Verified_By but does not compare them with Owner_User_ID. Prevent owner self-verification.

## 6. Quality Acceptance caller matrix

- Create/record: Governance.gs apiRecordQualityAcceptance.
- UI: index.html calls apiRecordQualityAcceptance.
- Fields: Acceptance_ID, Project_ID, Activity_ID, Sub_Activity_ID (legacy Task), Task_ID (legacy Sub-Task), Execution_Node_Type/ID, WBS_ID, Acceptance_Type, Accepted_Quantity, Unit, Accepted_By/At, Evidence_Document_IDs_JSON, Status.
- Requires exactly one execution node; resolves ancestry, Project and archive state.
- Quantity-based mode requires lowest applicable leaf; Activity cannot be accepted while active Tasks exist; Task cannot be accepted while active Sub-Tasks exist.
- Requires approved evidence; saves Accepted record and recalculates Project progress with guarded compensation.
- Readers: EVM EV evidence source validation, Project Controls inputs, progress calculation and reports.

**PMS-REL-005:** supplied WBS_ID is independently validated as same-Project Module but not compared to resolved node Module ancestry. EVM later enforces equality.

## 7. EVM_Cost_Baselines caller matrix

- Create: EVM.gs apiCreateEvmCostBaseline.
- Approve: EVM.gs apiApproveEvmCostBaseline.
- Read: EVM.gs apiGetEvmProjectData, latest approved baseline helpers, EVM period/snapshot readers.
- Fields: Cost_Baseline_ID, Project_ID, Baseline_Revision, Status, Currency_Code, Budget_At_Completion, Time_Phased_Periods_JSON, Definition_Hash, Source_Change_Request_ID, Approved_By/At, Created_By/At, Updated_At, Supersedes_Cost_Baseline_ID, Record_Revision.
- Create validates positive BAC, currency shape, non-overlapping periods and sum to BAC; new revision requires approved cost-impacting Change Request.
- Approve revalidates fingerprint, sequential revision, period integrity, supersession and submitter/approver independence.
- Separate from schedule Project_Baselines; keep independent revision families.

## 8. EVM_Earned_Value_Evidence caller matrix

- Create: EVM.gs apiCreateEvmEarnedValueEvidence.
- Review: EVM.gs apiReviewEvmEarnedValueEvidence.
- Read/calculate: apiGetEvmProjectData, period-control reconciliation and apiCalculateEvmPeriod.
- Fields: EV_Evidence_ID, Project_ID, Cost_Baseline_ID/Revision, Activity_ID, Sub_Activity_ID (Task), Task_ID (Sub-Task), WBS_ID, Control_Period, Evidence_Date, Measurement_Method, Earned_Value_Amount, Currency_Code, Source_Acceptance_ID, Evidence_Document_IDs_JSON, Approval_Status, Submitted_By/At, Approved_By/At, Record_Revision.
- Create validates approved baseline, date/period, method, currency, approved evidence docs, Project/ancestry, optional accepted Quality Acceptance and open period.
- Review revalidates mutable references and blocks submitter self-approval; rejection reason required.
- One non-rejected EV evidence record per accepted deliverable/source acceptance and baseline revision.

## 9. EVM_Actual_Costs caller matrix

- Create: EVM.gs apiCreateEvmActualCost.
- Review: EVM.gs apiReviewEvmActualCost.
- Read/calculate: apiGetEvmProjectData, period-control reconciliation and apiCalculateEvmPeriod.
- Fields: Actual_Cost_ID, Project_ID, Cost_Baseline_ID/Revision, Cost_Date, Control_Period, Cost_Category, Description, Actual_Cost_Amount, Currency_Code, Source_Financial_ID, Evidence_Document_IDs_JSON, Approval_Status, Submitted_By/At, Approved_By/At, Record_Revision.
- Validates approved baseline, date/period, category, amount/currency, approved evidence and optional Financial_Monitoring source Project/category.
- Duplicate active source Financial_ID per baseline revision blocked.
- Review revalidates source, baseline and period; submitter self-approval blocked; rejection reason required.

## 10. EVM_Period_Controls and EVM_Period_Snapshots caller matrix

- Submit control: EVM.gs apiSubmitEvmPeriodControl.
- Approve control: EVM.gs apiApproveEvmPeriodControl.
- Calculate snapshot: EVM.gs apiCalculateEvmPeriod.
- Read: EVM.gs buildLatestApprovedEvmPeriodForProject_, apiGetEvmProjectData and portfolio/report readers.
- Control fields include baseline/period/date/currency/method, declared EV/AC counts and totals, reconciliation note, evidence, status, submitter/approver and revision.
- Approval re-reads and reconciles every approved EV/AC source row, period/date/currency/method, unique IDs, counts and totals. Submitter self-approval blocked.
- Snapshot fields include source ID arrays, PV/EV/AC, SV/CV, SPI/CPI, EAC/ETC/VAC, forecast method, status and calculated actor/time.
- Calculation requires independently approved controls for every cumulative period and rechecks source ledgers before creating snapshot.

## 11. API and response-schema caller matrix

Security.gs:
- Private API allowlist contains Progress, Quality and EVM endpoints.
- Request schemas declare positional argument types for save/review/approve/calculate functions.
- Response schemas declare required top-level fields and selected record fields for progress, Quality and EVM.
- validateApiV2Request_ includes endpoint-specific record keys and required fields; validateApiV2Response_ requires a response contract for declared endpoints but returns true where an endpoint has no registered response schema (PMS-API-002).
- apiLoginWithPassword and apiLogout response schema intentionality remains separately documented.
- API schema migration must be coordinated with UI payloads and legacy wrappers.

## 12. Findings and approved decisions reaffirmed

- H-DEC-11 / PMS-REL-006: child-level Team Member progress contract absent.
- H-DEC-12 / PMS-REL-004: direct child Inspection/NCR references and linked ancestry parity absent.
- PMS-REL-005: Quality Acceptance WBS ancestry mismatch.
- PMS-QUAL-001: Quality Action owner/NCR raiser self-verification.
- PMS-DATA-012/013: Quality severity enum and Progress Log date validation.
- PMS-EVM-001/002: strict numeric parser and ISO currency membership.
- PMS-API-002: missing endpoint response schemas.
- No new finding added by this matrix pass.

## 13. Remaining caller-matrix work

1. Map all Document_Register evidence readers and approval/revision state changes.
2. Map EVM fields through reports, dashboards, CSV exports, financial source links and portfolio snapshots.
3. Trace every Progress/Quality/EVM field through import/export/backup/restore and migration functions.
4. Complete per-field response schemas and ensure client callers consume all required fields.
5. Add offline fixtures for H-DEC-11/12, quality independence, EVM source matching, period reconciliation, zero denominators and strict numeric/date/currency validation.
6. Mark only fields with complete source, caller, security and test evidence as Ready for TEST contract.

## 14. Safety

Read-only source/API/UI caller census. No live records, financial values, Drive documents, Script Properties, triggers or deployments were accessed or changed. No source or data changed.
