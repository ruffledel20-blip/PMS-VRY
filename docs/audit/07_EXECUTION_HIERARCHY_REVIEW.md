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
