# Schedule Dependencies, Project Calendars, and Baseline Contract Review

**Review branch:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Application changes:** None  
**Runtime verification:** Not performed.

## 1. Schedule dependency behavior

The execution dependency save endpoint:

- Requires a Project_ID and successor ID.
- Checks project-scoped create/edit permission before looking up node IDs.
- Resolves predecessor and successor as execution schedule nodes within the selected Project.
- Prevents self-dependencies and dependency cycles.
- Uses the normalized dependency table as the authoritative source when a successor has normalized dependency records, avoiding resurrection of inactive legacy predecessor fields.
- Preserves separately managed dependency links while changing the single primary predecessor managed by the execution hierarchy form.
- Rejects multiple active records for the same predecessor/successor pair and refuses to overwrite a relationship managed by another workflow.
- Uses a ScriptLock, audit records, and compensation/rollback on failed writes.
- Stores dependency type and lag/lead values using a dedicated normalizer; the CPM calculation supports FS, SS, FF, and SF and requires whole working-day lag/lead.

These controls should remain intact when entity keys and field names are modernized.

## 2. Project Calendar contract

The calendar service has a more explicit semantic contract than many operational modules:

- Calendar definitions require a calendar ID, positive integer version, IANA timezone, non-empty unique weekday numbers 0–6, and hours per day greater than zero and no more than 24.
- Holidays and exceptions require real unique YYYY-MM-DD dates.
- Exceptions require an actual boolean `isWorkingDay`.
- Calendar definitions are normalized, sorted, serialized, and protected by a SHA-256 definition hash.
- Calendar versions are immutable. A new version requires the previous version to exist exactly once and pass its stored hash and identity checks.
- Calendar assignments are append-only, versioned per Project, and use compare-and-set through an expected assignment version.
- Assignment history checks sequence continuity and supersession links.
- Project calendar assignment requires WBS Schedule edit permission and an active Project.
- A missing calendar assignment is explicitly represented as unassigned; the system does not silently assume a default workweek.
- Baseline snapshots preserve the exact calendar ID, calendar version, assignment version, and definition hash used at capture time.

This is a strong model for versioned, auditable configuration. Preserve immutable definitions and assignment history.

## 3. Baseline snapshot contract

The schedule baseline captures a project-scoped snapshot of Module, Activity, Task, Sub-Task, active dependency records, and the calendar basis. It reads source tables directly while the caller holds the ScriptLock to reduce cache staleness and cross-table drift. It retains legacy source rows for traceability and does not intentionally include other projects' records.

Baseline creation requires WBS Schedule approval permission, an active Project, and no unapplied approved Change Request. It computes the next revision for that Project, verifies the created record by its generated ID, records an audit event, and attempts a guarded rollback if the operation fails.

The response omits the large Snapshot_JSON while indicating that a snapshot was captured. Do not replace this snapshot with a renamed projection until historical baseline readers, comparison reports, change sets, and exports are mapped.

## 4. Contract consistency observations

### 4.1 Numeric coercion in calendar definition parsing

Calendar normalization uses `Number(value)` for version, weekday values, and hours per day. In JavaScript, booleans and numeric strings can coerce to numbers. The exception `isWorkingDay` is correctly required to be a boolean, but the other fields are not all strict primitive-type checks.

**Recommendation:** Apply the shared semantic parser policy to calendar fields: positive integer version, weekday integer values, and finite positive hours-per-day decimal. Decide whether numeric strings are accepted at the API boundary; reject booleans and whitespace-only values. Preserve existing stored definitions through a compatibility reader.

### 4.2 Schedule date mapping depends on explicit calendar assignment

The CPM core uses whole working-day offsets. Calendar mapping converts those offsets to dates only when an explicit valid project calendar is available. Unassigned calendars remain unassigned rather than implying a standard Monday–Friday workweek.

**Recommendation:** Keep the calendar basis visible in every baseline and schedule report. Reports should distinguish calculated working-day offsets from mapped calendar dates, and must not imply that holidays/weekends were applied when no calendar is assigned.

### 4.3 Current node identity fields remain legacy storage keys

Execution CPM currently identifies nodes through native legacy fields: Activity_ID, Sub_Activity_ID, and Task_ID. In current storage, the latter two mean Task and Sub-Task respectively. A future canonical node reference should use an explicit entity type plus the correct entity ID, with a versioned legacy adapter.

**Recommendation:** Define a typed execution-node reference (entity key + opaque ID + Project_ID) and map historical dependency endpoints without rewriting stored IDs until a TEST migration has passed reconciliation.

## 5. TEST verification plan

- Test all dependency types FS, SS, FF, SF; positive/negative/zero lag; invalid type; fractional lag; missing node; cross-project node; self-link; duplicate active pair; cycle; and inactive legacy link behavior.
- Test a dependency save failure after archive/update/create and verify records and audit entries are restored.
- Test calendar definitions with valid/invalid timezone, duplicate weekdays, out-of-range weekdays, zero/over-24 hours, invalid/duplicate holidays, invalid/duplicate exceptions, and boolean/numeric-string edge cases.
- Test immutable version behavior, missing previous version, duplicate version, bad definition hash, and mismatched identity.
- Test assignment version compare-and-set with stale expected version, sequence gaps, invalid supersession, archived Project, and unassigned calendar.
- Test baseline snapshot contains only the target Project, preserves active dependencies and exact calendar basis, and remains unchanged after a later calendar version is created.
- Verify old baseline comparison and export behavior after any canonical adapter is introduced.

## Conclusion

The schedule subsystem contains valuable dependency integrity, immutable calendar versioning, compare-and-set assignment history, project-scoped snapshots, locking, auditing, and rollback controls. These are important architecture strengths to preserve. Calendar numeric coercion and legacy execution-node identity remain data-contract alignment tasks. No source code, spreadsheet data, or deployment was changed during this review.


## Follow-up deep review

Document [39 — Schedule Calendar and EVM Reconciliation Deep Review](39_SCHEDULE_CALENDAR_AND_EVM_RECONCILIATION_REVIEW.md) expands the calendar lifecycle, assignment-history, schedule-baseline, and EVM reconciliation trace. It records the immutable/hash-checked calendar and source-ledger controls, clarifies the calendar effective-date timezone decision, and maps existing strict numeric/currency findings to field-level TEST acceptance cases. No new duplicate finding was created.
