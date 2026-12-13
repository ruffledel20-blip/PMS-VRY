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
