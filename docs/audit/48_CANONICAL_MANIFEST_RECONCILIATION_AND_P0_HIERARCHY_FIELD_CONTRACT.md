# 48 — Canonical Manifest Reconciliation and P0 Hierarchy Field Contract

**Branch:** `audit/repository-review`  
**Review type:** Read-only static repository reconciliation and proposed contract  
**Application/database changes:** None  
**Approval status:** Draft; not approved for schema migration, initialization, or production use.

## 1. Reconciliation result

The current repository has three related but distinct schema representations:

1. `DatabaseSchemaManifest.gs`: runtime manifest projection. It declares 47 tables and 771 headers.
2. `DB_CONFIG.TABS` in `Database.gs`: central table-name registry with 44 entries.
3. Three phase-specific tables handled outside that central registry: `PMO_Snapshots`, `Client_Presentations`, and `Escalations`. They have dedicated resolvers/headers and must not be treated as orphaned solely because they are absent from `DB_CONFIG.TABS`.

The runtime manifest explicitly names `docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json` as its source, but that file is absent at the declared repository path in the reviewed branch (see finding/document 25). The runtime manifest says `authoritativeForFreshInitialization: false` and hierarchy `storageAlignmentStatus: PENDING`.

The central registry is therefore not a complete list of every table used by the application, and the runtime projection is not currently an approved initialization authority. Neither should be silently promoted to source-of-truth status.

### Required resolution

- Choose one versioned, checked-in canonical schema artifact as the sole authoring authority.
- Generate or deterministically validate the Apps Script runtime projection from that artifact; do not hand-edit two sources independently.
- Maintain a separately declared registry for phase-specific tables or bring them into the central registry only after exact reader/writer/initializer parity is proven.
- Add a zero-cost, offline/static parity test for table names, headers, hierarchy mappings, and manifest version.
- Keep fresh-initialization authority false until the complete schema, TEST initialization, backup/restore rehearsal, and regression gates are approved.

## 2. Canonical hierarchy identity contract

Business hierarchy: **Project → Module → Activity → Task → Sub-Task**.

| Canonical entity | Current table | Current primary key | Required parent identity |
|---|---|---|---|
| Project | `Projects` | `Project_ID` | None |
| Module | `Main_WBS` | `Main_WBS_ID` | `Project_ID` |
| Activity | `Activities_Schedule` | `Activity_ID` | `Project_ID`, Module via `Main_WBS_ID` |
| Task | `Sub_Activities` | `Sub_Activity_ID` | `Project_ID`, Module via `Main_WBS_ID`, Activity via `Activity_ID` |
| Sub-Task | `Tasks` | `Task_ID` | `Project_ID`, Module via `Main_WBS_ID`, Activity via `Activity_ID`, Task via `Sub_Activity_ID`; legacy `Parent_Type/Parent_ID` |

Canonical target table/key names remain:
- Project: `Projects / Project_ID`
- Module: `Modules / Module_ID`
- Activity: `Activities / Activity_ID`
- Task: `Tasks / Task_ID`
- Sub-Task: `Sub_Tasks / Sub_Task_ID`

The physical `Tasks` table currently stores Sub-Tasks. It cannot simply be renamed to canonical `Tasks`; the migration must stage a distinct Task table and preserve the existing Sub-Task records and all references.

### Identity invariants

- IDs are opaque strings. Do not parse, increment, regenerate, trim into a different identity, or reuse an ID from another entity type.
- Each entity primary ID is required, nonblank, unique within its entity table, and immutable after creation.
- Every hierarchy record must reference an existing Project.
- Every child must reference exactly one valid immediate parent of the permitted entity type.
- All denormalized ancestry fields must agree with the immediate-parent chain and Project ownership.
- Archived/missing parents cannot be used to create or reparent active descendants.
- Reparenting must continue to run the existing descendant/reference safety checks.
- Duplicate IDs must be reported as diagnostics; map construction must not silently overwrite duplicates.

## 3. Table-aware legacy field mapping

| Current field | Canonical meaning | Mapping rule |
|---|---|---|
| `Main_WBS_ID` | Module ID / Module FK | Map to `Module_ID` only in tables where source inspection confirms Module identity/reference. |
| `Sub_Activity_ID` | Task ID / Task FK | Map to `Task_ID` only in the current Task table or a confirmed Task-reference field. |
| `Task_ID` | Sub-Task ID | Map to `Sub_Task_ID` only where the current field identifies a Sub-Task. |
| `WBS_ID` | Usually Module FK in reviewed Quality/EVM records | Require table-specific confirmation; never globally replace. |
| `Parent_Type` | Typed immediate-parent discriminator | Legacy Sub-Task rows currently use `SUB_ACTIVITY` for Task. Canonical direction is `TASK`, through an explicit adapter. |
| `Parent_ID` | Immediate parent ID | For a Sub-Task, references the Task ID (currently `Sub_Activity_ID`). |

Quality Acceptance, EVM evidence, archive tokens, exports, reports, baselines, and both HTML templates contain legacy hierarchy terms. Preserve table-specific aliases until every reader/writer and indirect caller is migrated and regression-tested.

## 4. P0 field contract profile — evidence and unresolved decisions

This is a contract profile, not a claim that every business rule is approved. A field's exact header is inventoried in the runtime manifest; the semantics below distinguish observed behavior from proposed invariants and unresolved owner decisions.

### Project — `Projects`

| Field family | Fields | Proposed/observed contract | Open decision or evidence |
|---|---|---|---|
| Identity | `Project_ID` | Required opaque string; unique and immutable. | Verify all create/import/restore paths and legacy data. |
| Descriptive | `Project_Name`, `Client`, `Project_Description`, `Project_Category`, `Project_Manager`, `Project_Team`, `Project_Location`, `Remarks` | Text; preserve meaningful content and distinguish display labels from stored keys. | Requiredness, maximum lengths, multi-person encoding, and privacy classification need per-field evidence. |
| Financial | `Contract_Value`, `Approved_Budget`, `Currency` | Monetary values must be finite decimal amounts with explicit currency and rounding policy. | Currency source, supported ISO code list, scale, negative/zero policy, and blank semantics need owner decision. |
| Dates | `Contract_Start_Date`, `Contract_Completion_Date`, `Actual_Start_Date`, `Forecast_Completion_Date`, `Actual_Completion_Date` | Date-only values, not timestamps; strict real calendar date validation. | Ordering constraints and treatment of incomplete/unknown dates need confirmation. |
| Progress | `Progress_Method`, `Overall_Planned_Progress`, `Overall_Actual_Progress` | Progress method is a controlled key; progress values are numeric measures. | Method enum, 0–1 versus 0–100 scale, precision, and manual/derived ownership require confirmation. |
| Hierarchy configuration | `WBS_Hierarchy_Depth` | Integer configuration value; current save path has compatibility behavior requiring review. | Supported range and whether fixed depth remains a permanent policy. |
| Workflow | `Project_Status`, `Project_Health`, `Priority` | Separate controlled vocabularies; do not merge them into one enum. | Confirm exact allowed keys and transitions from authoritative server paths. |
| Lifecycle | `Is_Archived`, `Created_At`, `Updated_At` | Boolean archive flag; timestamps with explicit timezone/storage convention. | Legacy blank flag semantics and timestamp writer consistency require test evidence. |

### Module — current `Main_WBS`

| Field family | Fields | Proposed/observed contract | Open decision or evidence |
|---|---|---|---|
| Identity and ownership | `Main_WBS_ID`, `Project_ID` | Required opaque Module ID and required Project FK. | Confirm all import/restore and historical rows. |
| WBS metadata | `WBS_Code`, `WBS_Level`, `WBS_Type`, `Sequence`, `Parent_WBS_ID` | Code/type are text keys; level/sequence are integer-like; parent field requires explicit relationship semantics. | Whether Module nesting/Parent_WBS_ID is supported or legacy-only. |
| Description and responsibility | `Module_Name`, `Module_Description`, `Description`, `Responsible_Team_Lead`, `Created_By`, `Updated_By` | Text/identity references; avoid conflating free-text names with User_ID. | Canonical description field, responsible-person identity model, and audit actor source. |
| Weight | `WBS_Weight` | Numeric weighting input. | Scale, range, whether blank differs from zero, and normalization policy require owner approval. |
| Schedule | `Baseline_Start_Date`, `Baseline_Finish_Date`, `Baseline_Duration`, `Actual_Start_Date`, `Actual_Finish_Date`, `Actual_Duration` | Date-only fields plus numeric duration. | Duration unit, integer/fractional policy, calendar basis, and date ordering. |
| Progress | `Planned_Progress`, `Actual_Progress` | Numeric progress measures. | Scale, precision, derived versus reported ownership. |
| Workflow/lifecycle | `Status`, `Is_Archived` | Module-specific status vocabulary and Boolean archive flag. | Exact status values/transitions and legacy blank policy. |
| Concurrency/provenance | `Record_Revision`, `Change_Set_ID`, `Change_Request_ID`, `Updated_At` | Positive integer revision; optional references to governed change records; timestamp. | Requiredness and write ownership must match change-set contract. |

### Activity — current `Activities_Schedule`

| Field family | Fields | Proposed/observed contract | Open decision or evidence |
|---|---|---|---|
| Identity and ownership | `Activity_ID`, `Project_ID`, `Main_WBS_ID` | Required opaque ID; Project FK; required Module FK. | Validate all legacy rows and imports. |
| Schedule links | `Predecessor_ID`, `Dependency_Type`, `Lag_Or_Lead_Days` | Optional Activity predecessor reference; dependency key is controlled; lag/lead is signed whole number in observed validator. | Keep legacy predecessor compatibility distinct from normalized dependency table. |
| Description/responsibility | `Activity_Name`, `Responsible_Person`, `Remarks`, `Created_By_Email`, `Updated_By_Email`, `Updated_By` | Text plus actor identity fields. | Decide canonical user reference versus email/free-text display and avoid contradictory duplicate audit fields. |
| Weight/quantity | `Activity_Weight`, `Target_Quantity`, `Actual_Quantity`, `Unit_Of_Measure` | Weight numeric; quantities may be fractional; unit is explicit text/key. | Weight scale and quantity precision/unit inheritance require owner decision. |
| Schedule dates | `Baseline_Start_Date`, `Baseline_Finish_Date`, `Forecast_Start_Date`, `Forecast_Finish_Date`, `Actual_Start_Date`, `Actual_Finish_Date` | Date-only values. | Calendar/timezone, date-order and missing-value semantics. |
| Duration/variance | `Baseline_Duration`, `Schedule_Variance_Days` | Numeric duration and signed day variance. | Units, integer/fractional behavior, calendar vs elapsed days. |
| Progress | `Planned_Progress`, `Actual_Progress`, `Reported_Planned_Progress`, `Reported_Actual_Progress`, `Progress_Input_Initialized` | Separate derived and reported measures; initialization flag is Boolean. | Scale, precision, transition when switching methods, blank vs 0. |
| Critical/workflow | `Is_Critical`, `Status` | Boolean critical flag and Activity-specific status key. | Exact status enum and critical flag blank semantics. |
| Concurrency | `Record_Revision`, `Change_Set_ID`, `Change_Request_ID`, `Updated_At` | Positive integer revision, optional change references, timestamp. | Verify all writers and stale-update behavior. |

### Task — current `Sub_Activities`

| Field family | Fields | Proposed/observed contract | Open decision or evidence |
|---|---|---|---|
| Identity/ancestry | `Sub_Activity_ID`, `Project_ID`, `Main_WBS_ID`, `Activity_ID` | Task ID plus Project, Module and immediate Activity references; all must resolve to same ancestry. | Canonical target keys are Task_ID, Project_ID, Module_ID, Activity_ID. |
| Task metadata | `Sub_Activity_Code`, `Sub_Activity_Name`, `Description`, `Sequence`, `Responsible_Person` | Text and integer-like sequence. | Canonical Task_Code/Task_Name; responsible identity model and uniqueness scope. |
| Quantity/weight | `Unit`, `Target_Quantity`, `Actual_Quantity`, `Activity_Weight` | Explicit unit; quantity may be fractional; weight numeric. | Confirm weight semantic name, precision, unit inheritance, range. |
| Schedule | `Baseline_Start_Date`, `Baseline_Finish_Date`, `Baseline_Duration`, `Actual_Start_Date`, `Actual_Finish_Date`, `Actual_Duration` | Date-only and numeric duration. | Duration unit and schedule calendar rules. |
| Progress | `Planned_Progress`, `Actual_Progress`, `Reported_Planned_Progress`, `Reported_Actual_Progress`, `Progress_Input_Initialized` | Keep reported leaf values distinct from derived hierarchy values. | Scale, rounding, and who may edit reported values. |
| Workflow/lifecycle | `Status`, `Is_Archived` | Task-specific status and Boolean archive flag. | Exact enum, allowed transitions, blank archive policy. |
| Provenance | `Created_By`, `Created_At`, `Updated_By`, `Updated_At` | Actor identifiers and timestamps. | Canonical actor ID/email policy and timezone. |

### Sub-Task — current `Tasks`

| Field family | Fields | Proposed/observed contract | Open decision or evidence |
|---|---|---|---|
| Identity/ancestry | `Task_ID`, `Project_ID`, `Main_WBS_ID`, `Activity_ID`, `Sub_Activity_ID` | Current Task_ID is Sub-Task identity; Sub_Activity_ID is immediate Task FK. All ancestry must agree. | Canonical keys: Sub_Task_ID, Project_ID, Module_ID, Activity_ID, Task_ID. |
| Parent selector | `Parent_Type`, `Parent_ID` | Current saved Sub-Tasks use `SUB_ACTIVITY` and Task ID. | Canonical discriminator `TASK`; compatibility adapter must translate without losing old rows. |
| Task metadata | `Task_Code`, `Task_Name`, `Description`, `Sequence`, `Assigned_To_User_ID`, `Assigned_To_Email` | Code/name/description text; sequence integer-like; assignment should resolve User_ID with email compatibility only for legacy rows. | Unique code scope, assignment conflict policy, and email fallback rules. |
| Quantity/weight | `Unit`, `Target_Quantity`, `Actual_Quantity`, `Task_Weight` | Unit text/key; quantities may be fractional; weight numeric. | Precision, unit inheritance, weight scale/range. |
| Schedule | `Baseline_Start_Date`, `Baseline_Finish_Date`, `Baseline_Duration`, `Actual_Start_Date`, `Actual_Finish_Date`, `Actual_Duration` | Date-only and numeric duration. | Duration unit, timezone/date-only validation, ordering. |
| Progress | `Planned_Progress`, `Actual_Progress`, `Reported_Planned_Progress`, `Reported_Actual_Progress`, `Progress_Input_Initialized` | Reported leaf progress remains distinct from derived parent progress. | Scale, precision, blank/zero semantics. |
| Workflow/lifecycle | `Status`, `Is_Archived` | Sub-Task-specific status and Boolean archive flag. | Exact enum/transitions and legacy blanks. |
| Provenance | `Created_By`, `Created_At`, `Updated_By`, `Updated_At` | Actor and timestamp fields. | Canonical actor identity and timestamp timezone. |

## 5. Type and validation rules to implement only after approval

- **Identifier:** nonblank opaque string; uniqueness per entity; immutable; no numeric coercion.
- **Foreign key:** opaque string resolving to exactly one row of the expected entity type and same Project.
- **Date-only:** strict real `YYYY-MM-DD`; never infer timezone or convert to timestamp.
- **Timestamp:** valid instant; storage/display timezone explicitly defined and consistently round-tripped using spreadsheet timezone.
- **Boolean:** actual Boolean or a deliberately documented legacy sheet encoding; reject arbitrary truthy strings.
- **Integer:** finite safe integer within field-specific range; reject booleans, whitespace-only strings, fractions, NaN and Infinity.
- **Decimal:** finite numeric value with field-specific scale/range/unit; reject booleans and whitespace-only strings.
- **Currency:** versioned local allowlist of supported ISO 4217 codes; no network lookup or paid dependency.
- **Enum:** exact stored key from a table/workflow-specific allowlist; UI labels are separate display strings.
- **JSON:** parse, validate object/array shape, validate nested schema and enforce size/depth limits appropriate to field.
- **Optional value:** explicitly distinguish omitted, null, empty string, zero, false, and unknown. Never collapse them via generic `||` or `Number()` coercion.

Do not globally apply a single Status enum. Project, Module, Activity, Task, and Sub-Task may have separate approved vocabularies and transitions.

## 6. Free static acceptance checks

A repository-only test suite can use the free Node.js runtime and built-in modules, with no third-party package or paid service. It must not require Google credentials, Apps Script authorization, spreadsheet access, or live project data.

Minimum tests:

1. Manifest source artifact exists at the declared path.
2. Runtime manifest and canonical source have the same version, table keys, sheet names, ordered headers, and hierarchy mappings.
3. Every `DB_CONFIG.TABS` entry is represented in the schema inventory or explicitly documented as a compatibility/phase-specific exception.
4. Phase-specific tables are registered or documented with their resolver, headers, creation policy, and reader/writer references.
5. No duplicate table keys, sheet names, or headers within a table.
6. Every hierarchy entity has exactly one primary key declaration.
7. Legacy-to-canonical field mappings are table-scoped; no global replacement map exists.
8. API request/response schemas and endpoint names reference valid canonical entity keys or documented legacy adapters.
9. Every hierarchy FK has an expected target entity and Project ownership rule.
10. Static source checks identify all readers/writers for hierarchy IDs, parent selectors, archive state, and status fields.
11. Test fixtures include duplicate/blank IDs, missing Project, wrong-parent entity, cross-Project ancestry, archived parent, duplicate WBS code, dependency cycle, and reparent-with-references.
12. Tests prove diagnostics are read-only and cannot invoke fresh initialization, reset, import, or production deployment.

A separate Apps Script TEST suite must later verify runtime behavior against a disposable TEST spreadsheet. Static checks do not prove live spreadsheet data is valid.

## 7. Required migration and release gates

1. Complete source and business-owner decisions for every P0 field.
2. Approve a versioned canonical dictionary and generated runtime manifest.
3. Build read-only diagnostics that report all duplicate/blank IDs and invalid ancestry without authorizing initialization.
4. Identify a separate TEST Apps Script Script ID and TEST spreadsheet ID; independently deny known production identifiers.
5. Take and verify a TEST backup; rehearse restore.
6. Run a dry-run migration report; do not mutate during preflight.
7. Stage canonical tables while preserving old tables, all IDs, and legacy aliases.
8. Reconcile row counts, primary IDs, foreign keys, ancestry, archives, dependencies, baselines, progress, quality, EVM, reports, exports and audit links.
9. Test all create/update/reparent/archive/restore/delete/import/export and rollback workflows.
10. Obtain explicit approval for TEST cutover; production requires a separate explicit approval.

## 8. Safety conclusion

This review defines the P0 hierarchy contract direction and identifies which semantics remain undecided. It does not authorize changing tabs, headers, IDs, API names, status values, or production data. Existing locks, permission checks, duplicate-aware writes, ancestry validation, archive protections, audit events, and compensating rollback must be preserved.


## 11. Canonical schema source authority and diagnostics — Document 66

Document 66 confirms the expected JSON source manifest is absent and the runtime manifest is non-authoritative. Fresh initialization must remain blocked until hierarchy storage alignment is approved. The read-only diagnostic must be able to report a draft/non-authoritative schema without invoking any initialization path. One canonical source of truth must be chosen; tests should compare generated runtime projection against that source. No test runner or package manifest currently exists.
