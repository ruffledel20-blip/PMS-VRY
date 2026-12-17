# Target Database Schema and Source-Code Reconciliation

**Programme:** PMS-VRY Comprehensive Modernization Programme  
**Work package:** WP-03 (primary), WP-04 (supporting migration-readiness)  
**Status:** AUDITING — preliminary source-authority findings only  
**Branch reviewed:** `modernization/control-baseline`  
**Review date:** 2026-12-15

## 1. Purpose and governing rule

The target database is to be designed from the approved application architecture, complete source-code behavior, business workflows, and verified consumer contracts. The existing Production database, existing tab names, existing headers, and source-era schema are migration evidence only; they do not determine the target design.

The approved hierarchy is Project → Module → Activity → Task → Sub-Task. The canonical hierarchy storage targets already binding under DEC-001/002 are:

| Entity | Target tab | Primary ID |
|---|---|---|
| Project | Projects | Project_ID |
| Module | Modules | Module_ID |
| Activity | Activities | Activity_ID |
| Task | Tasks | Task_ID |
| Sub-Task | Sub_Tasks | Sub_Task_ID |

This is a whole-application target, not a compatibility layer. Source-era hierarchy names, headers, IDs, tags, aliases, permission keys, and physical tabs must not remain as active target structures. They may appear in this audit only to identify and trace existing source behavior for controlled migration.

## 2. Repository and branch scope verified

The repository currently exposes three branches: `main`, `audit/repository-review`, and `modernization/control-baseline`.

- `modernization/control-baseline` is the programme control branch and contains the active modernization registers and handoff.
- `audit/repository-review` contains the broader source/audit-document history, including many prior source review artifacts not present on the control branch.
- `main` is a smaller branch and is not the programme control branch.

All three branch trees were enumerated. The core Apps Script files (including Code.gs, Database.gs, DatabaseSchemaManifest.gs, FreshDatabaseInitializer.gs, DatabaseSchemaAudit.gs, Security.gs, Governance.gs, ChangeSet.gs, EVM.gs and ExecutionHierarchyProgress.gs) are present across the branches. This establishes branch/file presence only; it is not a claim that every source file or every commit across all branches has been semantically diffed. Further source reconciliation must compare branch-specific versions before selecting evidence.

## 3. Initial source-authority findings

### 3.1 Runtime manifest is not approved as the target schema

The current `DatabaseSchemaManifest.gs` declares:

- manifestVersion: `2026-12-10-hierarchy-storage-alignment-pending`;
- `authoritativeForFreshInitialization: false`;
- 47 table definitions;
- the approved five-level execution hierarchy;
- `storageAlignmentStatus: PENDING`;
- canonical required hierarchy mappings to Projects, Modules, Activities, Tasks and Sub_Tasks;
- a separate internal mapping that still points to source-era physical structures.

Therefore, the 47-table manifest is an inventory/source-contract artifact, not an approved target database specification. Its current physical names and headers must not be adopted wholesale as the final schema.

### 3.2 Fresh initializer is coupled to the current registry and permission seed

The current `FreshDatabaseInitializer.gs` validates the manifest against `DB_CONFIG.TABS`, expects the current role-permission table, and seeds default role-permission records during fresh initialization. This means changing only the manifest would not be sufficient: the initializer, DB_CONFIG registry, permission contract, and all consumers must be reconciled as one controlled schema-generation contract.

### 3.3 Read-only schema audit has useful controls but is tied to the current manifest

`DatabaseSchemaAudit.gs` validates exact tab names, ordered headers, hierarchy metadata, and selected hierarchy ancestry on an explicitly supplied database. It is owner-controlled and read-only. Its validation contract must eventually be regenerated from the approved target schema, while retaining its no-binding/no-mutation safety properties.

### 3.4 Generic database access is header-driven

`Database.gs` reads and writes rows using the physical header row and caller-supplied tab/field names. Some specialized helpers also declare their own headers. A target-schema refactor therefore requires more than updating the manifest: all callers, hard-coded tab constants, specialized schema helpers, read/write adapters, validation and consumers must use one canonical contract.

## 4. Target design rules for the next source pass

1. Derive every target tab and ordered header from the approved hierarchy and verified application requirements, not from existing physical tabs.
2. Keep the five canonical hierarchy entities and IDs exactly aligned with DEC-001/002.
3. For all other domains, identify the logical entity, ownership, lifecycle, scope, primary identity, typed foreign keys, uniqueness, field type/requiredness, and all writers/readers/validators/UI/report/export consumers before deciding the target table or header.
4. Replace source-era names throughout the target runtime; do not add dual-write, compatibility aliases, or legacy fallback structures.
5. Separate the target authorization model from the current role-template seed. Assignment-scoped grants and trusted-Administrator safeguards remain governed by DEC-008/009 and their clarifications.
6. Treat denormalized snapshots, JSON references, audit provenance, EVM evidence, and historical records as explicit contracts; do not discard or silently normalize them.
7. Keep unresolved field classifications unresolved until evidence supports a decision. The five unclassified dictionary fields remain unchanged.
8. Define a machine-checkable schema manifest, generated-tab contract, and read-only schema diagnostic from the approved target schema only after source reconciliation is complete.
9. Require deterministic schema-generation tests and TEST-only validation before any production migration. No production change is authorized.

## 5. Work sequencing

- **Pass A — Schema authority and generator:** reconcile manifest, DB_CONFIG, initializer, auxiliary table creation, schema audit, and all schema-specific helper declarations.
- **Pass B — Target entity and relationship model:** reconcile each table/field against writer, reader, validator, FK consumer, UI and reporting/export use.
- **Pass C — Identity and integrity:** define primary IDs, foreign-key types, uniqueness, nullable/required semantics, ancestry, deletion/archive behavior and provenance.
- **Pass D — Cross-domain contracts:** reconcile permissions, schedule graph, EVM, governance, quality, audit/change-set ledgers, imports/exports and snapshots.
- **Pass E — Target specification and verification:** publish exact target tabs/headers/types/relationships and executable schema acceptance tests; only then assess implementation readiness.

## 6. Current conclusion

No final full-application target tab list or header list is approved by this preliminary pass. The five hierarchy tab/ID pairs above are binding. The current 47-table manifest is explicitly non-authoritative and its hierarchy storage alignment is pending. The next action is a complete source-level generator/registry census followed by consumer-backed entity and field reconciliation.

No application source, manifest, database, spreadsheet, permission row, TEST or Production resource was changed or accessed. No endpoint or test was executed.


## 7. Generator and branch-parity census — 2026-12-15

### 7.1 Branch-specific source parity

The following ten core source files were fetched from all three repository branches and their blob SHAs matched exactly across `main`, `audit/repository-review`, and `modernization/control-baseline`: Code.gs, Database.gs, DatabaseSchemaManifest.gs, FreshDatabaseInitializer.gs, DatabaseSchemaAudit.gs, InitialSetup.gs, Security.gs, Governance.gs, ChangeSet.gs and EVM.gs. This confirms parity for these selected files at the observed branch tips; it does not establish parity for every repository file or remove the need to inspect remaining source and consumers. The branch trees differ in documentation and ancillary files.

### 7.2 Fresh initializer hard-coded inventory constraints

The initializer currently enforces all of the following before it can create a separate fresh spreadsheet:

- `authoritativeForFreshInitialization === true`;
- exact five-level hierarchy and exact canonical hierarchy storage mapping;
- `storageAlignmentStatus === 'ALIGNED'`;
- exactly 47 required table definitions;
- zero optional compatibility tabs;
- exactly 44 `DB_CONFIG.TABS` keys, each matched to a manifest table and sheet name;
- exactly three additional auxiliary definitions: Client_Presentations, Escalations and PMO_Snapshots.

The current manifest has 47 tables but is marked non-authoritative and storage alignment is PENDING, so the initializer fails closed today. The fixed 47/44/3 counts and source-era registry coupling must be revisited only after the full target schema and all auxiliary-domain contracts are approved; they must not be carried forward merely because they exist in code.

### 7.3 Additional schema creation and template paths

- `Code.gs` has separate sheet creation/header paths for Escalations, PMO_Snapshots and Client_Presentations.
- The database-template export iterates `DB_CONFIG.TABS` and then separately adds the three auxiliary tabs. For each tab it copies the source spreadsheet's current header row when present, using local fallback headers only when the source tab/header is absent. A template can therefore reproduce the currently bound schema rather than an independently approved target schema.
- `Database.gs` contains a specialized API_Request_Ledger header creator and a schema-migration helper that can create missing tabs/add columns. These are additional schema authorities beyond the manifest.
- `DatabaseSchemaAudit.gs` validates against the runtime manifest, so it cannot independently prove that the manifest itself is the correct target contract.

### 7.4 Pass A conclusion

The schema-generation contract is distributed across the manifest, DB_CONFIG.TABS, fresh initializer, auxiliary tab creators, specialized Database.gs helpers, template export, and the read-only schema audit. The manifest-only update approach is rejected. The next pass must enumerate each schema creator/migrator and decide which are retained, replaced or removed in the canonical target design, with exact parity tests across fresh initialization, template generation, import/export and diagnostics.

No application source, spreadsheet, database, permission, TEST or Production resource was changed or accessed. No initializer, migration, endpoint or test was executed.


## 8. Pass B kickoff — core Task/Sub-Task source contracts — 2026-12-15

The first target-entity tranche continued the incomplete core hierarchy review rather than restarting the already-reviewed Project, Module or Activity work. The current dictionary contains 30 source fields for logical Task (stored in source Sub_Activities) and 34 for logical Sub-Task (stored in source Tasks); 21 and 26 respectively remain PARTIAL_EVIDENCE. Source writers, the shared normalizer, hierarchy progress calculator, active UI form and archive/reference guards were traced. The canonical immediate-parent targets are Tasks.Activity_ID → Activities.Activity_ID and Sub_Tasks.Task_ID → Tasks.Task_ID. Source Parent_Type/Parent_ID and duplicate ancestor references are migration evidence, not approved target columns. Project_ID persistence, generated ID format, code uniqueness, date/status validation, numeric bounds and assignee identity remain to be reconciled. Detailed evidence is in CORE_EXECUTION_FIELD_AUDIT.md. No target headers or dictionary classifications were approved by this tranche.


## 9. Pass B source-contract defect — partial-update preservation

Source tracing confirmed that both Task and Sub-Task writers construct normalized object literals containing every mapped field, even when the caller omitted a field. The shared normalizer copies own-properties whose values are undefined; the subsequent preservation helper therefore mistakes omitted fields for supplied fields and does not restore existing values. The active UI omits actual dates/duration and planned progress, and hardcodes Sequence as blank. Ordinary edits can silently clear stored values. This broader defect is registered as PMS-SCH-038 / DEP-130; the existing stable assignee ID loss remains PMS-SCH-027/PMS-GOV-004. TST-SCH-014 is added. Target schema and UI treatment of fields not exposed by the current form remain unresolved; no target headers are approved by this finding.


## 10. Task/Sub-Task downstream consumer census

The source consumer pass traced Project overview and WBS/Gantt readers, execution CPM, baseline snapshot capture/restore, Database.gs progress recalculation and rollback, Quality Acceptance, EVM evidence, archive/delete reference guards, schedule CSV/print exports and active index.html tree rendering. These consumers establish the need to preserve same-Project ownership, unique typed IDs, canonical immediate-parent ancestry, derived progress transaction semantics, typed historical references and archive/delete safeguards. They do not justify retaining source-era physical tabs, source-era parent discriminators or duplicated ancestry columns as target fields. Existing PMS-HIE-003/005/006/007, PMS-SCH-018/019/020/022/024 and PMS-SEC-025 remain the governing findings; no duplicates were added. Database.gs also contains child-tab header creators in addition to the manifest, reinforcing the single-generator requirement under PMS-SCH-037.


## 10. Task/Sub-Task persistence and consumer disposition — 2026-12-15

The detailed source-backed reader/writer/UI/progress/CPM/historical-reference consumer review is recorded in `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`. The current evidence supports retaining explicit required Project ownership FKs on both target entities, while using only their canonical immediate-parent FKs for execution ancestry. Higher Module/Activity ancestry should be derived rather than persisted redundantly on the execution rows. Progress input/provenance and calculated outputs, actual dates/duration, and sequence still require explicit target contracts. Task/Sub-Task export and print projections remain open. These are provisional design recommendations; no final Task/Sub-Task headers or field classifications are approved by this update.

## 11. Uploaded legacy workbook inventory and header parity — 2026-12-16

**Workbook:** `Sample Legacy Google Sheet Database.xlsx`  
**Repository commit:** `4c35adfc414cb6c654d97af2ffb4137c56fe9a2f`  
**Blob:** `3a1df37ddaec05069e0da0f2b9d032277180a7c8`  
**Inspection:** read-only XLSX package/XML inventory; no workbook or repository data was changed.

### 11.1 Workbook and schema inventory reconciliation

- The workbook contains 47 worksheets. All 47 names match the 47 `SCHEMA_INVENTORY.csv` current-sheet definitions; no missing or additional worksheet was found.
- All 47 worksheet header rows match `SCHEMA_INVENTORY.csv` exactly in header count, spelling and order. There are zero header mismatches.
- The workbook contains 771 header fields. `FIELD_DICTIONARY_BASELINE.csv` contains 771 unique table/field pairs, and every pair matches the schema inventory/workbook headers exactly; no dictionary-only or workbook-only header pair was found.
- The four existing hierarchy storage mappings are physically confirmed by the workbook: `Main_WBS` → `Modules`, `Activities_Schedule` → `Activities`, `Sub_Activities` → `Tasks`, and source `Tasks` → `Sub_Tasks`. The Project source/target tab remains `Projects`. This confirms source names and header parity only; it does not approve target fields, target types, nullability, defaults, key/FK contracts or physical schema.

### 11.2 Actual data-row coverage

The workbook contains 195 populated data rows across six worksheets. The other 41 worksheets contain headers only.

| Source worksheet | Populated rows | Header columns |
|---|---:|---:|
| Users | 1 | 11 |
| Role_Permissions | 189 | 10 |
| Project_Assignments | 1 | 12 |
| Audit_Logs | 2 | 10 |
| Projects | 1 | 27 |
| API_Request_Ledger | 1 | 13 |

All four hierarchy data worksheets (`Main_WBS`, `Activities_Schedule`, `Sub_Activities`, `Tasks`) are empty in this workbook. The schedule dependency, baseline and calendar tables are also header-only. Therefore this upload supplies no execution hierarchy rows, historical execution IDs, dependency edges or hierarchy foreign-key values to reconcile. The absence of rows in this sample workbook must not be treated as proof that the corresponding live/Production tables are empty.

`Auth_Credentials` and `Auth_Sessions` are also header-only; the workbook contains no credential or session rows. This is not evidence that credentials or sessions do not exist in another environment.

### 11.3 Permission and identity source rows

- `Role_Permissions` contains 189 rows: exactly seven roles × 27 source resource names. All seven action columns are populated; no duplicate Permission_ID or duplicate Role_Name/resource pair was found.
- The seven source roles are Administrator, Assistant Project Manager, Client, Management, Project Director, Project Manager and Project Team Member.
- The 27 source resource names include the five source-era schedule/hierarchy keys `WBS_Structure`, `WBS_Schedule`, `Schedule_Activities`, `Dependencies` and `Gantt_Chart`. The DEC-014 canonical namespace has six separately addressable keys absent from this source table: `Modules`, `Activities`, `Tasks`, `Sub_Tasks`, `Project_Schedule` and `Schedule_Dependencies`.
- The sample contains one active Administrator User row, one active Project Assignment row linking that User to `PRJ-BSCS`, and one Project row in Planning status. The identity/assignment/project IDs match the identifiers already recorded in the handoff, but the sample workbook is not assumed to be the live Production environment or byte-for-byte identical to the previously pasted Production payload.
- No source role/resource grant is fanned out to the six absent canonical keys. Any migration requires the reviewed mapping and explicit target assignment-scoped grants under DEC-008/009/014. Role labels remain descriptive; trusted Administrator remains identity-derived.

### 11.4 Evidence limits and disposition

This workbook is a useful header/schema sample and a small permission/identity snapshot, not a complete legacy business-data export. It provides no populated hierarchy, quality, EVM, Change Set, financial, procurement, risk, issue, deliverable, milestone, workload or calendar-assignment records. It therefore cannot close row-level migration, ID-collision, relationship, historical-reference, rollback or environment-reconciliation requirements.

The workbook confirms the existing source inventory and dictionary header baseline; it does not authorize retaining any source tab, field, label, permission key or hierarchy structure in the target. Continue to treat source names and values only as controlled migration evidence. Preserve historical IDs where actual source rows exist, and do not infer mappings or correct values silently.

No application source, runtime schema, permission row, database, spreadsheet, Script Property, trigger, TEST or Production resource was changed. No migration, test, import/export or deployment was executed.



## 12. DEC-026 source-reuse baseline and current target boundary — 2026-12-17

DEC-026 is binding user-directed scope: reuse existing PMS-VRY code, parameters and structures; do not add new features or complicated optional modules. Read-only source review confirms the current application already has:

| Existing capability | Source evidence (representative entry points) | Design disposition |
|---|---|---|
| Project setup, register and overview | `apiCreateProject`, `apiUpdateProject`, `apiGetProjectOverviewData`, `apiGetPortfolioData` | Retain and canonicalize Project identity/ownership; no new Project module. |
| Five-level execution hierarchy | WBS and execution save/read/archive functions in `Code.gs`; `ExecutionHierarchyProgress.gs` | Canonicalize storage and API/UI names to Project → Module → Activity → Task → Sub-Task. |
| Schedule, calendars, dependencies, Gantt and baselines | `apiSaveExecutionDependency`, `apiCreateProjectCalendarVersion`, `apiAssignProjectCalendar`, `apiGetGanttAndBaselines`, `apiCreateProjectBaseline` | Reuse current schedule engine and contracts; align canonical resource keys and typed hierarchy references. |
| Progress and performance/EVM | `recalculateProjectProgressEngine_`, `apiRecalculateWeightedProgress`, progress-log/review and EVM endpoints | Preserve existing progress and EVM methods; validate their source fields, roll-ups and replay rules. No new calculation subsystem. |
| Milestones, deliverables, risks and issues | Existing `Milestones`, `Deliverables`, risk/issue project-control registry paths | Retain existing workflows and map their project/Module references; no parallel risk/issue or deliverable model. |
| Resources and workload | `apiSaveTeamWorkloadAssignment`, `apiGetTeamWorkloadData` | Retain current assignment/workload model; resolve stable resource identity where required. |
| Procurement and financial monitoring | `apiSaveProcurementItem`, `apiSaveFinancialItem`, current Procurement/Financial Monitoring data | Retain current feature scope and source structures subject to typed Project references and existing action controls. |
| Reporting and client presentation | Project/weekly reports, overview/portfolio, client-presentation and PMO reporting paths | Reuse existing reporting; make every output use canonical source calculations and exact source Export permissions. |

This is a source-capability map, not approval of current source-era hierarchy tabs/headers. The four hierarchy storage mappings remain contrary to DEC-001/002 and must be replaced by the canonical five target tabs. The 14-table Core Execution schema supplies hierarchy/assignment/grant/request/operation/evidence/audit support only; it is not the complete schema for the other retained source feature domains. Reconcile their current fields/relationships and all consumers without inventing new feature tables. Keep Document Control expansion deferred under DEC-026.

A further DEC-016 conformance issue is tracked under PMS-SEC-005: `CoreExecutionDomain.gs` and its test still permit email-only Assignment matching when the authenticated actor has no User_ID. Target authorization must require exact stable User_ID; email is not an authorization key. Remove this fallback during offline implementation; legacy email-only rows remain explicit migration exceptions.
