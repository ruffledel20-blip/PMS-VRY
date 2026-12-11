# 50 — P0 Project and Execution Save-Path Validation Parity Review

**Branch:** `audit/repository-review`  
**Review type:** Read-only source inspection of server save paths and API gateway declarations  
**Files inspected:** `Code.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`, `index.html`  
**Application/database changes:** None  
**Runtime verification:** Not performed  
**Status:** Findings are source-level; no live spreadsheet records were inspected.

## 1. Scope and method

This review traced the server-side functions for Project, Module, Activity, Task, and Sub-Task create/update operations and their shared normalizers. It also checked the API gateway argument declarations. The goal is to distinguish actual enforced rules from assumptions implied by UI controls or the draft dictionary.

This is not a runtime test, full UI form audit, or live data-quality assessment.

## 2. Confirmed safeguards to preserve

### Project
- `apiCreateProject()` requires a nonblank Project_Name and checks a caller-supplied Project_ID for an existing record before insert.
- Project creation creates a creator Project_Assignments row and writes an audit entry; the code attempts compensating rollback of the Project, assignment, and newly written audit record if the transaction fails.
- `apiUpdateProject()` uses an explicit allowlist of editable fields, checks Projects edit permission, and writes through the audited save helper.
- Project_Status is normalized against exactly: `Planning`, `Active`, `On Hold`, `Delayed`, `Completed`. Archive/restore uses dedicated lifecycle actions.
- Project progress fields are validated as numeric percentages between 0 and 100 when supplied.

### Module
- `apiSaveMainWbs()` requires project-scoped WBS permission, resolves the Project, rejects archived Projects and archived Modules on ordinary edit, and requires Project_ID and Module_Name.
- Active Module codes are checked for uniqueness within the Project (case-insensitive).
- Module save uses the audited save helper and a ScriptLock.
- WBS_Weight is checked as a nonnegative number; Planned_Progress and Actual_Progress are checked as percentages from 0 to 100.
- Module status is stored from caller input with a default of `Not Started`; no equivalent explicit allowed-value validator was found in this save path.

### Activity
- `apiSaveActivity()` checks project permission, active Project, required Activity_Name, and required Module parent.
- The Module must resolve and belong to the same Project; archived Modules cannot receive Activities.
- Reparenting invokes execution reparent safety checks.
- Predecessor Activities are checked for same-Project ownership and archive state; self-dependency/cycle checks and dependency permission checks are present.
- Activity weight and quantities use nonnegative-number validation; progress uses 0–100 percentage validation.
- Activity save is coordinated with dependency synchronization, progress recalculation, audit logging, and compensating rollback.
- Activity Status is stored as trimmed caller text with a default of `Not Started`; no explicit allowed-value validator was found in this save path.

### Task
- `apiSaveSubActivity()` is the current Task save endpoint. It requires an active Project and resolves the selected Activity through `resolveExecutionParent_('ACTIVITY', ...)`.
- The resolved ancestry supplies Project and Module references. Reparenting invokes safety checks.
- `normalizeExecutionChildPayload_()` requires a nonblank name, checks nonnegative numeric fields, and constrains progress to 0–100.
- Save uses lock, audit helper, progress recalculation, and rollback.
- Task Status is accepted from caller text with a default; no entity-specific status allowlist was found in this path.

### Sub-Task
- `apiSaveTask()` is the current Sub-Task save endpoint.
- It rejects any immediate parent type other than legacy `SUB_ACTIVITY` (the current Task entity), resolves the parent, and derives consistent Project/Module/Activity/Task ancestry.
- Parent changes invoke reparent safety checks.
- It uses the same shared child normalizer, lock, audit, progress recalculation, and rollback structure.
- Sub-Task Status is accepted from caller text with a default; no entity-specific status allowlist was found in this path.

## 3. Confirmed validation gaps and inconsistencies

### PMS-DATA-014 — Shared execution child normalizer accepts JavaScript numeric coercion

**Evidence:** `normalizeExecutionChildPayload_()` converts numeric inputs using `Number(result[field])`. For optional numeric fields it skips only `undefined` and the exact empty string.

Consequences:
- Boolean `true` becomes numeric 1 and `false` becomes 0.
- Whitespace-only strings convert to 0.
- `Sequence` is treated as a nonnegative number, not a strict integer.
- Weight, quantities, duration, and sequence share a generic nonnegative-number rule despite having different semantic types and potentially different precision/ranges.

Affected fields in current Task/Sub-Task saves:
- Task: `Sequence`, `Target_Quantity`, `Actual_Quantity`, `Activity_Weight`, `Baseline_Duration`, `Actual_Duration`.
- Sub-Task: `Sequence`, `Target_Quantity`, `Actual_Quantity`, `Task_Weight`, `Baseline_Duration`, `Actual_Duration`.

**Recommendation:** Replace generic coercion with field-specific parsers that reject booleans, whitespace-only values, fractions for integer fields, NaN/Infinity, and out-of-range values. Do not choose precision, weight range, or quantity units until business decisions are recorded.

### PMS-DATA-015 — Hierarchy status values are not consistently server-enumerated

**Evidence:** The reviewed save paths for Module, Activity, Task, and Sub-Task trim supplied Status text and apply a default, but do not call an entity-specific allowlist validator. Project_Status is separately and explicitly enumerated.

**Risk:** Direct API calls or modified browser requests may persist values not offered by the UI. Downstream reports, filters, progress logic, and lifecycle actions may interpret unknown values inconsistently.

**Recommendation:** Define separate versioned status vocabularies for Project, Module, Activity, Task, and Sub-Task. Keep stored keys distinct from display labels and preserve legacy aliases through explicit mapping. Do not merge all statuses into one global enum. Obtain business approval before rejecting historical values.

### PMS-DATA-016 — Project and hierarchy date-only fields lack a consistent strict save-path parser

**Evidence:** Project create/update and Module/Activity/Task/Sub-Task save paths normalize date fields as trimmed strings. The reviewed save paths do not consistently invoke a shared strict real-date-only validator for all persisted date fields. Some duration calculations may parse dates internally, but that does not establish that every stored date field is valid.

**Risk:** Impossible dates, locale-formatted dates, timestamps in date-only columns, or inconsistent formats may be stored and later interpreted differently by sorting, calendar, schedule, and report logic.

**Recommendation:** Introduce one strict `YYYY-MM-DD` parser for date-only fields and keep timestamps separate. Preserve blank/unknown semantics. Confirm date ordering rules and calendar/timezone behavior before adding cross-field constraints. Test leap days, invalid month/day, malformed strings, timestamps, blank values, and valid boundaries.

### PMS-DATA-017 — Module Sequence uses permissive numeric fallback

**Evidence:** `apiSaveMainWbs()` writes `Sequence: Number(payload.Sequence) || 0`. This permits booleans/numeric strings to coerce, accepts fractional values, and collapses invalid/falsy inputs to zero rather than rejecting them.

**Recommendation:** Define Sequence as a strict nonnegative integer with an explicit blank/default policy and uniqueness scope. Validate server-side. Preserve existing sequence values during migration and report legacy anomalies before enforcing new writes.

### PMS-DATA-018 — Project configuration and descriptive fields have incomplete semantic validation

**Evidence:**
- `apiCreateProject()` clamps `WBS_Hierarchy_Depth` using `Number(...)` and defaults invalid/falsy input to 2; the range is 1–3 but strict integer input is not enforced in this path.
- `Currency` is stored as trimmed text with default `USD`; no ISO 4217 membership check is performed in this Project save path.
- `Progress_Method`, `Project_Health`, and `Priority` are stored as trimmed text with defaults; the reviewed create/update paths do not apply explicit field-specific enum validators to all three.
- Project date fields are stored as strings; see PMS-DATA-016.
- Monetary fields use nonnegative-number validation but no field-specific decimal scale/rounding or currency consistency rule is established in this save path.

**Recommendation:** Use strict integer validation for hierarchy depth, a local versioned currency allowlist, and separately approved vocabularies for Progress_Method, Project_Health, and Priority. Define monetary scale/rounding and currency semantics before changing validation. Do not add a network or paid dependency.

## 4. Existing and proposed API boundary

The gateway declares the four hierarchy save endpoints as one object argument each and Project create/update as object or (Project_ID, object, reason) arguments. The endpoint-level argument schema does not by itself establish nested object field semantics. Server-side field validation remains the effective business boundary and must be comprehensive.

Keep the existing API names and legacy response properties during the compatibility phase. Canonical endpoint names can be introduced later as adapters after caller inventory and regression tests.

## 5. Contract parity matrix

| Entity | Identity/parent checks | Numeric checks | Progress | Status enum | Strict date-only |
|---|---|---|---|---|---|
| Project | Project_ID duplicate check on create; assignment created; update permission | Nonnegative monetary values; WBS depth coercion | 0–100 | Project_Status yes; Health/Priority/Progress_Method not fully enumerated here | Not consistently enforced |
| Module | Project existence/ownership; archive checks; code uniqueness | Nonnegative weight; Sequence permissive | 0–100 | Not found in save path | Not consistently enforced |
| Activity | Required Module; same Project; predecessor/cycle; reparent safety | Nonnegative weight/quantity; dependency lag normalizer | 0–100 | Not found in save path | Not consistently enforced |
| Task | Required Activity; same Project ancestry; reparent safety | Shared coercive normalizer | 0–100 | Not found in save path | Not consistently enforced |
| Sub-Task | Required immediate Task; ancestry; reparent safety | Shared coercive normalizer | 0–100 | Not found in save path | Not consistently enforced |

## 6. Required decisions before implementation

Do not guess:
- Whether weights are 0–1, 0–100, arbitrary positive factors, or normalized by the progress method.
- Whether sibling weights must sum to a fixed total and at which hierarchy level.
- Quantity precision, unit inheritance, and whether negative adjustments are allowed.
- Duration units and fractional-day policy.
- Sequence uniqueness scope and whether gaps are allowed.
- Exact status values/transitions for Module, Activity, Task, and Sub-Task.
- Exact Progress_Method, Project_Health, Priority, and Currency catalogues.
- Date ordering rules, date-only storage convention, and timezone policy.
- Monetary scale, rounding, and blank-versus-zero policy.

## 7. Free static and TEST acceptance tests

### Offline static tests
- Check each save function calls the expected permission and project/parent resolver.
- Check all fields in each record builder have declared semantic types.
- Check no generic `Number(value)` parser is used for fields designated integer/decimal/percentage without field-specific validation.
- Check hierarchy status fields route through the correct entity-specific enum registry.
- Check date-only fields route through the strict date parser.
- Check canonical/legacy API adapters preserve existing request and response properties.
- Ensure diagnostics/tests never invoke live spreadsheet, reset, import, migration, or deployment functions.

### Isolated TEST runtime tests (not yet run)
- Invalid numeric values: booleans, whitespace, fractions for integer fields, negative values, NaN/Infinity, large values, decimals at scale boundaries.
- Dates: leap day, impossible date, malformed text, timestamp in date-only field, blank, valid boundary.
- Status: every allowed key, legacy alias, unknown key, case/spacing variation, transition violations.
- Hierarchy: wrong parent type, missing parent, archived parent, cross-Project ancestry, duplicate IDs, reparent with dependent records.
- Regression: create/update each entity, preserve hidden fields, archive/restore, progress recalculation, dependency synchronization, audit entry, rollback on injected failure.

## 8. Safety conclusion

No application code, live database, Script Properties, deployment, or trigger was changed or accessed. These findings describe static source behavior and require owner decisions, automated tests, and isolated TEST verification before any remediation. Preserve existing permissions, locks, audit logging, dependency safety, progress calculations, and compensation logic throughout future changes.
