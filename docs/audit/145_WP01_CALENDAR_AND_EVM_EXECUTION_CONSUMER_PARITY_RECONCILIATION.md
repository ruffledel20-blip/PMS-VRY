# 145 — WP-01 Calendar and EVM Execution Consumer Parity Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Review type:** Read-only source and prior-contract reconciliation  
**Status:** Static source review; no schema approval, implementation, migration or runtime execution  
**Related documents:** 39, 63, 74, 81, 126, 131, 132, 134, 139, 142  
**Safety:** No live spreadsheet rows, Apps Script project, Script Properties, trigger, deployment, TEST or Production resource was accessed or changed.

## 1. Purpose and scope

This pass reconciles the actual Project Calendar service and EVM execution-reference consumers against the existing field contracts. It deliberately does not repeat the calendar and EVM field dictionaries already recorded in Documents 81 and 132, or the execution-node reference contract in Document 63.

Sources inspected on `audit/repository-review`:
- `Database.gs` — project calendar assignment history, calendar lookup, date mapping, immutable version creation and assignment append.
- `Code.gs` — Gantt/calendar response, Project Calendar RPC wrappers and schedule baseline snapshot capture.
- `EVM.gs` — EVM authorization/actor helpers, execution-node ancestry validation, acceptance linkage, cost-baseline/evidence/actual-cost/period-control writers and EVM snapshot calculation.
- `DatabaseSchemaManifest.gs` — current physical calendar and EVM table/header declarations.

Source blob SHAs:
- `Database.gs`: `c28b30830499fd75019b2d094eefc797baa9411d`
- `Code.gs`: `0531ce3706fa77fa894a5bec81caea1532874b84`
- `EVM.gs`: `ec161fd25af732afbcd511bc71765d3e142ca431`
- `DatabaseSchemaManifest.gs`: `39c38170a057ff4df22b498095b140a82f4f58dd`

## 2. Project Calendar source contract confirmation

### 2.1 Calendar definition and version lifecycle

The current service:
- Normalizes calendar definitions and validates the calendar identity/version, timezone, working weekdays, hours per day, holidays and exceptions.
- Persists immutable calendar versions in `Project_Calendars`, with canonical serialized definition and SHA-256 hash.
- Requires a change reason for a new version.
- For versions after version 1, requires exactly one preceding version and verifies its stored hash and identity.
- Treats an exact retry of an existing version as idempotent; a different definition under an existing version key is rejected.
- Uses ScriptLock and the existing audited persistence helper.

Calendar creation is a global Administrator operation through `apiCreateProjectCalendarVersion`. This is consistent with centralized calendar-catalogue governance; it is not a Project Assignment permission.

### 2.2 Project assignment lifecycle

`assignProjectCalendarToProject_`:
- Requires `WBS_Schedule.edit` and an active Project Assignment.
- Rechecks authorization inside ScriptLock.
- Rejects missing/archived Projects.
- Validates the exact immutable calendar version and its hash.
- Validates the Project's complete assignment history.
- Uses expected Assignment_Version compare-and-set to prevent stale concurrent updates.
- Appends a new assignment record with the next sequence, actor/time, and `Supersedes_Assignment_ID`.
- Uses audited persistence.

The current assignment model is append-only history. The helper does not rewrite the prior assignment row when a new version is assigned. The effective state is resolved from the latest assignment-history row; only exact `Status = Active` is treated as assigned.

### 2.3 Assignment-history validation and effective dates

The current implementation validates:
- Unique assignment IDs.
- Exactly sequential Assignment_Version values beginning at 1.
- One continuous supersession chain: the first row has no superseded ID and each later row supersedes the immediately preceding assignment.
- Project scoping of the assignment chain.

The assignment writer populates `Effective_From` using `Session.getScriptTimeZone()` and leaves `Effective_To` blank. The calendar definition separately carries an IANA timezone. The runtime lookup selects the latest assignment-history row and does not reconstruct historical effective-date intervals.

Disposition:
- Preserve the append-only assignment history and compare-and-set behavior.
- Before implementation/migration, finalize the open Document 81 policy for effective-date timezone basis and interval inclusivity.
- Do not infer historical calendar assignments from today's latest assignment or rewrite past schedule snapshots using a later calendar version.

## 3. Calendar application to schedule dates

The Gantt-and-baselines response:
- Builds the execution-hierarchy CPM result first.
- Resolves the Project's explicit calendar separately.
- Maps CPM working-day offsets to calendar dates only when the schedule is viewable, CPM is available and an explicit valid calendar is assigned.
- Uses the earliest syntactically valid `Baseline_Start_Date` among active Activity/Task/Sub-Task rows as the mapping anchor.
- Returns calendar ID, version, timezone and anchor date with the mapped CPM result.
- Exposes `meta.calendarAssigned` and `meta.calendarApplied` separately.

The older Project WBS/schedule endpoint still reports `meta.calendarApplied: false`; it must not be represented by the UI as though its CPM values have calendar dates applied. This is the already-recorded endpoint-contract mismatch from Document 126, not a new finding.

The calendar mapper uses integer working-day offsets, applies exception overrides before holiday/weekend checks, and maps finish offsets using the last included working day. Preserve the explicit distinction between working-day CPM duration and calendar date output.

The Project schedule baseline snapshot records schema version 3 and explicit calendar provenance:
- assigned/unassigned state;
- Calendar_ID and calendar version;
- assignment version;
- definition hash; and
- applied flag.

It rejects an assigned-but-unresolvable calendar instead of silently capturing a different schedule basis. The approved-baseline validator in `Governance.gs` verifies the shape and required provenance. Preserve this immutable provenance and the baseline's own revision/snapshot controls.

## 4. EVM execution-node linkage confirmation

The EVM evidence path uses the current physical hierarchy mapping:
- `Activity_ID` → Activity;
- `Sub_Activity_ID` → canonical Task;
- `Task_ID` → canonical Sub Task;
- `WBS_ID` → canonical Module.

The EVM validator resolves each supplied identity uniquely within the selected Project, rejects archived execution nodes, and checks the full Task → Activity → Module and Sub-Task → Task → Activity → Module ancestry. When a WBS_ID is supplied with an execution-node reference, it must match the node's resolved Module ancestry.

Where `Source_Acceptance_ID` is supplied, the source Quality Acceptance must:
- exist exactly once in the same Project;
- have Accepted status;
- itself pass execution-node ancestry validation; and
- agree with each execution/WBS reference supplied by the EVM evidence record.

The source validator is called both when evidence is created and when it is reviewed. This is important: source references are revalidated at decision time rather than treating create-time checks as permanent.

Existing Quality Acceptance and EVM node-type mappings in Documents 63 and 142 remain authoritative for this audit. No global replacement of `Sub_Activity_ID` or `Task_ID` is permitted during migration.

## 5. EVM ledger and snapshot lifecycle confirmation

The reviewed EVM service retains separate workflows for:
- immutable, sequential EVM cost-baseline revisions;
- submitted and independently reviewed Earned Value evidence;
- submitted and independently reviewed Actual Cost records;
- submitted and independently approved period-completeness controls; and
- calculated cumulative period snapshots.

Important controls confirmed in source:
- EVM baseline definitions are fingerprinted and checked before use.
- Baseline revisions are required to be sequential; revised baselines require an approved same-Project Change Request.
- Baseline currency and time-phased periods are validated; period dates and values are checked against the approved baseline.
- Evidence and Actual Cost rows are bound to the exact Cost_Baseline_ID and Baseline_Revision.
- Evidence and cost source dates must fall within their baseline control periods.
- Period controls reconcile declared counts and amounts against the source ledgers and require independent approval.
- EVM calculation requires every cumulative period to have a matching approved completeness control.
- Calculation rejects mismatched currency, period, measurement method, source totals and duplicate ledger identities.
- Calculated snapshots preserve source record IDs, baseline revision, period, metric basis, currency and calculation timestamp.
- Latest-snapshot consumers recheck the stored snapshot against its baseline and recompute key ratios/forecast values for integrity.

These safeguards must survive canonical table and field migration. EVM snapshots are historical calculation records; they must not be recomputed merely because hierarchy IDs or table names are migrated.

## 6. Cross-module migration and authorization implications

1. Migrate EVM execution references by table-aware mapping, never by global field-name substitution:
   - current `Sub_Activity_ID` values identify canonical Tasks;
   - current `Task_ID` values identify canonical Sub Tasks.
2. Add explicit canonical execution-node type and ID semantics to the target contract, while preserving legacy source fields and historical JSON snapshots through a versioned adapter.
3. Preserve the exact approved EVM cost-baseline revision and control-period keys for every source ledger row and snapshot.
4. Preserve the distinction between the schedule baseline/calendar revision family and the EVM cost-baseline revision family. They are related through approved change governance but are not interchangeable revisions.
5. Preserve source acceptance IDs, typed document evidence, same-Project ancestry, independent review and ledger reconciliation.
6. Replace EVM's current `Financials` permission vocabulary and email-only actor identity through the already-approved Project Assignment + per-Project permission resolver. This is part of the existing authorization remediation, not a new finding in this pass.
7. Calendar creation remains a trusted Administrator catalogue action; Project calendar assignment remains a Project-scoped schedule edit. These two capabilities must not be conflated.
8. Preserve the existing calendar endpoint distinction and reconcile the older WBS endpoint's `calendarApplied: false` metadata with the canonical schedule API before the UI consumes calendar-aware dates.

## 7. Findings disposition

No new finding is raised in this pass. The following existing findings/contracts remain open or applicable:
- WBS-R-010 / PMS-SEC-008 — legacy role/permission authorization remains in EVM and schedule consumers.
- WBS-R-027 — environment-specific database target identity must fail closed.
- PMS-SCH-001 — CPM summary/parent versus executable-leaf semantics remain unresolved.
- PMS-REL-005 — Quality Acceptance WBS ancestry mismatch remains a source-level defect.
- PMS-DATA-008 — numeric coercion/strict numeric semantics apply to calendar and financial values.
- Existing calendar endpoint parity concern recorded in Document 126.
- Existing stable User_ID/actor attribution requirements in Documents 131 and 132.

No duplicate calendar or EVM finding is created.

## 8. WP-01 readiness and next steps

WP-01 remains OPEN. This pass strengthens the source-consumer reconciliation but does not complete:
- all field-level writer/reader/API/UI/export and nested JSON mappings;
- canonical JSON schema and deterministic manifest generator;
- complete repository source-tree symbol/call-site census;
- independent verification of TEST Apps Script project/spreadsheet binding and deployment/trigger isolation;
- offline migration and regression test execution;
- authorized TEST migration/rollback rehearsal; or
- formal WP-01 exit review.

Recommended next pass: reconcile the remaining operational and cross-module dependent-table consumers against the field dictionary, then perform the full source-tree symbol/call-site census. Do not begin implementation or move to the next major work package until WP-01 closure criteria in Document 139 are satisfied.

**Safety confirmation:** Static repository inspection only. No application source, runtime manifest, spreadsheet data, Script Properties, Apps Script project, trigger, deployment, TEST or Production resource was modified or executed.
