# Project Operations, Team Workload, Procurement, and Financial Data Contract Review

**Review branch:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Application changes:** None  
**Runtime verification:** Not performed.

## Scope

Inspected the save paths in `Code.gs` for Project Controls registry records, Weekly Reports, Team Workload, Procurement, and Financial Monitoring, together with the previously documented schema and EVM Actual Cost relationships.

## Confirmed controls to preserve

- Project Controls records require module-specific create/edit permission, a Project_ID, active project validation, and record ownership on updates.
- Registry writes use a shared lock and audited save helper.
- Weekly Reports require a valid active project; optional Module references are checked for project ownership and archive state.
- Weekly Report planned/actual progress uses a dedicated 0–100 parser.
- Team Workload requires an employee name, validates assignment ownership on update, and checks an optional Module belongs to the Project and is not archived.
- Procurement requires an item description, validates its optional Module reference against the Project, and computes Total_Cost from Quantity × Unit_Cost when no explicit total is supplied.
- Financial Monitoring requires a Cost_Category and validates its optional Module reference against the Project.
- Financial Monitoring category changes are blocked while non-rejected EVM Actual Cost records reference the item, preserving the EVM source-category contract.
- Procurement and Financial records use audited save helpers and project-scoped permissions.

## Data-contract gaps and decisions required

### 1. Team Workload percentage has no explicit upper bound in the server save path

The save function parses `Workload_Allocation_Pct` using a non-negative number helper. The inspected path does not enforce a maximum or define whether values above 100 are permitted (for example, overtime or concurrent assignments).

**Recommendation:** Preserve the observed over-allocation capability unless the business owner changes it. Confirm whether 200% is the approved maximum and whether allocation must be an integer. If confirmed, enforce 0–200 and integer semantics server-side and test the rollup logic; if not, document the intended bounds and fractional policy. Do not reduce the range to 100% merely for normalization.

### 2. Workload assignment dates are stored as strings without visible date or ordering validation

`Assignment_Start_Date` and `Assignment_End_Date` are normalized as trimmed strings in the inspected save function. The function does not visibly parse them as date-only values or check that the end is on or after the start.

**Recommendation:** Define date-only format and timezone semantics; reject invalid dates and reversed ranges. Confirm whether either boundary may be blank and whether assignments can be open-ended.

### 3. Procurement and Financial amounts lack an explicit shared currency contract

Procurement `Quantity`, `Unit_Cost`, and `Total_Cost`, and Financial Monitoring `Budget_Amount`, `Committed_Amount`, and `Actual_Spend` are parsed as non-negative numbers. The inspected records do not include an explicit currency field. EVM Actual Cost requires the source Financial item category to match, and EVM cost validation has its own baseline currency rules.

**Recommendation:** Establish whether all project amounts are denominated in the Project's single base currency or whether individual rows can carry different currencies. If mixed currencies are supported, add explicit currency references and conversion policy through a separately approved schema migration. Define decimal precision, rounding, and whether fractional quantities are allowed. Do not infer currency from a display symbol or browser locale.

### 4. Procurement quantity and financial amounts use generic non-negative numeric parsing

The save paths accept non-negative numeric values through a generic helper. This does not by itself define integer versus decimal quantity, maximum precision, permitted scale, or rounding. Procurement total calculation rounds the product to two decimal places, but the data contract does not visibly state whether that is the universal currency precision.

**Recommendation:** Define semantic numeric types per field: quantity (integer or decimal plus unit), unit cost, total cost, budget, commitment, and actual spend. Specify scale, rounding mode, maximum values, and whether explicit Total_Cost may differ from Quantity × Unit_Cost (for tax, freight, discount, or negotiated adjustments).

### 5. Operational status fields are stored as generic strings

The inspected save paths trim values for `Assignment_Status`, `Delivery_Status`, and `Financial_Status`, with defaults of `Active`, `Pending`, and `On Track` respectively. They do not visibly enforce per-field allowed values in these functions.

**Recommendation:** Inventory all writers, dropdowns, reports, filters, and historical values for each field. Define separate controlled vocabularies and transition rules per workflow. Do not combine these statuses into one global status list or change stored values without a compatibility mapping.

### 6. Weekly Report contains overlapping narrative fields

The save path preserves both older and newer narrative field groups (for example, `Ongoing_Activities` and `Activities_Completed`, `Next_Steps` and `Planned_Activities`, `Issues_Encountered`, `Major_Concerns`, and `Risks_and_Issues`). Several fields are populated using fallback aliases.

**Recommendation:** Trace every form, report, export, historical row, and integration before deciding whether these are aliases, separate narratives, or legacy fields. Keep existing information intact; do not deduplicate or overwrite one field from another as a blanket cleanup.

### 7. Generic Project Controls registry needs entity-specific validation

The shared registry save path assigns the Project_ID and uses a common audited persistence helper. Apart from Risk-specific rating calculation and Repository URL normalization, the inspected shared path does not define a separate allowed-status vocabulary or typed field validator for every registry. Its Module-reference validation is already documented separately in PMS-REL-002.

**Recommendation:** Retain shared infrastructure but attach entity-specific field contracts to each registry configuration. Validate allowed fields, status enums, dates, numeric ranges, and relationship semantics before writing. Do not make the generic registry itself the source of truth for all field meanings.

## Canonical field mapping notes

| Current stored field | Business meaning | Canonical contract direction |
|---|---|---|
| `Assigned_Project_ID` | Project owning a Team Workload assignment | Canonical Project reference in API contract; retain storage alias until migration |
| `Main_WBS_ID` | Optional Module reference | `Module_ID` in canonical API/data dictionary |
| `Employee_ID` | Workforce/personnel identifier | Keep distinct from `User_ID` (system account identity) |
| `Assignment_ID` | Workload assignment primary key | Preserve as a distinct record ID |
| `Procurement_ID` | Procurement item primary key | Preserve as a distinct record ID |
| `Financial_ID` | Financial Monitoring item primary key | Preserve as a distinct record ID |
| `Source_Financial_ID` | EVM Actual Cost reference to Financial Monitoring item | Preserve explicit cross-module FK; do not rename to a generic source ID |
| `Delivery_Status` | Procurement delivery lifecycle | Separate controlled vocabulary |
| `Financial_Status` | Financial monitoring condition/state | Separate controlled vocabulary |
| `Assignment_Status` | Workload assignment lifecycle | Separate controlled vocabulary |

## TEST verification plan

- Test Workload allocation blank, zero, negative, fractional, 100, 200, and above 200; confirm integer/upper-bound rules and over-allocation rollups.
- Test assignment dates in valid format, invalid calendar dates, blank boundaries, and reversed ranges.
- Test Module references that are valid, missing, archived, or owned by another Project.
- Test Procurement fractional Quantity and rounding cases; compare explicit and calculated Total_Cost behavior.
- Test all money fields for blank, numeric string, boolean, whitespace, excess decimal precision, negative, and extreme values.
- Verify project currency assumptions against EVM baseline and Actual Cost evidence.
- Test unknown and legacy values for each operational status without overwriting historical rows.
- Verify Weekly Report legacy and current narrative fields remain unchanged through read, edit, export, and report generation.
- Confirm all rejected requests leave the spreadsheet and audit trail in the expected state.

## Conclusion

The operational save paths already provide useful project scoping, relationship checks, locking, auditing, and EVM source-category protection. The remaining work is to define semantic contracts for percentages, dates, quantities, money, statuses, and overlapping narrative fields. No application code or spreadsheet data was changed during this review.
