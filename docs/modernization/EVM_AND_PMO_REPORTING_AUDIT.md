# EVM Ledger and PMO Reporting Audit

**Audit date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** EVM cost baseline, earned-value evidence, actual-cost, period-control and period-snapshot ledgers; Project Controls EVM projection; PMO snapshot capture/read lifecycle; portfolio scoping; import/template/manifest boundary.  
**Evidence:** `EVM.gs`, `Code.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`, `index.html`, `PHASE19_HEADERS_`, and the current schema, relationship, dependency and audit registers.

## 1. EVM baseline and revision lifecycle

- EVM authorization uses the Financials permission alias, normalized by `assertPermission_` to `Financial_Monitoring`, and requires an active, non-archived Project.
- A cost baseline requires an ISO three-letter currency, positive Budget at Completion (BAC), and at least one non-overlapping, uniquely keyed time-phased period. The period planned values must sum to BAC.
- The baseline stores a SHA-256 definition fingerprint over Project, revision, currency, BAC, exact period JSON, source Change Request, superseded baseline, creator and creation timestamp. The latest approved baseline reader checks contiguous approved revision numbers and validates the latest definition hash.
- Initial baseline is revision 1. A later revision must supersede the latest approved revision and cite an approved same-Project Change Request with explicit cost impact. One approved revision per Change Request is enforced.
- Baseline approval is segregated from its creator. Baselines have no ordinary update/delete API in the inspected EVM source; their definition is treated as immutable after creation.

## 2. Earned Value Evidence ledger

- Submission requires an approved baseline, a baseline-defined control period, evidence date inside that period, approved same-Project document evidence, baseline currency and a measurement method.
- At least one typed execution node, Module/WBS, or Quality Acceptance reference is required. Legacy fields map as follows: `Activity_ID` = Activity; `Sub_Activity_ID` = logical Task; `Task_ID` = logical Sub-Task; `WBS_ID` = Module.
- Execution references are checked for same-Project ownership, active state and compatible ancestry. The permissive legacy Sub-Task parent resolver remains a known design issue (**PMS-HIE-004/PMS-HIE-005/PMS-SCH-011**).
- Optional `Source_Acceptance_ID` must resolve to an Accepted same-Project Quality Acceptance and match any supplied execution/WBS references. A non-rejected acceptance can be linked only once per baseline revision.
- Review is limited to Submitted rows, rejects self-approval, rechecks current approved baseline/revision, period-open state, execution/acceptance references and document evidence. Decision is Approved or Rejected; rejection requires a reason. Reviewed rows cannot be ordinarily re-reviewed.
- Actor email and timestamps are event snapshots. They are not User foreign keys.

## 3. Actual Cost ledger

- Submission requires an approved baseline, baseline-defined period, in-period valid date, baseline currency, cost category and approved same-Project document evidence.
- Optional `Source_Financial_ID` must resolve to a same-Project Financial Monitoring row with matching Cost_Category. One non-rejected link per source financial row per baseline revision is allowed.
- Review rejects self-approval, rechecks current baseline/revision, period-open state, source Financial row/category and evidence documents. The period cannot be approved until every source transaction is Approved or Rejected.
- Financial Monitoring Cost_Category changes and deletion are blocked while a non-rejected EVM Actual Cost row references the source item. Actual cost amount is a separately submitted/approved EVM transaction; it is not silently copied from the Financial Monitoring Actual_Spend field.

## 4. Period control and snapshot lifecycle

- A period control declares EV evidence count/total and Actual Cost count/total for one baseline period. It requires matching dates, period-end status date, currency, measurement method, reconciliation note and approved document evidence when declared amounts are non-zero.
- Independent approval rejects self-approval, rechecks the latest baseline/revision, dates, currency, method, source row dates, review states, counts and totals for both ledgers.
- Calculation requires one approved control for every cumulative baseline period, matching the selected measurement method, and re-reconciles source counts/totals. PV is cumulative planned value; EV and AC are cumulative approved source totals. The snapshot stores both exact cumulative source ID arrays, calculated metrics, a fixed cumulative-to-date metric basis, actor/time and revision 1.
- Snapshot creation is append-only in the inspected EVM API. The writer prevents a duplicate Project/baseline/period/as-of-date/method snapshot.
- Existing **PMS-SCH-022** remains the source-array provenance finding: the latest reader parses only the EV array shape, does not parse the Actual Cost array and does not reconcile either list member-by-member against globally unique source IDs, Project, baseline revision and cumulative period membership. Preserve both arrays as immutable provenance; do not recompute historical snapshots from live ledgers.

## 5. Project Controls EVM read and display

- `apiGetProjectControlsInputs` includes EVM only when both WBS_Schedule and Financial_Monitoring view permissions are available. The Financials permission alias resolves to Financial_Monitoring, so the EVM view gate is aligned with the EVM endpoint module key.
- The endpoint calls `buildLatestApprovedEvmPeriodForProject_`. A genuine absence of an approved baseline or calculated snapshot returns null. However, the endpoint catches every thrown validation/read error and also sets the EVM result to null without retaining the reason.
- The UI then displays the same text for both cases: “EVM unavailable: no approved cumulative period snapshot.” An invalid baseline hash, malformed period JSON, inconsistent snapshot metrics or invalid snapshot provenance is therefore presented as if no snapshot exists.
- **New finding PMS-REP-004:** distinguish genuine absence from validation/data-integrity failure. Return a structured state (for example available / no_snapshot / invalid) with a safe diagnostic reference; do not silently downgrade a thrown integrity error to absence. Keep financial detail access permission unchanged.

## 6. PMO Snapshot storage and visibility

- The Phase 19 PMO snapshot schema is represented in the current 47-entry `DatabaseSchemaManifest.gs` table array and in `SCHEMA_INVENTORY.csv` as `PMO_SNAPSHOTS` / `MANIFEST_AUXILIARY`. It is intentionally outside the 44-key `DB_CONFIG.TABS` map and is one of the three auxiliary tables explicitly expected by `FreshDatabaseInitializer.gs`. Import coverage/import planning include `resolvePhase19TabName_()`, and template generation includes the separate `PHASE19_HEADERS_` constant. The earlier handoff statement that PMO_Snapshots was absent from the 47-table manifest was incorrect. The remaining authority issue is duplication: the manifest and `PHASE19_HEADERS_` each declare the header contract, while `ensurePhase19Sheet_` initializes missing/empty sheets but does not verify the exact headers of an existing populated sheet. Preserve the auxiliary-table distinction but reconcile it to one authoritative header contract and explicit parity tests.
- `apiCapturePmoSnapshot` captures a project snapshot when a Project is selected. With no Project selected, it writes `Project_ID=PORTFOLIO`. The capture path calls `assertPermission_('Projects', 'edit', null)`; under the current `assertPermission_` contract, a missing Project_ID for this action is allowed only through the trusted Administrator shortcut. Thus a portfolio snapshot is a global Administrator capture, not a manager-specific scoped capture.
- The saved record does not retain an explicit scope fingerprint or contributor Project_ID manifest. `apiGetSnapshotsAndTemplatesData` filters normal Project snapshots against the reader's visible Project IDs, but unconditionally returns every `PORTFOLIO` and blank-Project snapshot to any user who passes the privileged management-role check. That check includes Project Directors, Project Managers and Assistant Project Managers; it is not a global-viewer check.
- **New finding PMS-SEC-010:** a project-scoped privileged manager can read the global Administrator's `PORTFOLIO` snapshot because the archive reader does not require `ctx.isGlobalViewer` for portfolio/blank rows. The aggregate budget, commitment, actual and alert metrics can disclose data outside the reader's Project assignment, contrary to DEC-008's independent project-scope rule.
- Required design: restrict `PORTFOLIO` and blank-scope snapshot reads to trusted global viewers. If scoped portfolio snapshots are later required, create them with an immutable contributor Project_ID manifest and enforce authorization against that scope; do not treat a global aggregate as a scoped one. Legacy PORTFOLIO/blank rows remain restricted to trusted global Administrators pending controlled classification. Keep Project-level snapshots filtered by visible Project IDs.

## 7. PMO snapshot read failure semantics

- `readPhase19RowsSafe_` returns an empty array when the sheet is missing, but it also catches all read/binding/permission/runtime errors and returns the same empty array.
- `apiGetSnapshotsAndTemplatesData` then returns `success: true` and an empty snapshot list. A broken database binding or read failure is indistinguishable from a genuinely empty snapshot archive.
- **New finding PMS-REP-005:** expose missing-ledger and read-failure states separately from an empty archive; do not suppress read errors into an empty success response. Preserve user-safe error detail and diagnostic/audit traceability.

## 8. Existing finding reconciliation

| Existing finding | EVM/PMO scope |
|---|---|
| PMS-HIE-004 / PMS-HIE-005 / PMS-SCH-011 | EVM execution node ancestry and legacy parent resolver |
| PMS-SCH-022 / DEP-052 / XWP-011 | Immutable EVM source ID arrays and strict reader/import reconciliation |
| PMS-SCH-024 / DEP-055 / XWP-011 | Cross-ledger baseline, Change Request, Acceptance, Financial, Quality and Document references |
| PMS-REP-002 | Schedule CPM reporting boundary remains distinct from EVM |
| PMS-MIG-002 | Generic import still lacks row-level typed FK/JSON provenance preflight |
| PMS-SCH-002 | Runtime schema manifest remains non-authoritative and storage alignment remains pending; PMO_Snapshots is present as an auxiliary entry within the 47-table manifest and still needs a single header-authority/parity contract |

No EVM or PMO application code was changed. No spreadsheet rows, baseline, source ledger, snapshot, TEST database or production database was read or mutated. The audit verifies source behavior only; actual stored-row uniqueness, orphan counts and historical snapshot integrity remain unmeasured.

## 9. Design and acceptance implications

1. Treat baseline definition JSON, source document lists and EVM snapshot source arrays as typed, versioned payloads with explicit schemas and immutable historical semantics.
2. Use a composite EVM scope of Project + Cost_Baseline_ID + Baseline_Revision + Control_Period; validate every source ID against that scope at import and snapshot read.
3. Keep EV and AC source ledgers independently reviewed and period completeness independently approved; preserve rejection reasons and actor/time attribution.
4. Distinguish EVM unavailable because no data exists from unavailable because data failed integrity validation.
5. Bind PMO portfolio snapshot visibility to the exact contributing Project scope; never expose one actor's scoped aggregate to another actor by treating the sentinel as global.
6. Keep PMO_Snapshots explicitly registered as a manifest auxiliary table, eliminate duplicate header authority, and verify initializer/import/template/existing-sheet parity.
7. Preserve no-cost operation, TEST-before-production, no silent repair and historical snapshot immutability.


## 10. PMO and portfolio reporting source census update — 2026-12-13

- Completed a source-level census of `apiGetPortfolioData`, `apiGetExecutiveDashboardData`, `apiGetAlertThresholdsData`, `apiGetScheduleRiskData`, `apiBuildUnifiedPmoDigest`, `apiGetEscalationsData`, `apiGetSnapshotsAndTemplatesData`, `apiCapturePmoSnapshot`, `apiExportScopedDatasetCsv` and `apiGetPortfolioControlsSummary`.
- Confirmed the core portfolio register and portfolio-controls summary derive their Project set from `apiGetPortfolioData`; module datasets are permission-gated and filtered by the visible Project IDs. CSV exports for Workload, Procurement, Financials, Schedule, Progress, Weekly Reports, Quality and EVM require export permission and a specific Project ID; the portfolio Projects export is filtered to the actor's accessible Project set.
- Confirmed PMO alert, schedule-risk and escalation endpoints require a privileged management role and `Projects.view`, then filter source records to the actor's visible Project set. Module-level view permissions gate Workload, Financial, Procurement, Milestone, Deliverable and Permit sources. The selected Project is a focus indicator; the payload intentionally includes the reader's accessible portfolio.
- Identified a distinct reporting integrity gap: `safePhase11Records_`, `safePhase14Rows_`, `safePhase15Rows_` and `readPhase18RowsSafe_` return `[]` both for a genuinely absent/empty sheet and for binding/runtime read errors. Their consumers return successful empty/zero/no-records results. The PMO snapshot metric composer consumes those endpoints, so a failed source read can be represented as a clean partial/zero snapshot. Added **PMS-REP-006**, DEP-077, XWP-028 and TST-REP-005. This is separate from PMS-REP-005, which concerns the saved snapshot archive read itself.
- Corrected the PMO schema statement: `PMO_SNAPSHOTS` is present in all 47 manifest table definitions and the 47-row schema inventory, classified `MANIFEST_AUXILIARY`; it is excluded from the 44-key `DB_CONFIG.TABS` map and is one of three explicitly validated auxiliary tabs in `FreshDatabaseInitializer.gs`. Import coverage/planning and template generation also include it. The remaining issue is duplicate header authority (`DatabaseSchemaManifest.gs` versus `PHASE19_HEADERS_`) and lack of exact-header validation for an existing populated snapshot sheet, not absence from the manifest. `XWP-027` and DEP-076 have been corrected accordingly.
- Refined **PMS-SEC-010**: portfolio capture without a Project ID passes `Projects.edit` with a null Project_ID, which only the trusted Administrator shortcut permits. The security defect is on read: the archive endpoint exposes global `PORTFOLIO`/blank snapshots to all privileged management roles instead of restricting them to trusted global viewers.
- No additional table/field relationship was added in this tranche. The EVM field dictionary still contains 105 EVM rows within the 771-field baseline; 118 fields remain explicitly unclassified pending evidence-backed classification.
- No application source, runtime manifest, database, spreadsheet, TEST or production data was changed. No migration, deployment or paid service was used.

## 11. EVM field dictionary source review — 2026-12-13

- Completed source-backed review of all **105 EVM ledger fields** across `EVM_Cost_Baselines`, `EVM_Earned_Value_Evidence`, `EVM_Actual_Costs`, `EVM_Period_Snapshots` and `EVM_Period_Controls`.
- Classified generated primary IDs and prefixes, Project ownership, baseline ID/revision references, sequential revision rules, Draft/Approved and Submitted/Approved/Rejected lifecycle values, actor email snapshots, event timestamps, numeric measures, currency/date constraints, normalized JSON payloads, approved document references and immutable snapshot provenance.
- Corrected EVM earned-value execution target requiredness: `Activity_ID`, legacy `Sub_Activity_ID`, `Task_ID` and `WBS_ID` are individually optional; the writer requires a valid target group overall (execution node, Module/WBS or accepted Quality Acceptance). The legacy-to-canonical mapping remains Activity / Task / Sub-Task / Module respectively.
- Confirmed baseline `Definition_Hash` is a generated SHA-256 fingerprint over the canonical baseline definition; `Time_Phased_Periods_JSON` stores normalized unique, sorted, non-overlapping period objects whose planned values sum to BAC. EVM source actor fields are historical email snapshots, not active User foreign keys.
- Updated `FIELD_DICTIONARY_BASELINE.csv` for all 105 EVM rows to `VERIFIED_SOURCE_REVIEW`. The overall dictionary remains **771 fields**, with explicitly unclassified fields reduced from 118 to **90**. The remaining 90 are outside the EVM ledgers and remain unclassified until their own source evidence is reviewed.
- No relationship rows or audit findings were added or closed by this field-classification pass. PMS-SCH-022 remains open for full member-by-member reconciliation of both immutable EVM source ID arrays.
- No runtime source, schema, spreadsheet, TEST or production data was changed.


## 12. PMO source read-state and snapshot completeness contract — 2026-12-13

### 12.1 Revalidated source behavior

The current Code.gs source was re-fetched and the helper definitions and consumer call sites were inspected directly:

| Helper | Source lines | Missing sheet | Empty sheet | Binding/read exception |
|---|---:|---|---|---|
| safePhase11Records_ | 6866–6878 | [] | [] | caught and returned as [] |
| safePhase14Rows_ | 7314–7326 | [] | [] | caught and returned as [] |
| safePhase15Rows_ | 7558–7570 | [] | [] | caught and returned as [] |
| readPhase18RowsSafe_ | 8176–8190 | [] | [] | caught and returned as [] |

The first three helpers explicitly test for a null spreadsheet or missing tab and then suppress every exception from getTableRecords_. The Phase 18 helper also returns [] for a missing sheet or fewer than two rows and suppresses every exception, including a null spreadsheet dereference. None returns a read-state or diagnostic.

### 12.2 Consumer and metric consequences

- **Executive dashboard — apiGetExecutiveDashboardData (6884 onward):** Projects are the base population. Workload, Financial, Procurement, Progress and Weekly Reports are separately permission-gated. A failed Projects read becomes an apparently empty project population. Failed optional ledger reads become empty collections. Financial sums generally remain null when no usable rows exist, and workload may report no_records; neither status identifies a failed read.
- **Threshold alerts — apiGetAlertThresholdsData (7332 onward):** Projects establish visible scope. Workload, Financial and Procurement are permission-gated. Missing/erroring ledgers are indistinguishable from successfully empty ledgers. Financial coverage can say no_records; procurement coverage is reported as available whenever permission is granted, without proving the ledger was read successfully.
- **Schedule risk — apiGetScheduleRiskData (7593 onward):** Projects establish scope; Milestones, Deliverables and Permits are independently permission-gated. Missing/erroring sources appear as no risk items. dataUnavailable counts records with missing/invalid target dates; it is not a source-read health indicator. Restricted modules are listed separately, but missing tabs and read failures are not.
- **Escalations — apiGetEscalationsData (8196 onward):** The Project list and escalation archive use the safe readers. It then composes alert and schedule-risk results. Read failures in any of these sources can be converted into empty escalation/candidate lists, while the endpoint still returns success: true.
- **PMO snapshot composition — computePhase19CurrentMetrics_ (8427–8494):** It calls the executive, alert, schedule-risk and escalation APIs, but does not validate their success fields, source coverage, or completeness state. Missing-function fallbacks also supply empty objects/zero-count structures. It derives budget values from executive data and counts from the other three results; empty fallback arrays/counts can therefore become persisted zero counts.
- **Snapshot persistence — apiCapturePmoSnapshot (8535 onward):** It calls the metric composer and proceeds to append the snapshot record. There is no completeness gate or incomplete/non-comparable marker in the current 13-field record. Thus a successful endpoint response is not proof that every relevant source was successfully read.

Some existing coverage fields correctly distinguish permission-restricted modules and incomplete row-level values from available data. They do not solve the transport/read-state problem: an empty array produced by a failed read is currently treated as a real empty ledger.

### 12.3 Proposed typed source-read result

Adopt one shared, non-mutating source reader contract for all PMO source ledgers. The result should carry at least:

- sourceKey and resolved tabName;
- state: available, empty, missing, restricted, inaccessible, or read_error;
- rowCount only when a read completed successfully;
- diagnosticCode / correlation reference for operational tracing, with no raw spreadsheet exception or protected data exposed to an unauthorized caller;
- records only for available or empty results.

State meanings are distinct:

| State | Meaning | Data interpretation |
|---|---|---|
| available | Authorized source was read successfully and contains rows | Rows may be used |
| empty | Authorized source was read successfully and contains zero data rows | A genuine zero/empty source |
| missing | Expected tab does not exist in the resolved workbook | Schema/deployment exception; not zero |
| restricted | Caller is not permitted to read that module, so no source read is attempted | Omitted by authorization; never represent as empty |
| inaccessible | Master spreadsheet/binding cannot be obtained or accessed | Source unavailable; not zero |
| read_error | Spreadsheet was obtained but tab/record retrieval failed | Source unavailable; retain safe diagnostic trace |

Do not infer empty from a missing tab, inaccessible binding, caught exception, or permission denial. Do not return raw exception text in ordinary report payloads.

### 12.4 Snapshot completeness and comparability rules

- A snapshot may be labelled complete/comparable only when all sources designated required by the approved snapshot definition were successfully read and every included source is either available or empty.
- missing, inaccessible or read_error on a required source must block persistence, or require a separately approved schema/version that explicitly stores an incomplete/non-comparable state and source coverage manifest. The current 13-column schema has no such completeness field; do not silently overload Notes or persist a clean-looking zero snapshot.
- restricted is not a read failure. It must remain visible as an authorization-based coverage limitation. A snapshot with permission-omitted modules must not be described as fully comparable unless the approved snapshot definition explicitly excludes those modules and records that definition.
- Successful empty is valid evidence of zero source rows. It must remain distinct from all failure states.
- The required-source matrix, including whether financial/workload/procurement/progress and schedule ledgers are mandatory or optional for each snapshot type, must be fixed in the approved snapshot definition before implementation. Project scope itself is foundational: inability to read the Project register cannot produce a complete Project or portfolio snapshot.
- Preserve existing snapshots and IDs. Any future completeness fields or schema changes require canonical schema approval, TEST migration and historical compatibility planning.

### 12.5 Reconciliation and acceptance

This pass confirms existing PMS-REP-006 / DEP-077 / XWP-028 / TST-REP-005; it does not create another finding. Extend TST-REP-005 to verify all six states, permission-gated sources, composed endpoint propagation, and that snapshot capture is blocked or explicitly marked incomplete when required reads fail. Keep TST-REP-004 for the separate PMO archive read and schema-authority contract, and TST-REP-003 for EVM no-data versus integrity errors.

No source code was changed. No live spreadsheet, TEST database, production database or historical snapshot row was accessed. This is a source-contract audit and design disposition only.


## 13. Project-versus-portfolio snapshot metric scope — 2026-12-13

### 13.1 Source evidence

The source was re-fetched and the following paths were compared:

- apiCapturePmoSnapshot resolves targetPid from the submitted Project_ID/activeProjectId and stores targetPid as the snapshot Project_ID (Code.gs 8535–8556).
- computePhase19CurrentMetrics_(pid) calls the four PMO reporting APIs with pid (8427–8442). For a nonblank pid, it searches execData.projectRows for the matching Project_ID and takes Total_Budget, Total_Committed, Total_Actual and Budget_Variance from that one Project row (8449–8465).
- apiGetAlertThresholdsData establishes visibleIds from all Projects visible to the caller and reads/filter workload, financial and procurement rows against that set. The pid is used as focus metadata; the returned alert counts are computed over the accessible visible portfolio (7332–7543).
- apiGetScheduleRiskData similarly builds visibleIds from all Projects visible to the caller and evaluates Milestones, Deliverables and Permits across that set. pid marks isFocus; it does not reduce the returned items/counts to the target Project (7593–7756).
- apiGetEscalationsData builds visibleIds from the full visible Project set, filters escalation rows to that set, and composes candidates from the alert and schedule-risk endpoints. Its open count is calculated over the entire returned visible-scope escalation list (8196–8268).
- computePhase19CurrentMetrics_ takes highAlerts from alertData.counts.high, overdueItems from schedData.counts.overdue, and openEscalations from escData.counts.open (8467–8483), without filtering any of those datasets to pid.

### 13.2 Finding PMS-REP-007

For a snapshot captured with a specific Project_ID, the financial metrics are selected from that Project's row, while the operational counts are portfolio-wide across all Projects visible to the caller. The writer stores these mixed-scope metrics under the selected Project_ID. The selected Project is a focus indicator in the alert, schedule-risk and escalation APIs, not a scope restriction.

This is separate from PMS-SEC-010 (authorization to read global PORTFOLIO snapshots) and PMS-REP-006 (failed source reads represented as empty data). Even when every source read succeeds and authorization is correct, a Project-labelled snapshot can contain operational counts from unrelated Projects.

### 13.3 Required design

- Define one immutable scope identity for each snapshot: either one Project_ID or an explicitly defined portfolio contributor set.
- Apply that same scope to financial, workload, procurement, progress, milestone, deliverable, permit, alert, schedule-risk and escalation inputs before aggregation.
- For a Project snapshot, no metric may include another Project merely because it is visible to the capturing actor.
- For a portfolio snapshot, every metric must use the same approved contributor Project set and preserve that scope definition for future interpretation. Trusted global access and project-scope authorization remain governed by DEC-008 and PMS-SEC-010.
- Do not silently recompute or relabel existing snapshots. Historical records lack a verified per-metric scope manifest and must remain unchanged pending an explicit classification/migration design.

Added PMS-REP-007, DEP-078, XWP-029 and TST-REP-006. No source code was changed and no live spreadsheet, historical snapshot, TEST database or production data was accessed. The finding is verified against source composition only; actual stored snapshot values and historical scope contamination remain unmeasured.


## 14. PMO snapshot scope matrix and legacy-history classification — 2026-12-13

### 14.1 Snapshot scope identities

Two distinct snapshot scope types are required:

- **PROJECT:** exactly one authorized target Project_ID. Every source row and derived metric must be filtered to that Project_ID before aggregation. A user's other assigned Projects must never contribute.
- **PORTFOLIO:** trusted global Administrator capture only, consistent with DEC-008 and the existing global capture authorization. The snapshot must identify the exact contributor Project_ID set used at capture time. A label or the string PORTFOLIO is not a contributor manifest.

Recommended portfolio eligibility policy for design closure: derive one contributor set from the Project register at capture time, excluding archived Projects consistently (Is_Archived truthy or Project_Status=archived), matching the executive dashboard's current portfolio roll-up rule. This is a proposed policy, not a new binding decision. If the programme elects to include archived Projects for a historical/closed-portfolio report, that must be a distinct, explicitly versioned scope profile; it must not vary by metric.

### 14.2 Current 13-field snapshot metric/source matrix

The current PMO snapshot schema stores seven metrics. Only source ledgers that directly contribute to those metrics belong in the required-source matrix; other dashboard inputs must not be made mandatory merely because they appear elsewhere in PMO reporting.

| Persisted metric | Required source(s) | Source role and completeness rule |
|---|---|---|
| Total_Budget | Projects; Financial_Monitoring | Projects defines the contributor set. Financial rows must be read successfully and filtered to that set. Missing/invalid financial values remain unavailable; they are not zero. |
| Total_Committed | Projects; Financial_Monitoring | Same scope and row coverage as Total_Budget. |
| Total_Actual | Projects; Financial_Monitoring | Same scope and row coverage as Total_Budget. |
| Budget_Variance | Projects; Financial_Monitoring | Derive only from comparable budget and actual values in the same currency and scope. |
| High_Alerts | Projects; Team_Workload; Financial_Monitoring | Current high-severity rules are resource-capacity and budget-overrun/high-burn alerts. Procurement items are LOW severity and do not contribute to persisted High_Alerts. |
| Overdue_Items | Projects; Milestones; Deliverables; Permits | All three schedule source classes participate in the overdue count. A restricted or failed required class cannot be silently treated as zero. |
| Open_Escalations | Projects; Escalations | Count unresolved escalation archive rows within the exact snapshot contributor scope. Blank/unscoped escalation rows must not be attributed to a Project set without explicit classification. |

**Not required by the current seven stored metrics:** Progress, Weekly_Reports and Procurement_Logistics. They feed other executive/alert/reporting outputs, but do not currently contribute to the persisted seven fields above. If a future snapshot version adds progress, weekly report or procurement metrics, the required-source matrix and version must change together. Do not silently expand the current definition.

### 14.3 Read-state and permission consequences

- Projects is foundational for both scope types. Missing, inaccessible or read_error on Projects blocks capture; a missing Project register cannot be interpreted as an empty portfolio.
- For each required ledger, available and empty are valid read outcomes, but an empty ledger does not automatically prove a meaningful numeric zero. Financial totals with no financial records remain unavailable unless an approved business rule explicitly defines absence as zero.
- A restricted required module is a coverage limitation, not an empty ledger. Default behavior should block a fully comparable snapshot. A future explicitly versioned profile may exclude a module, but must record that profile and show the result as coverage-limited/non-comparable; the current 13-column schema cannot represent this.
- Missing, inaccessible and read_error on any required source block capture under the current schema. No clean zero/empty snapshot may be written.
- Procurement is not a required source for the current seven metrics. Its restriction/read failure must not affect those seven metrics unless a future snapshot version adds a procurement metric.
- Progress and Weekly_Reports are likewise outside the current seven-field metric contract.
- Currency must be consistent across the contributor Project set before portfolio financial values are summed. No exchange-rate service or paid FX API is permitted under DEC-007. Mixed-currency portfolio totals remain unavailable/non-comparable; do not add unlike currencies.
- A source record with blank/invalid Project_ID cannot be silently assigned to a contributor. Retain it as an unscoped integrity exception and exclude it from scoped metric totals pending review.

### 14.4 Additional finding PMS-REP-008 — inconsistent archived-Project eligibility

The source audit compared the Project population construction in the four reporting APIs:

- apiGetExecutiveDashboardData excludes rows with truthy Is_Archived or Project_Status equal to archived before creating visibleProjects (Code.gs 6888–6894).
- apiGetAlertThresholdsData builds visibleProjects using Project_ID and caller assignment/global-viewer access, without the same archived exclusion (7341–7353).
- apiGetScheduleRiskData adds every visible Project_ID to visibleIds without archived-status filtering (7605–7615).
- apiGetEscalationsData similarly includes every Project_ID visible to the caller (8201–8209).

For a PORTFOLIO snapshot, the executive financial roll-up therefore uses a different Project population from alert, overdue and escalation counts. This is separate from PMS-REP-007: even when the scope type is PORTFOLIO, metric contributor eligibility is inconsistent. Added PMS-REP-008, DEP-079, XWP-030 and TST-REP-007. The recommended disposition is one contributor set built once and passed to every source reader/composer.

### 14.5 Historical snapshot classification — design only

The current 13-field PMO_Snapshots schema stores Project_ID, seven metrics, capture metadata and free-text Notes. It does not store scope type/profile version, contributor Project_IDs, per-source read state, archived-Project eligibility or metric-level source coverage.

Therefore the following classifications are proposed for a separate read-only historical reconciliation report; they are not to be written into existing snapshot rows during audit:

| Legacy classification | Evidence available | What cannot be proven from current row alone |
|---|---|---|
| LEGACY_PROJECT_LABEL_SCOPE_UNVERIFIED | Project_ID names one target Project | Whether operational counts include other Projects visible to the capturing actor; exact contributing IDs are not stored |
| LEGACY_PORTFOLIO_CONTRIBUTORS_UNKNOWN | Project_ID is PORTFOLIO | Which Projects were visible/eligible at capture, whether archived Projects were included, and whether module sources were restricted or failed |
| LEGACY_SCOPE_ID_MISSING | Project_ID is blank | Intended Project/portfolio scope and contributing Project set |

All existing snapshots should initially be treated as **historical scope unverified** until independent contemporaneous evidence proves the scope. A matching Project_ID is not proof that all metrics were Project-only. Do not recalculate, overwrite, relabel, delete or assign contributor IDs to historical rows by inference. Preserve Snapshot_ID, captured timestamp, values and actor attribution. If later evidence supports a classification, record it in a separate auditable reconciliation artifact with evidence references and confidence; unresolved records remain exceptions.

### 14.6 Future versioned representation (not approved for runtime)

A future canonical snapshot definition should carry, at minimum, a scope type, scope-definition version, immutable contributor Project_ID set or canonical manifest reference, source-coverage/read-state manifest, completeness/comparability status, and currency basis. The exact physical fields and serialization belong in the canonical JSON schema/data dictionary after the complete source census. Do not append fields to PMO_Snapshots, change PHASE19_HEADERS_, or migrate historical rows during this audit.

### 14.7 Reconciliation and boundaries

PMS-REP-007 / DEP-078 / XWP-029 / TST-REP-006 govern Project-versus-portfolio scope mixing. PMS-REP-008 / DEP-079 / XWP-030 / TST-REP-007 govern inconsistent portfolio contributor eligibility. PMS-REP-006 / DEP-077 / XWP-028 / TST-REP-005 continue to govern source-read state and snapshot completeness. PMS-SEC-010 / XWP-025 / TST-SEC-005 continue to govern global portfolio snapshot authorization.

No live spreadsheet or historical snapshot row was inspected. No application source, runtime schema, database binding, TEST or production data was changed or accessed. This is source-backed design and classification only.

## 15. Financial completeness semantics, unscoped escalations and historical evidence limits — 2026-12-13

### 15.1 Financial metric semantics confirmed in source

The executive roll-up calls sumNullableNonNegativeField_(rows, field) for Budget_Amount, Committed_Amount and Actual_Spend. The helper returns null when the input row set is empty, when any row value is blank/null, non-numeric, negative, or when the accumulated result is non-finite. Budget_Variance is calculated only when both Budget and Actual are non-null. The per-Project roll-up filters Financial_Monitoring rows by exact Project_ID before applying the helper.

| Observed condition | Current source behavior | Required snapshot interpretation |
|---|---|---|
| Financial_Monitoring read succeeded and contains valid rows for the scope | Sum is returned when every value for that metric is valid | Available metric |
| Financial_Monitoring read succeeded but contains zero rows for the scope | Sum helper returns null, not zero | NO_SOURCE_ROWS; metric unavailable unless an approved rule explicitly defines zero |
| Ledger has rows, but a particular Project has no matching rows | Per-Project filtered set is empty; sum returns null | NO_PROJECT_FINANCIAL_ROWS; do not infer zero |
| One or more contributing values are blank, malformed, negative or non-finite | Sum helper returns null for that metric | INVALID_OR_INCOMPLETE_VALUES; retain safe exception counts |
| Required Financial_Monitoring source is restricted | Financial reads may be omitted by permission; this is not an empty ledger | RESTRICTED; not fully comparable under current profile |
| Required source is missing, inaccessible or read_error | Safe reader currently collapses this into empty data | Block capture under current schema; never convert to zero |

Apply these classifications independently to Budget, Committed and Actual. Variance requires comparable Budget and Actual values. Portfolio financial totals additionally require one common declared currency across the exact contributor Project set. No currency conversion is allowed under DEC-007.

For High_Alerts, Financial_Monitoring and Team_Workload remain required inputs. A permission-restricted required input is not evidence of zero alerts. For Overdue_Items, Milestones, Deliverables and Permits are each required. For Open_Escalations, the Escalations ledger must be successfully read and every counted row must resolve to an in-scope Project_ID.

### 15.2 Unscoped Escalation rows — PMS-REP-009

Source review of apiGetEscalationsData confirms that a row with blank Project_ID is admitted when ctx.isGlobalViewer === true. The endpoint then computes counts.open across the entire admitted escalation array. A trusted global Administrator's portfolio snapshot can therefore count blank/unscoped escalation rows that cannot be matched to the snapshot contributor set. This is distinct from the broader Project-versus-portfolio aggregation mismatch in PMS-REP-007.

Blank/invalid Project_ID escalation records must be excluded from scoped metric totals and surfaced as unscoped integrity exceptions; they must not be attributed to PORTFOLIO merely because the reader is global. Added PMS-REP-009, DEP-080, XWP-031 and TST-REP-008.

### 15.3 Proposed immutable scope-manifest representation

This is a design recommendation for the future canonical schema, not an approved runtime schema change:

- Each snapshot references Scope_Type (PROJECT or PORTFOLIO), a stable Scope_Profile_ID, and an immutable Scope_Profile_Version.
- PROJECT scope stores exactly one canonical Project_ID. PORTFOLIO scope stores a sorted, unique, explicit contributor Project_ID manifest captured from Projects at snapshot time.
- Store the full manifest in a normalized immutable child relation (one row per Snapshot_ID + Project_ID) or an equivalently durable canonical manifest artifact. A hash alone is insufficient because it cannot reconstruct the contributor set.
- Store Contributor_Count, Manifest_Hash_Algorithm and Manifest_Hash. Compute the hash from a documented canonical serialization of scope type, profile ID/version and sorted contributor IDs. Recompute and verify it on read/import.
- Store the archived-eligibility rule/profile version, Projects source read state, capture timestamp and source-coverage manifest. The contributor list is frozen; later archive, restore or assignment changes must not rewrite it.
- Proposed default profile: PORTFOLIO_ACTIVE_NON_ARCHIVED_V1, excluding a Project when Is_Archived is truthy or Project_Status normalizes to archived. This recommendation is pending programme design approval. Archived-inclusive reporting, if required, must use a separate named/versioned profile.
- Empty contributor sets should not produce a comparable PORTFOLIO snapshot. Trusted global Administrator remains the only actor authorized to create a global portfolio snapshot under DEC-008.

### 15.4 Read-only legacy snapshot reconciliation evidence model

A separate report should classify each historical Snapshot_ID without changing its row. Evidence strength should be explicit:

1. Direct scope proof: a contemporaneous immutable contributor manifest or equivalent capture-time source evidence tied to the Snapshot_ID. No such manifest is stored in the current 13-field PMO snapshot contract.
2. Capture-event corroboration: a contemporaneous Audit_Logs event may corroborate actor, action, record scope label and capture time. It does not prove exact contributor membership, per-source read state, archived eligibility or metric-specific filtering.
3. Partial historical context: contemporaneous Project lifecycle/assignment and source-ledger audit events may help explain history, but cannot establish complete reader visibility, permissions, failed reads or exact rows used by each metric unless a complete immutable capture record exists.
4. No adequate evidence: classify as unverified; do not infer contributors from current Projects, assignments, archived flags, financial rows or the snapshot Project_ID label.

Recommended report fields: Snapshot_ID, original Project_ID/scope label, Captured_At, Captured_By, legacy classification, evidence tier, evidence references, unresolved dimensions (contributors, archived policy, source read states, permissions, metric scope, currency), reviewer, review timestamp and report version. Preserve original snapshot values and actor/time metadata. Do not write classifications back into PMO_Snapshots during audit.

The current source-only phase has not inspected live Audit_Logs, Projects, Escalations, Financial_Monitoring or PMO_Snapshots rows. Therefore no actual historical snapshot can yet be classified as proven; all remain unverified pending an authorized read-only data-evidence phase.

No runtime code, manifest, spreadsheet, TEST or production data was changed or accessed in this pass.
### 15.5 Metric-specific completeness and row validation

**High_Alerts**
- The current high-severity count includes only HIGH alerts: resource-capacity over-allocation and financial budget overruns. Medium high-burn warnings and LOW procurement items do not contribute to the persisted High_Alerts field.
- The resource component is emitted only when Team_Workload permission is available and the active workload rows have valid employee identity and allocation values. A restricted, failed, or incomplete workload source makes the combined metric non-comparable. A successfully empty workload ledger can logically establish zero resource-overallocation alerts only if the approved profile explicitly accepts an empty assignment ledger as complete.
- The financial component requires Financial_Monitoring coverage for every contributor Project and valid Budget_Amount and Actual_Spend on every contributing row. The current endpoint exposes incomplete/no-record coverage, but still returns a numeric high count from whatever valid rows remain. That partial count must not be persisted as a complete High_Alerts metric.
- Procurement is not part of High_Alerts; its restricted/failed state does not affect this metric under the current seven-field definition.

**Overdue_Items**
- The current count includes records from Milestones, Deliverables and Permits whose target date is before the local current date and whose status is not in the source helper's completed set: completed, complete, done, closed, approved, issued, delivered, resolved or cancelled.
- Each of the three modules is required. A restricted module makes the metric coverage-limited. A source row with missing/invalid target date increments dataUnavailable; because its overdue state cannot be established, the metric is not fully comparable until the row is resolved or a separately versioned incomplete-coverage profile is approved.
- The current reader uses legacy field candidates and a generic Status field, while the manifest uses table-specific field names; this is already tracked by PMS-REP-003/TST-REP-002. Until the source projection is reconciled, the current status/date fields cannot be treated as an authoritative canonical status contract. Unknown status values are not currently recognized as completed and can therefore be treated as active.
- A successfully read empty required module can establish zero overdue rows only when the source state is truly empty and the table/header contract has passed validation.

**Open_Escalations**
- The UI offers OPEN, ACKNOWLEDGED, IN_ESCALATION and RESOLVED. The backend writer currently uppercases but does not whitelist Status; the reader counts every value other than RESOLVED as open. Blank or unknown status values are therefore incorrectly counted as open unless rejected or classified as invalid.
- The reader does not perform a full-table uniqueness check for Escalation_ID. The writer rejects multiple matches only when updating a specifically requested ID; duplicate IDs elsewhere can still be returned and counted more than once.
- A comparable count requires a successfully read Escalations source, globally unique nonblank Escalation_ID values, a recognized status value, and a nonblank Project_ID belonging to the frozen contributor set. Blank, unknown, duplicate, or out-of-scope rows are exceptions and must not be counted.

**Capture decision across the seven metrics**
- Under the existing 13-field schema, any required source read failure/restriction, or any row-level defect that can change a metric's completeness, must block a fully comparable snapshot. The current schema cannot honestly encode a metric-level incomplete state or exception manifest.
- Do not silently replace unavailable/partial metrics with zero. A future schema version may support explicitly non-comparable snapshots only if it stores per-metric state, source coverage, exception counts/references and the exact scope manifest; it must never present those values as fully comparable.
- Extend TST-REP-005, TST-REP-006, TST-REP-007 and TST-REP-008 for these conditions. No separate finding is added here because the existing source-read, projection, scope and unscoped-row findings already anchor the defects; this section defines their acceptance semantics.
## 16. Historical PMO snapshot reconciliation report — design contract

### 16.1 Available capture-event evidence

Source review of Security.gs confirms writeAuditLog_ serializes Previous_Value and Updated_Value as JSON in Audit_Logs. apiCapturePmoSnapshot calls it with action CAPTURE_SNAPSHOT, module PMO_Snapshots, Record_ID equal to the snapshot Project_ID (or PORTFOLIO), Previous_Value null and Updated_Value equal to the complete 13-field snapshot record, including Snapshot_ID, Project_ID, label, actor, capture timestamp and seven metric values. Thus a surviving, parseable capture audit after-image can corroborate the exact stored snapshot payload and actor/time metadata. The audit event is not keyed by Snapshot_ID in Record_ID; reconciliation must parse Updated_Value and match its Snapshot_ID to the PMO_Snapshots row, while also checking Action, Module_Name and Record_ID consistency.

This is stronger than an action-only audit event, but it still does not prove the set of Projects or source rows used to calculate each metric: the 13-field after-image contains no contributor manifest, per-source read state, permission state, metric filter expression, archived eligibility profile or source-row identifiers. The capture code computes metrics before writing the after-image and passes only target Project_ID to the metric composer. Audit after-image therefore supports snapshot-payload corroboration, not contributor-scope proof. A missing/malformed audit row also does not prove the snapshot is invalid; it lowers the available evidence tier.

### 16.2 Report architecture

Use a read-only reconciliation output with one primary row per original Snapshot_ID and a separate evidence-detail relation (or a repeated evidence block keyed by Snapshot_ID if the reporting medium cannot support child rows). Do not add columns to or update PMO_Snapshots.

**Primary reconciliation record fields**

| Field | Meaning / rule |
|---|---|
| Reconciliation_Run_ID | Unique ID for this report run; not the original snapshot ID |
| Report_Version | Versioned reconciliation contract |
| Snapshot_ID | Exact original key; required and unique in the report |
| Source_Row_Reference | Read-only source locator (sheet/table + original row index where available) |
| Original_Project_ID | Exact stored Project_ID label; never normalize or rewrite |
| Captured_At / Captured_By | Exact original values, preserved as text for fidelity |
| Legacy_Scope_Class | PROJECT_LABEL_SCOPE_UNVERIFIED / PORTFOLIO_CONTRIBUTORS_UNKNOWN / SCOPE_ID_MISSING / SOURCE_ROW_INVALID |
| Evidence_Tier | DIRECT_SCOPE_PROOF / SNAPSHOT_PAYLOAD_CORROBORATED / PARTIAL_CONTEXT_ONLY / NO_ADEQUATE_EVIDENCE |
| Payload_Corroboration | MATCH / MISMATCH / MISSING / MALFORMED / MULTIPLE_MATCHES |
| Contributor_Scope_Status | PROVEN / PARTIAL / UNKNOWN |
| Metric_Scope_Status | PROVEN / PARTIAL / UNKNOWN |
| Source_Coverage_Status | PROVEN / PARTIAL / UNKNOWN |
| Archived_Policy_Status | PROVEN / PARTIAL / UNKNOWN |
| Currency_Basis_Status | PROVEN / PARTIAL / UNKNOWN / NOT_APPLICABLE |
| Unresolved_Dimensions | Explicit list of unresolved scope/source/permission/status/currency questions |
| Reviewer / Reviewed_At | Reviewer attribution and report timestamp |
| Disposition | UNVERIFIED / CORROBORATED_NOT_SCOPE_PROVEN / SCOPE_PROVEN / EXCEPTION_REQUIRES_REVIEW |

**Evidence-detail fields**: Evidence_ID, Snapshot_ID, Evidence_Type, Source_System, Source_Table, Source_Record_ID, Source_Row_Reference, Event_Timestamp, Actor, Match_Rule, Match_Result, Captured_Value_Hash (only where a deterministic canonicalization is documented), Evidence_Limitations and Reviewer_Note. Each evidence record must identify the exact source and match rule; a narrative assertion without a source locator is not evidence.

### 16.3 Classification and decision rules

- DIRECT_SCOPE_PROOF is allowed only when contemporaneous immutable capture evidence records the exact contributor Project_ID set and binds it to the Snapshot_ID, with a verifiable integrity mechanism. The current snapshot writer does not create this evidence; do not expect existing records to qualify absent independent evidence.
- SNAPSHOT_PAYLOAD_CORROBORATED applies when exactly one valid CAPTURE_SNAPSHOT Audit_Logs after-image matches the PMO_Snapshots row by Snapshot_ID and the event's module/action/Record_ID also agree. It proves the payload was represented in the capture audit event, not that its metrics were scoped correctly.
- PARTIAL_CONTEXT_ONLY applies to contemporaneous project lifecycle, assignment, source-ledger or audit events that explain some historical facts but cannot prove complete contributor membership, permissions, source-read states or metric filters.
- NO_ADEQUATE_EVIDENCE applies when no reliable contemporaneous evidence establishes the relevant fact. The default for contributor scope, metric scope and source coverage is UNKNOWN.
- If audit after-images conflict with the snapshot row, multiple after-images match, identifiers disagree, or the payload cannot be parsed, classify an exception for manual review; never choose the most convenient record.
- Never derive historical contributors from current Project lists, current archive flags, present assignments, current ledger contents, current permissions or the snapshot Project_ID alone.
- A snapshot may have a corroborated payload and still remain scope-unverified. Keep the evidence dimensions independent; do not collapse them into one confidence score.

### 16.4 Read-only collection and preservation protocol

1. Obtain explicit authorization for a read-only historical data review and confirm the selected source binding/environment. No data collection is authorized by this design document alone.
2. Record the source database identity, capture time, reviewer, report version and read-only access method. Do not invoke initialization, repair, migration, write, import, reset or cache-mutating application operations.
3. Read PMO_Snapshots and Audit_Logs as source records only. Preserve raw field values and source row references; do not sort/rewrite the source or save reconciliation output back to either source table.
4. Parse capture audit Updated_Value JSON in memory. Match on embedded Snapshot_ID, then independently verify CAPTURE_SNAPSHOT, PMO_Snapshots and Record_ID equals the snapshot's stored Project_ID. Detect missing, malformed and multiple matches.
5. Build evidence-detail records only from contemporaneous records with traceable source IDs/row references. Record gaps explicitly; do not infer absent events or complete logs from missing results.
6. Generate the reconciliation report outside the live application database, retain source-read provenance and a report hash, and have a second reviewer inspect every proposed SCOPE_PROVEN or EXCEPTION_REQUIRES_REVIEW disposition.
7. Confirm no source row count, cell value, formula, header, ID or audit record changed as a result of the review.

### 16.5 Current audit boundary

This pass inspected repository source code and schema only. It did not read live PMO_Snapshots or Audit_Logs rows, determine whether historical capture audit events actually survive, or classify any real Snapshot_ID. Until the separately authorized read-only evidence phase is completed, all existing snapshots remain unverified for contributor scope, metric scope and source coverage, even where their capture payload may later be corroborated.
## 17. Field dictionary source-review tranche — audit and Project metadata

Reviewed 11 previously unclassified fields using current writers and storage helpers; marked them VERIFIED_SOURCE_REVIEW in FIELD_DICTIONARY_BASELINE.csv. No new relationship or finding was created because the review confirmed metadata semantics rather than a separate integrity defect.

| Table / field | Confirmed type and contract |
|---|---|
| Audit_Logs.Audit_ID | Generated AUD-##### identifier under insertRecordWithGeneratedId_ and script lock; uniqueness is generation-time, not a declared database constraint. |
| Audit_Logs.Timestamp | yyyy-MM-dd HH:mm:ss generated in spreadsheet timezone by getNowTimestamp_. |
| Audit_Logs.Action | Caller-supplied action string; no closed enum is established. |
| Audit_Logs.Record_ID | Contextual string identifier interpreted with Module_Name; not a universal FK and can be blank when caller supplies no record ID. |
| Audit_Logs.Previous_Value / Updated_Value | Optional JSON.stringify text; blank for null/undefined; not relational references. |
| Audit_Logs.Reason_For_Change | Optional free-text reason; no closed vocabulary. |
| Projects.WBS_Hierarchy_Depth | Integer-like numeric input, default 2, clamped to 1–3 during project creation. |
| Projects.Is_Archived | TRUE/FALSE flag string; archive/restore also synchronizes Project_Status. |
| Projects.Created_At | yyyy-MM-dd date string using Apps Script script timezone. |
| Projects.Updated_At | yyyy-MM-dd HH:mm:ss timestamp using spreadsheet timezone helper. |

These classifications describe current source writers and do not establish historical stored-value conformity, uniqueness across existing rows, or a canonical database-level constraint. The remaining unclassified field count is now **79 of 771**. No live table values were inspected.

### 17.2 Main WBS Module metadata fields

Four additional Main_WBS fields were source-reviewed through apiSaveMainWbs and the WBS archive workflow: Created_Date and Updated_Date are generated with getNowTimestamp_ (timestamp precision despite their names); Module_Description is optional trimmed text distinct from Description; Is_Archived is initialized FALSE and toggled TRUE/FALSE by the archive/restore workflow. These classifications are recorded in FIELD_DICTIONARY_BASELINE.csv. Record_Revision and Updated_At remain unclassified because the reviewed writer does not establish their current write contract. The remaining unclassified count is **75 of 771**; no live WBS rows were inspected.

### 17.3 Activity progress-input and schedule-variance fields

Five Activity fields were source-reviewed through apiSaveActivity, Database.gs.calculateScheduleVarianceDays_ and the execution progress resolver: Unit_Of_Measure is optional trimmed text; Reported_Planned_Progress and Reported_Actual_Progress are optional validated 0–100 percentages stored separately from derived progress; Progress_Input_Initialized is a boolean control flag selecting the reported values as the progress engine's input; Schedule_Variance_Days is a signed whole-calendar-day difference between the selected finish date and baseline finish date. The current variance helper returns numeric zero when either date is absent or invalid, so the field alone cannot distinguish genuine zero variance from unavailable/invalid date input. This limitation is explicitly recorded in the dictionary and must be addressed in future validation/availability semantics; no separate finding was added without completing consumer-impact review. Record_Revision and Updated_At remain unclassified because this writer does not establish their contract. The remaining unclassified count is **70 of 771**.

## 18. PMS-SCH-022 source-array member reconciliation revalidation — 2026-12-13

Re-fetched the current EVM.gs source and traced the calculation writer and latest-snapshot reader.

**Writer behavior**
- `apiCalculateEvmPeriod` builds a cumulative period map through the selected approved baseline period.
- It filters EV evidence and Actual Cost rows to the authenticated Project, approved baseline ID/revision and cumulative period set. It rejects non-approved non-rejected rows, validates source dates/currency/method, and rechecks each period's approved completeness-control counts and totals.
- Before snapshot creation, `evmAssertUniqueLedgerIdentities_` rejects blank/duplicate EV_Evidence_ID and Actual_Cost_ID values in the selected Project/baseline-scoped source arrays. It does not establish global table-wide uniqueness across other Projects/baselines.
- The writer stores `allEvidence.map(EV_Evidence_ID)` and `allActualCosts.map(Actual_Cost_ID)` as JSON arrays. These are the exact cumulative source IDs used in the calculated snapshot; the rows are not re-read or member-bound by the snapshot reader.

**Reader behavior**
- `buildLatestApprovedEvmPeriodForProject_` parses the baseline periods and `Earned_Value_Evidence_IDs_JSON` only. It checks that the parsed EV value is an array, but does not check member type/nonblank values, duplicates, or resolve each ID to exactly one source row in the Project/baseline/revision/cumulative period.
- It does not parse `Actual_Cost_Record_IDs_JSON` at all and returns no actual-cost ID array in the read model.
- It sets `earnedValueSourceComplete: true` after only the array-shape check. That flag is not supported by member-level provenance validation. The returned `actualCostSource` description refers to approved ledger/period completeness but is not a validation of the snapshot's stored Actual Cost ID array.
- `evmAssertUniqueLedgerIdentities_` is scoped to the rows passed by its caller. In the calculation path those rows are filtered to the selected Project/baseline revision; in `apiGetEvmProjectData` they are filtered to the Project. This does not prove global uniqueness across the entire source table.
- The general spreadsheet import path still has no row-level JSON/provenance preflight; the existing PMS-MIG-002 / XWP-008 / XWP-010 design controls remain relevant.

This revalidates and sharpens **existing PMS-SCH-022 / DEP-052 / XWP-010 / XWP-011 / TST-REF-012**; no duplicate finding or dependency is added. The required contract remains member-by-member resolution of both immutable arrays to exactly one source record with matching Project_ID, Cost_Baseline_ID, Baseline_Revision and cumulative approved Control_Period membership, plus table-wide ID uniqueness. Missing, duplicate, malformed, foreign, wrong-revision or wrong-period members must be exceptions, never silently dropped. Do not regenerate or rewrite historical snapshots from current ledgers.

No live EVM rows, database, TEST or production data were accessed. This was source-only review; no code or schema was changed.

## EVM baseline and Quality Acceptance reference continuation — 2026-12-13

### EVM_Cost_Baselines.Source_Change_Request_ID

- evmAssertApprovedCostChangeRequest_ uses evmFindOwnedRecord_ to require exactly one global Change_Request_ID match and same-Project ownership.
- The Change Request must be Approved (Status or Request_Status), its Impact_Assessment_JSON must parse as an object, and cost.affected must be exactly true with a nonblank cost.summary.
- A revised EVM baseline requires Source_Change_Request_ID; an initial baseline may omit it. If supplied on an initial baseline, the same approval/cost-impact validation is applied.
- The helper rejects an already-approved EVM cost baseline using the same Change Request in the same Project. Creation and approval both call the helper for a revision; the approval path excludes the current draft baseline from the prior-approved check.
- Code.gs deletion guard blocks deleting a Change Request referenced by EVM_Cost_Baselines.Source_Change_Request_ID. No ordinary edit/delete path for approved EVM baseline history was identified. Import preflight remains incomplete.

### EVM_Cost_Baselines.Supersedes_Cost_Baseline_ID

- evmGetLatestApprovedBaseline_ filters by Project and Approved status, sorts by Baseline_Revision and rejects missing/duplicate/out-of-sequence approved revision numbers. It verifies the Definition_Hash only for the latest approved baseline.
- apiCreateEvmCostBaseline derives the new Draft baseline's predecessor from the latest approved baseline. apiApproveEvmCostBaseline checks a revised baseline points to that exact latest predecessor and increments Baseline_Revision by one.
- When there is no previous approved baseline, approval checks only that Baseline_Revision is 1; it does not explicitly reject a nonblank Supersedes_Cost_Baseline_ID. The normal create writer sets it blank, but an imported/legacy Draft could reach this approval path.
- The latest reader does not verify every historical approved baseline's Supersedes_Cost_Baseline_ID or Definition_Hash. The current baseline hash includes both Source_Change_Request_ID and Supersedes_Cost_Baseline_ID, but a hash proves field integrity, not that the referenced relationship is valid.

### EVM_Earned_Value_Evidence.Source_Acceptance_ID

- evmValidateQualityAcceptance_ uses evmFindOwnedRecord_ for exactly one global Acceptance_ID and same-Project ownership, requires Status=Accepted, validates the Acceptance's own execution-node ancestry and compares any supplied Activity/WBS/Task ancestry.
- apiCreateEvmEarnedValueEvidence applies this validation before storing Source_Acceptance_ID. It checks for an existing non-Rejected evidence row with the same Project, Cost_Baseline_ID, Baseline_Revision and Source_Acceptance_ID, and rejects a duplicate.
- apiReviewEvmEarnedValueEvidence revalidates the current approved baseline, period state, execution ancestry and Acceptance status/identity. It does not repeat the duplicate Source_Acceptance_ID check, so duplicate imported/nonconforming Submitted rows could each proceed through review unless import preflight rejects them.
- Quality Acceptance records cannot be permanently deleted under the governed registry delete guard. EVM evidence has no ordinary delete endpoint in the reviewed EVM API.

### Readers, UI, exports and import

- apiGetEvmProjectData is permission-gated and Project-scoped; it returns raw EVM ledger rows and checks ID uniqueness within the Project slice. It does not resolve every Source_Change_Request_ID or Source_Acceptance_ID on read.
- Project Controls obtains only the latest approved cumulative EVM period through buildLatestApprovedEvmPeriodForProject_; this reader validates the latest baseline hash, snapshot period/currency/amounts and the EV evidence ID array shape. Member-level immutable snapshot provenance remains under PMS-SCH-022 / TST-REF-012.
- index.html and Presentation.html expose the EVM summary and EVM Records CSV export, but no direct EVM baseline/evidence create/review form or apiGetEvmProjectData consumer was found in either client. The EVM CSV export includes the raw five EVM tables, preserving Source_Change_Request_ID, Supersedes_Cost_Baseline_ID and Source_Acceptance_ID.
- Change Request deletion is blocked while an EVM baseline references it; Quality Acceptance deletion is blocked. No EVM baseline/evidence delete endpoint was found. Import row-level FK, uniqueness and chain preflight remains under PMS-MIG-002 / TST-REF-003.

Disposition: expand PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002 and TST-REF-003. No duplicate finding or dependency is added; retain PMS-SCH-022 for immutable EVM period-snapshot source-array member provenance. All tests remain NOT_STARTED; no endpoint, data, TEST or production resource was accessed.

## EVM Actual Cost source and period-control evidence continuation — 2026-12-13

### EVM_Actual_Costs.Source_Financial_ID

- apiCreateEvmActualCost permits an optional Source_Financial_ID. When supplied, it uses evmFindOwnedRecord_ to require exactly one global Financial_ID match and same-Project ownership, then requires Cost_Category equality.
- Creation rejects an existing non-Rejected Actual Cost link to the same Financial_ID for the current Project/baseline/revision. apiReviewEvmActualCost re-resolves the Financial item and rechecks category equality.
- evmAssertFinancialSourceLinks_ rechecks all non-Rejected Actual Cost rows for the Project/baseline/revision: matching Project/baseline scope, unique Financial_ID use, exact-one source record and category parity. It is called during period-control approval and EVM calculation. Thus duplicate source links may reach individual review, but cannot pass the later period-completeness/calculation checks.
- Code.gs apiSaveFinancialItem blocks Cost_Category changes while any non-Rejected EVM Actual Cost references the item; apiDeleteFinancialItem and ChangeSet delete preflight block deletion while referenced. Preserve these safeguards.

### EVM_Period_Controls.Evidence_Document_IDs_JSON

- apiSubmitEvmPeriodControl validates the optional evidence list through evmApprovedDocuments_; supplied IDs must be unique same-Project Approved Document_Record_IDs. If evidence is empty while declared EV or AC total is positive, submission is rejected.
- apiApproveEvmPeriodControl validates the current approved baseline, period, dates, currency, EV/AC ledger completeness, source-financial integrity and totals, but does not parse/revalidate the stored Evidence_Document_IDs_JSON. apiCalculateEvmPeriod does not consume this field. The document deletion guard scans it and fails closed on malformed JSON or a matching reference.
- This is primarily a legacy/imported-row integrity gap because Approved document revisions are immutable and referenced documents cannot be deleted through the governed path. Import preflight must validate JSON shape, member types, bounds and exact-one same-Project Approved targets before any write.

### EVM period baseline links, readers, UI and export

- EVM_Period_Controls.Cost_Baseline_ID is derived from the latest approved baseline at submission; approval rechecks the same baseline ID and revision, period dates and currency. Calculation requires a matching approved control for every cumulative period.
- EVM_Period_Snapshots.Cost_Baseline_ID and Baseline_Revision are derived from the latest approved baseline; the latest reader selects only matching snapshots and validates period, currency and cumulative amounts. Snapshot source-array member validation remains PMS-SCH-022 / TST-REF-012.
- apiGetEvmProjectData returns Project-scoped raw ledgers and checks per-Project ID uniqueness, but does not resolve every Source_Financial_ID or period-control evidence JSON member on read. Both clients expose EVM summary and raw five-table EVM CSV export; no direct EVM transaction create/review form was found. CSV preserves source and evidence fields.

Disposition: extend PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002 / TST-REF-003. No new finding or dependency is added. Keep PMS-SCH-022 responsible for immutable EVM snapshot source arrays. All tests remain NOT_STARTED; no live data, endpoint, import, TEST or production resource was accessed.

## 20. Audit identity, PMO capture correlation and idempotent replay authorization — 2026-12-13

### PMO snapshot and Audit_Logs references

- PMO_Snapshots is a 13-field MANIFEST_AUXILIARY table, outside the 44-key DB_CONFIG.TABS map but included in initializer, import coverage/plan and template generation. PHASE19_HEADERS_ duplicates the manifest headers; ensurePhase19Sheet_ does not verify an existing populated sheet's exact header sequence (PMS-SCH-002 / DEP-076 / XWP-027).
- PMO_Snapshots.Project_ID is a real Project ID or literal PORTFOLIO. Capture of global scope requires trusted Administrator, but archive reads expose blank/PORTFOLIO rows to privileged management readers without global-viewer authorization (PMS-SEC-010). The snapshot stores no immutable contributor Project set or source completeness manifest; scope/source issues remain PMS-REP-006/007/008/009. Archive read errors are returned as successful empty results (PMS-REP-005).
- Audit_Logs has no Project_ID column. User_Email is event-time actor text, not a guaranteed Users.Email FK; Record_ID is interpreted with Module_Name/Action and is not a universal FK. PMO capture uses Record_ID=Project_ID or PORTFOLIO; Updated_Value contains the full snapshot including Snapshot_ID. A historical capture correlation requires parsing Updated_Value and matching embedded Snapshot_ID, Action=CAPTURE_SNAPSHOT, Module_Name=PMO_Snapshots and Record_ID. This is corroborative audit evidence, not proof of metric scope.
- No live PMO_Snapshots or Audit_Logs rows were read. All historical scope classifications remain unverified pending explicit read-only authorization.

### API_Request_Ledger actor and Project scope

- Actor_ID is lowercased User_ID when available, otherwise lowercased email; it is a polymorphic idempotency actor key, not a stable Users.User_ID FK. Project_ID is derived from endpoint arguments and may be blank for global mutations. Scope_Key is a digest of actor, endpoint, Project_ID and idempotency key.
- Completed replay lookup finds a row by computed Scope_Key and compares Payload_Fingerprint, but does not recompute Scope_Key from stored Actor_ID/Endpoint/Project_ID/Idempotency_Key. This extends existing PMS-SCH-028 / DEP-058 / XWP-013 / TST-REF-007 / TST-AUD-001.
- New security finding PMS-SEC-013: after authentication and matching Scope_Key/Payload_Fingerprint, dispatchIdempotentMutationV2_ returns stored Response_JSON before invoking apiDispatch or checking current endpoint permissions/Project assignment. A still-authenticated actor whose access was revoked can retrieve a previously cached response during the ledger retention period. Add a side-effect-free current authorization check before returning cached content; never rerun the mutation. DEP-098 / XWP-049 / TST-SEC-008 cover the fix and verification.
- Import replaces Audit_Logs from the source plan but excludes API_Request_Ledger, snapshots the target ledger and invalidates completed replay responses. A pre-import backup supports rollback but does not merge target and source Audit_Logs history; migration design must explicitly preserve/classify both histories under DEC-005/012.

No live PMO_Snapshots, Audit_Logs, API_Request_Ledger, Users or Project_Assignments rows were read; no idempotency replay was attempted; no account, permission, trigger or Script Property was changed or accessed. This is static source/manifest review only.


## 19. EVM immutable source-array writer/validator/consumer reconciliation — 2026-12-14

Re-fetched current `EVM.gs`, `Code.gs`, `RELATIONSHIP_REGISTER.csv` and `FIELD_DICTIONARY_BASELINE.csv` and traced both snapshot source arrays end-to-end.

### 19.1 Writer and source scope

- `apiCalculateEvmPeriod()` constructs the EV array from `allEvidence.map(EV_Evidence_ID)` and Actual Cost array from `allActualCosts.map(Actual_Cost_ID)`. Both source sets are filtered to the authenticated Project, current approved baseline ID/revision and cumulative periods through the selected control period; non-Rejected rows must be Approved and satisfy period dates/currency/method and completeness controls.
- `evmAssertUniqueLedgerIdentities_()` rejects blank/duplicate IDs only within the rows supplied. The calculation path supplies the selected Project/baseline slice, not the entire source table. This is not a table-wide uniqueness proof.
- `evmAssertFinancialSourceLinks_()` validates Actual Cost source Financial_ID ownership/category and active-link uniqueness within the selected baseline slice. EV evidence acceptance references are validated at evidence create/review; neither helper is invoked by the snapshot reader to resolve array members.

### 19.2 Latest-snapshot reader and completeness claims

- `buildLatestApprovedEvmPeriodForProject_()` parses baseline periods and `Earned_Value_Evidence_IDs_JSON`, then checks only that the EV value is an array. It does not validate member type, nonblank values, duplicates or resolve each ID to exactly one same-Project/baseline/revision/cumulative-period EV source row.
- The reader does not parse `Actual_Cost_Record_IDs_JSON` at all. It does not resolve the Actual Cost members or compare them with approved ledger source rows.
- The returned model sets `earnedValueSourceComplete: true` after array-shape validation only and returns an `actualCostSource` description without validating the stored Actual Cost array. These completeness descriptions are therefore stronger than the evidence supports.
- The reader validates snapshot period, baseline revision, currency, cumulative PV, EV bound and calculated metrics, but those aggregate checks do not prove immutable source-array provenance.

### 19.3 Consumer and import/export trace

- Project Controls calls `apiGetProjectControlsInputs()`, which invokes `buildLatestApprovedEvmPeriodForProject_()` only when schedule and Financial Monitoring View are both allowed. It catches any reader error and sets `evmPeriod=null`; the UI therefore cannot distinguish absent snapshot from invalid provenance (existing PMS-SCH-024/reporting error-state concern).
- `apiGetEvmProjectData()` is Project-view gated and returns raw EVM snapshot rows after ID uniqueness checks within the Project slice; it does not parse or validate either source array.
- `apiExportScopedDatasetCsv('evm')` checks the Financials/Financial_Monitoring Export grant and exports the raw five EVM tables, including both JSON arrays; it does not validate their members. This is a valid export gate but not provenance validation.
- Generic database import still lacks row-level JSON/typed-FK/provenance preflight (PMS-MIG-002 / XWP-008 / XWP-010). It must not be treated as a safe path for snapshot arrays until member-level reconciliation is implemented.

### 19.4 Register reconciliation and disposition

- Updated the two `EVM_Period_Snapshots` rows in `RELATIONSHIP_REGISTER.csv` and the corresponding two field-dictionary evidence notes to name the actual writer, scoped validator, latest reader, Project Controls consumer, raw EVM reader/export and missing import preflight. Field classification remains `JSON_PROVENANCE_ARRAY`; relationship type remains `JSON_REFERENCE_LIST`; no schema or semantics were changed.
- This sharpens existing **PMS-SCH-022 / DEP-052 / XWP-010 / XWP-011 / TST-REF-012**. No duplicate finding or dependency was added. Required behavior remains member-by-member exact-one resolution of both immutable arrays against globally unique source IDs, matching Project, baseline ID/revision and cumulative approved Control_Period membership. Missing, malformed, duplicate, foreign, wrong-revision, wrong-period or non-approved members must be exceptions, never silently dropped or regenerated.
- Static source/documentation review only. No EVM endpoint or source row was accessed; no snapshot was generated or modified; no import/export, TEST or Production resource was used. No source, schema or grant was changed.


### 19.5 EVM export permission identity clarification — 2026-12-15

Rechecked the current `Security.gs:assertPermission_()` alias normalization and the five-table EVM export configuration. The `Financials` request key is normalized to the canonical `Financial_Monitoring` resource before effective permission evaluation. The EVM CSV bundle emits only the five EVM tables (Cost Baselines, Earned Value Evidence, Actual Costs, Period Controls and Period Snapshots); both immutable source-ID arrays point to the Earned Value Evidence and Actual Cost ledgers, which are also EVM/Financial Monitoring source tables. The raw EVM CSV does not emit the underlying Module, Activity, Task, Sub-Task, Dependency or Project Calendar rows. Therefore the target gate for this specific five-table EVM CSV is `Financial_Monitoring.export`; no additional Project_Schedule or hierarchy Export grant is justified solely by the IDs stored in those arrays. This closes the EVM export resource mapping, but does **not** close PMS-SCH-022: array member provenance validation remains independently open. No code or data was changed.
