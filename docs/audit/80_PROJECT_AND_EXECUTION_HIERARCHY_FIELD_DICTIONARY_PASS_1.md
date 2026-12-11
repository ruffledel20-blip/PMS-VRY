# 80 — Project and Five-Level Execution Hierarchy Field Dictionary — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — canonical field-level dictionary  
**Review type:** Read-only manifest, save-path and owner-decision reconciliation  
**Status:** Draft semantic profile; not approved for schema change, data repair, migration or production use.

## 1. Scope and evidence

This pass profiles the five core entity tables:
- Projects (27 fields)
- Main_WBS (31 fields; current Module storage)
- Activities_Schedule (35 fields; Activity)
- Sub_Activities (30 fields; current Task storage)
- Tasks (34 fields; current Sub-Task storage)

Sources: DatabaseSchemaManifest.gs, Database.gs, Code.gs, ExecutionHierarchyProgress.gs, Documents 30, 43, 47–60, 62, 67, 69, 72 and 73.

The field count is a manifest inventory, not proof of live spreadsheet shape or complete semantic coverage. No live rows, formulas, Apps Script runtime, UI workflow, import or export were executed. No source or data was changed.

## 2. Canonical identity and physical storage map

| Canonical entity | Current physical sheet | Current primary key | Canonical target sheet/key |
|---|---|---|---|
| Project | Projects | Project_ID | Projects / Project_ID |
| Module | Main_WBS | Main_WBS_ID | Modules / Module_ID |
| Activity | Activities_Schedule | Activity_ID | Activities / Activity_ID |
| Task | Sub_Activities | Sub_Activity_ID | Tasks / Task_ID |
| Sub-Task | Tasks | Task_ID | Sub_Tasks / Sub_Task_ID |

**Critical compatibility rule:** current Tasks sheet stores Sub-Tasks. Sub_Activity_ID identifies Task rows in Sub_Activities; Task_ID identifies Sub-Task rows in Tasks. Never global-replace names, rename the physical Tasks sheet directly, or regenerate IDs.

Every child has exactly one immediate parent:
- Module → Project
- Activity → Module
- Task → Activity
- Sub-Task → Task

Denormalized Project/Module/Activity ancestry must agree with the immediate-parent chain. Task directly under Module and Sub-Task directly under Activity are prohibited. Preserve explicit legacy Parent_Type/Parent_ID adapters.

## 3. Projects — 27 fields

| Field(s) | Semantic type / contract direction | Status / unresolved |
|---|---|---|
| Project_ID | Opaque Project identity string; nonblank, unique, immutable | Target invariant; all child rows must resolve to this Project. |
| Project_Name | Required display/business name string | Server requires nonblank; length and uniqueness policy need complete contract. |
| Client | Client/customer display or legal-entity reference | Current server stores text; decide whether free text, controlled client ID or external reference. |
| Project_Description, Remarks | Descriptive text | Define length, null/blank and export sensitivity. |
| Project_Category | Controlled category key or descriptive text | UI/source vocabulary and legacy values need inventory. |
| Project_Manager | Current descriptive text, defaulted from creator email | Not an authorization assignment. Decide whether a future User_ID FK plus display snapshot is required. |
| Project_Team | Current team text/list representation | Define whether scalar text, JSON list or relationship to Project_Assignments; do not infer from name. |
| Project_Location | Location text | Define whether free text or structured location; no geocoding/network dependency assumed. |
| Contract_Value, Approved_Budget | Non-negative decimal money values | Must pair with Currency; define supported currency, precision and rounding. Current validation rejects negative values but coercion/scale contract remains incomplete. |
| Currency | Currency code string | Current create path defaults USD; ISO 4217 membership is not enforced. Do not silently assume USD for historical blank/mixed values. |
| Contract_Start_Date, Contract_Completion_Date, Actual_Start_Date, Forecast_Completion_Date, Actual_Completion_Date | Date-only values, target YYYY-MM-DD | UI date inputs; server does not consistently validate real calendar dates. Define blank and ordering rules. |
| Progress_Method | Controlled Project progress-method key | UI exposes five methods; server create/update does not fully enforce same registry. Exact stored keys and method-switch policy remain unresolved. |
| WBS_Hierarchy_Depth | Integer configuration, current behavior clamped to 1–3 | UI does not expose it; define fixed/optional hierarchy depth policy and strict integer parsing. |
| Overall_Planned_Progress, Overall_Actual_Progress | Percentage, API/domain scale 0–100 | Current save path validates 0–100. Define precision/rounding and distinction between reported and calculated values. |
| Project_Status | Project-specific workflow enum | Server allowlist: Planning, Active, On Hold, Delayed, Completed. Preserve exact stored keys and transition rules. |
| Project_Health | Project health enum/key | Exact allowed values and derivation versus manually assigned health need inventory. |
| Priority | Project priority enum/key | Exact values, ordering and reporting semantics need inventory. |
| Is_Archived | Boolean lifecycle flag | Require actual Boolean at API boundary; preserve soft archive/restore and child/reference protections. |
| Created_At, Updated_At | Timestamp instants | PMS-DATA-019: create path writes date-only Created_At while Updated_At is timestamp. Correct new writes only after TEST and approval; never invent historical time. |

### Project-specific controls and unresolved items
- Project create/update are lock-protected, permission-checked, field-allowlisted and audited; create has compensation for Project/creator assignment/audit failures.
- Project_Manager is not the Project assignment or application authorization source.
- Project archive is soft archive and preserves child data.
- Project edit-while-archived remains an owner policy item from Document 61.
- PMS-DATA-016/018/019/020 remain relevant; no new Project finding added.

## 4. Module — Main_WBS / 31 fields

| Field(s) | Semantic type / contract direction | Status / unresolved |
|---|---|---|
| Main_WBS_ID | Opaque Module identity string | Nonblank, unique, immutable; canonical target Module_ID. |
| Project_ID | FK to Projects.Project_ID | Required; same-Project ancestry. |
| WBS_Code | Module code string | Active Module uniqueness currently Project-scoped and case-insensitive. Define allowed characters/length. |
| WBS_Level | Integer hierarchy metadata | Current Module save writes 1; determine whether redundant fixed value or configurable. |
| WBS_Type | Controlled entity key | Current save writes Module; canonical value should be MODULE, with legacy adapter. |
| Sequence | Non-negative integer ordering field | Current Number(payload.Sequence) || 0 permits coercion/fraction and invalid-to-zero fallback (PMS-DATA-017). H-DEC-01 sequence semantics remain unresolved. |
| Parent_WBS_ID | Optional Module FK candidate | Whether nested Modules are supported or field is legacy-only remains unresolved; do not infer parent nesting. |
| Description, Module_Description | Descriptive text | Two similar fields; determine whether they are aliases, distinct descriptions or legacy compatibility fields. |
| Module_Name | Required Module display name | Save path requires nonblank; uniqueness beyond WBS_Code not established. |
| Created_By, Updated_By | Actor identity snapshot/reference | Current representation and authoritative User_ID/email mapping require full caller census. |
| Created_Date, Updated_Date | Date/timestamp candidate | Exact storage semantics and timezone require writer/formatter trace; do not infer from suffix alone. |
| Responsible_Team_Lead | Responsible person reference or display snapshot | Resolve User_ID/email/free-text semantics; do not use as authorization fallback. |
| WBS_Weight | Non-negative decimal/weight | Scale, sibling normalization, blank versus zero and progress-method interactions require business policy. |
| Baseline_Start_Date, Baseline_Finish_Date | Date-only | Strict real-date parsing, immutability and baseline relationship need definition. |
| Baseline_Duration | Duration quantity | Working/calendar-day basis, integer/fractional support and rounding unresolved. |
| Actual_Start_Date, Actual_Finish_Date | Date-only | Define whether user-entered, derived or both; enforce ordering. |
| Actual_Duration | Duration quantity | Define working/calendar-day basis and whether derived from dates. |
| Planned_Progress, Actual_Progress | Percentage 0–100 | Distinguish reported, approved and calculated values; parent roll-up must not double-count. |
| Status | Module-specific workflow key | UI options observed: Not Started, In Progress, Completed, Delayed; server lacks equivalent strict allowlist. |
| Is_Archived | Boolean lifecycle flag | Strict Boolean API boundary; preserve descendant/reference checks. |
| Remarks | Descriptive text | Define length and sensitivity. |
| Record_Revision | Positive integer optimistic revision | Change Set stale-write protection; define initial value and increment rule. |
| Change_Set_ID, Change_Request_ID | Opaque transaction/provenance references | Validate same-Project journal/request ownership; immutable provenance for applied changes. |
| Updated_At | Timestamp instant | Latest update time; separate from legacy Updated_Date until mapping is confirmed. |

## 5. Activity — Activities_Schedule / 35 fields

| Field(s) | Semantic type / contract direction | Status / unresolved |
|---|---|---|
| Activity_ID | Opaque Activity identity | Nonblank, unique, immutable. |
| Project_ID | FK to Project | Required; agrees with Module ancestry. |
| Main_WBS_ID | FK to Module | Required immediate parent; canonical target Module_ID. |
| Predecessor_ID | Optional Activity FK | Same-Project predecessor; no self-link/cycle. Legacy managed link must remain distinct from separately managed dependencies. |
| Dependency_Type | Dependency relationship enum | Observed FS, SS, FF, SF. Preserve exact keys. |
| Lag_Or_Lead_Days | Signed whole working-day offset | Current dependency validator requires whole number; confirm sign convention, bounds and calendar basis. |
| Created_By_Email, Updated_By_Email, Updated_By | Actor identity snapshots/aliases | Multiple actor fields; identify authoritative source and preserve compatibility. |
| Activity_Name | Required display/name string | Define length and uniqueness scope. |
| Responsible_Person | Person reference or display string | Resolve User_ID/email/free-text semantics; do not infer. |
| Activity_Weight | Non-negative decimal/weight | Define scale, sibling sum, null/zero and progress-method behavior. |
| Target_Quantity, Actual_Quantity | Non-negative decimal quantities | Fractional values are supported in current progress-related paths; define precision, unit and adjustment rules. |
| Unit_Of_Measure | Controlled unit key or text | Define unit catalogue, inheritance and conversion policy. |
| Baseline_Start_Date, Baseline_Finish_Date | Date-only | Strict date contract, ordering and approved-baseline semantics. |
| Forecast_Start_Date, Forecast_Finish_Date | Date-only | Forecast derivation/manual-edit semantics and ordering. |
| Actual_Start_Date, Actual_Finish_Date | Date-only | Define actual date entry and completion consistency. |
| Baseline_Duration | Duration quantity | Working-day/calendar-day basis and precision unresolved. |
| Planned_Progress, Actual_Progress | Percentage 0–100 | Calculated/reporting distinction and precision. |
| Reported_Planned_Progress, Reported_Actual_Progress | Submitted/reporting percentage 0–100 | Preserve separate from applied/calculated values and approval state. |
| Progress_Input_Initialized | Boolean state marker | Actual Boolean in API; define migration/default behavior for legacy rows. |
| Schedule_Variance_Days | Signed duration/variance | Confirm working-day basis and rounding. |
| Is_Critical | Boolean derived CPM state | Treat as derived output, not generic user-editable truth. |
| Status | Activity-specific workflow key | UI values observed: Not Started, In Progress, Completed, Delayed; readers also handle Closed. Define legacy Closed and progress-driven transitions. |
| Remarks | Descriptive text | Define length/sensitivity. |
| Record_Revision | Positive integer revision | Increment on governed Change Set update; define dedicated API behavior. |
| Change_Set_ID, Change_Request_ID | Opaque transaction/provenance references | Same-Project validated provenance. |
| Updated_At | Timestamp instant | Latest update timestamp. |

## 6. Task — Sub_Activities / 30 fields

| Field(s) | Semantic type / contract direction | Status / unresolved |
|---|---|---|
| Sub_Activity_ID | Opaque Task identity | Nonblank, unique, immutable; canonical target Task_ID. |
| Project_ID | FK to Project | Required; must agree with Activity/Module ancestry. |
| Main_WBS_ID | Denormalized Module FK | Must equal Activity.Module_ID; validate, do not trust independently. |
| Activity_ID | Immediate parent Activity FK | Required, same Project and active. |
| Sub_Activity_Code | Task code string | Canonical target Task_Code; define allowed characters and uniqueness scope. |
| Sub_Activity_Name | Task display/name string | Canonical target Task_Name; requiredness/length from save path. |
| Description | Descriptive text | Define length/sensitivity. |
| Sequence | Optional integer ordering field | UI currently omits it; save path can preserve blank. H-DEC-01 owner decision remains open. |
| Responsible_Person | Person reference or display string | Resolve identity semantics; no automatic User FK assumption. |
| Unit | Unit key/text | Define relation to Activity.Unit_Of_Measure and conversion/inheritance. |
| Target_Quantity, Actual_Quantity | Non-negative decimal quantities | Define precision, unit consistency and aggregation. |
| Activity_Weight | Non-negative decimal/weight | Legacy name; canonical Task_Weight. Define scale and sibling/parent semantics. |
| Baseline_Start_Date, Baseline_Finish_Date | Date-only | Strict real-date and ordering contract. |
| Actual_Start_Date, Actual_Finish_Date | Date-only | Define manual/derived semantics and ordering. |
| Baseline_Duration, Actual_Duration | Duration quantities | Working/calendar basis and precision unresolved. |
| Planned_Progress, Actual_Progress | Percentage 0–100 | Preserve separate from reported and parent-derived progress. |
| Status | Task-specific workflow key | Current server trims/defaults; exact allowed values and transitions require reader/UI census. |
| Is_Archived | Boolean lifecycle flag | Strict Boolean API boundary; archive blocks active Sub-Tasks and references. |
| Created_By, Updated_By | Actor identity snapshots/references | Resolve User_ID/email semantics and preserve audit attribution. |
| Created_At, Updated_At | Timestamp instants | Confirm all writers/formatters use consistent timestamp values. |
| Reported_Planned_Progress, Reported_Actual_Progress | Reported percentages | Preserve distinct from applied/calculated progress. |
| Progress_Input_Initialized | Boolean state marker | Define legacy/default semantics and API boundary. |

## 7. Sub-Task — Tasks / 34 fields

| Field(s) | Semantic type / contract direction | Status / unresolved |
|---|---|---|
| Task_ID | Opaque Sub-Task identity | Nonblank, unique, immutable; canonical target Sub_Task_ID. |
| Project_ID | FK to Project | Required; must agree with full parent chain. |
| Parent_Type | Controlled immediate-parent entity key | Current legacy value SUB_ACTIVITY means canonical Task. Use explicit adapter; do not global replace. |
| Parent_ID | Opaque immediate-parent Task FK | Must equal Sub_Activity_ID and resolve to one same-Project Task. |
| Main_WBS_ID, Activity_ID, Sub_Activity_ID | Denormalized Module/Activity/Task ancestry FKs | Must agree with Parent_Type/Parent_ID resolved Task → Activity → Module → Project chain. |
| Task_Code, Task_Name | Sub-Task code/name strings | Do not confuse with current Task identity field Task_ID; define code uniqueness and length. |
| Description | Descriptive text | Define length/sensitivity. |
| Sequence | Optional integer ordering field | Current UI omits it; preserve blank compatibility pending H-DEC-01. |
| Assigned_To_User_ID | FK to Users.User_ID | Authoritative assignee identity when populated. |
| Assigned_To_Email | Email compatibility/display snapshot | Fallback only when User_ID blank and uniquely resolved; conflict fails closed. |
| Unit | Unit key/text | Define inheritance/conversion from parent Task. |
| Target_Quantity, Actual_Quantity | Non-negative decimal quantities | Define precision, unit consistency and progress aggregation. |
| Task_Weight | Non-negative decimal/weight | Legacy name; distinct from Task entity identity. Define scale and weighting behavior. |
| Baseline_Start_Date, Baseline_Finish_Date | Date-only | Strict real-date, ordering and baseline semantics. |
| Actual_Start_Date, Actual_Finish_Date | Date-only | Define manual/derived semantics. |
| Baseline_Duration, Actual_Duration | Duration quantities | Working/calendar basis and precision unresolved. |
| Planned_Progress, Actual_Progress | Percentage 0–100 | Separate from reported and parent-derived progress. |
| Status | Sub-Task-specific workflow key | Exact enum/transition contract requires UI/report reader census. |
| Is_Archived | Boolean lifecycle flag | Strict Boolean API boundary; restore revalidates parent ancestry. |
| Created_By, Updated_By | Actor identity snapshots/references | Resolve User_ID/email semantics. |
| Created_At, Updated_At | Timestamp instants | Consistent timestamp contract. |
| Reported_Planned_Progress, Reported_Actual_Progress | Reported percentages | Preserve distinct from calculated progress. |
| Progress_Input_Initialized | Boolean state marker | Define legacy/default semantics. |

## 8. Approved policy and unresolved owner/business decisions

### Approved
- **H-DEC-11:** Team Members report at the lowest applicable execution node: Sub-Task where present, otherwise Task, otherwise Activity. Parent progress uses controlled roll-up with no double-counting; legacy Activity logs remain supported. The exact aggregation formula follows the approved Project Progress_Method and field semantics.
- **H-DEC-12:** Quality Inspection and NCR may each reference exactly one Activity, Task or Sub-Task; server validates complete ancestry and linked Inspection/NCR parity.
- **P0-D-03:** Assigned_Role is application authorization; Project_Role is the person's function within the Project.

### Still unresolved (do not guess)
- H-DEC-01: Sequence default, ordering and uniqueness semantics.
- H-DEC-02: weight scale, sibling normalization, blank versus zero.
- H-DEC-03: quantity precision, unit catalogue, inheritance and conversions.
- H-DEC-04: duration working/calendar basis and rounding.
- H-DEC-05: exact Progress_Method keys and method-switch behavior.
- H-DEC-06: Module/Activity/Task/Sub-Task status values and transitions, including Activity Closed compatibility.
- H-DEC-07: date blank/unknown policy, ordering and calendar timezone.
- H-DEC-08: Responsible_Person and Project_Manager identity versus free text.
- H-DEC-09: Module nesting and WBS_Hierarchy_Depth product rule.
- H-DEC-10: per-field blank/null/zero/false semantics.

Routine technical choices remain delegated; only material business policy is escalated when its work package is ready.

## 9. Required next dictionary work

1. Complete per-field source-line mapping for every writer/reader, including both HTML templates, Gantt, progress, reports, exports, imports, archive/restore and EVM/Quality references.
2. Reconcile exact Project and hierarchy UI option values with server stored keys and reader filters.
3. Complete status state machines, numeric/date/weight/unit semantics and parent-child roll-up contracts.
4. Map every canonical field to current storage key and compatibility adapter; preserve all IDs.
5. Add field-level sensitivity, permissions and audit rules.
6. Define unresolved business decisions and owner impact; do not mark incomplete fields Ready for TEST contract.
7. Create offline fixtures only after the dictionary contract is stable.

## 10. Disposition and safety

This pass profiles the five core tables but does not complete all field semantics or caller mapping. No field is Approved or Ready for TEST contract by this document. It does not authorize JSON generation, source edits, migration, tab/header changes, data repair or production use.

No live spreadsheet, project or execution row was inspected. No Apps Script runtime, trigger, Script Property, deployment, import, export, reset or backup action was executed. No source or data changed.
