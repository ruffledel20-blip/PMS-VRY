# Schedule Dependency Graph Contract Audit

**Work package:** WP-03 with WP-04/WP-05/WP-06/WP-08 dependencies  
**Review date:** 2026-12-12  
**Evidence status:** Current-source review; no live dependency rows inspected  
**Status:** Source behavior verified; canonical contract proposed, not approved or implemented

## 1. Current physical schema

The current runtime tab is Schedule_Dependencies (DB_CONFIG.TABS.DEPENDENCIES). The 12 manifest headers are Dependency_ID, Project_ID, Predecessor_ID, Successor_ID, Dependency_Type, Lag_Or_Lead_Days, Is_Active, Created_By, Created_At, Updated_By, Updated_At and Remarks. There are no Relationship_Class, Predecessor_Node_Type or Successor_Node_Type columns.

Both endpoints are stored as untyped raw IDs. Current workflow ownership is inferred from free-text Remarks values:

- Linked via WBS & Schedule — Activity form-managed CPM link.
- Linked via Execution Hierarchy — execution Task/Sub-Task form-managed predecessor link.
- Migrated from legacy Schedule Activity predecessor field — backfilled Activity CPM link.

Remarks is not a robust typed relationship contract and must become descriptive text only.

## 2. Current writers and source-accepted edge matrix

### Activity CPM writer

apiSaveActivity accepts a predecessor resolved only from Activities_Schedule in the same Project. It writes an Activity-to-Activity dependency with the Activity as successor and Remarks = Linked via WBS & Schedule. The Activity form owns one legacy single-predecessor CPM link and preserves separately managed CPM relationships. It deactivates removed owned links rather than deleting their history.

### Execution schedule writer

apiSaveExecutionDependency resolves predecessor and successor by searching Activities_Schedule, Sub_Activities and Tasks. It rejects an Activity successor, but does not otherwise restrict predecessor type. Therefore it currently accepts Activity, Task or Sub-Task predecessors and Task or Sub-Task successors. It writes Remarks = Linked via Execution Hierarchy. The execution form owns one primary predecessor for each Task/Sub-Task and preserves other separately managed relationships.

The UI predecessor selector labels each option as Activity, Task or Sub-Task, but submits only Predecessor_ID. The server must infer the type from the raw ID. The Activity form's predecessor selector is Activity-only.

### Source-accepted matrix (compatibility evidence, not yet approved)

| Relationship class | Predecessor node | Successor node |
|---|---|---|
| ACTIVITY_CPM | Activity | Activity |
| EXECUTION_SCHEDULE | Activity, Task or Sub-Task | Task or Sub-Task |

No Module or Project node is an endpoint. The execution writer does not permit Task/Sub-Task-to-Activity successor edges.

## 3. Unified CPM graph behavior

buildAppsScriptExecutionCpmSummary_ deliberately combines Activity, Task and Sub-Task nodes and passes all active Schedule_Dependencies rows into one CPM calculation. wouldCreateDependencyCycle_ also traverses every active Project edge, without relationship-class filtering. This is evidence of one unified Project schedule graph, not two independent CPM graphs. The canonical design should preserve that behavior unless a new product requirement is approved.

However, the current graph keys nodes by raw ID. buildAppsScriptCpmSummary_ stores nodes in a byId map and uses raw IDs for cycle traversal. buildAppsScriptExecutionCpmSummary_ also keys metadata by raw ID. The graph must instead use typed composite identity (Node_Type + Node_ID) while retaining one unified cycle scope across all active edge classes.

## 4. Relationship ownership and legacy precedence

- Activity form owns one legacy Activity predecessor relationship; additional CPM edges are preserved.
- Execution form owns one primary predecessor relationship for a Task/Sub-Task; other separately managed relationships are preserved.
- The CPM adapter treats Schedule_Dependencies as authoritative for a successor once any normalized dependency row exists for that successor, even if that row is inactive. It does not resurrect the legacy Activity.Predecessor_ID value in that case.
- Activity.Predecessor_ID, Dependency_Type and Lag_Or_Lead_Days are therefore legacy single-link mirrors/compatibility inputs, not an independent full dependency store. After controlled backfill and reconciliation, the canonical dependency table should be the source of truth.

## 5. Confirmed identity, cycle and consumer limitations

1. findExecutionScheduleNode_ rejects an ID found in more than one hierarchy table but uses Array.find within each table. It does not detect duplicate IDs inside one table and can return the first matching row. This is PMS-SCH-023.
2. wouldCreateDependencyCycle_ traverses raw predecessor/successor IDs across all active Project rows. It cannot distinguish typed nodes when IDs collide.
3. The CPM reader consumes every active dependency row regardless of Remarks. Remarks is used by writers/edit forms to identify workflow ownership, not by CPM graph membership.
4. The active index.html dependency table renders raw IDs, dependency type and lag, but not relationship class or endpoint node type. Current ClientDeck.html contains no Schedule_Dependencies, Predecessor_ID, Activity_ID or schedule-variance reader and is not a CPM graph consumer.
5. Activity archive, execution archive and Change Set Activity deletion compare raw endpoint IDs. Archive paths block active references; Change Set permanent deletion blocks any matching row, including inactive historical references.
6. Database.gs legacy predecessor backfill deduplicates on Project_ID plus raw predecessor/successor pair without verifying relationship class or endpoint type. It builds activityById by object assignment, so duplicate Activity_ID rows can overwrite an earlier row.
7. Project_Baselines schemaVersion 3 stores active dependency rows without typed endpoint metadata. Historical approved snapshots must remain immutable.

## 6. Canonical contract recommendation

### Typed fields

Add explicit Relationship_Class, Predecessor_Node_Type, Predecessor_Node_ID, Successor_Node_Type and Successor_Node_ID. Canonical node type values must follow the governing hierarchy: ACTIVITY, TASK and SUB_TASK. Do not carry forward the legacy SUB_ACTIVITY/TASK node-type ambiguity.

Relationship_Class values should distinguish ACTIVITY_CPM from EXECUTION_SCHEDULE. Remarks remains optional descriptive text.

### Identity and validation

- Resolve each endpoint by its declared node type and require exactly one matching primary key in that entity table and Project.
- Enforce table-local primary-key uniqueness before any import or mutation. Typed composite identity removes the need to infer node type from a raw ID; during transition, legacy cross-table ID collisions must still be flagged because current consumers assume raw global uniqueness.
- Enforce one active edge per Project + typed predecessor + typed successor. Preserve inactive historical edges.
- Validate the allowed edge matrix above. The matrix is a source-backed compatibility proposal and must be formally approved before implementation.
- Run cycle detection across one unified Project graph using typed node keys and all active edges. Validate endpoint existence and edge class before cycle traversal.
- Preserve Dependency_Type values FS/SS/FF/SF. Lag_Or_Lead_Days is a whole working-day integer; negative values are valid leads. The current CPM engine does not apply weekends, holidays or resource calendars.
- Missing/blank legacy Is_Active is currently treated as active. Migration must preserve this behavior unless each row is explicitly reconciled.

### Historical classification

Use Remarks only as one corroborating signal:

- Linked via WBS & Schedule: classify as ACTIVITY_CPM only when both endpoints resolve uniquely to Activity records in the same Project.
- Migrated from legacy Schedule Activity predecessor field: classify as ACTIVITY_CPM only when the Activity's legacy Predecessor_ID and same-Project endpoint records corroborate the edge.
- Linked via Execution Hierarchy: classify as EXECUTION_SCHEDULE only when endpoint types resolve and the successor is Task or Sub-Task.
- Blank, unknown, contradictory or ambiguous rows: preserve active/inactive state and IDs, mark UNCLASSIFIED/REVIEW_REQUIRED and send to controlled reconciliation. Do not silently disable, delete or assign a relationship class.

### Archive, delete and baseline snapshots

Preserve the observed distinction until a single policy is approved: archive guards currently block active dependency references, while Change Set Activity deletion blocks even inactive historical references. Inactive dependency rows remain historical references and must not be cascaded away.

Keep schemaVersion 3 baseline snapshots unchanged. A future approved snapshot version should serialize Relationship_Class and typed endpoint identities. The migration must retain a mapping from each legacy raw edge to its classified canonical edge or review exception.

## 7. Register links and acceptance

- PMS-SCH-015 — Activity predecessor ownership and normalized dependency precedence.
- PMS-SCH-018 — Shared polymorphic Schedule_Dependencies table.
- PMS-SCH-019 — Unified graph topology and typed cycle validation.
- PMS-SCH-020 — Typed consumers and referential integrity.
- PMS-SCH-021 — Typed legacy predecessor backfill.
- PMS-SCH-023 — Exact-one endpoint resolution and table-local ID uniqueness.
- DEP-046/047/048/049/053 — writer, graph, consumer, backfill and endpoint identity dependencies.
- XWP-014 — cross-package typed unified schedule dependency graph.
- TST-SCH-003 — typed edge matrix, unified cycle, endpoint uniqueness, import, archive/delete and historical classification regression.

## 8. Evidence boundary

All findings are based on current repository source, UI code and manifest headers. No live Schedule_Dependencies rows, TEST spreadsheet, production data or historical baseline values were inspected. No runtime source, schema manifest, spreadsheet, binding or deployment was modified.

## 8. Typed graph revalidation and canonical naming alignment — 2026-12-14

The current source review reconfirms that the execution and Activity CPM workflows share one Project-wide schedule graph. The canonical graph must use explicit relationship ownership and typed endpoint identity; the legacy raw-ID/Remarks representation is source-only and is not retained as target architecture.

### Confirmed current-source behavior

- Activity CPM writes Activity→Activity edges.
- Execution scheduling accepts Activity/Task/Sub-Task predecessors and Task/Sub-Task successors; an Activity successor is rejected.
- The execution CPM adapter combines Activity, Task and Sub-Task nodes. Cycle detection traverses active Project edges using raw IDs, so a duplicate ID across entity types can be conflated.
- findExecutionScheduleNode_ rejects cross-table collisions but uses Array.find within each entity table and can resolve a duplicate same-table ID to the first row.
- Legacy backfill uses an Activity-ID object map that can overwrite duplicate Activity IDs. Its active-edge de-duplication key is Project_ID plus raw predecessor/successor pair, without relationship class or endpoint types; a legacy pair can suppress a different logical edge.
- Remarks strings identify writer workflow today. Blank, unknown or contradictory markers are not reliable ownership evidence.
- Archive/delete, Gantt, dependency selectors/tables, baseline snapshots, imports and exports have consumers that still compare or serialize raw IDs and/or omit endpoint class/type.

### Binding canonical contract and controlled backfill

The canonical Schedule_Dependencies relationship must include Dependency_ID, Project_ID, Relationship_Class, Predecessor_Node_Type, Predecessor_Node_ID, Successor_Node_Type, Successor_Node_ID, Dependency_Type, Lag_Or_Lead_Days, Is_Active, actor/timestamp attribution and descriptive-only Remarks.

Node types are ACTIVITY, TASK, and SUB_TASK. Keep the unified Project graph and validate the allowed edge matrix, same-Project ownership, exact-one typed identity, table-local primary-ID uniqueness, typed duplicate identity and cycle detection. No Module or Project node is a schedule endpoint. Remarks must not remain a discriminator. Activity predecessor mirror fields are retired after evidence-backed backfill and consumer cutover.

Classify historical edges from writer provenance, endpoint resolution, Project ownership and corroborating Activity predecessor fields. Unknown/blank/conflicting markers, duplicate or cross-Project endpoint matches, and ambiguous raw pairs become explicit review exceptions. Preserve Dependency_ID, original endpoint IDs, Project, edge type/lag, active state, attribution and Remarks as provenance; do not silently deduplicate, suppress, delete or reclassify.

SchemaVersion 3 baseline snapshots remain immutable. A future approved snapshot version must serialize typed relationship identity and validate all consumers. Existing PMS-SCH-015/018/019/020/021/023 and DEP-046/047/048/049/053 remain open; TST-SCH-003 and TST-SCH-004 remain NOT_STARTED. EVM source-array provenance under PMS-SCH-022 / TST-REF-012 is separate and must not be conflated with dependency-edge typing.

No live dependency rows, database, TEST/Production resource, import/export, endpoint or runtime test was accessed.


## 9. Activity predecessor mirror and backfill source revalidation — 2026-12-15

Re-read `Code.gs` `apiSaveActivity` and `buildAppsScriptCpmSummary_`, plus `Database.gs` `runPMSecurityMigration_` / `runPMSecurityMigration`.

- The Activity writer stores the legacy predecessor fields on the Activity row and synchronizes the Activity form-owned edge in Schedule_Dependencies. Removed owned edges are made inactive; other separately managed edges are intended to remain.
- The CPM adapter considers any dependency row for a successor, including inactive history, sufficient to mark that successor normalized. It then suppresses fallback to the Activity mirror. This is the current precedence rule; the target retires the mirror after controlled reconciliation.
- The backfill's `activityById` map overwrites duplicate Activity_ID rows. It captures dependencyRows once before the loop and does not refresh after insertion, so duplicate source Activity rows may insert duplicate raw-pair edges. Its existence check uses Project_ID plus raw predecessor/successor IDs only; it does not check typed node identity, relationship marker or Remarks, and a different active edge with a colliding raw pair can suppress the Activity edge.
- Backfill does not exclude archived Activity endpoints and does not strictly validate Dependency_Type or Lag_Or_Lead_Days; `Number(value) || 0` can silently turn malformed lag input into zero. The routine is part of the mutating `runPMSecurityMigration` entry point and was not executed.

Refine PMS-SCH-015 and PMS-SCH-021 / DEP-049; no new finding or dependency. Migration must classify duplicates, inactive history, archived endpoints and invalid edge values as explicit review exceptions. No silent deduplication, edge suppression, reactivation, deletion or value correction. TST-SCH-003 must cover the identified cases.

No runtime migration, endpoint, live dependency row, TEST or Production resource was accessed or changed.
