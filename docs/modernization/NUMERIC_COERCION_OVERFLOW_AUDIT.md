# Numeric Coercion and Overflow Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Static source tracing of Procurement, Financial Monitoring, Executive Dashboard, PMO alerts/snapshots, EVM links and CSV exports.  
**Status:** Partial source audit; numeric contract and extreme-value TEST verification remain open.

## 1. Evidence boundary

Reviewed current source files `Code.gs`, `EVM.gs`, `DatabaseSchemaManifest.gs`, `index.html` and `Presentation.html`. No endpoint was executed, no spreadsheet rows or Script Properties were read, no test fixture was run, and no application code, schema, database or production resource was changed.

Source checkpoints:
- `Code.gs` blob: `0531ce3706fa77fa894a5bec81caea1532874b84`
- `EVM.gs` blob: `ec161fd25af732afbcd511bc71765d3e142ca431`
- `DatabaseSchemaManifest.gs` blob: `39c38170a057ff4df22b498095b140a82f4f58dd`
- `index.html` blob: `99db8255043f6a05628e4c6732a2efb227a7a30f`
- `Presentation.html` blob: `532129a64ec145e9335c2243fecc9a6356a529ba`

## 2. Procurement writer, reader and consumers

### Writer
`apiSaveProcurementItem` in `Code.gs` validates Quantity, Unit_Cost and explicit Total_Cost through `nullableNonNegativeNumber_`, which accepts finite non-negative JavaScript numbers. If Total_Cost is blank and both Quantity and Unit_Cost are supplied, the writer calculates `Number((qty * unitCost).toFixed(2))` without first checking that the product is finite. An explicit Total_Cost is accepted independently; it is not reconciled against Quantity × Unit_Cost.

### Project reader and aggregation
`apiGetProcurementFinancialData` prefers a nonblank explicit Total_Cost; only when it is blank does it derive Quantity × Unit_Cost and check that line product with `Number.isFinite`. It then sums individually non-null line values without checking whether the aggregate remains finite, before rounding the total for the response. This differs from the reader's per-line fallback guard and from the shared Financial Monitoring sum helper.

### Other consumers
- Executive Dashboard counts Procurement rows but does not calculate a procurement monetary total.
- PMO threshold alerts use Procurement delivery status and open-shipment metadata; they do not aggregate Procurement amounts.
- PMO snapshot metrics do not persist a Procurement monetary total.
- `apiExportScopedDatasetCsv('procurement', projectId)` exports raw Procurement_Logistics rows; `convertRecordsToCsv_` stringifies the source values and does not derive or round line totals.
- `index.html` and `Presentation.html` display Total_Cost through `formatCurrencyNum`, which rejects non-finite values and formats finite values to two decimal places. This is display formatting, not a persisted precision rule.

These source gaps remain within the existing **PMS-PROC-001** scope (line arithmetic, overflow and consumer parity). Do not create a duplicate finding. The actual spreadsheet write outcome for an overflow product and the aggregate overflow presentation require isolated TEST verification after a numeric contract is approved.

## 3. Financial Monitoring writer, aggregation and consumers

### Writer and field contract
`apiSaveFinancialItem` validates Budget_Amount, Committed_Amount and Actual_Spend as optional finite non-negative values. The manifest defines no row-level Currency_Code field for Financial_Monitoring. The Project record carries Currency; the reviewed writer does not persist a separate currency on each financial line.

### Fail-closed aggregation
`sumNullableNonNegativeField_` returns unavailable for an empty array, invalid/missing/negative input, or a running sum that becomes non-finite. This behavior is used by the Procurement/Financial project view, Executive Dashboard per-Project and portfolio totals, and other portfolio reporting paths. Preserve this fail-closed behavior.

### Calculated ratios and display
- `apiGetProcurementFinancialData` derives line and aggregate budget-burn percentages without an explicit finite-result guard.
- `apiGetExecutiveDashboardData` derives per-Project burn percentage without an explicit finite-result guard. Its financial aggregate helper does guard the underlying totals.
- `apiGetAlertThresholdsData` explicitly checks that calculated variance and raw burn percentage are finite before creating an alert; non-finite rows are counted as unavailable.
- UI tables format amounts to two decimal places. The project-level Financial Monitoring row displays a burn percentage if non-null; the Presentation view additionally checks that the percentage is finite.
- `apiExportScopedDatasetCsv('financials', projectId)` exports raw financial source rows without recalculating or applying display rounding.

The missing finite-result guard in selected ratio paths is a confirmed source-level observation. Whether it is a separate finding or is addressed by the canonical numeric bounds/precision contract remains open pending extreme-value analysis and TEST fixtures. Do not impose arbitrary monetary caps or a committed/actual <= budget rule.

## 4. Executive Dashboard and PMO snapshot/alert path

- Executive Dashboard project rows aggregate Budget_Amount, Committed_Amount and Actual_Spend using the fail-closed sum helper, then round returned totals to two decimal places. Portfolio totals are only combined when all visible Projects have one consistent, nonblank Project.Currency; unlike or missing currencies suppress portfolio totals.
- PMO threshold alerts independently evaluate each financial row and explicitly suppress non-finite variance/burn results as unavailable.
- `computePhase19CurrentMetrics_` takes Budget, Committed, Actual and Variance from the Executive Dashboard's already scoped project row or portfolio summary, then returns null for non-finite values.
- `apiCapturePmoSnapshot` persists those four financial metrics. It does not store a Procurement monetary total or EVM CPI/SPI/forecast.
- Unified PMO digest consumes Executive Dashboard totals and alert counts/coverage; it formats the already-derived financial totals to two decimal places.

Thus PMO snapshot total fields inherit the Executive Dashboard aggregate behavior and its currency gate; PMO alert burn percentages have their own finite guard. These are different consumers and should not be assumed to share identical numeric handling.

## 5. EVM monetary and source-link contract

### Currency and source link
- EVM baseline, EV evidence, Actual Cost and period-control records carry Currency_Code. The EVM writer validates three-letter ISO syntax and requires EV/Actual Cost/control currency to match the approved baseline.
- The reviewed EVM baseline writer does not compare its Currency_Code with the owning Project.Currency.
- Financial_Monitoring and Procurement_Logistics have no row-level Currency_Code in the manifest. An EVM Actual Cost row may link to Financial_ID; the source-link path verifies Project ownership and matching Cost_Category. Actual_Cost_Amount is separately supplied and is not derived from Financial_Monitoring.Actual_Spend.
- No Procurement-to-EVM amount link was identified in the reviewed source path.

Whether the EVM baseline currency must equal Project.Currency, and whether Financial Monitoring/Procurement amounts inherit Project.Currency as an explicit business contract, remain policy questions. Do not perform conversion or silently reinterpret historical amounts.

### Arithmetic and result finiteness
- `evmMoney_` rejects non-finite and negative input amounts.
- Baseline period normalization accumulates planned value and compares the sum to finite BAC; an overflowing sum will fail that equality check.
- The calculation path accumulates cumulative PV, EV and AC, then computes SPI, CPI, EAC, ETC and VAC without an explicit finite-result check before constructing the snapshot record.
- Per-period source totals are compared with declared control totals; cumulative aggregate and ratio/forecast outputs still need extreme finite-value verification.
- The latest-snapshot reader validates stored BAC/PV/EV/AC as finite, recomputes the ratios/forecasts, and its stored-value comparator rejects non-finite stored values. This reader-side validation does not replace a writer-side guard before snapshot persistence.
- Existing **PMS-SCH-022** remains the source-array provenance finding. Its member-by-member EV and Actual Cost ID reconciliation is a separate integrity requirement and must be tested alongside numeric boundaries, not duplicated as a new finding.

No extreme-value runtime test has been executed. The source evidence establishes missing writer-side result guards, not the exact Apps Script/Spreadsheet persistence outcome for every IEEE-754 edge case.

## 6. Source precision versus display/export precision

| Path | Observed behavior |
|---|---|
| Procurement write | Explicit Total_Cost can retain supplied finite precision; blank-total derivation rounds to two decimals. |
| Procurement project summary | Line values are summed, then total is rounded to two decimals; aggregate finite check is absent. |
| Financial Monitoring storage | Finite non-negative numeric values are accepted; no explicit decimal-place or currency precision rule is enforced in the reviewed writer. |
| Financial aggregation | Sum helper retains numeric precision until the response/display layer; rejects non-finite running sums. |
| Executive Dashboard / PMO snapshot | Aggregate totals are rounded to two decimal places before snapshot persistence. |
| UI | Monetary values are formatted to two decimal places; this does not prove source values are stored at two-decimal precision. |
| CSV | Procurement, Financial and EVM exports serialize source rows; no display rounding or derived amount reconciliation is applied by the CSV conversion helper. |

## 7. Open numeric policy and verification work

1. Establish units, currency basis/inheritance, permitted precision, rounding mode and adjustment semantics for Quantity, Unit_Cost, Total_Cost, Budget_Amount, Committed_Amount, Actual_Spend and EVM amounts.
2. Define blank/missing/invalid distinctions and any supported numeric bounds from business requirements, not arbitrary technical caps.
3. Use offline synthetic fixtures to test product overflow, procurement aggregate overflow, financial aggregate overflow, extreme burn ratios, EVM cumulative totals, SPI/CPI and EAC/ETC/VAC result finiteness, plus writer/read-back behavior.
4. Verify API, UI, Executive Dashboard, PMO alerts/snapshots, EVM-linked source records and CSV parity; preserve raw source precision and historical values.
5. Reconcile Project.Currency versus EVM baseline Currency_Code policy before defining portfolio aggregation or any conversion.

Existing tests **TST-PROC-001** and **TST-REF-012** remain NOT_STARTED and should be extended only if their acceptance criteria omit a distinct case. The confirmed Financial Monitoring/EVM derived-result finiteness gap is now recorded as **PMS-NUM-001**, with DEP-095, XWP-046 and TST-NUM-001. The existing Procurement overflow coverage remains under PMS-PROC-001 / TST-PROC-001; EVM source-array member provenance remains under PMS-SCH-022 / TST-REF-012. TST-NUM-001 is NOT_STARTED. No runtime or application test was executed.

## 8. Extreme finite-value counterexamples and request coercion

A local JavaScript IEEE-754 arithmetic check (not an Apps Script or application test) confirms that finite, non-negative operands can produce non-finite derived results:

| Case | Synthetic operands | Derived result |
|---|---|---|
| Procurement line multiplication | Quantity = 1e308; Unit_Cost = 1e308 | Product = Infinity |
| Procurement aggregation | Two finite line values of 1e308 | Sum = Infinity |
| Financial burn percentage | Actual_Spend = 1e308; Budget_Amount = 1e-308 | Burn percentage = Infinity |
| EVM SPI | EV = 1e308; PV = 1e-308 | SPI = Infinity |
| EVM EAC | BAC = 1e308; EV = 1e100; AC = 1e300 | CPI = 1e-200; EAC = Infinity |
| EVM cumulative AC | Two finite period totals of 1e308 | Cumulative AC = Infinity |

These examples demonstrate that finite-input validation alone is insufficient to guarantee finite products, aggregates, ratios or forecasts. They do not prove that Google Sheets will persist every non-finite value; write/read-back behavior remains an isolated TEST requirement. The baseline period normalization's sum-to-BAC comparison rejects an overflowing planned-value total, and the alert path rejects non-finite burn/variance. Other writer/reader boundaries need the explicit coverage described above.

### EVM request-path coercion caveat

Security.gs declares nested request fields such as Budget_At_Completion, Earned_Value_Amount and Actual_Cost_Amount as type number in the API v2 object schemas. However, the local `evmMoney_` helper itself converts with `Number(value)` after checking only exact empty string/null/undefined. A whitespace-only string therefore converts to numeric zero if it reaches the helper. The direct authenticated RPC wrapper path does not itself apply the API v2 request schema; this must be reconciled with the existing API mutation-boundary audit rather than treated as an isolated EVM defect. Do not duplicate an API finding before the direct-call and legacy-dispatch scope is fully adjudicated.

Security source blob reviewed: `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`. No endpoint was invoked; the arithmetic examples were evaluated locally only.

## 9. Project currency crosswalk and unresolved policy

- Project creation stores `Currency` as the trimmed supplied string, defaulting to `USD`; the reviewed create/update paths do not enforce ISO-4217 syntax or validate it against monetary fields.
- Project update permits `Currency` as an editable field and copies the supplied value without a currency-format validator.
- `getConsistentProjectCurrency_` requires every visible Project to have the same nonblank currency string before portfolio financial sums are combined. It normalizes case/whitespace but does not validate the code as ISO-4217.
- Financial_Monitoring and Procurement_Logistics have no row-level Currency_Code fields. Their records are Project-owned, but the source writer does not persist an explicit currency snapshot on each line.
- EVM baseline Currency_Code is required and must be a three-letter A–Z code. EV evidence, Actual Cost and period controls must match the approved baseline. The reviewed EVM baseline creation/approval path does not require equality with the owning Project.Currency.
- EVM Actual Cost Source_Financial_ID links to a Financial_Monitoring row by Project_ID and Cost_Category; Actual_Cost_Amount and Currency_Code are separately supplied EVM values, not copied from Financial_Monitoring.Actual_Spend.
- DEC-007 prohibits paid services/APIs; the existing PMO reporting contract says mixed-currency portfolio totals are unavailable and no conversion is performed. DECISION_LOG.md contains no explicit decision that Project.Currency must equal EVM baseline Currency_Code.

**Unresolved business decision:** whether Project.Currency is the authoritative currency for Financial Monitoring, Procurement and every EVM baseline, or whether EVM may legitimately use a different baseline currency with an explicit conversion/reconciliation model. Until decided, do not infer inheritance, convert amounts, combine unlike currencies or rewrite historical values. The source crosswalk is complete; policy approval remains open.

## 10. Cumulative EVM Actual Cost overflow across approved periods — 2026-12-14

A further source-level gap was confirmed within the existing **PMS-NUM-001** finding.

- `evmNormalizePeriods_()` accumulates planned values and compares the result with finite BAC. An overflowing planned-value sum fails the equality check; it is not the observed gap here.
- `apiApproveEvmPeriodControl()` sums approved Actual Cost rows within one control period and compares the result with the finite declared period total. An overflow within that period fails the reconciliation comparison.
- `apiCalculateEvmPeriod()` rechecks each period's Actual Cost total against its approved finite declaration, then accumulates those individually reconciled totals across cumulative periods using `ac += total` without a subsequent `Number.isFinite(ac)` check.
- There is no approved rule requiring cumulative Actual Cost to be less than or equal to BAC; do not add such a cap. Each period may therefore be individually finite and reconciled while the cumulative sum overflows.
- The calculation then derives `CPI = EV / AC`, `EAC`, `ETC`, `VAC` and `Cost_Variance = EV - AC`, and constructs the snapshot without a writer-side finite-result gate. With two approved periods each totaling a synthetic finite `1e308`, cumulative AC becomes `Infinity`; cost variance becomes `-Infinity`, CPI becomes zero and forecasts become unavailable. The record still contains non-finite `Actual_Cost` and `Cost_Variance` values when passed to the persistence helper.
- `buildLatestApprovedEvmPeriodForProject_()` later rejects a snapshot whose BAC/PV/EV/AC are not finite. That read-side rejection does not prevent a malformed snapshot from being attempted or persisted first.

**Disposition:** Extend existing PMS-NUM-001 / DEP-095 / TST-NUM-001. No duplicate finding or dependency is needed. Acceptance coverage must include multiple individually finite and reconciled period totals whose cumulative AC overflows, assert failure before snapshot persistence, and verify no non-finite derived field reaches storage or UI. Preserve the existing rule that actual cost is not arbitrarily capped at BAC.

### EVM provenance array cross-check

The same static pass reconfirmed the existing PMS-SCH-022 / TST-REF-012 gap: the snapshot writer stores cumulative `Earned_Value_Evidence_IDs_JSON` and `Actual_Cost_Record_IDs_JSON`; the latest-snapshot reader parses only the EV ID array, does not parse the Actual Cost ID array, and does not reconcile either member list against the corresponding source ledger. This remains an immutable provenance requirement, not a request to recalculate historical snapshots. No duplicate finding was added.

No Apps Script endpoint, spreadsheet row, TEST environment or production resource was accessed. No runtime test or persistence behavior was verified. This is static source evidence only.

## 11. Procurement arithmetic and consumer parity revalidation — 2026-12-14

The current `Code.gs`, `index.html` and `Presentation.html` sources were rechecked against existing PMS-PROC-001 / DEP-092 / TST-PROC-001.

- `apiSaveProcurementItem()` validates Quantity and Unit_Cost as finite non-negative values, but when Total_Cost is blank it evaluates `Number((qty * unitCost).toFixed(2))` without checking the product for finiteness. Finite operands can therefore produce a non-finite derived Total_Cost before the record reaches the persistence helper.
- A supplied Total_Cost is accepted independently; the writer does not compare it with Quantity × Unit_Cost. This is the existing explicit-override finding, not a new finding.
- `apiGetProcurementFinancialData()` prefers a nonblank explicit Total_Cost. Its fallback Quantity × Unit_Cost path checks the line product for finiteness, but the subsequent aggregate `reduce()` has no running-total finite check. The returned summary can therefore contain a non-finite aggregate when individually finite line values overflow in combination.
- Both HTML templates use `formatCurrencyNum()`, which renders non-finite values as an em dash. This is a presentation guard only; it does not repair the API result or prove persistence safety.
- Executive Dashboard reads Procurement rows for counts/status, not a portfolio monetary total. PMO alert logic uses shipment status and does not derive Procurement money metrics. The Procurement CSV export serializes raw source rows; it does not export the derived project summary total or reconcile explicit Total_Cost against Quantity × Unit_Cost.
- The two templates expose Total_Cost as an editable input, consistent with the existing explicit-override concern.

**Disposition:** Extend existing PMS-PROC-001 / DEP-092 / TST-PROC-001 with product-overflow, aggregate-overflow and consumer-parity evidence. Do not create a duplicate finding. Do not silently change explicit Total_Cost behavior or historical rows before quantity, unit, currency, rounding and adjustment semantics are approved. No runtime or spreadsheet persistence test was performed.
