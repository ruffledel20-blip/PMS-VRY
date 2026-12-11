# PMS-VRY Field Semantics and Data-Type Contract — Prioritized Profile

**Business hierarchy:** Project → Module → Activity → Task → Sub-Task  
**Repository:** `ruffledel20-blip/PMS-VRY`  
**Source branch:** `audit/repository-review`  
**Review type:** Read-only static source and manifest analysis  
**Status:** Draft profile; not an approved schema, validation change, or migration instruction.

## 1. Purpose and interpretation

Document 30 inventories the 47 manifest tables and their ordered headers. This document advances that inventory by profiling high-impact field families: identity, hierarchy references, dates/timestamps, numeric values, money, statuses, JSON structures, and cross-module references.

Each item is classified as one of:

- **Observed meaning:** supported by the current manifest and/or inspected source behavior.
- **Proposed canonical contract:** a recommended target rule, not yet approved.
- **Decision required:** business semantics cannot safely be inferred from the source.

A type recommendation is not proof that the current application enforces that type. The existing application may use legacy strings, numeric coercion, blank values, or multiple aliases. Compatibility adapters must translate these forms explicitly until a TEST migration is proven.

## 2. Global contract rules

| Field family | Proposed canonical contract | Current-state caution |
|---|---|---|
| Entity IDs | Opaque, nonblank strings; primary IDs unique within owning entity table. | Preserve exact existing values; do not parse, regenerate, or globally rename. |
| Foreign keys | Opaque strings resolving to exactly one record of the expected entity type and same Project where project-scoped. | Same text in two tables does not make the references interchangeable. |
| Date-only | Valid calendar date in `YYYY-MM-DD`, with no timezone conversion. | Existing sheet values may be Date objects or formatted strings; adapters need a defined storage/display boundary. |
| Timestamp | A timestamp representing an instant, preferably ISO 8601 with timezone at API boundaries. | Existing columns may be formatted spreadsheet-local strings; do not rewrite history without timezone reconciliation. |
| Integer | Finite whole number with field-specific range. | Numeric coercion currently accepts booleans in some shared paths; integer semantics are not uniform. |
| Decimal | Finite number with explicit scale, unit, range, and rounding. | Do not assume every quantity or weight is an integer. |
| Money | Decimal amount plus an explicit currency basis and rounding policy. | Some operational tables do not carry row-level currency; project base-currency assumption remains unconfirmed. |
| Percentage | Numeric percentage with field-specific scale and bounds. | Do not assume every percentage is 0–100; Team Workload UI allows 0–200. |
| Enum | Exact stored key owned by one workflow; UI label stored separately. | Keep each state machine separate and preserve historical aliases. |
| Boolean | Actual Boolean at API boundary; translate legacy Sheet values in a storage adapter. | Existing sheets use strings such as TRUE/FALSE in some fields. |
| JSON object/array | Validated, versioned JSON structure; explicit empty/null semantics. | Do not flatten JSON arrays into comma-separated strings or silently discard unknown fields. |
| Email | Normalized address string, with explicit required/optional rule. | User email, employee identity, and assigned-user identity are different concepts. |
| External ID | Opaque provider identifier with a named provider and owner. | A Drive file ID is not an application Document Record ID. |

## 3. Identity and hierarchy contract

### 3.1 Canonical entity identity

| Entity | Canonical table / primary ID | Current table / primary ID | Status |
|---|---|---|---|
| Project | `Projects.Project_ID` | `Projects.Project_ID` | Observed mapping |
| Module | `Modules.Module_ID` | `Main_WBS.Main_WBS_ID` | Target mapping proposed |
| Activity | `Activities.Activity_ID` | `Activities_Schedule.Activity_ID` | Target table proposed |
| Task | `Tasks.Task_ID` | `Sub_Activities.Sub_Activity_ID` | Target mapping proposed |
| Sub-Task | `Sub_Tasks.Sub_Task_ID` | `Tasks.Task_ID` | Target mapping proposed |

### 3.2 Parent relationships

| Child | Required immediate parent | Additional consistency references | Validation target |
|---|---|---|---|
| Module | Project | Project_ID | Parent exists; same Project |
| Activity | Module | Project_ID | Module belongs to Project and is active |
| Task | Activity | Module_ID, Project_ID | Activity belongs to Module and Project |
| Sub-Task | Task | Activity_ID, Module_ID, Project_ID | Immediate Task and all ancestry references agree |

A Task directly under a Module and a Sub-Task directly under an Activity are prohibited by the current hierarchy rules. Optional hierarchy depth does not mean an arbitrary parent type is valid.

### 3.3 Table-aware legacy key mappings

| Current table / field | Current meaning | Canonical direction |
|---|---|---|
| `Main_WBS.Main_WBS_ID` | Module identity | `Modules.Module_ID` |
| `Activities_Schedule.Main_WBS_ID` | Activity → Module | `Activities.Module_ID` |
| `Sub_Activities.Sub_Activity_ID` | Task identity | `Tasks.Task_ID` |
| `Sub_Activities.Main_WBS_ID` | Task → Module ancestry | `Tasks.Module_ID` |
| `Tasks.Task_ID` | Sub-Task identity | `Sub_Tasks.Sub_Task_ID` |
| `Tasks.Sub_Activity_ID` | Sub-Task → Task | `Sub_Tasks.Task_ID` |
| `Tasks.Activity_ID` | Sub-Task → Activity ancestry | `Sub_Tasks.Activity_ID` |
| `Tasks.Main_WBS_ID` | Sub-Task → Module ancestry | `Sub_Tasks.Module_ID` |
| Quality/EVM `WBS_ID` | Module reference in inspected resolver paths | Table-specific `Module_ID` |
| Quality/EVM `Sub_Activity_ID` | Task reference | Table-specific `Task_ID` |
| Quality/EVM `Task_ID` | Sub-Task reference | Table-specific `Sub_Task_ID` |

**Do not run global replacements** for `Task_ID`, `Sub_Activity_ID`, `Main_WBS_ID`, or `WBS_ID`.

## 4. Field profiles by semantic family

### 4.1 Project and hierarchy numeric fields

| Current field(s) | Owning records | Proposed semantic type | Confirmed behavior / unresolved decision |
|---|---|---|---|
| `WBS_Hierarchy_Depth` | Projects | Integer count | Active dashboard currently uses fixed two-tier depth; compatibility endpoint returns depth 2. Confirm whether field remains configurable or becomes derived/constant. |
| `WBS_Level`, `Sequence` | Modules / Tasks | Integer count or ordering index | Sequence-like; exact zero/one-based and uniqueness scope need caller/data verification. |
| `Baseline_Duration`, `Actual_Duration` | Module, Activity, Task | Integer working-day count only if business rules confirm | Calendar-aware schedule uses working days; do not assume calendar days. Confirm whether fractional durations are supported anywhere. |
| `Lag_Or_Lead_Days` | Activities / Schedule_Dependencies | Integer working-day offset | Dependency engine uses whole working-day lag/lead; positive/negative sign convention must remain consistent. |
| `Target_Quantity`, `Actual_Quantity`, `Accepted_Quantity` | Activity, Task, Sub-Task, Quality Acceptance | Decimal quantity + unit | Fractional support and scale depend on unit and trade; do not force integer. Quality Acceptance requires positive accepted quantity in quantity mode. |
| `WBS_Weight`, `Activity_Weight`, `Task_Weight` | Hierarchy records | Decimal weight / percentage-like allocation | Exact unit, normalization basis, sum constraints, and precision need confirmation; do not assume raw values are percentages. |
| `Planned_Progress`, `Actual_Progress`, reported progress fields | Hierarchy records | Percentage | Execution normalization has 0–100 checks in inspected paths; clarify whether stored values are 0–1 or 0–100 and preserve legacy basis. |
| `Schedule_Variance_Days` | Activities | Signed integer working-day difference | Derived schedule metric; confirm whether lead is negative and lag positive in stored/displayed values. |
| `Revision`, `Revision_Number`, `Baseline_Revision`, `Record_Revision`, `Stage_Order`, `Version` | Document, baseline, governance, calendar | Integer sequence/version | Revision/order values require integer validation; define uniqueness scope per owner and immutable revision rules. |

### 4.2 Dates and timestamps

| Current field(s) | Proposed type | Contract note |
|---|---|---|
| Project `Contract_Start_Date`, `Contract_Completion_Date`, `Actual_Start_Date`, `Forecast_Completion_Date`, `Actual_Completion_Date` | Date-only | Confirm open-ended/blank rules and chronology constraints. |
| Hierarchy `Baseline_Start_Date`, `Baseline_Finish_Date`, `Forecast_Start_Date`, `Forecast_Finish_Date`, `Actual_Start_Date`, `Actual_Finish_Date` | Date-only | Schedule calendar and project timezone determine working-day calculations; preserve baseline snapshot dates. |
| Workload `Assignment_Start_Date`, `Assignment_End_Date` | Date-only | Current save path trims strings without visible strict date/order validation. Decide whether blank boundaries are permitted and enforce end ≥ start. |
| Document `Expiry_Date` | Date-only | Explicitly distinct from transmittal/review/approval timestamps. |
| Document `Transmittal_Issued_At`, `Transmittal_Received_At`, `Submitted_At`, `Reviewed_At`, `Approved_At` | Timestamp | Preserve actor and instant; timezone-aware API contract needed. |
| Audit `Timestamp`; general `Created_At`, `Updated_At`, `Assigned_At`, `Last_Updated` | Timestamp | Existing spreadsheet-local formatting must be documented; don't assume all columns share the same serializer. |
| Quality `Inspection_Date`, `Due_Date`, EVM `Evidence_Date`, `Control_Period` | Decision required per field | Inspect whether each is a calendar date, period key, or timestamp; names alone are insufficient. |

### 4.3 Money, quantities, and percentages

| Current field(s) | Owning area | Proposed semantic type | Decision required |
|---|---|---|---|
| `Contract_Value`, `Approved_Budget` | Projects | Money | Project currency exists as `Currency`; define ISO 4217 allowlist, precision, rounding, and blank semantics. |
| `Budget_At_Completion`, `Earned_Value_Amount` | EVM | Money | Currency is explicit through `Currency_Code`; baseline/evidence currency matching already exists. |
| `Quantity`, `Unit_Cost`, `Total_Cost` | Procurement | Quantity / money | Confirm fractional quantity, unit, currency basis, rounding, and permitted adjustments between calculated and explicit total. |
| `Budget_Amount`, `Committed_Amount`, `Actual_Spend` | Financial Monitoring | Money | No row-level currency field observed; confirm project-base-currency rule before any schema change. |
| `Workload_Allocation_Pct` | Team Workload | Percentage | UI accepts 0–200 with step 1; server path visibly enforces non-negative only. Confirm 200 upper bound and integer requirement; preserve over-allocation behavior until approved. |
| `Overall_Planned_Progress`, `Overall_Actual_Progress` | Projects | Percentage | Define same scale as execution progress; validate server-side and preserve historical values. |

### 4.4 Status and controlled vocabularies

Status values belong to their own workflows. The observed server-side vocabularies in document 30 remain distinct. The following additional fields need their own table-level contracts:

| Field | Owning table | Observed UI/default values | Required follow-up |
|---|---|---|---|
| `Assignment_Status` | Project_Assignments / Team_Workload | Team Workload UI: Active, Planned, On Hold, Completed | Distinguish project access assignment from workload allocation lifecycle; inspect separate writers. |
| `Delivery_Status` | Procurement_Logistics | Pending, Ordered, In Transit, Customs / Port, Delivered | Confirm exact stored keys, historical variants, transitions, and server validation. |
| `Financial_Status` | Financial_Monitoring | On Track, Watch, Over Budget | Confirm whether this is a condition rating or workflow state; preserve independent vocabulary. |
| `Milestone_Status`, `General_Status`, `Permit_Status`, `Current_Status`, `Issue_Status` | Project Controls registries | Not fully profiled | Inventory every writer, dropdown, report, and historical value before defining allowed sets. |
| `Approval_Status` | Deliverables / general Approvals | Not fully profiled | Must not be confused with Change_Approvals stage Status. |
| `Status` | Many tables | Table-specific | Always resolve by owning table/workflow, not by field name alone. |

### 4.5 JSON and polymorphic references

| Current field(s) | Structure | Required canonical rule |
|---|---|---|
| `Snapshot_JSON` | Baseline snapshot object | Version schema; validate project and hierarchy snapshot; preserve immutable baseline basis. |
| `Definition_JSON` | Calendar definition object | Versioned, normalized, hash-verified immutable definition. |
| `Impact_Assessment_JSON` | Change Request object | Versioned structured impact assessment; preserve scope/schedule/cost/resources/risk/documents/quality dimensions. |
| `Supporting_Document_IDs_JSON`, `Evidence_Document_IDs_JSON`, `Closure_Evidence_JSON` | Arrays/objects of evidence references | Preserve array structure and order; validate exact Document_Record_ID, uniqueness, project ownership, and approval status where required. |
| `Attendees_JSON`, `Agenda_JSON`, `Decisions_JSON` | Meeting structures | Define item schemas and identity/email semantics; do not flatten to text. |
| `Time_Phased_Periods_JSON` | EVM period array | Validate date ranges, uniqueness, non-overlap, sum-to-BAC and baseline currency as already implemented. |
| `Source_Module` + `Source_Record_ID` | Unified Action polymorphic reference | Treat as inseparable typed pair; source key resolves to exact table and ID column, with same-project and archive checks. |
| `Execution_Node_Type` + `Execution_Node_ID` | Quality Acceptance polymorphic execution reference | Treat as inseparable pair; exactly one target, expected entity type, same-project ancestry. |
| `Drive_File_ID` | External Drive file reference | Keep distinct from `Document_Record_ID` and `Document_Number`. |

## 5. Cross-module reference contracts to preserve

| Relationship | Observed source meaning | Canonical contract |
|---|---|---|
| Team Workload `Assigned_Project_ID` | Owning Project | Project FK; do not confuse with `Employee_ID` or `User_ID`. |
| Team Workload `Employee_ID` | Workforce/personnel identity | Separate namespace from system account `User_ID`. |
| Quality Inspection / NCR `Activity_ID` + `WBS_ID` | Activity and Module references | Validate ancestry consistency; current static review found no visible cross-check between the two. |
| Quality Acceptance `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, `WBS_ID` | Activity, Task, Sub-Task, Module respectively | Table-aware mapping; revalidate all links during migration. |
| EVM evidence hierarchy fields | Module, Activity, Task, Sub-Task | Validate source references against exact hierarchy level and baseline/project. |
| EVM Actual Cost `Source_Financial_ID` | Financial Monitoring row | FK to `Financial_Monitoring.Financial_ID`; project and cost category must match. |
| Document `Supersedes_Document_Record_ID` | Prior revision row | Nullable self-FK; next revision lineage and approval rules preserved. |
| Change Approval `Change_Request_ID` | Parent Change Request | Must not be confused with general `Approvals.Approval_ID`. |

## 6. Unresolved business decisions — do not guess

These items block final approval of the data dictionary and/or migration contract:

1. Team Workload: confirm 0–200 maximum, integer versus fractional allocation, and whether >100% is intentionally supported.
2. Procurement: confirm quantity units, fractional quantities, unit-cost/total-cost scale, rounding mode, and whether total may include tax/freight/discount adjustments.
3. Financial Monitoring: confirm all row amounts use Project.Currency or whether mixed currency is required.
4. Project money: confirm supported ISO currency codes and decimal scale policy.
5. Hierarchy weights: define units, normalization, and whether child weights must sum to parent weight.
6. Duration: confirm every duration is working days and whether integer-only values are mandatory.
7. Progress: confirm stored scale (0–100 versus 0–1) for every table and whether reported and calculated progress intentionally coexist.
8. Workload dates: confirm blank/open-ended boundaries and required chronology.
9. Date/time fields: define date-only versus timestamp semantics and project timezone rules for every field not explicitly profiled.
10. Registry statuses: approve separate allowed values and transitions for Milestones, Deliverables, Permits, Risks, Issues, Repository, Procurement, Finance, and workload.
11. Project and module naming: confirm whether display names/codes have uniqueness constraints within a Project.
12. Empty/null semantics: define when omitted, null, empty string, and numeric zero are distinct.

## 7. Acceptance tests required before schema approval

- Every primary ID: blank, duplicate, whitespace, numeric-looking string, and exact-string preservation.
- Every FK: missing, duplicate target row, wrong entity type with same ID string, cross-project, archived parent, and inconsistent ancestry.
- Every numeric semantic type: Boolean, empty, whitespace, numeric string, fractional, negative, extreme, NaN/Infinity, and excess precision.
- Date-only and timestamps: invalid calendar dates, timezone offsets, DST boundaries, blank values, and reversed date ranges.
- Enums: exact valid key, display label submitted instead of key, unknown key, legacy alias, case variation, and illegal state transition.
- JSON: valid structure, malformed JSON, unknown version, missing required keys, duplicate references, and round-trip fidelity.
- Money: currency mismatch, precision, rounding, zero, blank, and negative values.
- Compatibility: old API payloads and stored legacy rows continue to resolve to the same business entity after adapter migration.

## 8. Implementation boundary and next step

This profile is a prioritization aid, not a complete typed dictionary for all 47 tables. Remaining work is to profile every field from its writers, readers, API schemas, forms, reports, exports, and historical data requirements. Final dictionary approval requires the business decisions in section 6 and a full TEST verification plan.

No application code, spreadsheet, Script Properties, triggers, or deployment was changed or accessed. No schema migration or data rewrite was performed.


## 9. Status vocabulary follow-up

Document [37 — Project Controls and Operational Status Vocabulary Review](37_PROJECT_CONTROLS_STATUS_VOCABULARY_REVIEW.md) records exact UI dropdown values and report aliases for Project Controls and operational records. It identifies PMS-DATA-011: the inspected shared save paths do not visibly enforce per-field server enum contracts. The document also distinguishes similarly named fields with different business meanings.
## 10. EVM reconciliation field semantics

Document 39 traces the EVM baseline, evidence, Actual Cost, period-control, approval, and calculation paths. Add explicit contracts for `Declared_EV_Evidence_Count` and `Declared_Actual_Cost_Count` as strict non-negative integers; blank values must not silently become zero and booleans must be rejected. Money amounts require strict decimal parsing, currency matching, and documented rounding/tolerance. `Currency_Code` requires a versioned supported-code allowlist, not only a three-letter regex. Date fields such as `Evidence_Date`, `Cost_Date`, `Period_Start`, `Period_End`, and `As_Of_Date` are date-only values. Existing coercion findings remain **PMS-EVM-001** and **PMS-EVM-002**; do not duplicate them.



## 11. Project creation timestamp semantic finding — PMS-DATA-019

Document 60 identifies that apiCreateProject writes date-only values to Project.Created_At and creator Project_Assignments.Assigned_At/Assignment_Date, while other writers use getNowTimestamp_() and Database.gs treats Assignment_Date as a timestamp. This is a source-level type inconsistency; no live data was inspected. Preserve historical dates without inventing times during any future migration.
