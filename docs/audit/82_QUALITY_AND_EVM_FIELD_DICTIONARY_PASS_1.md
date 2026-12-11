# 82 — Quality Management and EVM Field Dictionary — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — canonical field-level dictionary  
**Review type:** Read-only manifest, source and approved-policy reconciliation  
**Status:** Draft semantic profile; not approved for schema change, data repair, migration or production use.

## 1. Scope

This pass profiles nine tables:
- Quality_Inspections (14 fields)
- Quality_NCR (16 fields)
- Quality_Actions (13 fields)
- Quality_Acceptance (15 fields)
- EVM_Cost_Baselines (16 fields)
- EVM_Earned_Value_Evidence (21 fields)
- EVM_Actual_Costs (18 fields)
- EVM_Period_Controls (22 fields)
- EVM_Period_Snapshots (28 fields)

Sources: DatabaseSchemaManifest.gs, Governance.gs, EVM.gs, Code.gs, Database.gs, Documents 39, 63, 67, 73, 74 and 76.

No live quality/financial rows, approved documents, currency values, EVM snapshots or Project acceptance records were inspected. No Apps Script function was executed. No source or data was changed.

## 2. Quality_Inspections — 14 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Inspection_ID | Opaque inspection identity | Nonblank, unique. |
| Project_ID | FK to Project | Required; same-Project references. |
| Activity_ID | Legacy optional Activity execution reference | H-DEC-12 requires typed Activity/Task/Sub-Task reference; preserve legacy Activity field through adapter. |
| WBS_ID | Legacy Module FK | Must equal resolved execution node's Module ancestry. |
| ITP_Reference | Inspection/Test Plan reference string | Define whether internal document ID, code or free text; do not infer. |
| Checklist_Revision | Checklist revision identifier | Define whether string key, positive integer or document revision reference. |
| Inspection_Type | Inspection category | UI/source currently text; exact controlled vocabulary unresolved. |
| Requested_By | Requester identity snapshot | Stable User_ID preferred; current email/name semantics require caller trace. |
| Requested_At | Timestamp instant | Request event timestamp. |
| Inspection_Date | Date-only value | Strict real YYYY-MM-DD; do not conflate with Requested_At. |
| Inspector | Inspector identity or display snapshot | Current contract is text; determine whether must resolve to registered User_ID and whether it must match authenticated actor. |
| Result | Inspection result enum | Observed Pass, Fail, Conditional. Keep separate from Inspection Status. |
| Evidence_Document_IDs_JSON | JSON array of approved Document_Record_ID references | Same-Project approved-document validation; define empty/required by result. |
| Status | Inspection lifecycle state | Observed Requested/Scheduled before result, Completed after result; exact transition map and cancellation policy need full UI census. |

**H-DEC-12 gap / PMS-REL-004:** current inspection contract stores Activity_ID and WBS_ID only. It does not support direct typed Task/Sub-Task reference or complete five-level ancestry. The linked Inspection/NCR relationship must have matching Project and execution-node ancestry.

## 3. Quality_NCR — 16 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| NCR_ID | Opaque NCR identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Inspection_ID | Optional FK to Quality_Inspections.Inspection_ID | Same Project; execution-node/Module ancestry must match the NCR. |
| Activity_ID | Legacy optional Activity reference | H-DEC-12 requires typed Activity/Task/Sub-Task execution reference. |
| WBS_ID | Legacy Module FK | Must match resolved execution-node Module ancestry. |
| Description | Required NCR description text | Define length and requiredness. |
| Severity | Quality NCR severity key | UI values Minor/Major/Critical; server currently accepts generic text. Enforce only after historical values and owner policy are reconciled (PMS-DATA-012). |
| Containment_Status | Containment workflow/status field | Keep distinct from overall NCR Status; define vocabulary and relation to NCR transitions. |
| Root_Cause | Root-cause analysis text or structured record | Define length, evidence and closure requirements. |
| Disposition | Corrective disposition text/key | Define allowed values and requiredness by state. |
| Status | NCR state machine | Open → Containment → CorrectiveAction → Verification → Closed; Verification may return to CorrectiveAction. |
| Raised_By | NCR raiser identity snapshot | Stable User_ID recommended; currently identity representation needs trace. |
| Raised_At | Timestamp instant | NCR raised event time. |
| Verified_By | Final verifier identity snapshot | Stable User_ID recommended; must be independent of Raised_By under PMS-QUAL-001. |
| Verified_At | Timestamp instant | Final verification/closure time. |
| Closure_Evidence_JSON | JSON array of approved document IDs | Required for Closed; define max size and evidence retention. |

**H-DEC-12 gap / PMS-REL-004:** direct Task/Sub-Task references are absent. Supplied Inspection_ID is checked for Project ownership, but current source does not visibly enforce matching execution-node/Module ancestry.

## 4. Quality_Actions — 13 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Quality_Action_ID | Opaque corrective/preventive action identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| NCR_ID | FK to Quality_NCR.NCR_ID | Required; same Project. |
| Action_Type | Corrective/preventive action category | Current field accepts text; exact controlled vocabulary unresolved (PMS-DATA-012). |
| Description | Required action description | Define length and requiredness. |
| Owner_User_ID | FK to Users.User_ID | Required active Project user; authoritative owner identity. |
| Owner_Email | Email snapshot/compatibility | Must agree with Owner_User_ID. |
| Due_Date | Date-only | Strict real YYYY-MM-DD; define overdue and blank behavior. |
| Status | Quality Action state machine | Open → InProgress → ReadyForVerification → Verified; failed verification can return to InProgress. Separate from NCR Status and Unified Action Status. |
| Verification_Method | Verification method text/key | Define controlled values or documented free-text policy. |
| Verified_By | Verifier identity snapshot | Stable User_ID recommended; must not equal Owner_User_ID under PMS-QUAL-001. |
| Verified_At | Timestamp instant | Verification event time. |
| Evidence_Document_IDs_JSON | JSON array of approved document IDs | Required for successful verification; same-Project and size validation. |

**PMS-QUAL-001:** current verification endpoint records the actor as Verified_By but does not compare that actor with Owner_User_ID/Owner_Email. Prevent owner self-verification.

## 5. Quality_Acceptance — 15 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Acceptance_ID | Opaque acceptance identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Activity_ID | Optional Activity ancestry FK | Must agree with selected execution node ancestry. |
| Sub_Activity_ID | Legacy Task FK | Canonical target Task_ID; table-aware adapter required. |
| Task_ID | Legacy Sub-Task FK | Canonical target Sub_Task_ID; do not confuse with Task entity ID. |
| Execution_Node_Type | Typed execution-node key | Current values: ACTIVITY, SUB_ACTIVITY (Task), TASK (Sub-Task). Canonical target: ACTIVITY, TASK, SUB_TASK. |
| Execution_Node_ID | Opaque execution-node ID | Must resolve exactly once using Execution_Node_Type and Project_ID. |
| WBS_ID | Legacy Module FK | Must equal execution node's resolved Module ancestry; PMS-REL-005 remains open. |
| Acceptance_Type | Acceptance category | Current text; define values and evidence requirements. |
| Accepted_Quantity | Positive finite decimal quantity | Current API requires >0; define precision, rounding and relation to node target quantity. |
| Unit | Unit key/text | Must be compatible with execution-node unit; define inheritance/conversion. |
| Accepted_By | Acceptance actor identity snapshot | Stable User_ID recommended; current email representation preserve. |
| Accepted_At | Timestamp instant | Acceptance event time. |
| Evidence_Document_IDs_JSON | JSON array of approved document IDs | At least one approved document required. |
| Status | Acceptance state | Current record is written as Accepted; define immutability/revocation/correction policy. |

**Observed controls:** exactly one Activity/Task/Sub-Task target; Task/Sub-Task ancestry resolved; archived nodes blocked; Accepted Quantity-Based Accomplishment requires leaf execution node; evidence required; progress recalculated with compensation.

## 6. EVM_Cost_Baselines — 16 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Cost_Baseline_ID | Opaque cost-baseline identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Baseline_Revision | Positive integer sequential per Project | Independent from schedule baseline revision. |
| Status | EVM cost-baseline state | Draft → Approved; exact terminal/supersession semantics preserved. |
| Currency_Code | Supported currency key | Three-letter syntax currently checked; ISO 4217 membership not enforced (PMS-EVM-002). |
| Budget_At_Completion | Positive money amount (BAC) | Non-negative parser plus >0 baseline rule; currency, precision and rounding explicit. |
| Time_Phased_Periods_JSON | Versioned JSON array | Unique period keys, valid date-only ranges, no overlap, non-negative planned values and sum to BAC. |
| Definition_Hash | SHA-256 immutable definition fingerprint | Recompute and compare before use; exclude mutable approval metadata per current fingerprint contract. |
| Source_Change_Request_ID | FK to approved Change Request | Required for revision; same Project and explicit cost impact. |
| Approved_By | Approver identity snapshot | Stable User_ID recommended; must be independent of creator. |
| Approved_At | Timestamp instant | Approval event time. |
| Created_By | Creator identity snapshot | Stable User_ID recommended. |
| Created_At | Timestamp instant | Creation time. |
| Updated_At | Timestamp instant | Latest update; define immutable baseline behavior. |
| Supersedes_Cost_Baseline_ID | Self-FK to prior approved cost baseline | Same Project, exact prior revision and valid supersession chain. |
| Record_Revision | Positive integer record revision | Increment on controlled state changes; separate from Baseline_Revision. |

## 7. EVM_Earned_Value_Evidence — 21 fields

| Field(s) | Semantic type / target contract | Status / unresolved |
|---|---|---|
| EV_Evidence_ID | Opaque evidence identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Cost_Baseline_ID | FK to EVM_Cost_Baselines | Must be current approved baseline at submit/review. |
| Baseline_Revision | Positive integer | Must match baseline record. |
| Activity_ID | Optional Activity FK/ancestry | Same Project; must match accepted source if supplied. |
| Sub_Activity_ID | Legacy Task FK | Canonical Task_ID; table-aware adapter. |
| Task_ID | Legacy Sub-Task FK | Canonical Sub_Task_ID. |
| WBS_ID | Legacy Module FK | Must match execution-node Module ancestry. |
| Control_Period | Control-period key | Must resolve to exactly one period in approved baseline. |
| Evidence_Date | Date-only | Real date inside selected baseline period. |
| Measurement_Method | Required method key/text | Must match period-control measurement method; exact registry unresolved. |
| Earned_Value_Amount | Non-negative money amount | Currency must match approved baseline; define precision/tolerance. |
| Currency_Code | Supported currency key | Must equal baseline currency; ISO membership finding remains PMS-EVM-002. |
| Source_Acceptance_ID | Optional FK to accepted Quality_Acceptance | Same Project, Accepted status, exact node/WBS match; one non-rejected EV link per acceptance and baseline revision. |
| Evidence_Document_IDs_JSON | JSON array of approved documents | At least one required; revalidated at review. |
| Approval_Status | EVM evidence state | Submitted → Approved/Rejected; rejection requires reason. |
| Submitted_By, Approved_By | Actor identity snapshots | Stable User_ID recommended; submitter cannot approve own evidence. |
| Submitted_At, Approved_At | Timestamp instants | Submission and review events. |
| Record_Revision | Positive integer | Increment on review; optimistic version contract. |

## 8. EVM_Actual_Costs — 18 fields

| Field(s) | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Actual_Cost_ID | Opaque actual-cost identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Cost_Baseline_ID | FK to approved EVM cost baseline | Same Project and current revision at submit/review. |
| Baseline_Revision | Positive integer | Must match baseline. |
| Cost_Date | Date-only | Real date inside selected approved baseline period. |
| Control_Period | Control-period key | Must resolve to one baseline period. |
| Cost_Category | Controlled category key | Required; exact category catalogue requires inventory. |
| Description | Descriptive transaction text | Define length. |
| Actual_Cost_Amount | Non-negative money amount | Currency must match baseline; define precision and rounding. |
| Currency_Code | Supported currency key | Must equal baseline currency. |
| Source_Financial_ID | Optional FK to Financial Monitoring record | Same Project; unique non-rejected source per baseline revision; Cost_Category parity rechecked. |
| Evidence_Document_IDs_JSON | JSON array of approved documents | At least one required and revalidated at review. |
| Approval_Status | EVM transaction state | Submitted → Approved/Rejected; rejection requires reason. |
| Submitted_By, Approved_By | Actor identity snapshots | Stable User_ID recommended; submitter cannot approve own cost. |
| Submitted_At, Approved_At | Timestamp instants | Submission/review event times. |
| Record_Revision | Positive integer | Increment on review. |

## 9. EVM_Period_Controls — 22 fields

| Field(s) | Semantic type / target contract | Status / unresolved |
|---|---|---|
| EVM_Control_ID | Opaque period-control identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Cost_Baseline_ID | FK to EVM cost baseline | Same Project. |
| Baseline_Revision | Positive integer | Must match baseline. |
| Control_Period | Baseline period key | Required; unique with baseline/as-of date for non-rejected controls. |
| Period_Start, Period_End, As_Of_Date | Date-only | Must exactly match approved baseline period; As_Of_Date currently must equal Period_End. |
| Currency_Code | Supported currency key | Must match baseline and all approved ledger records. |
| Measurement_Method | Required method key/text | Must match all approved EV evidence in the period. |
| Declared_EV_Evidence_Count, Declared_Actual_Cost_Count | Non-negative integers | Strict integer parsing; booleans/fractions rejected. |
| Declared_Earned_Value_Total, Declared_Actual_Cost_Total | Non-negative money amounts | Must reconcile exactly within documented tolerance to approved source ledgers. |
| Reconciliation_Note | Required text | Required even for zero-cost period. |
| Evidence_Document_IDs_JSON | JSON array of approved documents | Required when EV or AC total is non-zero. |
| Status | Period-control state | Submitted → Approved; define rejection/rework path if supported. |
| Submitted_By, Approved_By | Actor identity snapshots | Stable User_ID recommended; submitter cannot approve own reconciliation. |
| Submitted_At, Approved_At | Timestamp instants | Submission and approval events. |
| Record_Revision | Positive integer | Increment on approval/revision. |

## 10. EVM_Period_Snapshots — 28 fields

| Field(s) | Semantic type / target contract | Status / unresolved |
|---|---|---|
| EVM_Period_ID | Opaque snapshot identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Cost_Baseline_ID | FK to approved EVM baseline | Same Project. |
| Baseline_Revision | Positive integer | Must match baseline. |
| Control_Period | Baseline period key | Required. |
| Period_Start, Period_End, As_Of_Date | Date-only | Must match baseline period and approved period control. |
| Measurement_Method | Method key/text | Must match source evidence/control. |
| Metric_Basis | Controlled calculation-basis key | Define cumulative versus period-only and snapshot version. |
| Earned_Value_Evidence_IDs_JSON, Actual_Cost_Record_IDs_JSON | JSON arrays of source record IDs | Must exactly identify included approved source ledgers; define deterministic ordering and size. |
| Currency_Code | Supported currency key | Must match cost baseline and all source rows. |
| Planned_Value, Earned_Value, Actual_Cost | Non-negative money amounts | Currency-bound; explicit precision/rounding. |
| Schedule_Variance, Cost_Variance | Signed money amounts | EV-PV and EV-AC semantics; preserve sign and rounding. |
| Schedule_Performance_Index, Cost_Performance_Index | Decimal ratios | Define precision; zero denominators must return explicit unavailable/null, never Infinity or silent zero. |
| Estimate_At_Completion, Estimate_To_Complete, Variance_At_Completion | Money amounts | Define forecast formula/method and null/zero handling. |
| Forecast_Method | Controlled forecast-method key | Exact registry and formula version required. |
| Status | Snapshot state | Current status Calculated; immutable calculation result. |
| Calculated_By | Actor identity snapshot | Stable User_ID recommended. |
| Calculated_At | Timestamp instant | Calculation time. |
| Record_Revision | Positive integer | Snapshot revision or immutable record version; define whether any update is permitted. |

## 11. Cross-table invariants and approved decisions

1. Quality Inspection and NCR must reference exactly one Activity, Task or Sub-Task under H-DEC-12; current storage/API migration must preserve Activity history.
2. NCR linked Inspection must have identical Project and execution-node/Module ancestry.
3. Quality Action remains linked to NCR and retains existing lifecycle.
4. Quality Action owner cannot self-verify; NCR raiser cannot self-close (PMS-QUAL-001). Default is independent verification; no silent Administrator bypass.
5. Quality Acceptance and EVM execution references use table-aware mapping for current Sub_Activity_ID = Task and Task_ID = Sub-Task.
6. Quality Acceptance WBS_ID must match resolved execution-node Module ancestry (PMS-REL-005).
7. Accepted Quantity-Based Accomplishment requires leaf execution node and approved evidence.
8. EV evidence and Actual Cost must reference current approved cost baseline and open period; submitter cannot approve own record.
9. Period control approval independently reconciles counts/totals against approved source ledgers.
10. Schedule baseline and EVM cost baseline revision families remain separate and explicitly linked through Change Requests.
11. Currency, quantity, unit, ratio, date and timestamp semantics remain distinct.
12. Document evidence references must resolve to approved same-Project documents and be revalidated at approval/closure.

## 12. Open dictionary and policy items

- H-DEC-12 implementation fields/API: exact typed node reference and compatibility mapping.
- PMS-REL-004: linked Inspection/NCR ancestry parity.
- PMS-REL-005: Acceptance WBS/Module parity.
- PMS-QUAL-001: independent verifier rule and whether any formal Administrator exception is allowed.
- PMS-DATA-012: Severity, Inspection_Type and Action_Type controlled vocabularies.
- PMS-EVM-001: strict money/count parsing; reject Boolean and whitespace coercion.
- PMS-EVM-002: supported ISO 4217 currency membership and currency precision/rounding.
- Measurement_Method, Cost_Category, Acceptance_Type, Forecast_Method, Metric_Basis and EVM Status vocabularies.
- Accepted quantity precision/unit inheritance and conversion.
- EVM ratio zero-denominator, rounding and tolerance policy.
- EVM snapshot retention and immutability.
- Stable actor User_ID and field sensitivity/redaction.

## 13. Disposition

This pass profiles nine Quality/EVM tables but does not complete every writer/reader, UI, report/export, permission, retention or TEST acceptance mapping. No field is Approved or Ready for TEST contract. It does not authorize JSON generation, source edits, schema changes, migration or data repair.

No live Quality, EVM, financial, document, Project or approval records were inspected. No source, spreadsheet, Script Property, trigger or deployment changed.
