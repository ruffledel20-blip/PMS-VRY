# 148 — WP-01 Procurement Cost Reconciliation and Financial Consumer Review

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Review type:** Read-only server writer, reader, UI and prior-field-contract reconciliation  
**Status:** Static source review; no schema approval, implementation, migration or runtime execution  
**Related documents:** 18, 24, 84, 89, 132, 139, 145, 147  
**Safety:** No live spreadsheet rows, Apps Script project, Script Properties, trigger, deployment, TEST or Production resource was accessed or changed.

## 1. Purpose and source coverage

This pass drills into the Procurement and Financial Monitoring save/read paths after the broader field contract was drafted in Document 84. It focuses on whether the stored procurement line total is internally consistent with its quantity and unit cost, and whether financial consumers use the same value.

Sources inspected on `audit/repository-review`:
- `DatabaseSchemaManifest.gs` — Procurement_Logistics and Financial_Monitoring field declarations.
- `Code.gs` — `apiSaveProcurementItem`, `apiGetProcurementFinancialData`, `apiSaveFinancialItem`, procurement/financial roll-up ID checks, portfolio aggregation, CSV export and module-reference checks.
- `index.html` — Procurement and Financial Monitoring edit/create payloads.
- `Presentation.html` — matching Procurement and Financial Monitoring payloads.

Source blob SHAs:
- `DatabaseSchemaManifest.gs`: `39c38170a057ff4df22b498095b140a82f4f58dd`
- `Code.gs`: `0531ce3706fa77fa894a5bec81caea1532874b84`
- `index.html`: `99db8255043f6a05628e4c6732a2efb227a7a30f`
- `Presentation.html`: `532129a64ec145e9335c2243fecc9a6356a529ba`

## 2. Procurement save and reporting behavior

The manifest defines Quantity, Unit_Cost and Total_Cost as separate stored columns. The current save endpoint:
- Accepts Quantity and Unit_Cost as optional non-negative numeric values.
- Accepts Total_Cost as an independently supplied non-negative numeric value.
- Calculates Total_Cost as Quantity × Unit_Cost, rounded to two decimals, only when Total_Cost is blank and both inputs are present.
- Does not compare a nonblank explicit Total_Cost against Quantity × Unit_Cost.
- Stores the explicit total unchanged when supplied.
- Does not define a currency or unit-of-measure field in the Procurement row.

Both `index.html` and `Presentation.html` expose Total_Cost as an editable form value and submit it alongside Quantity and Unit_Cost.

The project Procurement/Financial reader calculates each line value by preferring a nonblank stored Total_Cost. It only derives Quantity × Unit_Cost when Total_Cost is blank. The Procurement summary then sums those chosen line values, and portfolio/PMO consumers use Procurement records for open-shipment/alert summaries.

Consequently, a record with Quantity = 10, Unit_Cost = 100 and Total_Cost = 1 can be saved and reported as a procurement value of 1, despite the quantity/unit calculation yielding 1,000. The inverse is also possible. This is not merely a missing display hint: the saved discrepancy propagates into summary totals and exported records.

## 3. Finding

### PMS-PROC-001 — Explicit Procurement Total_Cost is not reconciled to Quantity × Unit_Cost

**Priority:** P2  
**Status:** New source-confirmed financial-data integrity defect.

The save endpoint validates the three values independently as non-negative numbers but does not validate their arithmetic relationship. The read/summary path trusts explicit Total_Cost over the derived line value. The UI also permits manual entry of Total_Cost.

**Impact:**
- Procurement totals can materially understate or overstate the line value implied by quantity and unit cost.
- Project summaries, portfolio/PMO alerts and CSV consumers may use the inconsistent stored total.
- Reviewers cannot distinguish a legitimate negotiated/adjusted line total from a data-entry error because no override reason or reconciliation state is stored.
- Currency and unit semantics remain unresolved, so a numeric equality check alone must not be implemented until the unit and currency contract is fixed.

**Recommended target rule:**
1. Make Quantity and Unit_Cost the authoritative inputs for ordinary line-item calculations.
2. Derive Total_Cost server-side using the approved quantity precision, unit-of-measure and currency rounding rules.
3. If business practice requires an independently agreed total (discounts, taxes, freight, lump-sum pricing or adjustments), model those components explicitly or allow an override only through a separately authorized, reasoned field/operation with a reconciliation status and audit evidence.
4. Never silently trust a client-supplied Total_Cost that conflicts with the authoritative calculation.
5. Use the same canonical calculation helper for API reads, dashboards, PMO summaries and exports.
6. Add tests for missing quantity/unit cost, zero values, fractional quantity, decimal precision, rounding boundaries, explicit mismatch, authorized adjustment, currency mismatch and historical legacy rows.

This finding formalizes the open arithmetic-consistency gap already identified in Document 84; it does not duplicate the broader unresolved unit/currency/precision policy.

## 4. Financial Monitoring parity

The Financial Monitoring writer constructs an explicit record object rather than copying the entire payload. It validates Budget_Amount, Committed_Amount and Actual_Spend as optional non-negative numbers and checks the optional Module reference. It also protects Cost_Category when a non-rejected EVM Actual Cost transaction references the source Financial_ID.

The EVM source relationship remains as described in Documents 18 and 132:
- EVM Actual Cost references Financial Monitoring through Source_Financial_ID.
- The source must resolve within the same Project.
- Cost_Category must match on submission and is rechecked at approval.
- Duplicate active source links are rejected under the applicable baseline revision.
- Financial Monitoring category changes are blocked while non-rejected EVM transactions reference the source.

The current Financial Monitoring table has no currency field. Project-level aggregation sums values for the same Project, but the source contract must explicitly bind each line to the Project's authoritative currency and validate that basis. EVM separately binds actual cost to the approved EVM baseline currency. No automatic conversion should be inferred.

No new Financial Monitoring finding is raised here; currency, status catalogue, precision and blank-value semantics remain in Document 84 and the existing numeric-semantic findings.

## 5. Other source-parity observations

1. Both HTML templates submit matching Procurement and Financial Monitoring field sets; no template divergence was found in the reviewed save functions.
2. The Procurement writer trims Expected_Delivery_Date but does not invoke the shared strict real-date validator. The strict date-only contract remains open in the existing data-dictionary/date-validation work; no duplicate finding is created.
3. Delivery_Status and Financial_Status are accepted as text/default values without a server-side state machine or catalogue. This is already documented in Document 84 and the existing controlled-enum remediation.
4. Procurement and Financial Monitoring Module references are validated through the shared cost-domain Project reference validator.
5. Financial Monitoring deletion invokes Change Set delete-safety validation; the reviewed Procurement delete path has no equivalent cross-module reference check. The inspected source census found no other direct Procurement_ID foreign-key consumer beyond reporting/roll-up, so this pass does not classify that difference as a defect. Revisit if future modules add Procurement_ID references.
6. Both writers use ScriptLock, active Project checks, ownership validation on update and the audited persistence helper. Preserve these controls.
7. Procurement and Financial Monitoring still use legacy permission names in their write/delete paths; this remains within WBS-R-010 / PMS-SEC-008 and is not duplicated here.
8. The API and export consumers use Procurement and Financial IDs for uniqueness checks; preserve fail-closed behavior on blank or duplicate IDs.

## 6. Migration and canonical contract requirements

- Preserve existing Procurement_ID and Financial_ID values.
- Map Main_WBS_ID to canonical Module_ID by table and Project ownership; do not perform a global column rename.
- Preserve exact legacy Total_Cost values in the historical migration source. Diagnose rows where explicit Total_Cost conflicts with Quantity × Unit_Cost; do not silently overwrite historical amounts.
- Add a reconciliation state/exception reason for historical mismatches and require an approved policy before remediation.
- Preserve Financial_ID → Source_Financial_ID EVM provenance, cost category equality and source deletion/category-change guards.
- Add explicit currency and unit-of-measure semantics before any arithmetic conversion or cross-record comparison.
- Keep procurement line-value calculations consistent across Project view, portfolio summary, PMO alerts and CSV export.

## 7. WP-01 readiness and safety

WP-01 remains OPEN. This pass adds one focused Procurement arithmetic-integrity finding and confirms Financial Monitoring source parity. It does not complete the remaining dependent-table dictionary, all nested JSON contracts, complete source-tree call-site census, canonical JSON schema/generator, TEST isolation verification, offline migration tests, authorized TEST migration/rollback rehearsal or formal WP-01 exit review.

**Safety confirmation:** Static repository inspection only. No application source, runtime manifest, spreadsheet data, Script Properties, Apps Script project, trigger, deployment, TEST or Production resource was modified or executed.
