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

- The Phase 19 PMO snapshot schema is declared separately in `Code.gs` as `PHASE19_HEADERS_` and the tab is created lazily by `ensurePhase19Sheet_`. It is not present as a table in the current 47-table `DatabaseSchemaManifest.gs` inventory. Import coverage and template/reset routines include it through separate hard-coded auxiliary-tab lists. This must be reconciled with the canonical schema authority gate; do not infer that the current runtime manifest fully covers this auxiliary ledger.
- `apiCapturePmoSnapshot` captures a project snapshot when a Project is selected. With no Project selected, it writes the sentinel `Project_ID=PORTFOLIO` and computes metrics from the authenticated actor's visible Project set, which can differ by actor.
- The saved record does not retain the contributing Project_ID set or the actor's scope fingerprint. `apiGetSnapshotsAndTemplatesData` filters normal Project snapshots against the reader's visible Project IDs, but unconditionally returns every `PORTFOLIO` and blank-Project snapshot to any user who passes the privileged management-role check.
- **New finding PMS-SEC-010:** a privileged manager scoped to Project A can therefore read a portfolio snapshot created by a different manager whose visible scope included Project B or other Projects. The snapshot's aggregate budget/commitment/actual/alert values may disclose data outside the reader's Project assignment. The `PORTFOLIO` label does not establish that the snapshot was generated by a global viewer.
- Required design: either restrict capture and read of true portfolio snapshots to a trusted global viewer, or persist the exact immutable contributor Project_ID set and enforce reader intersection/authorization without rewriting historical aggregates. Legacy PORTFOLIO/blank rows without contributor scope must be restricted to trusted global Administrators pending controlled classification. Keep Project-level snapshots filtered by visible Project IDs.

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
| PMS-SCH-002 | PMO auxiliary snapshot tab is outside the 47-table manifest and requires schema authority reconciliation |

No EVM or PMO application code was changed. No spreadsheet rows, baseline, source ledger, snapshot, TEST database or production database was read or mutated. The audit verifies source behavior only; actual stored-row uniqueness, orphan counts and historical snapshot integrity remain unmeasured.

## 9. Design and acceptance implications

1. Treat baseline definition JSON, source document lists and EVM snapshot source arrays as typed, versioned payloads with explicit schemas and immutable historical semantics.
2. Use a composite EVM scope of Project + Cost_Baseline_ID + Baseline_Revision + Control_Period; validate every source ID against that scope at import and snapshot read.
3. Keep EV and AC source ledgers independently reviewed and period completeness independently approved; preserve rejection reasons and actor/time attribution.
4. Distinguish EVM unavailable because no data exists from unavailable because data failed integrity validation.
5. Bind PMO portfolio snapshot visibility to the exact contributing Project scope; never expose one actor's scoped aggregate to another actor by treating the sentinel as global.
6. Make PMO snapshot tab/header authority explicit in the canonical schema and import parity gate.
7. Preserve no-cost operation, TEST-before-production, no silent repair and historical snapshot immutability.
