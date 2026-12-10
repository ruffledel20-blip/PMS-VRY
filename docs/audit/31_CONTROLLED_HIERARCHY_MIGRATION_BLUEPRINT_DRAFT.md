# PMS-VRY Controlled Hierarchy Migration Blueprint — Draft 0.1

**Target hierarchy:** Project → Module → Activity → Task → Sub-Task  
**Reviewed branch:** `audit/repository-review`  
**Status:** Planning document only; no migration is authorized or performed.  
**Environment readiness:** A separate TEST Apps Script project and TEST spreadsheet have not yet been independently verified.

## 1. Purpose

This blueprint describes how to move from the current legacy storage names to the user's preferred canonical naming without losing records, IDs, relationships, audit history, workflow behavior, or integrations.

This is not a simple spreadsheet-tab rename. The same legacy ID field means different entity types in different tables, and the existing `Tasks` tab currently stores Sub-Tasks while the target `Tasks` tab must store Tasks.

## 2. Current-to-target hierarchy

| Entity | Current storage | Current ID | Target storage | Target ID |
|---|---|---|---|---|
| Project | `Projects` | `Project_ID` | `Projects` | `Project_ID` |
| Module | `Main_WBS` | `Main_WBS_ID` | `Modules` | `Module_ID` |
| Activity | `Activities_Schedule` | `Activity_ID` | `Activities` | `Activity_ID` |
| Task | `Sub_Activities` | `Sub_Activity_ID` | `Tasks` | `Task_ID` |
| Sub-Task | `Tasks` | `Task_ID` | `Sub_Tasks` | `Sub_Task_ID` |

### Non-negotiable ID rule

**Preserve every existing ID value exactly.** Rename the field/meaning through an explicit mapping; do not regenerate, increment, truncate, normalize, or otherwise change the ID string. Record counts and ID-set fingerprints before and after each copy.

## 3. Critical name collision

The current `Tasks` sheet is the Sub-Task table. The target `Tasks` sheet is the Task table.

Therefore:
- Do not rename the current `Tasks` tab directly to the target `Tasks` tab.
- Do not overwrite the current `Tasks` tab with Task rows.
- Create staging tabs first, for example `Modules__STAGING`, `Activities__STAGING`, `Tasks__STAGING`, and `Sub_Tasks__STAGING`.
- Keep the original tabs unchanged during copy and validation.
- At the final TEST cutover, preserve the original Sub-Task tab under a unique legacy name (for example `Legacy_Sub_Tasks`) only after all readers/writers are redirected and the rollback plan has been rehearsed. Create/rename the canonical `Tasks` and `Sub_Tasks` names only within the approved TEST cutover.
- Production cutover requires a separate explicit approval and fresh verified backup.

## 4. Table-level transformation map

### 4.1 Module

Source: `Main_WBS` → Target: `Modules`

| Source field | Target field | Rule |
|---|---|---|
| `Main_WBS_ID` | `Module_ID` | Copy exact ID string. |
| `Project_ID` | `Project_ID` | Preserve. |
| `WBS_Code` | Proposed `Module_Code` | Copy value; approve label/format. |
| `WBS_Level` | Proposed `Module_Level` or retained legacy alias | Confirm semantics; do not drop. |
| `WBS_Type` | Proposed `Module_Type` | Copy value; confirm allowed values. |
| `Sequence` | `Sequence` | Preserve type/precision after profiling. |
| `Parent_WBS_ID` | Pending | Inspect whether Module nesting exists; do not assume it is always blank. |
| `Module_Name`, `Module_Description` | Same | Already canonical. |
| `WBS_Weight` | Proposed `Module_Weight` | Copy value; define precision and progress semantics. |
| Other baseline, actual, progress, status, audit, and change-set fields | Entity-specific canonical names | Preserve values and history; define each field before rename. |

### 4.2 Activity

Source: `Activities_Schedule` → Target: `Activities`

- Preserve `Activity_ID` and `Project_ID`.
- Map `Main_WBS_ID` → `Module_ID`.
- Retain Activity-specific name, responsibility, quantity, unit, dates, duration, progress, status, revision, and change-set data.
- `Predecessor_ID`, `Dependency_Type`, and `Lag_Or_Lead_Days` are legacy inline dependency fields. The normalized `Schedule_Dependencies` table is authoritative in the inspected dependency path. Do not remove the legacy fields until every reader, writer, import/export, and external formula is traced and regression-tested.

### 4.3 Task

Source: `Sub_Activities` → Target: `Tasks`

- Map `Sub_Activity_ID` → `Task_ID`, preserving the ID string.
- Preserve `Project_ID` and `Activity_ID`.
- Map `Main_WBS_ID` → `Module_ID`.
- Map `Sub_Activity_Code` → proposed `Task_Code`.
- Map `Sub_Activity_Name` → proposed `Task_Name`.
- Review `Activity_Weight` → proposed `Task_Weight`.
- Preserve quantity, unit, sequence, date, duration, progress, status, archive, creator/updater, and initialization fields.

### 4.4 Sub-Task

Source: current `Tasks` → Target: `Sub_Tasks`

- Map current `Task_ID` → `Sub_Task_ID`, preserving the ID string.
- Preserve `Project_ID` and `Activity_ID`.
- Map current `Main_WBS_ID` → `Module_ID`.
- Map current `Sub_Activity_ID` → `Task_ID` (the immediate parent Task FK).
- Review `Task_Code` → proposed `Sub_Task_Code`.
- Review `Task_Name` → proposed `Sub_Task_Name`.
- Review `Task_Weight` → proposed `Sub_Task_Weight`.
- Preserve `Parent_Type` and `Parent_ID` until their writers/readers and allowed values are fully mapped. They may be redundant with the typed Task FK, but must not be removed by assumption.
- Preserve all dates, quantities, progress, status, archive, creator/updater, and initialization fields.

## 5. Cross-module reference migration

Use a table-aware mapping registry. Never run global replacements on `Task_ID`, `Sub_Activity_ID`, `Main_WBS_ID`, or `WBS_ID`.

| Current field | Canonical target | Important caveat |
|---|---|---|
| `Main_WBS_ID` | `Module_ID` | Only where it identifies a Module FK. |
| `Related_Main_WBS_ID` | `Related_Module_ID` | Optional Module link on Risks, Issues, Permits. |
| `WBS_ID` | `Module_ID` | Verify table-specific meaning before mapping. |
| `Sub_Activity_ID` | `Task_ID` | Task FK in Quality Acceptance/EVM/current Sub-Task table; Task PK in current `Sub_Activities`. |
| `Task_ID` | `Sub_Task_ID` | Only when it identifies the current Sub-Task primary key; retain as `Task_ID` when it is the parent Task FK. |
| `Execution_Node_Type` | Canonical enum | Map `SUB_ACTIVITY` → `TASK`, `TASK` → `SUB_TASK`; preserve Activity. |
| `Execution_Node_ID` | Typed entity reference | Keep ID value; validate against the entity type and Project. |
| Archive record tokens | Canonical enum | Map legacy tokens through adapters; preserve history. |

Other important reference contracts to preserve:
- Quality Acceptance and EVM evidence/actual cost references must continue to resolve to the same accepted execution node and approved evidence.
- Unified Actions use module/source-type plus source-record ID; source keys must remain distinct for Change Approval stages versus general Project Approval records.
- Document Register IDs, document numbers, revision numbers, supersedes IDs, Drive file IDs, and transmittal numbers are different concepts and must not be merged.
- Procurement and Financial Monitoring `Main_WBS_ID` links map to Module; EVM `Source_Financial_ID` continues to reference `Financial_ID`.
- Team Workload's `Employee_ID` is not `User_ID`; its `Assigned_Project_ID` must retain the correct project-ownership semantics until a canonical field decision is approved.
- Dependency predecessor/successor IDs must retain their execution-node type and same-Project scope.

## 6. Migration phases and approval gates

### Phase 0 — Verify TEST isolation (no schema changes)

1. Identify the separate TEST Apps Script project and its Script ID.
2. Identify the separate TEST spreadsheet and its spreadsheet ID.
3. Verify the TEST web app deployment uses the TEST Script ID and TEST spreadsheet binding.
4. Verify TEST is not the production deployment and production spreadsheet ID is independently denied by all reset/import/initializer guards.
5. Keep billable Gemini flags unset/false and confirm no paid services are required.
6. Capture the current repository ref, Script Properties inventory (names only; never expose secret values), triggers, deployment IDs, and TEST spreadsheet tab inventory.
7. Do not proceed if any target identity is uncertain.

**Gate:** User explicitly confirms TEST project/spreadsheet identities before any runtime test or write.

### Phase 1 — Approve canonical contract

1. Approve target table names, primary IDs, foreign keys, and display labels.
2. Complete the field-level dictionary for all tables, not only hierarchy tables.
3. Approve each workflow's status values, transitions, and legacy aliases.
4. Approve numeric precision, currency, quantity units, percentage ranges, date/time semantics, blank/null/default behavior.
5. Approve treatment of malformed, duplicate, orphaned, or ambiguous legacy references.
6. Resolve business questions such as rejected document revision correction and workload allocation bounds.

**Gate:** Signed-off versioned dictionary; no runtime writes yet.

### Phase 2 — Establish schema source of truth and free validation

1. Add a versioned canonical schema artifact under `docs/modernization/`.
2. Define one authority (JSON or generated runtime projection); do not maintain two independent manually edited copies.
3. Add a free local static parity checker for schema manifest, database registry, API contracts, and test fixtures.
4. Add duplicate ID/header/schema-key tests and canonical naming lint checks.
5. Keep fresh-initialization authority false until all later gates pass.

**Gate:** Local/static tests pass without accessing any spreadsheet.

### Phase 3 — TEST backup and baseline capture

1. Create a full copy of the TEST spreadsheet using the existing backup workflow.
2. Record sheet names, ordered headers, row counts, primary ID sets, duplicate/blank ID counts, and key numeric totals.
3. Capture relationship counts for every hierarchy level and every cross-module reference.
4. Export TEST-only audit/history data needed for reconciliation.
5. Perform a restore rehearsal to a disposable spreadsheet copy and verify it opens correctly.
6. Do not run the current fresh-reset or import functions until their TEST-only guards are independently proven.

**Gate:** Backup and restore rehearsal verified; all baseline metrics stored with the migration run.

### Phase 4 — Create staging tables and copy (TEST only)

1. Create `Modules__STAGING`, `Activities__STAGING`, `Tasks__STAGING`, and `Sub_Tasks__STAGING` with approved canonical headers.
2. Copy source rows using explicit per-table mapping functions, not spreadsheet find/replace.
3. Preserve IDs and timestamps exactly; do not silently fill missing required fields.
4. Store source table, source row identity, migration version, and migration result for each copied record in a separate migration log.
5. Leave all source tables intact and read-only during validation.
6. Do not dual-write source and target tables unless a separate design proves idempotency and reconciliation; Google Sheets does not provide a multi-sheet atomic transaction.

**Gate:** Staging copy completed in TEST with no source table altered.

### Phase 5 — Reconcile data and relationships

Require all checks below before cutover:

- Source/target row counts match, with each excluded/invalid row accounted for.
- Primary ID values are identical as sets; no blank or duplicate IDs.
- Every Project FK resolves.
- Every Module FK resolves to exactly one Module in the same Project.
- Every Activity resolves to exactly one Module and same Project.
- Every Task resolves to exactly one Activity, Module, and Project with consistent ancestry.
- Every Sub-Task resolves to exactly one immediate Task parent and consistent Activity/Module/Project ancestry.
- All schedule dependencies resolve to valid typed nodes in the same Project; no cycles or invalid links.
- All Quality Acceptance/EVM references resolve to the same historical entities and retain approval/evidence constraints.
- All Unified Action source records, Document Register supersedes links, procurement/finance Module links, and EVM Financial source links resolve.
- All status values map to an approved workflow enum or are listed for manual review; no silent normalization.
- All numeric totals, progress summaries, workload totals, budget/committed/actual amounts, and EVM reconciliation metrics match within approved precision.
- All audit/history, change-set fingerprints, document revision chains, and snapshot records remain intact.

**Gate:** Zero unexplained differences; signed reconciliation report.

### Phase 6 — Switch TEST application to canonical adapters

1. Add canonical repository/data-access functions and API adapters.
2. Prefer canonical fields for new requests and responses.
3. Read legacy aliases through explicit table-aware adapters.
4. Preserve old API function names as compatibility wrappers until all callers are migrated.
5. Update both `index.html` and `Presentation.html`; do not assume one is unused.
6. Update `Security.gs` allowlists, nested object schemas, response contracts, idempotency policy, and error handling.
7. Update reports, exports, import templates, Gantt/baseline logic, Quality/EVM references, archive/restore/delete, and public deck presentation.
8. Keep source tables intact for rollback; do not remove legacy fields or tables yet.

**Gate:** Full regression suite and role/project-boundary tests pass in TEST.

### Phase 7 — TEST cutover and rollback rehearsal

1. Freeze TEST writes for the cutover window.
2. Take a fresh pre-cutover TEST backup.
3. Redirect canonical table configuration to validated target tabs.
4. Preserve the old Sub-Task table under a legacy name only after all application paths have switched.
5. Run smoke tests, full CRUD workflows, hierarchy/progress, Gantt/dependencies, baselines, Quality Acceptance, EVM, change control, document control, reports, exports, import validation, archive/restore, and public client deck.
6. Reconcile again after test writes.
7. Rehearse rollback to the prior table configuration and old data copy.
8. Record results, duration, issues, and operator steps.

**Gate:** User reviews and explicitly approves TEST cutover results before any production plan is proposed.

### Phase 8 — Production proposal (not authorized by this document)

A separate production change proposal must include:
- Exact production Script ID and spreadsheet ID.
- Approved schema version and source commit.
- Full backup and verified restore plan.
- Cutover window and write freeze.
- Row/ID/FK reconciliation report from TEST.
- Regression and security test evidence.
- Rollback decision thresholds and operator instructions.
- User's explicit written approval immediately before the production action.

No production deployment, tab/column rename, import, reset, or data migration may occur without that separate approval.

### Phase 9 — Legacy retirement (future, separately approved)

Only after a stable release and full reference proof:
- Remove legacy API wrappers and field aliases in a versioned breaking-change release.
- Retire old tabs only after backup retention and audit/legal requirements are confirmed.
- Remove diagnostic files only after editor/menu/trigger/template references are checked.
- Update user guides, exports, templates, and integrations.
- Keep a migration map and historical schema version permanently available.

## 7. Required test matrix

| Test area | Required cases |
|---|---|
| IDs | blank, duplicate, unchanged IDs, IDs with hyphens/leading zeros/special characters |
| Hierarchy | every valid parent level; prohibited direct parent; cross-project parent; archived parent; missing parent |
| Relationships | Module FK, Activity FK, Task FK, Sub-Task FK, typed polymorphic references |
| Progress | weighted/unweighted; missing weights; accepted quantities; zero/partial/complete; rollback |
| Schedule | dependency types, lag/lead, cycles, calendar, baseline snapshot, Gantt |
| Quality/EVM | acceptance links, approved evidence, EV and AC sources, period reconciliation |
| Governance | change request, approvals, document revision, transmittal, audit history |
| API | canonical endpoint, legacy alias, invalid field, duplicate key, idempotent retry, response schema |
| UI | both templates, forms, filters, navigation, exports, responsive layouts |
| Security | each role, assigned/unassigned Project, global viewer, cross-project references, public deck token |
| Recovery | failed copy, partial write, audit failure, failed readback, restore rehearsal, rollback |

## 8. Explicit no-go conditions

Stop immediately if:
- TEST identity cannot be independently verified.
- Production and TEST share a spreadsheet or deployment binding.
- A required backup or restore rehearsal fails.
- Any ID is regenerated or duplicated.
- Any cross-project or wrong-entity reference appears.
- Counts or financial/EVM totals do not reconcile.
- Any unrecognized enum is silently discarded or rewritten.
- Any security, permission, approval, archive, or audit control regresses.
- Any action may incur a paid charge or activate billable AI.
- A requested step would modify production without explicit approval.

## 9. Current readiness

| Prerequisite | Current status |
|---|---|
| Canonical hierarchy names identified | <span>Drafted</span> |
| Current-to-target ID mapping identified | <span>Drafted; table-specific completion pending</span> |
| All manifest table headers inventoried | <span>Yes, from static manifest</span> |
| Full semantic type dictionary | <span>Not complete</span> |
| All cross-module references mapped | <span>Partial; further verification required</span> |
| Separate TEST Apps Script project verified | <span>No</span> |
| Separate TEST spreadsheet verified | <span>No</span> |
| TEST backup and restore rehearsal | <span>Not performed</span> |
| Runtime migration tests | <span>Not performed</span> |
| Production approval | <span>Not requested or granted</span> |

**Current decision:** Continue read-only audit and dictionary completion. Do not begin schema migration or application code changes yet.
