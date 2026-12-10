# PMS-VRY EVM and Cross-Module Naming Review

**Reviewed ref:** `audit/repository-review`  
**Method:** Static source review of `EVM.gs`, `DatabaseSchemaManifest.gs`, `ExecutionHierarchyProgress.gs`, and `DatabaseSchemaAudit.gs`. No Apps Script runtime, live spreadsheet, deployment, or financial data was accessed or changed.

## 1. Earned Value Management controls observed

The EVM implementation has a substantial governance structure that should be preserved during modernization:

- Project-scoped permission checks for view/create/approve operations, plus rejection of missing or archived Projects.
- Script-lock serialization around mutation workflows.
- Separate submission and approval transitions for baseline, earned-value evidence, actual-cost transactions, and period reconciliation.
- Submitter/creator self-approval restrictions for the reviewed workflows.
- SHA-256 fingerprint check for approved cost-baseline definitions.
- Sequential baseline revision checks and explicit supersession of the previous approved baseline.
- A revised baseline requires an approved cost-impacting change request.
- Time-phased planned values are checked for unique control-period keys, valid dates, non-overlapping periods, non-negative values, and reconciliation to Budget at Completion (BAC).
- Earned Value and Actual Cost evidence are tied to an approved baseline revision, date-bounded to the approved period, supported by approved governance documents, and reviewed before calculation.
- Optional source Quality Acceptance and Financial Monitoring links are checked for project ownership and relevant consistency.
- Period reconciliation compares declared counts and totals against approved source ledgers.
- Cumulative period calculation requires approved period controls and reconciled EV/AC ledgers; it calculates PV, EV, AC, SV, CV, SPI, CPI, EAC, ETC, and VAC.
- Persistence helpers perform read-back verification, audit logging, and compensating rollback attempts.

These controls are valuable. Refactoring must preserve them and include regression tests for approval separation, project ownership, period closure, baseline revision, ledger reconciliation, and rollback.

## 2. EVM numeric input normalization weakness

**Finding:** `evmMoney_()` rejects an empty string, null, and undefined, then converts the value using `Number(value)`. A whitespace-only string converts to zero; a boolean can convert to a number. Similarly, period-control counts are converted with `Number(payload.Declared_EV_Evidence_Count)` and `Number(payload.Declared_Actual_Cost_Count)`, so whitespace-only values can become integer zero and pass the non-negative-integer check.

**Impact:** a malformed or blank input may be interpreted as a legitimate zero amount or zero count rather than being rejected. This is especially important for financial values and reconciliation counts.

**Recommended correction:** define strict field parsers in the canonical data contract. Reject blank/whitespace-only strings, booleans, arrays, objects, NaN, and infinities. Permit numeric strings only where the UI/API contract explicitly requires them; normalize them once at the boundary. For count fields, require an explicit integer value or a non-empty digit-only string. Do not silently treat missing input as zero.

**Status:** Confirmed static input-validation weakness; runtime impact and actual UI payload behavior not yet tested.

## 3. Currency-code validation is syntactic, not a full ISO membership check

**Finding:** `evmCurrency_()` uppercases the input and checks only the pattern `^[A-Z]{3}$`. This verifies three letters, but does not establish that the code is an assigned ISO 4217 currency code, despite the error message describing it as such.

**Impact:** unassigned three-letter codes can pass the API boundary and become stored currency identifiers.

**Recommended correction:** use a maintained, local allowlist of supported ISO 4217 codes, with the list's source/version documented. This must not introduce a paid API or network dependency. Define whether the system supports only a subset of currencies and reject all others consistently.

**Status:** Confirmed static validation gap; no production records were examined.

## 4. Cross-module hierarchy naming conflict confirmed

The manifest and EVM code demonstrate that hierarchy renaming cannot be confined to the five execution tabs.

Current cross-module examples include:

| Business meaning | Existing names seen in source/schema | Canonical target direction |
|---|---|---|
| Module | `Main_WBS_ID`, `WBS_ID`, `WBS_Code`, `WBS_Level`, `WBS_Type` | `Module_ID`, Module terminology |
| Task | `Sub_Activity_ID`, `Sub_Activity_Code`, `Sub_Activity_Name` | `Task_ID`, Task terminology |
| Sub-Task | `Task_ID`, `Task_Code`, `Task_Name` | `Sub_Task_ID`, Sub-Task terminology |
| Module parent reference | `Main_WBS_ID` or `WBS_ID` | `Module_ID` |
| Task parent reference | `Sub_Activity_ID` | `Task_ID` |
| Sub-Task identity | `Task_ID` | `Sub_Task_ID` |

The EVM evidence and Quality Acceptance structures also carry fields such as `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, and `WBS_ID`. The EVM helper currently interprets these as Activity, Task, Sub-Task, and Module references respectively. This creates a real collision: the legacy field `Task_ID` identifies a Sub-Task, while the intended canonical `Task_ID` should identify a Task.

**Required migration treatment:** create a field-by-field semantic map before changing any header. For each occurrence, record the actual entity represented, source table, target field, reader/writer functions, API callers, UI controls, reports, formulas, and stored historical values. Never rename a field solely by string replacement. The same old field name can have different meanings in different tables.

## 5. Data-type and validation contract requirements

The canonical data dictionary should define, for every field:

- Entity and business meaning.
- Physical table and header name.
- Data type and whether the value is required, optional, or nullable.
- ID format, uniqueness scope, and parent/foreign-key target.
- Allowed enum/tag/status values and exact casing.
- Numeric units, precision, rounding, and permitted range.
- Currency code policy and supported currency set.
- Date-only versus timestamp semantics and timezone policy.
- JSON structure/version where a field stores JSON.
- Input parser, server-side validation, and error behavior.
- Legacy aliases and migration/compatibility mapping.

Specific EVM types include:
- IDs and foreign keys: opaque text identifiers; do not cast them to numbers.
- Revision numbers and evidence/transaction counts: non-negative integers, with baseline revision starting at 1.
- Currency amounts and planned/earned/actual values: finite non-negative decimals, with documented currency and rounding tolerance.
- Ratios/indices (SPI/CPI): finite decimal values or an explicit unavailable/null representation.
- Dates: valid calendar-date strings in `YYYY-MM-DD` form.
- Timestamps: explicit timestamp format and timezone policy.
- Status and measurement method: enumerated strings, not arbitrary free text.

## 6. Next audit steps

1. Map every field in the execution hierarchy across schema manifest, DB configuration, all server code, HTML/client code, quality, EVM, change control, reporting, and exports.
2. Identify same-name/different-meaning collisions, especially `Task_ID`.
3. Inventory enum/tag/status strings and compare casing/spelling across writers, readers, filters, and reports.
4. Build a typed canonical data dictionary and compatibility map.
5. Add isolated tests for strict numeric parsing and supported currency codes.
6. Only after the inventory, design staged TEST-only renaming with backup, row-count/ID/relationship verification, and rollback.

**No application code, database tabs, headers, IDs, or stored values were changed during this review.**
