# 132 — WP-01 EVM, Transaction Ledger and Snapshot Field Contract Pass 1

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source:** Current runtime manifest plus static EVM, Change Set and PMO source review  
**Related documents:** 108, 111, 115, 119–121, 129–131  
**Status:** Additional field-level contract draft; not approved for schema generation or migration  
**Safety:** Static source review only. No runtime, spreadsheet rows, TEST or Production data was accessed.

## 1. EVM_Cost_Baselines — 16 fields

| Current field | Canonical target contract |
|---|---|
| Cost_Baseline_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Baseline_Revision | Positive integer; starts at 1 and increments exactly once for each approved successor. |
| Status | Controlled Draft/Approved lifecycle; only Draft may be approved. Approved baselines are immutable. |
| Currency_Code | ISO 4217 code; required and immutable after creation. |
| Budget_At_Completion | Positive non-negative money decimal; EVM requires strictly greater than zero. |
| Time_Phased_Periods_JSON | Versioned array of unique Control_Period, strict startDate/endDate and nonnegative plannedValue entries; period ranges valid, non-overlapping and sum to BAC within defined currency tolerance. |
| Definition_Hash | Deterministic fingerprint over the canonical immutable baseline definition; recompute and verify before approval/calculation. |
| Source_Change_Request_ID | Required for every revised baseline; exact same-Project approved Change Request and matching approved baseline transition. Blank permitted only for initial baseline. |
| Approved_By / Approved_At | Stable approver User_ID plus email snapshot; server timestamp; independent from creator. |
| Created_By / Created_At | Stable creator User_ID plus email snapshot; server timestamp. |
| Updated_At | Server timestamp for governed lifecycle transition; preserve prior audit history. |
| Supersedes_Cost_Baseline_ID | Nullable same-Project FK to latest prior approved baseline; immutable, no cycles. |
| Record_Revision | Positive integer optimistic concurrency version. |

**Source confirmation:** `apiCreateEvmCostBaseline` sets the next revision, requires Change Request for revisions, validates currency/BAC/periods, records the superseded baseline and hashes the definition. `apiApproveEvmCostBaseline` enforces Draft-only approval, creator/approver separation, integrity recheck, consecutive revision and approved Change Request. Preserve these controls.

## 2. EVM_Period_Snapshots — 28 fields

| Current field | Canonical target contract |
|---|---|
| EVM_Period_ID | Immutable opaque snapshot ID. |
| Project_ID | Required Project FK. |
| Cost_Baseline_ID / Baseline_Revision | Exact approved same-Project cost baseline and revision used in calculation. |
| Control_Period | Exact period key from approved time-phased baseline. |
| Period_Start / Period_End / As_Of_Date | Strict date-only; start/end match the baseline period; As_Of_Date equals Period_End under current full-period calculation rule. |
| Measurement_Method | Controlled EVM measurement method; must match approved evidence method. |
| Metric_Basis | Controlled basis key describing cumulative/period metric semantics; exact enum to be finalized. |
| Earned_Value_Evidence_IDs_JSON | Typed list of EV_Evidence_ID records included in the calculation; validate same Project, baseline revision and period. |
| Actual_Cost_Record_IDs_JSON | Typed list of Actual_Cost_ID records included; validate same Project, baseline revision and period. |
| Currency_Code | ISO 4217; must match approved baseline and every included source record. |
| Planned_Value / Earned_Value / Actual_Cost | Server-calculated nonnegative money values; no client-supplied totals. |
| Schedule_Variance / Cost_Variance | Server-calculated signed money variances. |
| Schedule_Performance_Index / Cost_Performance_Index | Server-calculated decimal ratios; handle zero denominators explicitly as unavailable, never Infinity/NaN. |
| Estimate_At_Completion / Estimate_To_Complete / Variance_At_Completion | Server-calculated money forecast values; calculation method/version retained. |
| Forecast_Method | Controlled forecast method key. |
| Status | Controlled calculation state; draft/calculated/finalized semantics to be explicit. |
| Calculated_By / Calculated_At | Stable actor User_ID plus email snapshot; server timestamp. |
| Record_Revision | Positive integer; immutable after finalization except governed correction revision. |

A snapshot is a point-in-time calculation result, not a live query. Preserve the exact source IDs and calculation method. Do not recompute old snapshots during hierarchy migration.

## 3. EVM_Period_Controls — 22 fields

| Current field | Canonical target contract |
|---|---|
| EVM_Control_ID | Immutable opaque primary ID. |
| Project_ID | Required Project FK. |
| Cost_Baseline_ID / Baseline_Revision | Exact approved same-Project baseline revision. |
| Control_Period | Exact baseline period key. |
| Period_Start / Period_End / As_Of_Date | Strict date-only; match baseline period and full-period end-date rule. |
| Currency_Code | ISO 4217; must match baseline and every included source row. |
| Measurement_Method | Required controlled method key; must match all included EV evidence. |
| Declared_EV_Evidence_Count | Nonnegative integer; must equal count of reviewed Approved evidence included. |
| Declared_Earned_Value_Total | Nonnegative money decimal; must reconcile to Approved EV evidence within currency tolerance. |
| Declared_Actual_Cost_Count | Nonnegative integer; must equal count of reviewed Approved actual-cost records included. |
| Declared_Actual_Cost_Total | Nonnegative money decimal; must reconcile to Approved Actual Cost records within currency tolerance. |
| Reconciliation_Note | Required explanation, including zero-cost periods. |
| Evidence_Document_IDs_JSON | Typed same-Project Document_Record_ID list. |
| Status | Controlled Submitted/Approved/Rejected state; only Submitted may be approved. |
| Submitted_By / Submitted_At | Stable actor User_ID plus email snapshot; server timestamp. |
| Approved_By / Approved_At | Stable independent reviewer User_ID plus email snapshot; server timestamp. |
| Record_Revision | Positive integer optimistic concurrency version. |

**Source confirmation:** `apiSubmitEvmPeriodControl` requires exact baseline period dates, end-date status date, baseline currency, counts/totals, reconciliation note and evidence. `apiApproveEvmPeriodControl` re-reads EV and Actual Cost ledgers, checks identity uniqueness, period dates, approval states, currencies, measurement method, source links and declared totals before approval. Preserve the source-ledger reconciliation as an approval gate.

## 4. Change_Set_Journal — 17 fields

| Current field | Canonical target contract |
|---|---|
| Change_Set_ID | Immutable opaque transaction ID; unique. |
| Project_ID | Required Project FK. |
| Change_Request_ID | Required same-Project Change Request FK for governed Change Set application. |
| Actor_ID | Stable actor User_ID; preserve legacy email/text only as historical snapshot. |
| Status | Controlled transaction state; preserve prepared/applying/committed/rollback/failed/reconciliation states as defined by adapter. |
| Operations_JSON | Versioned array of typed operations. Domain is the entity discriminator; record IDs are interpreted only within that domain. Preserve exact before-images and operation order. Task/Sub Task domains remain unsupported until separately approved. |
| Request_Fingerprint | Deterministic hash of canonical request/operations; immutable for one idempotent Change Set. |
| Failure_Message | Safe error summary; must not include secrets or unrelated Project data. |
| Rollback_Errors_JSON | Structured list of failed compensation steps; preserve exactly for reconciliation. |
| Created_At / Updated_At | Server timestamp instants. |
| Before_Images_Hash | Deterministic hash of complete before-image set. |
| Reconciliation_Outcome | Controlled reconciliation result. |
| Reconciliation_Evidence_Hash | Hash of reconciliation evidence, not a replacement for the evidence itself. |
| Reconciliation_Previous_Status | Exact prior transaction state before reconciliation. |
| Reconciled_By | Stable Administrator User_ID plus email snapshot. |
| Reconciled_At | Server timestamp instant. |

**Source confirmation:** the Change Set adapter uses a Script Lock, revalidates approval context and Project assignment, checks journal uniqueness and ownership, verifies expected current state before writes and performs durable readback. Preserve this state machine. Historical journal JSON must not be rewritten to new table names or node IDs.

## 5. API_Request_Ledger — 13 fields

| Current field | Canonical target contract |
|---|---|
| Request_ID | Immutable opaque request ID; unique. |
| Scope_Key | Unique idempotency scope derived from authenticated actor, Project and endpoint semantics; never trust client-provided cross-Project scope. |
| Endpoint | Canonical allowlisted API endpoint key. |
| Actor_ID | Stable actor User_ID; never email-only for new entries. |
| Project_ID | Nullable only for explicitly approved global endpoints; otherwise required and validated against the current Project scope. |
| Idempotency_Key | Client-supplied opaque key, unique within Scope_Key; preserve exact key and expiry semantics. |
| Payload_Fingerprint | Deterministic hash of canonical validated request; same key with different fingerprint is rejected. |
| Status | Controlled processing/completed/failed/expired state; concurrency-safe transitions. |
| Response_JSON | Immutable versioned response snapshot for replay; redact secrets and sensitive cross-Project data. Do not rewrite historical responses during schema migration. |
| Created_At / Updated_At / Expires_At | Server timestamp instants; expiry policy explicit. |
| Failure_Message | Safe bounded failure summary; no credentials, tokens or private row payloads. |

Ledger rows are transaction/idempotency records, not business entities. Reset/import must preserve or invalidate them according to the established safety policy; never silently reuse an old idempotency key after its response snapshot has been invalidated.

## 6. PMO_Snapshots — 13 fields

| Current field | Canonical target contract |
|---|---|
| Snapshot_ID | Immutable opaque snapshot ID. |
| Project_ID | Project FK or explicit `PORTFOLIO` scope sentinel; sentinel must not be treated as a real Project_ID. |
| Label | Bounded descriptive label. |
| Captured_By / Captured_At | Stable actor User_ID plus email snapshot; server timestamp. |
| Total_Budget / Total_Committed / Total_Actual / Budget_Variance | Server-calculated money totals with explicit currency basis; a portfolio snapshot must not sum unlike currencies without approved conversion. |
| Open_Escalations / Overdue_Items / High_Alerts | Nonnegative integer counts computed from authorized source scope. |
| Notes | Optional bounded text. |

Snapshots preserve the exact captured values and source/calculation version. Do not recompute historical snapshots from migrated hierarchy data.

## 7. Escalations — 11 fields

| Current field | Canonical target contract |
|---|---|
| Escalation_ID | Immutable opaque primary ID. |
| Project_ID | Project FK; blank/portfolio scope only where explicitly supported and restricted to trusted global management. |
| Source_Type | Controlled alert source category; not a typed record reference. |
| Severity | Controlled severity key. |
| Title / Notes | Bounded descriptive text; not an identity or node reference. |
| Owner_Email | Display/legacy snapshot; use Owner_User_ID if a true account assignment is required. |
| Status | Controlled escalation lifecycle state. |
| Created_By / Created_At / Updated_At | Stable actor identity plus email snapshot; server timestamps. |

Current schema does not contain Source_Record_ID. Do not infer a node or source record from Title/Notes. If a future requirement needs a traceable source record, add a typed Source_Entity_Type + Source_Entity_ID through a versioned contract.

## 8. Remaining cross-table contract issues

- Currency and UOM are required to interpret procurement/financial values; Document 130 recommends explicit transaction currency and unit snapshots.
- EVM evidence and actual-cost records must preserve exact baseline revision, control period, typed document evidence and independent approval.
- Baseline and period snapshots must preserve the exact execution-node typed IDs and ancestry captured at the time; they must not depend on current mutable parent relationships.
- Change Set operations remain domain-discriminated and Task/Sub Task remain out of scope until an explicit workflow is designed.
- API ledger and audit snapshots are historical evidence; no global rename/rewrite is allowed.
- Portfolio/PMO aggregation must not combine unlike currencies or expose inaccessible Project rows.

## 9. Readiness and safety

This pass completes the field-level working contract for the EVM cost baseline, EVM period snapshot/control, Change Set journal, API request ledger, PMO snapshot and escalation tables. It does not constitute approval of the 771-field dictionary or canonical JSON schema.

WP-01 remains OPEN. WBS-R-010, WBS-R-011 and WBS-R-026 remain unresolved in source; WBS-R-022/023 remain unimplemented; WBS-R-024/025 and environment WBS-R-027/028 remain open. No application source, schema, runtime, spreadsheet, TEST, Production or branch settings were changed.