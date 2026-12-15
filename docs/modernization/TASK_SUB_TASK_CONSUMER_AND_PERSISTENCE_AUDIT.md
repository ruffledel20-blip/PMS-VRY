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
