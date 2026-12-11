# 108 — Holistic Hierarchy Work-Package Reconciliation and Delegated H-DEC-01 to H-DEC-10 Recommendations

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Authority:** Documents 67, 68, 69, 72 and 95, reconciled with the latest source passes 103-107  
**Status:** Technical contract recommendations recorded; WP-01 remains OPEN; no implementation gate has been met  
**Review type:** Holistic decision, finding, dependency, roadmap and readiness reconciliation  
**Safety:** Documentation only. No application source, database, spreadsheet rows, Script Properties, triggers, deployments, TEST or production settings were changed or executed.

## 1. Executive reconciliation

The Project and Execution Hierarchy work package has advanced through six additional source reconciliation passes (Documents 103-107) and this holistic checkpoint. The review now covers:
- hierarchy writers, readers, progress calculation and schedule dependencies;
- Quality Inspection/NCR, Quality Acceptance and EVM evidence;
- Change Sets, Project Controls registries, Risks, Issues, Permits, Repository and Approvals;
- Progress/Weekly Reports, Project Overview, Project Controls, Portfolio and dashboards;
- CSV exports, backup/import/restore and archive/delete protections;
- API allowlists, request/response validators and both HTML templates;
- scheduled PMO digest and indirect consumers.

The work package is still **OPEN**. This is not a declaration of implementation readiness. The remaining work is to consolidate the canonical field/API/consumer contract, complete the full regression and migration-rehearsal specifications, and close the outstanding P0 design gaps before any source change or TEST write is proposed.

## 2. Authority and historical-decision reconciliation

### 2.1 H-DEC-11 and H-DEC-12 are already approved

Document 67 is the authoritative owner approval:
- **H-DEC-11 — APPROVED:** Team Members report against the lowest applicable execution node (Sub Task, otherwise Task, otherwise Activity); parent progress is derived by controlled roll-up without double counting. Existing Activity-level historical Progress Logs remain supported.
- **H-DEC-12 — APPROVED:** Quality Inspections and NCRs may directly reference exactly one Activity, Task or Sub Task. Server-side ancestry validation and linked Inspection/NCR parity are required. Quality Actions remain linked to NCRs.

Documents 80 and earlier historical snapshots that describe H-DEC-11/H-DEC-12 as open are superseded on decision status by Document 67 and the reconciliation in Document 69. Their source findings and implementation gaps remain valid.

### 2.2 Authorization decision supersession

The authorization history must be read in this order:
1. Document 72 records the earlier owner clarification that Assigned_Role and Project_Role have different meanings.
2. Document 95 is the later owner-approved P0-D-04 target: per-Project Assignment + per-Module action grants are the authorization source; Project_Role is descriptive; Assigned_Role is legacy/deprecated and must not confer target permissions; no permission is inferred from role/title/email/client data.
3. Therefore, the distinction between the two fields remains important, but Document 95 supersedes the earlier use of Assigned_Role as the target authorization source.

**Canonical target:** Project_Assignment_Permissions is the source of ordinary Project module/action permissions. Project_Role remains descriptive. Assigned_Role is preserved only as legacy compatibility metadata until all consumers and historical values are reconciled. Do not copy the Document 72 authorization interpretation into new code or the canonical schema.

### 2.3 Canonical schema authority

Document 69 selects one version-controlled JSON canonical schema/dictionary as authoritative, with a deterministic generated Apps Script runtime projection. The JSON artifact is still absent and the runtime manifest remains non-authoritative for fresh initialization. The field dictionary must be complete before creating the authoritative JSON source; a partial header-only manifest must not be promoted as complete.

## 3. Delegated H-DEC-01 to H-DEC-10 recommendations

Under the standing delegation in Document 68, the following technical defaults are selected as the recommended target contract. They are recorded as **Recommended — delegated PM/technical decision**, not as a new owner-approved business-policy change. They may be used to complete the design and acceptance criteria. Any material change to contractual measurement, financial authority, organizational accountability or production policy remains subject to the approval boundaries in Document 68.

### H-DEC-01 — Sequence semantics

**Recommendation**
- Sequence is a positive integer ordering field, unique among siblings under the same immediate parent and entity type.
- Use server-managed sequence values in increments of 10 (10, 20, 30 …). Do not accept fractions, negative values, booleans or invalid-to-zero coercion.
- Sequence is not an identity key and is never used as a foreign key.
- Apply Sequence consistently to Module, Activity, Task and Sub Task in the canonical model. Add Activity.Sequence to the target schema because the current Activity table lacks a stable explicit ordering field.
- Creation assigns the next available sibling sequence. Reordering is a separate controlled operation that locks and updates the affected sibling set atomically.
- Archived records retain their sequence and reserve their position; new records do not reuse archived sequence values.
- Migration preserves relative visible order: use valid legacy Sequence where present; for Activity (no current Sequence), use captured source row order as the initial deterministic ordering; use stable ID as final tie-breaker. Report ties, fractions, negatives and missing values before applying a renumbering plan.

**Rationale**
A single sibling-order contract makes UI ordering, exports, baselines and migration deterministic while avoiding fragile dependence on spreadsheet row order after migration.

**Compatibility**
Current Module Sequence and Task/Sub Task Sequence values are preserved as source evidence. The Activity order is captured in the migration staging report. Existing values are not rewritten in live storage by this decision.

### H-DEC-02 — Hierarchy weights

**Recommendation**
- Canonical weights are finite decimal percentage-like values from 0 through 100.
- Module weight contributes to Project roll-up; Activity weight contributes within its Module/Activity sibling group; Task weight contributes within its Activity or Task sibling group; Sub Task weight contributes within its Task sibling group. Canonical field names should be entity-specific (Module_Weight, Activity_Weight, Task_Weight, Sub_Task_Weight); map current WBS_Weight / Activity_Weight / Task_Weight through table-aware adapters.
- Under **Approved Activity Weights**, sibling weights are relative weights and do not have to sum to 100. The group must have a positive total. Blank weight is unspecified and blocks the roll-up; explicit zero excludes that child from the weighted denominator.
- Under **Manually Approved WBS Weights**, every sibling must have an explicit 0-100 weight and the sibling group must total 100.00 within a 0.01 tolerance. No automatic normalization.
- Weighting is performed on immediate children only. Parent and descendant progress is never counted as independent work in the same roll-up.
- Quantity-based and Duration-based methods use their own target quantity or baseline duration as the weighting basis; manually entered weights do not silently override those methods.

**Rationale**
This follows the existing calculator's relative-weight behavior and its explicit manual 100% sibling-allocation check, while making blank and zero semantics unambiguous.

**Compatibility**
Do not normalize legacy weights or change existing roll-ups in place. A TEST comparison must show the old and proposed result for each supported method before adoption.

### H-DEC-03 — Quantity and unit semantics

**Recommendation**
- Quantity fields are nonnegative decimal values; precision is defined by the unit-of-measure catalogue, not one global integer/decimal rule.
- Target_Quantity must be strictly positive for Quantity-Based and Accepted Quantity-Based progress. Actual_Quantity may be zero. Accepted_Quantity for an individual acceptance record must be positive.
- Actual or accepted quantity above target is retained as a real overrun; the displayed progress is capped at 100%, with overrun separately reportable. Do not silently truncate the stored quantity.
- Canonical execution nodes use a common Unit_Of_Measure code; current Task/Sub Task `Unit` is an explicit legacy alias.
- Use a versioned UOM catalogue with unit code, display label, physical dimension, canonical base unit, conversion factor and decimal precision. Conversion is permitted only within the same physical dimension and only when a valid conversion exists.
- A quantity-based sibling roll-up is available only when its quantities can be converted to a common compatible unit. Mixed dimensions or missing/ambiguous units make the roll-up unavailable; do not sum or compare unrelated quantities and do not fall back to a simple average.

**Rationale**
The current calculator weights child progress by target quantity but does not enforce unit compatibility. Without this rule, mixing (for example) length, area, volume and item counts can produce mathematically misleading Project progress.

**Compatibility**
Legacy unit strings must be inventoried and mapped to UOM codes in staging. Unknown or ambiguous units are quarantined for correction; no silent unit inference from task names or descriptions.

### H-DEC-04 — Duration basis and rounding

**Recommendation**
- Schedule duration is an integer count of Project Calendar working days, with inclusive start/finish dates. A same-working-day task has duration 1; zero is reserved for zero-duration milestones/summary markers.
- Fractional working-day durations are not supported by the current CPM offset contract. If sub-day scheduling is required later, introduce a versioned hours-based model rather than overloading day values.
- Lag/lead is a signed whole number of working days.
- Every calendar-aware calculation uses the Project's explicitly assigned immutable calendar version. Do not silently substitute a default calendar. A baseline snapshot retains calendar ID, version, assignment version and definition hash.
- Baseline_Duration and Actual_Duration must use the same working-day basis. When dates and an explicit duration are both supplied, the server verifies that they agree with the assigned calendar.
- Date-derived duration must be calculated server-side. The existing calendar-day helper must not remain the authoritative hierarchy duration calculator.

**Rationale**
The repository already has immutable Project Calendars and CPM working-day offsets. The current save paths calculate inclusive calendar days while CPM uses working days; one consistent basis is required.

**Compatibility**
Existing stored durations are not reinterpreted without a dry-run comparison. Legacy duration values and the calendar version used for each baseline must remain traceable.

### H-DEC-05 — Progress method keys and method changes

**Recommendation**
- Use five stable canonical keys, with separate display labels:
  - `APPROVED_ACTIVITY_WEIGHTS`
  - `MANUALLY_APPROVED_WBS_WEIGHTS`
  - `QUANTITY_BASED_ACCOMPLISHMENT`
  - `ACCEPTED_QUANTITY_BASED_ACCOMPLISHMENT`
  - `DURATION_BASED_WEIGHTING`
- Map the current exact display strings as legacy aliases. Do not accept arbitrary method text.
- Preserve reported leaf progress and its source/evidence when the Project method changes. Recalculate derived parent progress only; never rewrite historical reported inputs to make the new method fit.
- A method change is an audited Project configuration change with a reason and a preview of the resulting roll-up. If an approved performance baseline exists, the method change requires the governed Change Request/approval path because it changes the measurement basis.
- If required weights, targets, compatible units, accepted quantities, durations or calendar provenance are missing/invalid, return an explicit unavailable result and block a partial persisted roll-up. No silent fallback to another method.

**Rationale**
The current five methods already exist in the UI and pure calculator. Stable keys and method-specific prerequisites prevent label drift and false precision.

### H-DEC-06 — Execution status values and transitions

**Recommendation**
- Module, Activity, Task and Sub Task use one execution-schedule status family with canonical stored keys and separate display labels: `NOT_STARTED`, `IN_PROGRESS`, `COMPLETED`, `DELAYED`.
- Preserve Activity `Closed` as a legacy-only historical state. Do not silently map it to Completed. New records cannot use Closed; unchanged legacy Closed records remain readable until a controlled transition/reconciliation.
- Standard transitions:
  - Not Started → In Progress, Delayed or Completed (direct completion requires an authorized completion action/evidence).
  - In Progress → Delayed or Completed.
  - Delayed → In Progress or Completed.
  - Completed → In Progress only through an authorized reopen action with reason.
  - Legacy Closed → no ordinary edit transition; use controlled correction/reopen.
- Status is distinct from archive state and from numeric progress. A report submission alone does not complete an execution node.
- A parent with children derives its progress and completion state from its immediate children; it cannot be marked Completed while any required child remains incomplete. Leaf completion requires 100% under the selected valid progress method or a governed manual completion override with reason/evidence.
- Delayed remains a controlled status; schedule lateness/variance is separately calculated and must not be inferred solely from the text status.

**Rationale**
This preserves the four active UI states, handles the Activity Closed reader compatibility, and separates status, measured progress and archive lifecycle.

**Compatibility**
All historical status values are inventoried before validation is enforced. Unknown legacy values remain visible and block unsafe transitions; they are not silently reset to Not Started.

### H-DEC-07 — Date-only semantics and chronology

**Recommendation**
- All schedule dates are strict real date-only values in `YYYY-MM-DD`. No timezone conversion is applied to a date-only value.
- Blank means unknown/not yet scheduled, not today, zero duration or an inferred date.
- For each start/finish pair, if both are present, start must be on or before finish. Baseline, forecast and actual pairs are checked independently. One-sided values may remain blank where the schedule is legitimately incomplete.
- Date-derived working duration uses the assigned Project Calendar and inclusive date range.
- Baseline dates are immutable after an approved baseline except through the approved Change Request/baseline process. Forecast and actual dates may change through their governed writer with audit attribution.
- Calendar timezone is used for instant-to-local display and calendar interpretation where required; it must not shift stored date-only values.

**Rationale**
This is consistent with the existing strict calendar date parser and avoids timezone-dependent off-by-one dates.

### H-DEC-08 — Responsible person versus assigned user identity

**Recommendation**
- Only fields that represent an actual application account assignment use stable User_ID as the authoritative identity.
- Sub Task Assigned_To_User_ID is authoritative. Assigned_To_Email is a display/legacy compatibility snapshot. If User_ID is blank on a legacy row, email fallback is allowed only when it uniquely resolves one active user and active Project Assignment. A supplied ID/email conflict, duplicate user, inactive account or inactive assignment is rejected/quarantined.
- Responsible_Person, Responsible_Team_Lead, Risk_Owner, Approving_Person_Or_Authority and similar descriptive fields remain text until a specific workflow is approved to make them user assignments.
- Team Workload Employee_ID is a workforce/personnel identity and must not be assumed to equal Users.User_ID. Any crosswalk must be explicit and uniquely validated.

**Rationale**
This follows the approved identity principles and prevents display names/emails from becoming hidden authorization grants.

### H-DEC-09 — Fixed hierarchy depth and Module nesting

**Recommendation**
- The product hierarchy is fixed at five levels: Project → Module → Activity → Task → Sub Task. There are four parent-child edges.
- Modules are direct children of Projects only. Nested Modules are not supported.
- Canonical parent relationships are entity-specific and typed. Sub Task's immediate parent is Task; Task's immediate parent is Activity. A Sub Task cannot be directly parented to Module or Activity.
- `Parent_WBS_ID` is deprecated/legacy-only and must be blank in canonical Module records. `WBS_Level` is derived (Module = level 1), not a configurable parent model.
- `WBS_Hierarchy_Depth` is not a user-configurable Project setting. If retained for compatibility, it is a fixed legacy value only and must not be confused with the canonical five-level count.
- Canonical APIs expose `hierarchyLevelCount: 5` and, if needed, `hierarchyDepth: 4`. The legacy `apiSaveProjectWbsDepth` remains a fixed compatibility no-op until external callers are ruled out and deprecation is versioned.

**Rationale**
The user-approved hierarchy and current UI both define a fixed five-level business model. The legacy two-tier depth endpoint is not authority to create arbitrary nesting.

### H-DEC-10 — Blank, null, zero and false semantics

**Recommendation**
- API create and update semantics are explicit:
  - omitted/undefined on create → field-specific canonical default or null/blank;
  - omitted/undefined on update → preserve existing value;
  - explicit null → clear only nullable fields;
  - empty/whitespace string → trim and canonicalize to null for optional text/FK/date fields; reject for required fields;
  - numeric 0 → explicit numeric zero, never treated as missing;
  - Boolean false → explicit false, never treated as missing;
  - empty array `[]` and empty object `{}` are explicit empty structures, not null;
  - numeric/Boolean coercion from strings, booleans, arrays or objects is prohibited except at a documented legacy adapter boundary.
- Progress blank means unreported/unknown; 0 means measured zero.
- Weight blank means unspecified; 0 means an explicit zero allocation.
- Target quantity blank means unknown; target 0 is invalid for quantity progress; actual quantity 0 is valid.
- Duration blank means unknown; 0 is valid only for an approved zero-duration marker.
- Every field in the canonical JSON schema declares requiredness, nullability, default and clear behavior.

**Rationale**
This prevents the current generic Number coercion and empty-value collapse from changing meaning silently.

## 4. Current finding and dependency register

### 4.1 Hierarchy findings introduced in Documents 103-107

| Finding | Priority | Current disposition |
|---|---|---|
| WBS-R-010 — fixed-role/legacy permission gates remain in hierarchy readers/writers | P0 | Open; must use approved P0-D-04 Project Assignment permission resolver |
| WBS-R-011 — Sub Task assignee identity is not resolved to one active User_ID/Project Assignment; both templates submit email only | P0 | Open; stable identity contract and both-template UI required |
| WBS-R-012 — Task/Sub Task save and dependency save are separate transactions | P1 | Open; coordinate one transaction or make dependency a separate explicit user action |
| WBS-R-013 — Sequence coercion/fractions and ordering semantics | P1 | Contract recommended under H-DEC-01 |
| WBS-R-014 — execution status catalogue not server-enforced | P1 | Contract recommended under H-DEC-06 |
| WBS-R-015 — date/duration validation and calendar basis inconsistent | P1 | Contract recommended under H-DEC-04/H-DEC-07 |
| WBS-R-016 — weight/quantity contracts incomplete across writers and roll-up | P1 | Contract recommended under H-DEC-02/H-DEC-03 |
| WBS-R-017 — hierarchy UI capability flags are role-derived | P1 | Open; project permission projections must be derived from selected Project grants |
| WBS-R-018 — legacy WBS-depth endpoint remains allowlisted with no current browser caller | P1 | Open; fixed compatibility no-op, trace external callers and deprecate versionally |
| WBS-R-019 — WBS and Gantt readers expose different calendar metadata | P1 | Open; one explicit schedule calculation contract |
| WBS-R-020 — WBS diagnostic hard-codes a Project and logs a complete sample row | P2 | Open; TEST-only, parameterized, redacted, read-only |
| WBS-R-021 — unused Parent_WBS_ID remains in Module manifest | P2 | Recommended deprecated/blank; inspect populated legacy values in dry run |
| WBS-R-022 — nested request schemas omit optional hierarchy update IDs and do not reject unknown keys | P2 | Open; complete strict canonical request contracts |
| WBS-R-023 — core hierarchy readers lack explicit response schema validation | P2 | Open; add canonical response contract tests/validators |

### 4.2 Existing findings retained without duplication

- **PMS-REL-004 / H-DEC-12:** Quality Inspection/NCR direct execution-node fields and linked ancestry parity missing.
- **PMS-REL-005:** Quality Acceptance WBS/Module must match execution-node ancestry.
- **PMS-REL-006 / H-DEC-11:** Progress Logs remain Module/Activity-only despite approved lowest-node reporting.
- **PMS-SCH-001:** CPM treats Activity, Task and Sub Task records as independent nodes without correct summary/leaf modeling.
- **PMS-DATA-017:** Module Sequence permissive numeric coercion.
- **PMS-DATA-014:** Task/Sub Task normalizer coercion and fractional Sequence behavior.
- Existing dependency typed-reference gap is already in Document 88; no duplicate finding.
- Existing schema-authority, security identity, assignment lifecycle, permission resolver and TEST-isolation findings remain in their original registers.

### 4.3 Priority implications

The hierarchy cannot enter TEST implementation while WBS-R-010 and WBS-R-011 remain unresolved in the approved implementation design. P1 items must be fully specified and scheduled before their dependent features are changed. P2 items may be completed as part of the canonical schema/API contract and migration quality gates; they must not be forgotten or treated as resolved merely because they are lower priority.

## 5. WP-01 source coverage status after Documents 103-107

| Area | Latest coverage | Remaining work |
|---|---|---|
| Core hierarchy writers/readers/progress | Source findings and major API callers mapped | Consolidate complete field and API contract; close all direct/indirect callers |
| Permissions | Existing fixed-role gates and UI flags identified | Map every endpoint to P0-D-04 resolver; resolve fail-closed behavior |
| Quality/EVM | Acceptance and EVM references mapped; Inspection/NCR gap verified | Typed node fields, ancestry parity and full tests |
| Progress/Weekly Reports | Activity-only writer/reader/UI confirmed | H-DEC-11 typed lowest-node implementation contract |
| Project Controls registries | Module-level fields and writers mapped | Confirm module-specific optionality, archive references and exports |
| Change Sets | Metadata-only restrictions and hierarchy references mapped | Preserve restrictions and test every delete/reference guard |
| Reports/dashboards/portfolio | Major readers mapped | Exact response contract and source-level coverage completion |
| Exports/import/backup | Schedule/Quality/EVM exports and whole-database transfer mapped | Canonical export schema and separate staged migration |
| Archive/restore/delete | Main, Activity, Task, Sub Task reference checks mapped | Include future typed references and full historical-reference matrix |
| API contracts/UI templates | Allowlist, nested schemas, response schemas and key payload parity mapped | Full call graph and contract tests across all endpoints |
| Triggers/menus | Static search found only PMO digest time trigger; no source menu/onOpen | Live TEST/production trigger inventory remains a separate readiness gate |
| WBS diagnostics | Hard-coded Project/raw-row logging identified | Redact and add TEST-only guard before operational use |

## 6. Holistic roadmap reconciliation

The overall remediation roadmap MR-001 to MR-025 remains the governing work sequence. This checkpoint updates WP-01 only; it does not declare other workstreams complete.

### Current gates

1. **Canonical dictionary:** Draft profiles exist for hierarchy and other priority table groups, but the full 771-header field contract is not yet complete and approved.
2. **Canonical JSON schema:** Architecture selected in Document 69; authoritative JSON artifact and deterministic generator tests remain outstanding.
3. **Authorization:** P0-D-04 target is owner-approved; implementation and identity reconciliation remain open. WBS-R-010 is a direct hierarchy blocker.
4. **TEST isolation:** Independent TEST Apps Script project, spreadsheet, deployment, credentials and trigger configuration are not yet verified. No TEST write is authorized.
5. **Migration:** Controlled hierarchy staging/mapping, full cross-module reference validation, dry-run report and rollback rehearsal remain unbuilt.
6. **Regression:** Positive/negative hierarchy, permissions, Quality, Progress, CPM, calendar, export/import and archive/restore tests remain to be consolidated.
7. **Production:** No production action is authorized. Production deployment remains a separate explicit approval gate.

### Implementation readiness decision

**Not ready for execution.** We are still in audit/design preparation. The technical recommendations in this document advance the specification but do not satisfy source authorization, schema, TEST-isolation, migration or regression gates.

## 7. Next work sequence

The next activity remains inside WP-01 and should be performed in this order:

1. Consolidate Documents 80, 87, 88, 92, 102-107 and this checkpoint into one canonical hierarchy field/API/consumer matrix.
2. Complete all remaining writer/reader/reference mappings, including API allowlist/request/response contracts, reports, exports, imports, archive/delete and both templates.
3. Apply the H-DEC-01 to H-DEC-10 recommended contracts to the canonical field dictionary, preserving the explicit legacy adapters and source-to-target mappings.
4. Map H-DEC-11/H-DEC-12 approved policies to exact table fields, API requests/responses, UI controls, authorization and rollback behavior.
5. Complete the full positive/negative regression matrix and staged migration/rollback acceptance criteria.
6. Reconcile all P0/P1 findings against the implementation sequence and the owner-approved P0-D-04 permission model.
7. Only after the specification is coherent, propose a separate controlled TEST-readiness verification plan. Do not begin source implementation or data mutation until the relevant explicit approvals are obtained.

## 8. User action

No new owner decision is required for routine technical details in this checkpoint. The user has delegated those to the project manager/technical decision-maker under Document 68. The H-DEC recommendations remain visible for review and may be adjusted if the user later identifies a material business or contractual constraint.

The following remain explicit approval gates, not routine technical decisions: application-source changes, schema creation/migration, TEST data writes, deployment, production data/configuration changes, destructive actions and branch merge/push.

**No application source, database schema, spreadsheet row, Script Property, trigger, deployment, TEST or production setting was changed by this checkpoint.**
