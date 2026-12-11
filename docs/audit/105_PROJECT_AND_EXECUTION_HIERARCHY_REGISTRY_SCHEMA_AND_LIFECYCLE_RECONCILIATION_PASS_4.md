# 105 — Project and Execution Hierarchy Registry, Schema and Lifecycle Reference Reconciliation — Pass 4

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — canonical field dictionary and exhaustive caller reconciliation  
**Related documents:** 30, 31, 69, 80, 87, 88, 92, 95, 102, 103, 104  
**Review type:** Read-only reconciliation of Project Controls registry forms, module-linked records, manifest hierarchy fields, API request contracts and archive/delete reference guards  
**Status:** Additional schema and lifecycle mapping recorded; hierarchy work package remains OPEN  
**Safety:** No application source, live spreadsheet rows, Script Properties, triggers, deployments, TEST or production settings were changed or executed.

## 1. Purpose

This pass follows Document 104. It verifies the remaining Project Controls registry and supporting module writers, checks the exact request/schema contracts, and maps the archive/delete reference guards for the four physical hierarchy tables.

The purpose is not to force every Project Controls record to reference a Task or Sub Task. Many records are appropriately Module-scoped. The target data dictionary must distinguish:
- a record that is intentionally Project-scoped;
- a record that is optionally Module-scoped;
- a record that must identify a specific execution node;
- a record that is a historical reference and must remain resolvable after archive.

## 2. Project Controls registry — Module-level reference contract

### 2.1 Registry configuration and UI fields

**Verified source locations**
- `Code.gs:6-14` — `CONTROLS_REGISTRY_CONFIG` defines Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals. Repository maps to physical `Repository_Links`.
- `index.html:3376-3560` — `REGISTRY_SCHEMAS` defines the corresponding form fields.
- `DatabaseSchemaManifest.gs:787-1005` — the physical table headers confirm the registry reference fields.

| Registry | Current hierarchy field | Intended current granularity |
|---|---|---|
| Milestones | `Main_WBS_ID` | Module |
| Deliverables | `Main_WBS_ID` | Module |
| Permits | `Related_Main_WBS_ID` | Related Module |
| Risks | `Related_Main_WBS_ID` | Related Module |
| Issues | `Related_Main_WBS_ID` | Related Module |
| Repository Links | `Related_Main_WBS_ID` | Related Module |
| Approvals | `Related_Main_WBS_ID` | Related Module |

No Task or Sub Task ID is currently exposed in these registry forms or table headers. This is a Module-level association, not a partially implemented five-level execution-node link.

### 2.2 Server-side reference validation

**Verified source locations**
- `Code.gs:5153-5180` — registry reader returns the Module directory only when the caller can view WBS Schedule.
- `Code.gs:5220-5280` — generic registry writer validates supplied `Main_WBS_ID` and `Related_Main_WBS_ID` through `changeSetValidateProjectReferences_('risk', ...)`.
- `ChangeSet.gs:160-202` — reference lookup requires a unique ID, matching Project ownership and a non-archived Module.
- `Code.gs:6412-6488` — Team Workload writer stores `Assigned_Project_ID` and optional `Main_WBS_ID`, validates Module ownership and rejects archived Modules.
- `Code.gs:6080-6181` — Weekly Report writer stores optional `Main_WBS_ID`, validates Project ownership and rejects archived Modules.
- `Code.gs:6661-6732` — Procurement writer stores optional `Main_WBS_ID` and uses the shared Project reference validator.
- `Code.gs:6752-6834` — Financial Monitoring writer stores optional `Main_WBS_ID` and uses the shared Project reference validator.
- `Security.gs:1432-1455` — Quality Inspection/NCR request schemas currently expose Activity/Module references only.
- `Security.gs:1515-1550` — Progress, Weekly Report, Workload, Procurement and Financial request schemas expose their current Module/Activity linkage fields.

**Disposition**
Preserve the existing Module-level association where it matches the module's business purpose. The canonical schema must not silently replace these fields with an execution-node ID. If a future module requires a Task/Sub Task association, add a typed execution-node reference and complete ancestry contract explicitly.

The shared Module reference validator's uniqueness, Project ownership and active-state checks must remain in force. The Workload, Weekly Report, Procurement and Financial writers have their own current active-Module checks; retain them or consolidate them into one tested shared helper without weakening behavior.

## 3. Additional execution and schedule schema reconciliation

### 3.1 Main_WBS legacy parent field

**Verified source locations**
- `DatabaseSchemaManifest.gs:163-199` — physical `Main_WBS` headers include `WBS_Level`, `WBS_Type`, `Parent_WBS_ID` and `Sequence`.
- `Code.gs:3504-3505` — `apiSaveMainWbs` hard-codes `WBS_Level: 1`, `WBS_Type: 'Module'` and `Parent_WBS_ID: ''`.
- Static source search on the reviewed branch found no other application reader or writer of `Parent_WBS_ID`.

**Disposition — WBS-R-021, P2**
`Parent_WBS_ID` is a manifest field with no observed active hierarchy behavior. It must be explicitly classified as deprecated/legacy or assigned a documented canonical purpose before schema generation. Do not interpret it as permission to introduce arbitrary nested Modules or configurable hierarchy depth. During the eventual TEST migration dry run, report any populated legacy values for manual reconciliation; do not discard or reinterpret them silently.

### 3.2 Legacy predecessor fields on Activities

The physical `Activities_Schedule` manifest retains `Predecessor_ID`, `Dependency_Type` and `Lag_Or_Lead_Days`, while normalized relationships are stored in `Schedule_Dependencies`. `Database.gs` contains a legacy predecessor migration path that inserts normalized dependency rows while avoiding duplicate active relationships.

**Disposition**
Keep this as an explicit compatibility/migration mapping. The canonical target must have one authoritative dependency relation model, with typed predecessor/successor node references and preserved relationship type, lag/lead, active state, Project ownership and history. Do not treat legacy Activity predecessor columns as a second live source of truth after migration. This is an existing schedule/data-contract concern, not a new finding in this pass.

### 3.3 Task and Sub Task parent fields

The manifest records:
- Task physical table `Sub_Activities`: `Sub_Activity_ID`, `Activity_ID`, `Main_WBS_ID`.
- Sub Task physical table `Tasks`: `Task_ID`, `Parent_Type`, `Parent_ID`, `Main_WBS_ID`, `Activity_ID`, `Sub_Activity_ID`.

**Disposition**
Retain `Parent_Type` and `Parent_ID` as the authoritative immediate-parent pair for Sub Tasks, with the denormalized ancestor fields validated against the resolved chain. Do not infer parent type from whichever ancestor field happens to be populated when the explicit parent pair is present. Preserve the legacy fallback only inside a controlled adapter and quarantine conflicting records.

## 4. Archive, restore and hard-delete reference matrix

### 4.1 Module and Activity

**Verified source locations**
- `Code.gs:2941-3008` — `assertWbsArchiveReferenceSafe_` checks Module/Activity references across Progress, Weekly Reports, Deliverables, Milestones, Financial Monitoring, Procurement, Team Workload, Risks, Permits, Issues, Repository, Approvals, Quality and EVM.
- For Module archive it checks `Main_WBS_ID`, `Related_Main_WBS_ID`, `WBS_ID` and `Main_WBS_ID` fields as appropriate.
- For Activity archive it checks Activity references in Progress, EVM, Quality Inspection, Quality Acceptance and NCR.
- Activity archive checks active schedule dependencies and Unified Actions.
- `Code.gs:3011-3078` — Module/Activity archive checks active children, references and restore ancestry under the mutation lock.
- `Code.gs:3369-3415` — hard delete delegates to the Change Set delete-safety preflight and recalculates progress with compensation.

### 4.2 Task and Sub Task

**Verified source locations**
- `Code.gs:4524-4668` — `apiArchiveExecutionRecord` handles Task and Sub Task archive/restore.
- Task archive rejects active Sub Tasks.
- Task/Sub Task archive checks Progress, Quality Inspection, NCR, Quality Acceptance, EVM evidence, Unified Actions and active schedule dependencies.
- Reference rows with missing or foreign Project ownership block archive.
- Rejected/withdrawn/cancelled/superseded Quality Acceptance and rejected EVM evidence are treated according to the current controlled historical rules.
- Restore resolves the immediate parent and compares the stored Module/Activity/Task ancestry before reactivating the record.

### 4.3 Important forward dependency

The Task/Sub Task archive helper looks for `Sub_Activity_ID` or `Task_ID` in Progress, Quality Inspection and NCR records. Those columns are not currently present in the Progress, Inspection or NCR schemas. The archive helper is therefore prepared for child-level references in part, but the corresponding approved H-DEC-11/H-DEC-12 writer and schema contracts are not implemented yet.

When those fields are added:
- retain the archive guards and add tests proving they now detect the new references;
- ensure the source writers always persist the same typed node and ancestry fields;
- update Activity/Module archive guards to account for descendant-level references, either through complete ancestry snapshots or a verified join to the referenced node;
- update Unified Action source identity so a Task/Sub Task cannot be confused with an Activity that happens to have the same text ID;
- ensure hard-delete preflights include every new field and historical reference.

**Disposition**
Existing archive protections are substantial and must be preserved. The future migration must not relax them merely to make records easier to archive. Archive and restore authorization must still be changed to the separate capabilities specified in the approved permission model.

## 5. Cross-module field granularity decision

The following target rule is recommended for the canonical dictionary:

1. **Project-only records:** no execution-node link is required.
2. **Module-linked records:** retain a Module ID (currently `Main_WBS_ID` or `Related_Main_WBS_ID`) when the record concerns an entire Module.
3. **Execution-linked records:** use `Execution_Node_Type` + `Execution_Node_ID` plus validated ancestry when the record concerns a particular Activity, Task or Sub Task.
4. **Historical records:** preserve the original node identity and ancestry snapshot; do not silently relink historical evidence when a node is reparented or renamed.
5. **Derived references:** never trust a client-supplied Module/Activity ancestor where it can be derived from the authoritative execution node.
6. **Optional associations:** blank means no association; do not infer a Module or execution node from a name, description, employee or UI selection label.

This avoids forcing every Project Controls record into the execution hierarchy while ensuring records that do need an execution link use one consistent, typed contract.

## 6. Additional acceptance tests

- Registry forms and APIs preserve Module-only association for Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals.
- Registry Module references reject duplicate, foreign-Project and archived Modules.
- Team Workload, Weekly Reports, Procurement and Financial Monitoring reject archived or foreign-Project Module references.
- Blank Module association remains valid only where the module contract makes the association optional.
- `Parent_WBS_ID` is classified and any populated legacy values are reported in migration dry run; no automatic hierarchy inference occurs.
- Legacy Activity predecessor fields are migrated once to normalized Dependencies without duplicate active links or lost history.
- Sub Task `Parent_Type`/`Parent_ID` are validated against all denormalized ancestor fields.
- Module, Activity, Task and Sub Task archive operations block all current and historical references, including new H-DEC-11/H-DEC-12 fields after implementation.
- Restore fails if any immediate parent or ancestor is missing, archived, duplicated, foreign-owned or inconsistent.
- Hard-delete preflight detects current and historical references across every module and fails closed on ambiguous ownership.
- Same source record ID in different hierarchy entity types cannot collide in Unified Actions, dependencies, reports or exports.

## 7. Finding control

New finding:
- **WBS-R-021 (P2):** `Parent_WBS_ID` remains in the Module manifest, while the active Module writer always stores it blank and no other application reader/writer was found. Explicitly classify it before canonical schema generation and migration.

Existing findings remain unchanged:
- WBS-R-010 through WBS-R-019 from Document 103.
- PMS-REL-004 / H-DEC-12 — Quality Inspection/NCR execution-node schema/API and linked ancestry parity.
- PMS-REL-005 — Quality Acceptance Module ancestry.
- PMS-REL-006 / H-DEC-11 — lowest-node Progress reporting.
- PMS-SCH-001 — CPM parent/descendant modelling.
- Existing dependency migration and canonical storage naming findings.

No new P0 finding was created in this pass. Existing P0 hierarchy authorization and Sub Task assignee identity findings remain open.

## 8. Work-package status and next pass

The hierarchy work package remains **OPEN**. This pass completes the Module-linkage census for the registry and supporting modules and extends the archive/restore mapping. It does not complete every caller or the full API/UI parity review.

Next:
1. inspect every hierarchy API allowlist, request schema, response schema, legacy alias and HTML caller in both templates;
2. inspect all archive/delete helpers and generic registry deletion paths against the full manifest and every cross-module reference field;
3. complete the Risk, Issue, Permit, Repository, Approval, Deliverable, Milestone, Procurement, Financial, Team Workload and Weekly Report reader/export mappings;
4. inspect menus and scheduled handler call graphs without executing them;
5. reconcile all existing hierarchy decisions and findings into one consolidated canonical field/API/consumer matrix;
6. complete H-DEC-01 through H-DEC-10 and test-ready acceptance criteria for H-DEC-11/H-DEC-12;
7. close only after all P0 findings are resolved in the approved implementation plan, source callers are mapped, TEST isolation is verified and the regression/migration rehearsal is ready.

**No application code edit, schema generation, migration, live-data repair, TEST write, deployment, merge or production change is authorized by this document.**
