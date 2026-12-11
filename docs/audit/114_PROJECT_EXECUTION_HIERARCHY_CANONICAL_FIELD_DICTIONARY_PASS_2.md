# 114 — Project and Execution Hierarchy Canonical Field Dictionary — Pass 2

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source manifest:** `DatabaseSchemaManifest.gs` on `audit/repository-review`  
**Related documents:** 30, 31, 36, 43, 55, 67-69, 80, 87-92, 95, 102-113  
**Status:** Field-by-field working draft for the five core tables; not approved for schema generation or migration  
**Safety:** Manifest/header and source-code review only. No live spreadsheet rows or formulas were inspected; no runtime, TEST or production operation was executed.

## 1. Purpose and limits

This document expands the grouped field profile in Document 80 into a field-by-field mapping for the five core hierarchy tables. It uses the current manifest's exact headers and current writer behavior where verified.

The current five-table inventory contains **157 headers**:
- Projects: 27
- Main_WBS (Module): 31
- Activities_Schedule (Activity): 35
- Sub_Activities (Task): 30
- Tasks (Sub Task): 34

The manifest describes declared source headers, not necessarily live spreadsheet shape. Logical types below are target recommendations, not assertions about the underlying Google Sheets cell type. Requiredness is marked from the current writer when known; otherwise it is explicitly conditional/unresolved. A field is not Ready for TEST contract merely because a type has been proposed.

## 2. Canonical hierarchy and identity rules

**Project → Module → Activity → Task → Sub Task**

- Current physical `Tasks` stores Sub Tasks; target `Tasks` must store current `Sub_Activities` records.
- Current `Sub_Activities.Sub_Activity_ID` is a Task primary ID.
- Current `Tasks.Sub_Activity_ID` is a Task foreign key.
- Current `Tasks.Task_ID` is a Sub Task primary ID.
- Every child has exactly one immediate parent; parent type and parent ID are authoritative, while denormalized ancestry must match.
- Preserve all existing primary IDs and every reference. No global rename, ID regeneration or direct table rename.
- User-approved H-DEC-11/H-DEC-12 and P0-D-04 take precedence over stale historical field notes.

## 3. Logical type and target contract legend

- **Opaque ID:** stable string identity; no numeric conversion, trimming-to-zero or regeneration during migration.
- **FK:** typed reference to exactly one record in the selected Project; validate active/archive state as required by workflow.
- **Date-only:** strict real `YYYY-MM-DD`; no timezone shift; blank means unknown/unset.
- **Timestamp:** ISO instant with explicit UTC storage and display conversion; do not use date-only values.
- **Integer working days:** nonnegative duration or signed lag/variance, using assigned immutable Project Calendar.
- **Decimal percentage:** 0-100; blank means unknown/unreported, zero is explicit.
- **Decimal weight:** 0-100; blank means unspecified, zero is explicit zero allocation.
- **Quantity:** nonnegative decimal with UOM-specific precision; target must be positive for quantity-based progress.
- **Money:** nonnegative decimal paired with ISO 4217 currency code.
- **Boolean:** actual Boolean at API boundary; false is distinct from missing.
- **Controlled key:** stable canonical enum key; display labels are separate.
- **Descriptive text:** not an identity or authorization grant.
- **Legacy/derived:** retained only behind a compatibility adapter or computed by the server; not a new client-editable source of truth.

## 4. Field-by-field matrix

### Project — Projects (27 fields)

| Current physical field | Canonical target field | Working logical type | Requiredness / identity | Current source behavior and target rule |
|---|---|---|---|---|
| `Project_ID` | `Project_ID` | Opaque primary ID (string) | Required; caller-supplied ID may be accepted after duplicate/format validation, otherwise server-generated; immutable | Current create path accepts a supplied Project_ID or generates one when blank; duplicate ID is rejected; never changes on update. |
| `Project_Name` | `Project_Name` | String/text (length and sensitivity to be specified) | Required; nonblank | Current create path requires nonblank; enforce trimmed length and uniqueness contract. |
| `Client` | `Client` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current text; whether this becomes a controlled Client_ID remains unresolved. |
| `Project_Description` | `Project_Description` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Project_Category` | `Project_Category` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current create default General; controlled vocabulary not yet enforced. |
| `Project_Manager` | `Project_Manager_Display` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current create defaults to actor email; descriptive display only, not authorization. |
| `Project_Team` | `Project_Team` | Text/structured membership (unresolved) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current scalar text; do not assume JSON array or User list. |
| `Project_Location` | `Project_Location` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current text; structured address/coordinates not assumed. |
| `Contract_Value` | `Contract_Value` | Non-negative decimal money | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Approved_Budget` | `Approved_Budget` | Non-negative decimal money | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Currency` | `Currency_Code` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current create default USD; target ISO 4217 code; do not silently default historical blanks. |
| `Contract_Start_Date` | `Contract_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Contract_Completion_Date` | `Contract_Completion_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Start_Date` | `Actual_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Forecast_Completion_Date` | `Forecast_Completion_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Completion_Date` | `Actual_Completion_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Progress_Method` | `Progress_Method` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current default Approved Activity Weights; target one of five stable keys from H-DEC-05. |
| `WBS_Hierarchy_Depth` | `Legacy_WBS_Hierarchy_Depth` | Integer | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current default 2 and clamp 1-3; target is not configurable; preserve only as legacy compatibility. |
| `Overall_Planned_Progress` | `Overall_Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Overall_Actual_Progress` | `Overall_Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Project_Status` | `Project_Status` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current normalized values: Planning, Active, On Hold, Delayed, Completed; define transitions. |
| `Project_Health` | `Project_Health` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current create default On Track; full allowed catalogue must be inventoried. |
| `Priority` | `Priority` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current create default Medium; full allowed catalogue must be inventoried. |
| `Is_Archived` | `Is_Archived` | Boolean | Required Boolean lifecycle state; new records false | Current create writes FALSE; API must accept strict Boolean only. |
| `Remarks` | `Remarks` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Created_At` | `Created_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current create path writes nowDate rather than a consistent timestamp; reconcile PMS-DATA-019. |
| `Updated_At` | `Updated_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Server-generated timestamp; consistent ISO instant and timezone contract required. |

### Module — Main_WBS (31 fields)

| Current physical field | Canonical target field | Working logical type | Requiredness / identity | Current source behavior and target rule |
|---|---|---|---|---|
| `Main_WBS_ID` | `Module_ID` | Opaque primary ID (string) | Required; server-generated on create; immutable | Current physical key; canonical target Module_ID; do not regenerate. |
| `WBS_Code` | `Module_Code` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer falls back to Module ID and enforces active Project-scoped uniqueness when populated. |
| `WBS_Level` | `Hierarchy_Level` | Integer | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer hard-codes 1. |
| `WBS_Type` | `Entity_Type` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer hard-codes Module; canonical stored key MODULE. |
| `Sequence` | `Sequence` | Integer | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current Number(payload.Sequence)||0 permits invalid-to-zero coercion and fractions (WBS-R-013/PMS-DATA-017). |
| `Parent_WBS_ID` | `Deprecated_Parent_Module_ID` | Typed FK / opaque ID (string) | Nullable legacy field; canonical Module parent must be Project | Current writer hard-codes blank; no other active reader/writer found (WBS-R-021). |
| `Description` | `Description` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Created_By` | `Created_By` | Actor identity snapshot (currently email/text) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Created_Date` | `Legacy_Created_Date` | Legacy date/time (exact semantics unresolved) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Updated_By` | `Updated_By` | Actor identity snapshot (currently email/text) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Updated_Date` | `Legacy_Updated_Date` | Legacy date/time (exact semantics unresolved) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Project_ID` | `Project_ID` | Project FK (opaque string ID) | Required; selected Project must resolve exactly once | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Module_Name` | `Module_Name` | String/text (length and sensitivity to be specified) | Required; nonblank | Current writer requires nonblank. |
| `Module_Description` | `Module_Description` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Responsible_Team_Lead` | `Responsible_Team_Lead_Text` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Descriptive text unless explicitly converted to a user assignment; do not grant permissions from this field. |
| `WBS_Weight` | `Module_Weight` | Decimal weight (0-100 target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer accepts nonnegative numeric input; target 0-100 and method-specific rules. |
| `Baseline_Start_Date` | `Baseline_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Finish_Date` | `Baseline_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Duration` | `Baseline_Duration_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths may derive using calendar-day helper; target integer working days using assigned Project Calendar (WBS-R-015/H-DEC-04). |
| `Actual_Start_Date` | `Actual_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Finish_Date` | `Actual_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Duration` | `Actual_Duration_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths may derive using calendar-day helper; target integer working days using assigned Project Calendar (WBS-R-015/H-DEC-04). |
| `Planned_Progress` | `Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Actual_Progress` | `Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Status` | `Status` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current default Not Started; server-side catalogue not enforced (WBS-R-014). |
| `Is_Archived` | `Is_Archived` | Boolean | Required Boolean lifecycle state; new records false | Stored as sheet Boolean/string compatibility today; target strict Boolean API contract (PMS-DATA-020). |
| `Remarks` | `Remarks` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Record_Revision` | `Record_Revision` | Integer | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Optimistic concurrency/provenance integer; positive and monotonically incremented by governed updates. |
| `Change_Set_ID` | `Change_Set_ID` | Typed FK / opaque ID (string) | Nullable provenance FK; only governed transaction may set | Governed provenance reference; immutable after approved Change Set application. |
| `Change_Request_ID` | `Change_Request_ID` | Typed FK / opaque ID (string) | Nullable provenance FK; only governed transaction may set | Governed provenance reference; immutable after approved Change Set application. |
| `Updated_At` | `Updated_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Server-generated timestamp; consistent ISO instant and timezone contract required. |

### Activity — Activities_Schedule (35 fields)

| Current physical field | Canonical target field | Working logical type | Requiredness / identity | Current source behavior and target rule |
|---|---|---|---|---|
| `Activity_ID` | `Activity_ID` | Opaque primary ID (string) | Required; server-generated on create; immutable | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Project_ID` | `Project_ID` | Project FK (opaque string ID) | Required; selected Project must resolve exactly once | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Main_WBS_ID` | `Module_ID` | Typed FK / opaque ID (string) | Required; Activity must have one Module parent | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Predecessor_ID` | `Legacy_Predecessor_Activity_ID` | Typed FK / opaque ID (string) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Legacy Activity predecessor field; normalized Schedule_Dependencies is target source of truth. |
| `Dependency_Type` | `Legacy_Dependency_Type` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current accepted keys FS/SS/FF/SF through dependency normalizer. |
| `Lag_Or_Lead_Days` | `Lag_Or_Lead_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current whole-number dependency lag/lead; target signed working days. |
| `Created_By_Email` | `Created_By_Email` | Email address / compatibility snapshot | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Updated_By_Email` | `Updated_By_Email` | Email address / compatibility snapshot | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Activity_Name` | `Activity_Name` | String/text (length and sensitivity to be specified) | Required; Activity must have one Module parent | Current writer requires nonblank. |
| `Responsible_Person` | `Responsible_Person_Text` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Descriptive text unless explicitly converted to a user assignment; do not grant permissions from this field. |
| `Activity_Weight` | `Activity_Weight` | Decimal weight (0-100 target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current nonnegative numeric validation is incomplete; target 0-100 decimal with H-DEC-02 method-specific sibling rules. |
| `Target_Quantity` | `Target_Quantity` | Non-negative decimal quantity | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current nonnegative numeric validation; target UOM-specific decimal precision and compatible-unit roll-up (H-DEC-03). |
| `Actual_Quantity` | `Actual_Quantity` | Non-negative decimal quantity | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current nonnegative numeric validation; target UOM-specific decimal precision and compatible-unit roll-up (H-DEC-03). |
| `Unit_Of_Measure` | `Unit_Of_Measure` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current free text/blank; target versioned UOM code and same-dimension conversion. |
| `Baseline_Start_Date` | `Baseline_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Finish_Date` | `Baseline_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Duration` | `Baseline_Duration_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths may derive using calendar-day helper; target integer working days using assigned Project Calendar (WBS-R-015/H-DEC-04). |
| `Forecast_Start_Date` | `Forecast_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current default from Baseline_Start_Date when omitted. |
| `Forecast_Finish_Date` | `Forecast_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current default from Baseline_Finish_Date when omitted. |
| `Actual_Start_Date` | `Actual_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Finish_Date` | `Actual_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Planned_Progress` | `Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Actual_Progress` | `Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Reported_Planned_Progress` | `Reported_Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Reported_Actual_Progress` | `Reported_Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Progress_Input_Initialized` | `Progress_Input_Initialized` | Boolean | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer sets true; internal compatibility marker. |
| `Schedule_Variance_Days` | `Schedule_Variance_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer derives from baseline finish and actual/forecast finish. |
| `Is_Critical` | `Is_Critical` | Boolean | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save path accepts payload truthiness; target must be CPM-derived, not user-controlled. |
| `Status` | `Status` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current default Not Started; readers also handle legacy Closed; target H-DEC-06. |
| `Remarks` | `Remarks` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Record_Revision` | `Record_Revision` | Integer | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Optimistic concurrency/provenance integer; positive and monotonically incremented by governed updates. |
| `Change_Set_ID` | `Change_Set_ID` | Typed FK / opaque ID (string) | Nullable provenance FK; only governed transaction may set | Governed provenance reference; immutable after approved Change Set application. |
| `Change_Request_ID` | `Change_Request_ID` | Typed FK / opaque ID (string) | Nullable provenance FK; only governed transaction may set | Governed provenance reference; immutable after approved Change Set application. |
| `Updated_By` | `Updated_By` | Actor identity snapshot (currently email/text) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Updated_At` | `Updated_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Server-generated timestamp; consistent ISO instant and timezone contract required. |

### Task — Sub_Activities (30 fields)

| Current physical field | Canonical target field | Working logical type | Requiredness / identity | Current source behavior and target rule |
|---|---|---|---|---|
| `Sub_Activity_ID` | `Task_ID` | Opaque primary ID (string) | Required; server-generated on create; immutable | Current physical Task key; canonical target Task_ID. |
| `Project_ID` | `Project_ID` | Project FK (opaque string ID) | Required; selected Project must resolve exactly once | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Main_WBS_ID` | `Module_ID` | Typed FK / opaque ID (string) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Activity_ID` | `Activity_ID` | Typed FK / opaque ID (string) | Required; Task must have one Activity parent | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Sub_Activity_Code` | `Task_Code` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current Task code; target Task_Code. |
| `Sub_Activity_Name` | `Task_Name` | String/text (length and sensitivity to be specified) | Required; Task must have one Activity parent | Current writer requires nonblank; target Task_Name. |
| `Description` | `Description` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Sequence` | `Sequence` | Integer | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current UI may omit; blank preserved; target server-managed integer per H-DEC-01. |
| `Responsible_Person` | `Responsible_Person_Text` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Descriptive text unless explicitly converted to a user assignment; do not grant permissions from this field. |
| `Unit` | `Unit_Of_Measure` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current free text/blank; target versioned UOM code and same-dimension conversion. |
| `Target_Quantity` | `Target_Quantity` | Non-negative decimal quantity | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current nonnegative numeric validation; target UOM-specific decimal precision and compatible-unit roll-up (H-DEC-03). |
| `Actual_Quantity` | `Actual_Quantity` | Non-negative decimal quantity | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current nonnegative numeric validation; target UOM-specific decimal precision and compatible-unit roll-up (H-DEC-03). |
| `Activity_Weight` | `Task_Weight` | Decimal weight (0-100 target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current Task weight field despite legacy name; canonical Task_Weight. |
| `Baseline_Start_Date` | `Baseline_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Finish_Date` | `Baseline_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Duration` | `Baseline_Duration_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths may derive using calendar-day helper; target integer working days using assigned Project Calendar (WBS-R-015/H-DEC-04). |
| `Actual_Start_Date` | `Actual_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Finish_Date` | `Actual_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Duration` | `Actual_Duration_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths may derive using calendar-day helper; target integer working days using assigned Project Calendar (WBS-R-015/H-DEC-04). |
| `Planned_Progress` | `Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Actual_Progress` | `Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Status` | `Status` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Is_Archived` | `Is_Archived` | Boolean | Required Boolean lifecycle state; new records false | Stored as sheet Boolean/string compatibility today; target strict Boolean API contract (PMS-DATA-020). |
| `Created_By` | `Created_By` | Actor identity snapshot (currently email/text) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Created_At` | `Created_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Server-generated timestamp; consistent ISO instant and timezone contract required. |
| `Updated_By` | `Updated_By` | Actor identity snapshot (currently email/text) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Updated_At` | `Updated_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Server-generated timestamp; consistent ISO instant and timezone contract required. |
| `Reported_Planned_Progress` | `Reported_Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Reported_Actual_Progress` | `Reported_Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Progress_Input_Initialized` | `Progress_Input_Initialized` | Boolean | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer sets true; internal compatibility marker. |

### Sub Task — Tasks (34 fields)

| Current physical field | Canonical target field | Working logical type | Requiredness / identity | Current source behavior and target rule |
|---|---|---|---|---|
| `Task_ID` | `Sub_Task_ID` | Opaque primary ID (string) | Required; server-generated on create; immutable | Current physical Sub Task key; canonical target Sub_Task_ID. |
| `Project_ID` | `Project_ID` | Project FK (opaque string ID) | Required; selected Project must resolve exactly once | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Parent_Type` | `Parent_Type (canonical value TASK)` | Controlled key / enum (catalogue) | Required; Sub Task must have one Task parent | Current writer requires SUB_ACTIVITY; canonical value TASK. |
| `Parent_ID` | `Parent_Task_ID` | Typed FK / opaque ID (string) | Required; Sub Task must have one Task parent | Must equal parent Task ID in Sub_Activity_ID. |
| `Main_WBS_ID` | `Module_ID` | Typed FK / opaque ID (string) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Activity_ID` | `Activity_ID` | Typed FK / opaque ID (string) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Sub_Activity_ID` | `Task_ID` | Typed FK / opaque ID (string) | Required; Sub Task must have one Task parent | Parent Task FK, not Sub Task identity. |
| `Task_Code` | `Sub_Task_Code` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current Sub Task code; target Sub_Task_Code. |
| `Task_Name` | `Sub_Task_Name` | String/text (length and sensitivity to be specified) | Required; Sub Task must have one Task parent | Current writer requires nonblank; target Sub_Task_Name. |
| `Description` | `Description` | String/text (length and sensitivity to be specified) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Sequence` | `Sequence` | Integer | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Assigned_To_User_ID` | `Assigned_To_User_ID` | User FK (opaque string ID) | Optional field today; when assigned, User_ID is authoritative | Current server accepts field but does not fully resolve active identity/assignment (WBS-R-011). |
| `Assigned_To_Email` | `Assigned_To_Email` | Email address / compatibility snapshot | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Both UI templates currently submit email only; compatibility snapshot, not authoritative identity. |
| `Unit` | `Unit_Of_Measure` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current free text/blank; target versioned UOM code and same-dimension conversion. |
| `Target_Quantity` | `Target_Quantity` | Non-negative decimal quantity | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current nonnegative numeric validation; target UOM-specific decimal precision and compatible-unit roll-up (H-DEC-03). |
| `Actual_Quantity` | `Actual_Quantity` | Non-negative decimal quantity | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current nonnegative numeric validation; target UOM-specific decimal precision and compatible-unit roll-up (H-DEC-03). |
| `Task_Weight` | `Sub_Task_Weight` | Decimal weight (0-100 target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current Sub Task weight; canonical Sub_Task_Weight. |
| `Baseline_Start_Date` | `Baseline_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Finish_Date` | `Baseline_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Baseline_Duration` | `Baseline_Duration_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths may derive using calendar-day helper; target integer working days using assigned Project Calendar (WBS-R-015/H-DEC-04). |
| `Actual_Start_Date` | `Actual_Start_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Finish_Date` | `Actual_Finish_Date` | Date-only (YYYY-MM-DD target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths trim/store strings; target strict real YYYY-MM-DD date-only with chronology validation (H-DEC-07). |
| `Actual_Duration` | `Actual_Duration_Working_Days` | Integer working days (target) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current save paths may derive using calendar-day helper; target integer working days using assigned Project Calendar (WBS-R-015/H-DEC-04). |
| `Planned_Progress` | `Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Actual_Progress` | `Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Status` | `Status` | Controlled key / enum (catalogue) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Exact field-specific writer, reader, mutability and sensitivity must be finalized in the full 771-field dictionary. |
| `Is_Archived` | `Is_Archived` | Boolean | Required Boolean lifecycle state; new records false | Stored as sheet Boolean/string compatibility today; target strict Boolean API contract (PMS-DATA-020). |
| `Created_By` | `Created_By` | Actor identity snapshot (currently email/text) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Created_At` | `Created_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Server-generated timestamp; consistent ISO instant and timezone contract required. |
| `Updated_By` | `Updated_By` | Actor identity snapshot (currently email/text) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current actor email/text snapshot; retain attribution and add stable actor User_ID in target audit contract. |
| `Updated_At` | `Updated_At` | Timestamp instant | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Server-generated timestamp; consistent ISO instant and timezone contract required. |
| `Reported_Planned_Progress` | `Reported_Planned_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Reported_Actual_Progress` | `Reported_Actual_Progress_Pct` | Decimal percentage (0-100) | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current 0-100 numeric validation; blank unknown, zero explicit; preserve reported versus derived values. |
| `Progress_Input_Initialized` | `Progress_Input_Initialized` | Boolean | Optional/conditional; exact create/update clear behavior must follow H-DEC-10 | Current writer sets true; internal compatibility marker. |

## 5. Cross-table canonical field rules

| Current source field | Canonical meaning | Rule |
|---|---|---|
| `Main_WBS_ID` | `Module_ID` | Table-aware: primary ID in Main_WBS; Module FK in Activity/Task/Sub Task |
| `Activity_ID` | `Activity_ID` | Primary ID in Activities_Schedule; Activity FK/ancestry elsewhere |
| `Sub_Activity_ID` | `Task_ID` | Primary ID in Sub_Activities; parent Task FK in Tasks; Task reference in Quality/EVM |
| `Task_ID` | `Sub_Task_ID` | Primary ID in Tasks; Sub Task reference in Quality/EVM |
| `WBS_ID` | `Module_ID` | Quality/EVM Module reference; must match resolved execution-node ancestry |
| `Parent_Type=SUB_ACTIVITY` | `Parent_Type=TASK` | Explicit compatibility value mapping; no global text replacement |
| `Parent_ID` | `Parent_Task_ID` | Must equal current Tasks.Sub_Activity_ID for Sub Task |
| `WBS_Weight` | `Module_Weight` | Current Module weight |
| `Activity_Weight` in Activities_Schedule | `Activity_Weight` | Current Activity weight |
| `Activity_Weight` in Sub_Activities | `Task_Weight` | Table-aware legacy name; this row is a Task |
| `Task_Weight` in Tasks | `Sub_Task_Weight` | Table-aware legacy name; this row is a Sub Task |
| `Unit` | `Unit_Of_Measure` | Legacy text alias; map to controlled UOM code |
| `Predecessor_ID` / `Dependency_Type` / `Lag_Or_Lead_Days` | Legacy Activity dependency fields | Normalized typed Schedule_Dependencies is the canonical relationship source |
| `Created_By` / `Updated_By` / email variants | Actor attribution | Preserve current email snapshots; target stable User_ID plus email snapshot |
| `Assigned_To_User_ID` | User identity | Authoritative assignment identity; active Project Assignment required |
| `Assigned_To_Email` | Display/legacy snapshot | Fallback only when User_ID blank and email uniquely resolves one active user/assignment |
| `WBS_Hierarchy_Depth` / `Parent_WBS_ID` | Legacy hierarchy metadata | Not configurable; fixed five-level canonical hierarchy; Parent_WBS_ID deprecated/blank |
| `Is_Critical` | Derived CPM state | Server-calculated only; not a user-controlled input |
| `Progress_Input_Initialized` | Legacy/internal initialization marker | Retain during compatibility transition; remove only after caller proof |

## 6. Source-confirmed create/update defaults and gaps

### Project
- Project_Name is required; Project_ID is generated when not supplied.
- Project_Category defaults to General; Project_Manager defaults to actor email; Project_Team and Project_Location default blank.
- Currency currently defaults to USD; Progress_Method defaults to Approved Activity Weights.
- WBS_Hierarchy_Depth currently defaults to 2 and is clamped to 1-3; target is fixed five-level hierarchy and no user-configurable depth.
- Project_Status defaults to Planning; Project_Health defaults to On Track; Priority defaults to Medium.
- Contract_Value and Approved_Budget are optional nonnegative values.
- Project Created_At currently receives a date-only `nowDate` while Updated_At receives a timestamp; reconcile PMS-DATA-019.

### Module
- Project_ID and Module_Name are required.
- Main_WBS_ID is generated; WBS_Code falls back to Module ID and is unique among active Modules within the Project when populated.
- WBS_Level is fixed to 1; WBS_Type is fixed to Module; Parent_WBS_ID is always written blank.
- Sequence currently uses `Number(payload.Sequence) || 0`; reject malformed/fractional input and adopt H-DEC-01.
- Status defaults to Not Started; Is_Archived is written false.
- Current date/duration save paths require calendar-aware replacement under H-DEC-04/H-DEC-07.

### Activity
- Project_ID, Activity_Name and one active same-Project Module parent are required.
- Activity_ID is generated; Activity has no current Sequence field. Add Sequence in canonical target under H-DEC-01.
- Forecast dates default from baseline dates when omitted.
- Reported progress fields are copied from the submitted Activity progress values; preserve them separately from calculated parent progress.
- Predecessor_ID is a legacy Activity link; normalized dependencies must become the sole canonical relation source.
- Is_Critical is currently accepted through payload truthiness; target must be server-derived CPM state.

### Task
- Project_ID, Activity_ID and Task name are required; Task ID is generated.
- Module ancestry is derived from Activity.
- Sequence may be blank in current UI; target server assigns a positive sibling sequence.
- Current legacy weight field is Activity_Weight; canonical target is Task_Weight.
- Status defaults to Not Started; Is_Archived is false; Progress_Input_Initialized is true.

### Sub Task
- Project_ID, Parent_Type=SUB_ACTIVITY and Parent_ID resolving to one Task are required; Sub Task ID is generated.
- Module/Activity/Task ancestry is derived and must match denormalized fields.
- Sequence may be blank in current UI; target server assigns a positive sibling sequence.
- Assigned_To_User_ID is authoritative; current UI sends email only, which must be corrected under WBS-R-011.
- Current legacy weight field is Task_Weight; canonical target is Sub_Task_Weight.
- Status defaults to Not Started; Is_Archived is false; Progress_Input_Initialized is true.

## 7. Decisions applied to the target dictionary

- H-DEC-01: positive integer sibling Sequence, increments of 10, server-managed, unique per immediate parent; add Sequence to Activity.
- H-DEC-02: 0-100 decimal weights; Approved Activity Weights uses relative sibling weights; Manual WBS Weights requires complete 100% sibling allocation.
- H-DEC-03: versioned UOM catalogue, UOM-specific precision and compatible-unit-only quantity roll-up.
- H-DEC-04: integer working-day durations and signed working-day lag/lead using assigned Project Calendar.
- H-DEC-05: five stable progress method keys; preserve leaf inputs; block incomplete roll-up.
- H-DEC-06: canonical execution statuses Not Started, In Progress, Completed, Delayed; Activity Closed legacy-only.
- H-DEC-07: strict date-only YYYY-MM-DD, blank unknown, chronology checks.
- H-DEC-08: User_ID for true assignments; descriptive responsible-person fields remain text unless explicitly redesigned.
- H-DEC-09: fixed five-level hierarchy; no nested Modules.
- H-DEC-10: omitted/null/empty/zero/false semantics explicit by field.
- H-DEC-11/H-DEC-12: owner-approved leaf progress and Quality node scope.

These are target recommendations under delegated PM authority; they do not authorize code or data changes.

## 8. Open field-contract items before canonical JSON generation

1. Confirm every source writer/reader and exact nullability/default/immutability for all 157 fields.
2. Decide whether Client and Project_Team remain text or become controlled relational references; do not infer.
3. Inventory all legacy Project_Health, Priority, Project_Category and execution Status values before enforcing enums.
4. Confirm actor attribution fields and migrate to stable User_ID plus email snapshot without losing audit history.
5. Define Record_Revision initialization and increment rules for all writers, not only Change Sets.
6. Complete UOM catalogue, dimension/conversion rules and field-specific precision.
7. Complete date-only, timestamp, duration, calendar and timezone contracts.
8. Confirm Progress_Input_Initialized retirement conditions.
9. Confirm baseline snapshot inclusion of archived hierarchy rows and active/inactive dependencies.
10. Complete field sensitivity and export/public visibility for every field.
11. Reconcile this 157-field hierarchy dictionary with the full 771-header dictionary before generating the authoritative JSON schema.

## 9. Readiness and safety

This is a detailed draft for the five core tables only. It does not complete the other 42 tables or all dependent fields. It is not the authoritative JSON schema and must not be used to initialize, migrate or repair a database.

No source edit, schema generation, spreadsheet write, live-data read, import, reset, trigger execution, deployment, merge or production action was performed or authorized.
