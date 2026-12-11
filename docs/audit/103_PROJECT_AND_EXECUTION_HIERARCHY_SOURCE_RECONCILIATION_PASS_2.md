# 103 — Project and Execution Hierarchy Source Reconciliation — Pass 2

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — canonical field dictionary and exhaustive caller reconciliation  
**Related documents:** 30, 31, 69, 78, 80, 81, 85, 87, 88, 92, 95, 97, 98, 99, 102  
**Review type:** Read-only source verification against the existing hierarchy and schedule audit  
**Status:** Source reconciliation pass; hierarchy work package remains OPEN  
**Safety:** No application source, HTML, database, live row, Script Property, trigger, deployment or production setting was changed or executed.

## 1. Purpose and reconciliation result

This pass does not repeat the first-pass inventory in Documents 80, 81, 87 and 88. It checks the existing conclusions against the current source on `audit/repository-review`, records source-confirmed gaps, and identifies documentation that must be corrected before the hierarchy work package can close.

The existing documents already cover:
- The canonical Project → Module → Activity → Task → Sub-Task hierarchy.
- The legacy physical table and ID mapping.
- The principal hierarchy writers, readers, archive paths and UI callers.
- Schedule Dependencies, Project Calendars, Project Calendar Assignments and Project Baselines.
- The approved H-DEC-11 and H-DEC-12 business directions.
- The 47-table / 771-header first-pass manifest inventory.

This is not complete semantic or exhaustive caller coverage. No live spreadsheet rows were inspected, and no Apps Script runtime function or browser workflow was executed.

## 2. Canonical hierarchy and legacy storage — reaffirmed

| Canonical entity | Current physical table | Current primary ID | Principal writer |
|---|---|---|---|
| Project | Projects | Project_ID | apiCreateProject / apiUpdateProject |
| Module | Main_WBS | Main_WBS_ID | apiSaveMainWbs |
| Activity | Activities_Schedule | Activity_ID | apiSaveActivity |
| Task | Sub_Activities | Sub_Activity_ID | apiSaveSubActivity |
| Sub-Task | Tasks | Task_ID | apiSaveTask |

The physical `Tasks` table currently stores Sub-Tasks. The `Sub_Activities` table stores Tasks. The canonical target names remain `Modules`, `Activities`, `Tasks` and `Sub_Tasks`.

**Migration restriction:** do not rename the physical `Tasks` sheet, regenerate IDs, or globally replace legacy tokens. Use the controlled staging and reconciliation approach in Document 31 after the canonical JSON schema, TEST isolation and migration gates are satisfied.

## 3. Source-confirmed authorization and lifecycle gaps

### 3.1 Hierarchy writers still use incompatible authorization models — P0

Verified source locations:
- `Code.gs:2932-2938` — `assertPrivilegedWbsRole_` requires a Project assignment, then checks a fixed privileged Project role and legacy `WBS_Structure` permission.
- `Code.gs:3416-3429` — `assertScheduleActivityPermission_` applies a fixed-role / Team Member owner rule and legacy `Schedule_Activities` permission.
- `Code.gs:3431-3438` — Module save uses `assertPrivilegedWbsRole_`.
- `Code.gs:3596 onward` — Activity save uses the legacy Activity permission helper.
- `Code.gs:4337-4350` and `4424-4450` — Task and Sub-Task saves use the fixed privileged WBS role helper.
- `Code.gs:3011-3018`, `3369-3378`, `4524-4535` — archive/delete paths also use the fixed privileged WBS role helper.
- `Code.gs:4193-4213` — execution dependency writes use legacy `Dependencies` permission.
- `Code.gs:4672-4674` — Gantt loader requires legacy `Gantt_Chart.view`.

**Disposition:** use Document 95 as the authorization authority. All hierarchy and schedule reads/writes must resolve the selected Project Assignment and canonical `WBS_Schedule` module/action grants. Preserve independent ownership, approval, workflow and data-integrity checks as business constraints; they must not become hidden role grants. Dependencies and Gantt are views/actions within the canonical schedule capability unless a separately approved special capability is required.

### 3.2 Archive and restore are still ordinary Edit operations — P0

Module, Activity, Task and Sub-Task archive/restore paths currently authorize through the WBS role helper with `edit`. This conflicts with the established requirement for distinct lifecycle capabilities.

**Disposition:** introduce explicit archive and restore capabilities in the canonical action catalogue. Keep hard delete separately guarded by delete permission and cross-module reference checks. Preserve existing child/reference protection, locks, audit, read-back and rollback.

### 3.3 UI permission projections remain role-derived — P1

Verified source locations:
- `Code.gs:2910-2923` — `apiGetProjectWbsAndSchedule` returns `canManageWbs` and `canEdit` from privileged role checks, while other flags are permission-map projections.
- `Code.gs:4760-4765` — Gantt response returns `canManageControls` from `isPrivilegedProjectRole_`.

**Disposition:** after the server resolver is implemented, return only selected-Project capability projections derived from the new resolver. Backend authorization remains authoritative; the browser must not treat role labels or client flags as proof of access.

### 3.4 Legacy depth endpoint requires disposition — P1

`apiSaveProjectWbsDepth` remains in the API allowlist and calls the legacy WBS role helper, although it is a compatibility endpoint that returns a fixed depth and does not save the supplied value (`Code.gs` near `apiSaveMainWbs`; `Security.gs` API schema/allowlist).

**Disposition:** trace all callers, then deprecate/remove through a versioned API compatibility process or retain as a documented no-op adapter with canonical authorization. Do not silently revive configurable hierarchy depth.

## 4. Source-confirmed data-contract gaps

### 4.1 Sequence semantics are not consistently enforced — P1

- Module save uses `Number(payload.Sequence) || 0` (`Code.gs:3490 onward`). Invalid values can silently become zero; fractional values are not rejected.
- Child normalization accepts any finite non-negative numeric Sequence (`Code.gs:4028-4053`), including fractions.
- The reviewed save paths do not enforce sibling Sequence uniqueness or a defined stable tie-breaker.

**Disposition:** resolve H-DEC-01; define integer, default, uniqueness scope, ordering and concurrent allocation rules. Reject malformed input rather than coercing it to zero.

### 4.2 Status values are not server-enforced against a catalogue — P1

The two HTML templates expose the values `Not Started`, `In Progress`, `Completed` and `Delayed` for Module, Activity, Task and Sub-Task. The reviewed server save paths accept supplied Status text without a matching server-side allowlist or transition state machine.

**Disposition:** define canonical status keys and allowed transitions, including legacy Activity Closed compatibility (H-DEC-06). Enforce on every server writer, import, Change Set and administrative path; UI options are not validation.

### 4.3 Date and duration contracts remain incomplete — P1

The reviewed save paths generally trim and store date strings and calculate a duration when omitted. They do not consistently prove that dates are real calendar dates, enforce start/finish ordering, or establish a single calendar-day versus working-day basis across Module, Activity, Task and Sub-Task.

**Disposition:** resolve H-DEC-04 and H-DEC-07. Define date-only format, timezone boundaries, blank/unknown meaning, date ordering, duration unit, inclusive/exclusive convention and rounding. Calendar-aware duration calculations must use the assigned immutable Project Calendar version where required.

### 4.4 Weight and quantity rules are split between writers and roll-up — P1

Child normalization checks non-negative numeric values and progress 0–100, but does not define a common weight scale or enforce a universal maximum. The pure progress calculator applies method-specific rules; under Manually Approved WBS Weights it requires sibling weights to total 100% and rejects invalid values. Quantity and duration weighting use positive denominators.

**Disposition:** resolve H-DEC-02 and H-DEC-03. Document per-level weight semantics, blank versus zero, sibling allocation, quantity precision, units, conversion and duration basis. Do not add automatic normalization without an approved rule.

### 4.5 Sub-Task assignment is not yet based on validated stable identity — P0

- `apiSaveTask` accepts and stores `Assigned_To_User_ID` and `Assigned_To_Email` (`Code.gs:4460-4490`), but the reviewed path does not resolve the pair to one active user or verify active Project membership.
- Both UI templates' Sub-Task form send `Assigned_To_Email` only; they do not send `Assigned_To_User_ID` (`index.html:2085-2091`; `Presentation.html:1588-1594`).

**Disposition:** make User_ID authoritative. Resolve the selected person from the user directory, verify exactly one active identity and active Project Assignment, store the stable User_ID and a display/email snapshot, and reject conflicting or inactive identities. Do not use email alone as authorization or assignment identity.

## 5. Dependency transaction finding

### 5.1 Task/Sub-Task save and dependency save are separate server transactions — P1

Both `index.html:2061-2117` and `Presentation.html:1564-1621`:
1. Save the Task or Sub-Task through `apiSaveSubActivity` or `apiSaveTask`.
2. Receive the saved record ID.
3. Call `apiSaveExecutionDependency` separately.
4. Explicitly report that the record was saved even if the dependency update failed.

Each endpoint has its own lock and rollback. Therefore the combined form operation is not atomic. A user can end with a saved execution node but without the predecessor relationship they submitted.

**Disposition:** implement one coordinated server transaction for child record plus its managed dependency, including before-images, audit entries, roll-up, read-back and compensation across both tables. If atomicity cannot be guaranteed, split the UI into two explicitly independent actions and require clear confirmation; do not present them as one successful save.

### 5.2 Existing dependency validation worth preserving

`apiSaveExecutionDependency` (`Code.gs:4193-4335`) already:
- Checks Project-scoped permission before resolving supplied node IDs.
- Resolves predecessor and successor within the selected Project.
- Rejects self-dependency and circular relationships.
- Restricts Activity predecessor links to the Activity schedule editor.
- Detects duplicate active relationships and separately managed links.
- Preserves unrelated managed dependency history by deactivating removed links.
- Uses a lock, audit records and compensating rollback.

These controls must be retained while replacing legacy permission names and coordinating the child-save transaction.

## 6. Progress roll-up and CPM reconciliation

### 6.1 Progress calculation controls already present

`ExecutionHierarchyProgress.gs:7-233` contains a pure hierarchy progress calculator. It checks unique nonblank IDs and Project ownership, resolves immediate parent ancestry, rejects invalid Sub-Task parent levels, supports the five Project progress methods, derives parents from immediate children and preserves reported leaf progress separately from calculated parent progress.

The calculator's method-specific behavior is useful and should be retained. It is not proof that the complete Team Member reporting workflow is implemented.

### 6.2 H-DEC-11 implementation remains incomplete

Document 87 correctly records that the current Daily Progress Log UI and `apiSaveProgressLog` are Activity-oriented. The approved policy requires Team Members to report against the lowest applicable node: Sub-Task where present, otherwise Task, otherwise Activity.

**Disposition:** retain legacy Activity logs; add a versioned execution-node type/ID and complete ancestry contract, stable submitter identity, active assignment scope, evidence and independent approval. Parent roll-up must not double-count a parent and its descendants.

### 6.3 CPM parent/descendant modelling remains open — existing PMS-SCH-001

`buildAppsScriptExecutionCpmSummary_` (`Code.gs:10342-10418`) adds Activity, Task and Sub-Task records as independent CPM nodes and passes them into the generic CPM engine. Parent/child summary semantics are not translated into an executable-leaf scheduling model.

This is the already-recorded PMS-SCH-001; do not create a duplicate finding. The schedule design must distinguish summary nodes from executable leaf nodes, preserve dependency behavior and define how roll-up dates/durations are derived.

### 6.4 Calendar application differs by endpoint — P1

- `apiGetProjectWbsAndSchedule` returns `meta.calendarApplied: false` (`Code.gs:2825-2915`).
- `apiGetGanttAndBaselines` separately loads the assigned Project Calendar and conditionally maps CPM dates when the calendar and mapper are available (`Code.gs:4672-4765`).
- Baseline capture stores the immutable calendar ID, version, assignment version and definition hash (`Code.gs:4822-4868`).

**Disposition:** define one explicit schedule calculation contract: working-day CPM durations, calendar-based date mapping, calendar version provenance and unavailable-calendar behavior. Align endpoint metadata and UI messaging so a schedule reader cannot mistake an unmapped CPM result for calendar-applied dates. Add tests for holidays, exceptions, timezone boundaries, weekends, lag/lead and calendar version changes.

## 7. Baseline and archive controls already present

Preserve the following controls documented and source-verified:
- Baseline creation is lock-protected and requires `WBS_Schedule.approve` (`Code.gs:4871 onward`).
- An unapplied approved Change Request blocks baseline capture.
- Baseline revision is calculated per Project under the lock.
- The immutable snapshot captures Project-scoped hierarchy, active dependencies and exact assigned calendar version/hash.
- Baseline creation verifies its after-image, writes audit and attempts guarded rollback on failure.
- Archive and reparent paths protect child records and cross-module references, including Progress, Quality, Acceptance, EVM, Dependencies and Unified Actions.
- Restore re-resolves parent ancestry before reactivating a node.
- Hard delete remains separately guarded and must not become the normal record-retirement workflow.

Ordinary schedule baseline creation currently records creator/approval metadata at creation. Keep that distinct from the EVM cost-baseline draft/review/approval lifecycle.

## 8. Documentation authority correction — P0

Document 80 currently repeats the statement that `Assigned_Role` is application authorization under P0-D-03. This conflicts with the later owner-approved permission model in Document 95, which explicitly states:
- `Project_Role` is descriptive only.
- Legacy `Assigned_Role` is not the target permission source and must not silently grant access.
- No default grant is inferred from title, Project_Role, legacy Assigned_Role, email or client-supplied data.
- Existing legacy fields must be inventoried and deprecated through a compatibility plan, not silently repurposed or deleted.

**Authority rule:** Document 95 is the later owner-approved authorization decision and takes precedence. Document 80's P0-D-03 wording is stale and must be corrected in the canonical decision register before schema or runtime implementation. Do not interpret this pass as changing the owner's approved decision.

## 9. New source-reconciliation findings

| Finding | Priority | Verified issue | Required disposition |
|---|---|---|---|
| WBS-R-010 | P0 | Hierarchy writers/readers still use fixed-role and legacy module permission gates | Replace with Document 95 Project Assignment + canonical WBS_Schedule action resolver |
| WBS-R-011 | P0 | Sub-Task assignee identity is not validated and UI submits email only | Stable User_ID, unique identity and active Project Assignment validation |
| WBS-R-012 | P1 | Task/Sub-Task record and dependency writes are separate transactions | Coordinated atomic save or explicitly separate user actions |
| WBS-R-013 | P1 | Sequence accepts coercion/fractions and lacks a defined uniqueness/order contract | Resolve H-DEC-01 and enforce server-side |
| WBS-R-014 | P1 | Status values are not server-enforced against a controlled catalogue | Resolve H-DEC-06 and enforce state transitions |
| WBS-R-015 | P1 | Date/duration validation and calendar basis are inconsistent/incomplete | Resolve H-DEC-04/H-DEC-07 and define common contract |
| WBS-R-016 | P1 | Weight/quantity contracts are not fully aligned between writers and roll-up | Resolve H-DEC-02/H-DEC-03 |
| WBS-R-017 | P1 | Hierarchy UI capability flags still contain role-derived values | Project-specific permission projections |
| WBS-R-018 | P1 | WBS depth compatibility endpoint remains in API allowlist with legacy authorization | Caller trace and deprecation/adapter decision |
| WBS-R-019 | P1 | WBS reader and Gantt reader expose different calendar-application metadata | Align endpoint schedule/calendar contract |

Existing PMS-SCH-001, PMS-REL-006, PMS-DB-003, PMS-NAME-001/002, PMS-DATA-017/020/021 and PMS-SEC-008 remain existing findings; this document does not duplicate them.

## 10. Required acceptance tests before hierarchy closure

The offline suite must include at least:

### Identity, permissions and scope
- Deny missing Project Assignment, missing module grant, missing action grant, duplicate assignment and duplicate permission record.
- Deny legacy role/Assigned_Role grants when the approved Project permission row is absent.
- Deny cross-Project parent, predecessor, successor, assignee and reference IDs.
- Deny an assignee with mismatched User_ID/email, inactive user or no active Project Assignment.
- Verify archive and restore require their distinct capabilities.

### Hierarchy and lifecycle
- Create/update every entity at its valid immediate parent only.
- Reject Task directly under Module and Sub-Task directly under Activity.
- Reject missing, duplicate and inconsistent IDs/ancestry.
- Reject archived/missing parent and unsafe reparenting.
- Verify child and cross-module reference protections on archive/delete.
- Verify restore revalidates full ancestry.
- Verify legacy parent adapters preserve IDs and never silently reinterpret a row.

### Numeric, date and status contracts
- Reject negative, non-finite, fractional Sequence where integer is required, malformed dates and invalid date ordering.
- Test blank/null/zero/false separately.
- Test all allowed and disallowed status transitions.
- Test weight totals, missing weights, zero weights, quantity precision, units and rounding for each Progress_Method.

### Progress, dependency and CPM
- Team Member reporting at each permitted lowest execution node.
- No parent/descendant double-counting; all five progress methods.
- Self-dependency, duplicate dependency, cycle, invalid type, fractional lag and cross-Project edge.
- Inject failure at each write in combined child/dependency save and verify complete rollback of data, audit and roll-up.
- CPM summary versus executable-leaf cases, multiple hierarchy depths and dependency paths.
- Calendar weekends, holidays, exceptions, timezone, lag/lead and immutable calendar version provenance.

### Baseline, archive and integration
- Baseline revision concurrency, snapshot completeness, calendar hash/version, Change Request gate and immutable after-image.
- Archive/restore with children, dependencies, Quality, Progress, EVM, Unified Actions and historical references.
- Both `index.html` and `Presentation.html` payload and response parity.
- API allowlist/request/response schemas, legacy adapters, reports, exports, imports, backup and restore.

## 11. Work-package closure gate

The hierarchy topic remains **OPEN** until all of the following are evidenced:
1. Document 80's stale authorization statement is reconciled with Document 95.
2. All writer/reader/API/UI/report/import/export/backup/restore/trigger callers have exact source locations and canonical field mappings.
3. H-DEC-01 through H-DEC-10 are resolved or explicitly deferred with owner impact; delegated technical choices are not unnecessarily escalated.
4. H-DEC-11/H-DEC-12 and their API/UI/schema acceptance criteria are fully mapped.
5. PMS-SCH-001 leaf/summary CPM design is accepted and testable.
6. The canonical JSON schema and generated runtime projection are established only after semantic contracts are complete.
7. Offline tests pass; isolated TEST Apps Script project/spreadsheet and backup/restore safeguards are verified.
8. No unresolved P0 hierarchy/authorization/data-integrity finding remains.

**No code edit, schema generation, data migration, live-data repair, TEST write, deployment, merge or production change is authorized by this document.**
