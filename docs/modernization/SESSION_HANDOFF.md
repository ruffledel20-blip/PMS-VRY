# PMS-VRY Session Handoff

**Last updated:** 2026-12-12  
**Programme baseline:** 1.0  
**Current branch:** `modernization/control-baseline`  
**Current phase:** Establish programme control baseline; then resume structured source audit.  
**Production status:** Untouched; no production action authorized.

## Governing references

Read these files before continuing:
1. `MASTER_CONTROL.md`
2. `DECISION_LOG.md`
3. `WORK_PACKAGE_STATUS.md`
4. `MASTER_AUDIT_REGISTER.csv`
5. `DEPENDENCY_REGISTER.csv`
6. This file.

## Binding architecture and constraints

- Project → Module → Activity → Task → Sub-Task.
- Canonical physical targets: Projects/Project_ID; Modules/Module_ID; Activities/Activity_ID; Tasks/Task_ID; Sub_Tasks/Sub_Task_ID.
- Full-project refactor, not only table renaming.
- Zero-cost policy.
- Preserve history and IDs wherever possible; no silent normalization.
- Canonical schema and dependency inventory before runtime schema changes.
- TEST before production; production untouched without explicit authorization.
- Trusted Administrator alone has global authority; configurable permissions for other roles with independent project scoping.
- Drawer/popup entry and update UI where applicable.

## Verified repository facts at baseline creation

- Repository: `ruffledel20-blip/PMS-VRY`, default branch `main`.
- Root contains application source including `Code.gs`, `Database.gs`, `DatabaseSchemaAudit.gs`, `DatabaseSchemaManifest.gs`, `Security.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs`, `ExecutionHierarchyProgress.gs`, `FreshDatabaseInitializer.gs`, `FreshDatabaseAdminBootstrap.gs`, `index.html`, `Presentation.html`, and related files.
- At baseline creation, `docs/modernization/` did not exist on `main`.
- A separate branch `modernization/control-baseline` was created from `main`; control documents are being established there.
- No production database was accessed or changed.

## Carried-forward findings

The audit register contains findings from prior source inspections. They must be revalidated against current source before implementation. Particularly important:
- legacy storage names and IDs remain in runtime configuration;
- physical table-name collision between legacy `Tasks` (logical Sub-Task) and canonical `Tasks` (logical Task);
- schema manifest is pending/non-authoritative and its referenced canonical JSON file was absent from the inspected tree;
- read-only schema audit appears coupled to fresh-initialization validation;
- hard-coded permission ceilings and read-only permission matrix conflict with agreed configurable permission model;
- hierarchy strictness differs across save, progress, Quality Acceptance, EVM and restore paths;
- some governance records may permit Activity and separately supplied Module/WBS references to disagree;
- reporting/export permission aliases still require canonicalization.

## WP-03 schema census progress

- Rechecked `Database.gs`: `DB_CONFIG.TABS` contains 44 runtime keys; execution storage keys still use `Main_WBS`, `Activities_Schedule`, `Sub_Activities`, and `Tasks`.
- Rechecked `DatabaseSchemaManifest.gs`: 47 table definitions; 44 match runtime keys/names, plus three auxiliary definitions. The manifest still declares `authoritativeForFreshInitialization: false`, `storageAlignmentStatus: PENDING`, and a legacy internal storage mapping.
- Confirmed target mapping in manifest architecture: Projects/Project_ID; Modules/Module_ID; Activities/Activity_ID; Tasks/Task_ID; Sub_Tasks/Sub_Task_ID.
- Created `SCHEMA_INVENTORY.csv` with all 47 table definitions and their headers.
- Created `LEGACY_TO_CANONICAL_MAPPING.csv` with the five entity-level mappings. Field and foreign-key mapping remains pending.
- Created `TEST_AND_ACCEPTANCE_REGISTER.csv` with initial cross-work-package test scenarios.
- Scanned all 16 root source files directly for legacy hierarchy identifiers after GitHub code search returned no indexed matches. Counts and file/line totals are recorded in `SOURCE_INVENTORY.csv`; the scan is a locator, not proof of exhaustive semantic dependency review.
- Expanded `DEPENDENCY_REGISTER.csv` with source-file reference census entries.
- Confirmed the runtime manifest currently defines table keys, sheet names and header arrays but does not define field types, nullability, validation rules, foreign-key metadata, defaults or field descriptions. Therefore it is not yet a complete data dictionary.
- Reconfirmed `FreshDatabaseInitializer.gs` requires exactly 47 manifest tables and 44 runtime tab keys; the 3 extra tables are auxiliary. Current runtime keys and manifest table names match each other, so this is not a current parity defect; the problem is their agreed target storage names are not yet aligned.
- Reconfirmed `DatabaseSchemaAudit.gs` calls `validateFreshDatabaseManifest_()` before performing its read-only audit. This blocks the audit while the manifest is pending/non-authoritative.
- The source comment in `DatabaseSchemaManifest.gs` still references `docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json`; that exact canonical JSON file is not yet present on this branch.

## WP-03 field and relationship census progress

- Created `HIERARCHY_FIELD_REFERENCE_MAP.csv` with candidate canonical field mappings and evidence for core hierarchy, quality acceptance, EVM evidence, progress, milestones, deliverables, risks, issues, weekly reports, financial, procurement, workload and schedule dependency references.
- Created `RELATIONSHIP_REGISTER.csv` with immediate hierarchy relationships, denormalized ancestry, polymorphic legacy parent fields, schedule dependencies and ancillary Module links.
- Created `FIELD_DICTIONARY_BASELINE.csv` covering all 771 fields across 47 manifest tables. It includes candidate canonical names, relationship references, any same-named API schema type declaration found in Security.gs, and an explicit `UNCONFIRMED` status where evidence is absent. API type matches are provisional because a field-name match alone does not prove the type/requiredness for every table and endpoint.
- Current WP-03 field map covers 46 hierarchy-related field mappings and the relationship register contains 35 relationship entries; this is an initial focused census, not a complete FK inventory.
- Confirmed canonical Task is legacy `Sub_Activities` (`Sub_Activity_ID`→`Task_ID`); canonical Sub-Task is legacy `Tasks` (`Task_ID`→`Sub_Task_ID`). The `Tasks.Sub_Activity_ID` legacy field is the immediate Task parent for valid Sub-Tasks.
- Confirmed `apiSaveTask` rejects direct Module/Activity parents and requires legacy `Parent_Type=SUB_ACTIVITY`; however `resolveExecutionParent_` accepts MAIN_WBS, ACTIVITY and SUB_ACTIVITY, and UI render helpers still recognize legacy direct-parent records. This remains a consistency/reconciliation issue, not proof the ordinary save endpoint accepts invalid new rows.
- Confirmed Quality Acceptance `Sub_Activity_ID` identifies logical Task, `Task_ID` identifies logical Sub-Task, and `Execution_Node_Type` writes legacy labels `SUB_ACTIVITY` / `TASK`. Canonical enum mapping must be `TASK` / `SUB_TASK` respectively, while preserving Activity.
- Confirmed EVM evidence uses the same legacy node field mapping; its validator can resolve legacy direct parent types through the permissive resolver, so strict canonical parent validation is required.
- Confirmed Module metadata `WBS_Level`, `WBS_Type`, `Parent_WBS_ID` needs disposition: current save writes level 1/type Module and clears Parent_WBS_ID; no active consumer for Parent_WBS_ID was found in the scanned source. Historical data still must be inspected before removal.
- Ancillary Module references are not all equivalent: progress, milestones, deliverables, weekly reports, financial/procurement and team workload may be Module-scoped or project-wide; related Module links on risks/issues are optional associations. Requiredness and cardinality remain open.

## Activity field and schedule-dependency audit update

- Added `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` after tracing `apiSaveActivity`, dependency normalization, and Activity consumers in `Code.gs`, `index.html` and `Presentation.html`.
- Confirmed required active same-project Module parent; same-project active predecessor checks; update-time self/cycle checks; progress input preservation; default FS/zero lag; integer lag including negative lead; and separate ownership of legacy Activity predecessor fields vs CPM Dependencies records.
- Added findings `PMS-SCH-015` to `PMS-SCH-018`: dual dependency representation, incomplete explicit date/status/boolean/lag bounds, unresolved Activity weight semantics, and a shared polymorphic Dependencies table whose relationship class and endpoint types are not explicit.

## Core execution field audit update

- Added `CORE_EXECUTION_FIELD_AUDIT.md` after inspecting the Project create/update, Module save, Activity save, Task save, Sub-Task save and shared execution-child normalization contracts.
- Confirmed Project creation defaults and numeric bounds; Module required fields, code uniqueness and constant WBS metadata; Activity's required active same-project Module parent; Task's immediate Activity parent; Sub-Task's immediate Task parent; shared numeric/progress validation.
- New open dispositions: `PMS-SCH-013` (WBS_Hierarchy_Depth meaning vs canonical hierarchy) and `PMS-SCH-014` (weight/date/status semantics need table/workflow-specific rules). These are source findings, not schema approvals.

## Cross-work-package dependency control

- Added `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` with seven explicit dependency groups linking canonical naming, execution parent/ancestry, Quality Acceptance/EVM identity, project scope, configurable permissions, schema/migration authority and UI/resource mapping.
- WP-01 and WP-02 remain in AUDITING status; this is a targeted impact-review requirement, not a restart. Do not close either package until its linked dependencies have explicit design dispositions and acceptance tests.
- Current source reconfirmation: `Security.gs` still applies `getRolePermissionCeiling_()` in effective permission calculation; `assertPermission_()` checks project assignment independently; `getRolePageAccess_()` remains a separate role-based page map. These are existing-source observations, not implementation changes.

## Exact next actions

1. **Continue dependency contract audit:** inventory every Dependencies table writer/import/report, classify Activity CPM versus execution-hierarchy edges, and specify explicit relationship class and typed endpoint fields plus graph-scoped cycle checks.
2. **Validate table-specific field types and requiredness:** use each endpoint's schema, writer, reader and validators. Do not treat a same-named API field declaration as proof for every table. Replace provisional type/requiredness matches with evidence-backed table-specific definitions.
3. **Complete core-table field semantics:** finish Project, Module, Activity, Task and Sub-Task field descriptions, nullability, defaults, ranges, enum/status domains, ownership and derived-field rules. Explicitly disposition Module metadata `WBS_Level`, `WBS_Type`, and `Parent_WBS_ID`.
4. **Complete ancillary-table relationship census:** inspect every `Main_WBS_ID`, `WBS_ID`, `Related_Main_WBS_ID`, `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, `Source_Record_ID`, and JSON-embedded ID reference. Confirm project-wide vs Module-scoped optionality for progress, milestones, deliverables, reports, risks, issues, finance, procurement, workload, quality and EVM.
5. **Inspect all remaining schema fields:** classify each of the 771 fields as key, FK, denormalized ancestry, business value, enum, audit metadata, JSON payload, configuration or deprecated/unused candidate; cite actual writer/reader/validator evidence.
6. **Complete dependency reconciliation:** link each relationship and field to every backend endpoint, UI component, report/export, initialization routine and test that consumes it.
7. **Schema audit design:** document read-only schema inspection independent of fresh-initialization approval; no writes, binding changes or production access.
8. Only after the above is complete, produce the approved canonical JSON schema and final data dictionary, then reconcile runtime manifest/initializer contracts.

No runtime schema changes, migration, database binding or production changes are authorized during this audit.
