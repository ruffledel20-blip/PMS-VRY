# 18 — Procurement, Financial Monitoring, and EVM source relationship review

**Review type:** Static source and schema inspection  
**Branch:** `audit/repository-review`  
**Scope:** Procurement, Financial Monitoring, EVM Actual Cost, Module references, and delete-safety controls  
**Runtime status:** Not tested against a live Apps Script deployment or spreadsheet

## 1. Executive summary

Procurement and Financial Monitoring records are project-scoped and may reference a Module. Their current storage field is `Main_WBS_ID`, which identifies the Module record in `Main_WBS`. This must map to canonical `Module_ID` at the interface/data-dictionary level.

Financial Monitoring also has a meaningful cross-module relationship with EVM Actual Cost. EVM Actual Cost can store `Source_Financial_ID` to identify a Financial Monitoring row. The EVM workflow checks project ownership and requires the EVM cost category to match the linked Financial Monitoring cost category. It prevents duplicate active source links for the current baseline revision and rechecks the category during approval.

The Financial Monitoring update path prevents changing a cost category while non-rejected EVM Actual Cost transactions reference the item. The delete-safety path prevents deleting a Financial Monitoring item while EVM Actual Cost evidence references it.

These are important integrity controls to preserve.

## 2. Table-level contract

### Procurement — `Procurement_Logistics`

| Field | Meaning / type | Notes |
|---|---|---|
| `Procurement_ID` | Stable record identifier | Primary key |
| `Project_ID` | Project foreign key | Required by save API |
| `Main_WBS_ID` | Module foreign key | Optional; validated against same project |
| `PO_Or_Reference` | External/internal reference string | Not established as unique |
| `Item_Description` | Description string | Required by save API |
| `Vendor_Or_Carrier` | Party/carrier text | Optional |
| `Quantity` | Non-negative numeric input | Exact unit/scale not declared in manifest |
| `Unit_Cost` | Non-negative numeric input | Currency/precision contract needs explicit dictionary definition |
| `Total_Cost` | Non-negative numeric input or derived amount | Derived from quantity × unit cost when omitted; rounded to 2 decimal places |
| `Expected_Delivery_Date` | Date-like string | Stored as date text by API path |
| `Delivery_Status` | Workflow/status string | Defaults to `Pending`; exhaustive allowed values not confirmed here |
| `Remarks` | Free text | Optional |

The save API uses the legacy property `Item_Description`, matching the manifest header. It requires Procurement permission, an active project, validates update ownership, takes a ScriptLock, validates any Module reference through the cost-domain reference validator, and saves with audit logging.

### Financial Monitoring — `Financial_Monitoring`

| Field | Meaning / type | Notes |
|---|---|---|
| `Financial_ID` | Stable record identifier | Primary key |
| `Project_ID` | Project foreign key | Required by save API |
| `Main_WBS_ID` | Module foreign key | Optional; validated against same project |
| `Cost_Category` | Controlled category string | Required; also part of EVM source contract |
| `Line_Item_Description` | Description string | Optional |
| `Budget_Amount` | Non-negative numeric amount | Currency/precision contract needs explicit dictionary definition |
| `Committed_Amount` | Non-negative numeric amount | Currency/precision contract needs explicit dictionary definition |
| `Actual_Spend` | Non-negative numeric amount | Currency/precision contract needs explicit dictionary definition |
| `Financial_Status` | Status string | Defaults to `On Track`; allowed values need exhaustive inventory |
| `Remarks` | Free text | Optional |
| `Record_Revision`, `Change_Set_ID`, `Change_Request_ID`, `Updated_By`, `Updated_At` | Change governance metadata | Preserve revision/audit/change-set semantics |

The save API uses Financials create/edit permission, checks active project and update ownership, validates the optional Module reference, and persists with audit logging under lock. It blocks a Cost Category change when non-rejected EVM Actual Cost transactions reference that Financial Monitoring item.

## 3. Cross-module relationship: Financial Monitoring → EVM Actual Cost

EVM Actual Cost contains `Source_Financial_ID`, which references `Financial_ID` in Financial Monitoring.

Static inspection found these controls:

1. On submission, EVM checks for an existing non-rejected transaction linked to the same Financial Monitoring item for the same project, cost baseline, and baseline revision.
2. It resolves the source Financial Monitoring row with project ownership validation.
3. It requires the EVM Actual Cost `Cost_Category` to equal the source Financial Monitoring `Cost_Category`.
4. On approval, it resolves the source row again and rechecks category equality.
5. Financial Monitoring category changes are blocked while non-rejected EVM Actual Cost rows reference the source.
6. Financial Monitoring deletion is blocked when EVM Actual Cost evidence references it; missing or inconsistent project ownership is treated as an error rather than ignored.

This is a provenance relationship. The source record is not merely a display link: its category affects the validity of the EVM ledger.

## 4. Module foreign-key and delete-safety relationships

The shared project-reference validator checks `Main_WBS_ID` against the Module table for the supported domains. For risk records it additionally checks `Related_Main_WBS_ID`.

The Module delete-safety inventory includes references from Activities, progress, weekly reports, Deliverables, Milestones, Tasks, Sub-Tasks, Financial Monitoring, Procurement, Team Workload, Risks, Permits, Issues, Repository links, Approvals, Quality records, EVM Evidence, and Unified Actions. A referenced Module cannot be hard-deleted through the generic change-set path.

This confirms that Module naming migration has a broad dependency surface beyond the execution hierarchy tables. Every listed field must be mapped by table and semantic meaning.

## 5. Canonical mapping proposal (documentation only)

| Existing storage field | Canonical interface/data-dictionary field | Applies to |
|---|---|---|
| `Main_WBS_ID` | `Module_ID` | Procurement, Financial Monitoring, and other records that reference a Module |
| `Related_Main_WBS_ID` | `Related_Module_ID` | Risks, Permits, Issues, Repository links, Approvals |
| `Financial_ID` | `Financial_ID` | Financial Monitoring primary key |
| `Source_Financial_ID` | `Source_Financial_ID` | EVM Actual Cost foreign key |
| `Procurement_ID` | `Procurement_ID` | Procurement primary key |

Do not rename the physical columns yet. The canonical dictionary should retain a per-table legacy alias and define the relationship cardinality, ownership rules, delete policy, and migration mapping.

## 6. Data-type gaps requiring dictionary decisions

The manifest lists headers but does not declare units or semantic types for Procurement and Financial Monitoring amounts. The save APIs accept non-negative numeric values through a generic numeric helper. Before implementing strict validation, determine:

- Whether Quantity may be fractional and its unit of measure.
- Currency source and currency consistency for Unit_Cost, Total_Cost, Budget_Amount, Committed_Amount, and Actual_Spend.
- Decimal precision and rounding policy, including whether the current two-decimal derived Total_Cost rule is universal.
- Whether blank amounts mean unknown, not applicable, or zero.
- Allowed Delivery_Status and Financial_Status keys, display labels, and transitions.

Do not infer that the fields share one currency or one unit merely because they are numeric.

## 7. TEST verification plan

1. Create TEST Project and Module records.
2. Save Procurement and Financial Monitoring records with valid same-project Module references.
3. Confirm wrong-project and missing Module references are rejected.
4. Link a Financial Monitoring record to an EVM Actual Cost submission; test matching and mismatching categories.
5. Attempt duplicate source links within the same baseline revision.
6. Attempt to change the source Cost Category and delete the source while EVM evidence exists; both should be blocked.
7. Verify rejected EVM transactions follow the documented exception behavior.
8. Confirm all operations preserve audit logs, revision metadata, permissions, locks, and rollback behavior.
9. Test numeric boundary cases, blanks, fractional quantities, decimal precision, and currency handling once the semantic contract is approved.

## 8. Limitations

This review inspected source and manifest declarations only. It did not inspect live spreadsheet rows, current status values in production, deployed Apps Script behavior, Script Properties, or trigger state. No source code, spreadsheet data, or deployment was changed.
