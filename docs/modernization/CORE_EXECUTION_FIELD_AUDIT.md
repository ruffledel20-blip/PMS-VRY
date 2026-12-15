# Core Execution Field and Contract Audit — Source Review

**Review scope:** source-level review of Project, Module, Activity, Task and Sub-Task save/update contracts.  
**Status:** PARTIAL SOURCE EVIDENCE — NOT AN APPROVED DATA DICTIONARY.  
**Source branch:** `modernization/control-baseline`.  
**Safety:** read-only source inspection only; no runtime, database, migration or production changes.

## 1. Confirmed table-specific behavior

| Logical entity | Current source endpoint / storage | Confirmed behavior | Still unresolved |
|---|---|---|---|
| Project | `apiCreateProject`, `apiUpdateProject`; `Projects / Project_ID` | Project_Name is required on create. Contract_Value and Approved_Budget accept blank or non-negative numeric values. Overall_Planned_Progress and Overall_Actual_Progress accept blank or 0–100. Defaults include Project_Category=General, Currency=USD, Progress_Method=Approved Activity Weights, Project_Status=Planning, Project_Health=On Track, Priority=Medium. Is_Archived is initialized FALSE. | Exact date parsing/storage contract; allowed status/health/priority domains; WBS_Hierarchy_Depth semantics; whether Project_Team is scalar or structured; field-level nullability for historical records. |
| Module | `apiSaveMainWbs`; `Main_WBS / Main_WBS_ID` | Project_ID and Module_Name are required. Module Code is required and unique among active Modules in the project. WBS_Level is always written as 1; WBS_Type as Module; Parent_WBS_ID is cleared. Sequence is coerced to a number with fallback 0. WBS_Weight accepts blank or non-negative number. Planned_Progress and Actual_Progress accept blank or 0–100. Baseline/actual duration accepts blank or non-negative number and is calculated from the corresponding date pair when omitted and both dates are present. | Canonical Module_ID generation/format; Module_Code uniqueness across archived/history; date validation and date inclusivity; weight semantics/range; whether legacy WBS metadata has historical values that must be preserved. |
| Activity | `apiSaveActivity`; `Activities_Schedule / Activity_ID` | Project_ID and Activity_Name are required. Main_WBS_ID is mandatory; the referenced Module must belong to the same project and be active. Predecessor references are same-project active Activities and self/cycle checks apply. | Complete per-field type/range/requiredness; canonical Activity.Module_ID mapping; dependency storage duplication between Predecessor_ID and Schedule_Dependencies; exact date/status/weight domains. |
| Task | `apiSaveSubActivity`; `Sub_Activities / Sub_Activity_ID` | Logical Task must resolve an immediate Activity parent through `resolveExecutionParent_('ACTIVITY', ...)`. The shared child normalizer requires Name; Sequence, Target_Quantity, Actual_Quantity, Weight, Baseline_Duration and Actual_Duration are optional non-negative numbers; Planned_Progress and Actual_Progress are optional 0–100 values. Baseline duration is derived when omitted and both baseline dates exist. Status defaults to Not Started on create. | Canonical Task_ID generation/format; whether Task weight is optional or required by each progress method; date validation; allowed status domain; uniqueness rules for Task Code. |
| Sub-Task | `apiSaveTask`; `Tasks / Task_ID` | Logical Sub-Task requires an immediate Task parent: Parent_Type must be SUB_ACTIVITY in the legacy contract. Direct Module/Activity parents are rejected. The same child normalizer applies. Assigned_To_User_ID and Assigned_To_Email are optional fields passed through the save contract. | Canonical Sub_Task_ID generation/format; canonical parent FK field; assignment consistency and whether User_ID/email must resolve; date/status/code constraints; legacy direct-parent exception handling. |

## 2. Cross-cutting field rules evidenced in source

- The common execution-child normalizer requires a non-empty Name.
- Sequence, Target_Quantity, Actual_Quantity, Weight, Baseline_Duration and Actual_Duration are accepted as optional non-negative numbers. The shared normalizer does not impose an upper bound on Weight.
- Planned_Progress and Actual_Progress are accepted as optional numbers in the inclusive range 0–100.
- Baseline_Duration is derived only when it is omitted and both baseline dates are present. Actual_Duration is resolved by the Module save endpoint from actual dates; the child normalizer itself does not validate date strings.
- Project creation writes Created_At as a date-only value and Updated_At as a timestamp. The same-named fields should not be assigned one storage format solely because their suffixes resemble each other.
- Project update deliberately excludes Project_ID, WBS_Hierarchy_Depth, Is_Archived, Created_At and Updated_At from caller-editable fields; Updated_At is system-managed.
- The current storage names and field names are legacy-source contracts. This review does not authorize a direct rename or establish the final canonical field names.

## 3. Design issues requiring disposition

1. **Project hierarchy depth:** Project creation clamps WBS_Hierarchy_Depth to 1–3 (default 2), while the agreed execution model has Project → Module → Activity → Task → Sub-Task. The meaning of this field must be clarified before retaining, renaming or removing it. Do not silently change its stored values.
2. **Module metadata:** WBS_Level=1 and WBS_Type=Module are constants written by the current save endpoint; Parent_WBS_ID is cleared. Historical values still require TEST/backup inventory before retirement.
3. **Weight semantics:** the shared execution normalizer enforces non-negative values but no upper bound. Do not assume weights are percentages or that 0–100 is the correct domain; determine each progress method's rules and preserve method-specific semantics.
4. **Date semantics:** current endpoints pass many date fields as trimmed strings and derive durations in selected paths. A canonical date-only format, validation, timezone policy and finish-date inclusivity rule must be specified consistently.
5. **Status domains:** save endpoints preserve supplied status strings with defaults; the complete status domain is workflow-specific and must be inventoried rather than globally normalized.

## 4. Impact on other work packages

- WP-01: immediate parent rules and execution field semantics must match save, restore, progress, quality, EVM and UI behavior.
- WP-02: resource/action authorization must remain separate from entity storage names; the permission module keys (for example WBS_Schedule and Schedule_Activities) need an explicit canonical resource mapping.
- WP-04: the legacy Tasks sheet collision remains a staging/mapping concern; no physical rename is safe before a complete inventory.
- WP-05/WP-06: progress, quality, EVM, reporting and schedule dependencies must consume the same canonical identifiers and preserve the distinction between execution hierarchy and Activity-based CPM.

## 5. Next review

Continue table-specific validation for Activity field rules, then reconcile field-level types/requiredness for all core entities against every reader/writer/validator. Mark unsupported claims UNCONFIRMED in the baseline dictionary. Proceed to ancillary relationship census only after core parent/ownership contracts are stable.


## Sub-Activity, Sub-Task and acceptance event field tranche — 2026-12-13

Source review of `apiSaveSubActivity`, `apiSaveTask`, `apiArchiveExecutionRecord`, `normalizeExecutionChildPayload_`, `preserveExecutionFields_`, `calculateExecutionHierarchyProgress_` and `apiRecordQualityAcceptance` supports 13 additional field classifications in `FIELD_DICTIONARY_BASELINE.csv`:

- Sub_Activities and Tasks: `Is_Archived` is a controlled boolean-like TRUE/FALSE flag defaulted FALSE on creation and changed only through archive/restore; `Created_At` is generated on creation; `Updated_At` is generated on save/archive/restore; `Reported_Planned_Progress` and `Reported_Actual_Progress` are optional validated 0–100 numeric source inputs; `Progress_Input_Initialized` is set TRUE by the writer and selects Reported_* values over legacy progress fields.
- Quality_Acceptance: `Accepted_At` is generated at acceptance-record creation using `getNowTimestamp_()`; it is event provenance, not a user-entered date.

The progress engine validates reported percentages as finite values from 0 to 100, but may derive actual progress from quantity or accepted-quantity methods instead. The classification does not assert that the underlying spreadsheet stores native typed booleans/numbers; it describes the API/domain contract. No stored values were inspected, and no application code or data was changed.


## Module field behavior review tranche — 2026-12-14

Source review of the 31 `MAIN_WBS` manifest fields was extended across `apiSaveMainWbs`, the Project schedule/overview readers, the hierarchy progress engine, active Module form/table/export projections, archive/restore and delete guards. This is source-contract evidence only; it does not approve a final physical schema or establish live historical values.

- `Main_WBS_ID` is generated on create with the `MWBS` prefix and remains the update key; the canonical target is `Module_ID`. `WBS_Code` is required, defaults to the generated ID when blank, and is checked case-insensitively for duplicates within the same Project among active Modules. Archived/history collisions are not excluded by this writer check.
- `Project_ID` and nonblank `Module_Name` are required. The referenced Project must exist and must not be archived; updates verify same-Project ownership. `Responsible_Team_Lead` is an optional free-text label, not a Users foreign key. `Description` is optional and falls back to `Module_Description` when blank; the two fields remain distinct.
- `Sequence` is written with `Number(payload.Sequence) || 0`; this does not enforce a finite non-negative integer domain. Negative and fractional numbers are not rejected by the expression, and malformed values may silently become zero. This remains within the existing core field-validation review; no duplicate finding is created here.
- `WBS_Weight` is optional and non-negative, with no general upper bound in the save endpoint. Under Manually Approved WBS Weights, each Module allocation must be 0–100 and sibling allocations total exactly 100. Under quantity-based methods, the progress engines select `Target_Quantity` instead of `WBS_Weight`.
- Baseline/actual date strings are trimmed but not strictly validated as date-only values by `apiSaveMainWbs`. Durations accept blank/non-negative values and are calculated from a complete corresponding date pair when omitted. Planned/Actual progress accept blank or 0–100; when hierarchy recalculation runs, Module progress is recomputed from immediate child records. Status defaults to Not Started but the server does not enforce the active form's closed list. `Remarks` is optional trimmed text.
- `apiGetProjectWbsAndSchedule` returns active Project-scoped Module rows; `apiGetProjectOverviewData` projects Module weight, target quantity, duration, progress and status; `index.html` consumes Module weights/progress and emits Module rows in the WBS export. Archive blocks active child records and protected references; delete invokes cross-module delete-safety validation. The full spreadsheet import remains a separate whole-database path; row-level PK/FK/ancestry preflight remains open under the existing migration finding.

### New source-confirmed aggregation defect — PMS-SCH-033

`DatabaseSchemaManifest.gs` defines no `Target_Quantity` header on `MAIN_WBS`, and `apiSaveMainWbs` does not write one. Nevertheless, `ExecutionHierarchyProgress.gs` selects `row.Target_Quantity` for every node type under Quantity-Based and Accepted Quantity-Based methods, then aggregates Project progress from Module rows. The fallback progress path in `Database.gs` also selects `item.Target_Quantity` for Module weights. `apiGetProjectOverviewData` and the active UI's Module weighting projection make the same assumption. Therefore the canonical Module level has no declared quantity basis for Project aggregation. The issue is recorded as **PMS-SCH-033 / DEP-117 / TST-SCH-008 / XWP-054**. A derived parent quantity is not approved: unlike child units must not be summed without an explicit compatibility or normalization rule.

No source code, live rows, Apps Script projects, spreadsheets, TEST or Production resources were modified or accessed. No runtime test was executed; TST-SCH-008 remains NOT_STARTED.


## Project master-record field behavior review — 2026-12-14

### Scope and evidence
Reviewed all 27 `PROJECTS / Projects` manifest and dictionary fields against `Code.gs` `apiCreateProject`, `apiUpdateProject`, `apiArchiveProject`, `apiGetProjectOverviewData`, `apiGetProjectRegisterData`, `apiGetPortfolioData`, `apiGetProjectReferenceNames`, `apiGetProjectControlsInputs`, client-safe project projection and report consumers; `Security.gs` nested request-object schemas and permission gates; `Database.gs` progress recalculation; `DatabaseSchemaManifest.gs`; and the active Project Register form and handlers in `index.html`. This is static source review only. No live Project rows, spreadsheets, TEST, Production, or Apps Script projects were accessed.

### Field behavior adjudication
- `Project_ID`: caller input is optional; blank input invokes the `PRJ`-prefixed generated-ID path. A supplied duplicate is rejected before insert. The normal update allowlist excludes Project_ID. This is the root Project identity, not a foreign key.
- `Project_Name`: trimmed and required on create. **PMS-SCH-034** records that the update request schema allows an empty string and `apiUpdateProject` does not repeat the required-name validation, so a caller can clear the name. The UI's HTML `required` attribute does not protect direct RPC callers.
- `Client`: backend/API optional, but the active Project Register input is HTML-required. No Client master table or FK validation was found.
- `Project_Description`, `Project_Category`, `Project_Manager`, `Project_Team`, `Project_Location`, and `Remarks`: trimmed free text. Category defaults to General; Project_Manager defaults to creator email. Project_Manager and Project_Team are not Users FKs. Project_Assignments is the separate access/assignment relationship; do not infer assignment from the manager label.
- `Contract_Value` and `Approved_Budget`: optional; blank allowed; nonblank values are converted to Number and must be finite/non-negative. No upper bound or currency coupling is enforced by these writers.
- `Currency`: trimmed text, defaults to USD, no ISO-code validation. Portfolio financial aggregation requires a consistent nonblank currency across included Projects before combining amounts.
- Contract/actual/forecast dates: trimmed optional strings; the Project writer does not enforce strict YYYY-MM-DD, real calendar dates, or chronology. The active UI uses date inputs. On create only, blank Forecast_Completion_Date falls back to Contract_Completion_Date; update does not repeat that fallback.
- `Progress_Method`: defaults to Approved Activity Weights. The active UI lists five methods, and `recalculateProjectProgressEngine_` accepts exactly those five. Ordinary `apiCreateProject` and `apiUpdateProject` accept any trimmed string, so an unsupported value can persist and later cause progress recalculation to throw. Recorded as **PMS-SCH-035 / DEP-119**.
- `WBS_Hierarchy_Depth`: create defaults to 2 and clamps numeric input to 1–3, but does not reject fractions; update allowlist excludes the field. Meaning remains unresolved under existing **PMS-SCH-013**; the schedule API reports a fixed hierarchy depth of 4. No historical value was inspected or normalized.
- `Overall_Planned_Progress` and `Overall_Actual_Progress`: create/update accept blank or finite 0–100. The hierarchy progress engine writes these Project roll-ups and refreshes Updated_At; later recalculation can replace caller-supplied values.
- `Project_Status`: create defaults to Planning; create/update enforce Planning, Active, On Hold, Delayed or Completed. Archive sets Archived and restore recovers the prior status from the archive audit record, falling back to Active when legacy audit evidence is absent.
- `Project_Health` and `Priority`: defaults are On Track and Medium. UI selects show fixed values, but ordinary Project create/update writers do not enforce those lists server-side.
- `Is_Archived`: stored as string FALSE/TRUE and written only by the lifecycle path. Archive and restore update this flag, Project_Status and Updated_At. Reader filtering is not entirely uniform: register/portfolio/schedule readers check both lifecycle fields, while the overview access check uses Is_Archived for its privileged-role exception. Existing lifecycle permission/archived-update issue remains **PMS-SEC-014 / DEC-013**; direct-RPC truthiness issue remains **PMS-API-006**.
- `Created_At`: generated as yyyy-MM-dd using Apps Script script timezone. `Updated_At`: generated to seconds using spreadsheet timezone and refreshed by metadata update, archive/restore and progress roll-up.

### Reader, permission, UI and migration trace
- `apiGetProjectRegisterData` requires Project_Register page access, filters by assignment for non-Administrators, applies archived visibility rules and checks visible Project_ID uniqueness; it returns Project rows.
- `apiGetPortfolioData` requires Portfolio.view and filters by assignment/global scope. Client role receives an explicit safe summary allowlist; other roles receive Project rows, with overall progress fields removed when WBS_Schedule.view is absent. Portfolio filters/search use Project_Manager, Client, Project_Status, Project_Health, Priority, Project_ID, Project_Name and Project_Location. Currency is used for cross-Project financial roll-up consistency.
- `apiGetProjectOverviewData` requires Projects.view and returns a deliberately smaller Project projection; `apiGetProjectControlsInputs` also returns a limited Project object. `apiGetProjectReferenceNames` returns Project names only when Projects.view is granted. The client summary allowlist omits Project_Description, Project_Manager, Project_Team, Project_Location, Contract_Value, Approved_Budget, Currency, Actual dates, Priority and Remarks.
- The Project Register UI uses a permanently visible form card (`index.html` project-form-card, lines 275–407) rather than a button-triggered drawer. Carry this into WP-07 UI refactor under binding **DEC-010**; do not change it in this audit tranche.
- The whole-spreadsheet import requires exact source/target header parity and stages sheet rows, but does not perform Project-specific row-level identity/requiredness/date/enum preflight. This remains within the existing migration/import integrity work; no new migration finding was duplicated.
- No user-facing Project delete endpoint was identified in the reviewed Project API surface. Project creation rollback has an internal cleanup delete path; whole-database import is a separate Administrator-only transfer operation.

### New source-confirmed findings and planned acceptance
- **PMS-SCH-034 / DEP-118:** Project_Name can be cleared by ordinary Project update despite create-time requiredness. Required behavior is nonblank Project_Name on every create/update path; rejected updates must not mutate data or append an update audit.
- **PMS-SCH-035 / DEP-119:** ordinary Project create/update does not enforce the five supported Progress_Method values although the recalculation engine does. Validate before mutation and preserve unsupported historical values for classification, not silent normalization.
- **TST-SCH-009** adds planned behavior coverage for all 27 Project fields and UI/server/reader/report/migration parity. It remains NOT_STARTED. The five UNCLASSIFIED dictionary fields are outside the Projects table and remain unchanged.

No source code, configuration, live data, TEST or Production resource was modified. No endpoint or runtime test was executed.


## Canonical Task and Sub-Task source-contract tranche — 2026-12-15

### Scope and evidence

Continued the incomplete core-entity review using the current source writers, shared normalizer, hierarchy progress calculator, archive/reference guards, active UI form and existing field dictionary. The source manifest has 30 fields for the logical Task table (currently stored in `Sub_Activities`) and 34 fields for the logical Sub-Task table (currently stored in `Tasks`). Before this tranche, 21/30 and 26/34 fields respectively remained `PARTIAL_EVIDENCE` in the dictionary; this review records source behavior but does not automatically promote every field to a final approved target definition.

### Canonical entity and parent mapping

- Logical **Task** target is `Tasks` with primary identity `Task_ID`. Current source writer `apiSaveSubActivity` stores the logical Task in the source `Sub_Activities` tab under `Sub_Activity_ID`, generates its ID through the current `SAC` prefix path, and requires an immediate Activity parent resolved from `Activity_ID`. The source also stores `Main_WBS_ID` as denormalized Module ancestry and `Project_ID` as explicit scope.
- Logical **Sub-Task** target is `Sub_Tasks` with primary identity `Sub_Task_ID`. Current source writer `apiSaveTask` stores it in the source `Tasks` tab under `Task_ID`. The writer requires the immediate parent discriminator to resolve to the logical Task (current source value `SUB_ACTIVITY`) and validates the parent through `resolveExecutionParent_`. It also stores `Sub_Activity_ID` plus denormalized `Activity_ID` and `Main_WBS_ID` ancestry.
- The target relationship contract must use canonical immediate-parent keys: `Tasks.Activity_ID → Activities.Activity_ID` and `Sub_Tasks.Task_ID → Tasks.Task_ID`. The source `Parent_Type`/`Parent_ID` polymorphic pair and duplicated ancestry columns are not target defaults. Their historical values are migration evidence only; any retained derived/snapshot field requires an explicit consumer-backed target justification.
- Project_ID is currently persisted and used by source ownership, scope checks, progress calculation and reference validation. Whether it remains a persisted target scope key or is derived from ancestry must be resolved against all consumers and query/security performance contracts; do not remove it by assumption.

### Writer and field behavior confirmed

- Both writers require a nonblank name and active, non-archived Project. Parent resolution verifies same-Project ancestry. Reparenting is guarded by cross-module reference checks.
- The shared normalizer accepts Code, Name, Description, Sequence, Responsible_Person, Assigned_To_User_ID, Assigned_To_Email, Unit, Target_Quantity, Actual_Quantity, Weight, baseline/actual dates and durations, Planned_Progress, Actual_Progress and Status.
- Sequence, quantities, weight and durations are optional when omitted/blank; supplied values are coerced to Number and must be finite and non-negative. Progress values are optional when omitted/blank and must be finite within 0–100. The helper does not enforce strict date-only syntax, date ordering, status catalogue membership, code uniqueness or assignee identity resolution.
- On create, both writers generate actor and timestamp provenance, default Status to `Not Started`, set Is_Archived false, initialize reported progress inputs, and set Progress_Input_Initialized true. Although both writers call `preserveExecutionFields_`, the intended omitted-field preservation does not work reliably: each writer constructs a normalized input object with own-properties for all mapped fields, including properties whose payload values are `undefined`; `normalizeExecutionChildPayload_` copies those own-properties, so `preserveExecutionFields_` treats omitted values as supplied and does not restore the existing values. This is a source-confirmed silent data-loss defect, now registered as PMS-SCH-038 / DEP-130.
- The progress calculator validates unique IDs and same-Project ownership for each node type, resolves immediate parent maps, checks denormalized ancestry consistency and derives parent progress from immediate children. It consumes quantity/weight/duration/progress values and accepted-quantity evidence.
- Archive guards protect active children, Progress Updates, Quality Inspections, Quality NCR, Quality Acceptance and Unified Actions references. These lifecycle/reference constraints must be represented in target FK and delete/archive rules.

### Remaining field and consumer work

The field dictionary still marks 21/30 source Task fields and 26/34 source Sub-Task fields as PARTIAL_EVIDENCE. Complete field-by-field writer/reader/validator/UI/report/export and relationship reconciliation before approving the target headers. In particular, resolve Project_ID persistence, canonical generated-ID format, business-code uniqueness, strict date and status domains, numeric bounds/precision, assignment identity semantics, and which progress fields are user inputs versus derived outputs. Existing actor, assignee, relationship, schedule and quality audits remain authoritative for their covered topics and must be reused rather than repeated.

No new finding or dependency ID was added because this tranche extends existing source-contract coverage and does not establish a separate defect beyond existing registered issues. No dictionary status was promoted without complete evidence. The five UNCLASSIFIED dictionary fields remain unchanged. No source, runtime, schema, database, TEST or Production resource was changed or accessed; no endpoint or test was executed.


## Task/Sub-Task partial-update preservation and UI parity — 2026-12-15

### Source path and root cause

The active `apiSaveSubActivity` and `apiSaveTask` writers each pass a newly constructed object literal to `normalizeExecutionChildPayload_`. The object literal includes every mapped field regardless of whether the caller supplied it. `normalizeExecutionChildPayload_` copies every own-property, including properties whose value is `undefined`. `preserveExecutionFields_` then checks whether the normalized object owns the property; because it does, the helper assumes the caller supplied it and does not restore the existing stored value. The writer subsequently serializes the undefined value as an empty cell in the record.

This means the helper's intended partial-update preservation is defeated by the shape of the object passed into it. The behavior affects both logical Task (source `Sub_Activities`) and logical Sub-Task (source `Tasks`) updates. It is not limited to the assignee FK issue already tracked under PMS-SCH-027.

### Active UI payload confirms real exposure

The active `index.html` execution-child editor submits baseline start/finish, actual progress, status, name, code, description, owner/email, weight, target/actual quantity and unit. It does not submit:

- `Assigned_To_User_ID` for the logical Sub-Task (already tracked by PMS-SCH-027/PMS-GOV-004);
- `Actual_Start_Date`, `Actual_Finish_Date`, `Actual_Duration`;
- `Planned_Progress`;
- `Sequence` as a user value (it always submits an empty string).

The writer still constructs normalized properties for the omitted fields. Consequently, an ordinary UI edit can clear existing actual dates/duration and planned progress; the stable assignee ID is also cleared as already recorded; and Sequence is explicitly overwritten with blank because the UI sends `''`. Baseline duration is recomputed from the current baseline date pair when possible and can otherwise be blanked; it is not preserved as an independent value by this UI path.

### Other field-contract observations

- The nested API schema declares `Project_ID` and the entity name required; new Sub-Task requests are separately required to provide Parent_Type and Parent_ID, and the writer permits only the immediate logical Task parent. The active UI constrains the parent selector accordingly.
- The Task/Sub-Task writer accepts optional date strings without strict date-only validation or chronology checks; this is already within PMS-SCH-014/PMS-SCH-016 and TST-SCH-012/013's broader date/status contract work. Do not create duplicate findings.
- Status defaults to `Not Started` on create and falls back to the existing Status when an update supplies blank/undefined; the current UI offers Not Started, In Progress, Completed and Delayed. Backend enum enforcement remains part of PMS-SCH-014.
- Sequence, quantity, weight and duration values are coerced to finite non-negative numbers when supplied. Planned/Actual Progress inputs are finite and constrained to 0–100 when supplied. No code uniqueness rule is enforced by these writers.
- The current source ID generator calls use `SAC` for logical Task and `TSK` for logical Sub-Task. These are source-generation details only; the canonical target ID generation policy remains open and must be aligned with DEC-001/002 and historical identity preservation, not copied automatically.
- The active UI has no explicit inputs for actual dates, actual duration, planned progress or user-controlled Sequence. Their target treatment must be decided from verified business, reporting and progress provenance requirements; do not omit them solely because this UI form does not expose them.

### Finding and acceptance

PMS-SCH-038 / DEP-130 records the omitted-field overwrite defect. TST-SCH-014 has been added to verify partial-update semantics across both writers, UI and direct API paths. Existing assignee-specific findings and date/status validation findings remain separate and are not duplicated.

No field dictionary status was promoted; the five UNCLASSIFIED fields remain unchanged. No source code, database, spreadsheet, TEST or Production resource was changed or accessed. No endpoint or test was executed.


## Task/Sub-Task consumer and lifecycle reconciliation — 2026-12-15

### Read paths

- `apiGetProjectOverviewData` returns Project-filtered active Task/Sub-Task rows when the caller has schedule visibility; rows are passed through as full records.
- `apiGetProjectWbsAndSchedule` returns active Project-filtered Activity, Task and Sub-Task rows to the WBS/Gantt workspace and builds the execution CPM summary from all three node levels.
- `apiGetGanttAndBaselines` loads active execution rows and baseline snapshots for the Gantt/report surface; baseline snapshot construction and restoration paths preserve the Task/Sub-Task row populations.
- `buildAppsScriptExecutionCpmSummary_` builds typed in-memory nodes for Activity, Task and Sub-Task and resolves ancestry, but current persisted dependency edges still use untyped raw IDs; the typed-edge design remains governed by PMS-SCH-018/019/020/023.
- Active `index.html` consumes the records in the WBS tree, Gantt, Project Overview, schedule CSV and print/export builders. The tree helper still recognizes direct Module→Sub-Task and Activity→Sub-Task source shapes even though the ordinary Sub-Task writer rejects them; this is already registered as PMS-HIE-006 and must be removed from the target UI, not retained as a target compatibility path.

### Derived progress and rollback

- `ExecutionHierarchyProgress.calculateExecutionHierarchyProgress_` requires unique IDs per entity type, same-Project ownership, immediate Activity parent for Task, immediate Task parent for Sub-Task, and consistent source ancestry. It derives hierarchy progress from child rows and quantity/weight/duration/progress inputs.
- `Database.gs recalculateProjectProgressEngine_` snapshots Task/Sub-Task rows before recalculation, applies derived progress outputs and restores snapshots if the transaction fails. Its allowlisted derived-write authorization remains governed by PMS-SEC-025/DEP-127 and the approved constrained system-effect policy.
- `apiSaveSubActivity` and `apiSaveTask` invoke progress recalculation after persistence and attempt rollback/recalculation on failure. This write-set and rollback contract must be preserved in the target service boundary.

### Cross-domain identity and lifecycle consumers

- `Governance.gs apiRecordQualityAcceptance` resolves Activity, Task and Sub-Task identities, checks Project ownership and ancestry, and stores the selected execution node in source-era fields. Target Quality Acceptance must reference canonical Activity_ID, Task_ID or Sub_Task_ID with exactly-one-node semantics; existing PMS-HIE-003/PMS-HIE-007/PMS-GOV-002 remain authoritative.
- `EVM.gs` validates optional Activity, Task and Sub-Task evidence references against the owning Project and immediate ancestry; target EVM evidence must use canonical entity IDs and preserve exact source provenance. Reuse PMS-SCH-022 and the existing EVM source-array/relationship audits.
- Archive and delete guards inspect active children, Progress Updates, Quality Inspections, Quality NCR, Quality Acceptance, Earned Value evidence, schedule dependencies and Unified Actions. The target model must distinguish live foreign keys from immutable historical snapshots and preserve the existing fail-closed ownership behavior. Existing PMS-HIE-005, PMS-SCH-020, PMS-SCH-024 and registered deletion/retention findings cover these controls; no duplicate finding was added.
- `Database.gs` contains explicit source header creators for the two source child tabs, while `DatabaseSchemaManifest.gs` separately defines their manifest headers. These duplicate schema declarations reinforce PMS-SCH-037: all such creators must be replaced by one target schema contract, not copied into target tabs.

### Target design implications

1. Canonical immediate parents remain Tasks.Activity_ID → Activities.Activity_ID and Sub_Tasks.Task_ID → Tasks.Task_ID.
2. Project_ID scope, denormalized ancestry, audit provenance and derived progress fields must each have explicit target semantics. Do not retain duplicated ancestor columns merely because current readers use them; migrate/recompute only under an approved, non-silent migration rule.
3. Quality Acceptance and EVM evidence must reference typed canonical nodes; schedule edges and baseline snapshots require versioned typed node identities under their existing audit decisions.
4. The target service must preserve transactional progress recalculation and archive/delete reference safeguards without preserving source-era names or polymorphic parent fields.
5. Existing field/status validation, assignee identity, baseline snapshot and typed schedule graph findings remain separate. This consumer pass created no duplicate audit/dependency record.

No application source, database, spreadsheet, TEST or Production resource was changed or accessed. No endpoint or test was executed.
