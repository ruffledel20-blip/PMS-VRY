# PMS-VRY Canonical Data Dictionary — Draft 0.1

**Business hierarchy:** Project → Module → Activity → Task → Sub-Task  
**Source reviewed:** `DatabaseSchemaManifest.gs` on `audit/repository-review`  
**Status:** Draft inventory and proposed naming contract; not approved for live migration or fresh database initialization.  
**Current storage:** Unchanged legacy schema.  
**Coverage:** All 47 manifest tables and their declared headers are inventoried below; semantic typing and relationship validation are partially mapped and require completion.

## 1. Authority and safety

This document is a draft built from the runtime manifest and the read-only audit. The runtime manifest currently states:

- Version: `2026-12-10-hierarchy-storage-alignment-pending`
- `authoritativeForFreshInitialization: false`
- Hierarchy storage alignment: `PENDING`

The referenced JSON source manifest is absent from its declared repository path. Before any initialization or migration, establish one checked-in, versioned source of truth and a free parity check. This draft does not authorize tab renaming, header changes, data rewriting, fresh initialization, import, or production changes.

## 2. Canonical hierarchy and target storage

| Entity | Canonical tab | Canonical primary ID | Current tab | Current primary ID |
|---|---|---|---|---|
| Project | `Projects` | `Project_ID` | `Projects` | `Project_ID` |
| Module | `Modules` | `Module_ID` | `Main_WBS` | `Main_WBS_ID` |
| Activity | `Activities` | `Activity_ID` | `Activities_Schedule` | `Activity_ID` |
| Task | `Tasks` | `Task_ID` | `Sub_Activities` | `Sub_Activity_ID` |
| Sub-Task | `Sub_Tasks` | `Sub_Task_ID` | `Tasks` | `Task_ID` |

**Important collision:** The current physical `Tasks` tab stores Sub-Tasks, while the canonical `Tasks` tab must store Tasks. It cannot be safely repurposed by a simple rename. Migration must stage and reconcile the new Task table, then preserve the existing Sub-Task table under a clearly documented legacy name before the canonical `Tasks` name is assigned.

## 3. Hierarchy field and ID mapping

These mappings are semantic and table-aware. They are not global string replacements.

| Current field / key | Canonical target | Meaning and scope |
|---|---|---|
| `Main_WBS_ID` | `Module_ID` | Module primary ID in the current Module table; Module FK in other tables. |
| `WBS_ID` | `Module_ID` | Only where the inspected table uses it as a Module FK (e.g. Quality Acceptance / EVM); verify per table. |
| `Related_Main_WBS_ID` | `Related_Module_ID` | Optional related Module FK in Risks, Issues, Permits. |
| `Sub_Activity_ID` | `Task_ID` | Task primary ID in current `Sub_Activities`; Task FK in current Sub-Task table and other workflows. |
| `Task_ID` | `Sub_Task_ID` | Sub-Task primary ID in current `Tasks`; do not apply this mapping to Task foreign keys. |
| `Activity_ID` | `Activity_ID` | Activity identity; retain. |
| `Project_ID` | `Project_ID` | Project identity / FK; retain. |
| `Parent_WBS_ID` | Pending | Inspect actual usage and whether Module nesting is supported before renaming or retiring. |
| `Parent_Type`, `Parent_ID` | Potentially `Parent_Entity_Type`, `Parent_Entity_ID` | Preserve as a typed reference only after confirming actual values and writer/reader behavior. |

### Target hierarchy relationships

- Module belongs to exactly one Project.
- Activity belongs to exactly one Module and Project.
- Task belongs to exactly one Activity; its Module and Project ancestry must agree with that Activity.
- Sub-Task belongs to exactly one immediate Task parent; its Activity, Module, and Project ancestry must agree with that Task.
- A Task must not be directly under a Module.
- A Sub-Task must not be directly under an Activity.
- All entity IDs are opaque strings; do not parse, increment, regenerate, or change them during migration.
- Every ID must be nonblank and unique within its entity table. Every foreign key must resolve to the correct entity type and same Project.

## 4. Entity-specific legacy API and UI mappings

| Current API / token | Actual entity | Canonical API / token direction |
|---|---|---|
| `apiSaveMainWbs()` | Module | `apiSaveModule()` |
| `apiSaveActivity()` | Activity | `apiSaveActivity()` |
| `apiSaveSubActivity()` | Task | `apiSaveTask()` |
| `apiSaveTask()` | Sub-Task | `apiSaveSubTask()` |
| Archive token `SUB_ACTIVITY` | Task | `TASK` |
| Archive token `TASK` | Sub-Task | `SUB_TASK` |
| Execution node type `SUB_ACTIVITY` | Task | `TASK` |
| Execution node type `TASK` | Sub-Task | `SUB_TASK` |

Use canonical API names for new callers. Keep legacy wrappers until every direct and indirect caller, trigger, menu, template, test, export, and integration has been migrated and verified. Existing public RPC contracts must not be removed abruptly.

## 5. Cross-module reference mapping

The same legacy field can mean different things in different tables. The mapping below records observed meanings, not a blanket replacement instruction.

| Current table / field | Current meaning | Canonical direction |
|---|---|---|
| Activities_Schedule.Main_WBS_ID | Activity → Module | Activities.Module_ID |
| Sub_Activities.Main_WBS_ID | Task → Module ancestry | Tasks.Module_ID |
| Sub_Activities.Sub_Activity_ID | Task primary ID | Tasks.Task_ID |
| Tasks.Task_ID | Sub-Task primary ID | Sub_Tasks.Sub_Task_ID |
| Tasks.Sub_Activity_ID | Sub-Task → Task FK | Sub_Tasks.Task_ID |
| Tasks.Main_WBS_ID | Sub-Task → Module ancestry | Sub_Tasks.Module_ID |
| Tasks.Activity_ID | Sub-Task → Activity ancestry | Sub_Tasks.Activity_ID |
| Milestones.Main_WBS_ID | Milestone → Module | Milestones.Module_ID |
| Deliverables.Main_WBS_ID | Deliverable → Module | Deliverables.Module_ID |
| Team_Workload.Main_WBS_ID | Workload assignment → Module | Team_Workload.Module_ID |
| Procurement_Logistics.Main_WBS_ID | Procurement → Module | Procurement_Logistics.Module_ID |
| Financial_Monitoring.Main_WBS_ID | Financial record → Module | Financial_Monitoring.Module_ID |
| Risks/Issues/Permits.Related_Main_WBS_ID | Related Module | Related_Module_ID |
| Quality_Acceptance.WBS_ID | Module FK | Module_ID |
| Quality_Acceptance.Sub_Activity_ID | Task FK | Task_ID |
| Quality_Acceptance.Task_ID | Sub-Task FK | Sub_Task_ID |
| EVM evidence / cost hierarchy fields | Module, Activity, Task, Sub-Task references according to current resolver | Table-specific Module_ID, Activity_ID, Task_ID, Sub_Task_ID |

Additional cross-module fields need a table-specific decision before canonicalization. Examples include Team Workload's `Assigned_Project_ID` (distinct from `Employee_ID` and `User_ID`), Quality Acceptance's polymorphic `Execution_Node_Type/Execution_Node_ID`, Unified Action source references, Document Register identity fields, EVM source Financial IDs, and schedule dependency predecessor/successor IDs. Preserve their business meanings.

## 6. Canonical naming conventions

These are proposed conventions for approval before implementation.

| Surface | Proposed convention | Example |
|---|---|---|
| Spreadsheet tabs / entity names | PascalCase with underscores only for multiword names | `Projects`, `Modules`, `Sub_Tasks` |
| Stored field names | Pascal_Snake_Case | `Project_ID`, `Module_ID`, `Sub_Task_ID` |
| Primary/foreign keys | Exact entity name + `_ID` | `Task_ID` always means Task identity/reference, never Sub-Task |
| Server functions | lowerCamelCase, verb + entity | `apiSaveSubTask()` |
| JavaScript variables | lowerCamelCase | `subTaskId` |
| Constants | UPPER_SNAKE_CASE | `SUB_TASK_STATUS_VALUES` |
| HTML element IDs / CSS classes | kebab-case | `sub-task-form` |
| HTML data attributes | `data-` + kebab-case | `data-sub-task-id` |
| API entity keys | stable uppercase snake case | `SUB_TASK` |
| Stored enum keys | preserve existing keys until per-workflow approval | `InProgress` remains distinct from UI label “In Progress” |
| User-facing labels | readable title case; separate from stored key | “Sub-Task” |

Do not rename generic business concepts merely because they contain the letters WBS. Rename only when the field actually identifies a Module or one of the five hierarchy entities.

## 7. Data-type contract baseline

Every field in the complete dictionary must receive a semantic type. Use these rules as the default design standard, then record approved exceptions:

| Semantic type | Required contract |
|---|---|
| Entity ID / foreign key | Opaque nonblank string; uniqueness for primary IDs; exact target entity; same-Project ownership and ancestry. |
| Free text | String; explicit max length; trim/blank policy; safe output encoding. |
| Enum | Exact stored key from the owning workflow's allowed set; separate display label; server-side validation. |
| Boolean | Actual boolean at API boundary; legacy Sheet encodings translated at storage adapter. |
| Integer count / sequence / revision | Integer; explicit minimum/maximum; reject booleans and fractional values. |
| Decimal / quantity / weight | Finite numeric; explicit unit, precision, scale, minimum/maximum, and rounding. |
| Money | Finite decimal amount; explicit currency code, scale, rounding, and blank/null semantics. |
| Percentage / progress | Finite decimal or integer per field; explicit 0–100 or approved exception such as Team Workload 0–200; unit is percent. |
| Date-only | Valid calendar date in `YYYY-MM-DD`; no implicit timezone conversion. |
| Timestamp | ISO 8601 with timezone; distinguish UTC instant from local display time. |
| Email | Normalized address string; explicit required/optional rule and validation. |
| URL / Drive ID | Correct identifier type; do not treat Drive file IDs as document numbers. |
| JSON object / array | Versioned schema; validate on write and after parse; define empty/null semantics. |

Reject coercions such as `true → 1`, `false → 0`, whitespace-only numeric strings → 0, and arbitrary strings silently mapped to default enums. Preserve numeric-string compatibility only where an explicit adapter and tests require it.

## 8. Workflow vocabularies — keep separate

The following are observed server-side values and remain separate state machines:

| Workflow | Observed stored values |
|---|---|
| Project | `Planning`, `Active`, `On Hold`, `Delayed`, `Completed` |
| Change Request | `Draft`, `Submitted`, `InReview`, `Approved`, `Rejected`, `Withdrawn` |
| Change Approval | `Pending`, `Approved`, `Rejected`, `Skipped` |
| Meeting | `Scheduled`, `Held`, `Cancelled`, `Closed` |
| Unified Action | `Open`, `InProgress`, `Blocked`, `Completed`, `Cancelled` |
| Quality Action | `Open`, `InProgress`, `ReadyForVerification`, `Verified` |
| Quality NCR | `Open`, `Containment`, `CorrectiveAction`, `Verification`, `Closed` |
| Quality Inspection | `Requested`, `Completed` |
| Quality Acceptance | `Accepted` |
| Document Register | `Draft`, `UnderReview`, `Rejected`, `Approved` |
| EVM Cost Baseline | `Draft`, `Approved` |
| EVM EV Evidence / Actual Cost / Period Control | `Submitted`, `Approved` observed |
| EVM Period Snapshot | `Calculated` |
| Escalation | `OPEN`, `ACKNOWLEDGED`, `IN_ESCALATION`, `RESOLVED` (UI); server enforcement is a finding |

Other status-like columns still require exhaustive writer/reader/dropdown/report profiling. Do not normalize mixed-case legacy values or combine state machines globally.

## 9. Full manifest header inventory

The following inventory transcribes all 47 tables and ordered headers from the current runtime manifest. It is a structural inventory, not a complete semantic data dictionary. First-column IDs are candidates only; uniqueness and primary-key enforcement must be tested.

### Users (`USERS`)

- Current ID candidate: `User_ID`
- Headers (11):
  - `User_ID`
  - `Email`
  - `Full_Name`
  - `Position`
  - `Department`
  - `Department_Or_Team`
  - `Role_Name`
  - `Role_ID`
  - `Is_Active`
  - `Created_At`
  - `Updated_At`

### Auth_Credentials (`AUTH_CREDENTIALS`)

- Current ID candidate: `Credential_ID`
- Headers (10):
  - `Credential_ID`
  - `User_ID`
  - `Username`
  - `Password_Salt`
  - `Password_Hash`
  - `Is_Active`
  - `Failed_Attempts`
  - `Locked_Until`
  - `Created_At`
  - `Updated_At`

### Auth_Sessions (`AUTH_SESSIONS`)

- Current ID candidate: `Session_ID`
- Headers (9):
  - `Session_ID`
  - `Token_Hash`
  - `User_ID`
  - `Username`
  - `Identity_Email`
  - `Auth_Method`
  - `Created_At`
  - `Expires_At`
  - `Revoked_At`

### Role_Permissions (`ROLE_PERMISSIONS`)

- Current ID candidate: `Permission_ID`
- Headers (10):
  - `Permission_ID`
  - `Role_Name`
  - `Module_Name`
  - `Can_View`
  - `Can_Create`
  - `Can_Edit`
  - `Can_Delete`
  - `Can_Approve`
  - `Can_Import`
  - `Can_Export`

### Project_Assignments (`PROJECT_ASSIGNMENTS`)

- Current ID candidate: `Assignment_ID`
- Headers (12):
  - `Assignment_ID`
  - `User_ID`
  - `User_Email`
  - `Project_ID`
  - `Project_Role`
  - `Assigned_Role`
  - `Assignment_Status`
  - `Is_Active`
  - `Assigned_By`
  - `Assigned_At`
  - `Assignment_Date`
  - `Last_Updated`

### Audit_Logs (`AUDIT_LOGS`)

- Current ID candidate: `Audit_ID`
- Headers (10):
  - `Audit_ID`
  - `Timestamp`
  - `User_Email`
  - `User_Name`
  - `Action`
  - `Module_Name`
  - `Record_ID`
  - `Previous_Value`
  - `Updated_Value`
  - `Reason_For_Change`

### System_Settings (`SYSTEM_SETTINGS`)

- Current ID candidate: `Setting_Key`
- Headers (2):
  - `Setting_Key`
  - `Setting_Value`

### Projects (`PROJECTS`)

- Current ID candidate: `Project_ID`
- Headers (27):
  - `Project_ID`
  - `Project_Name`
  - `Client`
  - `Project_Description`
  - `Project_Category`
  - `Project_Manager`
  - `Project_Team`
  - `Project_Location`
  - `Contract_Value`
  - `Approved_Budget`
  - `Currency`
  - `Contract_Start_Date`
  - `Contract_Completion_Date`
  - `Actual_Start_Date`
  - `Forecast_Completion_Date`
  - `Actual_Completion_Date`
  - `Progress_Method`
  - `WBS_Hierarchy_Depth`
  - `Overall_Planned_Progress`
  - `Overall_Actual_Progress`
  - `Project_Status`
  - `Project_Health`
  - `Priority`
  - `Is_Archived`
  - `Remarks`
  - `Created_At`
  - `Updated_At`

### Main_WBS (`MAIN_WBS`)

- Current ID candidate: `Main_WBS_ID`
- Headers (31):
  - `Main_WBS_ID`
  - `WBS_Code`
  - `WBS_Level`
  - `WBS_Type`
  - `Sequence`
  - `Parent_WBS_ID`
  - `Description`
  - `Created_By`
  - `Created_Date`
  - `Updated_By`
  - `Updated_Date`
  - `Project_ID`
  - `Module_Name`
  - `Module_Description`
  - `Responsible_Team_Lead`
  - `WBS_Weight`
  - `Baseline_Start_Date`
  - `Baseline_Finish_Date`
  - `Baseline_Duration`
  - `Actual_Start_Date`
  - `Actual_Finish_Date`
  - `Actual_Duration`
  - `Planned_Progress`
  - `Actual_Progress`
  - `Status`
  - `Is_Archived`
  - `Remarks`
  - `Record_Revision`
  - `Change_Set_ID`
  - `Change_Request_ID`
  - `Updated_At`

### Activities_Schedule (`ACTIVITIES`)

- Current ID candidate: `Activity_ID`
- Headers (35):
  - `Activity_ID`
  - `Project_ID`
  - `Main_WBS_ID`
  - `Predecessor_ID`
  - `Dependency_Type`
  - `Lag_Or_Lead_Days`
  - `Created_By_Email`
  - `Updated_By_Email`
  - `Activity_Name`
  - `Responsible_Person`
  - `Activity_Weight`
  - `Target_Quantity`
  - `Actual_Quantity`
  - `Unit_Of_Measure`
  - `Baseline_Start_Date`
  - `Baseline_Finish_Date`
  - `Baseline_Duration`
  - `Forecast_Start_Date`
  - `Forecast_Finish_Date`
  - `Actual_Start_Date`
  - `Actual_Finish_Date`
  - `Planned_Progress`
  - `Actual_Progress`
  - `Reported_Planned_Progress`
  - `Reported_Actual_Progress`
  - `Progress_Input_Initialized`
  - `Schedule_Variance_Days`
  - `Is_Critical`
  - `Status`
  - `Remarks`
  - `Record_Revision`
  - `Change_Set_ID`
  - `Change_Request_ID`
  - `Updated_By`
  - `Updated_At`

### Sub_Activities (`SUB_ACTIVITIES`)

- Current ID candidate: `Sub_Activity_ID`
- Headers (30):
  - `Sub_Activity_ID`
  - `Project_ID`
  - `Main_WBS_ID`
  - `Activity_ID`
  - `Sub_Activity_Code`
  - `Sub_Activity_Name`
  - `Description`
  - `Sequence`
  - `Responsible_Person`
  - `Unit`
  - `Target_Quantity`
  - `Actual_Quantity`
  - `Activity_Weight`
  - `Baseline_Start_Date`
  - `Baseline_Finish_Date`
  - `Baseline_Duration`
  - `Actual_Start_Date`
  - `Actual_Finish_Date`
  - `Actual_Duration`
  - `Planned_Progress`
  - `Actual_Progress`
  - `Status`
  - `Is_Archived`
  - `Created_By`
  - `Created_At`
  - `Updated_By`
  - `Updated_At`
  - `Reported_Planned_Progress`
  - `Reported_Actual_Progress`
  - `Progress_Input_Initialized`

### Tasks (`TASKS`)

- Current ID candidate: `Task_ID`
- Headers (34):
  - `Task_ID`
  - `Project_ID`
  - `Parent_Type`
  - `Parent_ID`
  - `Main_WBS_ID`
  - `Activity_ID`
  - `Sub_Activity_ID`
  - `Task_Code`
  - `Task_Name`
  - `Description`
  - `Sequence`
  - `Assigned_To_User_ID`
  - `Assigned_To_Email`
  - `Unit`
  - `Target_Quantity`
  - `Actual_Quantity`
  - `Task_Weight`
  - `Baseline_Start_Date`
  - `Baseline_Finish_Date`
  - `Baseline_Duration`
  - `Actual_Start_Date`
  - `Actual_Finish_Date`
  - `Actual_Duration`
  - `Planned_Progress`
  - `Actual_Progress`
  - `Status`
  - `Is_Archived`
  - `Created_By`
  - `Created_At`
  - `Updated_By`
  - `Updated_At`
  - `Reported_Planned_Progress`
  - `Reported_Actual_Progress`
  - `Progress_Input_Initialized`

### Schedule_Dependencies (`DEPENDENCIES`)

- Current ID candidate: `Dependency_ID`
- Headers (12):
  - `Dependency_ID`
  - `Project_ID`
  - `Predecessor_ID`
  - `Successor_ID`
  - `Dependency_Type`
  - `Lag_Or_Lead_Days`
  - `Is_Active`
  - `Created_By`
  - `Created_At`
  - `Updated_By`
  - `Updated_At`
  - `Remarks`

### Project_Baselines (`BASELINES`)

- Current ID candidate: `Baseline_ID`
- Headers (8):
  - `Baseline_ID`
  - `Project_ID`
  - `Revision_Number`
  - `Baseline_Name`
  - `Approved_By`
  - `Approved_Date`
  - `Snapshot_JSON`
  - `Remarks`

### Project_Calendars (`PROJECT_CALENDARS`)

- Current ID candidate: `Calendar_Version_ID`
- Headers (8):
  - `Calendar_Version_ID`
  - `Calendar_ID`
  - `Version`
  - `Definition_JSON`
  - `Definition_Hash`
  - `Created_By`
  - `Created_At`
  - `Change_Reason`

### Project_Calendar_Assignments (`PROJECT_CALENDAR_ASSIGNMENTS`)

- Current ID candidate: `Calendar_Assignment_ID`
- Headers (11):
  - `Calendar_Assignment_ID`
  - `Project_ID`
  - `Calendar_ID`
  - `Calendar_Version`
  - `Assignment_Version`
  - `Status`
  - `Effective_From`
  - `Effective_To`
  - `Assigned_By`
  - `Assigned_At`
  - `Supersedes_Assignment_ID`

### Change_Requests (`CHANGE_REQUESTS`)

- Current ID candidate: `Change_Request_ID`
- Headers (19):
  - `Change_Request_ID`
  - `Project_ID`
  - `Title`
  - `Description`
  - `Rationale`
  - `Status`
  - `Requested_By`
  - `Requested_At`
  - `Impact_Assessment_JSON`
  - `Supporting_Document_IDs_JSON`
  - `Source_Baseline_ID`
  - `Source_Baseline_Revision`
  - `Approved_Baseline_ID`
  - `Approved_Baseline_Revision`
  - `Decision`
  - `Decision_By`
  - `Decision_At`
  - `Created_At`
  - `Updated_At`

### Change_Approvals (`CHANGE_APPROVALS`)

- Current ID candidate: `Change_Approval_ID`
- Headers (15):
  - `Change_Approval_ID`
  - `Project_ID`
  - `Change_Request_ID`
  - `Stage_Key`
  - `Stage_Order`
  - `Required_Role`
  - `Assigned_To`
  - `Status`
  - `Decision`
  - `Decision_By`
  - `Decision_At`
  - `Comments`
  - `Delegated_From`
  - `Due_At`
  - `Skip_Reason`

### Unified_Actions (`UNIFIED_ACTIONS`)

- Current ID candidate: `Action_ID`
- Headers (20):
  - `Action_ID`
  - `Project_ID`
  - `Source_Module`
  - `Source_Record_ID`
  - `Action_Type`
  - `Title`
  - `Description`
  - `Owner_User_ID`
  - `Owner_Email`
  - `Priority`
  - `Due_Date`
  - `Status`
  - `Escalation_Level`
  - `Evidence_Document_IDs_JSON`
  - `Created_By`
  - `Created_At`
  - `Updated_By`
  - `Updated_At`
  - `Closed_By`
  - `Closed_At`

### Meetings (`MEETINGS`)

- Current ID candidate: `Meeting_ID`
- Headers (20):
  - `Meeting_ID`
  - `Project_ID`
  - `Meeting_Type`
  - `Title`
  - `Meeting_Date`
  - `Chair_Email`
  - `Attendees_JSON`
  - `Agenda_JSON`
  - `Minutes`
  - `Decisions_JSON`
  - `Status`
  - `Cancellation_Reason`
  - `Created_By`
  - `Created_At`
  - `Updated_By`
  - `Updated_At`
  - `Held_By`
  - `Held_At`
  - `Closed_By`
  - `Closed_At`

### Document_Register (`DOCUMENT_REGISTER`)

- Current ID candidate: `Document_Record_ID`
- Headers (26):
  - `Document_Record_ID`
  - `Project_ID`
  - `Document_Number`
  - `Title`
  - `Document_Type`
  - `Revision`
  - `Status`
  - `Transmittal_Number`
  - `Transmittal_Issued_By`
  - `Transmittal_Issued_At`
  - `Transmittal_Received_By`
  - `Transmittal_Received_At`
  - `Transmittal_Receipt_Comments`
  - `Reviewer_Comments`
  - `Submitted_By`
  - `Submitted_At`
  - `Reviewed_By`
  - `Reviewed_At`
  - `Approved_By`
  - `Approved_At`
  - `Expiry_Date`
  - `Drive_File_ID`
  - `Supersedes_Document_Record_ID`
  - `Created_By`
  - `Created_At`
  - `Updated_At`

### Quality_Inspections (`QUALITY_INSPECTIONS`)

- Current ID candidate: `Inspection_ID`
- Headers (14):
  - `Inspection_ID`
  - `Project_ID`
  - `Activity_ID`
  - `WBS_ID`
  - `ITP_Reference`
  - `Checklist_Revision`
  - `Inspection_Type`
  - `Requested_By`
  - `Requested_At`
  - `Inspection_Date`
  - `Inspector`
  - `Result`
  - `Evidence_Document_IDs_JSON`
  - `Status`

### Quality_NCR (`QUALITY_NCR`)

- Current ID candidate: `NCR_ID`
- Headers (16):
  - `NCR_ID`
  - `Project_ID`
  - `Inspection_ID`
  - `Activity_ID`
  - `WBS_ID`
  - `Description`
  - `Severity`
  - `Containment_Status`
  - `Root_Cause`
  - `Disposition`
  - `Status`
  - `Raised_By`
  - `Raised_At`
  - `Verified_By`
  - `Verified_At`
  - `Closure_Evidence_JSON`

### Quality_Actions (`QUALITY_ACTIONS`)

- Current ID candidate: `Quality_Action_ID`
- Headers (13):
  - `Quality_Action_ID`
  - `Project_ID`
  - `NCR_ID`
  - `Action_Type`
  - `Description`
  - `Owner_User_ID`
  - `Owner_Email`
  - `Due_Date`
  - `Status`
  - `Verification_Method`
  - `Verified_By`
  - `Verified_At`
  - `Evidence_Document_IDs_JSON`

### Quality_Acceptance (`QUALITY_ACCEPTANCE`)

- Current ID candidate: `Acceptance_ID`
- Headers (15):
  - `Acceptance_ID`
  - `Project_ID`
  - `Activity_ID`
  - `Sub_Activity_ID`
  - `Task_ID`
  - `Execution_Node_Type`
  - `Execution_Node_ID`
  - `WBS_ID`
  - `Acceptance_Type`
  - `Accepted_Quantity`
  - `Unit`
  - `Accepted_By`
  - `Accepted_At`
  - `Evidence_Document_IDs_JSON`
  - `Status`

### EVM_Cost_Baselines (`EVM_COST_BASELINES`)

- Current ID candidate: `Cost_Baseline_ID`
- Headers (16):
  - `Cost_Baseline_ID`
  - `Project_ID`
  - `Baseline_Revision`
  - `Status`
  - `Currency_Code`
  - `Budget_At_Completion`
  - `Time_Phased_Periods_JSON`
  - `Definition_Hash`
  - `Source_Change_Request_ID`
  - `Approved_By`
  - `Approved_At`
  - `Created_By`
  - `Created_At`
  - `Updated_At`
  - `Supersedes_Cost_Baseline_ID`
  - `Record_Revision`

### EVM_Earned_Value_Evidence (`EVM_EARNED_VALUE_EVIDENCE`)

- Current ID candidate: `EV_Evidence_ID`
- Headers (21):
  - `EV_Evidence_ID`
  - `Project_ID`
  - `Cost_Baseline_ID`
  - `Baseline_Revision`
  - `Activity_ID`
  - `Sub_Activity_ID`
  - `Task_ID`
  - `WBS_ID`
  - `Control_Period`
  - `Evidence_Date`
  - `Measurement_Method`
  - `Earned_Value_Amount`
  - `Currency_Code`
  - `Source_Acceptance_ID`
  - `Evidence_Document_IDs_JSON`
  - `Approval_Status`
  - `Submitted_By`
  - `Submitted_At`
  - `Approved_By`
  - `Approved_At`
  - `Record_Revision`

### EVM_Actual_Costs (`EVM_ACTUAL_COSTS`)

- Current ID candidate: `Actual_Cost_ID`
- Headers (18):
  - `Actual_Cost_ID`
  - `Project_ID`
  - `Cost_Baseline_ID`
  - `Baseline_Revision`
  - `Cost_Date`
  - `Control_Period`
  - `Cost_Category`
  - `Description`
  - `Actual_Cost_Amount`
  - `Currency_Code`
  - `Source_Financial_ID`
  - `Evidence_Document_IDs_JSON`
  - `Approval_Status`
  - `Submitted_By`
  - `Submitted_At`
  - `Approved_By`
  - `Approved_At`
  - `Record_Revision`

### EVM_Period_Snapshots (`EVM_PERIOD_SNAPSHOTS`)

- Current ID candidate: `EVM_Period_ID`
- Headers (28):
  - `EVM_Period_ID`
  - `Project_ID`
  - `Cost_Baseline_ID`
  - `Baseline_Revision`
  - `Control_Period`
  - `Period_Start`
  - `Period_End`
  - `As_Of_Date`
  - `Measurement_Method`
  - `Metric_Basis`
  - `Earned_Value_Evidence_IDs_JSON`
  - `Actual_Cost_Record_IDs_JSON`
  - `Currency_Code`
  - `Planned_Value`
  - `Earned_Value`
  - `Actual_Cost`
  - `Schedule_Variance`
  - `Cost_Variance`
  - `Schedule_Performance_Index`
  - `Cost_Performance_Index`
  - `Estimate_At_Completion`
  - `Estimate_To_Complete`
  - `Variance_At_Completion`
  - `Forecast_Method`
  - `Status`
  - `Calculated_By`
  - `Calculated_At`
  - `Record_Revision`

### EVM_Period_Controls (`EVM_PERIOD_CONTROLS`)

- Current ID candidate: `EVM_Control_ID`
- Headers (22):
  - `EVM_Control_ID`
  - `Project_ID`
  - `Cost_Baseline_ID`
  - `Baseline_Revision`
  - `Control_Period`
  - `Period_Start`
  - `Period_End`
  - `As_Of_Date`
  - `Currency_Code`
  - `Measurement_Method`
  - `Declared_EV_Evidence_Count`
  - `Declared_Earned_Value_Total`
  - `Declared_Actual_Cost_Count`
  - `Declared_Actual_Cost_Total`
  - `Reconciliation_Note`
  - `Evidence_Document_IDs_JSON`
  - `Status`
  - `Submitted_By`
  - `Submitted_At`
  - `Approved_By`
  - `Approved_At`
  - `Record_Revision`

### Change_Set_Journal (`CHANGE_SET_JOURNAL`)

- Current ID candidate: `Change_Set_ID`
- Headers (17):
  - `Change_Set_ID`
  - `Project_ID`
  - `Change_Request_ID`
  - `Actor_ID`
  - `Status`
  - `Operations_JSON`
  - `Request_Fingerprint`
  - `Failure_Message`
  - `Rollback_Errors_JSON`
  - `Created_At`
  - `Updated_At`
  - `Before_Images_Hash`
  - `Reconciliation_Outcome`
  - `Reconciliation_Evidence_Hash`
  - `Reconciliation_Previous_Status`
  - `Reconciled_By`
  - `Reconciled_At`

### API_Request_Ledger (`API_REQUEST_LEDGER`)

- Current ID candidate: `Request_ID`
- Headers (13):
  - `Request_ID`
  - `Scope_Key`
  - `Endpoint`
  - `Actor_ID`
  - `Project_ID`
  - `Idempotency_Key`
  - `Payload_Fingerprint`
  - `Status`
  - `Response_JSON`
  - `Created_At`
  - `Updated_At`
  - `Expires_At`
  - `Failure_Message`

### Progress_Updates (`PROGRESS_UPDATES`)

- Current ID candidate: `Log_ID`
- Headers (12):
  - `Log_ID`
  - `Project_ID`
  - `Main_WBS_ID`
  - `Activity_ID`
  - `Log_Date`
  - `Quantity_Accomplished`
  - `Reported_Progress_Pct`
  - `Submitted_By`
  - `Submitted_By_Email`
  - `Approval_Status`
  - `Approved_By`
  - `Notes`

### Milestones (`MILESTONES`)

- Current ID candidate: `Milestone_ID`
- Headers (11):
  - `Milestone_ID`
  - `Project_ID`
  - `Main_WBS_ID`
  - `Milestone_Name`
  - `Responsible_Person`
  - `Milestone_Status`
  - `Baseline_Date`
  - `Forecast_Date`
  - `Actual_Date`
  - `Description`
  - `Remarks`

### Deliverables (`DELIVERABLES`)

- Current ID candidate: `Deliverable_ID`
- Headers (13):
  - `Deliverable_ID`
  - `Project_ID`
  - `Main_WBS_ID`
  - `Deliverable_Description`
  - `Responsible_Person`
  - `Revision_Number`
  - `Internal_Submission_Date`
  - `Client_Submission_Date`
  - `Actual_Submission_Date`
  - `Approval_Status`
  - `General_Status`
  - `Priority`
  - `Remarks`

### Permits (`PERMITS`)

- Current ID candidate: `Permit_ID`
- Headers (16):
  - `Permit_ID`
  - `Project_ID`
  - `Related_Main_WBS_ID`
  - `Permit_Name`
  - `Permit_Category`
  - `Government_Agency`
  - `Responsible_Person`
  - `Permit_Status`
  - `Submission_Date`
  - `Expected_Approval_Date`
  - `Actual_Approval_Date`
  - `Validity_Start_Date`
  - `Expiration_Date`
  - `Required_Documents`
  - `Pending_Requirements`
  - `Remarks`

### Risks (`RISKS`)

- Current ID candidate: `Risk_ID`
- Headers (20):
  - `Risk_ID`
  - `Project_ID`
  - `Related_Main_WBS_ID`
  - `Risk_Description`
  - `Risk_Cause`
  - `Potential_Impact`
  - `Probability`
  - `Impact_Level`
  - `Risk_Rating`
  - `Risk_Owner`
  - `Target_Resolution_Date`
  - `Current_Status`
  - `Mitigation_Plan`
  - `Contingency_Plan`
  - `Remarks`
  - `Record_Revision`
  - `Change_Set_ID`
  - `Change_Request_ID`
  - `Updated_By`
  - `Updated_At`

### Issues (`ISSUES`)

- Current ID candidate: `Issue_ID`
- Headers (14):
  - `Issue_ID`
  - `Project_ID`
  - `Related_Main_WBS_ID`
  - `Issue_Subject`
  - `Issue_Description`
  - `Impact`
  - `Responsible_Person`
  - `Priority`
  - `Due_Date`
  - `Resolution_Date`
  - `Issue_Status`
  - `Course_Of_Action`
  - `Corrective_Action`
  - `Remarks`

### Repository_Links (`REPOSITORY`)

- Current ID candidate: `Repository_ID`
- Headers (10):
  - `Repository_ID`
  - `Project_ID`
  - `Related_Main_WBS_ID`
  - `Repository_Name`
  - `Cloud_Storage_Provider`
  - `Access_Classification`
  - `Repository_URL`
  - `Responsible_Person`
  - `Description`
  - `Remarks`

### Weekly_Reports (`WEEKLY_REPORTS`)

- Current ID candidate: `Report_ID`
- Headers (25):
  - `Report_ID`
  - `Project_ID`
  - `Reporting_Week`
  - `Reporting_Period`
  - `Main_WBS_ID`
  - `Ongoing_Activities`
  - `Accomplishments`
  - `Pending_Activities`
  - `Issues_Encountered`
  - `Mitigation_Measures`
  - `Next_Steps`
  - `Responsible_Team_Lead`
  - `Overall_Planned_Progress`
  - `Overall_Actual_Progress`
  - `Management_Support_Needed`
  - `Project_Status`
  - `Key_Accomplishments`
  - `Activities_Completed`
  - `Planned_Activities`
  - `Major_Concerns`
  - `Risks_and_Issues`
  - `Management_Attention_Required`
  - `Submitted_By`
  - `Submission_Date`
  - `Remarks`

### Team_Workload (`TEAM_WORKLOAD`)

- Current ID candidate: `Assignment_ID`
- Headers (19):
  - `Assignment_ID`
  - `Employee_ID`
  - `Employee_Name`
  - `Position`
  - `Department_Or_Team`
  - `Main_Scope_Of_Responsibility`
  - `Supporting_Scope`
  - `Assigned_Project_ID`
  - `Main_WBS_ID`
  - `Assignment_Start_Date`
  - `Assignment_End_Date`
  - `Workload_Allocation_Pct`
  - `Assignment_Status`
  - `Project_Manager_Remarks`
  - `Record_Revision`
  - `Change_Set_ID`
  - `Change_Request_ID`
  - `Updated_By`
  - `Updated_At`

### Approvals (`APPROVALS`)

- Current ID candidate: `Approval_ID`
- Headers (14):
  - `Approval_ID`
  - `Project_ID`
  - `Related_Main_WBS_ID`
  - `Approval_Category`
  - `Approval_Description`
  - `Requesting_Person`
  - `Approving_Person_Or_Authority`
  - `Submission_Date`
  - `Required_Approval_Date`
  - `Actual_Approval_Date`
  - `Approval_Status`
  - `Priority`
  - `Pending_Requirements`
  - `Remarks`

### Procurement_Logistics (`PROCUREMENT`)

- Current ID candidate: `Procurement_ID`
- Headers (12):
  - `Procurement_ID`
  - `Project_ID`
  - `Main_WBS_ID`
  - `PO_Or_Reference`
  - `Item_Description`
  - `Vendor_Or_Carrier`
  - `Quantity`
  - `Unit_Cost`
  - `Total_Cost`
  - `Expected_Delivery_Date`
  - `Delivery_Status`
  - `Remarks`

### Financial_Monitoring (`FINANCIAL`)

- Current ID candidate: `Financial_ID`
- Headers (15):
  - `Financial_ID`
  - `Project_ID`
  - `Main_WBS_ID`
  - `Cost_Category`
  - `Line_Item_Description`
  - `Budget_Amount`
  - `Committed_Amount`
  - `Actual_Spend`
  - `Financial_Status`
  - `Remarks`
  - `Record_Revision`
  - `Change_Set_ID`
  - `Change_Request_ID`
  - `Updated_By`
  - `Updated_At`

### PMO_Snapshots (`PMO_SNAPSHOTS`)

- Current ID candidate: `Snapshot_ID`
- Headers (13):
  - `Snapshot_ID`
  - `Project_ID`
  - `Label`
  - `Captured_By`
  - `Captured_At`
  - `Total_Budget`
  - `Total_Committed`
  - `Total_Actual`
  - `Budget_Variance`
  - `Open_Escalations`
  - `Overdue_Items`
  - `High_Alerts`
  - `Notes`

### Client_Presentations (`CLIENT_PRESENTATIONS`)

- Current ID candidate: `Deck_ID`
- Headers (13):
  - `Deck_ID`
  - `Project_ID`
  - `Deck_Title`
  - `Focus_Scope`
  - `Selected_WBS_JSON`
  - `Audience_Tone`
  - `Custom_Prompt`
  - `Deck_JSON`
  - `Share_Token`
  - `Created_By`
  - `Created_At`
  - `Updated_At`
  - `Status`

### Escalations (`ESCALATIONS`)

- Current ID candidate: `Escalation_ID`
- Headers (11):
  - `Escalation_ID`
  - `Project_ID`
  - `Source_Type`
  - `Severity`
  - `Title`
  - `Owner_Email`
  - `Status`
  - `Notes`
  - `Created_By`
  - `Created_At`
  - `Updated_At`


## 10. Remaining dictionary completion work

For every header above, add: business definition; owning entity/module; semantic type; required/optional; nullable/blank/default policy; range/format/precision/unit/timezone; allowed values; primary/foreign key and ancestry; reader/writer/API/UI/report/export references; legacy alias; validation helper; and test cases.

The manifest currently has 47 tables while the central DB registry has 44 entries. `PMO_Snapshots`, `Client_Presentations`, and `Escalations` are handled by dedicated phase-specific resolvers and must remain explicit exceptions unless registry consolidation is proven behavior-equivalent.

## 11. Approval gates

Before implementation, the user/business owner must approve:
1. Canonical tab names and ID names above.
2. Entity field mappings and any fields retained as legacy aliases.
3. Workflow-specific status values and transition rules.
4. Numeric, date, currency, quantity, and percentage precision/range rules.
5. Treatment of optional hierarchy levels and historical malformed references.
6. Compatibility duration and final retirement conditions for legacy APIs/fields.

**No application source, spreadsheet, live data, Script Property, trigger, or deployment was changed.**


## 11. Prioritized field-semantic profile

Document [36 — Field Semantics and Data-Type Contract Profile](36_FIELD_SEMANTICS_AND_DATA_TYPE_CONTRACT_PROFILE.md) extends this structural inventory with table-aware identity mappings, numeric/date/money/percentage/enum/JSON contracts, cross-module relationships, and explicit unresolved business decisions. It distinguishes observed source behavior from proposed canonical rules and does not approve schema changes.

The field profile is still prioritized rather than exhaustive across all 47 tables. In particular, workload allocation, procurement units/rounding, project currency policy, hierarchy weights, progress scale, and per-table status vocabularies require business confirmation or deeper source/data profiling.


## 12. Status vocabulary profile

See [37 — Project Controls and Operational Status Vocabulary Review](37_PROJECT_CONTROLS_STATUS_VOCABULARY_REVIEW.md) for exact UI option strings, server/report compatibility comparisons, and the table-specific enum validation gap tracked as PMS-DATA-011. The profile preserves the distinction between Deliverables General_Status and Approval_Status, general Approvals and Change_Approvals, and Project_Assignments versus Team_Workload Assignment_Status.


## 13. Quality metadata and severity contract

See [38 — Quality Metadata and Severity Contract Review](38_QUALITY_METADATA_AND_SEVERITY_CONTRACT_REVIEW.md). The observed NCR Severity UI values are `Minor`, `Major`, and `Critical`, while the inspected server save path currently accepts generic text. Treat the intended vocabulary as provisional until the business owner confirms it and historical values/readers are inventoried. `Inspection_Type` and `Action_Type` are required free-text fields in the inspected form and server paths; do not infer controlled enums from their placeholders. Track the server-side validation gap as **PMS-DATA-012**.


## 14. Schedule calendar and EVM field profile

See [39 — Schedule Calendar and EVM Reconciliation Deep Review](39_SCHEDULE_CALENDAR_AND_EVM_RECONCILIATION_REVIEW.md). The dictionary must explicitly define calendar weekday numbers, hours-per-day, holidays, exceptions, timezone, effective-date timezone, immutable calendar version identity, and assignment-version semantics. For EVM, define money, supported currency, date-only period boundaries, integer declaration counts, baseline/record revisions, versioned time-phased JSON, ratio precision, and null behavior for zero denominators. Existing strict-parser and currency findings are PMS-EVM-001 and PMS-EVM-002; do not duplicate them.


## 15. Daily Progress Log field contract

See [40 — Daily Progress Log Data and Approval Contract Review](40_DAILY_PROGRESS_LOG_DATA_AND_APPROVAL_REVIEW.md). `Progress_Updates.Log_Date` is a date-only value and requires strict server-side validation as a real `YYYY-MM-DD` date (PMS-DATA-013). `Main_WBS_ID` is a legacy Module foreign key; `Activity_ID` is an Activity foreign key; both are project-scoped and immutable after creation. `Quantity_Accomplished` is a fractional non-negative quantity (UI step 0.01), but its unit inheritance and aggregation rules need business confirmation. `Reported_Progress_Pct` is a 0–100 percentage. Preserve Submitted/Approved/Rejected review semantics and reviewer-controlled schedule synchronization.


## 16. Repository, PMO Snapshot, Escalation, and Client Presentation contracts

See [41 — Repository Links, PMO Snapshots, Escalations, and Client Presentation Review](41_REPOSITORY_PMO_SNAPSHOT_ESCALATION_PRESENTATION_REVIEW.md).

- Repository_Links.Related_Main_WBS_ID is a legacy Module foreign key. Repository_URL is a validated HTTP(S) URI. Cloud_Storage_Provider and Access_Classification are controlled vocabularies; whether Access_Classification enforces application visibility is an owner decision, not an established control.
- PMO_Snapshots money values require a documented currency basis before cross-project/portfolio aggregation; snapshot counts are non-negative integers. PORTFOLIO/blank Project_ID rows are restricted by PMS-SEC-001 to global viewers.
- Escalations.Source_Type, Severity, and Status form an independent workflow vocabulary/state machine (PMS-ESC-001); do not reuse another module's Status enum.
- Client_Presentations.Share_Token is a bearer secret. Deck_JSON and Selected_WBS_JSON are versioned JSON contracts. Public deck responses must continue excluding raw metrics and speaker notes. PMS-SEC-002 requires an explicit share-token access policy.
- Gemini generation must remain behind both explicit Script Property gates and disabled by default under the zero-cost requirement.


## 17. Weekly Reports, Meetings, Project Approvals, and Document Control

See [42 — Weekly Reports, Meetings, Project Approvals, and Document Control Review](42_WEEKLY_REPORTS_MEETINGS_APPROVALS_DOCUMENT_CONTROL_REVIEW.md).

- Weekly_Reports.Reporting_Week is currently free text; define an approved week-year key. Reporting_Period is currently free text; define strict date-only start/end semantics and whether both values must agree. Define duplicate/overlap and Project-versus-Module uniqueness rules (PMS-WKR-001).
- Weekly_Reports.Submitted_By and Submission_Date are overwritten on every edit. Decide whether these fields represent original submission or last update; keep audit metadata distinct.
- Meetings.Meeting_Date is a strict date-only value. Meeting attendees are currently text entries in JSON (names/emails), not necessarily project-user identities. Agenda_JSON and Decisions_JSON are JSON objects. No time-of-day/timezone field is stored.
- General `Approvals.Approval_ID` and `Change_Approvals.Change_Approval_ID` are distinct record identities and purposes. Do not merge them; use explicit canonical relationship keys.
- Document_Register.Drive_File_ID is an external Google Drive file identifier, not a Document_Record_ID and not proof of file access. Document revision rejection behavior remains governed by PMS-DOC-002.


## 18. Dictionary completion register

Document [43 — Canonical Data Dictionary Field-Coverage Register and Completion Plan](43_CANONICAL_DATA_DICTIONARY_FIELD_COVERAGE_REGISTER.md) is the authoritative work register for completing the field-level semantics across the 47 manifest tables and 771 declared headers. The manifest proves header inventory only; every field still requires definition, semantic type, blank/null/default policy, range/precision/unit/currency/timezone/enum contract, relationships, permissions, writer/reader/export map, compatibility alias, and acceptance tests. The register records domain group, coverage state, decision gates, and P0/P1/P2 completion order. It does not approve migration.

## 19. API gateway and mutation retry policy

Document [44 — API Gateway Contract Parity and Mutation Retry Policy Census](44_API_GATEWAY_CONTRACT_PARITY_AND_MUTATION_RETRY_POLICY_CENSUS.md) records the current static counts and explicit exception policy. Request and response schemas are not a substitute for field-specific semantic validation. Durable idempotency is opt-in and must not be confused with universal exactly-once execution. Keep bespoke domain replay, artifact creation, email, user administration, and destructive import behavior separate.


## 20. Project Register and creation timestamp contract — Document 60

Document 60 maps Project Register UI fields to apiCreateProject/apiUpdateProject and records a new source-level finding PMS-DATA-019. apiCreateProject uses date-only nowDate for Projects.Created_At and Project_Assignments.Assigned_At/Assignment_Date, while Updated_At/Last_Updated are timestamps. Other assignment writers and legacy migration use getNowTimestamp_() for Assigned_At and Assignment_Date. Database.gs explicitly formats Assignment_Date as a timestamp. This is inconsistent precision for timestamp-semantic fields; no live rows were inspected. Do not invent historical time values during any future repair.
