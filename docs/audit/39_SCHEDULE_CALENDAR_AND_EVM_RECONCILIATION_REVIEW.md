# 39 — Schedule Calendar and EVM Reconciliation Deep Review

## Scope and method

Read-only static source trace on `audit/repository-review`. This review follows the Schedule calendar lifecycle, execution dependency save path, project baseline snapshot, and EVM baseline/evidence/actual-cost/period-control approval and calculation paths.

Files inspected:
- `Database.gs` — calendar definition normalization, immutable version creation, assignment history, calendar date mapping.
- `Code.gs` — execution dependency mutation, project baseline snapshot and creation, Gantt/calendar response.
- `EVM.gs` — EVM baseline, earned-value evidence, actual-cost, period-control submission/approval, period calculation, latest snapshot reconstruction.
- Existing findings register and field semantic profile.

No API was executed. No spreadsheet records, Script Properties, triggers, deployment, or application source were changed. Findings below distinguish confirmed static controls from runtime behavior not yet tested.

## 1. Schedule calendar contract

### 1.1 Calendar definition

`normalizeProjectCalendarDefinition_()` normalizes:
- Calendar_ID and positive version;
- IANA timezone, checked by the Apps Script date-format service;
- non-empty, unique weekday numbers from 0 to 6;
- hours per day greater than 0 and no more than 24;
- unique, real `YYYY-MM-DD` holidays;
- unique date exceptions with actual Boolean `isWorkingDay`.

The normalized definition sorts weekdays, holidays, and exceptions to produce stable serialization. Calendar definitions are SHA-256 hashed.

**Existing validation weakness:** version, weekday numbers, and hours use JavaScript `Number()` coercion. Boolean and numeric-string inputs can therefore be converted to numbers. This is already covered by **PMS-DATA-008** and the schedule calendar numeric-coercion note in Document 26; it is not a new finding.

### 1.2 Immutable calendar version lifecycle

`createProjectCalendarVersion_()`:
- requires Administrator authority and ScriptLock;
- validates the normalized definition;
- checks duplicate Calendar_ID/version keys;
- requires the preceding version exactly once for versions after 1;
- checks the previous version's stored hash and identity;
- refuses mutation of an existing immutable version;
- requires a change reason;
- persists and audits the new version.

An exact retry of an already stored identical version returns the existing record rather than creating a duplicate. This is a positive control observed statically.

### 1.3 Project assignment history

`assignProjectCalendarToProject_()`:
- requires project-scoped Schedule edit permission and assignment;
- repeats authorization after acquiring ScriptLock;
- rejects missing or archived projects;
- validates requested calendar version and its hash/identity;
- checks assignment history and expected current version (compare-and-set);
- creates a new sequential assignment record linked to its predecessor;
- records effective date, actor, and audit event.

The read path validates assignment identity and sequence, then resolves the latest active assignment and verifies the immutable calendar definition hash.

**Business/data contract still to define:** effective dates are recorded as date-only values using the executing script timezone, while the calendar definition separately stores an IANA timezone. The project owner should confirm whether assignment effective dates are intended to follow the script timezone or the assigned calendar/project timezone. Do not change this interpretation without reviewing existing history and date calculations.

### 1.4 Calendar date mapping

The CPM date mapper uses UTC date-only arithmetic and the calendar's working-day set, holidays, and exceptions. It validates whole non-negative CPM offsets and consistent early/late durations. It does not silently infer a default calendar when no project calendar is assigned.

A baseline snapshot records whether a calendar was assigned and, if so, the exact calendar ID, version, assignment version, and definition hash. This preserves the schedule basis for later review.

## 2. Execution dependency mutation

`apiSaveExecutionDependency()` is locked and project-permission scoped. The inspected path:
- checks create/edit permission before looking up node IDs;
- resolves each node to exactly one execution table and checks project ownership/archive state;
- prevents self-dependencies and graph cycles;
- restricts dependency types to FS, SS, FF, SF;
- requires whole-number lag/lead values;
- distinguishes links managed by this execution hierarchy editor from other dependency workflows;
- retains separately managed links;
- rejects ambiguous duplicate active relationships;
- writes audit events and attempts compensating rollback on mutation failure.

The node resolver currently uses legacy table/type identifiers. Keep those adapters until all UI/API consumers and stored links are migrated to canonical Module/Activity/Task/Sub-Task names. No new dependency integrity defect was confirmed in this static trace.

## 3. Project schedule baseline

`buildProjectBaselineSnapshotUnderLock_()` captures project-scoped:
- Module rows;
- Activity rows;
- Task rows;
- Sub-Task rows;
- active schedule dependencies;
- explicit calendar assignment and immutable definition basis.

Optional legacy execution tables are read only when present. The snapshot records schema version 3 and capture timestamp. Project filtering prevents other projects' execution rows from entering the snapshot.

`apiCreateProjectBaseline()`:
- requires Schedule approval permission;
- checks active project and unapplied approved change requests;
- acquires ScriptLock;
- allocates the next project revision while inserting;
- captures the snapshot inside the insert callback;
- verifies the generated baseline ID by readback;
- audits the creation;
- attempts guarded compensation if creation/audit fails, refusing deletion if the persisted after-image has changed.

The baseline API response omits the large Snapshot_JSON payload. These are positive controls observed statically; backup/restore and rollback behavior still require TEST rehearsal.

## 4. EVM baseline and period reconciliation

### 4.1 Cost baseline

The EVM baseline path requires:
- project-scoped create permission and authenticated actor;
- a positive Budget at Completion (BAC);
- a currency code;
- non-empty, unique control periods;
- real date ranges with end not before start;
- non-negative planned values;
- no overlapping periods;
- time-phased planned values summing to BAC within the configured tolerance;
- an approved Change Request when revising an existing approved baseline.

The baseline is fingerprinted and persisted as Draft. Approval is a separate operation.

### 4.2 Earned Value evidence

Evidence submission requires an approved cost baseline, measurement method, date within the selected approved period, approved governance documents, valid project-owned execution or WBS references (or accepted Quality Acceptance), matching currency, and an open period. A previously accepted Quality Acceptance cannot be linked twice to non-rejected evidence for the same baseline revision.

The table retains legacy hierarchy field names, but the validation maps them to current entity meanings. Preserve table-aware adapters during migration.

### 4.3 Actual Cost

Actual Cost submission requires an approved baseline, approved evidence documents, a valid date inside its selected period, required category and period, matching currency, and an open period. Optional Financial Monitoring source links are checked for project ownership and category match, with duplicate active source links blocked for the baseline revision.

### 4.4 Period-control reconciliation

Period-control submission requires:
- period dates exactly matching the approved baseline;
- period-end status date;
- matching currency;
- measurement method and reconciliation note;
- non-negative integer declarations for EV evidence and Actual Cost counts;
- declared EV and AC totals;
- supporting evidence when a non-zero EV or AC amount is declared;
- no existing non-rejected control for the same baseline/period/as-of date.

Approval independently re-reads the source ledgers, checks unique record IDs, verifies every source record has been reviewed, validates dates/currency/method, and compares approved record counts and totals with the declaration. Submitter self-approval is blocked.

The calculation path requires one matching independently approved period control for every cumulative period, rechecks ledger counts and totals, computes cumulative PV/EV/AC and performance indices, and prevents duplicate snapshots. The latest snapshot reader revalidates baseline dates, metric basis, cumulative PV, BAC/EV constraints, and stored SPI/CPI/EAC/ETC/VAC calculations.

These are strong reconciliation controls. They do not eliminate the strict-parser weaknesses already recorded in **PMS-EVM-001** and **PMS-EVM-002**.

## 5. Field-contract additions for the canonical dictionary

The canonical dictionary should explicitly profile the following EVM fields:

| Field | Semantic type | Required contract |
|---|---|---|
| `Budget_At_Completion` | Money amount | Non-negative decimal; strictly positive for a usable EVM baseline; explicit currency and precision |
| `Planned_Value`, `Earned_Value_Amount`, `Actual_Cost_Amount` | Money amount | Non-negative decimal; currency must match approved baseline; define rounding/tolerance |
| `Declared_EV_Evidence_Count`, `Declared_Actual_Cost_Count` | Non-negative integer | Strict integer parser; blank is not implicitly zero; booleans rejected |
| `Time_Phased_Periods_JSON` | Versioned JSON array | Unique control-period keys; date-only start/end; non-overlap; planned values sum to BAC |
| `Currency_Code` | Supported currency key | Three-letter syntax plus membership in a versioned supported-code list |
| `Evidence_Date`, `Cost_Date`, `Period_Start`, `Period_End`, `As_Of_Date` | Date-only | Strict real `YYYY-MM-DD`; no timezone conversion |
| `Baseline_Revision`, `Record_Revision` | Positive integer/version | Strict integer; monotonic rules documented |
| `Schedule_Performance_Index`, `Cost_Performance_Index` | Ratio | Explicit dimensionless ratio, precision, and null/zero-denominator semantics |

The strict count parser and money parser are already represented by **PMS-EVM-001**. Currency membership is already represented by **PMS-EVM-002**. Do not create duplicate findings; use this field profile to make the existing remediation and acceptance criteria concrete.

## 6. TEST acceptance checklist

1. Calendar definition tests: Boolean, numeric-string, fractional, blank, invalid weekday, invalid hours, invalid timezone, duplicate dates, invalid date, and valid exception cases.
2. Calendar immutability tests: exact retry, changed same-version definition, missing previous version, duplicate version key, altered stored JSON/hash.
3. Assignment concurrency tests: expected version match, stale expected version, two simultaneous assignments, archived project, invalid calendar version.
4. Date mapping tests: weekends, holidays, working-day exceptions, timezone boundary, zero-duration node, negative/fractional offsets, unassigned calendar.
5. Dependency tests: all four types, positive/negative lag policy, self-link, cycle, duplicate link, separately managed link preservation, rollback.
6. Schedule baseline tests: correct project scoping, all hierarchy levels, active dependencies, calendar version/hash, generated ID readback, failed audit compensation.
7. EVM baseline tests: BAC, period uniqueness, overlap, date validity, planned-value sum, currency allowlist, approved change request.
8. EVM ledger tests: wrong-project IDs, archived hierarchy nodes, ancestry mismatch, duplicate Quality Acceptance link, duplicate Financial source link, category/currency mismatch, closed period.
9. EVM period-control tests: blank/whitespace/boolean/fractional count values, count and total mismatch, unreviewed source rows, self-approval, duplicate controls, stale baseline revision.
10. EVM calculation tests: missing period control, source-ledger drift after approval, duplicate snapshot, date/currency mismatch, zero PV/AC ratio semantics, formula and snapshot provenance.

## 7. Conclusion and implementation boundary

The reviewed Schedule and EVM services contain substantial authorization, immutable-version, audit, lock, rollback, source-ledger, and reconciliation safeguards. The primary remaining work is to formalize field semantics, resolve date/timezone and currency business policies, tighten coercive numeric parsing, and verify all behaviors in an isolated TEST Apps Script and spreadsheet.

No production migration, schema rename, endpoint rename, calendar change, or EVM policy change is authorized by this document.
