# Task and Sub-Task Consumer and Persistence Audit

**Programme:** PMS-VRY Comprehensive Modernization Programme  
**Work package:** WP-03 (primary), WP-01/WP-05/WP-06/WP-07 (consumer impacts)  
**Status:** AUDITING — evidence-backed target-contract recommendations; not a schema approval  
**Branch reviewed:** `modernization/control-baseline`  
**Review date:** 2026-12-15

## 1. Governing target

The approved target hierarchy is **Project → Module → Activity → Task → Sub-Task**. The binding physical targets remain:

| Entity | Target tab | Primary ID | Canonical immediate parent |
|---|---|---|---|
| Task | `Tasks` | `Task_ID` | `Activity_ID` → `Activities.Activity_ID` |
| Sub-Task | `Sub_Tasks` | `Sub_Task_ID` | `Task_ID` → `Tasks.Task_ID` |

Source-era entity/table/field names in this audit are identifiers used only to locate current source behavior. They are not proposed target names, aliases, compatibility columns, or retained structures.

## 2. Source evidence and consumer map

### 2.1 Writers and identity

- `apiSaveSubActivity` creates/updates the logical Task, resolves its Activity parent and derives Module ancestry. It writes an explicit Project owner and the resolved ancestry into the row. Its generated source ID is not an approved target ID policy.
- `apiSaveTask` creates/updates the logical Sub-Task, requires an immediate logical Task parent, resolves the full ancestry, and writes Project ownership plus the resolved ancestor references. Direct Module or Activity parents are rejected by this writer.
- Both writers build complete normalized objects from payload properties, then use own-property-based preservation. This is the already-registered partial-update defect **PMS-SCH-038**; it is not duplicated here.
- Stable assignee identity loss is already tracked under **PMS-SCH-027 / PMS-GOV-004**. No duplicate finding is created.

### 2.2 Project ownership and scope

Both project WBS/schedule and Project overview readers select Task and Sub-Task rows by their persisted Project owner field before returning them. The progress rollback and hierarchy ownership checks also verify that child rows belong to the same Project as the parent records. This is used as a security/scope and integrity boundary, not merely a display convenience.

**Target recommendation:** retain a required typed `Project_ID` foreign key on both target Task and Sub-Task records, referencing `Projects.Project_ID`. Enforce at write/import time that the FK agrees with the Project reached through the immediate-parent chain. Do not allow caller-supplied ownership to disagree with the parent. This is an explicit ownership FK; it is not permission to retain duplicated hierarchy ancestry.

### 2.3 Ancestor references

The current source child rows also carry Module and Activity ancestry alongside the immediate parent. Current UI tree rendering groups rows by these ancestor references and includes compatibility branches for direct Task children of Module/Activity. The current Task writer rejects those direct-parent shapes, so these UI branches are not a valid target hierarchy.

**Target recommendation:** use only the canonical immediate-parent FK on each execution entity:
- Task → Activity;
- Sub-Task → Task.

Derive Module, Activity and Project ancestry through the parent chain wherever a consumer needs it. Do not retain duplicate Module/Activity ancestor columns on Task or Sub-Task merely to satisfy existing rendering/query shortcuts. Replace those consumers with canonical parent traversal and same-Project validation. Historical quality/EVM/event records may retain their own event-time execution-node references where their independent provenance contract requires them; those are separate domain records, not a reason to duplicate ancestry on the execution entity itself.

### 2.4 Read APIs, UI and reporting

- `apiGetProjectWbsAndSchedule` returns active Project-scoped Modules, Activities, Tasks, Sub-Tasks and schedule dependencies. Task/Sub-Task records are returned as row objects; the API currently exposes source-era ancestry fields as part of those records.
- `apiGetProjectOverviewData` independently Project-filters Task/Sub-Task rows and returns them to the overview client.
- The active WBS tree consumes execution IDs, names, assignee display, weight, baseline dates/duration and status. It groups Task/Sub-Task rows using ancestry/parent-shape logic, including source-only direct-child compatibility branches that must be removed from target UI.
- The execution CPM builder receives Activities, Tasks and Sub-Tasks as separate collections; its target contract must use canonical immediate-parent relationships and reject invalid ancestry.
- Progress recalculation and rollback consume child relationships, Project ownership, progress input state and weighted/quantity/duration bases. They must be updated together with schema and writers.
- Quality Acceptance, EVM evidence, baseline snapshots, archive/delete guards and historical reference checks consume execution IDs and/or ancestry. Existing findings **PMS-HIE-003/005/006/007, PMS-SCH-018/019/020/022/024 and PMS-SEC-025** govern the associated cross-domain issues.
- A complete Task/Sub-Task CSV/print/export projection has not yet been evidenced by this tranche. It remains an explicit consumer-reconciliation item; do not assume export fields from UI columns.

### 2.5 Field persistence and progress provenance

Current source records combine user-entered values, derived values, and system-managed provenance. In particular:
- baseline dates and baseline duration are related, but duration may be calculated from a complete date pair when omitted;
- actual dates and actual duration are separately stored fields;
- planned and actual progress are both exposed as fields, while separate reported-input fields and an initialization marker distinguish caller input from values that the progress engine may recalculate;
- quantity-based and accepted-quantity methods derive actual progress from quantity/evidence rather than always treating a manually reported percentage as authoritative;
- weight meaning depends on the Project's progress method; it is not a universal percentage;
- sequence is persisted by the writer, but the active editor does not provide a stable user-controlled sequence contract and submits blank.

**Target recommendation:** specify progress as distinct, typed input and calculated-output contracts. Preserve the provenance and method-selection rules; do not use one mutable percentage field as both source input and derived result. Define whether Task/Sub-Task planned progress is an editable input, derived value, or both via separately named fields. Actual progress must preserve the selected calculation method and its source evidence. Do not silently discard actual dates/duration, planned progress inputs, sequence, quantity or weight fields merely because the current UI does not expose them consistently.

For date/duration fields, define date-only format, timezone policy, inclusive/exclusive duration semantics, and explicit calculation/override rules. For sequence, decide whether ordering is system-assigned or explicitly user-managed; blank must not be treated as a meaningful order value without a documented rule.

## 3. Provisional target persistence dispositions

| Concern | Evidence-backed disposition | Status |
|---|---|---|
| Project ownership | Required typed Project FK on Task and Sub-Task; must agree with parent chain | Recommended; schema closure pending |
| Immediate parent | Task.Activity_ID; Sub-Task.Task_ID | Binding hierarchy contract |
| Duplicate ancestor FKs on execution rows | Do not retain; derive through immediate-parent chain | Recommended; all consumer rewrites pending |
| Historical execution references | Keep typed node references on independent event/snapshot records where provenance requires them | Existing cross-domain audit governs |
| Progress inputs vs outputs | Separate input/provenance from calculated result; preserve method-specific derivation | Design open |
| Actual dates/duration | Preserve as distinct business fields; specify validation and calculation semantics | Design open |
| Sequence | Decide system-generated vs user-managed ordering | Design open |
| Task/Sub-Task export | Complete exact export/print projection and permission mapping | Not yet reconciled |
| Omitted vs explicit empty | Define clear semantics; retain PMS-SCH-038 and TST-SCH-014 | Open; no patch/test |

## 4. Required next source pass

1. Finish the exact Task/Sub-Task CSV, print, report and export projections, including permission gates and Project scoping.
2. Complete each of the 64 source fields' table-specific type, requiredness, default, validation, lifecycle and provenance classification against writers/readers/validators/UI and historical consumers.
3. Reconcile every Task/Sub-Task relationship against writer-time validation, read-time ancestry, import preflight, archive/delete guard and historical references.
4. Close the design for Project ownership, ancestor derivation, progress input/output provenance, actual dates/duration and sequence before publishing target headers.
5. Then publish the canonical ordered Task and Sub-Task headers, types, nullability, FK constraints, uniqueness, validation, defaults and UI/API contracts.

No field dictionary status was promoted by this review. The five explicitly UNCLASSIFIED dictionary fields remain unchanged. No source code, schema, database, spreadsheet, permission, TEST or Production resource was changed or accessed. No endpoint or test was executed. PMS-SCH-038 remains open; TST-SCH-014 remains NOT_STARTED.


## 11. Task/Sub-Task export and print consumer reconciliation — 2026-12-15

### 11.1 Source evidence inspected
- `Code.gs` `apiExportScopedDatasetCsv` (current source lines 7179–7270), especially the schedule export configuration and row assembly.
- `index.html` `generateProjectOverviewReport_` and `exportHierarchicalWbsTree_` (current source lines 5940–5992).
- `index.html` `editExecutionChild_` / `handleSaveExecutionChild_` (current source lines 1935–2120).
- `FIELD_DICTIONARY_BASELINE.csv` Task/Sub-Task field rows and `RELATIONSHIP_REGISTER.csv` immediate-parent/ancestry entries.

### 11.2 Distinct output contracts
The current scoped schedule CSV path reads the configured schedule tables, filters rows by Project_ID, and appends an Export_Record_Type discriminator before serializing the complete source row objects. Its current source configuration names the Task/Sub-Task source tables and source-era record labels. These are evidence of current behavior only; neither physical table names nor record labels are approved target structures.

The Project Overview print projection selects hierarchy fields for Module, Activity, Task and Sub-Task. For Task it currently displays the source Task ID/name, responsible-person label, weight, actual/planned progress and status. For Sub-Task it displays the source Sub-Task ID/name, assignee email, weight, actual/planned progress and status.

The WBS/Schedule print projection additionally displays baseline start/finish and baseline duration for Task and Sub-Task. It also prints typed hierarchy level labels and schedule dependency rows. These projections are intentionally narrower than the full source-row CSV export and are not interchangeable with a complete data export.

### 11.3 Target contract implications
- Define a canonical, typed Task/Sub-Task export projection using canonical entity and field names; do not carry source-era physical names or Export_Record_Type values forward as target identifiers.
- Define the human-readable report/print projection separately from the complete data export. Explicitly identify which fields are included, omitted, derived, or formatted for display.
- Keep Project scoping, per-resource Export authorization, audit attribution, incomplete-source behavior and typed entity identity explicit in the target contract.
- Reconcile export/report consumers against the final field and relationship contracts before ordered target headers are approved.
- Do not infer that a field is unnecessary because it is absent from a print projection. Conversely, do not infer that every source-row field belongs in a user-facing report.

### 11.4 Field-review read-back
The current dictionary contains 30 source Task fields and 34 source Sub-Task fields (64 total). Seventeen are marked VERIFIED_SOURCE_REVIEW and 47 remain PARTIAL_EVIDENCE (Task: 7 verified / 23 partial; Sub-Task: 10 verified / 24 partial). This is a metadata-status count, not a claim that the canonical target schema is approved. No dictionary status was promoted in this tranche; the five UNCLASSIFIED fields elsewhere in the dictionary remain unchanged.

### 11.5 Remaining work
- Complete source-backed type, requiredness, validation and persistence decisions for all 64 fields.
- Finish exact API response, UI edit, report, CSV, print, lifecycle and historical-reference consumer mapping.
- Resolve immediate-parent FK and required Project_ID ownership semantics, progress input/provenance versus derived outputs, actual-date/duration semantics, sequence ownership and assignee identity.
- Reconcile all findings/dependencies and acceptance scenarios before publishing ordered canonical Task/Sub-Task headers.

No source code, schema, dictionary, register, spreadsheet, permission, TEST or Production data was modified by this audit tranche. No endpoint, test, migration or runtime operation was executed.


## 12. Task/Sub-Task writer, request-schema and validation contract pass — 2026-12-15

### 12.1 Logical entity and source-table alignment
The dictionary's 30-field `SUB_ACTIVITIES` source-table record represents the logical **Task** in the approved hierarchy. The 34-field `TASKS` source-table record represents the logical **Sub-Task**. This source mapping must not be confused with the target entity names or used to preserve source physical table names. Canonical parent relationships remain Task → Activity and Sub-Task → Task.

### 12.2 Exact field-review status read-back
The current `FIELD_DICTIONARY_BASELINE.csv` was parsed by its declared table key and field columns:

| Logical target entity | Source table used only for evidence mapping | Fields | VERIFIED_SOURCE_REVIEW | PARTIAL_EVIDENCE |
|---|---|---:|---:|---:|
| Task | SUB_ACTIVITIES | 30 | 9 | 21 |
| Sub-Task | TASKS | 34 | 8 | 26 |
| **Total** | | **64** | **17** | **47** |

This corrects the prior session's per-entity split (which was reported as 7/23 and 10/24). The aggregate 17 verified / 47 partial count was correct; the table-level allocation was not. No dictionary status was changed by this read-back. The five globally UNCLASSIFIED fields remain untouched.

### 12.3 Request schema versus actual writer behavior
Inspected `Security.gs` `API_V2_OBJECT_SCHEMAS_` and `validateApiV2Request_` for `apiSaveSubActivity` and `apiSaveTask`, together with the complete `Code.gs` writer functions and shared normalizer.

- Both endpoints are exposed as object-payload calls in the dispatcher. Their nested schemas require Project_ID and the entity name. Task creation additionally requires Parent_Type and Parent_ID through a separate conditional check. The Task writer resolves the selected immediate parent and same-Project ancestry; it rejects direct Module/Activity parentage for Sub-Task.
- The nested request schemas type-check only enumerated fields. They do not constitute a complete field contract for every persisted field: for example Description, Unit and the Task-side UI owner label are not all represented in the relevant schema field lists. Unknown/unlisted payload properties are not rejected by the shown nested-schema validator.
- The shared writer normalizer independently checks a nonblank Name; converts Sequence, quantities, Weight and durations to finite non-negative numbers; and constrains Planned_Progress/Actual_Progress to 0–100. It does not establish strict calendar-date parsing, status-enum membership, field-specific weight ceilings, or uniqueness of business codes in this child-writer path.
- The writer requires an active Project, resolves and checks parent ownership and archived state, and derives ancestor IDs from the resolved parent. Task and Sub-Task persistence still writes source ancestry/discriminator columns; these are not approved target columns.
- The save functions set Is_Archived false on ordinary save, stamp Updated_By/Updated_At, stamp Created_By/Created_At on creation, write audit records, recalculate project progress and attempt rollback if recalculation fails. Archived records are blocked from ordinary edit and have a separate archive/restore workflow.
- Baseline_Duration is derived from baseline dates only when no explicit nonempty duration is supplied. Explicit values take precedence in the current writer; the target rule for inclusive/exclusive calendar days, manual overrides, date chronology and actual-duration derivation remains open.

### 12.4 Field-contract consequences
1. The API nested schemas, normalizer, writer record projection, active UI form and persisted dictionary are separate contracts and must be reconciled field by field; do not treat any one as authoritative in isolation.
2. Persisted Description, Unit, Responsible_Person/assignee, Sequence, actual dates/duration and planned/actual progress need explicit source/target validation and omission semantics. The active UI's missing fields and blank Sequence behavior remain governed by PMS-SCH-038; stable User_ID behavior remains governed by PMS-SCH-027/PMS-GOV-004.
3. The current child writer's numeric rules are evidence of source behavior, not automatic target approval. The target must define units, precision, bounds, weight semantics, quantity constraints and whether duration may be fractional.
4. Date and Status validation gaps remain within existing PMS-SCH-014; do not create duplicate findings. The Task/Sub-Task contract must define canonical status domains and date parsing/chronology while preserving historical values for explicit classification rather than silent normalization.
5. The target must use stable typed User identity for internal assignees and explicitly typed external contacts; an email text field alone is not an equivalent User FK. Existing PMS-SCH-027 and PMS-GOV-004 remain open.

### 12.5 Existing finding/test alignment
- PMS-SCH-014 remains the governing core execution field validation finding.
- PMS-SCH-038 / DEP-130 remain the governing omitted-versus-explicit-empty partial-update defect.
- PMS-SCH-027 / PMS-GOV-004 remain the governing stable assignee identity and same-Project user validation findings.
- PMS-HIE-003/005/006/007 and PMS-SCH-018/019/020/022/024 remain the governing hierarchy, consumer, progress and historical-reference constraints.
- TST-SCH-014 remains NOT_STARTED. No test was run, no finding was resolved, and no new finding/dependency/test ID was created.

### 12.6 Next field-level pass
Continue field-by-field through the 64 rows, with particular attention to generated identifier format/uniqueness, required Project ownership, canonical immediate-parent FK, code uniqueness, text constraints, numeric unit/range/precision, date semantics, status domain, actor snapshot semantics, archive lifecycle, progress input/provenance and consumer-specific projections. Only promote a dictionary classification when the writer, reader, validator, import, UI and historical consumers provide sufficient evidence.

No source code, schema, database, spreadsheet, permission, TEST or Production resource was changed or accessed. No endpoint or test was executed.


## 13. Task/Sub-Task identifier, Project ownership and immediate-parent contract — 2026-12-15

### 13.1 Generated identity — current source evidence

The current writer-to-storage mapping is:

| Canonical logical entity | Source writer | Source storage/primary key (migration evidence only) | Current generated ID rule |
|---|---|---|---|
| Task | `apiSaveSubActivity` | `Sub_Activities.Sub_Activity_ID` | Prefix `SAC`, four-digit minimum padding |
| Sub-Task | `apiSaveTask` | `Tasks.Task_ID` | Prefix `TSK`, four-digit minimum padding |

Both writers call `saveRecordAndAuditUnderLock_`, which delegates new-row identity creation to `insertRecordWithGeneratedId_`. The helper holds the Apps Script ScriptLock (or reuses the caller's lock), reads the table's ID column, finds the maximum numeric suffix matching the supplied prefix, increments it, pads the number, and increments again while the exact candidate already exists. It then appends the row. The save transaction reads the row back, verifies the after-image, appends the audit event and attempts compensation if a later step fails.

The separate `generateNextId_` helper is not the generator used by these two save paths. The child-writer generator is sequential and table-local; it is not a UUID generator. Malformed values outside the exact prefix-and-numeric-suffix pattern do not contribute to the maximum sequence. The generator's candidate loop avoids an exact collision with the candidate, but it does not perform a full-table duplicate-ID audit before every create. `findRecordRowById_` rejects an ID when more than one row matches. The general import preflight acceptance contract TST-REF-003 requires nonblank, table-wide unique primary keys before import; same-table duplicate schedule endpoint resolution is already tracked by PMS-SCH-023 / DEP-053. These existing controls govern the gap; no duplicate finding is created here.

**Target disposition:** Task_ID and Sub_Task_ID are separate typed, immutable primary keys with entity-specific generation and exact-one table-local identity. Preserve existing historical identifiers where safely possible and record every mapping/exception. Do not carry the source prefixes or source physical key names forward as binding target policy. The canonical ID prefix/format, sequence reset/continuation policy, and handling of malformed or duplicate historical IDs remain open design decisions; do not publish target headers or an ID-generation implementation yet.

### 13.2 Required Project ownership

Both source writers require a nonblank Project_ID, verify that the Project exists and is active, and use that Project_ID when resolving the parent. On update, the existing row must already belong to the requested Project. Parent resolution checks the parent record's Project ownership and rejects archived parents; higher ancestry is also checked against the same Project and active state.

The current source writer stores Project_ID supplied in the request rather than deriving the stored value directly from the parent. The consistency is established through the Project and parent-resolution checks. Project overview and WBS/schedule readers also use Project_ID to scope the returned Task/Sub-Task rows.

**Target disposition:** retain a required typed Project_ID FK on both Tasks and Sub_Tasks. On create/import, derive Project ownership from the canonical parent chain or compare any supplied Project_ID to the Project reached through that chain and reject disagreement. On update/re-parent, do not permit a record to cross Projects through a parent change. This reinforces the existing recommendation in section 2.2; it does not authorize duplicate Module/Activity ancestry columns.

### 13.3 Canonical immediate-parent integrity

The source Task writer resolves an Activity parent and verifies same-Project ownership through its Module ancestor. The source Sub-Task writer requires parent type SUB_ACTIVITY, resolves that immediate Task parent, and verifies its Activity and Module ancestry. Although the shared source resolver still understands three parent types for other call sites, the Sub-Task writer explicitly rejects direct Module or Activity parentage.

The source stores Parent_Type/Parent_ID and duplicated Module/Activity/Task ancestry fields. Those are source migration evidence only. The canonical relationships remain:

- Task.Activity_ID → Activities.Activity_ID.
- Sub_Tasks.Task_ID → Tasks.Task_ID.
- Both entities retain Project_ID → Projects.Project_ID as the explicit ownership FK.

The target relationship is typed by the FK column and entity table; it does not need a polymorphic Parent_Type field. Higher ancestry is derived by traversal. Import and all other writers/readers must enforce the same exact-one parent, active-state, ancestry and same-Project rules. Existing hierarchy findings PMS-HIE-002/003/005 and the registered relationship/import acceptance contracts remain in force.

### 13.4 Business-code contract

The source Task and Sub-Task business-code fields are optional and the nested API schemas allow empty strings. The two child writers trim and persist the supplied code but do not establish uniqueness within a Project, parent, or table. The reviewed source does not establish an approved uniqueness scope or case-normalization rule.

**Target recommendation:** keep business codes optional unless a workflow explicitly requires them. Decide whether each code is merely descriptive or a governed business identifier. If uniqueness is required, define its scope (recommended starting point: within Project and entity type), trimming/case normalization, historical duplicate handling and import preflight behavior before enforcing it. Do not invent a global uniqueness rule or silently rewrite existing codes.

### 13.5 Existing controls and unresolved design items

- PMS-SCH-023 / DEP-053 and TST-REF-003 govern exact-one table-local primary-key identity and import duplicate detection.
- PMS-HIE-002/003/005 and the relationship register govern immediate-parent, ancestry, restore and lifecycle integrity.
- PMS-SCH-014 governs the broader core execution field validation contract.
- DEP-006/007 preserve the two separate source-to-target table mappings; the two source tables must not be merged or mistaken for each other during migration.
- No separate business-code uniqueness finding is added because the reviewed source does not establish that uniqueness is a binding business requirement. The uniqueness scope remains an explicit target-design decision.

No field dictionary status was promoted. The 64 Task/Sub-Task field classifications remain 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE (Task 9/21; Sub-Task 8/26); the five UNCLASSIFIED dictionary fields elsewhere remain unchanged. No endpoint, import, test, migration or data read was executed. No source, schema, sheet, permission, TEST or Production resource was changed.

Source blobs reviewed: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Database.gs c28b30830499fd75019b2d094eefc797baa9411d; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.


## 14. Task/Sub-Task text-field type, requiredness and UI contract — 2026-12-15

### 14.1 Current writer and request-schema evidence

| Logical field | Current source behavior | Evidence gap / target question |
|---|---|---|
| Task.Name / Sub-Task.Name | Both nested request schemas require a string. The shared normalizer converts to String, trims, and rejects blank. | No maximum length or character policy is established by the writer/schema/UI. |
| Task.Code / Sub-Task.Code | Optional; nested schemas accept a string including empty. Writers trim before persistence. | No pattern, maximum length, case-normalization or uniqueness scope is established. |
| Description | Optional and copied by the normalizer; not enumerated in either nested request schema. Writer stores the supplied value without an explicit string/length check. | No type, maximum length, multiline or whitespace contract is established. |
| Unit | Optional and copied by the normalizer; not enumerated in either nested request schema. Writer stores the supplied value without an explicit string/length check. | No type, maximum length or controlled-unit catalogue is established. |
| Task.Responsible_Person | Optional free-text label; writer persists the supplied value. It is not a User FK and the writer does not resolve it to a same-Project user. | Keep separate from authenticated/assigned identity; define whether it is a descriptive role/person label or replace it with a typed identity model. |
| Sub-Task.Assigned_To_User_ID / Assigned_To_Email | Both are listed as optional strings in the nested schema. The writer persists them without validating active User identity, same-Project assignment or internal/external pair consistency. | Existing PMS-GOV-004 / PMS-SCH-027 govern the identity and preservation gap; email syntax/length alone is not identity validation. |

The active editor renders Code, Name, Owner, Unit and Description as ordinary text inputs without `maxlength` attributes. Description is a single-line input, not a multiline text area. The shared Owner input is labelled “Responsible Person / Assignee Email” for both entity kinds, although Task.Responsible_Person is a free-text label while Sub-Task assignment has separate User_ID/email semantics. The active editor therefore does not express the two entity-specific ownership contracts clearly.

The API V2 nested schemas validate only the fields explicitly enumerated. Description, Unit and Task.Responsible_Person are not listed in the relevant nested schemas. The shared normalizer copies own-properties but does not enforce string types or length limits for these fields. The writer trims Name and Code, but does not define a common text-normalization contract for Description, Unit or Responsible_Person.

### 14.2 Target contract recommendations

1. Define a bounded string contract for every persisted text field, including maximum length, Unicode handling, permitted control characters, trimming and empty/null semantics. Do not invent numeric limits in this audit; approve field-specific limits before freezing schema/API/UI contracts.
2. Keep Name required and nonblank for both entities. Apply the same canonical normalization and length rules at direct API, UI, import and persistence boundaries.
3. Keep Description optional and support multiline text if the target business contract requires it. Use a multiline UI control and safe output encoding in reports/exports; do not let display formatting change stored content.
4. Keep Code optional unless a workflow requires it. If it is a governed business identifier, approve its pattern, normalization and uniqueness scope before enforcement; do not infer uniqueness from the current source.
5. Keep Unit as descriptive text unless a controlled unit catalogue is independently justified and approved. If controlled, use a typed reference and explicit catalogue-version semantics rather than an unvalidated free-text look-up.
6. Separate Task's descriptive Responsible_Person label (if retained) from Sub-Task's accountable assignee identity. Internal assignees require a stable User FK and same-Project active assignment; external assignees require an explicitly typed external-contact identity. Do not use one overloaded free-text field as both contracts.
7. Ensure every API schema field, persisted field, UI control and reader/report/export projection uses the same canonical type, requiredness and clear/omission semantics. PMS-SCH-038 / DEP-130 continues to govern omitted-versus-explicit-empty behavior.

### 14.3 Existing control alignment

- PMS-SCH-014 / DEP-042 govern core execution field-specific validation and the incomplete shared child normalizer.
- PMS-SCH-038 / DEP-130 govern partial-update preservation and explicit clearing.
- PMS-GOV-004 / PMS-SCH-027 / DEP-057 / DEP-060 govern typed assignee identity and same-Project validation.
- No new finding or dependency is created: the inspected source establishes incomplete field validation, but no approved target maximum lengths, code pattern, unit catalogue or business-code uniqueness rule exists from which to define a separate defect.

No dictionary status was promoted. No endpoint, test, import or data read was executed. No source/runtime/schema/TEST/Production resource was changed.

Source blobs reviewed: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.


## 15. Task/Sub-Task numeric, progress, date and status contract — 2026-12-15

### 15.1 Numeric writer behavior

The shared child normalizer applies the same source checks to both logical Task and Sub-Task:
- Sequence, Target_Quantity, Actual_Quantity, Weight, Baseline_Duration and Actual_Duration are optional finite non-negative numbers.
- Planned_Progress and Actual_Progress are optional finite numbers from 0 through 100 inclusive.
- No decimal precision, maximum magnitude, integer-only Sequence rule, or field-specific unit is established by the normalizer. The UI uses step 0.01 for Weight and quantities, but that presentation hint is not a server-side precision contract.
- Optional null numeric values pass the nested request validator's “not supplied” branch but are then converted by the writer normalizer through Number(null) to numeric zero. An empty string bypasses numeric conversion and remains blank. This means null, blank and zero do not have the same source behavior. The target API must define these states explicitly rather than inherit coercion accidentally.

### 15.2 Progress-method-specific bases

The pure hierarchy progress calculator uses the Project's Progress_Method for every hierarchy level, including Task and Sub-Task:

| Project progress method | Basis used for Task/Sub-Task weighting or leaf actual progress | Source rule |
|---|---|---|
| Approved Activity Weights | Task uses its Activity_Weight source field; Sub-Task uses its Task_Weight source field | Non-negative relative coefficient; no 0–100 cap or persisted normalization. Missing/invalid weight or non-positive total weight makes the roll-up unavailable. |
| Manually Approved WBS Weights | Same entity-specific weight fields | Each sibling allocation must be 0–100 and sibling totals must equal 100% within 0.01. No automatic normalization. |
| Quantity-Based Accomplishment | Target_Quantity is the weight/basis; leaf actual progress uses Actual_Quantity / Target_Quantity | Target quantity must be positive; actual quantity must be non-negative. Calculated percentage is capped at 100 even when actual quantity exceeds target. |
| Accepted Quantity-Based Accomplishment | Target_Quantity is the weight/basis; leaf actual progress uses accepted quantity evidence / Target_Quantity | Target quantity must be positive; accepted quantity must be non-negative. Calculated percentage is capped at 100. |
| Duration-Based Weighting | Baseline_Duration is the weight/basis | Duration must be positive for a usable weighting basis. Actual_Duration is not the weighting basis in the current engine. |

For Approved Activity Weights, the engine performs a relative weighted average and does not require sibling weights to total 100. For Manually Approved WBS Weights, the explicit 0–100 and 100%-sum rules apply at each sibling allocation. These are different business methods and must not be collapsed into a single generic Weight percentage rule. Parent progress is derived from immediate children; leaf progress uses the preserved Reported_* input unless the selected quantity method derives actual progress from quantity/evidence. The existing source direct-parent compatibility branches are not valid target hierarchy paths and remain excluded from target design.

### 15.3 Duration and date behavior

- Baseline_Duration is accepted as an explicit non-negative number. It is derived only when omitted/blank and both baseline dates are present.
- The current derivation uses inclusive calendar days (same-day start/finish yields one day); it does not use the Project working calendar. Reversed or unparseable ranges return zero from the current helper, rather than a distinct validation error/unavailable result.
- Explicit zero Baseline_Duration takes precedence over date-derived duration. The writer accepts fractional duration values; no precision or rounding policy is established.
- Actual_Duration is accepted as an optional non-negative input by the child writers; this path does not derive it from Actual_Start_Date/Actual_Finish_Date.
- Date strings are passed through the child normalizer without strict date parsing or chronology validation. The duration helper parses the first ten characters through JavaScript Date construction; it does not prove strict YYYY-MM-DD calendar validity. Actual date fields are stored independently.
- The UI uses date inputs for baseline dates, but direct API/import paths are not protected by that browser control. The editor does not expose actual dates, actual duration or Planned_Progress, and the known omitted-field clearing defect remains PMS-SCH-038 / DEP-130.

**Target decisions still required:** canonical date-only format and invalid-date handling; timezone interpretation; start/finish chronology; inclusive/exclusive duration; Project-calendar versus calendar-day duration basis; whether explicit duration may override date-derived duration (including zero); actual-duration derivation/override; numeric precision and magnitude bounds; and the ownership/meaning of Sequence (including integer and sibling-order rules). Do not freeze test expectations for duration until the calendar basis is approved.

### 15.4 Status behavior

The current child writers default Status to `Not Started` on creation and preserve an existing status when the incoming value is falsy. A non-empty unknown status string is not rejected by the child writer. The active editor offers Not Started, In Progress, Completed and Delayed, but this UI list is not a backend-enforced canonical catalogue.

The target must approve Task and Sub-Task status domains separately where their workflows differ, align UI/API/import/transition validation, and preserve unclassified historical values without silent normalization. DEC-011 remains binding: do not impose one global status catalogue across different workflows.

### 15.5 Existing control alignment

- PMS-SCH-014 / DEP-042 govern child numeric/date/status field validation.
- DEP-045 and TST-SCH-011 govern progress-method-specific weight and duration basis; TST-SCH-011 remains NOT_STARTED.
- PMS-SCH-016 and TST-SCH-012 / TST-SCH-013 govern strict date/duration and status writer/UI parity; these Activity scenarios remain NOT_STARTED and do not replace Task/Sub-Task coverage in TST-SCH-014.
- PMS-SCH-032 / DEP-081 govern unavailable-versus-zero schedule variance semantics for Activity schedule outputs; do not transfer its numeric-zero behavior into the target Task/Sub-Task date contract.
- PMS-SCH-038 / DEP-130 and TST-SCH-014 continue to govern omission, explicit empty/null and UI field preservation.
- No new finding/dependency/test/decision ID is created in this pass. Existing source behavior and design gaps are reconciled to current controls.

No dictionary status was promoted. No endpoint, test, import or data read was executed. No source/runtime/schema/TEST/Production resource was changed.

Source blobs reviewed: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Database.gs c28b30830499fd75019b2d094eefc797baa9411d; ExecutionHierarchyProgress.gs bdbef2dcc8bc5851efb8b0e41fb3203598916a0b; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.


## 16. Task/Sub-Task lifecycle audit-reason persistence — 2026-12-15

### 16.1 Source evidence

The active `archiveExecutionChild_` UI prompts the user for an archive reason and passes it as the fifth argument to `apiArchiveExecutionRecord`. The endpoint accepts the `reason` parameter, but the parameter is not referenced anywhere in the function body. The lifecycle mutation calls `saveRecordAndAuditUnderLock_` with a generic description (`Archived [type]` or `Restored [type]`). That helper passes the description to `writeAuditLog_` as its reason argument, and `writeAuditLog_` stores it in `Audit_Logs.Reason_For_Change`. The actual user-supplied rationale is therefore discarded for both Task and Sub-Task archive/restore events.

The lifecycle event still stamps Updated_By and Updated_At and retains before/after values and the action, but the reason field contains only the generic action description. This is a distinct audit-traceability gap from the existing Archive/Restore authorization defect **PMS-SEC-022 / DEP-112**.

### 16.2 Required target behavior

- Require a nonblank, bounded reason for both Archive and Restore before any mutation.
- Persist the exact supplied reason in the audit ledger's reason field; keep the generic action description separate.
- Preserve actor identity snapshot, timestamp, Project ownership, canonical resource/entity/action, typed record identity, before/after state, lock, read-back and rollback behavior.
- Do not store the reason only on the entity row or overwrite prior audit events.
- Align the API and UI with the same requiredness and length contract. The current UI has an archive reason prompt but no Restore discovery/control path; Restore remains part of the existing permission/UI audit and is not implemented here.

### 16.3 Existing control records

Added **PMS-AUD-003 / DEP-131**. Reused **TST-SEC-013**, which already covers canonical per-entity Archive/Restore authorization and actor/reason/before-after audit attribution; its acceptance evidence now explicitly tests required reason validation and exact persistence for both lifecycle directions. No duplicate test ID was created. **PMS-SEC-022 / DEP-112** remain open for the separate Edit-versus-Archive/Restore authorization defect.

No source code or dictionary field was changed. No lifecycle endpoint was invoked and no TEST or Production resource was accessed or modified.

Source blobs reviewed: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.


## 17. Task/Sub-Task read API and import preflight reconciliation — 2026-12-15

### 17.1 Read API contracts observed

The current source exposes Task/Sub-Task rows through three Project-scoped schedule consumers:

- `apiGetProjectWbsAndSchedule` filters both child collections by Project_ID and active archive state, then returns each source row object without a field projection. The WBS tree client consumes these collections.
- `apiGetGanttAndBaselines` applies the same Project/active filters and returns raw child row objects to the Gantt/baseline client and CPM builder.
- `apiGetProjectOverviewData` filters by Project_ID and active archive state, then copies each complete child row object into the Project Overview response. The overview report builder consumes these collections for its hierarchy print projection.

The three endpoints are gated by their respective Project/schedule visibility controls. The filters establish Project and active-state scope, but the raw row response shape carries source-era field names and duplicated ancestry columns. The read APIs do not independently rebuild or return a normalized typed Task/Sub-Task DTO from the immediate-parent relationship. This is current source behavior, not an approved target contract.

### 17.2 Target read/API disposition

1. Use one canonical typed Task and Sub-Task response contract across WBS, Gantt, Project Overview, progress and downstream consumers. Return stable entity IDs, required Project ownership and immediate-parent FK; derive higher ancestry by traversing parents rather than exposing duplicate ancestor columns.
2. Apply same-Project, exact-one immediate-parent, active/archive and reference-integrity checks consistently at read/import boundaries. A malformed row must not be silently attached through a source-only ancestor column.
3. Keep API response DTOs explicit and versioned. Do not return arbitrary persisted row objects as the public contract; exclude internal row indexes, source-only compatibility fields and fields not authorized for that resource.
4. Preserve Project scoping and resource-specific View authorization. The read projection and export projection are different contracts; Export must be independently authorized.
5. Keep human-readable print/report projection distinct from canonical typed API and complete data export already reconciled in section 11.

### 17.3 Import/preflight evidence

The generic `apiImportDatabaseFromGoogleSheet` path is Administrator-only and lock-protected. It checks populated-tab coverage, requires exact header-text/order equality for each matching source/target tab, escapes imported strings that could be interpreted as formulas, snapshots target values/formulas, creates a full backup, replaces matching target rows and attempts rollback on failure. It excludes the API request ledger from source import and invalidates completed idempotency replay rows.

However, the import path does not perform a Task/Sub-Task-specific row-level preflight for nonblank/unique primary keys, canonical immediate-parent and same-Project ancestry, duplicate/orphan references, field types/domains or stable assignee identity. It also lacks successful-write semantic read-back of row counts, key sets and referential integrity.

The importer matches tabs by current source physical names and requires current headers to match. It does not map source-era records into the approved target Task/Sub-Task entities or stage a canonical target dataset. Current tabs and headers remain migration evidence only, not target schema authority.

### 17.4 Existing control alignment

- **PMS-MIG-002 / DEP-050 / XWP-008 / TST-REF-003** remain the governing generic import row-level integrity and preflight controls. No duplicate migration finding is created.
- **PMS-HIE-002/003/005**, **PMS-SCH-023 / DEP-053**, and registered relationship acceptance scenarios govern parent ancestry and table-local key integrity.
- **PMS-SCH-014 / DEP-042 / TST-SCH-014** govern Task/Sub-Task field validation and cross-layer parity. TST-SCH-014 should explicitly verify canonical read DTOs, Project/active scope, immediate-parent integrity and separation of data export from print projection.
- Existing Section 11 remains authoritative for current print/export field projections and target distinction.

No dictionary classification, relationship status, new finding, dependency or test ID was added. No endpoint, import, export, print operation or data read was executed. No source, schema, spreadsheet, TEST or Production resource was changed.

Source blobs reviewed: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f; Database.gs c28b30830499fd75019b2d094eefc797baa9411d; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2.


## 18. Task/Sub-Task actor provenance and lifecycle-reference safeguards — 2026-12-15

### 18.1 Record-level actor and timestamp provenance

Both logical entities stamp `Created_By` and `Updated_By` from authenticated `ctx.email`. The value may be a username-style label under password authentication and is not a stable User_ID. Created_By/Created_At are assigned only on create and retained on update; Updated_By/Updated_At are refreshed on save and Archive/Restore. `getNowTimestamp_` formats a timestamp string in the spreadsheet timezone as `yyyy-MM-dd HH:mm:ss`. These source semantics are already classified VERIFIED_SOURCE_REVIEW in the 64-field dictionary and are governed by ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md / PMS-SCH-028. Do not add these historical snapshots as live Users FKs or User-deletion blockers.

The Task assignee pair is a different relationship: Assigned_To_User_ID/Assigned_To_Email is intended to represent a live internal/external assignee and remains subject to PMS-GOV-004 / PMS-SCH-027. Do not conflate assignee identity with Created_By/Updated_By actor history.

### 18.2 Archive and historical-reference safeguards

Static review of `apiArchiveExecutionRecord` confirms:
- A Task cannot be archived while active Sub-Tasks remain attached.
- The archive helper scans Progress Updates, Quality Inspections and Quality NCR using a generic child-ID field, but their registered schemas contain no Sub_Activity_ID or Task_ID column; those records currently reference Activity only and cannot provide Task/Sub-Task archive protection. Quality Acceptance does contain both child reference fields; its Task/Sub-Task references block archive unless the status is terminal rejected/cancelled/withdrawn/superseded. EVM Earned Value Evidence also contains both fields, and non-rejected references block archive.
- Unified Actions and non-rejected EVM Earned Value Evidence references block archive.
- Active schedule dependencies block archive; any matching reference with missing or inconsistent Project ownership is treated as an error rather than ignored.
- Restore resolves the immediate parent and validates the stored ancestry against the resolved chain before restoring.
- Ordinary save rejects archived records; Archive/Restore stamps Updated_By/Updated_At and recalculates Project progress with rollback on failure.

The endpoint does not provide a Task/Sub-Task hard-delete branch: `apiDeleteWbsRecord` accepts only Module and Activity record types. This is current source behavior. Target lifecycle policy must separately define Archive/Restore and any privileged retention/deletion workflow without silently hard-deleting historical execution identities.

The Archive/Restore reason-discard defect remains separately recorded as PMS-AUD-003 / DEP-131. The authorization defect remains PMS-SEC-022 / DEP-112. No duplicate lifecycle or permission finding is created.

No field classification was promoted and no new finding, dependency or test ID was created. Static source review only; no endpoint, data or lifecycle event was executed.


## 19. Cross-domain Task/Sub-Task reference and archive-guard precision — 2026-12-15

### 19.1 Registered execution-node references

The current relationship register identifies two cross-domain ledgers with direct Task/Sub-Task reference fields:
- Quality_Acceptance: legacy Sub_Activity_ID maps to canonical Task; legacy Task_ID maps to canonical Sub-Task. The writer requires exactly one selected execution node, resolves ancestry, validates same-Project ownership and active leaf status, and the progress/EVM readers consume the accepted record.
- EVM_Earned_Value_Evidence: optional legacy Sub_Activity_ID and Task_ID map to canonical Task and Sub-Task references. The EVM validator resolves typed execution ancestry and same-Project ownership.

Progress_Updates, Quality_Inspections and Quality_NCR have Activity_ID references but no Sub_Activity_ID or Task_ID fields in the registered dictionary. The archive endpoint's generic scan of those tables for a child-ID field is therefore not evidence of Task/Sub-Task reference protection. These three ledgers currently protect Activity-level relationships, not direct Task/Sub-Task relationships.

### 19.2 Unified Action and schedule dependency typing

The current Unified Action source allowlist maps WBS_Schedule to Activity records; it does not support Task or Sub-Task source identities. The Task/Sub-Task archive path calls a generic WBS_Schedule + record-ID check, but the existing writer does not establish Task/Sub-Task Unified Action references. The target must use an explicit typed source entity plus ID; it must not rely on source-era ID prefixes or an untyped ID-only comparison. Reuse the canonical source-type controls in UNIFIED_ACTION_SOURCE_RELATIONSHIP_AUDIT.md, including PMS-ACT-002.

Schedule dependency rows currently persist raw Predecessor_ID/Successor_ID values for execution hierarchy edges. The archive guard compares those raw values without checking a typed endpoint discriminator. The target relationship contract already requires endpoint type + ID, exact-one resolution and same-Project ownership under PMS-SCH-018/019/020/023 and DEP-046/047/048/053. Archive/reference validation must use that same typed endpoint identity rather than an untyped ID comparison.

### 19.3 Corrected archive-protection statement

For Task/Sub-Task archive, the current source-backed direct-reference protections are:
- active Sub-Tasks prevent archiving their parent Task;
- active or accepted Quality Acceptance references prevent archive (terminal rejected/cancelled/withdrawn/superseded references do not);
- non-rejected EVM Earned Value Evidence references prevent archive;
- active schedule dependency rows whose raw endpoint IDs match prevent archive;
- the generic Unified Action check can match WBS_Schedule source IDs, but current valid WBS_Schedule source identity is Activity-only, not Task/Sub-Task.

Progress Updates, Quality Inspections and Quality NCR must not be listed as current Task/Sub-Task archive protections because their registered schemas do not carry direct child references. Existing Activity-level reference protections remain governed by the relevant Activity relationship and deletion controls.

No new finding, dependency, relationship or test ID was created. This is a correction and precision refinement of the existing lifecycle/relationship evidence. No endpoint or data was accessed; no lifecycle operation was executed.


## 20. Task/Sub-Task identity, Project ownership and immediate-parent source verification — 2026-12-15

### 20.1 Source files and functions re-read
- `Code.gs`: `apiSaveSubActivity`, `apiSaveTask`, `resolveExecutionParent_`, `assertExecutionProjectActive_`, `assertRecordProjectOwnership_`, `apiGetProjectWbsAndSchedule`.
- `Database.gs`: `saveRecordAndAuditUnderLock_`, `insertRecordWithGeneratedId_`, `getTableRecords_`.
- `Security.gs`: `API_V2_OBJECT_SCHEMAS_` entries for `apiSaveSubActivity` and `apiSaveTask`, plus `validateApiV2Request_`.
- `index.html`: `setExecutionChildKind_`, `editExecutionChild_`, `populateExecutionChildParentOptions_`, `taskHasParent_`, `handleSaveExecutionChild_`.
- `DatabaseSchemaManifest.gs`: physical headers for `SUB_ACTIVITIES` and `TASKS`.
- This pass is limited to identity, Project ownership and immediate-parent/ancestry behavior. It is not a complete 64-field consumer matrix.

### 20.2 Identity and ownership field evidence

| Logical entity | Source field | Source-backed writer / validation / persistence behavior | Current evidence disposition |
|---|---|---|---|
| Task (`SUB_ACTIVITIES`) | `Sub_Activity_ID` | `apiSaveSubActivity` treats it as an optional update key. Create uses `saveRecordAndAuditUnderLock_` → `insertRecordWithGeneratedId_` with prefix `SAC`, four-digit padding. Update lookup is by this key. The Security object schema does not declare it as a validated field, although the endpoint consumes it. | Identity generation and lookup verified; full external consumer map remains open. |
| Task | `Project_ID` | Required in the Security object schema. The writer calls `assertPrivilegedWbsRole_` and `assertExecutionProjectActive_`; update calls `assertRecordProjectOwnership_`. The WBS read endpoint filters active Task rows by this Project ID. | Writer, validation, update ownership and WBS read scope verified. |
| Task | `Main_WBS_ID` | Not accepted as the immediate parent input. `apiSaveSubActivity` resolves the submitted/existing `Activity_ID` through `resolveExecutionParent_('ACTIVITY', ...)`; the resolver verifies the Activity and Module belong to the same Project and are active, then returns Module ancestry. | Derived ancestry behavior verified; direct client mutability is not supported by this writer. |
| Task | `Activity_ID` | Required in the Security object schema. `apiSaveSubActivity` resolves it through `resolveExecutionParent_('ACTIVITY', ...)`; Project ownership, active state and Module ancestry are checked before persistence. | Immediate parent writer and resolver verified. |
| Sub-Task (`TASKS`) | `Task_ID` | `apiSaveTask` treats it as an optional update key. Create uses `insertRecordWithGeneratedId_` with prefix `TSK`, four-digit padding; update lookup is by this key. The Security object schema does not declare it as a validated field, although the endpoint consumes it. | Identity generation and lookup verified; full external consumer map remains open. |
| Sub-Task | `Project_ID` | Required in the Security object schema. The writer calls `assertPrivilegedWbsRole_` and `assertExecutionProjectActive_`; update calls `assertRecordProjectOwnership_`. The WBS read endpoint filters active Sub-Task rows by this Project ID. | Writer, validation, update ownership and WBS read scope verified. |
| Sub-Task | `Parent_Type` | Security accepts an optional string. `validateApiV2Request_` requires it for a new Sub-Task. `apiSaveTask` can infer it from the existing row on update when omitted, but then rejects any value other than `SUB_ACTIVITY`. | Source discriminator behavior verified; not a target typed-FK design. |
| Sub-Task | `Parent_ID` | Security accepts an optional string. `validateApiV2Request_` requires it for a new Sub-Task. The writer resolves it only when `Parent_Type` is `SUB_ACTIVITY`; resolver checks same-Project ownership and active Task/Activity/Module ancestry. | Immediate-parent identity behavior verified; current representation is an untyped ID paired with a discriminator. |
| Sub-Task | `Main_WBS_ID` | Not accepted as parent input. It is returned by `resolveExecutionParent_` from the immediate Task parent after same-Project and active-ancestor checks. | Derived ancestry behavior verified. |
| Sub-Task | `Activity_ID` | Not accepted as parent input. It is returned by `resolveExecutionParent_` from the immediate Task parent after same-Project and active-ancestor checks. | Derived ancestry behavior verified. |
| Sub-Task | `Sub_Activity_ID` | The resolved immediate Task parent is stored both as `Parent_Type='SUB_ACTIVITY'/Parent_ID` and as `Sub_Activity_ID`. The latter is a denormalized ancestry/reference field. | Writer behavior verified; consistency across all consumers and migration normalization remain open. |

### 20.3 Generated identity and transaction/read-back behavior
- `insertRecordWithGeneratedId_` scans existing values matching the configured prefix and numeric suffix, chooses the next available number, pads it to the configured width and writes the generated ID into the record before append.
- Task IDs use `SAC-####`; Sub-Task IDs use `TSK-####` in the current source.
- `saveRecordAndAuditUnderLock_` verifies the created row can be read back with the same identity and that each intended record field matches the after-image. Updates similarly verify the stored after-image.
- These are current source implementation facts, not approval to retain the present prefixes or names in the target data model. Target identifiers and field names remain subject to the approved canonical hierarchy and schema design.

### 20.4 Immediate-parent enforcement and historical source rows
- `resolveExecutionParent_` is a generic resolver that can resolve `MAIN_WBS`, `ACTIVITY` or `SUB_ACTIVITY` parent types and checks Project ownership and active ancestry.
- `apiSaveTask` applies a stricter rule after resolving the submitted/inferred parent: only `SUB_ACTIVITY` is accepted. Therefore current new Sub-Task writes require an immediate Task parent; direct Module/Activity parent writes are rejected.
- Existing-row updates infer a missing discriminator/reference from existing ancestry, but still reject a resolved parent type other than `SUB_ACTIVITY`. This does not silently normalize old parent relationships.
- `apiGetProjectWbsAndSchedule` returns active child rows filtered by `Project_ID` and archive flag. It does not independently validate every returned child-parent chain before returning the rows.
- In `index.html`, `taskHasParent_` supports explicit discriminator/reference matching and fallback matching against ancestry columns. The tree can therefore display historical direct-parent rows. `editExecutionChild_` attempts to prefill the row's existing parent type, while `setExecutionChildKind_` exposes only the immediate Task-parent option for a new Sub-Task. A row with a historical direct Module/Activity parent cannot be safely edited through the current Sub-Task form/save path; it requires controlled migration/reparenting under verified evidence, not a silent UI correction.

### 20.5 Request-schema and UI contract observations
- `apiSaveSubActivity` request schema requires `Project_ID`, `Activity_ID` and `Sub_Activity_Name`; it does not list `Sub_Activity_ID` as a declared nested field even though the endpoint consumes it as the update key.
- `apiSaveTask` request schema requires `Project_ID` and `Task_Name`; `Parent_Type` and `Parent_ID` are optional string fields in the nested schema. A separate custom validator requires both for new Sub-Tasks (identified by missing `Task_ID`), and the endpoint enforces the immediate Task parent.
- The generic execution-child UI sends `Parent_Type` and `Parent_ID` for both child kinds; the Task writer uses `Activity_ID` as its immediate parent and does not rely on those generic discriminator fields.
- The active tree UI displays Task and Sub-Task rows, their names, responsible/assignee labels, weight, baseline dates/duration and status. The reviewed UI paths do not expose all 64 dictionary fields (for example, actual dates, actual duration, separate planned progress, actor stamps or initialization flags) in this editor.
- This pass has not yet completed report/print, CSV export, import/preflight, all cross-module historical-reference and every downstream read consumer for these identity fields.

### 20.6 Target-aligned disposition and remaining work
- Preserve the approved Project → Module → Activity → Task → Sub-Task hierarchy. Target Sub-Task parentage must be a typed, same-Project reference to exactly one Task; do not carry forward a generic untyped parent model as the target contract.
- Treat current source table names, ID prefixes, discriminator values and field labels only as source evidence for migration mapping. They are not a target naming recommendation.
- Do not change dictionary metadata status based solely on this identity tranche: the relevant source rows remain `PARTIAL_EVIDENCE` until all required writers, validators, read APIs, UI/report/export/import and historical-reference consumers have been reconciled.
- No new finding, dependency, relationship or acceptance ID was created. Existing controls remain governing; no source code, runtime data, TEST or Production resource was changed.
- Next pass: reconcile the 47 remaining PARTIAL_EVIDENCE fields by consumer family, beginning with the non-identity fields (business code/name/text and sequence/quantity/weight/unit), then date/duration/status and progress provenance. In parallel, complete the identity fields' export/import and cross-module consumer map before promoting any field status.


## 21. Task/Sub-Task code, text, sequence, quantity, weight and unit source pass — 2026-12-15

### 21.1 Source scope
- Re-read `Code.gs` `apiSaveSubActivity`, `apiSaveTask`, `normalizeExecutionChildPayload_` and `preserveExecutionFields_`.
- Re-read `Security.gs` nested request schemas and `validateApiV2Request_`.
- Re-read `ExecutionHierarchyProgress.gs` `calculateExecutionHierarchyProgress_`.
- Re-read active `index.html` execution-child editor, WBS tree, Project Overview WBS report and `exportHierarchicalWbsTree_`.
- The source pass covers 16 fields: Task/Sub-Task Code, Name, Description, Sequence, Unit, Target_Quantity, Actual_Quantity and the corresponding Weight field. It does not close date/duration/status/progress fields or the complete report/export/import consumer matrix.

### 21.2 Writer normalization and request validation

| Field family | Current source behavior | Evidence / unresolved point |
|---|---|---|
| Code | Both writers map the table-specific code to normalized `Code`, then persist `String(Code || '').trim()`. Security declares each code as an optional string allowing empty. | Code is string-coerced and trimmed at persistence. Omission can still clear it because the writer constructs the mapped property even when absent; see PMS-SCH-038. |
| Name | Security declares each name required as a string. The shared normalizer checks `String(Name || '').trim()` is non-empty. | The normalizer does not replace `result.Name` with the trimmed value; the writer persists the original value. Leading/trailing whitespace can remain. |
| Description | Passed through the normalizer and persisted as `normalized.Description || ''`. | Description is not declared in either child endpoint's nested Security field schema and has no type validation in the shared normalizer. |
| Sequence | Optional numeric field. Non-empty values are Number-coerced and must be finite and non-negative. | The active UI always sends `Sequence: ''`. The normalizer retains that own-property, and the writer persists blank. |
| Unit | Passed through the normalizer and persisted as `normalized.Unit || ''`. | Unit is not declared in either child endpoint's nested Security field schema and has no type validation in the shared normalizer. |
| Target_Quantity / Actual_Quantity | Optional numeric fields. Non-empty values are Number-coerced and must be finite and non-negative. | Empty values are permitted as blank. Unit compatibility is not checked by the shared normalizer or the progress engine. |
| Activity_Weight / Task_Weight | Mapped to normalized `Weight`; non-empty values are Number-coerced and must be finite and non-negative. | The shared normalizer does not cap Weight at 100. Manual-weight progress calculation separately requires each applicable weight to be at most 100 and sibling totals to equal 100. PMS-SCH-014 remains governing. |

### 21.3 Partial-update preservation — confirmed existing finding PMS-SCH-038
- Both `apiSaveSubActivity` and `apiSaveTask` construct normalized input object literals containing every mapped field, including properties whose payload values are `undefined`.
- `normalizeExecutionChildPayload_` copies every own-property from that object. Consequently, `preserveExecutionFields_` sees the field as supplied and does not restore the existing value, even when the original API payload omitted it.
- This applies to Code, Description, Sequence, Unit, Target_Quantity, Actual_Quantity and Weight as well as the other mapped fields. Name is required and omission is rejected.
- The active UI explicitly sends blank Sequence. For other optional editor fields, blank strings are also supplied and are persisted as blanks. This is an explicit blank payload, not an omitted property.
- This behavior is already recorded under PMS-SCH-038 (OPEN / VERIFIED_CURRENT_SOURCE). Do not create a duplicate finding. The current evidence notes in the 16 corresponding dictionary rows now point to PMS-SCH-038 and do not claim omitted-field preservation.
- The target partial-update contract must distinguish omitted from explicit clear. Do not infer that a blank UI value means preserve, and do not allow an ordinary edit to erase an unsubmitted value.

### 21.4 Progress-engine consumers and unit semantics
- `calculateExecutionHierarchyProgress_` validates Task/Sub-Task/Activity/Module identities and ancestry before calculating progress.
- For Quantity-Based Accomplishment and Accepted Quantity-Based Accomplishment, positive `Target_Quantity` is used as the row weighting basis.
- For Quantity-Based Accomplishment, `Actual_Quantity / Target_Quantity` supplies the leaf actual progress (capped at 100%). For Accepted Quantity-Based Accomplishment, accepted quantity evidence supplies actual progress and Target_Quantity remains the denominator.
- For other progress methods, Task weighting uses `Activity_Weight` and Sub-Task weighting uses `Task_Weight`; Duration-Based Weighting uses `Baseline_Duration`.
- The progress engine does not inspect `Unit` when it validates or aggregates quantity-based progress. No same-unit compatibility check was found in this source pass. The business rule for mixed units must be explicitly established before treating quantity-based sibling aggregation as safe.
- `Sequence`, Code and Description are not used by this progress calculation.

### 21.5 Active UI and report/print consumers
- The Task/Sub-Task editor exposes Code, Name, owner label, Weight, Target_Quantity, Actual_Quantity, Unit, baseline dates, Actual_Progress, Status and Description. It does not expose Sequence; it sends Sequence as an empty string.
- The WBS tree displays IDs, Names, owner/assignee labels, Weight, baseline start/finish, baseline duration and Status. It does not display Code, Description, Sequence, Unit or quantities.
- The Project Overview WBS report builds a selected hierarchy projection with ID, Name, Weight, Actual/Planned progress and Status; it omits Code, Description, Sequence, Unit and quantities.
- `exportHierarchicalWbsTree_` creates a print/PDF-style hierarchy table with ID, Name, Responsible/assignee label, Weight, Progress, baseline dates, duration and Status. It omits Code, Description, Sequence, Unit and quantities.
- The generic `reportTable_` renderer only renders keys supplied by the caller; it does not add the omitted dictionary fields.
- This is browser-side print/report evidence, not a complete CSV export review. The scoped CSV and whole-database import/export contracts remain to be reconciled field by field.

### 21.6 Dictionary and control disposition
- Updated evidence notes for the 16 corresponding Task/Sub-Task dictionary fields. All original metadata statuses remain unchanged; no PARTIAL_EVIDENCE row was promoted.
- PMS-SCH-014 continues to govern numeric field ranges and weight semantics. PMS-SCH-038 continues to govern partial-update preservation. Existing quantity aggregation, progress provenance and UI controls remain in force; no new finding, dependency or acceptance ID was created in this tranche.
- No application source, database, Google Sheet, TEST or Production resource was changed. No runtime or automated test was executed.

### 21.7 Next source pass
- Continue with date, duration, status and reported-versus-derived progress fields. Reconcile request schema, writer normalization, baseline-duration derivation, update after-image, progress provenance and lifecycle transitions.
- Then complete field-specific CSV export, import/preflight, report/print and historical-reference consumer maps. Preserve existing IDs and acceptance scenarios; do not duplicate PMS-SCH-014 or PMS-SCH-038.
- Do not publish target headers or begin implementation until the audit and architecture gates close.


## 22. Task/Sub-Task date, duration, status and progress provenance source pass — 2026-12-15

### 22.1 Source scope
- Re-read both child writers and nested request schemas, `normalizeExecutionChildPayload_`, `resolveExecutionBaselineDuration_`, Database.gs `calculateDurationDays_` and `recalculateProjectProgressEngine_`, ExecutionHierarchyProgress.gs `calculateExecutionHierarchyProgress_`, and the active execution-child editor.
- Reviewed the 24 corresponding dictionary fields across both logical entities: baseline start/finish/duration, actual start/finish/duration, planned/actual progress, status, reported planned/actual progress and Progress_Input_Initialized.
- This is a source-behavior tranche only. It does not complete all readers, print/export/import, or historical-consumer tracing.

### 22.2 Date and duration behavior
- Security nested schemas accept Baseline_Start_Date, Baseline_Finish_Date, Actual_Start_Date and Actual_Finish_Date as optional/empty-allowed strings. The shared child normalizer copies them without checking real `YYYY-MM-DD` validity, chronology or date ordering.
- `resolveExecutionBaselineDuration_` accepts a supplied non-empty Baseline_Duration after numeric normalization. It does not compare that value with the supplied baseline dates.
- If Baseline_Duration is missing/empty and both baseline dates are present, the helper calls Database.gs `calculateDurationDays_(start, finish, false)`, which calculates inclusive calendar days.
- `calculateDurationDays_` returns zero when either date cannot be parsed or when finish precedes start; the child writer therefore does not fail closed on those invalid/reversed date pairs. A missing start or finish leaves derived duration undefined/blank.
- Actual_Duration is separately Number-coerced and checked finite/non-negative. The reviewed child writer does not derive it from Actual_Start_Date and Actual_Finish_Date.
- The active Task/Sub-Task editor exposes baseline start/finish only. It omits actual start/finish and actual duration; due the already-recorded PMS-SCH-038 writer construction behavior, these unsubmitted fields can be blanked during an ordinary update.

### 22.3 Status behavior
- Security declares Status as an optional/empty-allowed string. `normalizeExecutionChildPayload_` does not enforce an allowed status domain.
- The writer uses the supplied non-empty status, then the existing status, then `Not Started` as fallback. It does not reject arbitrary non-empty status values supplied directly through the API.
- The active editor limits the user-facing list to `Not Started`, `In Progress`, `Completed` and `Delayed`. The UI list is not equivalent to backend validation.
- Status-domain closure remains part of PMS-SCH-014; no new finding was created.

### 22.4 Reported and derived progress provenance
- The child writers validate non-empty Planned_Progress and Actual_Progress as finite numbers from 0 through 100.
- Each writer copies normalized Planned_Progress and Actual_Progress into Reported_Planned_Progress and Reported_Actual_Progress, respectively, and sets Progress_Input_Initialized to true.
- ExecutionHierarchyProgress uses Reported_* values when Progress_Input_Initialized is true; only uninitialized historical rows fall back to Planned_Progress/Actual_Progress as the reported inputs.
- The progress engine validates the Project-scoped hierarchy before writing. It derives parent progress from children and writes derived values to the appropriate Activity, Task and Module progress fields; it does not replace the preserved reported-input fields during normal roll-up.
- The active editor sends Actual_Progress but does not expose or send Planned_Progress. Both writers nevertheless construct Planned_Progress and Reported_Planned_Progress properties. Because the normalizer copies own-properties, the absent Planned_Progress arrives as an own-property with undefined value; the writer can persist blank Reported_Planned_Progress while setting Progress_Input_Initialized=true. The engine then treats the planned input as initialized-but-empty and returns null rather than falling back to the prior value. This is a concrete interaction of the already-open PMS-SCH-038 partial-update defect with progress provenance; do not create a duplicate finding.
- The active editor also omits actual dates and Actual_Duration. The UI does not provide a planned-progress input control in this Task/Sub-Task form.

### 22.5 UI/read/report coverage observed
- The Task/Sub-Task editor exposes baseline dates, Actual_Progress and Status, but not actual dates, actual duration or Planned_Progress.
- The WBS tree displays baseline dates/duration and Status; it does not show actual dates/duration or a distinct planned progress input.
- Project Overview WBS report and hierarchical print report use selected progress/date fields; neither provides a complete display of the full date/duration/provenance field set. CSV export and import/preflight consumers remain open.
- Read API `apiGetProjectWbsAndSchedule` returns the active child records under Project scope; the full set of read/report consumers has not yet been reconciled.

### 22.6 Existing finding and dictionary updates
- Refined existing PMS-SCH-014 in MASTER_AUDIT_REGISTER.csv with the verified date parsing, duration and status-domain behaviors. PMS-SCH-014 remains OPEN / VERIFIED_CURRENT_SOURCE.
- Updated evidence notes for the 24 corresponding dictionary rows. All existing metadata statuses were preserved; no PARTIAL_EVIDENCE status was promoted.
- PMS-SCH-038 remains OPEN and governs omitted-field clearing/progress provenance. No new finding, dependency, relationship or acceptance ID was created.
- No application source, runtime data, TEST or Production resource was changed; no tests were executed.

### 22.7 Next source pass
- Continue with full read/report/export/import and historical-reference consumers for the 64-field matrix. In particular, reconcile the active Gantt reader, hierarchy tree, Project Overview report, hierarchical print, scoped CSV export and whole-database import/preflight field-by-field.
- Then reconcile every remaining cross-module reference and lifecycle guard against the relationship register. Keep all unclassified fields unchanged and do not begin implementation before Gate 1 and architecture closure.


## 23. Project Schedule Baseline snapshot cross-module consumer reconciliation — 2026-12-15

### 23.1 Snapshot writer and immutable scope
- Re-read `Code.gs` `buildProjectBaselineSnapshotUnderLock_` and `apiCreateProjectBaseline`. The writer emits `schemaVersion: 3`, capture time, explicit `scheduleCalendar` provenance, and five Project-filtered arrays: `mainWbs`, `activities`, `subActivities`, `tasks` and active `dependencies`.
- The four schedule-node arrays are filtered by owning `Project_ID` but are not filtered by `Is_Archived`; the snapshot therefore preserves the Project's schedule rows at capture time, including archived rows. The target snapshot contract must state this historical inclusion rule explicitly rather than silently discard archived history.
- The snapshot stores complete source row objects for each schedule entity. It is an immutable historical snapshot, not a set of live foreign keys and not a canonical target DTO.

### 23.2 Approval and baseline-history validation
- `Governance.gs` `assertChangeApprovalBaselineSnapshot_` parses JSON, requires schema version 3, and requires arrays only for `mainWbs`, `activities` and `dependencies`. It validates explicit assigned/unassigned calendar state and the assigned calendar's ID, version, assignment version, definition hash and applied flag.
- It does not require `subActivities` or `tasks`, nor validate embedded row Project_ID ownership or typed parent ancestry. `getApprovedProjectBaselines_` checks the baseline record's Project ownership, unique baseline IDs and consecutive revisions, but delegates snapshot structure to that incomplete validator.

### 23.3 Gantt and Project Controls consumers
- `Code.gs` `apiGetGanttAndBaselines` returns Project-filtered raw baseline rows and raw active schedule-node rows. `index.html` `renderInteractiveGantt` parses the selected `Snapshot_JSON` and fills one `baselineLookup` object keyed only by raw ID while iterating Module, Activity, Task and Sub-Task arrays. A same-value ID in a later entity array overwrites an earlier entity's baseline date pair; the lookup must use typed identity `(Node_Type, Node_ID)`.
- The Gantt overlay silently ignores malformed snapshot JSON and treats missing node arrays as empty. It consumes only baseline start/finish values from the snapshot; other snapshot fields remain historical payload, not rendered fields.
- `Code.gs` `buildAppsScriptBaselineSummary_`, called by `apiGetProjectControlsInputs` and `apiGetPortfolioControlsSummary`, requires only an `activities` array. It defaults missing `subActivities` and `tasks` arrays to empty, checks nonblank/unique IDs within each entity array and compares baseline dates with current active rows, but does not validate schemaVersion or embedded row Project_ID ownership. The separate per-entity maps avoid cross-table key collision in this diagnostic helper, but do not cure the incomplete snapshot contract.
- `apiGetProjectControlsInputs` returns Project-scoped raw Task/Sub-Task arrays and raw baseline rows; the portfolio summary applies the selected Project set and module View permissions before calculating baseline drift. Neither is a substitute for shared snapshot validation.

### 23.4 Export/import and target contract
- The scoped schedule CSV export includes the complete Project_Baselines row, including raw `Snapshot_JSON`; it does not normalize or validate the embedded snapshot. The generic database import boundary recorded in section 17 also lacks JSON/snapshot row preflight and semantic read-back.
- Target baseline snapshots need a versioned canonical contract containing all required entity arrays, typed schedule dependency endpoints, Project ownership and explicit archived-row inclusion semantics. Approval/history, Gantt, Project Controls, portfolio, export and import consumers must share a read-only validator. Invalid historical snapshots must be surfaced as review exceptions and preserved byte-for-byte; do not rewrite or regenerate them during audit or migration.

### 23.5 Existing control alignment and next action
- **PMS-SCH-029 / DEP-066 / TST-SCH-004** remain the governing controls. The Gantt same-ID collision and incomplete snapshot validation are already recorded; no duplicate finding, dependency, relationship or acceptance ID was created. No status was changed.
- Next, complete the typed Schedule_Dependencies cross-module matrix: writer contracts, endpoint resolution, cycle detection, Gantt/dependency-table projection, archive/delete checks, baseline snapshot and scoped export. Reconcile against PMS-SCH-018/019/020/021/023, DEP-048 and TST-SCH-003; preserve inactive historical edges and do not infer endpoint type from raw IDs or Remarks.

Static source review and documentation reconciliation only. No endpoint, live data, spreadsheet, TEST or Production resource was accessed or changed. No tests, exports, imports, migrations or deployments were run.


## 24. Typed Schedule_Dependencies writer, graph and lifecycle consumer reconciliation — 2026-12-15

### 24.1 Current storage and writer contracts
- Re-read `DatabaseSchemaManifest.gs` `DEPENDENCIES`, `Code.gs` `apiSaveActivity`, `apiSaveExecutionDependency`, `findExecutionScheduleNode_`, `normalizeScheduleDependencyInput_` and the active index.html Activity/Task/Sub-Task forms.
- The current 12-column dependency table stores `Predecessor_ID` and `Successor_ID`, but no `Relationship_Class`, `Predecessor_Node_Type` or `Successor_Node_Type`. `Remarks` is used as a source workflow marker: Activity form rows use `Linked via WBS & Schedule`; execution-child rows use `Linked via Execution Hierarchy`. These free-text markers are not typed endpoint identity and must not become target classification rules without controlled source reconciliation.
- `apiSaveActivity` resolves an Activity predecessor within the Activity table and synchronizes the Activity's single predecessor link while preserving separately managed relationships. `apiSaveExecutionDependency` resolves both endpoint IDs across Activity, Task and Sub-Task tables, rejects an Activity successor, and writes one primary predecessor for the execution child while retaining other separately managed edges. Both paths validate FS/SS/FF/SF and integer lag/lead values; the execution writer does not persist the resolved endpoint types or a formal relationship class.
- `findExecutionScheduleNode_` searches each entity table using `Array.find`, then rejects zero or multiple table matches. It catches cross-table ID collisions, but does not detect duplicate IDs within one table; a same-table duplicate can resolve to the first row. Existing PMS-SCH-023 governs this.

### 24.2 Graph, cycle and read projections
- `wouldCreateDependencyCycle_` builds adjacency by raw predecessor/successor strings across all active Project dependency rows. It does not use endpoint types, so equal IDs from different entity tables can be conflated during cycle detection.
- `buildAppsScriptExecutionCpmSummary_` constructs Activity, Task and Sub-Task nodes with Node_Type metadata, but passes raw-ID dependency rows to `buildAppsScriptCpmSummary_`. The CPM builder keys its node map and graph edges by the raw ID; duplicate raw IDs across entity types fail the graph as duplicate IDs, rather than being resolved as typed vertices. A future target graph must use `(Node_Type, Node_ID)` consistently for endpoint lookup, adjacency, cycle detection and result metadata.
- `apiGetProjectWbsAndSchedule` and `apiGetGanttAndBaselines` return active Project-scoped dependency rows without a typed projection. The active WBS dependency table renders Dependency_ID, Predecessor_ID, Successor_ID, Dependency_Type and Lag_Or_Lead_Days only; it does not show relationship class or endpoint node types. Gantt dependency text also formats raw predecessor IDs without typed endpoint labels.

### 24.3 Archive, delete, baseline and export consumers
- Module/Activity archive checks and Task/Sub-Task archive checks compare raw endpoint IDs. The archive path blocks matching active dependency references and rejects missing/foreign Project ownership; the hard-delete Change Set guard also treats inactive dependency rows as historical references that block deletion. These lifecycle differences must be preserved intentionally, but both must resolve the same typed endpoint identity in the target.
- CPM and Gantt consume the active Project dependency set; schemaVersion 3 Project Baselines capture active dependency rows but preserve raw, untyped endpoints. Scoped schedule CSV exports the complete dependency rows. Import preflight must resolve every endpoint by explicit type and same-Project ownership before any target write.
- The source relationship class is inferred in parts of the application from `Remarks` and Activity mirror fields. Unknown, blank or contradictory historical markers cannot be silently reclassified or dropped; retain them as migration review exceptions.

### 24.4 Existing control alignment and target requirements
- **PMS-SCH-018/019/020/021/023**, **DEP-046/047/048/053** and **TST-SCH-003** remain governing. The source evidence was refined in the existing audit/dependency/relationship records; no duplicate finding, dependency, relationship or acceptance ID was created and no test status changed.
- Target storage must define one approved Project schedule graph with explicit Relationship_Class and typed predecessor/successor node identities, plus an approved edge matrix. Every endpoint must resolve exactly once within the same Project; table-local duplicate IDs and duplicate active typed pairs must be rejected. Cycle detection, archive/delete, CPM/Gantt, baseline, export and import must all use the same typed identity. Preserve inactive history and Activity predecessor mirror provenance; do not infer type from raw IDs or free-text Remarks.

Static source review and documentation updates only. No endpoint, live data, spreadsheet, TEST or Production resource was accessed or changed. No tests, exports, imports, migrations or deployments were run.


## 25. Activity predecessor mirror and legacy dependency backfill reconciliation — 2026-12-15

### 25.1 Activity mirror and normalized-edge precedence
- Re-read `Code.gs` `apiSaveActivity` and `buildAppsScriptCpmSummary_`. The Activity writer persists `Predecessor_ID`, `Dependency_Type` and `Lag_Or_Lead_Days` on the Activity row and synchronizes the Activity form's owned edge in Schedule_Dependencies. Removed owned edges are marked inactive; separately managed CPM edges are intended to be preserved.
- The CPM adapter builds a Project-wide `normalizedSuccessors` map from every dependency row for the Project before filtering active edges. Therefore, any row for a successor—including an inactive historical row—suppresses fallback to the Activity predecessor mirror. The normalized dependency table has precedence once a successor has any row; the Activity fields are a source mirror/compatibility input, not a second graph.
- Activity writer ownership is inferred from `Remarks = Linked via WBS & Schedule` or a raw predecessor ID matching the existing mirror. This remains source behavior only; the target contract uses explicit relationship class and typed endpoint identity.

### 25.2 Legacy backfill behavior
- Re-read `Database.gs` `runPMSecurityMigration_` and its public wrapper `runPMSecurityMigration`. The migration makes a spreadsheet backup, performs schema/permission migration work, then backfills legacy Activity predecessor fields into Schedule_Dependencies. This is a mutating migration entry point and was not executed.
- The backfill builds `activityById` by object assignment, so duplicate Activity_ID values overwrite earlier rows. It reads `dependencyRows` once before the Activity loop and does not refresh that array after inserting rows; duplicate source Activity rows can therefore cause repeated inserts for the same raw edge.
- The deduplication check uses any active row with the same Project_ID + raw Predecessor_ID + Successor_ID. It does not verify relationship class, typed endpoints or Remarks, and an unrelated active edge with a colliding raw pair can suppress the legacy Activity edge. Existing multiple active duplicates are not rejected or reconciled.
- The migration does not exclude archived predecessor/successor Activities. It copies Dependency_Type without validating the FS/SS/FF/SF domain and coerces Lag_Or_Lead_Days with `Number(value) || 0`, which can turn malformed nonnumeric legacy input into zero. These are migration exception conditions, not values to silently normalize in the target.

### 25.3 Existing control alignment and next action
- **PMS-SCH-015** governs Activity mirror ownership and normalized-edge precedence; **PMS-SCH-021 / DEP-049** govern legacy backfill identity/deduplication; **PMS-SCH-018/019/020/023**, **DEP-046/047/048/053** and **TST-SCH-003** govern the typed graph. Existing controls were refined; no duplicate finding, dependency, relationship or acceptance ID was created.
- TST-SCH-003 should explicitly exercise duplicate Activity_ID rows during backfill, stale pre-loop dependency snapshots, pre-existing raw-pair collisions, archived endpoints and malformed type/lag values. It must prove no duplicate/suppressed edge is silently accepted and ambiguous rows remain review exceptions.
- Next, reconcile EVM source-array provenance under **PMS-SCH-022 / TST-REF-012** as a separate evidence contract; do not conflate EVM source-array identity with schedule dependency edge typing.

Static source review only. The migration wrapper was not run. No endpoint, live data, spreadsheet, TEST or Production resource was accessed or changed. No tests, exports, imports, migrations or deployments were run.


## 26. Checkpoint reconciliation — EVM source-array review already complete; next field-contract closure — 2026-12-15

- The EVM immutable source-array writer/reader/consumer review is already completed in `EVM_AND_PMO_REPORTING_AUDIT.md` section 19 (2026-12-14), with source revalidation in section 18 and export-resource clarification in section 19.5 (2026-12-15). It traces both arrays from writer through scoped validation, latest reader, Project Controls, raw EVM reader, CSV export and generic import. Do not repeat this source census absent contradictory source changes. The member-by-member validator remains a design/implementation gap under PMS-SCH-022 / DEP-052 / XWP-010/XWP-011 / TST-REF-012; TST-REF-012 remains NOT_STARTED and no live rows were inspected.
- Current Task/Sub-Task dictionary remains 64 fields: 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE (Task 9/21; Sub-Task 8/26). The recent identity, text/numeric/date/status, read DTO/import, actor/lifecycle, baseline, typed dependency and backfill tranches add source evidence but do not by themselves close every field's complete target type, requiredness, nullability, default, validation, persistence, consumer and import contract. No metadata status is promoted.
- Next WP-03 work is to close the 47 partial Task/Sub-Task field contracts against the approved Project → Module → Activity → Task → Sub-Task target: classify each as typed FK, derived ancestry, actor/time snapshot, scalar input, derived output or lifecycle field; define proposed target type/nullability/default/validation and the exact writer/read/UI/report/export/import behavior. Keep source-era identifiers only in migration evidence. Preserve the five unrelated UNCLASSIFIED dictionary fields and do not infer missing business rules.

No new finding, dependency, relationship or acceptance ID is created by this checkpoint correction. Static documentation reconciliation only; no source/runtime/data/TEST/Production change or test execution.


## 27. WP-03 Pass B — Task/Sub-Task identity and parent-field target classification (2026-12-15)

### 27.1 Scope and evidence boundary
This tranche converts the already-recorded source findings for identity, ownership and parent ancestry into a proposed canonical target-field classification. It does not repeat the source census, approve a physical schema, promote dictionary metadata, or authorize implementation. Source names below are used only to identify migration inputs.

### 27.2 Canonical identity mapping
| Source entity / source identity | Canonical target entity / identity | Proposed target classification | Contract direction |
|---|---|---|---|
| Source Sub_Activities / Sub_Activity_ID | Tasks / Task_ID | Primary key; immutable typed entity identity | Preserve each valid historical identity where possible. Keep ID format/prefix policy and malformed/duplicate collision handling open; do not derive target identity from display Code. |
| Source Tasks / Task_ID | Sub_Tasks / Sub_Task_ID | Primary key; immutable typed entity identity | Preserve each valid historical identity where possible. Keep ID format/prefix policy and malformed/duplicate collision handling open; do not derive target identity from display Code. |

The source-generated prefixes and physical key names are not target naming decisions. The canonical entities must have distinct typed key spaces; identical string values across Task_ID and Sub_Task_ID must not be treated as the same entity. A primary key must be required and unique in its own target entity. Update lookup, import preflight, relationship resolution, audit references and exports must retain entity type with the ID.

### 27.3 Ownership and immediate-parent classification
| Source field(s) | Canonical classification | Proposed target treatment | Evidence / unresolved boundary |
|---|---|---|---|
| Project_ID on both source child entities | Required typed Project FK / scope key | Retain as required Project_ID FK on Tasks and Sub_Tasks; enforce equality with the Project reached through the immediate-parent chain on every write/import. | Current writer schemas require it; writers verify active Project and same-Project parent ownership; readers filter by Project_ID. This is source-backed behavior. |
| Source Sub_Activities.Activity_ID | Required immediate-parent FK | Map to Tasks.Activity_ID; this is the canonical Task → Activity relationship. | Current writer resolves and validates the Activity, its Module ancestry, Project ownership and active state. |
| Source Tasks.Parent_Type + Parent_ID | Legacy discriminator + untyped parent reference | Do not carry as target fields. Replace with required typed Sub_Tasks.Task_ID FK to the immediate Task parent. | Current writer requires the discriminator for new rows and only accepts the source SUB_ACTIVITY value; Parent_ID is resolved through that discriminator. The typed target FK removes the untyped pair. Historical direct-parent rows require explicit classification/reconciliation, not silent remapping. |
| Source Tasks.Sub_Activity_ID | Denormalized duplicate of immediate parent | Do not persist as a second parent field in the target. Its valid source value maps to Sub_Tasks.Task_ID. | Current writer derives it from the resolved immediate parent and also stores the same identity in Parent_Type/Parent_ID. |
| Source Sub_Activities.Main_WBS_ID | Derived Module ancestry | Do not persist as an independent Task parent or duplicate ancestor FK in the target; derive Module through Activity → Module. | Current writer derives it from Activity_ID and does not accept it as parent input. |
| Source Tasks.Activity_ID | Derived Activity ancestry | Do not persist as an independent Sub-Task parent or duplicate ancestor FK in the target; derive Activity through Task → Activity. | Current writer derives it from the immediate Task parent. |
| Source Tasks.Main_WBS_ID | Derived Module ancestry | Do not persist as an independent Sub-Task parent or duplicate ancestor FK in the target; derive Module through Task → Activity → Module. | Current writer derives it through the immediate Task parent and verifies the active same-Project ancestry chain. |

### 27.4 Integrity rules proposed from the evidence
1. Tasks.Task_ID and Sub_Tasks.Sub_Task_ID are separate, required, immutable primary identities; never infer entity type from the raw ID string.
2. Tasks.Project_ID and Sub_Tasks.Project_ID remain required typed Project references and must agree with the Project reached through the parent chain.
3. Tasks.Activity_ID is the sole immediate-parent FK for a Task; Sub_Tasks.Task_ID is the sole immediate-parent FK for a Sub-Task.
4. Module and higher-level Activity ancestry for Sub-Tasks is derived by traversing the typed parent chain. No duplicated source-era ancestor columns or polymorphic parent discriminator are target structures.
5. Historical rows whose source parent identity is missing, duplicated, direct-parent, cross-Project, inactive or otherwise inconsistent must be staged as explicit migration exceptions. Do not auto-reparent, normalize or discard them.
6. The target must validate uniqueness, existence, entity type, active/lifecycle eligibility and same-Project ownership before accepting writes or imported rows. Historical-reference and archive/restore rules remain governed by their existing findings and decisions.

### 27.5 Open contract items
- Exact target ID format/generator, collision policy and treatment of malformed historical IDs remain unresolved.
- Whether any denormalized ancestry projection is required for performance/reporting must be demonstrated by consumer evidence; it must not be retained merely because it exists in the source.
- Full field-level consumer, export/import and lifecycle acceptance closure remains outstanding for the other partial fields.
- Direct-parent and malformed historical rows require a deterministic classification process and explicit exception evidence.

### 27.6 Control alignment and status
This is a technical target-contract recommendation within DEC-001 through DEC-005, not a new binding decision. It preserves the approved hierarchy and the prohibition on silent normalization. Reuse existing hierarchy, identity, import and relationship findings; no duplicate finding, dependency, relationship or acceptance ID is created. The 47 PARTIAL_EVIDENCE statuses and five unrelated UNCLASSIFIED dictionary fields remain unchanged. WP-03 remains AUDITING; Gate 1 remains OPEN. No source code, runtime data, database, spreadsheet, TEST or Production resource was changed or accessed; no tests, imports, exports, migrations or deployments were run.


## 28. WP-03 Pass B — Task/Sub-Task scalar and operational field target contract (2026-12-15)

### 28.1 Evidence inspected
Re-read the current authoritative-branch source for Code.gs `apiSaveSubActivity`, `apiSaveTask`, `normalizeExecutionChildPayload_`, `preserveExecutionFields_`, `resolveExecutionBaselineDuration_`, `apiGetProjectWbsAndSchedule`, `apiGetGanttAndBaselines` and `apiArchiveExecutionRecord`; Security.gs `API_V2_OBJECT_SCHEMAS_`; index.html execution-child editor, edit-population and `handleSaveExecutionChild_`; ExecutionHierarchyProgress.gs `calculateExecutionHierarchyProgress_`; and the 64-row Task/Sub-Task field dictionary. This is static source review only.

The two write endpoints construct normalized objects by reading every mapped property from the request before the normalizer copies own-properties. Consequently, an omitted optional property becomes an own-property with value undefined; the preservation helper then treats it as supplied. This confirms the existing PMS-SCH-038 / DEP-130 defect. The active editor submits blank Sequence, omits Planned_Progress, actual dates and Actual_Duration, and submits the Task assignee email but not Assigned_To_User_ID. The latter remains separately governed by PMS-SCH-027 / PMS-GOV-004 / PMS-GOV-011.

Security's nested object schemas declare required Project_ID, immediate parent and display name, but most scalar properties are optional type checks rather than fully constrained semantic contracts. The writer validates finite non-negative numeric values for Sequence, quantities, weight and durations; progress is constrained to 0–100. Dates are accepted as strings without strict calendar-date or chronology validation. Status is an optional string with no backend domain allowlist. The UI offers four status values, but this UI list is not enforced by the endpoint.

The read endpoints return active Project-scoped hierarchy rows as records; Gantt/CPM consumes baseline dates and baseline duration. ExecutionHierarchyProgress consumes quantity, weighting and reported-progress inputs according to the selected Project Progress_Method. The active editor exposes code, name, description, sequence (hardcoded blank), owner, weight, unit, target/actual quantity, baseline dates, actual progress and status; it does not submit actual dates/duration or planned progress. Full per-field report/export/import consumer closure remains open and is not claimed here.

### 28.2 Proposed canonical scalar contracts
| Source field group (migration identification only) | Proposed canonical target contract | Source-backed behavior and unresolved decisions |
|---|---|---|
| Task/Sub-Task business code | Optional string display/business code on the corresponding canonical entity; never the primary key. Trim at the boundary; do not assume uniqueness until a business rule is approved. | Current writer trims and stores it; UI supplies it; WBS tree/hierarchical print omit it. Report/export/import map and uniqueness policy remain open. |
| Task/Sub-Task name | Required nonblank string display name. Canonicalize surrounding whitespace at the write boundary; preserve the actual user text otherwise. | Required by nested schema; normalizer tests trimmed nonblank but persists the untrimmed original. UI, WBS tree and hierarchical print display it. Maximum length and Unicode policy remain open. |
| Description | Optional nullable text/string; omission preserves, explicit clear empties. | Current writer stores optional input without type/length validation; editor supplies it, while WBS tree and hierarchical print omit it. Consumer and maximum-length contract remain open. |
| Sequence | Optional nullable non-negative numeric ordering value. Integer-only versus decimal ordering, stable tie-breaking and default ordering require an explicit rule; do not infer. | Writer Number-coerces and checks finite/non-negative; active editor always sends blank, creating the PMS-SCH-038 clear-on-edit risk. Tree/print omit it. |
| Unit | Optional nullable string/unit label. No controlled unit catalogue is evidenced; do not invent one. | Writer stores supplied text without type/domain validation; editor supplies it; progress engine and WBS tree/print do not consume/display it in the inspected paths. |
| Responsible party / assignee | Do not carry free-text identity as a target relationship. Define an explicit assignment contract that distinguishes an internal User reference (stable typed User_ID, active and same-Project validation, matching display/email snapshot) from an explicitly typed external contact. Permit unassigned. | The Task-side source free-text Responsible_Person is not resolved to a User. The Sub-Task-side UI sends Assigned_To_Email only; Assigned_To_User_ID is not sent and can be cleared by the writer. Do not infer internal users from email strings or silently convert historical free text. PMS-SCH-027 remains DESIGN_REQUIRED. Exact external-contact representation remains open. |
| Target quantity | Optional nullable finite numeric measure; require strictly positive only when a selected progress method needs it as a denominator/weight. Do not silently substitute zero for missing. | Writer accepts finite non-negative values; quantity-based methods require a positive target to calculate progress. UI supplies it. Precision, scale, unit compatibility and maximum remain open. |
| Actual quantity | Optional nullable finite non-negative numeric measure; keep distinct from accepted quantity evidence. | Writer accepts finite non-negative values. Quantity-based progress uses it; accepted-quantity progress uses governed acceptance evidence instead. UI supplies it. Precision, scale and correction/approval rules remain open. |
| Task/Sub-Task weight | Optional nullable finite non-negative numeric allocation, with a 0–100 cap and sibling total of 100 (tolerance 0.01) when Manually Approved WBS Weights is selected. Other progress methods must not impose manual-allocation semantics. | Writer validates finite/non-negative; progress engine enforces the cap and sibling total only for the manual method. The active editor supplies a value. Whether zero is allowed for each method and the exact target field names remain subject to one shared hierarchy weighting contract. |
| Baseline start/finish | Optional nullable date-only values, not arbitrary strings. Require valid calendar dates; enforce finish not earlier than start once calendar semantics are approved. | Current API accepts optional strings without real-date/chronology validation. Baseline duration can be derived when both dates exist; Gantt/CPM consumes baseline dates. Calendar-day versus workday interpretation and timezone handling must follow the approved Project calendar contract. |
| Baseline duration | Optional nullable finite non-negative numeric duration with an explicit unit (calendar or working days) in the target contract. If absent and both baseline dates are valid, derive under the approved calendar rule; do not convert invalid/reversed dates to a silent zero. | Current helper derives when dates exist and delegates to calculateDurationDays_; current source path does not establish a complete target unit/validation contract. Duration-Based Weighting consumes positive duration. Exact derivation semantics require calendar-contract reconciliation. |
| Actual start/finish | Optional nullable date-only values. Enforce real dates and approved chronology rules; do not infer actual dates from status or current time. | Current API accepts strings without strict validation; active editor does not submit them. No evidence supports automatic date creation. Cross-module/report consumer closure remains open. |
| Actual duration | Optional nullable finite non-negative numeric duration with explicit unit. Do not derive automatically from actual dates unless a separate approved rule requires it. | Current writer accepts numeric input; it does not derive it from actual dates. Active editor omits it. Unit and downstream consumers remain open. |
| Reported planned/actual progress | Canonical user-reported input values, nullable and finite within 0–100. Keep reported inputs distinct from calculated hierarchy outputs. | Writer validates 0–100 and mirrors values into Reported_* fields. Progress engine reads Reported_* when Progress_Input_Initialized is true; legacy rows without it use the original progress fields. Active editor submits actual but omits planned progress. |
| Calculated planned/actual progress | Derived outputs, nullable finite percentages within 0–100; computed from immediate children and the Project's selected progress method. Never accept as an authoritative user input when the hierarchy has children. | ExecutionHierarchyProgress derives parent values from children and selected weights; leaf values depend on reported inputs or quantity/accepted-quantity methods. Target should not conflate user-reported and derived values. |
| Progress input selector | Replace the implementation-specific boolean selector with an explicit, documented input/provenance mode or an equivalent deterministic migration rule. Do not preserve the source flag as an unexplained target field. | Current boolean determines whether the engine reads Reported_* or original progress columns; save writer sets it true. Exact target modes and migration defaults remain design-required. |
| Execution status | Required controlled lifecycle/business state only after a canonical status domain and transition rules are approved. Keep distinct from archive/lifecycle state and progress percentage. | UI offers Not Started/In Progress/Completed/Delayed; endpoint accepts any optional string and falls back to existing status or Not Started. The UI options are not sufficient evidence to freeze the target domain. |

### 28.3 Generated actor, timestamp and lifecycle contracts
- Creation and update attribution are system-generated from the authenticated request context, not caller-controlled fields. Target design should retain immutable creation attribution and refresh update attribution only on a successful mutation.
- The current actor label is `ctx.email`; password-login contexts may use a `username:<name>` label. It is not a proven Users.User_ID FK. The target should distinguish a resolvable authenticated principal FK from an immutable actor-label snapshot; do not backfill a principal FK from an email/username string without identity evidence.
- Creation and update timestamps are generated by the server. Target timestamp semantics, storage precision and timezone standard must be explicitly defined (recommend UTC instants); preserve original historical timestamps where valid.
- Archive state is controlled by the archive/restore lifecycle endpoint, not ordinary edit input. The target must model lifecycle transitions and their actor, timestamp, reason, reference checks and audit event together. Reuse existing lifecycle findings, including PMS-AUD-003; do not treat an archive flag as an ordinary editable scalar.

### 28.4 Persistence and UI contract required before implementation
1. Implement true omitted-versus-explicit-empty semantics in both entity writers. Construct normalized payloads only from caller-supplied own-properties or otherwise preserve existing values before persistence. An explicit clear/unassign operation must be distinguishable and field-specific. Reuse PMS-SCH-038 / DEP-130 / TST-SCH-014.
2. Align the editor with the target contract: do not hardcode blank Sequence; do not omit planned progress, actual dates/duration or stable assignee identity unintentionally; use separate controls/actions for explicit clearing and assignment changes.
3. Validate dates, numeric bounds, status transitions, Project/parent ownership and assignment identity server-side. Client controls are not validation authority.
4. Keep user-reported progress, accepted-quantity evidence and calculated hierarchy outputs separate and auditable.
5. Complete report, export, import, baseline, Gantt, schedule-risk and cross-module consumer mapping before finalizing physical fields or removing source columns.
6. Define exact null/default/clear semantics and maximum lengths/precision only from approved business rules; no silent defaults or coercion of ambiguous historical values.

### 28.5 Control alignment and remaining work
- Reuse PMS-SCH-027, PMS-SCH-038, PMS-GOV-004, PMS-GOV-011, PMS-AUD-003, DEP-130 and TST-SCH-014. Existing audit/dependency register records already cover the assignee and partial-update defects; no duplicate ID is created.
- No dictionary metadata status is promoted. The 47 PARTIAL_EVIDENCE fields and five UNCLASSIFIED fields remain unchanged. This tranche gives proposed classifications for scalar/operational groups but does not claim complete field-level consumer/import/export closure.
- WP-03 remains AUDITING; Gate 1 remains OPEN. This is a target-contract recommendation, not a binding decision, physical schema approval or implementation authorization.
- Static source review only. No source code, runtime data, database, spreadsheet, TEST or Production resource was changed or accessed. No tests, imports, exports, migrations or deployments were run.


## 29. WP-03 Pass B — reporting, scoped export and generic import boundary (2026-12-15)

### 29.1 Source scope
At the current branch HEAD, performed a lexical field-reference inventory across all 15 application source files (.gs/.html/.js) and then inspected the relevant source bodies for Code.gs `apiGetProjectWbsAndSchedule`, `apiGetGanttAndBaselines`, `apiExportScopedDatasetCsv`, `apiImportDatabaseFromGoogleSheet`, `apiGetProjectModuleReportData`, `apiGetProjectControlsInputs`, `apiGetPortfolioControlsSummary`, `apiGetProgressAndWeeklyReports`; index.html execution-child editor, edit-population, save payload and print/export actions; plus existing schema, ChangeSet, Governance, EVM and progress source files. The lexical counts are navigation evidence only; they are not treated as a semantic consumer audit by themselves.

### 29.2 Read and reporting boundary
- `apiGetProjectWbsAndSchedule` returns active, Project-filtered Module/Activity/Task/Sub-Task rows and active schedule dependencies. `apiGetGanttAndBaselines` likewise returns Project-filtered active hierarchy rows and baseline records when WBS Schedule view is permitted. Both expose the current row objects rather than a separately versioned canonical Task/Sub-Task DTO.
- `apiGetProgressAndWeeklyReports` reads Progress_Updates and Weekly_Reports, with module permission checks and Project scoping; it also consults WBS Schedule visibility for schedule-related context. Its source is a governed progress-log/report consumer, not a substitute for the full Task/Sub-Task field contract.
- `apiGetProjectModuleReportData` maps named Project modules to their own Project-scoped tables. It does not provide a dedicated canonical Task/Sub-Task report DTO. The project-controls and portfolio summary endpoints have separate module-permission and Project-scope rules; their hierarchy-specific Task/Sub-Task usage must be tracked by the existing PMO/report audit rather than inferred from a generic field-name match.
- The active execution-child editor exposes only a subset of fields. It displays and submits code/name/description, owner label, weight, quantities, unit, baseline dates, actual progress and status. It hardcodes Sequence blank and omits Planned_Progress, Actual_Start_Date, Actual_Finish_Date and Actual_Duration from its save payload. The edit population reads the same limited set. This directly intersects PMS-SCH-038 and PMS-SCH-027.
- The hierarchical WBS/Gantt and print/report paths are not a complete persistence interface: the field dictionary and prior source audit already record that code and description are omitted from the WBS tree/hierarchical print, while weighting and selected dates/progress values have specific consumers. No unsupported claim is made that every field is visible in every report.

### 29.3 Scoped CSV export contract
`apiExportScopedDatasetCsv('schedule', Project_ID)` selects the current schedule source tables for Module, Activity, Task, Sub-Task, dependency, baseline, Project calendar assignment, milestone and deliverable records. It filters each table by Project_ID, copies each source record's full set of properties (except the internal row index), adds an export record-type marker and converts the union of observed keys into CSV columns. It does not translate source fields to a new canonical Task/Sub-Task schema, transform polymorphic references into typed target references, or distinguish source-only derived fields from target fields.

Consequences for the target contract:
1. Schedule export must be versioned against the approved target schema and emit canonical entity names, typed identity and typed immediate-parent references.
2. Export must explicitly decide which values are persisted inputs, derived outputs, immutable snapshots and lifecycle/audit data. Derived ancestry must not be re-exported as an independently authoritative parent relationship.
3. Export must preserve typed entity identity even where raw string IDs collide across entity types.
4. Export must include a stable schema/version marker and explicit null/empty semantics. A union-of-keys CSV inferred from row objects is not a stable schema contract.
5. Project scoping and export authorization must remain enforced at the server boundary; export must not become a bypass for cross-Project references.

### 29.4 Generic database import boundary
`apiImportDatabaseFromGoogleSheet` is a whole-database transfer utility, not a canonical migration engine. It requires exact source/destination header count, names and order for each matching tab, sanitizes imported cell rows, snapshots destination data, creates a backup, clears and replaces matching destination rows, and rolls back from snapshots if an exception occurs. It excludes the API request ledger from the generic import and invalidates completed idempotency replay responses after import.

The inspected path does not perform per-row typed-FK validation, parent-chain integrity checks, entity-type-aware ID resolution, canonical field mapping, historical duplicate/orphan classification or Task/Sub-Task business-rule validation before replacement. Exact header equality protects a same-schema transfer; it does not establish target-schema or relationship correctness. It must not be used as the modernization migration path without a separately designed and accepted preflight/transform/validate/rollback process.

### 29.5 Required target consumer and transfer contract
- Define stable read DTOs for Project, Module, Activity, Task and Sub-Task rather than exposing physical storage rows directly.
- Reconcile all Task/Sub-Task fields against WBS editor, WBS tree, Gantt/CPM, schedule baseline capture/overlay, Project Controls, progress rollup, PMO summaries, quality acceptance, EVM evidence, governance/change-set references, print views, scoped CSV export and generic database transfer.
- For every consumer, identify whether it reads an input, calculated output, typed relationship, immutable snapshot, actor attribution or lifecycle state. Record the exact required projection and permission/Project-scope rule.
- Replace same-schema header-only import as the target migration process with a versioned import contract: source extraction; explicit source-to-target mapping; typed identity resolution; row/relationship validation; exception report; dry-run totals; approved application; read-back reconciliation; audit and rollback. No row is silently reparented, coerced, discarded or assigned a guessed default.
- Preserve the existing backup/rollback and transfer authorization safeguards, but do not treat them as substitutes for semantic validation.

### 29.6 Status and control alignment
This tranche refines existing schema-authority, import, export, hierarchy, EVM/quality reference and Task/Sub-Task field findings, including PMS-SCH-027/PMS-SCH-038/PMS-SCH-037, PMS-AUD-003, DEP-129/DEP-130 and the existing schema/import acceptance controls. No duplicate finding, dependency, relationship or acceptance ID is created. The 47 PARTIAL_EVIDENCE fields and five UNCLASSIFIED fields remain unchanged. WP-03 remains AUDITING; Gate 1 remains OPEN; no acceptance scenario is marked complete. Static source review only; no source, database, Google Sheet, TEST or Production resource was changed or accessed, and no test/import/export/migration/deployment was executed.


## 30. WP-03 Pass B — quality acceptance, EVM and lifecycle reference consumers (2026-12-15)

### 30.1 Quality Acceptance relationship contract
Governance.gs `apiRecordQualityAcceptance` accepts an Activity, Task or Sub-Task target and enforces exactly one leaf execution identity (with the Activity ancestry recorded alongside a Task/Sub-Task). It resolves the target row, verifies Project ownership, rejects archived targets, derives/checks the parent Activity and Module ancestry, and in Accepted Quantity-Based Accomplishment mode rejects acceptance against a non-leaf Activity or Task that still has active children. The current Quality_Acceptance record stores Activity_ID plus source Sub_Activity_ID/Task_ID and redundant Execution_Node_Type/Execution_Node_ID fields.

Target contract: retain a required Project FK and one typed execution target reference that cannot be ambiguous across entity key spaces; derive Activity and Module ancestry from the target chain rather than accepting independent conflicting ancestry values. Preserve leaf eligibility, Project ownership, archive/lifecycle checks, accepted quantity and unit, evidence documents, acceptance status, actor/time and immutable decision history. Keep accepted quantity distinct from Task/Sub-Task Actual_Quantity. Exact physical representation must be aligned with the already-approved typed relationship model; do not copy the current multi-column/polymorphic pattern unchanged.

### 30.2 Earned Value evidence relationship contract
EVM.gs `evmValidateEvidenceReferences_` resolves optional Activity, Task and Sub-Task references against their entity-specific tables, validates Project ownership and active lifecycle state, checks Task/Sub-Task ancestry, and rejects mismatched Activity ancestry. When an acceptance source is supplied, `evmValidateQualityAcceptance_` verifies Accepted status and matching typed execution references. Submission and review both revalidate the references; review rechecks mutable cross-module references before approval.

Target contract: EVM evidence must retain its own immutable evidence identity and typed execution-node reference, with any ancestor displayed or stored only as a validated derived snapshot. The target must preserve the source acceptance link, Project ownership, approval state, submitter/reviewer attribution, timestamp, evidence documents and baseline revision provenance. Reuse the completed EVM source-array audit; this section addresses only the Task/Sub-Task relationship contract and does not reopen the EVM array census.

### 30.3 Reparent/archive and historical-reference behavior
Code.gs reparent and archive guards inspect child/reference tables by source child-ID field and reject cross-Project or blocking references. Existing relationship audit section 25 and its correction establish that Progress_Updates, Quality_Inspections and Quality_NCR do not have direct Task/Sub-Task ID columns; scans for those absent columns cannot establish Task/Sub-Task reference protection. Direct child references are present in Quality_Acceptance and EVM_Earned_Value_Evidence. Active dependency references also block archive; dependency endpoints require the typed relationship contract already specified by PMS-SCH-018/019/020/023.

Target contract: use an explicit, exhaustive typed-reference registry for reparent/archive/delete safety. Each consumer relationship must declare target entity type, ID, Project ownership, lifecycle semantics and whether it blocks reparent/archive/hard delete. Do not infer protection from a generic scan of columns that a table does not actually contain. Preserve historical evidence links; never silently reparent or delete governed evidence.

### 30.4 UI and report projections
The WBS tree renders canonical hierarchy labels and currently displays IDs, names, selected responsible-party values, weights, baseline dates/duration and status. The project hierarchy/progress print projection includes entity type, ID, name, weight, actual/planned progress and status; the hierarchical schedule export adds responsible party, baseline dates and duration. These are purpose-specific projections, not full-row persistence exports. The target UI/report layer should use stable typed DTOs and display canonical entity names; it must not expose source-era physical field names or use raw ID strings without entity type.

### 30.5 Cross-module contract closure still required
- Complete the field-by-field impact mapping for the target Quality Acceptance and EVM typed references, including migration of source multi-column ancestry and rejection of ambiguous collisions.
- Reconcile quality inspection/NCR/progress-log consumer contracts against their actual schema fields; do not assume direct Task/Sub-Task references where none exist.
- Reconcile every reference-bearing table against archive, restore, reparent and hard-delete behavior, including active/inactive dependency history and cross-Project anomalies.
- Complete target DTOs and report projections for WBS, Gantt, progress, PMO, snapshots, CSV and import. The baseline snapshot source census already completed in the prior audit remains closed; only target typed-reference projection is outstanding.

### 30.6 Status and control alignment
Reuse the existing quality/EVM reference, typed schedule graph, archive/reparent, schema and acceptance controls, including PMS-SCH-018/019/020/023, PMS-SCH-022, PMS-AUD-003 and related DEP/TST records. No duplicate finding, dependency, relationship or acceptance ID is created. No acceptance scenario is promoted. The 47 PARTIAL_EVIDENCE fields and five UNCLASSIFIED fields remain unchanged. WP-03 remains AUDITING; Gate 1 remains OPEN. Static source review only; no source/data/TEST/Production change or test execution.


## 31. WP-03 Pass B — Project Controls, portfolio/PMO and baseline comparison projection (2026-12-15)

### 31.1 Project Controls and portfolio/PMO
Inspected Code.gs `apiGetProjectControlsInputs` and `apiGetPortfolioControlsSummary` bodies. Neither directly projects Task/Sub-Task scalar fields in its own returned Project Controls/portfolio summary contract. Project Controls obtains a CPM summary through the execution CPM helper; the CPM helper separately resolves active Activity/Task/Sub-Task nodes and validates their parent ancestry. Therefore the Project Controls relationship is an indirect schedule-network projection, not evidence that every Task/Sub-Task field is a PMO summary field. Portfolio controls aggregates project/module-level business measures and does not directly consume Task/Sub-Task field values in the inspected function.

The CPM adapter builds nodes from active hierarchy records, derives node name/type/parent metadata, and uses baseline duration (or derives it from baseline dates where missing) for schedule calculations. The target CPM DTO should use an explicit composite identity (entity type + entity ID), typed immediate-parent references and a stable display name; it must not rely on raw IDs as globally unique across entity tables. Baseline duration units and date/calendar interpretation must be consistent with the approved Project calendar and schedule contract.

### 31.2 Baseline comparison
The baseline snapshot writer/reader and Task/Sub-Task array provenance census were already completed and documented in the existing baseline audit sections. This tranche did not repeat that census. The remaining target projection requirement is to version the snapshot DTO and preserve typed identity for every Module/Activity/Task/Sub-Task record, including archived rows intentionally captured by the existing snapshot rule. Baseline comparison must match records by entity type + identity, not raw string ID alone; missing Task/Sub-Task arrays, duplicate IDs across entity types and malformed snapshot ancestry must fail closed or be surfaced as explicit review exceptions. Reuse the existing PMS-SCH-029 / PMS-SCH-022 controls and associated acceptance scenarios.

### 31.3 Governance/change-set and remaining cross-module scope
A lexical/source inspection of ChangeSet.gs found no direct Task/Sub-Task field identifiers. No direct Task/Sub-Task consumer is claimed for that module based on the inspected source. Generic prepared change-set behavior must still be checked against the eventual target schema and typed reference registry; absence of direct source field references does not waive schema-generation or import/export validation.

### 31.4 Consolidated consumer status
| Consumer | Evidence status | Target contract still required |
|---|---|---|
| WBS read/editor/tree | Direct; current DTO returns full source rows and editor submits a partial field set | Stable canonical DTO, complete field editing and omitted/clear semantics |
| Gantt/CPM | Direct hierarchy nodes; uses typed source tables but CPM node metadata is derived | Entity-type + ID composite identity, typed parent references, date/duration/calendar contract |
| Baseline snapshot/compare | Source census already complete | Versioned typed target DTO and collision-safe entity matching |
| Quality Acceptance | Direct typed Activity/Task/Sub-Task references | One typed execution target, derived ancestry, leaf and lifecycle rules |
| EVM evidence | Direct typed references; source-array audit already complete | Typed target reference and immutable provenance preservation |
| Progress/quality inspection/NCR | No direct Task/Sub-Task ID columns in inspected schemas | Preserve Activity-level semantics; do not fabricate child references |
| Project Controls/portfolio summary | No direct Task/Sub-Task scalar projection; Project Controls uses CPM indirectly | Stable CPM node DTO; avoid claiming unused scalar fields as report inputs |
| Hierarchical print/export | Partial selected fields | Versioned canonical projection; no source physical names |
| Schedule CSV export | Full source rows, no canonical mapping | Versioned target export, typed identities and explicit field classification |
| Generic database import | Same-header/order whole-tab replacement, no semantic migration preflight | Dedicated versioned transform, typed validation, exceptions and read-back |
| Governance ChangeSet | No direct Task/Sub-Task field identifiers found in inspected source | Verify compatibility against target schema/typed reference registry before implementation |

### 31.5 Status
This closes the inspected Project Controls/portfolio and governance source-scope check, but not the entire 64-field consumer matrix. Reuse existing PMS-SCH-022/PMS-SCH-029 and schema/import/export controls; no new finding/dependency/relationship/acceptance ID is created. No dictionary status is promoted. The 47 PARTIAL_EVIDENCE fields and five UNCLASSIFIED fields remain unchanged. WP-03 remains AUDITING; Gate 1 OPEN. Static source review only; no source/data/TEST/Production change or tests/migrations/deployments.


## 32. WP-03 Pass B — consolidated Task/Sub-Task 64-field target and consumer matrix (2026-12-15)

### 32.1 Scope and traceability
Consolidated all 64 dictionary/crosswalk fields (31 source Task rows and 33 source Sub-Task rows) against the existing findings in sections 27–31. Every field now has a matrix record with canonical target disposition, proposed role/type/requiredness, exact writer/reader/UI/CPM/baseline/progress/print/export/import consumer evidence where inspected, unresolved contract gap, migration rule and existing acceptance links. This is a consolidation of already-inspected source evidence; no completed source census was repeated. The 64 field crosswalk rows were updated in place. The closure matrix adds the 23 crosswalk fields not previously represented and refreshes all 41 existing Task/Sub-Task crosswalk records; it retains the 47 incomplete dictionary-field records unchanged. The matrix now contains 623 unique records.

### 32.2 Canonical hierarchy and identity
- Source Sub_Activities identity maps to canonical `Tasks.Task_ID`; source Tasks identity maps to canonical `Sub_Tasks.Sub_Task_ID`. These are distinct typed key spaces; each key is required, immutable and unique within its own entity. Preserve valid historical IDs. Generator/prefix, malformed/duplicate handling and exact historical collision process remain open; never infer identity from business Code.
- Canonical Task has one required immediate parent `Activity_ID`; canonical Sub-Task has one required immediate parent `Task_ID`. Both retain required `Project_ID`, which must match the Project reached through the parent chain. Validate exact-one, active, same-Project parent before write/import.
- Module ancestry for Task is derived through Activity; Activity and Module ancestry for Sub-Task are derived through Task→Activity→Module. Do not persist duplicate ancestor FKs. Compare source `Main_WBS_ID`/`Activity_ID` values during migration; conflicts are exceptions.
- The source Sub-Task `Parent_Type + Parent_ID` polymorphic pair is not a target structure. Resolve it only as a canonical Task parent and require agreement with source `Sub_Activity_ID`; direct Module/Activity parent rows, missing/duplicate IDs and conflicting pairs are migration exceptions, never auto-reparented. Target parent is one typed `Sub_Tasks.Task_ID` FK.

### 32.3 Field groups and target contracts
- **Identity/ownership/parent:** canonical typed PKs and required Project/parent FKs as above. The display/business Code is optional and never an identity; uniqueness is unapproved. Name is required nonblank. Description is optional nullable text. Sequence is optional nullable finite non-negative numeric, but integer-vs-decimal, default, tie-break and ordering behavior remain open; the current editor's blank Sequence submission must not clear an existing value.
- **Assignment:** source Task `Responsible_Person` is free text with no User_ID; it cannot be treated as a User FK or silently mapped to an internal User/external contact. Define an optional typed assignment distinguishing an active same-Project internal User from an explicitly typed external contact. Source Sub-Task `Assigned_To_User_ID` and `Assigned_To_Email` are one logical assignment pair; internal User_ID must resolve exactly once to an active same-Project User and email must match; external contact requires explicit type. Omitted update preserves; explicit reassignment/unassignment is atomic. Exact physical representation remains design-required. Reuse PMS-GOV-004/PMS-GOV-011/PMS-SCH-027 and TST-REF-013.
- **Unit/quantities/weight:** Unit is optional free-text label; no controlled unit catalogue or conversion is invented. Target/actual quantities are optional nullable finite non-negative measures; positive target is required only when the selected progress method uses it as denominator. Keep actual quantity distinct from accepted Quality quantity. Weight maps to canonical Task_Weight/Sub_Task_Weight but exact lower-level method-specific semantics remain open; do not copy Activity-only caps or sibling sums without evidence. Mixed-unit aggregation and Module basis remain governed by TST-SCH-008.
- **Baseline/actual schedule:** baseline and actual dates are optional strict date-only values. Reject malformed dates; chronology, timezone and calendar-day versus working-day semantics require approved Project calendar rules. Baseline duration is optional finite non-negative with an approved unit; derive only from a valid date pair after calendar semantics are approved. Actual duration remains optional and is not auto-derived from actual dates. The active editor omits actual dates/duration, so ordinary edit omission must preserve them. CPM/Gantt consumes baseline dates/duration; baseline comparison must match typed entity identity.
- **Progress provenance:** source Planned/Actual Progress are not automatically authoritative user inputs. Reconcile each row with Reported_Planned_Progress, Reported_Actual_Progress and Progress_Input_Initialized. Migrate as reported input only where source provenance establishes it; derived parent or ambiguous values are exceptions. Reported values are nullable finite 0–100 inputs; calculated hierarchy outputs remain derived. Replace the implementation-specific boolean with an explicit documented provenance mode; do not carry an unexplained selector into target.
- **Status/lifecycle/audit:** Status needs a canonical backend enum and transition contract; UI options alone do not approve it. Keep Execution_Status distinct from Archive/Restore lifecycle. Is_Archived maps to system-controlled lifecycle state through dedicated Archive/Restore actions, actor/time/reason/audit and typed reference guards. Created/Updated actor labels are event snapshots, not Users FKs; timestamps are server-generated and preserve historical values. UTC precision/storage standard remains programme-wide design input.

### 32.4 Consumer and transfer matrix findings
The matrix records exact consumer categories for each field. Direct consumers confirmed include WBS save/read, active editor, hierarchy progress engine, Gantt/CPM, baseline snapshot/compare, Quality Acceptance/EVM typed references, archive/reparent/delete guards, and selected print projections. Project Controls consumes hierarchy indirectly through CPM; portfolio summary and ChangeSet have no direct Task/Sub-Task scalar consumers in inspected paths. WBS tree/print omit some fields (including Code/Description); Sequence is blanked by the active editor; Planned Progress, actual dates/duration and stable Sub-Task User_ID are omitted from active edit payloads. Schedule CSV exports full source rows without canonical mapping; generic import is same-header whole-tab replacement, not a semantic migration engine. Print remains a partial projection and is not a persistence/export contract.

### 32.5 Existing controls, open blockers and acceptance coverage
Reused PMS-SCH-027, PMS-SCH-038, PMS-SCH-037, PMS-GOV-004, PMS-GOV-011, PMS-AUD-003, PMS-HIE-007, DEP-129/DEP-130, TST-SCH-014, TST-REF-013, TST-HIE-001, TST-REF-003 and TST-SCH-008. No new finding, dependency, relationship or test ID was created. All 64 field crosswalk rows link existing acceptance scenarios where relevant; all remain NOT_STARTED. No dictionary metadata status was promoted: Task/Sub-Task dictionary statuses remain 47 PARTIAL_EVIDENCE and 17 VERIFIED_SOURCE_REVIEW. Target assignment representation, ID generator/collision policy, Sequence semantics, lower-level weight semantics, date/calendar/duration basis, Execution_Status domain, progress provenance mode and full typed-reference/lifecycle registry remain unresolved. This tranche is target-contract consolidation, not canonical schema approval.

### 32.6 Validation and safety
The closure matrix contains 623 unique IDs and 20 columns; the WP-03 crosswalk retains 771 FIELD and 124 RELATIONSHIP rows and 16 columns. All 64 Task/Sub-Task field rows and eight existing relationship crosswalk rows are updated. No source code, runtime database, spreadsheet, Apps Script project, TEST or Production resource was modified or accessed. No test, import, export, migration or deployment was executed. WP-03 remains AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.


## 12. Binding target API naming clarification — 2026-12-17

The canonical hierarchy remains **Project → Module → Activity → Task → Sub-Task**. The existing source function names are migration/source references only:

- Source `apiSaveSubActivity` writes the logical Task; its target endpoint is `apiSaveTask`.
- Source `apiSaveTask` writes the logical Sub-Task; its target endpoint is `apiSaveSubTask`.

Accordingly, `apiSaveSubActivity` is not a target API name. The source function `apiSaveTask` must not be confused with the target Task endpoint. The target Sub-Task parent is a typed `Task_ID` reference; source `Sub_Activity_ID`, source `Parent_Type + Parent_ID`, and `SUB_ACTIVITY` are migration-source representations only. Preserve valid historical identity where possible and classify ambiguous ancestry as an exception rather than guessing. See the source-to-target endpoint mapping in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 8.


## 13. Archive/restore source-contract clarification — 2026-12-17

The existing source lifecycle endpoint `apiArchiveExecutionRecord` maps source `recordType=SUB_ACTIVITY` to canonical Task and source `recordType=TASK` to canonical Sub-Task. Its restore path resolves source `Parent_Type + Parent_ID` (or legacy fallback fields) but does not independently require a Task parent before resolution; the current progress engine rejects direct Module/Activity Sub-Task ancestry later and triggers rollback. The target Sub-Task restore contract must validate the typed immediate `Task_ID` FK before any write. Do not carry source `SUB_ACTIVITY`, `Parent_Type`, `Parent_ID` or legacy direct-parent options into the target schema/API.

The same endpoint accepts a `reason` argument but does not pass it to the audit writer; generic Archived/Restored text is recorded instead. DEP-131 remains OPEN. Target lifecycle authorization must select the independent entity-specific Archive or Restore action, never Edit. See `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 10. This is source evidence; no live records were inspected or changed.
