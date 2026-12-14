# JSON and Embedded Reference Audit

**Scope:** JSON-encoded database fields that may contain active foreign references, immutable snapshots, or historical/audit payloads.  
**Status:** Source-backed classification; not final schema approval.  
**Safety:** Read-only repository inspection.

## JSON fields by purpose

| Table / field | Classification | Current source behavior and migration treatment |
|---|---|---|
| `Change_Requests.Supporting_Document_IDs_JSON` | Active Document_Record_ID references | Creation validator checks array shape, normalized duplicate IDs, exact-one target, same-Project ownership and Approved status; writer consumes only lower-camel supportingDocumentIds while the effective v2 schema also accepts canonical Supporting_Document_IDs_JSON. Transition does not revalidate stored JSON; UI omits entry/display and import preflight omits row-level JSON checks. Deletion scans and blocks references, failing closed on malformed JSON. See PMS-API-001, PMS-GOV-010 and PMS-MIG-002. |
| `Unified_Actions.Evidence_Document_IDs_JSON` | Active Document_Record_ID references | Validated when action is created/updated; document deletion checks references. |
| `Quality_Inspections.Evidence_Document_IDs_JSON` | Active Document_Record_ID references | Validated at request/result workflows; document deletion checks references. |
| `Quality_NCR.Closure_Evidence_JSON` | Active Document_Record_ID references | Validated by the NCR closure/verification workflow; document deletion checks references. |
| `Quality_Actions.Evidence_Document_IDs_JSON` | Active Document_Record_ID references | Validated by quality action workflow; document deletion checks references. |
| `Quality_Acceptance.Evidence_Document_IDs_JSON` | Active Document_Record_ID references | Validated by acceptance workflow; document deletion checks references. |
| `EVM_Earned_Value_Evidence.Evidence_Document_IDs_JSON` | Active Document_Record_ID references | Validated at submission/review; document deletion checks references. |
| `EVM_Actual_Costs.Evidence_Document_IDs_JSON` | Active Document_Record_ID references | Validated at submission/review; document deletion checks references. |
| `EVM_Period_Controls.Evidence_Document_IDs_JSON` | Active Document_Record_ID references | Submission validates optional unique same-Project Approved IDs and requires documents when EV/AC totals are positive; approval does not reparse/revalidate stored JSON. Document deletion scans and fails closed on malformed JSON; import preflight remains required (PMS-SCH-024/PMS-MIG-002). |
| `Client_Presentations.Selected_WBS_JSON` | Selected Module_ID list | Server validates every selected legacy Main_WBS_ID belongs to the requested Project before deck generation. Canonical migration must map each selected Module ID. |
| `Client_Presentations.Deck_JSON` | Immutable presentation payload/snapshot | Contains the fact packet and may embed Project, Module, Activity and ancillary record IDs. Preserve as historical presentation content; do not rewrite generated client-facing snapshots without an explicit versioned migration. |
| `Project_Baselines.Snapshot_JSON` | Immutable schedule baseline snapshot | Schema version 3 captures Module, Activity, Task, Sub-Task and active Schedule_Dependencies rows plus calendar provenance. Snapshot rows retain legacy field names and dependency endpoints are untyped. Preserve historical snapshots and introduce a versioned reader/contract for canonical snapshots; do not mutate approved history in place. |
| `EVM_Period_Snapshots.Earned_Value_Evidence_IDs_JSON` | Source-record ID provenance | Calculation stores EV_Evidence_ID values. Latest snapshot reader parses the array but does not compare its members to the current source ledger. Define whether it is authoritative provenance or informational snapshot metadata. |
| `EVM_Period_Snapshots.Actual_Cost_Record_IDs_JSON` | Source-record ID provenance | Calculation stores Actual_Cost_ID values. Latest snapshot reader does not parse or reconcile this array; EVM totals are instead recomputed from the approved actual-cost ledger and period-control counts/totals. Disposition explicitly before schema approval. |
| `Change_Set_Journal.Operations_JSON` and `Rollback_Errors_JSON` | Immutable transaction/audit payloads | Historical operation payloads may contain record IDs and before/after values. Preserve as journal evidence; do not globally rename embedded keys. |
| `API_Request_Ledger.Response_JSON` | Idempotency response snapshot | May contain record IDs and API result data. Preserve as historical request evidence; new API versions may use canonical response fields. |
| `Project_Calendars.Definition_JSON` | Calendar definition object | Calendar identity/version are separately stored; definition JSON is content and calendar configuration, not an execution hierarchy FK payload. |
| `EVM_Cost_Baselines.Time_Phased_Periods_JSON` | Time-phased value definitions | Stores period keys, dates and planned values; no hierarchy IDs identified in the inspected writer. |
| `Change_Requests.Impact_Assessment_JSON` | Structured impact assessment | Contains scope/schedule/cost/resources/risk/documents/quality summaries; not a record-ID list. |
| `Meetings.Attendees_JSON`, `Agenda_JSON`, `Decisions_JSON` | Meeting content | Structured meeting details; no hierarchy foreign keys identified in the inspected writers. |

## Confirmed validation and preservation behavior

- `assertGovernanceDocumentEvidence_()` is the shared validation path for evidence document references. Document deletion parses the relevant JSON arrays and recursively checks for the exact Document_Record_ID; malformed evidence JSON blocks deletion for reconciliation.
- Unified Action source references are not hidden in JSON: `Source_Module` and `Source_Record_ID` form an explicit typed pair. `assertUnifiedActionSource_()` resolves the selected module to its allowed source table(s), requires exactly one match, and checks Project ownership and archive status.
- Client presentation generation validates selected Module IDs against the selected Project before storing `Selected_WBS_JSON`. The `Deck_JSON` retains a raw metrics snapshot and should be treated as historical output.
- Approved schedule baselines are immutable versioned snapshots. Current schemaVersion 3 includes legacy hierarchy rows and untyped active dependency rows. A canonical schema migration must not silently rewrite approved baseline JSON; add a new snapshot schema version and compatibility reader.
- EVM period snapshots store both EV evidence and actual-cost ID arrays. The current latest-snapshot reader validates the EV array is JSON array-shaped but does not reconcile either array member-by-member with the source ledgers. This is recorded as PMS-SCH-022.
- Journal and ledger JSON payloads are historical audit evidence, not ordinary active foreign keys. Preserve their exact historical content and add canonical structured fields only through a versioned contract.

## Zero-cost external AI control

Client presentation generation uses a deterministic local slide-deck builder unless **both** Script Properties `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION` and `PMS_ALLOW_BILLABLE_GEMINI_USAGE` are explicitly set to `true`. Only then does the source call the Gemini content-generation endpoint using `GEMINI_API_KEY`. Under the binding zero-cost policy, `PMS_ALLOW_BILLABLE_GEMINI_USAGE` must remain disabled; no paid generation call is authorized. The inspected source uses Google OAuth token-info verification for authentication and does not identify another external paid API call.

## Design rules

1. Classify each JSON field as active FK list, immutable business snapshot, configuration object, or audit payload.
2. Do not globally search/replace JSON key names or ID values.
3. For active FK arrays, validate project ownership and record existence before write and during controlled migration.
4. Preserve immutable historical snapshots and audit records; version new canonical snapshot contracts and keep backward-compatible readers.
5. For EVM source ID arrays, approve whether they are authoritative provenance; if retained as such, validate both arrays against the correct project, baseline revision and control-period ledger.
6. Keep billable external AI usage disabled under the zero-cost policy.


## EVM period snapshot provenance — deeper source verification

The current calculation writer builds both JSON arrays from the approved cumulative source rows for the selected Project, approved cost-baseline ID/revision and cumulative control periods:

- `Earned_Value_Evidence_IDs_JSON` is generated from the non-rejected Earned Value evidence rows after each cumulative period's independent control is approved and the evidence count and total reconcile.
- `Actual_Cost_Record_IDs_JSON` is generated from the non-rejected Actual Cost rows after each cumulative period's independent control is approved and the cost count and total reconcile.
- Duplicate source-ledger IDs are checked before calculation. The calculation stores both arrays alongside the calculated values.

The latest-snapshot reader does not provide equivalent provenance verification. It parses the Earned Value array and checks only that it is an array; it does not verify uniqueness, record existence, Project/baseline/revision/period membership or exact set equality. It does not parse the Actual Cost array at all. It validates the snapshot's baseline-period dates and recomputes derived metrics from the stored aggregate amounts, but it does not re-read the source ledgers or independently reconcile the stored ID arrays. It then reports Earned Value source completeness and describes the Actual Cost source as reconciled.

**Recommended canonical treatment (design required; not yet an approved schema decision):** treat both arrays as immutable provenance manifests identifying exactly which source rows contributed to the snapshot. They should not replace the ledgers or period controls as the financial source of truth. A canonical reader should verify each array is unique and matches the exact approved cumulative source set for the snapshot's Project, baseline revision and period range, and reconcile the source counts/totals with approved period controls. Preserve historical snapshots unchanged; missing, malformed or mismatched historical arrays must be classified for review rather than reconstructed silently.

## Import preflight coverage for embedded references

The full spreadsheet import must preflight active JSON references before replacing any target rows. At minimum this includes all nine document-evidence ID arrays and `Client_Presentations.Selected_WBS_JSON`, with Project ownership and active-record checks. It must also validate the typed `Unified_Actions.Source_Module + Source_Record_ID` pair. Immutable `Deck_JSON`, `Project_Baselines.Snapshot_JSON`, `Change_Set_Journal` payloads and `API_Request_Ledger.Response_JSON` must be preserved as historical evidence; validate their required envelope/JSON syntax where specified, but do not globally rewrite embedded keys or IDs. Ambiguous references must fail preflight and be reported before any destination write.


## Import and report/export consumer reconciliation

The report/export review confirms that project report rows are selected by Project_ID (or Assigned_Project_ID for Team Workload) and preserve stored fields; CSV export similarly passes JSON columns through as serialized values and applies project scope, export authorization and audit logging. These readers do not rewrite historical JSON payloads.

The full spreadsheet import copies JSON columns unchanged after matching tab and header checks, but performs no row-level validation of document evidence arrays, selected Module IDs, source-record links, baseline snapshot references or EVM provenance arrays before target replacement. The existing backup, rollback and source-stability safeguards remain valuable; PMS-MIG-002 requires a complete read-only preflight for all typed references and JSON lists before any target write. No import was executed.


## EVM Period Snapshot source-array lifecycle and reader validation

The source lifecycle is now verified more precisely:

1. `apiCalculateEvmPeriod` selects earned-value evidence and actual-cost rows for the same Project, Cost_Baseline_ID and Baseline_Revision across the cumulative approved Control_Period set. It requires one approved control per period and reconciles source counts and totals before producing the snapshot.
2. The snapshot stores `Earned_Value_Evidence_IDs_JSON` and `Actual_Cost_Record_IDs_JSON` as exact source-ID arrays. The writer checks nonblank/duplicate IDs within the selected baseline-scoped source set.
3. Source ledgers are frozen after approval: review endpoints accept only Submitted records, and new source records are rejected for a period whose control is already Approved. This protects a calculated snapshot from ordinary post-approval edits, but does not replace import/manual-data integrity checks.
4. `buildLatestApprovedEvmPeriodForProject_` parses and returns the earned-value ID array but does not parse or return `Actual_Cost_Record_IDs_JSON`. It does not reconcile each ID in either array against the source ledger or verify global table-level uniqueness, Project ownership, baseline revision and cumulative period membership at read time.
5. The actual-cost source status is derived from the approved controls and stored snapshot values; it is not a fresh reader-side validation of the stored actual-cost ID array.

**Canonical treatment:** keep both arrays as immutable provenance manifests, not live recalculation inputs. Validate their JSON array shape, uniqueness and exact source-row membership at snapshot read and import preflight. Every ID must resolve to one globally unique source record in the same Project, cost baseline, baseline revision and cumulative control period set. Malformed, duplicate, missing, foreign or wrong-period IDs must fail closed or be quarantined for review. Never reconstruct or rewrite historical arrays from current ledgers.

This refines **PMS-SCH-022 / DEP-052 / XWP-010**. No live EVM calculation or source record was modified.

## EVM Period Snapshot field contract

The current EVM snapshot writer creates an immutable, cumulative-to-date record under ScriptLock. It generates EVM_Period_ID, stamps Project_ID from authenticated context, captures the latest approved cost-baseline ID/revision, requires a baseline-defined Control_Period, validates Period_Start/Period_End/As_Of_Date as real YYYY-MM-DD dates, and requires the status date to equal the approved period end. Currency is copied from the approved baseline. Metric_Basis is a fixed cumulative-to-date label; PV/EV/AC, variances, performance indices and forecasts are calculated values. Undefined ratios/forecasts are stored blank, negative variances are valid, Forecast_Method explains whether BAC/CPI is available, Status is Calculated, Calculated_By is an authenticated email snapshot, Calculated_At is the event timestamp and Record_Revision starts at 1. No normal update/delete path was identified for period snapshots.

The source ID arrays remain immutable provenance manifests. Existing PMS-SCH-022 records that the latest reader validates only the Earned Value ID array shape and does not parse/reconcile the Actual Cost ID array or reconcile every member against globally unique source rows. The field dictionary and relationship register now explicitly distinguish Project ownership, baseline revision, embedded period configuration reference, calculated metrics and JSON provenance arrays. Historical snapshots must remain unchanged; validation belongs in read/import/preflight paths.

## Change Request evidence and Document revision-chain continuation — 2026-12-13

### Change_Requests.Supporting_Document_IDs_JSON

- apiSaveChangeRequest calls assertGovernanceDocumentEvidence_ with input.supportingDocumentIds and serializes the returned array.
- The validator rejects non-array containers, trims/coerces each member through governanceText_, rejects duplicate normalized values, requires exactly one matching Document_Record_ID, checks same-Project ownership and requires Status exactly Approved.
- No explicit item-count, ID-length or serialized-size bound is present. Member values are String-coerced rather than required to be strings; a numeric member could resolve if it stringifies to an existing ID.
- The effective API_V2_OBJECT_SCHEMAS_ declaration accepts canonical Supporting_Document_IDs_JSON with lower-camel alias supportingDocumentIds. The writer reads only the lower-camel property. A canonical-only payload passes the nested array type check but is stored as an empty list. This is included in PMS-API-001 / TST-API-002.
- The normal Change Management form does not expose an evidence selector and does not submit the list. The Change Requests table projection does not display the stored JSON. apiGetGovernanceData returns raw Project-scoped rows, but apiExportScopedDatasetCsv has no Change Request or Document Control dataset.
- apiTransitionChangeRequest does not parse or revalidate stored evidence JSON before Submitted/Approved transitions. This is relevant to legacy/imported rows because the import path has no row-level JSON preflight (PMS-MIG-002).
- assertDocumentRecordDeleteSafe_ scans the evidence JSON; malformed JSON blocks deletion and a matching reference blocks deletion. Preserve this fail-closed safeguard.

### Document_Register.Supersedes_Document_Record_ID

- apiCreateDocumentRevision scopes rows by Project and Document_Number, selects the highest-Revision Approved row, requires that its Revision equal the maximum existing Revision, requires the new Revision to equal max+1, and writes the selected row's Document_Record_ID into Supersedes_Document_Record_ID.
- The writer does not validate the complete existing chain: duplicate revision numbers, gaps in earlier revisions, duplicate/missing predecessor targets, wrong Project/Document_Number predecessor links, or broken historical supersession links can remain undetected and be extended by a new revision.
- The generic delete guard scans supersession references; the governed delete path blocks permanent deletion of Approved revisions. ChangeSet's document domain blocks generic updates to Revision, Status and Supersedes fields.
- apiGetGovernanceData returns Project-scoped document rows; the Document Register UI omits Supersedes_Document_Record_ID. No dedicated Document Control CSV export is implemented.
- The import preflight does not validate the full revision chain. Preserve all existing document IDs, file IDs, revisions, approval stamps and historical links; classify invalid legacy chains without rewriting them.

This audit extends existing PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002 and PMS-MIG-002 / TST-REF-003. Change Request evidence UI/transition traceability is recorded under PMS-GOV-010 / DEP-097 / XWP-048 / TST-GOV-007. No historical JSON or document row was read or modified; findings derive from static source review.

## Change Request and Document Register reader/consumer addendum — 2026-12-14

Current source-to-consumer trace is recorded in DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md section 10. The key outcomes remain: Change Request supporting-document JSON is validated only at creation and canonical API field name is ignored by the writer (PMS-API-001); the active form/list does not collect/display it and transition does not revalidate (PMS-GOV-010); Document_Register revision writer extends only from highest Approved revision and does not validate the complete existing chain (PMS-SCH-024); deletion guards preserve supersession and evidence references; Change Request deletion guards preserve approval, EVM cost-baseline and Change Set journal references. No new finding/dependency was added. No live row or Drive file was accessed.
