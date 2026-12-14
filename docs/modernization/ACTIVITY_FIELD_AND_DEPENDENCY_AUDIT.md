# Activity Field and Schedule-Dependency Audit

**Scope:** `apiSaveActivity`, `normalizeScheduleDependencyInput_`, Activity readers in `Code.gs` and active `index.html`.  
**Status:** source-level findings; not a final schema approval.  
**Safety:** read-only source inspection; no runtime or database changes.

## Confirmed Activity contract

- Storage is currently `Activities_Schedule`, primary identifier `Activity_ID`; canonical parent candidate is `Module_ID` replacing legacy `Main_WBS_ID`.
- `Project_ID`, `Activity_Name` and an active same-project Module reference are required on save.
- Activity is directly beneath Module. Reparenting invokes execution reparent-safety checks.
- Predecessor, when supplied, must resolve to an active Activity in the same Project. Updates reject self-dependency and a dependency that would create a cycle.
- The Activity save contract accepts optional non-negative `Activity_Weight`, `Target_Quantity`, `Actual_Quantity` and `Baseline_Duration`.
- Planned and actual progress accept blank or values from 0 through 100. For an existing Activity with initialized progress inputs, omitted progress inputs are taken from `Reported_Planned_Progress` and `Reported_Actual_Progress`, rather than blindly reusing derived roll-up values.
- Baseline duration is calculated when omitted and both baseline dates are present. Forecast start/finish default to the corresponding baseline dates.
- `Dependency_Type` defaults to FS and accepts FS, SS, FF or SF. `Lag_Or_Lead_Days` defaults to 0 and must be an integer; negative values are accepted, consistent with lead semantics.
- Status defaults to Not Started but is otherwise passed through as a trimmed string.
- `Is_Critical` is written as TRUE/FALSE using JavaScript truthiness of the submitted value.
- `Schedule_Variance_Days` is derived from baseline finish and actual finish (if present), otherwise forecast finish.

## Dependency representation and workflow

The Activity row retains a legacy single-predecessor representation (`Predecessor_ID`, `Dependency_Type`, `Lag_Or_Lead_Days`). The dedicated `Dependencies` table supports active predecessor/successor relationships and is also consumed by separate CPM workflows. Activity save synchronizes only the legacy form-managed relationship; it deliberately preserves additional relationships managed elsewhere and retains removed links as inactive history.

This distinction must survive canonicalization. Do not collapse all CPM dependencies into the Activity row, and do not treat predecessor/successor IDs as execution-parent foreign keys. They are Activity-to-Activity schedule relationships.

## Findings requiring disposition

1. **PMS-SCH-015 — Dual schedule-dependency representation.** Activity fields and the Dependencies table represent overlapping but not identical ownership scopes. Canonical design must define the Activity form's legacy single-predecessor adapter, dedicated CPM dependency ownership, inactive history, duplicate prevention and reporting precedence.
2. **PMS-SCH-016 — Activity input validation is incomplete.** Date fields are trimmed and stored without an explicit strict date validation in this endpoint; Status is not checked against a declared domain; `Is_Critical` uses truthiness, so a literal string `"FALSE"` would be treated as true. The dependency lag is integer-validated but has no explicit magnitude bound. Define canonical input types and validation centrally, while preserving historical status domains and valid negative leads.
3. **PMS-SCH-017 — Activity weight semantics remain unbounded.** Activity_Weight accepts non-negative numbers without an upper bound. This matches the shared child normalizer's current behavior but does not establish whether weight is a percentage, relative weight or method-specific coefficient. Do not impose a 0–100 limit without progress-method evidence.

## Cross-work-package impacts

- **WP-01:** preserve Activity as the CPM node; schedule predecessor/successor edges must remain separate from Module→Activity→Task execution ancestry. Ensure Activity save, dependency workflows, cycle checks, progress roll-up and reparent safeguards agree.
- **WP-02:** Activity create/edit permission uses `Schedule_Activities` and dependency mutation uses `Dependencies`; these resource keys need explicit mapping to the configurable permission matrix, not inferred from the canonical storage table name.
- **WP-03:** dictionary must distinguish user inputs, derived values, audit metadata and legacy compatibility fields. Date strings in API payloads do not by themselves prove physical storage type.
- **WP-05/WP-06:** reporting and CPM calculations must identify the authoritative active dependency rows and avoid double-counting the legacy Activity fields.

## Shared Dependencies table: additional structural finding

The current Dependencies storage table is shared by at least two workflows:

- Activity/CPM links, marked by `Remarks = Linked via WBS & Schedule` or managed through the CPM workflow.
- Execution hierarchy schedule links, marked by `Remarks = Linked via Execution Hierarchy`.

Both use `Predecessor_ID` and `Successor_ID` without explicit predecessor/successor node-type columns. `findExecutionScheduleNode_()` resolves a node by searching Activity, Task and Sub-Task tables and rejects an ID that appears in more than one table. The common cycle checker reads all active dependency rows in the Project, regardless of relationship class. This is workable only while IDs are globally unambiguous and relationship ownership remains reliably distinguishable. The `Remarks` discriminator is descriptive text, not a robust typed relationship contract.

**PMS-SCH-018 — Shared polymorphic Dependencies table.** Canonical schema should add explicit relationship class and endpoint node types (or separate typed relationship entities), define permitted endpoint combinations, and scope cycle detection to the appropriate dependency graph. Migration must classify existing rows using verified ownership evidence; do not infer relationship class solely from arbitrary Remarks text where records conflict or are blank.

## Remaining checks

- Trace every Activity field through all imports, Change Set operations, CPM calculators, reports/exports and UI forms.
- Verify whether date validation is performed by upstream UI/other mutation paths and whether imported records use the same constraints.
- Confirm status domains by workflow and project configuration.
- Inspect historical `Predecessor_ID` rows against active/inactive Dependencies records before choosing a canonical migration rule.


## Second-pass dependency consumer and graph audit

The physical table name in the current runtime is **`Schedule_Dependencies`** (`DB_CONFIG.TABS.DEPENDENCIES`), not a sheet literally named `Dependencies`. Its 12 manifest headers include `Dependency_ID`, `Project_ID`, `Predecessor_ID`, `Successor_ID`, `Dependency_Type`, `Lag_Or_Lead_Days`, `Is_Active`, audit fields and `Remarks`; there are no endpoint node-type or relationship-class columns.

### Confirmed writers and backfill

- `apiSaveActivity()` writes Activity CPM rows with `Remarks = 'Linked via WBS & Schedule'`; it manages the Activity form's single predecessor link and preserves separately managed CPM links.
- `apiSaveExecutionDependency()` writes execution-hierarchy links with `Remarks = 'Linked via Execution Hierarchy'`; its endpoint resolver searches Activity, Task and Sub-Task records and rejects a raw ID found in multiple hierarchy tables. Activity successors are explicitly rejected by this endpoint.
- The legacy predecessor backfill in `Database.gs` scans Activity `Predecessor_ID` values and considers a row already present when an active record matches Project_ID + Predecessor_ID + Successor_ID. It does not verify the `Remarks` class or typed endpoint identity before suppressing insertion.
- No separate import-specific dependency writer was identified in the inspected root source files during this pass. Import coverage remains open until the full API/allowlist and any externally invoked import workflow are reconciled; absence from this scan is not proof that no import path exists.

### Confirmed readers and consumers

- `apiGetProjectWbsAndSchedule()` returns every active project row from `Schedule_Dependencies` to the CPM summary adapter.
- Activity Gantt rendering filters dependency rows by raw `Successor_ID = Activity_ID`, without checking relationship class or endpoint type.
- The active `index.html` dependency table renders the supplied dependency collection without a relationship-class filter. `ClientDeck.html` is a separate public deck viewer and contains no direct Activity, schedule dependency or schedule-variance consumer.
- Activity archive and Change Set Activity deletion inspect all rows whose raw predecessor or successor ID matches the Activity ID. Execution archive also inspects all rows matching the raw execution record ID.
- Change Set deletion treats all matching dependency rows as schedule dependency references to an Activity; it does not resolve typed endpoint identity.

### New findings

**PMS-SCH-019 — The intended schedule graph topology must be explicit.** `buildAppsScriptExecutionCpmSummary_()` deliberately combines Activity, Task and Sub-Task nodes and passes all active dependency rows into one CPM calculation. This is evidence that a unified cross-level project schedule graph may be intentional; it would be incorrect to split the graph without an architecture decision. However, `wouldCreateDependencyCycle_()` also traverses every active row using raw IDs and cannot enforce typed endpoint or allowed-edge rules. The canonical design must state whether this unified graph is intended and validate its topology using typed nodes.

**PMS-SCH-020 — Consumers rely on untyped raw endpoint IDs.** Archive/delete checks, Gantt projections and other consumers compare raw predecessor/successor IDs. This works only if IDs remain globally unique across Activity, Task and Sub-Task records and the relationship semantics remain consistent. The table itself does not store endpoint types, so imported or historical ID collisions cannot be safely resolved. Add typed endpoint identity without breaking an approved unified graph.

**PMS-SCH-021 — Legacy backfill deduplicates on untyped pairs.** The Database.gs Activity predecessor backfill matches active rows by Project_ID and raw endpoint pair. Its impact depends on historical/imported ID collisions or inconsistent relationship markers; no live data inventory has been performed. Canonical backfill must use typed endpoint identity and the approved graph contract, with ambiguous legacy pairs routed to review.

### Design requirements added

1. Canonical relationship identity must include `Project_ID`, `Relationship_Class`, `Predecessor_Node_Type`, `Predecessor_Node_ID`, `Successor_Node_Type`, and `Successor_Node_ID` (or use separate strongly typed relationship tables).
2. Explicitly decide whether Activity CPM and execution-hierarchy links form one unified project schedule graph. Current execution CPM source suggests a unified graph; do not split it without approval.
3. Define permitted endpoint combinations and validate graph traversal against typed node identities. Cycle detection, duplicate checks, archive/restore, deletion, CPM summaries, Gantt rendering, exports and migration must use the approved typed graph contract.
4. Preserve `Remarks` as explanatory/audit text only; it must not remain the authoritative discriminator.
5. Do not rewrite historical rows until their relationship class is supported by corroborating source evidence. Conflicting or unclassifiable rows go to reconciliation.


## Third-pass endpoint matrix and identity-integrity audit

### Writer-accepted endpoint combinations

Current source establishes the following writer behavior; this is a source-backed compatibility inventory, not yet an approved restriction matrix:

- The Activity schedule editor accepts an Activity predecessor for an Activity successor.
- `apiSaveExecutionDependency()` resolves predecessor and successor against Activity, Task and Sub-Task tables. It explicitly rejects an Activity successor, so the execution dependency editor accepts Task or Sub-Task successors. It does not otherwise restrict predecessor type; Activity, Task or Sub-Task predecessors are accepted when the node resolver finds them.
- The combined source-accepted edge set is therefore Activity→Activity and Activity/Task/Sub-Task→Task/Sub-Task. The code does not define a narrower cross-level allowlist.
- Both writers call the same project-wide cycle checker. The execution CPM adapter intentionally combines Activity, Task and Sub-Task nodes. The canonical design should retain a unified graph unless a new product requirement justifies changing that behavior, but represent endpoints as typed identities and explicitly approve the allowed edge matrix.
- Relationship ownership remains split between the Activity editor's legacy single-predecessor link and the execution hierarchy editor's managed predecessor link. UI readers use exact Remarks text to identify the latter; Remarks must become descriptive metadata, not the canonical relationship discriminator.

### Additional endpoint identity finding — PMS-SCH-023

`findExecutionScheduleNode_()` searches each of the three hierarchy tables using `Array.find()`. It rejects a raw ID that appears in more than one entity table, but it does not count matches within a table. If an entity table contains duplicate primary IDs, the resolver returns the first row rather than rejecting the ambiguous endpoint. This is a confirmed source-level gap. Its operational exposure is heightened by the existing full-spreadsheet import path, which does not preflight row-level primary-key uniqueness.

Canonical endpoint resolution must require exactly one match within the declared node type and project. Import preflight must detect duplicate IDs per entity table before any target rows are replaced. The cross-table raw-ID collision check should remain until all consumers use typed identities; it is not a substitute for table-local uniqueness.

### Consumer implications reaffirmed

- Gantt Activity dependency projection filters on raw Successor_ID and can misclassify a colliding Task/Sub-Task ID as an Activity successor.
- Both frontend dependency tables render the dependency collection without a relationship-class filter.
- Archive/delete checks use raw endpoint IDs. Canonical readers must filter and resolve by relationship class, endpoint type, endpoint ID and Project_ID.
- The current 12-column Schedule_Dependencies manifest has no relationship-class or endpoint-type columns. No source evidence supports silently deriving these fields for ambiguous historical rows.


## Fourth-pass graph identity and consumer reconciliation

The current source-accepted edge matrix is Activity→Activity for the Activity CPM editor and Activity/Task/Sub-Task→Task/Sub-Task for the execution dependency editor. The two workflows remain in one unified Project CPM graph. The UI predecessor selector labels node types but submits only the raw ID; the server infers type. The canonical design must transmit and store the node type with each endpoint.

The current normalized dependency table is authoritative for a successor once any row exists, including inactive history; the legacy Activity.Predecessor_ID field must not be resurrected. The Activity editor owns one legacy Activity CPM link; the execution editor owns one primary predecessor per Task/Sub-Task. Both preserve separately managed links.

The CPM engine includes all active dependency rows regardless of Remarks, while Remarks is used by the writers/edit forms to identify workflow ownership. Archive/delete paths compare raw IDs; Change Set Activity deletion blocks on inactive historical references, while archive guards block only active edges. The migration must preserve this distinction until a single canonical archive/delete policy is approved.

The typed graph contract and proposed edge matrix are recorded in SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md. Existing schemaVersion 3 baseline snapshots remain immutable; typed dependency endpoints belong in a new approved snapshot version.


## Schedule variance availability and consumer-impact review — 2026-12-13

A full root-source scan of the 16 application source files found one shared calculator and two active writers for `Activities_Schedule.Schedule_Variance_Days`:

- `apiSaveActivity` calculates variance from `Baseline_Finish_Date` and `Actual_Finish_Date`, falling back to `Forecast_Finish_Date`.
- `apiQuickUpdateGanttActivity` uses the same actual-then-forecast reference finish selection.
- `calculateScheduleVarianceDays_` returns numeric zero when either date is blank or either parsed date is invalid; otherwise it returns the signed whole-calendar-day difference.
- The field is rendered as a numeric day value in active `index.html` schedule/Gantt tables and included in the hierarchical WBS export in `index.html`. `ClientDeck.html` contains no schedule-variance consumer. Thus an unavailable calculation is presented as a genuine `0d` rather than an unavailable value.
- Generic Change Set updates do not provide an alternate write path: `Schedule_Variance_Days` is explicitly blocked as a derived schedule field.

This is distinct from PMS-SCH-016, which concerns permissive input date validation. Even if input validation is tightened, the current helper's return contract still collapses missing inputs into zero. Added PMS-SCH-032, DEP-081, XWP-032 and TST-SCH-007. The future contract must represent unavailable/invalid variance separately from genuine zero, preserve the current sign convention, and prevent presentation/export from rendering unavailable as zero. Existing stored values must not be bulk-recalculated or rewritten during migration; historical rows require separate evidence-based handling.

Source scope: all 16 root `.gs`, `.html` and `.js` files were scanned for `Schedule_Variance_Days` and `calculateScheduleVarianceDays_`; the active consumers identified above were then inspected in context. This is source review only. No live Activity rows, TEST database or production data were accessed or changed.


## Activity field-behavior review — first validation tranche — 2026-12-14

### Scope and canonical target
The manifest defines 35 fields for the logical Activity table, currently stored in `Activities_Schedule`. The binding target remains canonical `Activities` with `Activity_ID`; its parent relationship is canonical `Module_ID`. The current source identifiers `Activities_Schedule` and `Main_WBS_ID` are migration-source names only. This review does not authorize a runtime rename or any legacy-name retention in the target schema.

### Writer and request-boundary trace
- `apiSaveActivity(payload)` is the ordinary create/update writer. The API request wrapper validates that the argument is an object, but does not define a nested field schema for this payload.
- Create requires Project_ID, nonblank Activity_Name and Main_WBS_ID. The Project must be active. The selected Module is resolved by its current source ID, must belong to the same Project and must not be archived. Activity IDs are generated with the ACT prefix; updates resolve the supplied Activity_ID, enforce same-Project ownership and reject archived Activities.
- Reparenting an existing Activity invokes the execution reparent safety check. The Activity form's predecessor is resolved only against Activities in the same Project and cannot be archived or self-referential. Dependency edits require the Dependencies permission and preserve separately managed normalized relationships.
- Activity_Weight, Target_Quantity and Actual_Quantity are optional non-negative numeric inputs. The Activity weight's method-specific range/meaning remains open under DEP-045. Unit_Of_Measure is trimmed free text; this writer enforces no closed unit vocabulary.
- Planned_Progress and Actual_Progress are nullable 0–100 inputs stored as Reported_Planned_Progress / Reported_Actual_Progress with Progress_Input_Initialized=true. The hierarchy engine subsequently owns derived parent progress; reported inputs must not be confused with roll-up outputs.
- Baseline_Duration accepts a non-negative numeric input or is calculated from baseline dates when blank. Forecast_Start_Date and Forecast_Finish_Date fall back to the corresponding baseline dates when omitted. Date inputs are trimmed strings; the writer does not perform strict calendar-date or chronology validation. Existing PMS-SCH-016 remains the governing date-validation issue.
- Schedule_Variance_Days is derived by the shared helper. Its missing/invalid-date-to-zero behavior remains covered by PMS-SCH-032 / DEP-081 / TST-SCH-007; no historical recalculation is authorized.
- Status defaults to Not Started, but the writer does not enforce the four values shown by the UI (Not Started, In Progress, Completed, Delayed). The Gantt quick-update writer also accepts arbitrary trimmed Status strings. This is evidence for the existing centralized Activity validation dependency DEP-044; no duplicate finding is added.
- Created_By_Email and Updated_By_Email are actor-context snapshots, not Users foreign keys. The active writer stamps them from ctx.email; the stored value may be a username label for password-login context.
- Record_Revision and Change_Set_ID / Change_Request_ID are governed by the Change Set adapter, not the ordinary Activity form. Updated_By / Updated_At ownership outside Change Set is not inferred from the Activity form writer.

### Confirmed new finding — PMS-SCH-036
Both `apiSaveActivity` and `apiQuickUpdateGanttActivity` set `Is_Critical` using JavaScript truthiness and persist the result as TRUE/FALSE. The request contract checks only the outer object; the active UI sends a Boolean checkbox, but another caller can send the string `"FALSE"`, which is truthy and is persisted as TRUE. This silently reverses the requested critical-path flag. Added PMS-SCH-036 / DEP-120 / TST-SCH-010. The required contract is a strict Boolean boundary (with omitted create value defaulting to false); invalid string representations must be rejected before mutation. Do not bulk-correct historical flags.

### UI, reader and downstream consumer observations
- The active Activity form is a permanently visible form panel, not a button-triggered drawer. Carry it into the DEC-010 WP-07 drawer refactor; do not redesign it during this schema audit.
- The form submits Activity identity, Module parent, name, responsible-person label, weight, target quantity, unit, baseline dates, forecast finish, legacy Activity predecessor/type/lag, Status and a Boolean Is_Critical. It does not submit Actual_Quantity, actual dates, Forecast_Start_Date, explicit duration, progress inputs, or Remarks. Update merging preserves fields not exposed by the form; absence from the form is not permission to clear or discard those stored fields.
- `apiGetProjectWbsAndSchedule` returns active Project-scoped Modules, Activities, Tasks, Sub-Tasks and active dependencies; its CPM projection prefers the unified execution-hierarchy adapter. Progress calculation consumes Activity weights, quantities, units, dates and reported-progress inputs. Existing Activity dependency, typed endpoint, baseline snapshot, quality, EVM, PMO, export and archive/delete consumer details remain in the supporting audit documents and existing dependency records; they are not repeated or closed here.
- Activity archive is guarded against active Task/Sub-Task children and schedule references. Activity deletion uses the shared schedule deletion-safety validator and recalculates progress. Existing DEC-013 lifecycle authorization gaps remain open; no lifecycle decision is reopened.
- Whole-database import still uses exact header parity and staged rows; the existing import preflight work must add Activity table-local ID uniqueness, typed Module ownership, parent/Project consistency, field validation and reference checks before target replacement. No import was run.

### Evidence and limitations
Reviewed `DatabaseSchemaManifest.gs`, `Code.gs` (`apiSaveActivity`, `apiQuickUpdateGanttActivity`, `apiGetProjectWbsAndSchedule`, Activity archive/delete and dependency writers), `Security.gs` API request wrapper, `Database.gs` progress/variance helpers, `ExecutionHierarchyProgress.gs`, `index.html` Activity form/edit/save paths, the current field dictionary, acceptance traceability and existing Activity dependency audit. This is a source-only review. No live Activity rows, endpoint, export, TEST or Production resource was accessed or changed. Only the Is_Critical field contract is newly source-reviewed in the dictionary in this tranche; remaining Activity field/consumer reconciliation is still in progress.


## Activity field-behavior review — second validation tranche — 2026-12-14

### Scope and result
Completed source-backed type, requiredness, default and writer-semantics reconciliation for 17 additional Activity fields in `FIELD_DICTIONARY_BASELINE.csv`: `Activity_ID`, `Project_ID`, `Main_WBS_ID`, `Activity_Name`, `Activity_Weight`, `Target_Quantity`, `Actual_Quantity`, baseline/forecast/actual date fields, `Baseline_Duration`, `Planned_Progress`, `Actual_Progress` and `Remarks`. The 35-field Activity dictionary now has 33 fields at VERIFIED_SOURCE_REVIEW and two still PARTIAL_EVIDENCE: `Record_Revision` and `Updated_At`. This is field-metadata completion for the inspected writer contracts, not closure of the Activity table's cross-module/consumer audit or approval of the target schema.

### Confirmed field contracts
- `Activity_ID` is generated by the ordinary create writer and is the persisted row identity; update resolves the supplied ID. Table-local duplicate detection remains a mandatory import preflight control, not an established property of the ordinary writer.
- `Project_ID` and the immediate Module parent are required. The writer resolves the Module, checks same-Project ownership and active state, and invokes the execution reparent safety check on parent changes. The canonical parent relationship is Activity→Module; current `Main_WBS_ID` and `Activities_Schedule` are source-side identifiers only.
- `Activity_Name` is trimmed and nonblank on ordinary create/update. The Change Set `schedule` domain maps to Activity_ID/Project_ID and allowlists only Activity_Name, Responsible_Person and Remarks as generic metadata edits; dependency, baseline, progress and workflow fields remain blocked or dedicated-writer-owned.
- `Activity_Weight`, `Target_Quantity` and `Actual_Quantity` are optional non-negative numeric inputs. A blank value is stored as empty. Weight-method semantics remain open under DEP-045. Quantity-based calculation requires a positive usable target; unit compatibility and Module aggregation remain open under PMS-SCH-033/DEP-117. This review does not infer a quantity aggregation rule.
- Baseline, forecast and actual date values are trimmed strings; this writer does not enforce strict calendar-date or chronology validation. Forecast start/finish default to the corresponding baseline date when absent/blank. The active Activity form omits Forecast_Start_Date and actual dates; update merging and writer defaults must be considered together. PMS-SCH-016 remains open.
- `Baseline_Duration` accepts an optional non-negative numeric value; when blank, the writer derives it from the baseline date pair if both are present. Invalid/unavailable derivation results in blank. Gantt quick-update also recalculates duration from the baseline pair.
- `Planned_Progress` and `Actual_Progress` accept blank/null or numeric values from 0 through 100. The writer mirrors the supplied values into `Reported_Planned_Progress` / `Reported_Actual_Progress`; the progress engine uses the Reported_* values as user-input provenance and may replace the visible Planned_Progress / Actual_Progress fields with derived hierarchy values. The visible progress fields must not be treated as durable raw-input fields after roll-up.
- `Remarks` is trimmed optional free text. It is one of the three generic Change Set schedule metadata fields.

### Remaining partial metadata
- `Record_Revision`: the Change Set adapter requires a positive integer revision for an operation, reserves the field from caller payload, and writes the revision into the Activity row. However, ordinary Activity creation/default initialization and complete revision ownership across all non-Change-Set paths are not established by this tranche. Keep PARTIAL_EVIDENCE.
- `Updated_At`: Change Set commit stamps this field. Complete timestamp ownership and default behavior across ordinary Activity creation/update and all other writers are not established. Keep PARTIAL_EVIDENCE.

### Existing findings and controls retained
No new finding was added. DEP-044 (Activity Status catalogue parity), DEP-045 (Activity weight semantics), PMS-SCH-016 (strict date validation), PMS-SCH-032/DEP-081 (variance unavailable-versus-zero), PMS-SCH-033/DEP-117 (Module quantity aggregation), PMS-SCH-036/DEP-120 (strict Boolean critical flag), typed dependency/ancestry, baseline snapshot versioning, quality/EVM/PMO consumers, lifecycle authorization and import preflight remain open under their existing records. The Change Set allowlist/blocklist was inspected to distinguish metadata from fields owned by dedicated workflows; no Change Set decision was reopened.

### Evidence and limitations
Re-read `Code.gs` ordinary Activity save and Gantt quick-update, `Security.gs` API request wrapper (object-only contract; no nested Activity field schema), `ChangeSet.gs` domain mapping/revision/payload cleaner/allowlist/blocklist, `Database.gs` and `ExecutionHierarchyProgress.gs` progress-input resolution, `DatabaseSchemaManifest.gs`, the current Activity UI form, the field dictionary and relationship register. Baseline capture was rechecked: schemaVersion 3 stores Project-scoped Activity records as immutable snapshot payloads; this review does not authorize rewriting historical snapshots or changing schemaVersion 3. Whole-database import still enforces exact header parity and stages data, but Activity table-local identity, typed Module ownership, field and reference preflight remain outstanding. No live rows, baseline records, endpoints, exports, TEST or Production resources were accessed. No runtime tests were executed.


## Activity cross-module consumer reconciliation — 2026-12-14

### Scope and source revalidation
Re-read the authoritative branch versions of `Code.gs`, `Database.gs`, `Governance.gs`, `EVM.gs`, `ChangeSet.gs`, `DatabaseSchemaManifest.gs`, `RELATIONSHIP_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `MASTER_AUDIT_REGISTER.csv`, and the existing Quality, EVM/PMO, import-preflight and JSON-reference audit documents. This tranche reconciles Activity-specific touchpoints against existing findings; it does not repeat their full audits or close them.

### Activity consumer map

| Consumer / lifecycle | Verified current source behavior | Canonical target obligation / disposition |
|---|---|---|
| Project schedule and CPM | `apiGetProjectWbsAndSchedule` selects active same-Project Activity rows and passes them with legacy Task/Sub-Task collections and active dependency rows to the execution CPM builder. | All graph nodes and edge endpoints must use typed canonical IDs; the legacy Activity-only predecessor adapter must not override normalized dependency records. Existing PMS-SCH-011 and typed dependency identity records remain open. |
| Immutable Project baseline | `buildProjectBaselineSnapshotUnderLock_` captures Project-filtered Activity rows verbatim in `schemaVersion: 3`, alongside Module, Task, Sub-Task and active dependency source arrays. | Treat existing snapshots as immutable historical source payloads. Canonical migration needs an explicit versioned reader/translation and provenance strategy; do not rewrite historical JSON or silently rename its members. Existing baseline snapshot findings remain open. |
| Quality Inspection / NCR | Quality writers validate optional Activity references as exactly one active same-Project Activity and resolve its Module. Where an independently supplied Module/WBS reference is also present, current writers do not consistently prove it equals the Activity-derived Module. | Canonical Activity_ID and Module_ID must be typed and reconciled as one ancestry. Preserve the existing PMS-GOV-001 / PMS-GOV-003 relationship findings; no duplicate finding. |
| Quality Acceptance | Acceptance selects exactly one Activity, Task or Sub-Task. For Task/Sub-Task it derives Activity ancestry and checks Project/Module ancestry and active-leaf conditions. Accepted quantities feed the progress engine. | Map legacy Sub_Activity_ID to canonical Task_ID and legacy Tasks.Task_ID to canonical Sub_Task_ID. Preserve PMS-HIE-007 and PMS-GOV-002; do not treat the legacy fields as target names. |
| EVM earned-value evidence | `evmValidateEvidenceReferences_` accepts one execution node and optional Activity ancestry; resolves same-Project rows, rejects archived nodes, and verifies Task-to-Activity and Module ancestry. A linked Quality Acceptance is re-resolved, must be Accepted, and its execution references are revalidated. | Canonical evidence must use typed Activity/Task/Sub-Task references and the same exact-one ancestry validator as Quality and schedule. Existing EVM/Quality relationship and hierarchy findings remain open. |
| Progress roll-up | `recalculateProjectProgressEngine_` consumes Activity and lower-level execution records; accepted-quantity mode consumes Quality Acceptance quantities. Visible progress fields may be calculated outputs while Reported_* fields retain source-input provenance. | Keep raw inputs, accepted quantities and derived hierarchy outputs distinct in the canonical model. Do not infer missing quantity/weight aggregation semantics; DEP-045 and PMS-SCH-033/DEP-117 remain open. |
| Reporting / export | Project schedule readers return Project-scoped execution rows; scoped CSV exports preserve raw source fields. Quality and EVM exports include their ledgers and references but do not replace typed FK validation. | All report/export projections and filters must bind to canonical hierarchy keys and apply the same Project/module grants. Exporting raw fields is not proof of referential integrity. Existing permission and reporting findings remain open. |
| Archive / delete | Activity delete routes through Change Set schedule-scope deletion preflight. Execution archive and delete safeguards inspect child and cross-module references; ambiguous missing/foreign Project ownership is treated as blocking. | Rebuild these guards over canonical typed FKs and immutable historical references. Never archive/delete by legacy ID alone or silently detach historical evidence. Existing lifecycle, Quality, EVM and deletion findings remain open. |
| Whole-database import | Current import checks populated-tab coverage and exact headers for planned source/target tabs, stages values/formulas and has backup/rollback handling. It does not run a complete table-wide primary-key, typed FK, ancestry, JSON/snapshot or successful-write semantic read-back preflight. | The canonical import must preflight Activity identity, Project/Module ownership, all Activity consumers, typed schedule edges and historical JSON before the first target write. Existing PMS-MIG-002 / PMS-MIG-003 / DEP-050 / DEP-062 / TST-REF-003 remain controlling. |

### PMO scope distinction
The existing PMO snapshot audit covers project/portfolio aggregation, snapshot source completeness, archive scope and contributor provenance. The current PMO snapshot is not a replacement for the Project-scoped Activity source table or its baseline snapshot. Do not infer that a PMO aggregate snapshot provides per-Activity lineage. Preserve existing PMS-REP-005 through PMS-REP-009 and associated dependencies/tests.

### Disposition
- No new distinct finding or dependency was warranted: the source evidence is already represented by PMS-GOV-001/002/003, PMS-HIE-007, PMS-SCH-011/022/023/024/029/032/033, PMS-MIG-002/003 and the existing lifecycle/reporting/security records.
- No existing finding was closed or downgraded. Existing dependency IDs and test IDs remain authoritative; all tests remain NOT_STARTED.
- The canonical targets remain `Modules/Module_ID`, `Activities/Activity_ID`, `Tasks/Task_ID`, and `Sub_Tasks/Sub_Task_ID`. Source names `Main_WBS`, `Activities_Schedule`, `Sub_Activities`, legacy `Tasks`, `Main_WBS_ID`, `Sub_Activity_ID`, and legacy `Task_ID` are migration-source semantics only.
- This was static source/documentation review. No endpoint, spreadsheet row, baseline instance, export, TEST or Production resource was accessed. No runtime test, implementation, migration, deployment or production change occurred.


## Activity revision and update-timestamp ownership — 2026-12-14

### Source path reconciliation
Traced every current Activity-table write path in `Code.gs` and the Activity Change Set adapter in `ChangeSet.gs`, including ordinary `apiSaveActivity`, Gantt quick-update, Progress Log linked Activity patches, and archive/restore paths.

- `Record_Revision`: ordinary Activity creation does not initialize it; ordinary save, Gantt, Progress Log and lifecycle patch payloads do not write it. Generic Change Set create is disabled. On Change Set update, the adapter requires a positive integer next revision equal to the current stored revision plus one, reserves the field against caller-supplied arbitrary values, and writes the transaction revision during commit. A blank value on an ordinary-created Activity therefore remains blank until its first successful Change Set update.
- `Updated_At`: ordinary Activity creation and the ordinary save/Gantt/Progress Log/lifecycle writers do not stamp it. Change Set update stamps `getNowTimestamp_()`. Other Activity row updates omit this field and therefore preserve its previous value; they do not guarantee a fresh Activity-wide last-modified timestamp.
- The Change Set adapter performs after-image read-back and reconciliation for its committed Activity updates. This does not make Change Set the universal Activity writer and does not establish an ordinary-write timestamp/revision policy.

### Dictionary and traceability disposition
Updated both remaining Activity field rows in `FIELD_DICTIONARY_BASELINE.csv` to VERIFIED_SOURCE_REVIEW and synchronized their two Activity crosswalk metadata rows in `WP03_ACCEPTANCE_TRACEABILITY.csv`. This resolves field behavior and writer ownership, not a programme decision about whether the future canonical model should retain these exact fields or adopt a new revision/timestamp service. Canonical target field decisions remain subject to the approved schema design and full writer contract; do not silently preserve legacy fields merely because they exist in source.

### Status and limitations
The Activity field dictionary is now 35/35 VERIFIED_SOURCE_REVIEW for source metadata. This does not mean the Activity audit is complete: typed relationship, graph, quality/EVM/PMO, baseline, import, lifecycle, reporting and acceptance traceability remain subject to their existing open findings and evidence requirements. No new finding was added; no test was run; all tests remain NOT_STARTED. Static source review only; no endpoint, row, TEST or Production resource was accessed or changed.


## Activity lifecycle guard and acceptance-traceability review — 2026-12-14

### Archive / restore / delete paths
- Activity archive/restore is handled by `apiSetWbsRecordArchived` (not `apiArchiveExecutionRecord`, which handles the current Task/Sub-Task source tables). Activity archive rejects active Task/Sub-Task children, calls `assertWbsArchiveReferenceSafe_('activity', ...)`, checks Project ownership on matching Progress Update, EVM, Quality Inspection, Quality Acceptance and NCR references, blocks Unified Actions, and rejects active schedule dependencies. Restore re-resolves the Activity's Module ancestry under the mutation lock. The writer uses the current WBS edit gate for both directions; separate Archive/Restore authorization remains the existing DEC-013 / PMS-SEC-001 / PMS-SEC-003 / DEP-112 issue.
- Activity deletion is handled by `apiDeleteWbsRecord` and delegates to `changeSetValidateDeleteSafety_('schedule', ...)`. The delete preflight blocks any dependency reference (including inactive historical edges), direct Task-parent references, Task/Sub-Task/progress/EVM/Quality references and Unified Actions; missing or inconsistent Project ownership fails closed. Successful deletion recalculates Project progress with compensation on failure.
- These safeguards are valuable source controls but are still expressed through legacy table/field identities and must be rebuilt against canonical typed references. No lifecycle finding was closed.

### Activity acceptance crosswalk
- Reviewed all 35 Activity field rows in `WP03_ACCEPTANCE_TRACEABILITY.csv` against the actual planned scenarios. Added semantic test links to 29 fields where an existing test scenario has a defensible scope: hierarchy and Project/Module ownership, typed schedule graph, baseline snapshot ownership, quantity/progress methods, date variance, strict critical-flag Boolean, Change Set provenance, actor snapshots, and import preflight/API schema parity.
- The links are planned traceability only. Every linked scenario remains NOT_STARTED; no test execution evidence is claimed.
- Six fields remain without a direct semantic scenario link rather than receiving an artificial association: `Activity_Weight` (weight semantics remain DEP-045), `Baseline_Duration`, `Forecast_Start_Date`, `Actual_Start_Date`, `Status` (catalogue parity remains DEP-044), and `Remarks` (generic descriptive field). These require either a justified N/A disposition or a distinct approved test contract. The generic TST-SCH-002 header/runtime parity scenario is not evidence of field business behavior.
- Existing crosswalk ambiguities for field-only or false-positive candidates were not upgraded to test completion. `DIRECT_CANDIDATE` and `SEMANTIC_LINK_ADDED` indicate a planned semantic link, not a passed test.

### Disposition
No new finding or dependency was added. Existing TST-HIE-001, TST-SCH-003/004/007/008/010, TST-REF-003/006/014 and TST-API-002/004 remain NOT_STARTED. Existing PMS-HIE, PMS-SCH, PMS-GOV, PMS-SEC, PMS-MIG and dependency records remain open. No live row, endpoint, export, baseline instance, TEST or Production resource was accessed; no runtime tests or application changes occurred.


## Activity six-field acceptance closure and typed graph source revalidation — 2026-12-14

### Six previously unlinked Activity fields
Rechecked `Code.gs`, `ExecutionHierarchyProgress.gs`, `ChangeSet.gs`, active `index.html`, the Activity dictionary, existing PMS-SCH/DEP records and acceptance register. None of the six fields is genuinely N/A; each has a source-backed behavior or an unresolved business rule requiring an explicit acceptance scenario.

| Field | Reconciled source contract | Acceptance link / unresolved control |
|---|---|---|
| `Activity_Weight` | Optional non-negative number. Used for Activity weighting under Approved Activity Weights and Manually Approved WBS Weights. The manual method enforces each sibling allocation 0–100 and total 100%; other method-specific range/relative-weight semantics are not approved by source behavior alone. | `TST-SCH-011`; DEP-045 remains OPEN and expected values are gated by an explicit method contract. |
| `Baseline_Duration` | Optional non-negative number; if blank, derived from the baseline start/finish pair when calculable. Gantt quick-update recalculates it. It is the Activity basis under Duration-Based Weighting. | `TST-SCH-011` and `TST-SCH-012`; date validation and duration edge cases remain gated by PMS-SCH-016. |
| `Forecast_Start_Date` | Trimmed optional string; ordinary save defaults it to Baseline_Start_Date when omitted/blank. Gantt and schedule projections consume it. | `TST-SCH-012`; strict date/chronology contract remains PMS-SCH-016. |
| `Actual_Start_Date` | Trimmed optional string; ordinary save permits blank and Gantt update preserves/updates it. Schedule projections prefer actual start where present. | `TST-SCH-012`; strict date/chronology contract remains PMS-SCH-016. |
| `Status` | Ordinary save defaults to Not Started; ordinary and Gantt writers accept arbitrary trimmed strings. Active UI offers Not Started, In Progress, Completed and Delayed. | `TST-SCH-013`; complete Activity-specific status domain remains open under DEP-044/PMS-SCH-016. Do not borrow another workflow's status catalogue. |
| `Remarks` | Optional trimmed descriptive text; blank stored as empty. Change Set schedule domain permits it as descriptive metadata only. It is not a dependency discriminator, hierarchy key or workflow status. | `TST-API-007`; canonical text bounds and rendering/export behavior require validation. |

Added four acceptance scenarios: `TST-SCH-011` (method-specific Activity weight/duration basis), `TST-SCH-012` (Activity date and baseline-duration contract), `TST-SCH-013` (Activity status catalogue parity), and `TST-API-007` (Activity Remarks descriptive-text behavior). Linked the six fields in `WP03_ACCEPTANCE_TRACEABILITY.csv`. All four tests are NOT_STARTED. This closes the crosswalk's missing semantic-link gap, not the underlying design decisions or runtime acceptance.

### Typed schedule graph: Activity boundary revalidation
Re-read the current `Code.gs` resolver, both dependency writers, cycle checker, execution CPM adapter, Activity archive/delete paths, active `index.html` dependency table and the current graph contract audit.

- Activity predecessor save remains an Activity→Activity CPM relationship and synchronizes only the Activity editor's owned legacy predecessor edge; separately managed edges and inactive history are preserved.
- `apiSaveExecutionDependency` rejects an Activity successor; its source-accepted execution successors are Task/Sub-Task, with Activity/Task/Sub-Task predecessor nodes. It resolves nodes through `findExecutionScheduleNode_`.
- `findExecutionScheduleNode_` searches Activity, Task and Sub-Task source tables, rejects a raw ID found in more than one table, but uses `Array.find` and does not reject duplicate IDs within one table. This remains PMS-SCH-023 / DEP-053.
- The cycle checker traverses every active Project dependency using raw IDs, not typed keys. Same-value IDs across different node types can therefore collide in the graph. The execution CPM adapter combines the hierarchy nodes into one graph; this unified graph is to be preserved, not split.
- The active dependency table renders raw predecessor/successor IDs, dependency type and lag without relationship class or endpoint node type. It cannot disambiguate same-value typed nodes.
- Activity archive blocks active dependency references; Activity permanent deletion delegates to Change Set schedule deletion preflight, which protects dependency references including inactive historical edges. Keep the distinction explicit until a governed canonical lifecycle policy covers both.
- Existing graph contract audit records the legacy backfill's raw-ID pair de-duplication and Activity-ID object-map overwrite risk. Historical backfill must resolve typed endpoints and exact-one table-local IDs before any deduplication; ambiguous rows remain review exceptions.
- SchemaVersion 3 Project baseline dependency arrays remain immutable and untyped. Canonical snapshots require a new versioned contract with typed edge identities; never rewrite approved schemaVersion 3 payloads.

No new graph finding or dependency was added: PMS-SCH-015/018/019/020/021/023 and DEP-046/047/048/049/053 already cover these conditions. `TST-SCH-003` remains the consolidated typed graph, writer/reader, cycle, archive/delete, baseline, import and historical-classification acceptance scenario; `TST-SCH-004` remains the immutable baseline snapshot scenario. Both remain NOT_STARTED.

### Updated disposition
All 35 Activity fields now have planned semantic acceptance links in `WP03_ACCEPTANCE_TRACEABILITY.csv`. This is traceability completeness only. DEP-044/045, PMS-SCH-016/032/033/036, typed graph findings, all migration and consumer dependencies remain open. No finding or dependency was closed; no test was executed. No runtime, live database, TEST or Production resource was accessed.


## Typed graph and snapshot acceptance coverage strengthened — 2026-12-14

Updated the existing `TST-SCH-003` and `TST-SCH-004` criteria rather than creating duplicate graph tests.

- `TST-SCH-003` now explicitly covers the source-backed edge matrix; Activity CPM versus execution relationship class; exact-one typed endpoint identity; same-table duplicate IDs and cross-table collisions; typed active-pair uniqueness; unified typed cycle detection; Activity predecessor mirror ownership; historical edge classification; active-edge archive versus inactive-history delete protection; dependency selector/table/Gantt/CPM/export projections; and import preflight before the first write.
- `TST-SCH-004` now explicitly requires immutable schemaVersion 3 snapshots and a future versioned canonical snapshot reader/writer that carries typed relationship identity. It adds byte/value immutability and typed snapshot round-trip coverage; no approved schemaVersion 3 snapshot may be rewritten.
- Both scenarios remain NOT_STARTED. The typed graph contract and edge matrix remain design-gated; these criteria do not constitute implementation or user approval of unresolved business rules.


## Activity CPM mirror and typed dependency register reconciliation — 2026-12-14

Reconciled the Activity predecessor mirror and shared dependency endpoints against `RELATIONSHIP_REGISTER.csv`, `SCHEMA_INVENTORY.csv` and the hierarchy mapping convention.

- The Activity source field `Predecessor_ID` is now explicitly documented as a migration-only mirror for one Activity→Activity CPM edge. It maps to the canonical typed edge tuple in `Schedule_Dependencies` and is retired from the canonical Activity schema after evidence-backed backfill and consumer cutover. It is not an Activity execution-parent FK.
- The current dependency source fields `Predecessor_ID` and `Successor_ID` remain recorded as source evidence; their canonical target keys are `Predecessor_Node_Type + Predecessor_Node_ID` and `Successor_Node_Type + Successor_Node_ID`. `Relationship_Class` distinguishes `ACTIVITY_CPM` from `EXECUTION_SCHEDULE`; `Remarks` is descriptive/provenance only.
- Added a relationship-register row for the required `Relationship_Class` discriminator. Updated the two endpoint relationship rows to record the canonical typed keys and exact-one same-Project resolution rules.
- Updated the dependency row in `SCHEMA_INVENTORY.csv` to distinguish its current 12-column source contract from the canonical target design. The table name remains `Schedule_Dependencies`; the existing raw endpoint columns are migration-source fields, not target compatibility fields.
- `LEGACY_TO_CANONICAL_MAPPING.csv` remains the four-entity hierarchy table map; no new hierarchy entity or physical dependency-table rename is inferred. The relationship register is the field-level source-to-target record for this polymorphic edge.

This is a documented target contract proposal, not a runtime schema change or final schema approval. Existing graph findings and tests remain open/NOT_STARTED.


## Activity relationship-to-consumer closure matrix — 2026-12-14

This matrix reconciles the current source relationship to the canonical target and records the writer, validator, consumer, lifecycle/import protection and acceptance evidence. Source field/table labels are shown only to identify migration inputs; target columns and entities are canonical.

| Source relationship | Canonical target | Writer and validation | Readers / UI / reporting | Lifecycle and import | Acceptance / disposition |
|---|---|---|---|---|---|
| Activity `Project_ID` | `Projects.Project_ID` | `apiSaveActivity` requires Project_ID; `assertExecutionProjectActive_` and update ownership checks bind the row to the Project. | `apiGetProjectWbsAndSchedule`, Project schedule/Gantt, Project baseline capture and Project-scoped exports. | Activity delete/archive uses Project ownership; whole-sheet import currently checks coverage/headers, not row-level FK. | `TST-HIE-001`, `TST-REF-003`; both NOT_STARTED. |
| Activity legacy `Main_WBS_ID` | `Modules.Module_ID` | `apiSaveActivity` requires an active same-Project Module; parent/reparent validation and progress-engine ancestry checks apply. | Project schedule/Gantt, progress roll-up, baseline capture, reports and raw schedule export. | Module archive checks active Activity children; Module delete preflight blocks Activity references; import row-level ancestry remains open. | `TST-HIE-001`, `TST-REF-003`; NOT_STARTED. Relationship register and crosswalk now target Modules/Module_ID. |
| Activity legacy `Predecessor_ID` | `Schedule_Dependencies` canonical typed edge tuple | `apiSaveActivity` owns one Activity→Activity CPM mirror, validates same-Project active predecessor, preserves separately managed edges and deactivates removed owned edges as history. Current ownership still uses legacy fields/Remarks and raw IDs. | Unified CPM reader, Gantt dependency text and dependency table; active UI still displays raw IDs without type/class. | Activity archive blocks active dependency references; permanent deletion blocks active and inactive historical references. Import has no typed edge preflight. | `TST-SCH-003`; PMS-SCH-015/018/019/020/021/023 and DEP-046/047/048/049/053 remain OPEN. |
| Dependency legacy `Predecessor_ID` / `Successor_ID` | `Relationship_Class` + `Predecessor_Node_Type`/`Predecessor_Node_ID` + `Successor_Node_Type`/`Successor_Node_ID` | Activity writer and `apiSaveExecutionDependency`; `findExecutionScheduleNode_` checks cross-table ambiguity but does not reject same-table duplicate IDs. Cycle checker uses raw IDs. | `apiGetProjectWbsAndSchedule`, unified CPM summary, Gantt, dependency table and schedule export; current UI/export projections do not expose typed class/endpoint identity. | Activity archive protects active references; delete protects inactive historical edges; import must validate exact-one typed nodes and graph before any write. | `TST-SCH-003`; NOT_STARTED. Canonical typed target is documented in relationship/schema inventories; runtime remains legacy. |
| Canonical Task child of Activity (legacy source `Sub_Activities.Activity_ID`) | `Tasks.Activity_ID` | `apiSaveSubActivity`, execution parent resolver and progress engine validate Activity parent, Project and Module ancestry. | Schedule/Gantt, progress roll-up, quality, EVM, baseline, reports and exports. | Activity archive blocks active Task/Sub-Task children; delete preflight blocks descendants and cross-module references; import ancestry check remains open. | `TST-HIE-001`, `TST-REF-003`; NOT_STARTED. |
| Canonical Sub-Task child of Task (legacy source `Tasks.Sub_Activity_ID`) | `Sub_Tasks.Task_ID` | `apiSaveTask` and `resolveExecutionParent_` validate the immediate Task parent and full Activity/Module ancestry. | Schedule/Gantt, progress, Quality Acceptance, EVM, baseline, reports and exports. | Activity/Task archive and delete guards protect descendants and history; import must enforce the immediate parent only. | `TST-HIE-001`, `TST-REF-003`; NOT_STARTED. |
| Quality Inspection Activity + Module references | `Activities.Activity_ID` + `Modules.Module_ID` | `apiSaveQualityInspection` validates each supplied reference independently; it does not ensure the Module is the Activity's parent (PMS-GOV-001). | Governance reader/UI, Quality CSV export, Activity deletion guard. UI currently exposes Activity but not the separate Module field. | Archive/delete guards block referenced Activity/Module; import must validate same-Project ancestry. | `TST-GOV-008`, `TST-REF-003`; NOT_STARTED; PMS-GOV-001 remains OPEN. |
| NCR Inspection + Activity + Module references | `Quality_Inspections.Inspection_ID` + `Activities.Activity_ID` + `Modules.Module_ID` | `apiCreateQualityNcr` validates each supplied reference independently and does not reconcile them to one execution context (PMS-GOV-003). | Governance reader/UI and Quality CSV export; current Raise NCR UI does not expose all three references. | Activity/Module delete guards block live references; import must detect contradictory context. | `TST-GOV-009`, `TST-REF-003`; NOT_STARTED; PMS-GOV-003 remains OPEN. |
| Quality Acceptance execution node + optional Module | Exactly one of `Activities.Activity_ID`, `Tasks.Task_ID`, `Sub_Tasks.Sub_Task_ID`; optional `Modules.Module_ID` must equal derived ancestry | `apiRecordQualityAcceptance` requires exactly one execution node and derives Activity ancestry; optional source Module is checked for same-Project but not consistently compared to derived Module (PMS-GOV-002/HIE-007). | Progress engine consumes accepted quantity; EVM revalidates linked Accepted source; Governance reader/UI, Project Controls and Quality export. | Activity/Task/Sub-Task deletion guards protect accepted records; import must enforce exact-one node and Module ancestry. | `TST-GOV-010`, `TST-HIE-001`, `TST-REF-001`, `TST-REF-003`; NOT_STARTED; PMS-GOV-002/HIE-007 remain OPEN. |
| EVM earned-value evidence execution node + optional Module | Typed `Activity_ID`/`Task_ID`/`Sub_Task_ID` plus derived `Module_ID` | `evmValidateEvidenceReferences_` enforces one execution node plus optional Activity ancestry, same-Project ownership, active state and ancestry; linked Acceptance is re-resolved. | EVM calculation, Project Controls, EVM reader/UI and raw EVM export. | Activity/Task/Sub-Task delete guards protect referenced evidence; import must validate source node, Module and acceptance lineage. | `TST-REF-001`, `TST-HIE-001`, `TST-REF-003`; NOT_STARTED. |
| Progress Log Activity + Module scope | `Activities.Activity_ID` + `Modules.Module_ID` | `apiSaveProgressLog` requires Module when Activity is supplied and validates same-Project parent consistency. | Progress readers, Project reports, progress roll-up and exports. | Activity/Module deletion guards block referenced logs; import must validate scope/ancestry. | `TST-HIE-001`, `TST-REF-003`; NOT_STARTED. |
| Project schedule baseline snapshot | Versioned immutable snapshot containing canonical Modules, Activities, Tasks, Sub-Tasks and typed dependency edges in a future schema version | `buildProjectBaselineSnapshotUnderLock_` captures Project-filtered source rows verbatim as schemaVersion 3, including only active raw dependency edges. | Gantt baseline overlay, Project Controls, portfolio summary, Change Request/Change Set validators and raw schedule export. Some consumers validate only selected arrays or default missing arrays to empty (PMS-SCH-029). | Historical schemaVersion 3 snapshots remain immutable. Future canonical snapshot version requires typed edge identities and version-aware validation; import must validate embedded ownership before writes. | `TST-SCH-004`, `TST-SCH-003`; NOT_STARTED; PMS-SCH-029 remains OPEN. |

### Matrix disposition
- The relationship register and relationship crosswalk now contain 124 matching relationship rows; canonical target references use `Modules/Module_ID`, `Activities/Activity_ID`, `Tasks/Task_ID`, `Sub_Tasks/Sub_Task_ID`, and typed Schedule_Dependencies keys. Legacy hierarchy table/field names remain source labels only.
- Added the missing Activity owning Project FK row and the Schedule_Dependencies Relationship_Class discriminator row.
- Existing Quality cross-reference gaps are now explicitly covered by TST-GOV-008/009/010; all new tests remain NOT_STARTED.
- The matrix is source/contract traceability, not proof of current runtime conformance. Import row-level FK/ancestry/typed-edge preflight remains absent; no data or runtime validation was executed.


## Active schedule, export and baseline-reader consumer proof — 2026-12-14

Rechecked the active `Code.gs` endpoints, `index.html`, `ClientDeck.html`, `Governance.gs` baseline validator and the existing schedule/baseline findings.

### Current schedule and Gantt read paths
- `apiGetProjectWbsAndSchedule` returns Project-filtered active Modules, Activities, legacy Task/Sub-Task source tables and active Schedule_Dependencies. It prefers `buildAppsScriptExecutionCpmSummary_` and falls back to the Activity-only CPM adapter only for older integrations.
- `apiGetGanttAndBaselines` returns Project-filtered active Activity and dependency rows, active Task/Sub-Task source rows, and the Project baseline history. It uses the same execution CPM adapter and maps dates using the current active Project calendar assignment.
- Active `index.html` Gantt Activity dependency text and dependency table render raw `Predecessor_ID`/`Successor_ID` values. The table shows Dependency_ID, raw endpoints, Dependency_Type and lag only; it does not display relationship class or endpoint node type. The Gantt row uses raw endpoint ID comparisons.
- `ClientDeck.html` has no direct `Activity_ID`, `Schedule_Dependencies`, predecessor/successor or schedule-variance references. It is not a CPM, dependency or Activity schedule-variance consumer; do not count it as a second active schedule UI.

### Schedule export
`apiExportScopedDatasetCsv('schedule')` exports Project-scoped raw rows from the current source tables for Modules, Activities, legacy Task, legacy Sub-Task, Schedule_Dependencies, Project_Baselines, Project_Calendar_Assignments, Milestones and Deliverables, adding `Export_Record_Type`. It preserves the raw source headers/fields and does not create canonical typed endpoint fields or remap hierarchy references. Canonical schedule export must use canonical table/field names and typed edge identity after the controlled migration; raw legacy fields remain migration provenance only.

### Baseline capture and readers
- `buildProjectBaselineSnapshotUnderLock_` captures schemaVersion 3 with Project-filtered `mainWbs`, `activities`, `subActivities`, `tasks` and active `dependencies`; dependency rows remain untyped. Approved snapshots are immutable.
- `apiGetGanttAndBaselines` returns baseline rows without rewriting their `Snapshot_JSON`. `buildAppsScriptBaselineSummary_` checks snapshot Activity/Task/Sub-Task ID uniqueness and compares baseline dates to current rows, but it does not validate dependency endpoints or edge ownership.
- `assertChangeApprovalBaselineSnapshot_` requires schemaVersion 3 and array shape for only `mainWbs`, `activities` and `dependencies`; it does not require `subActivities`/ `tasks` arrays or validate every embedded row's Project ownership. These are existing baseline completeness/approval gaps under PMS-SCH-029; TST-SCH-004 remains the acceptance scenario.
- Future canonical baseline snapshots require a new versioned contract carrying canonical hierarchy arrays and typed dependency class/endpoints. The schemaVersion 3 source payload must remain byte/value immutable and continue to be read through its version-aware legacy reader.

### Import boundary
`apiImportDatabaseFromGoogleSheet` performs Administrator checks, tab coverage and exact header matching, source-stability checks, snapshots and backup/rollback. It stages source rows before replacing target rows, but no complete row-level primary-key uniqueness, Project FK, hierarchy ancestry, typed dependency, embedded JSON/snapshot or journal preflight occurs before writes. TST-REF-003 remains the planned 47-table pre-write validation scenario; no import was run.

### Disposition
The active source/UI/export/baseline/import paths now have explicit entries in the closure matrix. No new finding was created: PMS-SCH-020/029/032 and DEP-048/081 already cover the consumer/baseline/variance gaps. Updated stale Presentation.html references in the Activity/graph and schedule-variance records: the current active schedule UI is `index.html`; `ClientDeck.html` is not a schedule consumer. All relevant tests remain NOT_STARTED.


## Activity method and date contract source semantics — 2026-12-14

A final source pass over `ExecutionHierarchyProgress.gs`, `Database.gs`, `Code.gs` and `index.html` resolves the current method behavior without treating it as automatic approval of the future canonical policy.

- `Approved Activity Weights`: Activity_Weight is a non-negative relative coefficient; the engine calculates a weighted average by dividing the weighted progress sum by the sum of weights. It does not persist normalized weights or apply the manual 0–100 / 100%-sum constraint. A missing/invalid weight or non-positive total makes the roll-up unavailable.
- `Manually Approved WBS Weights`: each sibling weight must be finite, 0–100, and sibling allocations must total 100% within 0.01; no automatic normalization occurs. The method applies manual sibling checks at each hierarchy level.
- `Quantity-Based Accomplishment` and `Accepted Quantity-Based Accomplishment`: Activity_Weight is not the basis; positive Target_Quantity is the weight basis. Actual quantity/accepted quantity is non-negative and calculated progress is capped at 100%.
- `Duration-Based Weighting`: Activity_Weight is not the basis; positive Baseline_Duration is the weight basis. Zero, missing or invalid duration yields unavailable weighting.
- Ordinary Activity save accepts a non-negative explicit Baseline_Duration; when blank it derives duration from the baseline date pair. The current helper counts inclusive calendar days (start and finish included), returns zero for invalid/reversed dates, and does not use the assigned Project working calendar. Gantt quick-update always recalculates duration from the baseline date pair. This differs from CPM's working-day/calendar-date mapping and remains a design issue, not an approved rule.
- Forecast_Start_Date defaults to Baseline_Start_Date; Forecast_Finish_Date defaults to Baseline_Finish_Date. The active Activity form exposes baseline start/finish and forecast finish only; forecast start, actual dates and explicit duration are not directly entered there. Gantt quick edit exposes baseline start/finish and forecast finish, not actual dates or forecast start.
- The active Activity UI offers four statuses (Not Started, In Progress, Completed, Delayed); ordinary backend save accepts any trimmed nonblank string and defaults blank to Not Started. Catalogue enforcement is absent.
- Remarks is trimmed optional text in the ordinary writer and is allowed as Change Set schedule metadata. No canonical maximum length is established in current source.

### Recommended contract direction (not binding until design approval)
Preserve the method-specific separation above rather than applying one universal Activity_Weight rule. Treat Approved Activity Weights as non-negative relative coefficients, Manually Approved WBS Weights as 0–100 sibling percentages totaling 100%, quantity methods as quantity-basis methods, and duration method as a duration-basis method. Use one explicit date-only ISO validation/chronology contract across ordinary save, Gantt, import and exports. Decide whether Duration-Based Weighting uses inclusive calendar duration or the assigned Project working calendar before freezing the duration formula. Align Activity Status backend validation to the approved Activity-specific catalogue; the four UI values are the current source candidate, not proof that no additional business status exists. Define a canonical Remarks length bound before implementing validation.

These recommendations are not binding decisions. DEP-044/045 and PMS-SCH-016 remain OPEN; TST-SCH-010/011/012/013 and TST-API-007 remain NOT_STARTED.


## Project baseline lifecycle and consumer closure — 2026-12-14

Completed the baseline consumer chain for Activity and typed schedule data.

| Stage | Current source contract | Gap / canonical target requirement |
|---|---|---|
| Capture | `apiCreateProjectBaseline` creates the next Project revision and calls `buildProjectBaselineSnapshotUnderLock_`; capture reads source tables directly and stores schemaVersion 3 with Project-filtered Modules, Activities, Tasks, Sub-Tasks and active dependency rows plus calendar provenance. | Historical schemaVersion 3 payload is immutable. Future versioned canonical snapshot must carry typed edge identities and canonical hierarchy names. |
| Approval/history validator | `getApprovedProjectBaselines_` checks contiguous approved revisions, baseline row Project ownership and calls `assertChangeApprovalBaselineSnapshot_`. That validator requires schemaVersion 3, `mainWbs`, `activities`, `dependencies` arrays and calendar state/hash; it does not require `subActivities`/`tasks` arrays or validate every embedded row's Project_ID. | Shared version-aware validator must validate all six schemaVersion 3 properties/arrays and every embedded row's owning Project while preserving the exact historical JSON. |
| Change Request | `apiSaveChangeRequest` captures the latest Project baseline ID/revision; `apiTransitionChangeRequest` calls `getApprovedProjectBaselines_` for submission/approval, verifies latest source/target consecutive revisions and validates snapshots. | Keep source/target baseline IDs and revision chain exact; all consumers must use the same full snapshot validator. |
| Change Set execution/reconciliation | `ChangeSet.gs` checks source/target baseline IDs, revisions, Approved state, latest consecutive history, and calls `getApprovedProjectBaselines_` / `assertChangeApprovalBaselineSnapshot_` before execution or reconciliation. | Preserve immutable snapshot and request/journal provenance; do not allow a weaker Change Set-specific snapshot path. |
| Gantt baseline overlay | `apiGetGanttAndBaselines` returns raw baseline rows. Active `index.html` parses selected `Snapshot_JSON` and builds one `baselineLookup` object keyed only by raw IDs across Module, Activity, Task and Sub-Task arrays; same-value IDs across entity tables overwrite earlier entries. Missing arrays default to empty and parse errors are swallowed. | Baseline overlay must use typed `(Node_Type, Node_ID)` keys and a shared version-aware validator; malformed/incomplete snapshots must be visibly unavailable, not silently treated as empty. |
| Project Controls / portfolio diagnostics | `buildAppsScriptBaselineSummary_` is used by `apiGetProjectControlsInputs` and `apiGetPortfolioControlsSummary`; it requires `activities`, but optional Task/Sub-Task arrays default to empty, maps IDs separately by type, and compares baseline dates. It does not validate schemaVersion, embedded Project ownership or dependency edges. | Use the same validator and explicit availability/error state for both project and portfolio consumers; preserve no-data versus invalid/incomplete distinction. |
| Export | Schedule CSV export includes raw Project_Baselines rows and their exact `Snapshot_JSON` text. | Preserve historical JSON byte/value equality in raw archival export; future canonical exports must label schema version and not rewrite the snapshot in place. |

### Baseline acceptance and disposition
- Updated PMS-SCH-029 with the Gantt baseline lookup cross-type collision risk; no separate finding was needed because it belongs to the existing baseline structure/consumer contract.
- Expanded TST-SCH-004 to test missing arrays, foreign Project rows, malformed calendar/snapshot data, same-table duplicates, same-value IDs across node tables, typed baseline overlay lookup, schemaVersion 3 immutability and future typed snapshot round-trip.
- `TST-SCH-004` remains NOT_STARTED. No baseline row or snapshot was read from a live spreadsheet; this was static source review only.


## Activity design approval recommendations — 2026-12-14

The following recommendations are approval-ready proposals derived from current source behavior and the binding Project→Module→Activity→Task→Sub-Task hierarchy. They are not DECISION_LOG entries and are not binding until approved. No decision is requested on zero-cost policy, hierarchy, canonical naming or TEST-before-Production; those remain binding.

| Design item | Recommended canonical rule | Why / consequence | Acceptance scenarios |
|---|---|---|---|
| Unified schedule graph | Keep one Project graph. `ACTIVITY_CPM`: Activity→Activity. `EXECUTION_SCHEDULE`: Activity/Task/Sub-Task predecessor → Task/Sub-Task successor. No Module/Project endpoints. Resolve every endpoint by typed (Node_Type, Node_ID); use typed keys for cycle detection, uniqueness, UI and export. | Preserves the existing unified graph and writer ownership while removing raw-ID collisions and Remarks-based inference. Unknown historical edge class remains review-only. | TST-SCH-003/004 |
| Activity dates | Strict date-only `YYYY-MM-DD` values that round-trip to a real Gregorian date. Baseline start/finish should be both blank or both present; when present finish must be on/after start. Forecast dates default from baseline and follow the same pair/chronology rule. Actual start may exist without finish; actual finish requires an actual start and cannot precede it. No locale-dependent Date parsing. | Rejects malformed/impossible dates and prevents invalid chronology from being silently persisted. Keeps in-progress actual dates valid. | TST-SCH-012; PMS-SCH-016 |
| Baseline duration | Derive from the baseline date pair; do not accept an independently conflicting explicit duration. Recommend inclusive calendar days as the stable Activity progress-weight unit, explicitly named `calendar_days`; keep CPM working-day calculations separate and calendar-aware. If the Project requires working-day duration weighting instead, store the exact calendar version used and make that version part of the baseline/provenance contract. | Current helper counts inclusive calendar days and is independent of mutable calendar assignments; mixing this with CPM working days without an explicit unit is ambiguous. Gantt currently recalculates duration from the date pair. | TST-SCH-011/012; DEP-045 |
| Progress weights | Preserve method-specific behavior: Approved Activity Weights = non-negative relative coefficients, no 0–100 cap or stored normalization, total must be positive; Manually Approved WBS Weights = each sibling 0–100 and total 100% ±0.01, no auto-normalization; quantity methods use positive Target_Quantity; duration method uses positive Baseline_Duration. Missing/zero basis is unavailable, not zero progress. | Matches current engine behavior and avoids one universal weight rule across unlike methods. Any change to current method semantics needs explicit approval. | TST-SCH-008/011 |
| Activity status | Use the four current Activity UI values as the canonical Activity-only catalogue: Not Started, In Progress, Completed, Delayed. Default new Activity to Not Started; backend accepts only exact canonical values. Preserve unknown historical values as review exceptions; never silently map them. | Aligns server and UI. User confirmation is needed that the four current UI values are the complete Activity-specific catalogue. | TST-SCH-013; DEP-044 |
| Critical-path flag | Strict Boolean only. Omitted create defaults false; omitted update preserves stored value; reject string `"FALSE"`, `"0"`, `"no"` and other ambiguous inputs. | Removes current JavaScript truthiness defect while matching the active checkbox payload. | TST-SCH-010; PMS-SCH-036/DEP-120 |
| Dependency lag/lead | Signed whole number of Project working days; negative lead values remain valid. Reject fractional, non-finite and nonnumeric values. Do not invent a magnitude cap; set one only if a business scheduling limit is approved. | Preserves current integer and negative-lead support while making the unit explicit. | TST-SCH-003; PMS-SCH-016/DEP-044 |
| Schedule variance | Numeric only when baseline finish and selected reference finish (actual finish if present, otherwise forecast finish) are both valid. Equal dates = numeric zero; missing/invalid inputs = explicit unavailable state, never zero. Positive = behind; negative = ahead. | Removes the current unavailable-versus-zero conflation across Activity writers, active UI and export. | TST-SCH-007; PMS-SCH-032/DEP-081 |
| Remarks | Optional trimmed descriptive text; no workflow, hierarchy or dependency meaning. Recommend a bounded 2,000 Unicode code-point limit and safe text rendering/export; reject oversize new input without truncating historical rows. | Provides predictable request and sheet-cell behavior without using Remarks as a relationship discriminator. The proposed bound is a policy choice and needs confirmation. | TST-API-007 |

### Approval dependencies and user input
- User approval is needed for the graph edge matrix if cross-level scheduling beyond the source-backed matrix is required.
- User approval is needed to confirm the four-value Activity status catalogue.
- User approval is needed to choose calendar-day versus Project working-day duration weighting; the recommendation is inclusive calendar days for Activity progress weighting, separate from CPM working days.
- User approval is needed to confirm method-specific weight rules and whether any maximum weight/magnitude limits are required.
- User approval is needed for the proposed 2,000-code-point Remarks bound.
- Strict date-only format, explicit availability semantics, strict Boolean behavior and no silent historical correction are recommended technical controls; they do not require changing the hierarchy or zero-cost programme constraints.

No decision has been recorded as binding. Until the user approves or amends these rules, related findings remain OPEN and the acceptance scenarios remain NOT_STARTED.


## Canonical target and legacy-source boundary — 2026-12-14

The binding target is the complete Project → Module → Activity → Task → Sub-Task hierarchy. All legacy hierarchy names, IDs, tags, labels, strings, physical tabs/sheet names, headers, API properties, code references, permission resource names and export/report identifiers must be replaced in the modernized target. No legacy hierarchy alias, compatibility field, dual-write path or runtime fallback is an acceptable permanent target design.

Legacy identifiers in this audit are source-evidence labels only. For example, source Activities_Schedule and source Main_WBS_ID may be named to explain the existing writer/reader and migration mapping, but the target is Activities.Activity_ID with its canonical Module_ID parent. The source predecessor mirror and raw dependency endpoint fields are migration evidence; the target dependency contract uses typed node type/ID endpoints and an explicit relationship class. Historical schemaVersion 3 snapshots remain immutable source artifacts; future canonical snapshots require a separate versioned contract and readers.

The existing relationship closure matrix and 124/124 relationship crosswalk remain evidence of source-to-target mapping, not approval to retain source names. Any unresolved source row must be classified and mapped, explicitly rejected, or held as a migration exception; it must not become a legacy compatibility feature. No source/runtime change or migration is authorized by this clarification.


## Canonical target-field label audit and correction — 2026-12-14

A targeted scan of canonical target columns found 15 legacy hierarchy references in `FIELD_DICTIONARY_BASELINE.csv.relationship_target` and the corresponding 15 entries in `WP03_ACCEPTANCE_TRACEABILITY.csv.target_table_or_entity`. It also found three stale `candidate_canonical_field` values for Permits, Repository and Approvals using `Related_Main_WBS_ID` rather than `Related_Module_ID`.

All 33 affected cells were corrected against the approved `LEGACY_TO_CANONICAL_MAPPING.csv`:
- `Main_WBS.Main_WBS_ID` → `Modules.Module_ID`.
- `Sub_Activities.Sub_Activity_ID` → `Tasks.Task_ID`.
- The execution-node target list → `Activities.Activity_ID | Tasks.Task_ID | Sub_Tasks.Sub_Task_ID`.
- `Related_Main_WBS_ID` candidate canonical field → `Related_Module_ID` for Permits, Repository and Approvals.

The source table names and source field names remain in source-identification columns, and source behavior may still be described in audit notes. Those are migration evidence, not target aliases. `RELATIONSHIP_REGISTER.csv`, `HIERARCHY_FIELD_REFERENCE_MAP.csv` and `LEGACY_TO_CANONICAL_MAPPING.csv` were cross-checked; their canonical target columns already used the approved entity names. The one `DEPENDENCY_REGISTER.target_component` occurrence of `WBS_Schedule.view` / `MAIN_WBS` describes the current source permission/reference dependency, not a canonical target schema column, and remains source evidence.

No new application finding was added: the underlying relationship semantics remain under PMS-SCH-010/011/018 and existing dependency records. The documentation target-label defect is corrected. Acceptance coverage is added to TST-AUD-002 for canonical-target purity. No code, runtime, live data, TEST or Production resource was changed or accessed.
