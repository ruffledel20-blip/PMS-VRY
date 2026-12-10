# PMS-VRY Execution-Hierarchy and Schema-Diagnostic Review

**Source reviewed:** `audit/repository-review` snapshot of application code  
**Method:** Read-only static source tracing. No Apps Script execution, Google Sheets access, database mutation, deployment, or production configuration change occurred.

## 1. Hierarchy currently implemented by the application

The operational storage model is currently:

| Business level | Current sheet | Current ID |
|---|---|---|
| Project | `Projects` | `Project_ID` |
| Module | `Main_WBS` | `Main_WBS_ID` |
| Activity | `Activities_Schedule` | `Activity_ID` |
| Task | `Sub_Activities` | `Sub_Activity_ID` |
| Sub-Task | `Tasks` | `Task_ID` |

This mapping is not merely inferred from sheet names. The save functions explicitly implement it:
- `apiSaveMainWbs()` saves a Module into `Main_WBS`.
- `apiSaveActivity()` requires a Module parent and saves an Activity into `Activities_Schedule`.
- `apiSaveSubActivity()` requires an Activity parent and saves a Task into `Sub_Activities`.
- `apiSaveTask()` requires a `SUB_ACTIVITY` parent and saves a Sub-Task into `Tasks`.

The parent resolver validates the immediate parent, project ownership, and all ancestry links. The Sub-Task save path explicitly rejects direct Module or Activity parents. The progress calculator also validates parent ancestry and duplicate/missing IDs before calculating when execution child records are present.

**Assessment:** the strict Project → Module → Activity → Task → Sub-Task business hierarchy is substantially represented in the current write and progress-calculation paths. The principal mismatch is the physical storage naming contract, already tracked as PMS-DB-002. Do not rename sheets or ID columns as a cosmetic cleanup: that would affect many callers, historical records, and cross-module references.

## 2. Existing hierarchy safeguards worth preserving

Static tracing found these safeguards:
- A Module must belong to an existing project.
- An Activity must reference a Module in the same project.
- A Task must reference an Activity in the same project, with matching Module ancestry.
- A Sub-Task must reference an immediate Task parent; direct Module/Activity parent relationships are rejected.
- Archived parents cannot receive new or updated children.
- Re-parenting is blocked when governed records, progress, quality, earned-value evidence, or Unified Actions still reference the node.
- Progress roll-up uses preserved `Reported_*` inputs so calculated parent progress does not overwrite user-entered leaf progress.
- Mutations use a script lock and save/audit helpers with read-back checks and compensation paths.

These are important regression-test requirements for any future refactor.

## 3. New finding: read-only hierarchy audit can miss duplicate or blank IDs

The read-only audit constructs `Map` indexes for Modules, Activities, and Tasks. Duplicate keys overwrite earlier rows silently. It also does not independently reject blank IDs for every hierarchy level. By contrast, `calculateExecutionHierarchyProgress_()` has an explicit `assertUnique()` helper that rejects blank or duplicate IDs and verifies project ownership.

**Impact:** after the manifest gate is resolved, the schema audit could incorrectly report hierarchy data as matching when duplicate or blank IDs exist. This is recorded as **PMS-DB-003** in the findings register.

**Required improvement:** add read-only checks for unique, nonblank IDs at all four execution-node levels and verify every hierarchy row points to an existing Project. Report multiple defects as diagnostics; do not stop at the first one and do not authorize migration or initialization.

## 4. Schema-audit execution is currently gated

`auditPmsDatabaseSchemaReadOnly_()` currently calls `validateFreshDatabaseManifest_()` before it performs the read-only inspection. The current manifest is marked non-authoritative and its storage alignment is pending, so the fresh-initialization validator rejects it. This confirms PMS-DB-001: diagnostic validation should be separated from the stricter authorization gate for creating a fresh database.

Do not change the manifest to authoritative merely to make the audit run. First reconcile the intended storage contract, actual application mappings, all references, migration requirements, and test fixtures.

## 5. No action required from the user yet

This pass was source-only. It did not require access to Google Drive, Google Sheets, Apps Script, or Script Properties. Continue the remaining static review before asking for a dedicated TEST project and spreadsheet. No source code was changed.

## 6. Naming direction — user preference

The user prefers updating the database sheet/tab names to match the execution hierarchy. The proposed target names are:

| Business level | Current tab | Target tab |
|---|---|---|
| Project | `Projects` | `Projects` |
| Module | `Main_WBS` | `Modules` |
| Activity | `Activities_Schedule` | `Activities` |
| Task | `Sub_Activities` | `Tasks` |
| Sub-Task | `Tasks` | `Sub_Tasks` |

This is a **target naming decision for planning**, not authorization to rename any live spreadsheet tabs or modify application code.

### Compatibility approach

For the initial migration design, preserve existing record values and existing ID column names unless a separate, fully traced ID-column migration is justified and explicitly approved. In particular, the current Task records use `Sub_Activity_ID`, and current Sub-Task records use `Task_ID`; those names are legacy terminology but changing them would expand the scope across application code, integrations, and historical data.

Before any rename, inventory every reference to the five tab names across server-side code, HTML/client code, schema manifest, initializers, tests, formulas, and any connected spreadsheet workflows. Design and test the migration on a separate TEST spreadsheet first, with a verified backup and rollback plan. Production remains untouched absent explicit approval.


## 7. Project-wide canonical naming and data-contract standard

The user has clarified that consistency must cover the **entire application**, not only spreadsheet tabs. The canonical business vocabulary is:

**Project → Module → Activity → Task → Sub-Task**

This standard is a target for the audit, architecture, and future modernization plan. It is not authorization to perform a bulk rename or alter production data.

### 7.1 Where the vocabulary must be consistent

The audit and eventual migration plan must cover:
- Spreadsheet tab names, header labels, primary IDs, foreign keys, and relationship fields.
- Apps Script filenames, functions, variables, constants, object properties, API request/response fields, and internal data structures.
- HTML templates, JavaScript client code, page titles, navigation, labels, buttons, form fields, tables, filters, validation messages, and reports.
- Tags, categories, status values, enumerations, configuration keys, log messages, test names, fixtures, and documentation.
- Any integrations, formulas, named ranges, triggers, and stored historical values that depend on current names.

### 7.2 Target hierarchy labels and storage names

Use singular business entity names in prose and code concepts, and plural names for collection/tab names:

| Concept | Canonical entity label | Target collection/tab | Target ID field (subject to reference inventory) |
|---|---|---|---|
| Top level | Project | `Projects` | `Project_ID` |
| Level 2 | Module | `Modules` | `Module_ID` |
| Level 3 | Activity | `Activities` | `Activity_ID` |
| Level 4 | Task | `Tasks` | `Task_ID` |
| Level 5 | Sub-Task | `Sub_Tasks` | `Sub_Task_ID` |

The ID-field column is the **desired naming direction**, not an approved schema change. Existing legacy identifiers (including `Main_WBS_ID`, `Sub_Activity_ID`, and the current `Task_ID` usage) must remain compatible until every reader, writer, formula, integration, and historical-data dependency has been inventoried and a TEST migration has passed. In particular, do not reassign or regenerate existing IDs merely to change their labels.

### 7.3 Naming rules to apply consistently

- Use the exact business terms **Project**, **Module**, **Activity**, **Task**, and **Sub-Task**. Do not use legacy aliases such as WBS, Main WBS, Sub-Activity, or generic “item” when the specific hierarchy level is known.
- Use plural collection names: `Projects`, `Modules`, `Activities`, `Tasks`, `Sub_Tasks`.
- Use a consistent ID pattern based on the entity name, such as `Project_ID`, `Module_ID`, `Activity_ID`, `Task_ID`, and `Sub_Task_ID`, once migration compatibility is proven.
- Use explicit parent relationship names. Each child must identify its immediate parent and project ownership; avoid ambiguous generic parent fields where the relationship type can be named.
- In user-facing text, display “Sub-Task” with a hyphen. Internal identifier syntax may use `Sub_Task` where spaces and hyphens are unsuitable.
- Use one documented casing convention per context (for example, PascalCase for entity/type names, camelCase for JavaScript functions and variables, UPPER_SNAKE_CASE for constants, and the agreed underscore format for sheet headers). Do not mass-reformat code until current Apps Script and client-side dependencies are mapped.
- Tags, status strings, category values, and enum members must come from documented canonical lists. Avoid spelling variants, inconsistent capitalization, and duplicate synonyms. Preserve legacy stored values through explicit compatibility mappings during migration; never silently reinterpret historical records.
- Every field must have a documented meaning, type, allowed values, null/blank behavior, validation rule, and owner. IDs and foreign keys are strings unless a verified existing contract establishes otherwise; dates, timestamps, quantities, percentages, currency amounts, booleans, and status values must not be mixed or coerced implicitly.
- Numeric fields must define units and precision (for example, hours versus days, amount plus currency, and percentage as either a documented fraction or a documented 0–100 value). Date-only values must be distinguished from timestamps and use a documented timezone policy.
- API request and response objects, spreadsheet headers, and UI form names must map through one canonical data dictionary rather than independently inventing labels.

### 7.4 Required audit work before implementation

1. Build a complete old-name → canonical-name inventory, including exact strings and all direct and indirect references.
2. Identify collisions and ambiguous terms (especially the current `Tasks` tab, which stores Sub-Tasks, and the current `Task_ID`, which identifies a Sub-Task).
3. Produce a canonical schema/data dictionary covering every hierarchy table, field, type, relationship, enum/tag, validation rule, and compatibility alias.
4. Define a staged migration with compatibility reads/writes where needed, backup, verification, and rollback.
5. Run the migration and regression tests only against a separate TEST spreadsheet and TEST Apps Script project first.
6. Obtain explicit approval before any production schema, stored-data, code, or deployment change.

**Current state:** naming standard captured for planning only. No tabs, headers, IDs, code identifiers, strings, tags, or data types have been renamed or modified.
