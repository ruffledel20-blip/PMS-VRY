## CURRENT SESSION CHECKPOINT — progress rollback concurrency guard fixture — 2026-12-20

**Test commit:** `fa958272661819bf152e7a57aecddf1fdcb741ac`
**Exact-commit offline CI:** [GitHub Actions run 50646272469](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50646272469) — SUCCESS; **362 passed / 0 failed / 0 skipped**.

### Work implemented
- Extended the actual-engine progress test harness with a concurrent-change failure injection: after the Module write is applied, a simulated external writer changes the Activity's `Actual_Progress` before the engine throws.
- Verified the compensation helper fails closed rather than overwriting that conflicting Activity field. The test also verifies that uncontested Module and Task writes are restored.
- Together with the preceding write-then-throw fixture (test commit `a8fea5931056111e979502843924615ebeba54c3`, CI [50646128600](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50646128600), 361/361), this now covers one successful exact compensation path and one concurrent derived-field conflict path.
- No application source behavior changed.

### Evidence limits / controls
- Deterministic offline harness evidence only. It does not prove real Sheets read-back/cache invalidation, partial batch-write semantics, every failure boundary, every primary caller, or isolated TEST behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** continue caller-specific authorization evidence only where the canonical grant contract is explicit, and extend write-set/failure coverage to remaining engine write and rollback boundaries. Keep WP-02 open; do not issue its Exit Audit or advance to WP-03 until all exit criteria are evidenced.

---

## CURRENT SESSION CHECKPOINT — progress-engine write-then-throw compensation fixture — 2026-12-20

**Test commit:** `a8fea5931056111e979502843924615ebeba54c3`
**Exact-commit offline CI:** [GitHub Actions run 50646128600](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50646128600) — SUCCESS; **361 passed / 0 failed / 0 skipped**.

### Work implemented
- Extended `tests/progress_engine_write_allowlist.test.js` to inject a write-then-throw failure after the Module progress update has been applied.
- The fixture executes the actual `recalculateProjectProgressEngine_()` and `restoreProgressRowsIfUnchanged_()` functions against deterministic in-memory data. It verifies that the engine's compensation restores the original persisted Project, Module, Activity and Task progress/input fields after the failure.
- Aligned the in-memory row fixture with persisted blank progress-input columns and excluded the engine's transient `__Effective_Main_WBS_ID` calculation property from persisted-state comparison. No application source behavior changed.
- The first attempt (commit `cbf5fa8f0e354ca730f3362b1626e3090efb3ad6`, CI run [50646066925](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50646066925)) failed one fixture assertion because the harness did not model blank persisted columns / transient in-memory metadata accurately. The fixture was corrected; final exact-commit CI passed 361/361.

### Evidence limits / controls
- This proves one deterministic write-then-throw compensation path. It does not prove real Sheets read-back, partial batch-write semantics, concurrent foreign-change refusal, every failure boundary, every primary caller, or isolated TEST behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** add a failure-injection case proving the compensation helper refuses to overwrite a concurrent change to a derived progress field, then continue caller-specific authorization evidence only where the canonical contract is explicit. Keep WP-02 open; no Exit Audit or WP-03 advance until all exit criteria are evidenced.

---

## CURRENT SESSION CHECKPOINT — ambiguous Quality Acceptance target guard — 2026-12-20

**Source/test commit:** `f12d8fccc2bb0440082d8be5b6ba0fed69c46800`
**Source correction commit:** `1185b6afd3a467f16ed2b29d3f2186edfcbcecbd`
**Exact-commit offline CI:** [GitHub Actions run 50643217331](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50643217331) — SUCCESS; **360 passed / 0 failed / 0 skipped**.

### Work implemented
- Source inspection confirmed `Governance.gs apiRecordQualityAcceptance()` rejects more than one selected child target (`Sub_Activity_ID` and `Task_ID`) before writing, while `Database.gs recalculateProjectProgressEngine_()` previously selected the first populated child reference and silently ignored the second.
- Corrected the progress-engine validation to reject multiple populated child execution references before any progress write. The Activity_ID remains allowed as derived ancestry when one child reference is present; the guard targets ambiguity between the two child-target fields.
- Added an actual-engine negative fixture with both child references populated and a matching typed pair. It verifies fail-closed rejection before writes and preservation of the source acceptance row.
- The prior Project-scope fixture passed on exact test commit `4b2615b71efe55749ab2d95231312addf54a97d2`, run [50643072522](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50643072522): **359/359 passed**. It verifies P-1 accepted quantity contributes while a malformed P-OTHER record is excluded from P-1 calculation and remains unchanged.

### Evidence limits / controls
- These tests establish Project filtering and multiple-child-reference rejection for the exercised engine path. They do not close all typed-node validation, every public caller's authorization, the complete derived-write allowlist, partial-write/read-back/rollback or live Apps Script/Sheets behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** continue the remaining source-backed caller-specific authorization and engine write-set/rollback gaps. Keep WP-02 open; do not create its Exit Audit or advance to WP-03 until all exit evidence is complete.

---

## CURRENT SESSION CHECKPOINT — Quality Acceptance Project-scope contract and progress fixture — 2026-12-20

**Verified starting branch HEAD:** `a3b2da069771052f1bb644ec541ec51d25bc877b`
**Test commit:** `4b2615b71efe55749ab2d95231312addf54a97d2`
**Exact-commit offline CI:** GitHub Actions run [50643072522](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50643072522) — queued at checkpoint creation; recheck final result and actual test counts.

### Source-backed Project-scope reconciliation
- Branch-wide review located the authoritative writer `Governance.gs apiRecordQualityAcceptance(projectId, payload)`.
- The writer requires `Quality_Management.approve`, an active Project assignment, an existing active Project, and execution-node ownership/ancestry under the supplied Project_ID. It derives the stored `Project_ID` from the server-side `projectId` argument and writes Accepted records through the controlled save/audit helper.
- `Database.gs recalculateProjectProgressEngine_(projectId)` reads only `Status === 'Accepted'` rows whose `Project_ID` exactly matches the requested Project_ID. This is consistent with the table being shared across Projects and the writer enforcing Project-scoped ownership. Foreign-Project records are out-of-scope inputs for the current Project's roll-up, not malformed references to be rejected by that Project's calculation.
- Added an actual-engine fixture with one valid P-1 Accepted record and one malformed-but-foreign P-OTHER Accepted record. It verifies only P-1 quantity contributes, no cross-Project row blocks P-1 recalculation, and both source rows remain unchanged.
- No application source behavior changed. No guessed mapping or cross-Project mutation was introduced.

### Evidence limits / controls
- The new fixture establishes the intended Project filter for progress aggregation; it does not prove all Project ownership paths, typed-node ambiguity, optional node-type/ID policy, all callers, complete write-set, read-back/rollback or live Apps Script/Sheets behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** continue remaining source-backed WP-02 progress-engine caller and write-set gaps. Do not create the WP-02 Exit Audit or advance to WP-03 until every exit criterion is evidenced.

---

## CURRENT SESSION CHECKPOINT — accepted-quantity and duration progress-method fixtures — 2026-12-20

**Verified starting branch HEAD:** `41ddc612c763ba9ca06d8132114bc86bcd6e7d76`
**Final test commit:** `0dffc2723556cb56179e1366bc2d8e262176b1b5`
**Exact-commit offline CI:** [GitHub Actions run 50617083907](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50617083907) — SUCCESS; **351 passed / 0 failed / 0 skipped**.

### Work implemented
- Extended `tests/progress_engine_write_allowlist.test.js` with an actual-engine Accepted Quantity-Based Accomplishment fixture. The test confirms that only `Status = Accepted` quality quantities contribute to actual progress; Pending acceptance quantity is ignored; accepted quantity is rolled up from the Task/Sub-Task leaf through Activity, Module and Project; source acceptance records are not changed.
- Added a fail-closed accepted-quantity test: an Accepted record with zero quantity is rejected before any progress write.
- Added an actual-engine Duration-Based Weighting fixture. It confirms `Baseline_Duration` is used as the hierarchy weighting basis and checks expected Activity/Module/Project planned and actual roll-ups while preserving unrelated metadata.
- The accepted-quantity test commit `61344e945cd6a777329e1c084b43fe2ffc8072ce` passed 349/349 in exact-commit run 50617013399. The final combined test commit `0dffc2723556cb56179e1366bc2d8e262176b1b5` includes duration weighting and the invalid-quantity denial-before-write case and passed 351/351.

### Evidence limits / controls
- These deterministic offline fixtures do not exhaust malformed/duplicate/cross-project/non-leaf acceptance references, all empty hierarchy shapes, every public caller's canonical grant combinations, partial-write/read-back/rollback, or live Apps Script/Sheets behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** complete negative/incomplete-input coverage for accepted quantity identity, ancestry and leaf-only rules, then begin caller-specific authorization tests only where canonical contracts are explicit. Keep legacy WBS/role gates unresolved and do not advance WP-02 or issue its Exit Audit until all exit evidence is met.

---

## CURRENT SESSION CHECKPOINT — progress-method derived-progress fixtures — 2026-12-20

**Verified branch before this checkpoint:** `4ee68085bc967234dfb5f6d010b256da979464fc`
**Test commit:** `f856afb47fc84937f51e58bec41ff6c33824ec73`
**Exact-commit offline CI:** [GitHub Actions run 50616380192](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50616380192) — SUCCESS; **348 passed / 0 failed / 0 skipped**.

### Work implemented
- Extended `tests/progress_engine_write_allowlist.test.js` with an actual-engine Quantity-Based Accomplishment fixture. It verifies quantity-derived leaf actual progress, Target_Quantity-weighted Activity/Module/Project roll-ups, and preservation of unrelated Activity metadata.
- Added an actual-engine Manually Approved WBS Weights fixture. It verifies the Module's Activity sibling allocation is applied without automatic normalization and the resulting Activity/Module/Project progress values are consistent.
- The first CI attempt identified an incomplete synthetic fixture: Quantity-Based Accomplishment also requires a valid Module Target_Quantity because the Project roll-up weights Modules by target quantity. The fixture was corrected; no application source change was needed. The corrected exact-commit CI run passed 348/348.
- These tests add method coverage to the previously verified default-method and nested Task/Sub-Task write-set fixtures. They remain deterministic offline evidence only.

### Evidence limits / controls
- The fixtures do not exhaust empty or malformed hierarchy cases, Accepted Quantity-Based Accomplishment evidence, Duration-Based Weighting, all ten primary public callers, per-caller grant combinations, partial-write/read-back/rollback, or live Apps Script/Sheets behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** extend actual-engine coverage to Accepted Quantity-Based Accomplishment only with source-backed accepted-quantity fixtures, then Duration-Based Weighting and negative/incomplete-input cases. After method coverage, proceed to caller-specific authorization tests only where the canonical contract is explicit. Preserve legacy WBS/role gates as unresolved; do not promote WP-02 or create its Exit Audit until all exit evidence is met.

---

## CURRENT SESSION CHECKPOINT — nested Task/Sub-Task progress write-set fixture — 2026-12-20

**Source/test commit:** `25109687ead695367e83975e852dff1903782c4b`
**Exact-commit offline CI:** [GitHub Actions run 50613756304](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50613756304) — SUCCESS; **346 passed / 0 failed / 0 skipped**.

### Additional coverage
- Extended `tests/progress_engine_write_allowlist.test.js` with a nested Project → Module → Activity → Task → Sub-Task fixture.
- Verified Activity, Task and Sub-Task input initialization uses only `Reported_Planned_Progress`, `Reported_Actual_Progress` and `Progress_Input_Initialized`.
- Verified derived writes remain limited to `Planned_Progress` / `Actual_Progress` on Activity, Task and Module; the Sub-Task leaf receives only preserved-input initialization in this scenario.
- Confirmed expected Project roll-up and preservation of unrelated Sub-Task metadata.

### Limits / controls
- This extends deterministic offline write-shape coverage; it does not prove all progress methods, all ten public callers, permission combinations, failure/rollback behavior or live TEST acceptance.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** add progress-method fixtures (especially Quantity-Based and Manually Approved WBS Weights) and then caller-specific denial-before-read/write tests only where the current canonical authorization contract is explicit. Keep source-era WBS/role gates unresolved.

---

## CURRENT SESSION CHECKPOINT — derived progress engine write-set fixtures — 2026-12-20

**Verified source/test commit:** `46d3ee5533a1f5668c6dd795b2c0dafba688402f`
**Exact-commit offline CI:** [GitHub Actions run 50613597916](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50613597916) — SUCCESS; **345 passed / 0 failed / 0 skipped**.

### Work implemented
- Added `tests/progress_engine_write_allowlist.test.js`, executing the actual private `recalculateProjectProgressEngine_()` with deterministic in-memory ports and the actual `initializeExecutionProgressInputs_()`, `assertExecutionChildOwnership_()` and `calculateExecutionHierarchyProgress_()` functions.
- The fixture covers a Project → Module → Activity → Task branch and asserts the complete observed write descriptors for this scenario:
  - Activity and Task initialization: `Reported_Planned_Progress`, `Reported_Actual_Progress`, `Progress_Input_Initialized`.
  - Activity, Task and Module derived progress: `Planned_Progress`, `Actual_Progress`.
  - Project aggregate: `Overall_Planned_Progress`, `Overall_Actual_Progress`, `Updated_At`.
- A second fixture confirms an already initialized Activity's reported input snapshots are not rewritten.
- Unrelated Project, Module, Activity and Task metadata is asserted preserved. This is deterministic offline behavior evidence, not live Sheets read-back.

### Evidence limits and controls
- This proves the write shape for the exercised hierarchy scenario only. It does not exhaust every progress method, empty/alternative hierarchy shape, all ten public callers, caller-specific grant combinations, partial-write/rollback behavior or isolated TEST behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** extend the actual-engine fixture matrix across direct Task/Sub-Task nesting and the remaining progress methods, then add deterministic public-caller denial-before-read/write fixtures where current source contracts are explicit. Keep legacy WBS/role gates visibly unresolved rather than inventing canonical equivalents.

---

## CURRENT SESSION CHECKPOINT — progress calculator input isolation — 2026-12-20

**Verified authoritative branch HEAD:** `aec148708f5cc01d5af12379641ddee5194436bb`
**Source implementation:** `e6036731d3ca4de8044d4000e9711ec9ffa21199`
**Regression tests:** `aec148708f5cc01d5af12379641ddee5194436bb`
**Exact-commit offline CI:** [GitHub Actions run 50585050337](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50585050337) — SUCCESS; **343 passed / 0 failed / 0 skipped**.

### Work implemented
- Updated `ExecutionHierarchyProgress.gs` so `calculateExecutionHierarchyProgress_()` clones its Module, Activity, Task and Sub-Task input rows before adding temporary `__CalculatedProgress` metadata. Previously, shallow array copies still shared and mutated caller-owned row objects.
- Added `tests/execution_hierarchy_progress.test.js` covering input immutability, the two-field derived update shape (`Planned_Progress` and `Actual_Progress`), and expected Module/Project roll-up values.
- The first test run exposed a cross-VM array-prototype assertion issue; the test was corrected to normalize the assertion data, and the final exact-commit CI run passed 343/343.
- This is a bounded source-quality and deterministic unit-test tranche. It does **not** prove the complete engine writer allowlist, every public caller's authorization, read-back/rollback safety, or live Apps Script/Sheets behavior.

### Controls retained
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. WP-02 remains ACTIVE — AUDITING.
- The 16-callsite census remains the current source map. Legacy role/WBS gates are not treated as canonical Assignment-scoped grants.
- No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted. No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** add caller-by-caller deterministic behavior fixtures for the 10 primary `recalculateProjectProgressEngine_()` callers, then verify the complete engine field allowlist (including preserved-input initialization), positive grant combinations, denial-before-write and safe partial-write/read-back/rollback. Keep PMS-SEC-025, DEP-127, XWP-063 and TST-SEC-015 open until their full acceptance evidence is met.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-025 derived-progress caller census — 2026-12-20

**Verified live branch HEAD:** `2f74090d06c2c62e539809ba09f6fd6f3a80d268`  
**Last source/test commit:** `afa79906e183f01bd3cbc8176b5a852032262982`  
**Latest complete offline regression:** [GitHub Actions run 50581620311](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50581620311) — SUCCESS; **340 passed / 0 failed / 0 skipped**. The run's head was `c90cc451aeb1a392f54bc8a7e3797f56c6928a4d`; subsequent changes through the current HEAD are documentation-only.

### Work recorded
- Completed a branch-wide static caller census of `recalculateProjectProgressEngine_()` across `Code.gs`, `Database.gs` and `ExecutionHierarchyProgress.gs`.
- Found 16 call expressions in `Code.gs`: 10 primary endpoint paths and 6 rollback/compensation paths. The function definition is in `Database.gs`; no call expression exists in `ExecutionHierarchyProgress.gs`.
- Recorded the current initiating permission/preflight and rollback boundaries for each primary caller in `PMS_SEC_025_DERIVED_PROGRESS_CALLER_CENSUS.md`; added crosswalk §10.55.
- Distinguished explicit canonical gates from source-era `WBS_Schedule` / `Schedule_Activities` and privileged-role gates. No legacy alias or role check was declared equivalent to the target Assignment-scoped grant contract.
- Identified the intended engine write scope: preserved progress-input initialization fields, derived hierarchy progress fields, and Project aggregate progress/timestamp fields. The exhaustive field allowlist remains unverified.

### Evidence limits and current state
- This was a static/documentation-only tranche. No source or test code changed; no new tests were run.
- TST-SEC-015 still covers only explicit `apiRecalculateWeightedProgress()` denial preflights. Positive caller combinations, exact engine write-set, caller-by-caller behavior, partial-write/read-back/rollback and isolated TEST remain outstanding.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. WP-02 remains ACTIVE — AUDITING. No finding, dependency, test, package or gate was closed/promoted.
- No live Apps Script/Sheets, TEST/DEVELOP/Production environment, permission row, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** add deterministic offline behavior fixtures for each primary caller and assert the exact derived-field allowlist, positive grant combinations, denial-before-write, and safe partial-write/rollback behavior. Preserve canonical grant resolver dependencies; do not claim live TEST acceptance or create a passing WP-02 Exit Audit from offline evidence alone.

---

## CURRENT SESSION CHECKPOINT — WP-02 security/authorization reconciliation — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Current branch head:** `9874940faa52d14597aae4b31f2908460c17d5d9`
**Latest exact-head offline CI:** [GitHub Actions run 50578348589](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50578348589) — SUCCESS; **323 passed / 0 failed / 0 skipped**.
**Latest code/test checkpoint:** `b006c2fefbeaaca317cbcb1634a6746f470b8222` (weighted-progress authorization behavior coverage).

### Work completed in this tranche

- Completed source-level Create/Edit/Approve UI action gating for all five Governance groups: Change Management, Action Register, Meetings, Document Control and Quality Management.
- Deliverables/Approvals generic registry forms now expose only non-final submission statuses and clearly state that final decisions require a separate Approve-authorized transition. No approval transition was invented.
- Composite WBS/Schedule CSV export now fails closed before permission lookup or source reads because the current legacy runtime cannot independently resolve all eight canonical Export grants. The UI export control is disabled; other scoped exports remain independently available.
- PMO snapshot capture/read APIs remain deferred under DEC-019 and are VM-tested to deny before lock, spreadsheet, table, metrics or audit access.
- Legacy Role_Permissions bootstrap remains inert and is VM-tested to deny before Script Properties, SpreadsheetApp, table reads or seed calls.
- Public fresh-database bootstrap names are fail-closed stubs. Actual editor-run functions use underscore-suffixed private helpers; VM tests prove the public stubs deny before Script Properties/SpreadsheetApp. The actual Apps Script owner/editor roster and deployed invocation boundary remain unverified.
- Legacy PMS security migration is unconditionally disabled before lock, master database, Drive backup, Script Properties, spreadsheet or write access. No migration was run.
- Project Archive/Restore is disabled before lock, permission, Project read, audit or write until canonical Projects.archive/restore grants exist. Project Register lifecycle controls are disabled; archived-row Edit is disabled.
- Added offline behavior coverage for Change Set seven-domain authorization and denial-before-write, Task/Sub-Task lifecycle audit reason persistence, explicit weighted-progress recalculation grants, deferred PMO snapshot APIs and the migration/bootstrap/export/project-lifecycle fail-closed boundaries.
- Reconciled finding/test traceability: **28 of 30 WP-02 findings now explicitly name registered acceptance scenarios; 2 policy gaps remain unmapped** (PMS-SEC-007 delegated-authoring conflict; PMS-SEC-008 bearer-token lifecycle deferred under DEC-019). All WP-02 acceptance scenarios remain NOT_STARTED.
- Reconciled PMS-SEC-025 / DEP-127 / XWP-063 explicit weighted-progress preflight evidence. Full engine caller census and derived-write allowlist verification remain outstanding.
- WP-01 retrospective exit audit remains **PASS — DESIGN EXIT ONLY** under DEC-029. WP-01 findings, acceptance and dependencies remain open downstream.

### Current package position

- WP-01: design closed; formal exit audit recorded; implementation/acceptance remain open.
- WP-02: **ACTIVE — AUDITING**. No finding, acceptance scenario, dependency or programme gate was closed by this tranche.
- WP-03 through WP-08: pending their assigned receiving work.
- WP-09: remains the final separately authorized live TEST verification and acceptance package.

### Non-negotiable boundaries

No live endpoint, spreadsheet, record, Apps Script runtime, Script Property, Drive backup, permission row, deployment, TEST/DEVELOP/Production environment, migration or deployment action was accessed or changed. No historical data was changed. No paid service was used.

**Next exact action:** continue the branch-wide WP-02 source/contract/test reconciliation without repeating completed mitigations. Resolve PMS-SEC-007 and PMS-SEC-008 only through binding policy decisions; do not infer delegated-authoring or bearer-token lifecycle rules. Continue safe offline evidence where the current contract permits. Keep WP-02 open until all exit criteria are demonstrably met. Before moving to WP-03, create and complete the formal `WP02_EXIT_AUDIT.md` and record its evidence-backed result.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-021 / TST-SEC-023 Progress approval and schedule synchronization — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Verified source/test commit:** `968914a560511f2b9a77da93c37f8e8e26274ad8`
**Backend permission exposure commit:** `d4e7f5a8837eaa3d02c7afcffdc131d85c0d2743`
**UI separation commit:** `9931134f1d63b1df0cd90337c1ea653c3f90cfed`
**Exact-commit offline CI:** [GitHub Actions run 50575687595](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50575687595) — SUCCESS; **310 passed / 0 failed / 0 skipped**.

- Continued WP-02 branch-wide review under PMS-SEC-021. The backend already required Progress.approve for review and Project_Schedule.edit before an approved log could mutate the linked Activity. The ordinary save endpoint rejects direct Approved/Rejected decisions, making the prior ordinary-form approval and sync affordances invalid.
- Corrected `apiGetProgressAndWeeklyReports()` to expose the effective `Project_Schedule.edit` grant as `projectScheduleEdit`.
- Corrected the Progress UI: ordinary save no longer exposes decision statuses or schedule sync; review confirmation is separate from the optional schedule synchronization prompt, which is shown only when Project Schedule Edit is granted. Backend checks remain authoritative.
- Added `tests/progress_log_schedule_authorization.test.js` with VM behavior fixtures covering no-write denial without Project_Schedule.edit, approval-only without Activity/roll-up mutation, dual-grant valid leaf synchronization, foreign/archived and non-leaf denial, rejection without sync, idempotent completed-review replay, ordinary-save approval denial and UI parity.
- Reconciled PMS-SEC-021 and TST-SEC-023 in the Master Audit Register, WP-02 traceability crosswalk §10.31 and Test & Acceptance Register. PMS-SEC-021 remains OPEN; TST-SEC-023 remains NOT_STARTED because isolated TEST, authenticated RPC, real Apps Script/Sheets read-back/rollback and end-to-end acceptance remain outstanding. Offline CI does not prove live runtime behavior.
- WP-02 remains ACTIVE — AUDITING. The five Governance UI action-gating corrections remain complete at source level; PMS-SEC-026/XWP-064 remain OPEN and TST-SEC-016 remains NOT_STARTED pending behavioral and isolated TEST acceptance.
- WP-01 retains its formal **PASS — DESIGN EXIT ONLY** audit under DEC-029. No programme gate or package status was promoted.
- No live endpoint, spreadsheet, record, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed. No paid service was used. WP-09 remains the final separately authorized live TEST verification and acceptance package.

**Next exact action:** continue the WP-02 branch-wide audit from the current authoritative HEAD. Do not repeat PMS-SEC-021 or the five Governance UI corrections. Select the next independently actionable security/permission source gap only after rechecking its current endpoint, UI, test coverage and decision/dependency boundaries. Keep all finding/test/dependency statuses evidence-based. Do not create the WP-02 Exit Audit or advance to WP-03 until all WP-02 exit requirements are actually satisfied.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-026 / XWP-064 Governance UI action parity — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Verified code/test commit:** `508dc0710a02255b530e4f4294be93e875421e27`
**Quality Management source commit:** `92025d7ca77b70a60ae8f3aa2509d32de22298d5`
**Exact-commit offline CI:** [GitHub Actions run 50574867197](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574867197) — SUCCESS; **302 passed / 0 failed / 0 skipped**.

- Completed the branch-wide current-source UI action review for all five Governance groups under PMS-SEC-026 / XWP-064:
  - Change Management: Create, Edit and Approvals Approve separated; exact-commit CI run 50574426302 passed 298/298.
  - Action Register: Action_Register Create and Edit separated; exact-commit CI run 50574487999 passed 299/299.
  - Meetings: Meeting_Management Create, Edit and Approve separated; exact-commit CI run 50574706509 passed 300/300.
  - Document Control: Create, Edit/submit/receipt and Approve/reject separated; exact-commit CI run 50574761436 passed 301/301.
  - Quality Management: Create, Edit and Approve controls separated across inspections, NCRs, Quality Actions and Acceptance; exact-commit CI run 50574867197 passed 302/302.
- Added offline source-contract regression coverage for each correction. The UI controls now match the reviewed backend resource/action gates at source level. No live Apps Script runtime or authenticated rendered grant-combination behavior has been tested.
- Reconciled PMS-SEC-026, XWP-064 and WP-02 crosswalk §§10.26–10.30. PMS-SEC-026 and XWP-064 remain OPEN; TST-SEC-016 remains NOT_STARTED. No acceptance scenario, dependency, finding or programme gate was closed/promoted.
- The retrospective WP-01 formal exit audit is recorded in [WP01_EXIT_AUDIT.md](WP01_EXIT_AUDIT.md): **PASS — DESIGN EXIT ONLY** under DEC-029. All 17 WP-01 finding assignments remain OPEN, 18 acceptance scenarios remain NOT_STARTED and 18 XWP records remain OPEN; downstream implementation/acceptance remain outstanding.
- WP-02 remains ACTIVE — AUDITING. No live endpoint, record, spreadsheet, Apps Script runtime, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed. No paid service was used. WP-09 remains the final separately authorized live TEST verification and acceptance package.

**Next exact action:** continue WP-02 branch-wide finding/dependency/test reconciliation. Do not repeat the five Governance UI action-gating corrections. Select the next independently actionable source gap only after verifying current source, existing tests and dependency/decision boundaries. Keep PMS-SEC-026/XWP-064 open pending TST-SEC-016 and the formal WP-02 Exit Audit. Before moving from WP-02 to WP-03, complete and record that exit audit.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-026 / XWP-064 Action Register UI action parity — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Verified code/test commit:** `21f37cf5122859d941d17a8454b8aaf6d3b5de51`
**Action Register source commit:** `72dd38800c2c9d37d5bc9f43bb75793f6cbcf559`
**Exact-commit offline CI:** [GitHub Actions run 50574487999](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574487999) — SUCCESS; **299 passed / 0 failed / 0 skipped**.

- Continued branch-wide WP-02 review of PMS-SEC-026 / XWP-064 without repeating the completed Meetings and Change Management corrections.
- Current backend contracts were verified: `apiUpsertUnifiedAction()` requires `Action_Register.create` for a new record and `Action_Register.edit` for an update with Action_ID; `apiTransitionUnifiedAction()` requires `Action_Register.edit`.
- Corrected the Action Register UI so new action creation is visible only with Create and status-transition controls are visible only with Edit. The module-level UI gate permits Edit-only users to reach the transition form. Backend authorization remains authoritative.
- Added an offline source-contract regression. Exact-commit GitHub Actions run 50574487999 passed the complete repository suite: **299/299**.
- Reconciled PMS-SEC-026, XWP-064 and WP-02 crosswalk §10.27. The finding and XWP remain OPEN; TST-SEC-016 remains NOT_STARTED. Meetings transition, Document Control and Quality Management still require exact per-operation UI/backend permission review. No acceptance status or gate was promoted.
- Also recorded the preceding Change Management permission correction and successful exact-commit CI run [50574426302](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574426302): **298/298**. The first run for that tranche exposed a stale Meetings source-contract assertion after the shared Admin flag was refactored; the assertion was updated and the subsequent exact-commit run passed.
- WP-01's retrospective formal exit audit is now recorded in [WP01_EXIT_AUDIT.md](WP01_EXIT_AUDIT.md): **PASS — DESIGN EXIT ONLY**, based on binding DEC-029. All 17 WP-01 finding assignments remain OPEN, all 18 acceptance scenarios NOT_STARTED and all 18 cross-WP dependencies OPEN; downstream implementation/acceptance remain outstanding.
- WP-02 remains ACTIVE — AUDITING. No live endpoint, record, spreadsheet, Apps Script runtime, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed. No paid service was used. WP-09 remains the final separately authorized live TEST verification and acceptance package.

**Next exact action:** continue PMS-SEC-026 / XWP-064 by auditing Meetings transition, Document Control and Quality Management forms against each exact backend resource/action contract. Keep PMS-SEC-026, XWP-064 and WP-02 open until the required evidence and exit audit support closure. Before moving from WP-02 to WP-03, complete and record the formal WP-02 Work Package Exit Audit.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-026 / XWP-064 Change Management UI action parity — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Verified starting HEAD:** `2a9c41fb4ba86f5bea145a93cb83324e762e9802`
**UI source commit:** `a2c7fd99f2f9e3481ef5868ab52e83da129410e9`
**Test commit:** `f3b0e624f2f9e3481ef5868ab52e83da129410e9`
**Exact-commit offline CI:** GitHub Actions run [50574312763](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50574312763) — queued at checkpoint; do not claim pass until completed.

- Re-verified the live authoritative branch. Ten commits existed after the previously recorded HEAD `49e60e738d742249cce5644b989a0022988c9405`; comparison showed the changes were the Meetings UI mapping, regression test and tracking evidence, not unrelated source work.
- Continued PMS-SEC-026 / XWP-064 by comparing each Change Management UI operation with its current backend resource/action contract. `apiSaveChangeRequest()` requires `Change_Management.create`; `apiTransitionChangeRequest()` requires `Change_Management.edit` for Submitted/InReview/Withdrawn and `Approvals.approve` for Approved/Rejected.
- Corrected `index.html` so draft creation, non-decision transitions and decision transitions are independently gated by those exact grants. The transition status list exposes only the statuses corresponding to grants held by the authenticated context. Existing backend authorization remains authoritative.
- Added an offline source-contract regression in `tests/security_rpc_target_controls.test.js` for the UI grant mapping and backend action split.
- Reconciled PMS-SEC-026, XWP-064 and WP-02 crosswalk §10.26. The finding and XWP remain OPEN; TST-SEC-016 remains NOT_STARTED. Action Register, Meetings transition, Document Control and Quality Management still require per-operation UI/backend parity review. No acceptance status or gate was promoted.
- No live endpoint, record, spreadsheet, Apps Script runtime, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed. No paid service was used.
- WP-02 remains ACTIVE — AUDITING. WP-01 remains COMPLETE — DESIGN CLOSED under DEC-029; its new formal Work Package Exit Audit is not yet recorded. WP-09 remains reserved for separately authorized live TEST after WP-01 through WP-08 closure.

**Next exact action:** verify run `50574312763` on exact test commit `f3b0e624f2f9e3481ef5868ab52e83da129410e9`. If successful, record the exact test count. Then continue PMS-SEC-026 by auditing and independently gating Action Register, Meetings transitions, Document Control and Quality Management controls against their exact backend resource/action checks. Do not close PMS-SEC-026, XWP-064 or WP-02 from offline source-contract evidence alone. Before any future WP transition, complete and record the formal Work Package Exit Audit.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-026 / XWP-064 Meetings UI permission mapping — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Starting HEAD verified:** `49e60e738d742249cce5644b989a0022988c9405`
**Source commit:** `abc24f966d6beaca8139428b570a8fdec0ec0f03`
**Test commit:** `9d5b02660a75dd6e039022c272a351dd2bd86e12`
**Exact-commit offline CI:** [GitHub Actions run 50573480852](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50573480852) — SUCCESS; **297 passed / 0 failed / 0 skipped**.

- Branch-wide WP-02 review selected the independently actionable Meetings resource mapping mismatch under PMS-SEC-026 / XWP-064. Current backend `apiSaveMeetingRecord()` requires `Meeting_Management.create`, while active `index.html` previously resolved Meetings UI permissions from `Quality_Management`.
- Corrected `renderGovernanceModule_()` so Meetings maps to `Meeting_Management` before the existing Create permission gate. Added an offline source-contract regression that verifies the mapping precedes the gate and meeting form rendering.
- Initial test assertion failed because the test referenced an undefined local `ui`; corrected the test to load `index.html` using the suite's existing `read()` helper. Exact-commit full repository CI then passed 297/297.
- Reconciled PMS-SEC-026, XWP-064 and WP-02 crosswalk section 10.25. Finding and XWP remain OPEN; TST-SEC-016 remains NOT_STARTED. Other Governance Create/Edit/Approve UI parity issues and isolated TEST acceptance remain outstanding.
- No live endpoint, record, spreadsheet, Apps Script runtime or environment was accessed; no historical data changed; no paid service used. WP-02 remains ACTIVE — AUDITING; WP-09 remains reserved for final authorized live TEST after WP-01 through WP-08 closure.

**Next exact action:** continue WP-02 source/test/dependency reconciliation. For PMS-SEC-026, audit remaining Governance forms against exact backend resource/action contracts; do not treat this single Meetings mapping correction as full UI parity or finding closure.

---

## CURRENT SESSION CHECKPOINT — PMS-API-006 / XWP-039 Boolean contract reconciliation — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Source commit:** `843b6027b9aee435977640c3dcd875c8f78ae319`
**Test commit:** `cb4fd5d98553fec7854af24d5f90e2096ad5a09a`
**Exact-commit offline CI:** [GitHub Actions run 50573206964](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50573206964) — SUCCESS; **296 passed / 0 failed / 0 skipped** on exact test commit `cb4fd5d98553fec7854af24d5f90e2096ad5a09a`.

- Re-verified branch head after prior PMS-SEC-007 work and re-read the current continuation/control/decision/work-package/handoff and WP-02 audit/test/dependency/XWP registers.
- Current source already contains direct writer Boolean guards in `apiArchiveProject()`, `apiSetWbsRecordArchived()`, `apiArchiveExecutionRecord()` and `apiReviewProgressLog()`; each rejects non-Boolean values before lock acquisition. Did not duplicate or rewrite these existing guards.
- Found and fixed one remaining request-schema mismatch: `API_V2_REQUEST_SCHEMAS_.apiReviewProgressLog` declared `applyToSchedule` optional and nullable although the writer requires an actual Boolean. It is now required and non-null.
- Added offline regression coverage for all four writer guards, their request schema Boolean requirements and dispatcher validation path.
- Reconciled PMS-API-006 and XWP-039 evidence; both remain OPEN. TST-API-004 remains NOT_STARTED pending behavioral true/false and invalid string/number/null/object checks through direct authenticated RPC, legacy `apiDispatch` and `apiDispatchV2`, with proof of no side effects.
- No endpoint, audit row, Apps Script runtime, spreadsheet or environment was accessed. No historical data changed. No paid service used. WP-02 remains ACTIVE — AUDITING; WP-09 remains reserved for final authorized live TEST after WP-01 through WP-08 closure.

**Next exact action:** verify Actions run `50573206964` for exact test commit `cb4fd5d98553fec7854af24d5f90e2096ad5a09a`; record pass/fail and test count. Continue WP-02 branch-wide audit without duplicating existing mitigations.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-007 Progress Log attribution mitigation — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Source commit:** `e28ac9256cdb40fcff53c73ecaa0f2d9996d6c6b`
**Test commit:** `de45a524be4ef301dd0a090289aa999ed817c227`
**Exact-commit offline CI:** [GitHub Actions run 50572280307](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50572280307) — SUCCESS; **295 passed / 0 failed / 0 skipped** on exact test commit `de45a524be4ef301dd0a090289aa999ed817c227`.

- Re-read live branch HEAD `663404f23edfae20b826c9005b15145f35e81886` and current WP-02 audit/test/dependency/XWP/decision evidence before selecting this item. This is not a duplicate implementation of existing work.
- Corrected `apiSaveProgressLog()`: new author display snapshots come from the authenticated actor; ordinary updates preserve existing snapshots; payload `Submitted_By`, `Submitted_By_Email` and `Approved_By` are ignored; generic save cannot create/change Approved/Rejected decisions and must use the controlled review endpoint.
- Corrected `apiReviewProgressLog()`: `Approved_By` is stamped from the authenticated reviewer only for Approved and is blank for Rejected.
- Added two source-contract regressions in `tests/security_rpc_target_controls.test.js`.
- Reconciled PMS-SEC-007 and XWP-012. Finding remains DESIGN_REQUIRED; XWP-012 remains OPEN; TST-REF-011 remains NOT_STARTED. This does not complete the finding.
- Remaining schema boundary: Team Member edit ownership still relies on legacy email snapshots because no approved physical `Submitted_By_User_ID` field exists. Do not add a physical field or infer historical email-to-User_ID mappings before canonical target-field approval.
- Remaining policy conflict: PMS-SEC-007's no-delegation baseline conflicts with TST-REF-011's delegated-authoring expected result. Do not implement delegation until a binding decision resolves the contradiction.
- No Progress Log, Activity, permission or audit row was accessed; no live endpoint, Apps Script runtime, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was invoked; no paid service was used. WP-02 remains ACTIVE — AUDITING; WP-09 remains reserved for authorized live TEST after WP-01 through WP-08 closure.

**Next exact action:** verify exact-commit run `50572280307`; if successful, record its full test count. Continue WP-02 branch-wide reconciliation without treating this mitigation as closure. Keep stable User_ID ownership and delegated-authoring policy blocked pending schema/decision authority.

---

## CURRENT SESSION CHECKPOINT — PMS-API-008 durable idempotency Project scope reconciliation — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Verified starting HEAD:** `8f276c36b198cd6c7795bca79d18bb1562af03ba`
**Test commit:** `e2ccf77f6453a943ecb7d9b5f7d33a0214c92c0a`
**Exact-commit offline CI:** [GitHub Actions run 50572063575](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50572063575) — SUCCESS; **293 passed / 0 failed / 0 skipped**.

- Branch-wide re-read found PMS-API-008's reported source gap was already corrected: `Security.gs` `idempotencyProjectScope_()` maps `apiArchiveExecutionRecord` to zero-based argument index 2. `dispatchIdempotentMutationV2_()` consumes the derived Project_ID, includes it in the actor/endpoint/Project/key Scope_Key digest, stores it in the IN_PROGRESS ledger row, includes it in reservation identity and verifies the reservation after-image before invoking the business endpoint.
- The previous offline test asserted only that the positional index mapping existed. Strengthened it to assert the full mapping-to-dispatch-to-Scope_Key-to-ledger-reservation path, including read-back verification.
- Reconciled PMS-API-008 in `MASTER_AUDIT_REGISTER.csv`, DEP-105 in `DEPENDENCY_REGISTER.csv`, XWP-013 in `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` and the WP-02 crosswalk. The finding row now explicitly maps to TST-SEC-008; the crosswalk finding-level explicit scenario count is 12/30, with 18/30 still unmapped.
- PMS-API-008 remains OPEN; TST-SEC-008 remains NOT_STARTED. Offline source-contract evidence does not prove two-Project runtime isolation, same-scope payload conflict behavior, current permission/assignment revocation and regrant, cached response non-disclosure or exactly-once mutation in isolated TEST.
- Rechecked the adjacent composite schedule export finding PMS-SEC-016. Current `apiExportScopedDatasetCsv()` still authorizes the nine schedule table groups using one legacy `WBS_Schedule.export` check. The required eight canonical Export grants and atomic preflight depend on the approved WP-03 canonical permission resolver; do not add canonical resource keys or infer legacy grants before that contract is implemented.
- Prior branch-wide corrections remain intact: PMS-SEC-014 archived Project ordinary-update guard is source-protected; PMS-SEC-013 completed replay reauthorization uses endpoint-specific policy; PMS-SEC-018 legacy permission bootstrap remains disabled; PMS-AUD-003 archive/restore reason is persisted; PMS-SEC-020 generic final approval outcome changes are blocked. All associated findings/scenarios remain open/not started pending full acceptance.
- No live endpoint, API_Request_Ledger row, spreadsheet, Apps Script runtime, Script Property, migration, deployment, TEST/DEVELOP/Production environment or paid service was accessed or changed. Zero additional operating cost remains binding. WP-02 remains ACTIVE — AUDITING; WP-09 remains reserved for separately authorized live TEST after WP-01 through WP-08 closure.

**Next exact action:** continue branch-wide WP-02 finding/dependency/test reconciliation. Do not repeat the corrected positional scope mapping. Keep PMS-SEC-016 blocked on WP-03 canonical grant implementation; select the next independently actionable source issue only where the approved contract is sufficient.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-014 archived Project metadata update guard reconciliation — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Source/test evidence:** existing `Code.gs` `apiUpdateProject()` archived-state guard; regression added in `tests/security_rpc_target_controls.test.js` commit `92b1a266fdd8548a116b0aa51ee3d3470b31cb80`.
**Exact-commit offline CI:** [GitHub Actions run 50571847222](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50571847222) — SUCCESS; **293 passed / 0 failed / 0 skipped** on test commit `92b1a266fdd8548a116b0aa51ee3d3470b31cb80`.

- Branch-wide review reconfirmed HEAD `9aa5d21b56fa0b5648541f00fd6850c74efb8f69` before this tranche and inspected the complete 151-entry repository tree, all 25 root Apps Script source files, all 20 repository test files and the current WP-02 audit/test/dependency/cross-package registers.
- Existing branch work was reused: the archived Project ordinary-update guard was already present. `apiUpdateProject()` loads the persisted Project, rejects `isProjectArchived_(existing)`, and does so before `saveRecordAndAuditUnderLock_()`. The prior PMS-SEC-014 finding text and XWP-052 evidence incorrectly said this guard was absent.
- Added an offline source-contract regression asserting persisted-row lookup → archived-state denial → save/audit writer ordering.
- Reconciled the PMS-SEC-014 Master Audit finding and XWP-052 current evidence. No finding, scenario, dependency or gate was closed/promoted. PMS-SEC-014 remains OPEN; TST-SEC-009 remains NOT_STARTED.
- This correction is narrow. `apiArchiveProject()` still uses `Projects.edit` for both archive and restore; canonical independent `Projects.archive` / `Projects.restore` authorization and Project Register effective-action UI parity remain outstanding under DEC-013. Do not infer or migrate lifecycle grants.
- The current branch also confirms PMS-SEC-007 remains blocked by the conflict between the no-delegation baseline in its finding and delegated-authoring language in TST-REF-011. Do not change either contract without a binding decision. PMS-SEC-019 remains blocked on public bootstrap invocation boundary/Script Properties ordering; PMS-SEC-022 remains blocked pending the WP-03 canonical lifecycle action contract.
- Latest branch-wide CI before this tranche: HEAD `9aa5d21b56fa0b5648541f00fd6850c74efb8f69`, Actions run `50571462019`, SUCCESS. The new source/test commit requires its own exact-commit CI result.
- No live endpoint, Apps Script runtime, spreadsheet, permission row, Script Property, migration, deployment, TEST/DEVELOP/Production environment or paid service was accessed or changed. Zero additional operating cost remains binding. WP-02 remains ACTIVE — AUDITING; WP-09 remains reserved for separately authorized live TEST after WP-01 through WP-08 closure.

**Next exact action:** verify the new exact-commit offline CI; continue WP-02 branch-wide reconciliation without repeating existing source fixes. Keep PMS-SEC-007 policy conflict and PMS-SEC-019/PMS-SEC-022 authorization blockers explicit; select the next source correction only where the binding contract supports it.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-020 generic approval outcome transition blocked — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Source commit:** `163bfcfd8fca5f103ea655fd1ff909e4e0537797`
**Test commit:** `ace384df2d44585000d08db8475e538bfad4e85a`
**Exact-commit offline CI:** [GitHub Actions run 50571396468](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50571396468) — SUCCESS; **292 passed / 0 failed / 0 skipped**.

- Re-verified the live branch and read the required continuation/control/decision/work-package/handoff/audit/dependency/implementation-entry documents before continuing. No unverified previous local state was assumed.
- PMS-SEC-020: `apiSaveProjectControlRecord()` now blocks generic Create/Edit requests that create a Deliverables or Approvals record with a final `Approval_Status`, change a non-final status to a final outcome, or change an existing final outcome to another status. The guard executes after Project/record ownership validation and before the generic write. Unchanged final status remains allowed during unrelated metadata edits.
- Final outcome sets are explicitly aligned to the current registry forms: Deliverables = Approved, Approved with Comments, Rejected; Approvals = Approved, Approved with Conditions, Rejected.
- This is a fail-closed mitigation only. Dedicated resource-specific Approve transition endpoints and their approved state/actor/reason/audit/idempotency contract remain outstanding. No approval decision was executed. PMS-SEC-020 remains OPEN; TST-SEC-022 remains NOT_STARTED.
- Added an offline source-contract regression in `tests/security_rpc_target_controls.test.js`. Exact-commit Actions run 50571396468 passed the complete repository suite: **292/292**.
- PMS-SEC-018 and PMS-AUD-003 source mitigations remain in place and their findings/scenarios remain OPEN/NOT_STARTED pending behavioral and isolated TEST acceptance.
- PMS-SEC-022 remains blocked from implementation against the current permission contract: separate `archive`/`restore` actions are not yet in the seven-action legacy permission schema. Do not infer them from Edit or invent/migrate grants. Reconcile the canonical target permission dictionary in WP-03 before implementing lifecycle authorization.
- PMS-SEC-019 remains blocked for live bootstrap: the TEST convenience wrapper reads Script Properties before the shared identity guard, and actual Apps Script editor-only invocation boundary/owner roster/deployment mode are not verified. Do not invoke either bootstrap wrapper or access live Script Properties/Sheets.
- WP-02 remains **ACTIVE — AUDITING**. No finding, acceptance scenario, dependency, XWP, package gate or programme gate was closed/promoted. WP-09 remains reserved for separately authorized live TEST verification after WP-01 through WP-08 closure.
- No live endpoint, record, permission row, Apps Script runtime, spreadsheet, Script Property, migration, deployment, TEST/DEVELOP/Production environment or paid service was accessed or changed. Zero additional operating cost remains binding.

**Next exact action:** continue WP-02 source/test/XWP reconciliation. Prioritize PMS-SEC-022 only after WP-03 approves and versions the canonical Archive/Restore action contract; otherwise select the next independently actionable finding whose existing contract supports a safe source correction. Preserve the unresolved bootstrap and isolated TEST boundaries.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-018 and PMS-AUD-003 source corrections — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**PMS-SEC-018 source/test commits:** `1d736a847316bc03a412d34298743d87770126f2` / `5b9b5a36796feec5e3fe60d3995d2e7213136124`
**PMS-AUD-003 source/test commits:** `8d6325bfe65b2ccff822ccffcdb649be1ea94096` / `3b580fb90cd5fb8ea5f3a758278484f75cd35217`
**Exact-commit offline CI:** [GitHub Actions run 50570848046](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50570848046) — SUCCESS; **291 passed / 0 failed / 0 skipped**.

- PMS-SEC-018: the legacy public `initializeDefaultRolePermissions()` entry point is an inert fail-closed compatibility stub. It throws before PropertiesService, SpreadsheetApp, database binding, permission-table reads or legacy seed/write helpers. The approved canonical permission mapping and controlled/auditable bootstrap remain outstanding; PMS-SEC-018 stays OPEN and TST-SEC-020 stays NOT_STARTED.
- PMS-AUD-003: `apiArchiveExecutionRecord()` now rejects a missing, blank or non-string reason before acquiring the lock or reading/mutating records. It passes the trimmed supplied reason to `saveRecordAndAuditUnderLock_()`, which persists it in `Audit_Logs.Reason_For_Change`; the Action field remains the distinct ARCHIVE_/RESTORE_ action. Added an offline source-contract regression.
- No arbitrary maximum reason length was introduced because the current approved audit-field contract contains no supported length limit. If a maximum is required, define it through the receiving contract before implementation. PMS-AUD-003 remains OPEN and TST-SEC-013 remains NOT_STARTED pending behavioral/read-back, replay and rollback acceptance.
- The complete repository Node.js offline regression passed **291/291** on test commit `3b580fb90cd5fb8ea5f3a758278484f75cd35217`. This does not prove live Apps Script/Sheets behavior or isolated TEST acceptance.
- WP-02 remains **ACTIVE — AUDITING**. No finding, acceptance scenario, dependency, XWP, package gate or programme gate was closed/promoted. WP-09 remains reserved for separately authorized live TEST verification after WP-01 through WP-08 closure.
- No live Apps Script runtime, spreadsheet, permission row, Script Property, migration, deployment, TEST/DEVELOP/Production environment or paid service was accessed or changed. Zero additional operating cost remains binding.

**Next exact action:** continue WP-02 branch-wide finding/test/XWP reconciliation and inspect the remaining independently actionable source gaps; preserve all unresolved policy, schema, owner/editor and isolated TEST boundaries.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-018 legacy Role_Permissions bootstrap disabled — 2026-12-20

**Authoritative branch:** `modernization/control-baseline`
**Source commit:** `1d736a847316bc03a412d34298743d87770126f2`
**Test commit:** `5b9b5a36796feec5e3fe60d3995d2e7213136124`
**Exact-commit offline CI:** [GitHub Actions run 50570582385](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50570582385) — SUCCESS; **290 passed / 0 failed / 0 skipped**.

- Re-verified the live branch after the prior documentation checkpoint; it had advanced 13 commits beyond source/test checkpoint `9417e3a11dd2e1c2dfc4c35e5ebca076d5ea0a9f`. The intervening commits were documentation-only; no newer source correction was found for PMS-SEC-018.
- Disabled the legacy public `initializeDefaultRolePermissions()` entry point. It now fails closed immediately, before PropertiesService, SpreadsheetApp, database binding, permission-table reads, or calls to `seedDefaultPermissions_()`.
- Added an offline source-contract regression proving the function cannot reach storage or seed/write helpers. The exact test commit passed the complete repository Node.js offline suite: **290/290**.
- PMS-SEC-018 remains **OPEN**. The inert entry point prevents the identified direct bootstrap mutation, but the finding still requires approved canonical permission mapping, controlled/auditable bootstrap design, deployment/owner-boundary review and isolated TEST acceptance. No permission row was read, created, updated or deleted.
- WP-02 remains **ACTIVE — AUDITING**. No finding, acceptance scenario, dependency, XWP, package gate or programme gate was closed/promoted. WP-09 remains reserved for separately authorized live TEST verification after WP-01 through WP-08 closure.
- No Apps Script runtime, spreadsheet, Script Property, migration, deployment, TEST/DEVELOP/Production environment or paid service was accessed or changed. Zero additional operating cost remains binding.

**Next exact action:** continue WP-02 branch-wide finding/test/XWP reconciliation; select the next correction only where a binding contract supports it. Keep the legacy permission seed disabled until the canonical permission and authorized TEST migration contracts are complete.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-012 presentation bearer-token redaction reconciliation — 2026-12-19

**Verified source/test HEAD:** `9417e3a11dd2e1c2dfc4c35e5ebca076d5ea0a9f`.
**Exact-HEAD offline CI:** [GitHub Actions run 50485147188](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50485147188) — SUCCESS; **289 passed / 0 failed / 0 skipped**.

- Reconciled PMS-SEC-012 against current source. `apiGetPresentationScopeOptions()` returns only non-sensitive deck metadata and omits `Share_Token` and `shareUrl`; its existing offline test checks source View grants and absence of bearer fields.
- Client Presentation generation/publication and bearer-token management remain deferred under DEC-019. No token was read, issued, rotated, revoked or exposed through a live endpoint.
- PMS-SEC-012 remains OPEN; TST-SEC-007 remains NOT_STARTED pending behavioral and isolated TEST verification. Keep the metadata response redacted and do not implement token management while DEC-019 defers it.
- PMS-SEC-011 remains CRITICAL/OPEN after removal of the public migration wrapper; the private migration still lacks approved owner/editor identity and isolated TEST target guards.
- PMS-SEC-013 remains OPEN after current replay reauthorization was reconciled; TST-SEC-008 still requires full behavioral/isolated TEST acceptance.
- WP-02 remains ACTIVE — AUDITING. No live endpoint, spreadsheet, Script Property, migration, deployment or environment was accessed or changed. No acceptance or package gate was promoted. Zero additional operating cost remains binding.

**Next exact action:** continue WP-02 branch-wide source/test/audit reconciliation and select the next correction only when supported by an approved contract. Preserve all deferred DEC-019 and live TEST boundaries.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-011 public migration wrapper removal — 2026-12-19

**Verified source/test HEAD:** `9417e3a11dd2e1c2dfc4c35e5ebca076d5ea0a9f`.
**Exact-HEAD offline CI:** [GitHub Actions run 50485147188](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50485147188) — SUCCESS; **289 passed / 0 failed / 0 skipped**.

- Removed the public top-level `runPMSecurityMigration()` wrapper from `Database.gs`. The private `runPMSecurityMigration_()` implementation remains; the removed public wrapper was not in `PMS_API_ALLOWLIST_`.
- Added an offline source-contract regression proving the public wrapper is absent and the private implementation remains. The first test revision used an over-escaped regular expression and failed; it was replaced with direct source-string assertions. The corrected exact-HEAD full suite passed 289/289.
- PMS-SEC-011 remains CRITICAL and OPEN; TST-SEC-006 remains NOT_STARTED. This removes the direct browser-callable wrapper only. The private migration implementation still uses `getMasterSpreadsheet_()` and does not yet have an approved explicit owner/editor identity boundary or isolated TEST target guard. Do not invoke it or access Script Properties/spreadsheets until those controls are approved and verified.
- PMS-SEC-013 source reauthorization is reconciled in the audit register/crosswalk; it remains OPEN pending TST-SEC-008 behavioral and isolated TEST acceptance.
- No migration, backup, Script Property read/write, spreadsheet access, deployment or live environment operation occurred. No test/acceptance, dependency, package or WP-02 gate was promoted.
- WP-02 remains ACTIVE — AUDITING; WP-09 remains reserved for live TEST verification/acceptance after WP-01 through WP-08. Zero additional operating cost remains binding.

**Next exact action:** continue WP-02 branch-wide audit and select the next finding only where a source correction is supported by an approved contract. Preserve the owner/editor and TEST-target blocker for migration; do not run the private migration implementation.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-013 completed idempotent replay reauthorization reconciliation — 2026-12-19

**Verified authoritative branch HEAD before this documentation tranche:** `781e1d6637ee089924e4b8d758e15a8c90616f69`.
**Exact-HEAD offline CI:** [GitHub Actions run 50484729078](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50484729078) — SUCCESS; **288 passed / 0 failed / 0 skipped**. This is offline repository regression only, not live Apps Script/Sheets or isolated TEST acceptance.

- Re-verified the current branch, continuation instructions and WP-02 evidence. Branch-wide source review found that PMS-SEC-013's original completed-replay disclosure path has already been corrected in current `Security.gs`; the audit register/crosswalk had not reflected that implementation evidence.
- `authorizeCompletedIdempotencyReplay_()` now fails closed unless the endpoint has an explicit APPROVED endpoint-specific replay policy. Before exposing stored `Response_JSON`, it refreshes Auth_Sessions, Users, Role_Permissions and Project_Assignments; rebuilds the authenticated caller context; verifies the exact original actor; and invokes the endpoint-specific current permission, Project assignment, record ownership/state and response-disclosure checks.
- The completed replay path invokes this authorization before parsing/returning the stored response and does not re-run the mutation. Endpoints without an approved replay policy remain withheld for reconciliation rather than replayed.
- Existing offline tests in `tests/security_rpc_ingress_contract.test.js` cover explicit policy registration/fail-closed behavior, reauthorization before response parsing, no mutation re-execution, current permission/assignment checks, and denial after Project assignment revocation. Existing record-policy tests also cover foreign ownership, archived records and stale status. Full exact-HEAD offline regression passed 288/288.
- PMS-SEC-013 remains **OPEN**; TST-SEC-008 remains **NOT_STARTED** for full behavioral and isolated TEST acceptance across all eligible endpoints, permission-revocation variants, actor/project/endpoint/payload conflicts, regrant and retention boundaries. Source and offline tests do not prove live Apps Script/Sheets behavior.
- No source/test code, permission row, spreadsheet, Script Property, deployment, migration or live environment was changed. No API was dispatched and no replay was attempted. No acceptance, dependency, package or WP-02 gate was promoted.
- Other deferred boundaries remain: PMS-SEC-018 bootstrap owner/editor identity; PMS-SEC-020 Deliverables/Approvals transition contract; PMS-SEC-022 Archive/Restore schema and role mapping; and PMS-SEC-009 actual TEST permission-row verification.
- WP-02 remains **ACTIVE — AUDITING**. WP-09 remains reserved for live TEST verification/validation/acceptance after WP-01 through WP-08. Zero additional operating cost and no live-environment activity without separate authorization remain binding.

**Next exact action:** continue branch-wide WP-02 finding/test/XWP reconciliation; inspect the next unresolved finding for an independently implementable correction supported by a binding decision. Preserve all endpoint-specific replay policies and do not treat offline evidence as acceptance.

---

## CURRENT SESSION CHECKPOINT — Role_Permissions identity integrity correction — 2026-12-19

**Verified source/test HEAD:** `206258765e09e1e79d4339e9b1fdc1f0236276e7`.
**Exact-HEAD offline CI:** [GitHub Actions run 50484619221](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50484619221) — SUCCESS; **286 passed / 0 failed / 0 skipped**. This is offline regression evidence, not live permission-data validation or TEST acceptance.

- Re-verified authoritative branch `modernization/control-baseline`; source/test change addresses PMS-SEC-009.
- Added `assertRolePermissionIdentityIntegrity_()` in `Security.gs`. It rejects blank/unknown Role_Name, blank/unknown Module_Name and duplicate normalized Role_Name + Module_Name identities without choosing a last row.
- `getEffectiveRolePermissions_()` now validates the matrix before building effective grants. `seedDefaultPermissions_()` validates all existing rows before any insert/update. `applyManagementViewAllPagesPolicy_()` also preflights the complete identity set before applying its plan. Existing conflicting rows are not deleted or rewritten; the operation fails closed for review.
- Added deterministic Node tests for valid, duplicate-normalized, blank, unknown-role and unknown-resource identities, plus preflight-before-write source contracts. Full offline suite passed 286/286.
- PMS-SEC-009 remains OPEN pending verification against actual approved TEST permission rows, negative-path behavioral acceptance and explicit disposition of any existing malformed rows. No permission row or live database was read or changed.
- PMS-SEC-020 remains OPEN pending the entity-specific Deliverables/Approvals transition contract. PMS-SEC-022 remains constrained by the canonical Archive/Restore permission-field/schema extension and explicit role mapping; do not translate Edit grants or change live rows. PMS-SEC-018 bootstrap owner/editor identity remains unresolved.
- WP-02 remains ACTIVE — AUDITING. No finding, test, dependency, package gate or acceptance status was closed/promoted. No live endpoint, spreadsheet, permission row, Script Property, deployment, bootstrap, migration, TEST/DEVELOP/Production environment or paid service was accessed or changed.

**Next exact action:** continue WP-02 branch-wide audit. Prioritize only security corrections supported by binding contracts; preserve unresolved permission migration, bootstrap and lifecycle action boundaries. Reverify the live branch before further edits.

---

## CURRENT SESSION CHECKPOINT — direct RPC Boolean validation and PMS-SEC-020 transition boundary — 2026-12-19

**Verified source/test HEAD:** `3a5524fdb4334e51635766267a4132f8b98af5af`.
**Exact-HEAD offline CI:** [GitHub Actions run 50483445240](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50483445240) — SUCCESS; **286 passed / 0 failed / 0 skipped**. Offline Node regression only; not live Apps Script/Sheets behavioral acceptance.

- Re-verified `modernization/control-baseline` and the prior approval-stage checkpoint. WP-02 remains ACTIVE — AUDITING; WP-01 remains COMPLETE — DESIGN CLOSED. WP-09 remains reserved for live TEST verification and acceptance after WP-01 through WP-08.
- PMS-API-006 source correction: `apiArchiveProject`, `apiSetWbsRecordArchived`, and `apiArchiveExecutionRecord` now reject non-Boolean `archiveFlag` values before lock acquisition. `apiReviewProgressLog` now similarly rejects non-Boolean `applyToSchedule`. The active UI already passes Boolean values to these calls. Added a source-contract regression covering all four guards. TST-API-004 and PMS-API-006 remain OPEN pending full direct-call/dispatcher behavioral acceptance and review of all affected paths; this is not a finding closure.
- A first source-contract test revision failed because its regex assertion was over-specific; the assertion was corrected. The exact final source/test HEAD above passed all 286 offline tests.
- PMS-SEC-020 remains OPEN. The shared Project Controls writer still combines full-payload Create/Edit with approval outcome fields. Existing decisions require preserving distinct historical status vocabularies, but no approved Deliverables/Approvals transition matrix, initial-state rule, decision-only field allowlist, reason/evidence requirement or actor/time persistence contract was found. Do not guess these rules or implement a superficial Approve check. TST-SEC-022 remains NOT_STARTED.
- No live endpoint, spreadsheet, permission row, Script Property, deployment, bootstrap, migration, TEST/DEVELOP/Production environment or paid service was accessed or changed. No acceptance, dependency, package or gate was promoted.

**Next exact action:** continue WP-02 branch-wide evidence reconciliation. Keep PMS-SEC-020 blocked on its explicit receiving contract; proceed to the next independently actionable security finding only where the source contract is clear. Preserve the zero-cost and no-live-environment boundaries.

---

# AUTHORITATIVE CURRENT SESSION CHECKPOINT — approval-stage Create/Edit/Approve correction — 2026-12-19

**Repository/branch:** `ruffledel20-blip/PMS-VRY` / `modernization/control-baseline`. Re-verify live branch HEAD and branch-wide work before the next operation.

- `Governance.gs` `apiRecordChangeApproval()` now selects `Approvals.create` for a new Pending stage, `Approvals.edit` for an existing Pending stage update/delegation, and `Approvals.approve` for a decision on an existing Pending stage. New stages cannot be created directly in Approved/Rejected/Skipped state.
- The Change Management stage form derives Pending and decision options from the caller's Approvals grants, not `Change_Management.create`. Administrator Skip reason is submitted.
- Existing requester-versus-approver self-decision guard remains in force.
- Added backend and UI source-contract tests. Complete offline Node.js repository regression passed on exact source/test commit `67ae525029e71633cadf4c97629539076eb785df` in [Actions run 50482594777](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50482594777).
- PMS-SEC-026 remains OPEN; TST-SEC-016 remains NOT_STARTED. Broader Governance form/action parity and isolated TEST behavioral acceptance remain outstanding. Do not promote WP-02 or acceptance.
- DEP-102 legacy preflight contract remains proposed and unapproved; do not implement its validator until the seven policy decisions are reviewed.
- No live endpoint, spreadsheet, permission row, deployment, credential, TEST/DEVELOP/Production environment or bootstrap function was accessed or changed.

**Next exact action:** continue WP-02 branch-wide finding/test/XWP reconciliation and identify the next independently implementable correction supported by binding decisions. Keep all outstanding policy and cross-package gates explicit.

---

# AUTHORITATIVE CURRENT SESSION CHECKPOINT — change requester approval segregation source correction — 2026-12-19

**Repository/branch:** `ruffledel20-blip/PMS-VRY` / `modernization/control-baseline`. Re-verify live branch HEAD and branch-wide work before the next operation.

- Corrected `Governance.gs` `apiRecordChangeApproval()`: Approved/Rejected decisions now compare authenticated actor identity with the persisted parent Change Request `Requested_By`; blank requester or actor identity fails closed; self-decision is rejected before stage persistence. Administrator Skip remains a separate reason-required path.
- Added a source-contract regression in `tests/security_rpc_target_controls.test.js`.
- GitHub Actions run [50482216721](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50482216721) passed the complete repository offline Node.js test suite on exact source/test commit `eae1c62561a10e35b4ab9154f92a21e130ef1194`.
- PMS-SEC-026 remains OPEN. Stage Create/Edit/Approve separation, UI action parity, behavioral acceptance and isolated TEST evidence remain outstanding. Do not promote linked acceptance status or WP-02 gate.
- No live endpoint, spreadsheet, permission row, deployment, credential, TEST/DEVELOP/Production environment or bootstrap function was accessed or changed.
- Existing DEP-102 legacy preflight contract remains proposed and unapproved; do not implement its validator until its seven policy decisions are reviewed.

**Next exact action:** continue WP-02 source/test/XWP reconciliation and select the next independently implementable correction supported by binding contracts; preserve policy and cross-package blockers.

---

# AUTHORITATIVE CURRENT SESSION CHECKPOINT — WP-02 legacy preflight input contract proposal — 2026-12-19

**Repository/branch:** `ruffledel20-blip/PMS-VRY` / `modernization/control-baseline`. Re-verify live branch HEAD and branch-wide changes before the next operation; do not rely on older SHAs below.

- Added `docs/modernization/WP02_LEGACY_PERMISSION_PREFLIGHT_INPUT_CONTRACT_V1.md` as a **PROPOSED — DESIGN REVIEW REQUIRED** contract. It is not an approved authorization or migration policy.
- The proposal pins the reviewed legacy source shape (10 exact ordered headers, 7 roles, 27 resources, 7 actions); proposes no aliases; preserves unresolved legacy resource/action applicability rather than reusing the target 28×9 matrix; defines a typed frozen-snapshot envelope and deterministic SHA-256 serialization; specifies stable diagnostics and Administrator rows as diagnostic-only; and keeps migration readiness BLOCKED while applicability is unresolved.
- The proposal's seven decisions in section 9 require review. Do not implement a validator, use proposed alias semantics, or treat any legacy TRUE flag as a grant until the contract is approved or amended.
- DEP-102 remains OPEN; WP-02 remains ACTIVE — AUDITING. No finding/test/XWP/dependency/package/gate was promoted. No source/test code, spreadsheet, permission row, Script Property, deployment, migration or live environment was changed; no bootstrap/seed function was invoked.
- Existing PMS-SEC-019 / TST-SEC-021 bootstrap issue remains unresolved: both public wrappers exist and the TEST wrapper reads Script Properties before the shared identity guard. Do not invoke either wrapper.

**Next exact action:** review the seven v1 proposal decisions with the project owner. Once approved, implement the isolated pure validator and deterministic golden-vector Node tests; keep legacy applicability unresolved until a separate evidence-backed registry is approved. No Sheets integration, seed/migration/bootstrap execution, live TEST or Production activity. Preserve zero additional cost and historical data/IDs.

---

## CURRENT SESSION CHECKPOINT — WP-02 bootstrap register and acceptance wording reconciliation — 2026-12-19

**Verified branch HEAD before this documentation-only tranche:** `454955d2f29865ce1329f697a507e8d13fa62fc0`.
**Existing source/test regression evidence:** [GitHub Actions run 50478272106](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50478272106) passed 282/282 on source/test HEAD `6df9acb07f2f0bc9e299fee6ff342d139b578ac3`. No tests were rerun for these documentation-only edits; this does not establish live Apps Script/Sheets acceptance.

- Reconciled PMS-SEC-019's Master Audit Register affected-component, current-source evidence, recommendation and acceptance text with current source: one public fresh-database initializer remains; the legacy allowlist initializer is retired and non-executable.
- Reconciled TST-SEC-021 wording to test the single surviving fresh-database bootstrap contract, absence of the executable legacy initializer, the actual owner/editor invocation boundary and the separately verified fresh TEST target. The prior wording incorrectly expected two distinct bootstrap entry points.
- Preserved PMS-SEC-019 = OPEN and TST-SEC-021 = NOT_STARTED. No finding/test/XWP/dependency/package/gate status was promoted.
- The surviving function remains public at Apps Script global scope. Source assertions do not prove editor-only invocation or direct browser-call denial under the actual deployment. Owner/editor roster, deployment mode and live resolution remain unverified.
- No runtime/test code, permission rows, spreadsheet, Script Property, deployment, migration or environment was changed. No bootstrap/seed function was invoked.

**Next action:** continue WP-02 evidence reconciliation and preserve the unresolved editor-only invocation boundary. Do not claim TST-SEC-021 acceptance until static project and separately authorized TEST evidence satisfy its revised criteria. No live Apps Script/Sheets action is authorized by this checkpoint.

---

## CURRENT SESSION CHECKPOINT — PMS-SEC-019 evidence reconciliation — 2026-12-19

**Verified branch HEAD before this documentation tranche:** `610297af03598548f9f0588ffd6765a77db7ccba`.
**Source/test regression evidence:** [GitHub Actions run 50478272106](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50478272106) passed 282/282 on source/test HEAD `6df9acb07f2f0bc9e299fee6ff342d139b578ac3`. This is offline regression evidence, not live Apps Script/Sheets acceptance. No tests were rerun for this documentation-only reconciliation.

- Rechecked current source and the exact Master Audit Register row for PMS-SEC-019.
- Corrected the stale register description: the duplicate `initializeFirstAdministrator` declaration has been removed; `InitialSetup.gs` is a non-executable deprecation notice; the sole surviving fresh-database entry point and source-contract test are identified.
- Recorded the remaining boundary accurately: the entry point is still a public top-level Apps Script function, and its active/effective identity guard is not live proof of editor-only invocation or direct browser-call denial. Actual owner/editor roster, deployment mode and live resolution remain unverified.
- PMS-SEC-019 remains OPEN; TST-SEC-021 remains NOT_STARTED; related XWPs remain OPEN. No register status, acceptance, dependency, package or gate was promoted.
- No runtime/test source, permission row, spreadsheet, Script Property, deployment, migration or environment was changed. No bootstrap or seed function was invoked.

**Next action:** continue WP-02 current-source and register reconciliation, prioritizing only evidenced gaps and preserving receiving-package blockers. Do not run live Apps Script/Sheets or infer editor-only security from offline source assertions.

---

## CURRENT SESSION CHECKPOINT — live HEAD and WP-02 preflight boundary re-verification — 2026-12-19

**Authoritative branch HEAD before this documentation refresh:** `6df9acb07f2f0bc9e299fee6ff342d139b578ac3`.
**Exact-HEAD offline CI:** [GitHub Actions run 50478272106](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50478272106) — completed SUCCESS; **282 passed / 0 failed / 0 skipped**. This is repository-wide offline Node regression only, not live Apps Script/Sheets, source-preflight implementation or acceptance.

- Re-read the live branch, continuation prompt and WP-02 evidence. The prior leading checkpoint named `af2c10e...`, which is stale relative to the actual branch HEAD `6df9acb...`; this refresh corrects that record.
- WP-02 remains ACTIVE — AUDITING. WP-01 remains COMPLETE — DESIGN CLOSED. The approved sequence remains WP-01 through WP-08 before WP-09 live TEST verification/acceptance.
- Branch-wide tree inspection found the existing WP-02 permission/preflight audits and no reason to repeat their source review. The legacy Role_Permissions preflight remains design-only and not implemented.
- The unresolved contract inputs remain: versioned alias/normalization policy; legacy resource/action applicability; deterministic snapshot serialization/fingerprint rules; and Administrator-row diagnostic semantics. Do not infer from the target 28×9 matrix or current role ceilings.
- No source/test behavior, live permission rows, spreadsheet, Script Property, deployment, migration or environment was changed. No seed/bootstrap function was run. Register statuses and gates are unchanged.
- Documentation-only refresh; the 282-test result above is tied to the pre-refresh source/test HEAD, not a claim that CI ran on the documentation commits.

**Next action:** continue WP-02 cross-register and source-evidence reconciliation. Keep the preflight blocked until its versioned inputs are explicit; do not invent alias/applicability/fingerprint policy or implement a partial validator. Keep target Assignment-scoped grant preflight separate. No live Apps Script/Sheets or paid service actions.

---

## CURRENT SESSION CHECKPOINT — WP-02 contract gap and exact-HEAD regression verification — 2026-12-19

**Verified authoritative branch HEAD:** `af2c10ea4cbeb5054ace1222a75dbad4cece1901`.  
**Exact-HEAD offline CI:** [GitHub Actions run 50477283095](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50477283095) — SUCCESS; **282 passed / 0 failed / 0 skipped**. This is repository-wide offline Node regression only, not live Apps Script/Sheets or preflight acceptance.

- Rechecked the authoritative branch and continuation instructions. WP-02 remains ACTIVE — AUDITING.
- Reused the existing preflight spec and source/registry audits. The current legacy source contract is ten exact ordered headers, seven actions, seven role labels and 27 resource keys.
- Reconfirmed unresolved versioned inputs: explicit alias/normalization policy; legacy resource/action applicability; deterministic snapshot serialization/fingerprint rules; and Administrator-row diagnostic semantics.
- The target 28×9 matrix is not a legacy 27-resource applicability registry. Existing source role ceilings are not a resource/action applicability matrix. No mapping was inferred.
- The complete offline regression passed on the exact HEAD above. It does not implement or exercise the unimplemented frozen-snapshot preflight.
- No source/test code, live permission rows, spreadsheet, Script Property, deployment, migration or environment was changed. No seed/bootstrap function was run. WP-02 remains AUDITING; finding, acceptance, dependency, XWP and gate statuses remain unchanged.

**Next exact action:** continue WP-02 by defining the versioned legacy preflight input/report contract without inventing grants or mappings. Where applicability is not evidenced, classify it explicitly as unresolved/quarantined and require a human decision rather than borrowing the target matrix. Freeze alias normalization, fingerprint serialization and Administrator-row reporting before implementing the pure validator. Keep target Assignment-scoped grant preflight separate. Do not execute seed/migration/bootstrap functions or connect preflight to Sheets.

---

## CURRENT SESSION CHECKPOINT — legacy permission preflight contract gap review — 2026-12-19

**Reviewed baseline:** `5bac2e51cbebaec8e3efe2b9957d8bba03d85bce`. **Documentation review commit:** `071b6bfe54b0ee860ac558f4bcaeb9f4c7869942`.

- Rechecked live `modernization/control-baseline` and the continuation prompt before work. WP-02 remains the active package.
- Re-read the preflight specification, Security.gs registries/normalizer/seed, current Role_Permissions manifest and field dictionary, target namespace audit, target 28×9 applicability matrix and current-source role/resource/action coverage audit.
- Confirmed the legacy physical contract is ten exact ordered headers, seven current actions, seven source roles and 27 source resource keys. The Permission_ID generator/seed recognizes `PRM-<digits>`; fixed width is not established.
- Confirmed the source role normalizer recognizes aliases, but no separately versioned preflight alias registry is approved. The target 28-resource/nine-action applicability matrix does not directly cover the 27 legacy resource keys; current role ceilings are not an approved applicability matrix.
- Recorded these gaps and the snapshot fingerprint/Administrator-row semantics still needing definition in `WP02_LEGACY_PERMISSION_PREFLIGHT_CONTRACT_GAP_REVIEW.md`.
- A partial validator was deliberately not implemented: it would omit required action applicability or invent alias/fingerprint rules. No source/test code changed and no tests were run.
- No live permission rows, Sheets, Script Properties, deployment, migration, TEST/DEVELOP/Production or paid service was accessed or changed. WP-02 remains AUDITING; all affected findings/tests/dependencies/XWPs retain existing statuses.

**Next exact action:** establish a versioned legacy preflight input contract for the exact header/role/resource/action registries, permitted alias and normalization rules, legacy resource/action applicability (or an explicit unresolved classification rule), deterministic snapshot serialization/fingerprinting and Administrator-row diagnostics. Then implement the pure frozen-snapshot validator and regression tests. Keep the target Assignment-scoped grant preflight separate. Do not execute any seed/migration/bootstrap function or connect the validator to Sheets.

---

# AUTHORITATIVE CURRENT SESSION STATE — 2026-12-19

**This header supersedes older checkpoint/status text below wherever it conflicts.** The remainder is append-only history with older snapshots. Verify the live branch before acting.

- Repository/branch: `ruffledel20-blip/PMS-VRY` / `modernization/control-baseline`.
- Latest verified branch HEAD before this checkpoint refresh: `af2c10ea4cbeb5054ace1222a75dbad4cece1901`; re-read live HEAD next session.
- Latest source/test commit: `efdfac8bb6cf6ba0e9556d1ce01d5f8676297364`; complete repository offline Node.js regression run [50470790534](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50470790534) completed SUCCESS on that exact commit. It requires nonblank active and effective Apps Script identities to both match the configured owner before first-Administrator bootstrap. This is source/offline evidence only; no live Apps Script editor or web-app context was tested. The previous source/test commit `a51dc694e6bcca6d1372b9af51148c2642020e03` also passed run 50469793652.
- WP-01: **COMPLETE — DESIGN CLOSED** under DEC-029. Reuse `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md`; do not reopen it absent new evidence.
- WP-02: **ACTIVE — AUDITING**, next package under DEC-028. Use `WP02_BASELINE_ASSESSMENT.md`, `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md`, `WP02_CANONICAL_EXPORT_APPROVAL_AND_BOOTSTRAP_AUTHORIZATION_CONTRACT.md`, and `WP02_PERMISSION_BOOTSTRAP_AND_PREFLIGHT_REVIEW.md`.
- Approved sequence: WP-01 → WP-02 → WP-03 → WP-04 → WP-05 → WP-06 → WP-07 → WP-08 → WP-09. WP-09 is live TEST verification/acceptance only after WP-01–WP-08 exit criteria and separate authorization. Do not resume older WP-03 checkpoints as the default.
- WP-02 register position: 30 finding assignments (25 OPEN, 1 DESIGN_REQUIRED, 4 blank/unresolved); 33 acceptance assignments (all NOT_STARTED); 23 XWP records (all OPEN). Preserve XWP-015 origin UNRESOLVED, XWP-007 origin WP-01|WP-03, and malformed PMS-SEC-023 severity-cell exception. Do not promote status from offline evidence.
- Current WP-02 boundaries: PMS-SEC-016 requires eight canonical Export grants preflighted before nine source reads and awaits canonical grant resolver plus WP-06 source manifest; PMS-SEC-018 requires trusted owner/editor boundary and no blank-flag seeding; PMS-SEC-019's duplicate global declaration was corrected with a source-contract test but remains OPEN pending full acceptance; PMS-SEC-020 requires entity-specific Deliverables/Approvals decision transitions and canonical fields, not generic Create/Edit. PMS-SEC-007 remains a policy conflict with TST-REF-011; PMS-SEC-008 remains deferred under DEC-019.
- No live TEST/DEVELOP/Production, permission rows, migration, deployment, credentials, token, trigger, email or paid service action is authorized. Preserve zero additional operating cost and historical IDs/data.
- **Next exact action:** resolve the versioned legacy preflight inputs recorded in `WP02_LEGACY_PERMISSION_PREFLIGHT_CONTRACT_GAP_REVIEW.md`—especially legacy resource/action applicability, alias rules and deterministic snapshot fingerprint semantics—before implementing the pure validator. Do not infer mappings from the target 28×9 matrix or current role ceilings. Keep the target Assignment-scoped grant preflight separate; do not execute seed/migration/bootstrap functions or promote statuses from offline evidence.


## CURRENT SESSION CHECKPOINT — permission bootstrap and source-preflight review — 2026-12-19

**Review baseline:** `d714e3812e0cf3e3723b86052217e16e1a16485b`. **Documentation checkpoint commit:** `0a40a6a5b7d3aab09d066bac16df3234d0950f76`.

### Completed
- Rechecked the live authoritative branch and current continuation instructions before resuming.
- Inspected `Security.gs`, `Database.gs`, the approved canonical grant field dictionary, target physical design, migration contract, preflight specification and existing security tests.
- Confirmed the public legacy `initializeDefaultRolePermissions()` still invokes `seedDefaultPermissions_()`; the broader `runPMSecurityMigration_()` also calls the same legacy seed. Neither is safe as target grant initialization.
- Confirmed the existing resolver's role/module map does not provide deterministic whole-snapshot duplicate quarantine required by the read-only source preflight.
- Recorded the full evidence and receiving boundaries in `WP02_PERMISSION_BOOTSTRAP_AND_PREFLIGHT_REVIEW.md`.

### Limitations and status
No source/test behavior was changed. No live permission snapshot was accessed, no seed/migration/bootstrap function was run, and no spreadsheet, Script Property, deployment or environment was changed. PMS-SEC-018/TST-SEC-020, PMS-SEC-019/TST-SEC-021, PMS-SEC-009/TST-SEC-004 and DEP-102/DEP-107/DEP-125 remain open/not started as previously recorded. WP-02 remains AUDITING. The current offline CI evidence remains the prior exact-HEAD success; this documentation-only checkpoint does not constitute a new source/test run.

### Next exact action
Implement the deterministic read-only legacy Role_Permissions snapshot preflight against explicit frozen input and versioned registries, with stable diagnostics and tests for headers, IDs, normalized role/resource identity, duplicate composite keys, strict Boolean values, coverage and applicability. Do not connect it to a live sheet or any seed/migration path. Keep the target assignment-grant preflight separate and blocked on WP-03/WP-04 contracts.

## CURRENT SESSION CHECKPOINT — fail-closed bootstrap active identity — 2026-12-19

**Latest source/test commit:** `efdfac8bb6cf6ba0e9556d1ce01d5f8676297364`. **Exact-commit complete offline regression:** [GitHub Actions run 50470790534](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50470790534) — SUCCESS.

### Completed
- A branch-wide Apps Script security review found that exclusion of a global bootstrap function from the private API allowlist does not prevent a direct `google.script.run` call. Apps Script documents that underscore-suffixed functions are private to `google.script.run`, but such functions are not directly selectable in the editor Run menu; do not rename the editor entry point without an approved alternative setup mechanism.
- Hardened `FreshDatabaseAdminBootstrap.gs`: both pre-lock and post-lock checks now require a nonblank active-user email exactly matching `PM_DATABASE_BINDING_OWNER_EMAIL`, and the effective-user email must also match. The prior optional-active-identity allowance was removed.
- Added source-contract regression assertions for both identity checks and absence of the prior optional-active-identity condition.
- The complete offline repository suite passed on exact source/test commit `efdfac8bb6cf6ba0e9556d1ce01d5f8676297364`.

### Limitations and status
This does not prove that Apps Script editor execution always exposes the active owner identity, inspect the actual deployment execution mode or owner/editor roster, or prove live web-app denial. If editor execution hides active identity, bootstrap deliberately fails closed; do not weaken the guard or execute it to work around the limitation. PMS-SEC-019 remains OPEN; TST-SEC-021 remains NOT_STARTED; related XWPs remain OPEN; WP-02 remains AUDITING. No live Apps Script/Sheets, permission rows, TEST/DEVELOP/Production, deployment, credential, token or migration action occurred.

### Next exact action
Continue WP-02 source/test reconciliation. Treat the bootstrap identity guard as an offline source correction only and determine a separately supportable editor-only bootstrap invocation design before any live setup. Preserve the eight-resource export preflight and dedicated Deliverables/Approvals decision blockers; do not introduce legacy aliases or guessed workflow transitions. Run full offline CI after code/test changes and keep acceptance statuses unchanged until evidence is sufficient.

## WP-01 STARTED — architecture and hierarchy baseline — 2026-12-19

WP-01 is now the active package under DEC-028 and is recorded as **AUDITING**. The read-only baseline assessment is [WP01_BASELINE_ASSESSMENT.md](WP01_BASELINE_ASSESSMENT.md). It confirms the binding five-level target hierarchy and identifies source inconsistencies across the Sub-Task parent resolver, save path, progress validation, UI tree, EVM and Quality Acceptance. It also records the WP-01 finding/test/XWP assignment baseline and proposed exit criteria.

No source or test files were changed and no tests were run in this baseline-review tranche. All WP-01 finding records remain OPEN; all 18 acceptance assignments remain NOT_STARTED; all 18 cross-WP dependency records involving WP-01 remain OPEN. WP-03 retains its previous AUDITING evidence but is not the active execution priority. No schema, live data, TEST/Production, migration or deployment action occurred.

**Next WP-01 action:** build the complete hierarchy consumer/call-path matrix, reconcile every writer/reader/validator/roll-up/restore/quality/EVM/UI/report path to one strict immediate-parent contract, and define the legacy read/migration exception boundary before implementation. Do not change physical schema or live environments.
## PROGRAMME DECISION — nine-work-package sequence and live TEST acceptance boundary — 2026-12-19

**User-approved direction:** Complete WP-01 through WP-08 before beginning live environment testing, verification and formal acceptance under a new WP-09. The programme is one integrated Project Portfolio & Controls System (PPCS), not nine separate applications.

### Approved execution sequence
1. **WP-01 — Architecture and hierarchy**
2. **WP-02 — Security and permissions**
3. **WP-03 — Database schema and data dictionary**
4. **WP-04 — Data migration and reconciliation**
5. **WP-05 — Backend and business workflows**
6. **WP-06 — Reporting, exports and integrations**
7. **WP-07 — Frontend and user experience**
8. **WP-08 — Testing and deployment readiness**
9. **WP-09 — Live testing, verification and acceptance**

WP-01 through WP-08 are the pre-live design, build, internal verification and readiness work packages. They are to be managed in sequence, one package at a time, with evidence-based exit checks. Cross-package dependency checks and necessary corrections are permitted, but package hopping is not the default execution method. Existing completed work must be reused and verified rather than repeated.

### WP-08 / WP-09 boundary
- **WP-08** covers non-live/offline automated regression, code-level and component tests, static/contract checks, test planning, test data and environment readiness, security/readiness reviews, operational procedures and deployment/rollback preparation. Its completion does not prove live application integration or user acceptance.
- **WP-09** owns authorized live-environment verification: Apps Script/Sheets integration in isolated TEST, end-to-end and role/project-scope verification, data-integrity and migration validation where authorized, failure/recovery checks, user acceptance evidence, defect retest, acceptance decision and closure record.
- WP-04 remains responsible for source inventory, mappings, preservation rules, exception handling and migration design/preflight. Actual authorized TEST migration execution and its live reconciliation/acceptance evidence are coordinated under WP-09. No migration is authorized by this sequencing decision.
- “Live testing” means testing the deployed application against an explicitly authorized non-Production TEST environment. It does not authorize Production access, Production data changes, deployment or migration.
- WP-09 starts only after WP-01 to WP-08 have each met their documented exit criteria, required dependencies are resolved or formally accepted, and the relevant TEST access/environment and test actions are separately authorized.
- Production remains outside WP-09's default authority and requires separate explicit user authorization after acceptance and release gates.

### Status and reporting rules
Every programme report must list all nine work packages individually and include Status, Progress summary, Outstanding work, and Next milestone. Use TO BE VERIFIED where current evidence is absent; never infer status from historical notes, assignment counts or offline test results. Report overall programme status and gate status separately. Update tracking records when evidence changes a package status or milestone.

### Existing baseline preserved
This decision does not rename or erase the eight previously approved work packages, alter existing finding/dependency/test IDs, close any register item, promote any gate, or authorize runtime/physical schema/live data/TEST/Production changes. The previous WP-01–WP-08 definitions remain valid, subject to the WP-08/WP-09 boundary above. The new WP-09 is an additional programme work package for live TEST verification and acceptance.

**Immediate execution direction:** Begin WP-01 first. Establish its actual baseline from existing source, decisions, findings, dependencies and acceptance criteria; do not repeat verified work. Do not continue the prior WP-03 technical next action as the default workstream unless WP-01 dependency evidence requires it.

---

## WORK-PACKAGE RECONCILIATION — 2026-12-19

Before further implementation, use [WORK_PACKAGE_RECONCILIATION.md](WORK_PACKAGE_RECONCILIATION.md) as the authoritative crosswalk for the eight approved work packages. The package titles remain those in MASTER_CONTROL.md §3. It reconciles the Master Audit, component Dependency, Cross-WP Dependency and Test/Acceptance registers and records all unresolved status/column/origin exceptions without guessing.

Current evidence remains WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; TST-AUD-001 NOT_STARTED. The other seven package-level statuses are not confirmed by the latest consolidated checkpoint. Do not infer them from historical entries or offline tests.

The exact next technical action remains the request-level reconciliation/resume boundary described in the existing current checkpoint below. No RPC/Sheets integration, TEST access, migration or Production work is authorized by this documentation reconciliation.

---

## CURRENT SESSION CHECKPOINT — trusted operation no-commit reconciliation — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Exact implementation/test HEAD:** `3e6f45a1a248731a57cf3af5b5f38c57a54358e2`.  
**Exact-HEAD offline CI:** [run 50095738505](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50095738505) — workflow job SUCCESS, **272 passed / 0 failed / 0 skipped**. The job ran `node --test tests/*.test.js` against this exact commit.

### Completed
- Added `CORE_EXECUTION_RECONCILIATION_RESUME_CONTRACT.md`, defining evidence-based attempt classification and same-Request_ID resume invariants without new physical tables/columns.
- Extended `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` and its strict validator with an operation-level `RECONCILIATION_RESOLVED` event for trusted `NO_COMMIT_VERIFIED) outcomes. The event binds the exact OPERATION_PREPARED Audit_ID/fingerprint, owner-typed before/after evidence references and observed before-image hash/ABSENT sentinel.
- Extended the existing operation status transition contract to allow trusted, evidence-backed resolution to `ROLLED_BACK` from `PREPARED`, `APPLIED`, `ROLLBACK_FAILED` and `RECONCILIATION_REQUIRED`. COMMITTED can never transition to ROLLED_BACK.
- Added isolated `CoreExecutionOperationReconciler.gs`. It requires an issued original request context, held shared lock, exact request identity/event-chain verification, current endpoint/Project authorization revalidation, a separately resolved Administrator, and explicit trusted authorization. It verifies the operation event chain, audit intent, immutable evidence ownership/hashes, exact current before-image (or create absence), and absence of Audit_Logs rows by both Audit_ID and Operation_ID before resolving no-commit.
- Operation reconciliation event append, projection and flush ambiguity recover only by exact read-back; conflicting or unverified outcomes remain blocked.
- Added nine focused reconciliation tests covering exact no-commit, after-image conflict, existing audit row, self-review, authorization revalidation, actor/context mismatch, append-before/after-persist, projection-before/after-persist and flush ambiguity. Full offline suite passed 272/272.

### Explicit limitations
- This tranche resolves one prior operation attempt to a verified `ROLLED_BACK` state; it does **not yet** append request-level `RECONCILIATION_RESUMED`, rehydrate an issued request context after process restart, allocate the next Operation_ID/Attempt_Number, or execute the new attempt.
- Trusted Administrator resolution, current authorization revalidation and request-event-chain verification are injected ports, not live authentication/authorization or Apps Script/Sheets integration.
- A current exact after-image with no verified audit commit remains blocked; it cannot be converted into a new attempt. A separate finish-existing-attempt/compensation path remains open.
- The canonical logical event contract changed; no physical headers/tables/columns were added. No RPC, CoreExecutionService, Sheets adapter, Apps Script ScriptLock, TEST/DEVELOP/Production, live data, migration or deployment was changed.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. Offline Node CI is not isolated Apps Script/Sheets TEST acceptance. Zero additional operating cost, five-level hierarchy, historical-data/ID preservation, no guessed mappings, TEST-before-Production and explicit Production authorization remain binding.

### Next exact action
Implement the request-level resume boundary: verify the original request is still `INDETERMINATE` or `RECONCILIATION_REQUIRED`; require all earlier operation sequences to be exact committed and the selected sequence's every prior attempt to be `ROLLED_BACK`; append a deterministic, append-only `RECONCILIATION_RESUMED` event attributed to the trusted Administrator; recover event/projection/flush ambiguity by exact read-back; then issue a coordinator-controlled operation context with the same Request_ID/actor/scope/audit intent, new Operation_ID and `max(Attempt_Number)+1`. Add restart/context rehydration and repeated-resume failure-injection tests. Do not integrate RPC/Sheets or access TEST until gates and separate authorization permit it.

---

## CURRENT SESSION CHECKPOINT — trusted reconciliation identity and terminal-write recovery — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Implementation/test commit:** `e97006809b1d8d2eb655f3276823d8a501366d82`.  
**Exact-commit offline CI:** [run 50090935137](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50090935137) — SUCCESS, **258 passed / 0 failed / 0 skipped**. The workflow ran `node --test tests/*.test.js` against this exact implementation/test commit.

### Completed this tranche
- Hardened `CoreExecutionRequestFinalizer.gs` so terminal event detail evidence IDs are deterministic from the terminal event ID rather than newly generated on retry.
- Terminal event recovery now derives the original prior status and timestamp from an existing exact event. A retry after projection ambiguity no longer manufactures a conflicting event from a later clock value; a terminal projection without its corresponding event fails closed.
- A retry after a post-projection flush failure can verify the existing event/projection and complete idempotently without a duplicate terminal event.
- Trusted reconciliation now requires a separately resolved Administrator identity, rejects the original requester as their own reviewer, passes the resolved actor to the authorization seam and attributes the reconciliation event to that trusted actor. The request's original actor/context remain unchanged.
- Added failure-injection coverage for changing timestamps, terminal flush ambiguity and self-review rejection. Exact-commit CI passed 258/258.

### Explicit limitations
- Trusted actor resolution and Administrator authorization remain injected test seams. They are not live identity-provider checks, live role/grant verification or a deployed reconciliation endpoint.
- Safe business-operation resume/retry is **not implemented**. No `IN_PROGRESS` resume transition is exposed; the original Request_ID, operation-attempt history and unresolved effects must remain blocked until a separately verified resume contract is designed and tested.
- The finalizer/Coordinator/Operation Writer remain isolated offline injected-port prototypes. No RPC, CoreExecutionService, physical Sheets adapter, Apps Script ScriptLock or live storage integration changed.
- No physical headers/tables/columns, runtime schema, TEST/DEVELOP/Production data, Drive, email, migration or deployment were changed.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. Offline Node CI is not Apps Script/Sheets or isolated TEST acceptance. Preserve Project → Module → Activity → Task → Sub-Task, DEC-026 scope, historical IDs/data, no guessed mappings, zero additional operating cost, TEST-before-Production and explicit Production authorization.

### Next exact action
Specify a safe same-Request_ID resume model that proves the no-commit/rollback state of every prior operation, retains each prior Operation_ID and attempt/event/evidence history, and allocates a new Operation_ID plus monotonically increasing Attempt_Number only after independent trusted authorization. Reconcile this with the canonical request/operation state machine and existing physical columns before coding. Add conflict and append/flush failure-injection tests. Do not wire RPC/Sheets or access TEST until the existing gates and separate authorization permit it.

---

## CURRENT SESSION CHECKPOINT — shared Request Finalizer and hierarchy operation reconciliation guard — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Implementation/test checkpoint:** `09523b68aa54dd6532e8a1c73e86a308aff8f58c`.  
**Exact-commit offline CI:** [run 50077277773](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50077277773) — SUCCESS, **256 passed / 0 failed / 0 skipped**. The workflow ran `node --test tests/*.test.js` on this exact implementation/test commit.  
**Previous failed CI:** run 50077164550 exposed a test-fixture omission (`Entity_Key` was absent from the synthetic committed operation row); the fixture was corrected and the new exact-HEAD run passed. The failure was not hidden or counted as a pass.

### Completed this tranche
- Added `CoreExecutionRequestFinalizer.gs`, an isolated injected-port request finalizer with deterministic `REQUEST_COMPLETED`, `REQUEST_FAILED`, `REQUEST_INDETERMINATE` and `REQUEST_RECONCILIATION_REQUIRED` events.
- The finalizer accepts only a request context issued by the shared coordinator and requires the caller-held transaction lock. The coordinator exposes an in-process `isRequestContext` verifier.
- Completion requires exact canonical read-back of every declared Audit_ID, and every linked hierarchy operation must be COMMITTED with its exact `UNIQUE_AUDIT_VERIFIED` event. A hierarchy Audit_ID cannot complete without its hierarchy Operation_Journal row; Core Execution operations cannot represent non-hierarchy entities.
- Non-hierarchy audit intents may be completed without Operation_ID, preserving the approved distinction between the hierarchy operation journal and other resource audit events.
- Inline response JSON or REQUEST-owned RESPONSE_JSON evidence is verified before projection. Terminal events use deterministic IDs and exact read-back. Request projections use compare-and-set/read-back; ambiguous event/projection outcomes recover only from exact observation.
- FAILED is denied after any operation/audit side effect. INDETERMINATE and RECONCILIATION_REQUIRED preserve the original Request_ID and block automatic replay. Trusted reconciliation decisions `CONFIRM_COMMITTED`, `CONFIRM_NO_COMMIT` and `KEEP_BLOCKED` are behind an injected authorization callback and never perform/retry a business write.
- Exact-HEAD CI run 50077277773 passed **256/256**. No physical header/table/column or canonical schema change.

### Explicit limitations
- This remains an offline injected-port prototype; no RPC endpoint, CoreExecutionService, physical Sheets adapter or live Apps Script ScriptLock integration was changed.
- Trusted authorization is an injected test-port seam, not live Administrator authorization. Business-operation resume/retry, arbitrary partial-execution reconstruction and isolated TEST reconciliation remain outstanding.
- No live storage, TEST/DEVELOP/Production, Drive, email, migration or deployment resource was accessed or changed.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. Offline Node CI is not isolated TEST acceptance. Preserve Project → Module → Activity → Task → Sub-Task, historical data/IDs, no guessed mappings, zero additional operating cost, TEST-before-Production and explicit Production authorization.

### Next exact action
Complete the trusted reconciliation/resume contract with a separately resolved trusted actor, exact conflict handling for terminal events/projections, and safe continuation using the original Request_ID with a new Operation_ID/Attempt_Number only after verified reconciliation. Add deterministic tests for every ambiguous append/flush boundary. Keep RPC/Sheets integration and TEST access behind existing gates and explicit authorization.

---



## CURRENT SESSION CHECKPOINT — hierarchy Operation Writer prototype — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Verified code/test commit:** `b7f3bde93d92f6ba660a669911b41bbd3d92f884`.  
**Exact-commit offline CI:** [run 50062297065](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50062297065) — SUCCESS, **243 passed / 0 failed / 0 skipped**.

### Completed this tranche
- Added `CoreExecutionOperationWriter.gs`, a hierarchy-only injected-port writer that consumes a coordinator-issued operation context. It verifies the context through the coordinator's issued-context check and requires the caller-held shared transaction lock; it never acquires/releases a lock, resolves another actor, or creates a Request_ID.
- It requires the same Request_ID, stable actor snapshot, validated Project_ID, ordered Operation_Sequence, predeclared Audit_ID and descriptor fingerprint carried by the operation context.
- Before preparing an operation, it checks the exact current entity image (absence for create; exact before-image for edit/archive/restore), persists predeclared OPERATION-owned BEFORE_IMAGE/AFTER_IMAGE evidence chunks, reconstructs and verifies them, builds one hierarchy Operation_Journal row and exact-read-back verifies it.
- It appends an OPERATION_PREPARED event with the matching `auditId` and `descriptorFingerprint`. Deterministic event IDs plus exact read-back make prepared/event append ambiguity recoverable without duplicate IDs.
- After the caller performs the entity write, `markEntityWriteVerified` reads the entity from the injected port and marks the operation APPLIED only when the exact expected after-image is observed. `commit` then uses the shared Canonical Audit Writer with the same Request_ID, Operation_ID and predeclared Audit_ID, updates the operation to COMMITTED and appends the matching UNIQUE_AUDIT_VERIFIED event. An uncertain audit outcome leaves the operation APPLIED for reconciliation; there is no blind retry or destructive audit compensation.
- Tests cover issued-context/lock enforcement, one Request_ID, ordered operation identity, evidence ownership/reconstruction, stale before-image rejection, exact after-image verification, OPERATION_PREPARED Audit_ID/fingerprint, ambiguous row/event append recovery, shared audit commit, and APPLIED hold on uncertain audit append.
- Exact-HEAD GitHub Actions run 50062297065 passed **243/243**. No physical header/table/column or canonical schema change.

### Explicit limitations
This is still an isolated injected-port prototype. It is not wired to CoreExecutionService, the RPC endpoints, the existing physical adapter, or live Sheets. The caller must perform the entity write under the same held lock before invoking exact after-image verification. Request terminal completion, trusted reconciliation/resume, full operation retry/compensation policy and real Apps Script ScriptLock/Sheets acceptance remain outstanding.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. No finding, dependency, acceptance scenario or gate was closed/promoted. No live Apps Script, Sheets, Drive, TEST, Production, migration or deployment resource was accessed or changed. Preserve Project → Module → Activity → Task → Sub-Task, historical data/IDs, no guessed mappings, zero additional operating cost and TEST-before-Production.

### Next exact action
Define and implement the shared Request Finalizer and trusted reconciliation/resume boundary. It must append exact REQUEST_COMPLETED/FAILED/INDETERMINATE/RECONCILIATION_REQUIRED events and projections only after all operation/audit outcomes are verified; ambiguous outcomes must preserve original Request_ID/attempt history and block replay until a trusted reconciliation decision. Add deterministic offline composition tests before any RPC integration.

---

## CURRENT SESSION CHECKPOINT — isolated shared request coordinator prototype — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Verified code/test HEAD:** `ec958843ab8b3eace25c0837378d1c9b30829f5a`.  
**Exact-commit offline CI:** [run 50056253327](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50056253327) — SUCCESS, **217 passed / 0 failed / 0 skipped**.

### Implemented
- Added `MutationRequestCoordinator.gs` as a pure/injected-port module. It has no Apps Script service, spreadsheet, network, RPC or live-storage dependency.
- Added `tests/mutation_request_coordinator.test.js` covering request reservation, immutable context, keyed completed replay, changed-payload conflict, IN_PROGRESS replay block, blank-key unique Request_ID/Scope_Key, all three lock-owner modes, single-use caller capabilities, exact row/event read-back, append ambiguity recovery, REQUEST-owned event-detail evidence chunking, global blank Project scope, and preflight denial.
- The coordinator establishes one of three lock modes: `COORDINATOR_OWNS_LOCK`, `CALLER_OWNS_LOCK`, `TOP_LEVEL_TRANSFER`. Caller/top-level modes require an in-process capability issued only while the injected port confirms a held lock; the capability is single-use. The coordinator never releases caller-owned locks.
- Actor_User_ID and Actor_Identity_Snapshot are server-resolved; endpoint preflight runs inside the lock and supplies the validated Project_ID. Conflicting caller-supplied Project_ID is rejected.
- Keyed requests use exact actor/endpoint/Project/key scope, compare canonical payload fingerprints, and replay only a COMPLETED response after preflight/reauthorization. In-progress/other states block replay. No pruning or row reuse is implemented.
- Blank-key requests generate a fresh Request_ID and a request-specific Scope_Key on every invocation; they do not perform lookup/replay.
- The request ledger row and REQUEST_RESERVED event must be exact-read-back verified before a frozen context is returned. Large event details are written as REQUEST-owned EVENT_DETAILS evidence and reconstructed/verified.
- Updated `pmsCorePhysicalBuildRequestRow` to permit a truly blank Idempotency_Key while still rejecting whitespace-padded keys. This is required by the approved non-idempotent request contract and does not change physical headers or add columns.
- Initial CI runs identified the physical DTO's old nonblank-key restriction; it was corrected and the final exact-HEAD CI passed all 217 tests.

### Explicit limitations
This is an isolated reservation/context prototype only. It does not yet integrate endpoint RPCs, authorize individual resource mutations beyond the injected preflight contract, create multiple operations under one Request_ID, persist/consume auditIntents, provide the shared Canonical Audit Writer, complete requests after business writes, or implement trusted reconciliation. No application endpoint was rewired. Passing Node tests do not prove Apps Script ScriptLock behavior or Sheets consistency.

### Programme controls
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**; TST-AUD-001 remains **NOT_STARTED**. No findings/dependencies/gates were closed or promoted. No live Apps Script, Sheets, Drive, TEST, Production, migration or deployment resource was accessed or changed. Preserve Project → Module → Activity → Task → Sub-Task, historical data/IDs, no guessed mappings, zero additional operating cost and TEST-before-Production.

### Next exact action
Extend the isolated coordinator boundary to support a single immutable Request_ID across multiple ordered Core Execution operations and persist the bounded ordered REQUEST_RESERVED.auditIntents descriptors (including pre-generated Audit_ID, ordinal and canonical descriptor fingerprint), with REQUEST-owned evidence chunk reconstruction. Add deterministic tests for ordering, 1–101 cardinality, duplicate IDs, descriptor tampering, exact context propagation and no second Request_ID. Then implement the shared Canonical Audit Writer for approved resource/action/entity shapes and exact Audit_ID read-back. Do not integrate RPC endpoints or touch TEST/Production until offline contracts and separate gates/authorization are satisfied.

---

## CURRENT SESSION CHECKPOINT — PPCS offline request/audit contract regression — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Verified code/test commit:** `1a989883ab163a41d6458e69aa22658b96673c64`.  
**Exact-commit offline CI:** [run 50052649678](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50052649678) — SUCCESS, **202 passed / 0 failed / 0 skipped**. The workflow ran `node --test tests/*.test.js` on GitHub's standard Ubuntu runner.

### Completed this tranche
- Added four deterministic offline regression tests across the existing PhysicalPortAdapter and PhysicalContract test files:
  - empty idempotency key is rejected before lock acquisition or request reservation;
  - the current adapter fails closed when its own lock is already held;
  - an existing Operation_ID match is not accepted unless the full canonical row also exact-matches by Audit_ID;
  - a successful audit append is not accepted without exact Audit_ID read-back.
- Corrected `pmsCorePhysicalAppendUniqueAudit`: when an Operation_ID row already exists, it now independently looks up the expected Audit_ID and compares every canonical field before returning a replay result. This closes the discovered audit replay/read-back gap without changing physical headers, tables or columns.
- Initial CI failures were resolved and the exact final commit passed all 202 tests.
- Existing acceptance/finding/dependency IDs and statuses are retained; no gate or TEST acceptance was promoted.

### Confirmed implementation boundary
The PhysicalPortAdapter remains an isolated injected-port prototype. It owns its lock, requires a nonblank idempotency key and creates one operation per request. It does **not** implement caller-owned/top-level lock transfer, blank-key non-idempotent reservations, immutable shared request context, multi-operation sequencing, or persistence/consumption of non-Core `REQUEST_RESERVED.auditIntents`. The shared Mutation Request Coordinator and shared Canonical Audit Writer remain design contracts, not integrated runtime components. These limitations are not hidden by the passing offline suite.

### Programme status and safeguards
WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**. TST-AUD-001 and runtime/Sheets acceptance remain **NOT_STARTED**. No live Apps Script, Sheets, Drive, TEST, Production, migration or deployment resource was accessed or changed. Preserve Project → Module → Activity → Task → Sub-Task, historical IDs/data, no guessed mappings, zero additional operating cost and TEST-before-Production.

### Next exact action
Build the isolated injected-port shared Mutation Request Coordinator described in §9.12, without RPC/runtime integration: first implement immutable request context, the three explicit lock-owner modes, keyed versus blank-key reservation/replay rules, and exact REQUEST_RESERVED event/evidence read-back. Add deterministic offline tests for those contracts. Then extend the same Request_ID to multiple ordered operations and predeclared audit intents, and implement the shared Canonical Audit Writer. Do not add physical tables/columns or touch TEST/Production.

---

## CURRENT SESSION CHECKPOINT — PPCS shared mutation request interface design — 2026-12-17

**Current authoritative branch:** `modernization/control-baseline`.  
**Code/test HEAD verified:** `b06058f7b6531d016199682aa2d0814bd9dfdd47`; exact-HEAD offline CI [run 50047287612](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50047287612) succeeded.  
**Documentation refresh commits:** `7862f009`, `7430f4db`, `022335fd`, `de60cb8d`, `93d64f6e`, `cd003e62`, `f16f9c60`, `22c68501`, `cc46493a`, `2280521f`, `16f7dbf6` (all on the authoritative branch). No application source or test code changed in these documentation commits.

### Completed this tranche
- Recovered the live branch state and reconciled the 22 commits since the earlier `e2045510` checkpoint. The only live branches are `main` and `modernization/control-baseline`; `audit/repository-review` is absent.
- Read the full continuation instructions, current control/tracking documents and register-integrity audit. Confirmed the reset plan remains valid.
- Recorded the validated audit-intent JSON/validator/test changes, PhysicalPortAdapter's pre-write OPERATION_PREPARED Audit_ID/fingerprint evidence, and Change Set request/reconciliation linkage in the current continuation and handoff.
- Updated existing PMS-SCH-028, DEP-058 and the API_Request_Ledger Request_ID acceptance traceability row with the new evidence. All remain OPEN / NOT_STARTED as applicable; no new IDs or status promotions.
- Added §9.12 to the actor/audit semantics audit and aligned the physical addendum and execution plan. §9.12 specifies one lock owner, immutable request context, authorization/Project-scope-before-reservation order, keyed versus non-idempotent behavior, multi-operation sequencing, shared audit-writer responsibilities, predeclared Audit_ID recovery, compensation and reconciliation, and the offline acceptance boundary.

### Remaining implementation gap
The coordinator and shared Canonical Audit Writer are still design contracts, not integrated runtime components. Non-Core RPC endpoints do not yet persist/consume auditIntents; the existing physical adapter remains an injected-port one-operation prototype. No live runtime, physical storage, Sheets, Drive, TEST or Production resource was changed or accessed.

### Programme status
WP-03 **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**. No acceptance test, finding, dependency or gate was closed. Zero additional operating cost; all binding hierarchy, preservation and authorization controls remain unchanged.

### Next exact action
Translate §9.12 into a small deterministic offline contract-test tranche against the existing injected-port boundary: immutable context, lock ownership/no nested lock, keyed versus blank-key reservation, same Request_ID across multiple ordered operations, REQUEST_RESERVED audit-intent persistence/chunk reconstruction, and exact Audit_ID append/read-back/reconciliation. Reuse existing test files and IDs; add no feature, physical table or column. Run the complete offline suite and update this handoff with exact evidence. Do not wire legacy RPC endpoints or touch runtime/TEST/Production until design and implementation gates plus separate authorization are satisfied.

---

## CURRENT SESSION CHECKPOINT — PPCS audit-intent schema and prototype verification — 2026-12-17

**Verified authoritative branch:** `modernization/control-baseline`  
**Current HEAD before this documentation refresh:** `b06058f7b6531d016199682aa2d0814bd9dfdd47`  
**Branch comparison:** 22 commits ahead of the prior documentation checkpoint `e20455103a661a30c6cbe4e1d886a52837559a01`, 0 behind. Live branch listing contains `main` and `modernization/control-baseline`; `audit/repository-review` is not present. `main` is at `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9` and is non-authoritative.  
**Latest exact-HEAD offline CI:** [run 50047287612](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50047287612) — SUCCESS; the workflow ran every repository test file. This is offline Node.js regression only, not Apps Script/Sheets integration, isolated TEST acceptance, migration validation or Production readiness.

### Work completed since the previous checkpoint
- Reconciled the prior proposed Audit_ID intent design with the canonical JSON contract and validator.
- Extended `REQUEST_RESERVED` details with an optional bounded `auditIntents` array (1–101 ordered entries), unique opaque Audit_IDs, contiguous sequence, canonical audit-row SHA-256 descriptor fingerprint, canonical resource/action constraints, typed Entity_Key/Entity_ID pairing, Project scope, timestamp, bounded reason and typed evidence-reference fields.
- Extended `OPERATION_PREPARED` with the paired `auditId` + `descriptorFingerprint` intent fields. The validator rejects incomplete pairs and malformed IDs/fingerprints.
- Added deterministic tests for valid resource and global intents, duplicate IDs, typed-entity mismatch, fingerprint format, cardinality overflow, maximum cardinality, absent optional intents, reason bounds and operation-intent pair validation.
- Updated `CoreExecutionPhysicalPortAdapter.gs` to construct the canonical Audit_Logs row and fingerprint before the business entity write, then persist the exact Audit_ID/fingerprint in the immutable `OPERATION_PREPARED` event. The test asserts this intent exists before the entity write and matches the committed audit row.
- Added Change Set request correlation details and acceptance coverage: original apply reservation carries Change_Set_ID/Change_Request_ID; reconciliation reservation identifies the original Request_ID; original request resolution/resume events carry reconciliation linkage and evidence references. No new physical column/table was introduced.
- Existing audit/dependency/acceptance IDs were retained; no new finding, dependency, decision or gate closure is evidenced.

### Current limits and unresolved integration
- The audit-intent JSON/validator contract and injected-port prototype are offline design evidence only. The prototype still owns its lock and actor resolution, requires a nonblank idempotency key and creates one operation per request.
- Non-Core RPC endpoints do not yet precompute and persist their `auditIntents` in `REQUEST_RESERVED`, nor consume them through one shared Canonical Audit Writer.
- The shared Mutation Request Coordinator is not integrated into `apiDispatchV2` or endpoint lock boundaries. The legacy request-ledger/dispatcher conflicts recorded in the prior source census remain unresolved.
- `CoreExecutionSheetsAdapter.gs` remains a legacy prototype and must not become a second target transaction path.
- No live Sheets, Apps Script, Drive, TEST, Production, migration, deployment or runtime resource was accessed or changed.

### Programme status and binding safeguards
- WP-03 remains **AUDITING / bounded design closure**; Gate 1 **OPEN**; Gates 2–6 **NOT_STARTED**.
- Preserve Project → Module → Activity → Task → Sub-Task; DEC-026 no-feature-expansion scope; historical data/IDs; no guessed mappings or silent corrections; zero additional operating cost; TEST before Production; Production untouched without explicit authorization.
- The reset/design-closure plan remains valid. Offline CI does not promote any TEST, migration, implementation or gate status.

### Next exact action
Finalize the shared Mutation Request Coordinator, hierarchy-only Core Execution Operation Writer and shared Canonical Audit Writer contracts as one coordinated interface. Specify immutable request-context fields, lock ownership/transfer, stable actor and validated Project scope, keyed versus non-idempotent reservation/replay behavior, multi-operation sequencing, REQUEST-owned audit-intent persistence/chunking, and exact Audit_ID append/read-back/reconciliation. Add deterministic offline contract tests before wiring any endpoint. Do not integrate into live RPC, alter physical schema/runtime, initialize storage or access TEST/Production until the relevant design and implementation gates and separate authorizations are satisfied.

---

## CURRENT SESSION CHECKPOINT — PPCS request context, endpoint map and audit adapter integration — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`.  
**Latest documentation commit at checkpoint:** `e20455103a661a30c6cbe4e1d886a52837559a01`.  
**Source review baseline:** `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; no application source or test files were changed in this session.  
**Latest verified offline regression:** [GitHub Actions run 50042776586](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50042776586) — SUCCESS, **197 passed / 0 failed / 0 skipped**. This verifies the offline canonical schema/prototype test suite only; it is not Apps Script/Sheets, TEST or Production acceptance.

### Completed this session
- Re-read the required continuation and programme control/tracking documents before work; verified the authoritative branch exists and inspected the current branch source baseline.
- Added `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md` §9.9: endpoint-by-endpoint RPC mutation, authentication, authorization, Project-scope and ScriptLock boundary census across Code.gs, Security.gs, Governance.gs, ChangeSet.gs, EVM.gs and Database.gs helpers.
- Added §9.10: reconciled CoreExecutionService, PortRepository, legacy SheetsAdapter, PhysicalPortAdapter and PhysicalContract boundaries. Documented the required split between shared Mutation Request Coordinator, hierarchy-only Core Execution Operation Writer and shared Canonical Audit Writer.
- Added §9.11: recommended no-new-column Audit_ID intent/recovery design for non-Core events. The exact validator constraints were then confirmed: current `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` and `tests/core_execution_schema_spec_validator.js` allow only `REQUEST_RESERVED.endpoint` and `OPERATION_PREPARED.entityKey`; they reject the proposed audit-intent fields. No schema JSON or validator change was made.
- Updated `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` with the shared writer boundary and non-Core Audit_ID recovery recommendation.
- Updated existing `PMS-SCH-028` and `DEP-058`; both remain OPEN. Updated `WP03_ACCEPTANCE_TRACEABILITY.csv` with request-context, endpoint/lock, adapter integration and audit append-recovery acceptance notes. No new finding or dependency IDs were created.
- Verified register integrity after updates: MASTER_AUDIT_REGISTER has 118 data rows / 11 columns; DEPENDENCY_REGISTER has 128 data rows / 7 columns; WP03_ACCEPTANCE_TRACEABILITY has 1,199 data rows / 16 columns. No malformed CSV rows.

### Confirmed current-source gaps
1. `apiDispatchV2` only creates durable request rows for keyed endpoints in a finite allowlist. Blank-key mutations bypass the ledger; its response Request_ID is ephemeral.
2. The keyed wrapper uses email fallback, derives Project scope from raw arguments before endpoint-specific authorization, prunes/reuses expired rows and does not propagate the durable Request_ID to endpoint writers.
3. Most ordinary endpoints use ownership-aware `hasLock()`; Change Set apply/reconcile and database reset/backup/template/import contain unconditional lock waits. A universal dispatcher lock cannot be introduced until those paths share one explicit lock-owner contract.
4. `apiExportScopedDatasetCsv` appends audit without its own lock and is not in the idempotency allowlist; it still needs a durable Request_ID and correlated per-resource events.
5. Blocked DEC-019 PMO/Client Presentation/Escalation writers must remain excluded.
6. CoreExecutionPhysicalPortAdapter owns its lock and Request_ID, independently resolves actor, requires a nonblank key and writes one operation per request. CoreExecutionPhysicalContract's audit builder is limited to five hierarchy entity types/four actions and requires Resource_Key=Entity_Key and nonblank Operation_ID. It is not the shared 28-resource/nine-action audit writer.
7. The proposed non-Core Audit_ID intent design requires an explicit bounded Event_Details schema/validator amendment. The current canonical validator rejects extra REQUEST_RESERVED/OPERATION_PREPARED detail fields. This amendment has not been made or approved.
8. Legacy `writeAuditLog_()` and destructive audit rollback helpers cannot be carried forward unchanged. Preserve historical Audit_Logs rows exactly.

### Binding programme safeguards
- Final product identity: Project Portfolio & Controls System (PPCS); PMS-VRY remains the implementation foundation. No fresh repository or parallel rebuild.
- Preserve Project → Module → Activity → Task → Sub-Task.
- No unnecessary feature expansion; reuse agreed source capabilities.
- Preserve historical data and IDs; no guessed mappings or silent corrections.
- Zero additional operating cost; no paid services or subscriptions.
- TEST before Production; Production untouched without explicit authorization.
- WP-03 remains AUDITING / bounded design closure. Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- No live Sheets, Apps Script, Drive data, historical Audit_Logs rows, TEST or Production resources were accessed or changed. No migration, runtime implementation or deployment occurred.

### Next exact action
Reconcile the proposed `REQUEST_RESERVED.auditIntents` and `OPERATION_PREPARED.auditId` detail extensions with the approved state machine and canonical JSON validator. Define deterministic descriptor fields, bounds/cardinality and REQUEST-owned evidence-chunk behavior without adding physical columns/tables. Update the schema JSON and validator only as an explicit logical-contract amendment, then run the complete offline suite. After that, finalize the coordinator/operation-writer/shared-audit-writer interface and multi-operation request semantics. Do not wire the prototypes into live RPC or change runtime/physical schema until the design gate and implementation authorization are satisfied.


---


---


---


---


---


---

## CURRENT SESSION CHECKPOINT — PPCS product direction and audit-writer crosswalk reconciliation — 2026-12-17

**Authoritative programme branch:** `modernization/control-baseline`  
**Latest code/test checkpoint carried forward from the prior verified continuation record:** `80d5ac1b73177435e18c53f9c359da4554b36993`.  
**Latest recorded exact-code-HEAD offline CI:** [run 50033746759](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50033746759) — SUCCESS, **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**. Current commits in this session are documentation/register-only; no application source or tests changed.

### Product direction recorded — DEC-027
- The finished product identity is **Project Portfolio & Controls System (PPCS)**.
- Continue using the existing PMS-VRY repository and authoritative branch. Do not create a fresh repository or parallel rebuild.
- Preserve and complete the capabilities already present in the source baseline. Keep the system straightforward to operate while retaining the agreed project-management and project-controls methods.
- DEC-026 remains binding: reuse existing source capabilities, parameters and structures; no feature/module/table/role/workflow/integration expansion absent an essential evidenced requirement or safety blocker.
- The five-level hierarchy, historical data/ID preservation, no guessed mappings/silent corrections, zero additional operating cost, TEST-before-Production and explicit Production authorization remain unchanged.

### Work completed this session
- Read the required continuation and programme control documents before continuing.
- Recorded DEC-027 in `DECISION_LOG.md`; updated `MASTER_CONTROL.md`, `WORK_PACKAGE_STATUS.md`, `SESSION_HANDOFF.md`, `NEXT_SESSION_CONTINUATION_PROMPT.md` and `EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md`.
- Reconciled the next-action note against DEC-018. The non-resource event contract was already explicitly defined; do not reopen or duplicate it. Approved examples remain: password/Google login use blank Resource_Key with Action_Key=create and bounded AUTHENTICATION reason; Database Start Fresh uses blank Resource_Key with delete; database import/export/template export use Excel_Import_Export with the matching import/export action and bounded reason.
- Performed a read-only source-writer census across Code.gs, Security.gs, ChangeSet.gs, EVM.gs, Governance.gs and Database.gs. Found 28 direct Code.gs audit call sites, two ChangeSet.gs calls, one EVM.gs helper call and two authentication flows through the shared session/audit helper.
- Confirmed source table/key mappings: Main_WBS/Main_WBS_ID→Modules/Module_ID; Activities/Activity_ID→Activities/Activity_ID; Sub_Activities/Sub_Activity_ID→Tasks/Task_ID; Tasks/Task_ID→Sub_Tasks/Sub_Task_ID; Dependencies/Dependency_ID→Schedule_Dependencies/Dependency_ID; Baselines/Baseline_ID→Project_Schedule with validated Project_ID scope and no unsupported Entity_Key; WBS_Structure archive/restore maps by exact Main_WBS versus Activities table/key; Gantt activity writes map to Activities/Activity_ID.
- Updated existing `PMS-SCH-028` and `DEP-058` with source evidence and the remaining crosswalk boundaries. Both remain OPEN. No new finding or dependency was created.

### Remaining bounded design work
- Complete the active writer-to-canonical Resource_Key and Action_Key crosswalk against DEC-014/DEC-019's fixed namespace and approved nine actions.
- Resolve or explicitly exclude the composite WBS_Schedule CSV export, Escalations, PMO_Digest_Trigger and Client_Presentations source labels using the existing endpoint/resource disposition evidence. Do not infer a new resource or map by label alone.
- SEND_PMO_DIGEST remains blocked by DEC-019; PMO_Snapshots capture remains deferred/blocked. Do not treat either as an active target writer.
- Historical Audit_Logs rows remain uninspected. Preserve ambiguous values as migration exceptions; do not infer Actor_User_ID, Entity_Key/Entity_ID or Project_ID from email, Record_ID or Module_Name.

### Programme status and safety
- WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- PMS-SCH-028 and DEP-058 remain OPEN. No finding, dependency, acceptance scenario or gate was closed.
- Offline CI is not Apps Script/Sheets integration, isolated TEST acceptance, migration rehearsal or Production readiness.
- No application source, tests, physical schema, live Sheets, Apps Script, Drive, TEST, Production, migration or deployment was changed or accessed. Zero additional operating cost.

### Next exact action
Finish the writer-specific Resource_Key/Action_Key crosswalk for the remaining active and composite audit writers, using exact source table/key/action and DEC-019 endpoint dispositions. Keep blocked/deferred endpoints excluded, preserve the fixed resource/action namespaces, update the existing PMS-SCH-028/DEP-058 records and affected tracking documents, and run existing offline validation for documentation/register integrity. Do not modify application runtime or historical audit data in this step.

---

## CURRENT PROGRAMME DIRECTION — Project Portfolio & Controls System (PPCS) — 2026-12-17

**Product direction (DEC-027):** Continue the existing PMS-VRY repository and its authoritative `modernization/control-baseline` branch as the implementation foundation; the finished product is to be presented as the **Project Portfolio & Controls System (PPCS)**. Do not create a fresh repository or parallel rebuild. Preserve and complete the capabilities already present in the source baseline.

**Scope discipline:** This is a product identity and delivery-direction decision, not approval to add features. DEC-026 remains binding: reuse existing source capabilities, parameters and structures; finalize the necessary design/implementation contracts and repair evidence-backed essential defects only. Do not add modules, tables, roles, workflows, integrations or advanced controls without a demonstrated essential requirement or safety blocker. Keep the system straightforward to operate while retaining sound industry-standard project-management and project-controls methods already required by the agreed scope.

**Delivery approach:** verify the live authoritative branch before each work session; use existing source and tracking evidence; complete essential design closure, repair and test the existing implementation, then conduct controlled acceptance. Do not restart completed audits or redesign sound components. Keep Project → Module → Activity → Task → Sub-Task; preserve historical data/IDs; no guessed mappings or silent corrections; zero additional operating cost; TEST before Production; Production remains untouched absent explicit authorization.

**Programme baseline remains unchanged:** WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED. Latest exact-HEAD offline CI is [run 50035659348](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50035659348), SUCCESS, **196 passed / 0 failed / 0 cancelled / 0 skipped / 0 todo**, on `b021130d41d1b9bd51d0b9da04b6ee7c98cf1ca2`. Offline CI is not Apps Script/Sheets integration, isolated TEST acceptance, migration validation or Production readiness.

**Immediate continuation:** the DEC-018 Module_Name→Resource_Key and non-resource event/action contract is now defined and recorded. Do not reopen it absent contradictory evidence. Continue with the Audit_Logs.Record_ID→typed Entity_Key/Entity_ID and Actor_User_ID/Actor_Identity_Snapshot crosswalk using exact source table/key and authenticated User_ID evidence. Keep historical ambiguities unresolved, preserve PMO capture block DEC-019, and do not expand scope.

---

## CURRENT SESSION CHECKPOINT — Audit_Logs resource attribution source crosswalk — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Verified branch HEAD before this tracking update:** `80d5ac1b73177435e18c53f9c359da4554b36993`  
**Latest exact-HEAD offline CI:** [run 50033746759](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50033746759) — SUCCESS, **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**.

### Work completed
- Reviewed active audit writers in Code.gs, Database.gs, Governance.gs, ChangeSet.gs, EVM.gs and Security.gs, the canonical 28-resource namespace, DEC-018 Audit_Logs contract and existing PMS-SCH-028 / DEP-058 crosswalk.
- Confirmed `writeAuditLog_()` stores Module_Name verbatim. It is a source module/context label, not a foreign key and not a reliable target Resource_Key.
- Established writer-specific mappings: Meetings→Meeting_Management; Project_Calendars→Project_Schedule; EVM/Financials→Financial_Monitoring; Procurement→Procurement_Logistics. WBS_Structure/WBS_Schedule must map by exact writer, source table, ID field, action and canonical entity: Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies or Project_Schedule.
- Identified non-resource/global events: Authentication LOGIN and DATABASE_START_FRESH. Database import/export/template-export are candidates for Excel_Import_Export. PMO_Snapshots capture is blocked by DEC-019 and is not an active writer.
- Updated existing Module_Name dictionary/closure/traceability rows and existing PMS-SCH-028 / DEP-058 records. Added the mapping evidence to the existing actor/audit semantics audit. No new finding or dependency was created.

### Remaining target decision
- Resource events must use one of the binding 28 canonical Resource_Key values; no WBS or other source alias is a target resource.
- Entity_Key/Entity_ID are populated only from exact typed source entity/key evidence; Project_ID only from validated scope. Record_ID alone is never enough.
- Authentication and global database operations need an explicitly approved non-resource event/action representation. Do not invent a SYSTEM resource key or force LOGIN/START_FRESH into the nine permission actions. Final target event/action mapping remains OPEN.
- Historical Audit_Logs values have not been inspected. Preserve ambiguous values as migration exceptions; no email/ID inference or historical rewrite.

### Programme status and safety
- WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- PMS-SCH-028 and DEP-058 remain OPEN; Module_Name target decision remains OPEN. No audit, dependency, acceptance scenario or gate was closed.
- No source code, physical schema, live Audit_Logs rows, Sheets, Apps Script, Drive, TEST, Production, migration or deployment was accessed or changed. Zero additional operating cost.

### Next exact action
Complete the explicit non-resource event/action disposition for Authentication and global Database operations against the approved Audit_Logs field contract, then finalize the writer-specific Module_Name→Resource_Key crosswalk. Do not add a resource key or expand the nine permission actions without explicit design approval.

---

## CURRENT SESSION CHECKPOINT — System_Settings metadata baseline and validator parity — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Verified branch HEAD before this handoff refresh:** `d92724609e5563f59ff554ec165123cbaf968648`  
**Latest exact-HEAD offline CI:** [run 50033585947](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50033585947) — SUCCESS, **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**.

### Work completed
- Updated `FIELD_DICTIONARY_BASELINE.csv`, the two corresponding `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` field rows and `WP03_ACCEPTANCE_TRACEABILITY.csv` with source-backed `System_Settings.Setting_Key` / `Setting_Value` semantics.
- Both fields are now PARTIAL_EVIDENCE rather than UNCLASSIFIED. Total unresolved source-field count remains 72; the status split is 699 VERIFIED_SOURCE_REVIEW / 69 PARTIAL_EVIDENCE / 3 UNCLASSIFIED.
- The first CI run correctly detected that the schema validator still hard-coded the old 699/67/5 status split. Updated only the validator's expected metadata counts to 699/69/3 and added an explanatory comment. No application source, physical schema or runtime behavior changed.
- Re-ran the complete GitHub Actions offline suite on the exact current HEAD: 196/196 passed.

### Programme status and safety
- WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- System_Settings target representation remains open; no physical schema, uniqueness enforcement, generic settings writer or management UI was approved.
- No audit finding, dependency, acceptance scenario or gate was closed. No live Sheets, Apps Script, Drive, TEST, Production, migration, import/export or deployment was accessed or changed. Zero additional operating cost.

### Next exact action
Resolve the existing `Audit_Logs.Module_Name` → canonical `Resource_Key` target attribution decision. Inventory the actual audit writer literals and map only to the existing 28-resource namespace; keep non-resource/system events separately and explicitly typed. Do not create aliases or new resource keys. Preserve the current source values and historical audit records.

---

## CURRENT SESSION CHECKPOINT — System_Settings source semantics reconciled — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Verified branch HEAD before this tracking update:** `235fbf05a91239cbd42720bf706d3b07bce231e3`  
**Latest exact-HEAD offline CI:** [run 50032960279](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50032960279) — SUCCESS, **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**.

### Work completed
- Completed a bounded source census of `System_Settings` across `Code.gs`, `Database.gs`, `Security.gs`, `index.html`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs`, `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs` and `DatabaseSchemaAudit.gs`.
- Confirmed `apiGetBootstrapData` reads `Setting_Key` / `Setting_Value` and exposes only the explicit allowlisted `enable_financial_module` key. No generic writer, seeder, validator, Administrator editor or other source consumer is evidenced.
- Confirmed the UI interprets `enable_financial_module` as enabled only when its value is case-insensitive `TRUE`; blank/missing values fall back to TRUE, and any other nonblank value disables the financial UI. Other setting keys remain server-side and their semantics are unknown.
- Updated the existing two source-field dictionary rows, their two closure-matrix field rows, and the two existing WP-03 traceability rows. No new audit finding, dependency, feature or test scenario was created.

### Classification and remaining contract
- `Setting_Key`: global configuration key; source does not enforce nonblank/unique values. Duplicate keys silently overwrite earlier values in the bootstrap map. Target recommendation is nonblank uniqueness; duplicate historical rows must become explicit exceptions, not be auto-deduplicated.
- `Setting_Value`: key-dependent value stored as a source string. Only `enable_financial_module` has an evidenced boolean-like interpretation. Preserve unknown values without coercion; define type/default/allowed values per approved key.
- Both fields are now **PARTIAL_EVIDENCE**, not UNCLASSIFIED. Their target table/physical representation, uniqueness enforcement and any settings-management behavior remain OPEN. `TST-SCH-002` is structural header parity only and is not semantic acceptance.

### Programme status and safety
- WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- No finding, dependency, acceptance scenario or gate was closed. No source code, target schema JSON, physical header, runtime, live spreadsheet, TEST, Production, migration or deployment changed. Zero additional operating cost.

### Next exact action
Resolve the remaining `Audit_Logs.Module_Name` → canonical `Resource_Key` target attribution decision using the existing 28-resource namespace and actual audit writers. Do not introduce aliases or new resource keys. Reuse the existing authorization/audit crosswalk and preserve system-event attribution separately.

---

## CURRENT SESSION CHECKPOINT — Sub-Task assignee UI contract and Project lifecycle semantics — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Verified branch HEAD before this tracking update:** `a3a7ab37b515a9e6362054de29d93d0f79542187`  
**Latest exact-HEAD offline CI:** [run 50032586322](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50032586322) — SUCCESS, **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo** on that exact HEAD.  
**Non-authoritative `main`:** `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; branch comparison shows the authoritative branch is substantially ahead and four commits behind. No merge or synchronization is indicated.

### Work completed
- Reviewed `index.html` execution-child form, edit/save handlers and the current `apiGetProjectWbsAndSchedule` response.
- Confirmed one free-text “Responsible Person / Assignee Email” input is shared by logical Task and Sub-Task. For Sub-Task, UI reads/writes only `Assigned_To_Email`; it does not read or submit `Assigned_To_User_ID`.
- Confirmed `apiGetProjectEmployeeDirectory` returns Team_Workload employee records, not Users. `Employee_ID` must not be treated as `User_ID`.
- Updated existing DEP-057/DEP-060 and PMS-SCH-027 records with the minimal UI contract recommendation. No new finding or dependency was created.

### Recommended minimal Sub-Task UI contract
- Internal PMS User: explicit selection from exact active Users with an active Project_Assignments row for this Project; submit stable `Assigned_To_User_ID`, and have the server verify/stamp the email snapshot.
- External contact: explicit email-only value, no User_ID and no authorization.
- Unassigned: clear both fields atomically.
- Email-only historical rows are ambiguous: display as unresolved and preserve unless explicitly classified; never infer a User_ID from email.
- Logical Task `Responsible_Person` remains descriptive and is not the Sub-Task assignee identity. Reuse existing fields; no new table, role or `Assignee_Type` field is proposed.

### Project Completed versus Archived — source reconciliation
- `normalizeProjectStatus_` permits Planning, Active, On Hold, Delayed and Completed. `apiUpdateProject` accepts Completed as an ordinary workflow status and does not set `Is_Archived`.
- The dedicated archive action separately sets `Is_Archived=TRUE` and `Project_Status=Archived`; restore recovers the pre-archive workflow status from the archive audit snapshot, falling back to Active only for older records without usable evidence.
- `assertExecutionProjectActive_` and assignment synchronization reject Archived Projects, not Completed Projects. No source evidence makes Completed equivalent to Archived or imposes an automatic read-only/assignment-revocation rule for Completed.
- Recommended target interpretation: preserve Completed as a workflow/closeout status distinct from archival. Do not auto-archive, revoke assignments or block all writes merely because status is Completed without a separately approved lifecycle rule. Keep Archived as the explicit reversible archival state.

### Programme status and safety
- WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- DEP-057/060 and PMS-SCH-027 remain OPEN/DESIGN_REQUIRED as recorded; no status or acceptance scenario is promoted. No new decision ID is required: this applies existing hierarchy, identity and lifecycle controls.
- Offline regression is not TEST acceptance. No source code, schema, live Sheets, Apps Script, Drive, TEST, Production, migration, import/export or deployment was changed or accessed. Zero additional operating cost.

### Next exact action
Continue bounded design closure by reconciling the remaining existing feature-domain field/FK/consumer contracts against the canonical five-level hierarchy, beginning with the already-identified runtime schema/diagnostics/consumer parity blocker PMS-SCH-037 / DEP-129. Reuse existing audits and registers; do not restart completed audits or expand features. Keep all TEST and Production boundaries unchanged.

---

## CURRENT SESSION CHECKPOINT — Change Approval and Progress Log identity contracts — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Verified branch HEAD before this tracking update:** `db3d608ed09b0222c9bb8b6aa8df35640ba56431`  
**Branch comparison:** 11 commits ahead of implementation/test checkpoint `7961c8015dccae16faab9e7cefc6754ab1e28ffa`; comparison shows only programme tracking-document changes.  
**Latest exact-HEAD offline CI:** [run 50007106735](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50007106735) — SUCCESS, **196 passed, 0 failed, 0 skipped** on `db3d608ed09b0222c9bb8b6aa8df35640ba56431`.

### Work completed
- Inspected the live `Code.gs` Progress Log writer, `Governance.gs` Change Approval writer, `apiUpdateUser` email-change path, and the existing dictionary, relationship and audit/dependency records.
- Confirmed DEP-113: pending `Change_Approvals.Assigned_To` is email-only. `apiUpdateUser` changes `Users.Email` and active assignment snapshots but does not rebind pending approval rows; decision checks still compare caller email to the old assignee email. Stable `Assigned_To_User_ID` is absent.
- Confirmed DEP-061 / PMS-SEC-007: Team Member path stamps email/display attribution, but non-Team-Member Progress Log saves accept caller-supplied `Submitted_By` / `Submitted_By_Email`; the same writer can accept caller-supplied `Approved_By` outside the Approved transition. Team Member edit ownership uses email and a display-string fallback.
- Recorded the recommended logical contracts in existing DEP-113/DEP-061 and PMS-GOV-011/PMS-SEC-007 rows. These are design recommendations only, not a new binding decision or physical schema approval.

### Contract recommendation and limits
- Change Approvals: stable `Assigned_To_User_ID`; email remains a display snapshot. Pending rows remain actionable after email change through exact User_ID resolution and audited pending-snapshot refresh; legacy rows without proven identity require explicit reassignment, never email auto-mapping. Reassignment is limited to the current assignee or trusted Administrator and rechecks active same-Project assignment plus Required_Role. Completed history is immutable.
- Progress Logs: stable `Submitted_By_User_ID` stamped from authenticated context; display fields are server-generated immutable snapshots. No delegated authoring in the baseline. `Approved_By` is server-stamped only on authorized approval. No caller-supplied identity and no email-to-ID inference.
- No application source, schema JSON/manifest, field dictionary, relationship register, physical headers, or runtime behavior was changed. The proposed fields remain pending target-contract approval.

### Programme status and safety
- WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- DEP-113 and DEP-061 remain OPEN; PMS-GOV-011 remains OPEN; PMS-SEC-007 remains DESIGN_REQUIRED. No finding, dependency, test or gate is closed.
- Offline CI is not TEST acceptance. No live Sheets, Apps Script, Drive, TEST, Production, migration, import/export or deployment was accessed or changed. Zero additional operating cost.

### Next exact action
Complete the existing DEP-057/DEP-060 UI contract for internal User_ID versus external email-only contact snapshots while preserving the backend safeguards; then reconcile Project Completed versus Is_Archived semantics from existing lifecycle source evidence. Keep DEC-026 scope and all TEST/Production boundaries unchanged.

---

## LATEST CONTINUATION CHECKPOINT — assignment identity and Project lifecycle — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Latest implementation/test commit:** `7961c8015dccae16faab9e7cefc6754ab1e28ffa`  
**Verified offline CI:** [run 50006764365](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50006764365) — **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**.

This session extended exact User_ID assignment identity across the legacy authorization consumers. `getUserAssignedProjectIds_` now grants only through exact stable User_ID with unique Users/Projects references, globally unique Assignment_ID, one active User/Project pair, explicit Assignment_Status=Active and Is_Active=TRUE, and a consistent User_Email snapshot when present. `syncUserProjectAssignments_` rejects ambiguous IDs/references and new grants to archived Projects. Session-token authentication rejects duplicate User_IDs. User update/status paths mutate only exact User_ID assignment rows; email-only legacy rows remain unchanged. Governance project-user validation uses the central resolver. A shared archive predicate blocks all ordinary project-scoped writes and new assignments to archived Projects; only the dedicated archive/restore endpoint bypasses the central guard. Existing archived Projects remain read-only under DEC-013; separate Archive/Restore action parity remains DEP-125 open. Inactive Users receive no effective Project grants. Sub-Task saves preserve omitted stable assignee IDs and validate supplied/changed internal IDs against the exact active same-Project assignment resolver; email-only values remain non-authorizing snapshots pending UI parity.

**Open status is unchanged:** `PMS-SEC-005` remains OPEN pending actual row-level assignment preflight and acceptance; `TST-SEC-001` and isolated TEST scenarios remain NOT_STARTED; WP-03 AUDITING, Gate 1 OPEN, Gates 2–6 NOT_STARTED. Offline regression is not TEST acceptance. No live data, Apps Script, Sheets, Drive, TEST, Production, migration or deployment was accessed or changed. Zero additional cost.

**Next exact action:** define the minimal stable-identity and delegation contract for `DEP-113` Change Approvals and `DEP-061` Progress Logs; do not add schema fields or alter authoring behavior until the target contract is approved. Complete the existing UI identity crosswalk for `DEP-057`/`DEP-060`, then reconcile Project Completed versus Archived semantics from current source evidence. Preserve Project → Module → Activity → Task → Sub-Task and DEC-026's no-feature-expansion scope.

---

## VERIFIED LEGACY ASSIGNMENT IDENTITY HARDENING — 2026-12-17

**Authoritative branch code/test checkpoint:** `8751b9aaea279622b8a019195ba4c02c45cfe496`  
**GitHub Actions:** [run 50003490697](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50003490697) completed successfully on that exact commit.

### Implemented and verified
- `Code.gs:isProjectAssignmentActive_` requires `Assignment_Status=Active` and explicit `Is_Active=TRUE`; blank, missing, unknown, `YES`, `1` and terminal values fail closed.
- `Code.gs:getUserAssignedProjectIds_` and `Security.gs:buildAuthenticatedUserContext_` require exact stable `User_ID`. `User_Email` is only a consistency snapshot when present; it never identifies a user or substitutes for User_ID.
- `Code.gs:syncUserProjectAssignments_` matches by exact `User_ID`, rejects conflicting nonblank email snapshots and no longer rewrites existing assignment identity fields. Email-only legacy rows remain untouched for explicit migration review.
- Added `tests/project_assignment_identity.test.js` with five focused cases covering lifecycle strictness, exact identity reads, synchronization non-mutation, conflicting snapshot rejection and authenticated-context scope.
- Updated the free GitHub Actions workflow concurrency group to isolate commits, preventing an old hung run from blocking the current commit's verification. The workflow remains push-triggered on the authoritative branch and uses the standard public-repository Ubuntu runner.

### Exact verification result
- Complete offline suite: **183 tests, 183 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo** (Node.js `node --test tests/*.test.js`).
- The first run on an earlier intermediate test fixture had two test-harness failures; both were corrected. The successful 183/183 run is on exact code/test commit `8751b9a...`, not the failed intermediate commit.
- This is deterministic offline regression only; it is not Apps Script/Sheets integration, isolated TEST acceptance, migration rehearsal or Production readiness.

### Status remains controlled
- `PMS-SEC-005` remains **OPEN**. Identity fallback and incomplete lifecycle grants are corrected and verified, but full source preflight requirements (unique Assignment_ID, unique active User/Project pair, exact Users/Projects references and active Project eligibility) still require evidence and acceptance reconciliation.
- `TST-SEC-001` and isolated TEST scenarios remain **NOT_STARTED**. No gate, dependency or acceptance scenario is closed by offline tests.
- No live data, Apps Script, Sheets, Drive, TEST or Production was accessed or changed. No migration, deployment, paid service or additional operating cost was incurred.

### Next bounded action
Continue the existing read-only assignment preflight and Project lifecycle/reference validation, then finish the current source-to-target consumer crosswalk. Preserve legacy email-only and ambiguous rows; do not infer mappings or add feature scope.

---

## LATEST LEGACY ASSIGNMENT IDENTITY HARDENING — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Code/test checkpoint:** `63ff612f90a152ab27f84c66324454d20798e6c5` (latest test commit at checkpoint; subsequent documentation commits, if any, are tracked separately).

### Implemented in existing source — no new feature scope
- `Code.gs:isProjectAssignmentActive_` now grants only when `Assignment_Status` is explicitly `Active` and `Is_Active` is explicitly boolean/string `TRUE`. Blank, missing, unknown, `YES`, `1` and terminal lifecycle values fail closed.
- `Code.gs:getUserAssignedProjectIds_` and `Security.gs:buildAuthenticatedUserContext_` now require exact stable `User_ID`. `User_Email` is checked only as a consistency snapshot when present; it never identifies or substitutes for a user. Missing/mismatched email snapshots do not create an authorization grant.
- `Code.gs:syncUserProjectAssignments_` now matches existing assignments only by exact `User_ID`; it rejects an active row whose nonblank `User_Email` conflicts with that identity, and no longer rewrites an existing row's `User_ID` or `User_Email`. Email-only legacy rows remain untouched and unresolved for explicit migration review.
- Added `tests/project_assignment_identity.test.js` covering explicit lifecycle state, exact identity lookup, missing-ID denial, non-mutation of email-only/mismatched rows, conflicting-email rejection and authenticated-context assignment scope.
- Implementation commits: `8236ece77e9a714bbb9d9f9d35af151fe83af8cc`, `3e99185703062fcc09c0e744cec33a66c4c513e8`, `caa69ec4d62c8f2ad5ac97b193df235c3b5ba3e8`, `1a6df292a3da9afa1e6609cb2d985b1c61935f7f`, `0535da67922f424fc71de16c9a39b5c8bc208d27`; test commits `38822be19c2a4d2b668a6d18e8797698f45cc97d`, `63ff612f90a152ab27f84c66324454d20798e6c5`.

### Verification state — pending, not passed
- GitHub Actions run [50002995961](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50002995961) is associated with test commit `63ff612f90a152ab27f84c66324454d20798e6c5` and is currently **PENDING**. No test result is claimed yet.
- A prior run on a superseded intermediate commit is still reported in progress; it is not evidence for the latest test commit.
- `PMS-SEC-005` remains **OPEN** until exact-commit offline regression succeeds and remaining source evidence/assignment preflight conditions are reconciled. `TST-SEC-001` remains **NOT_STARTED**; no TEST acceptance scenario is promoted.
- No live data, Apps Script, Sheets, Drive, TEST or Production was accessed or changed. No migration, deployment, paid service or cost was incurred.

### Next bounded action
Inspect the exact-commit GitHub Actions result and logs. Fix only evidenced test failures. Then continue the existing assignment preflight/Project-lifecycle and source-to-target consumer crosswalk; preserve ambiguous legacy rows as unresolved evidence. Do not authorize TEST or Production implicitly.

---

## AUTONOMOUS OFFLINE REGRESSION VERIFIED — 2026-12-17

- Verified live authoritative branch HEAD: `73391cf42ed9f1eee91f5f386b198062a0359933` (`modernization/control-baseline`).
- GitHub Actions run [50001731146](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50001731146) completed successfully on that exact HEAD. Job: **Complete Node.js offline regression**. It checked out the exact SHA and ran `node --test tests/*.test.js` using Node.js v24.22.3 on GitHub's standard Ubuntu runner.
- Result from the job log: **178 tests, 178 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**. This includes the updated stable-`User_ID` authorization cases and the previously failing Core Execution Sheets adapter cases.
- This is complete deterministic offline regression evidence only. It is not a live Apps Script/Google Sheets integration test, TEST-environment acceptance, migration rehearsal or Production readiness.
- `PMS-SEC-005` remains **OPEN**: the narrow `CoreExecutionDomain.gs` email-fallback correction is verified, but legacy `Code.gs` assignment lookup/synchronization and lifecycle behavior remain unresolved. `TST-SEC-001` and all isolated TEST acceptance scenarios remain **NOT_STARTED**.
- No user-run local testing is required for this offline suite while the GitHub Actions workflow is active. Continue to use GitHub Actions automatically on pushes to this branch and inspect its exact commit/run/log before recording test status.
- No TEST/Production/live data, Apps Script, Sheets or Drive was accessed or changed. No paid service, deployment or migration was used.

---

## LATEST CONTINUATION INSTRUCTION — record all decisions and close existing design — 2026-12-17

The user directs that all substantive discussion, decisions, scope clarifications, findings, implementation/test evidence and handoffs be recorded in the appropriate monitoring/tracking documents. Keep status distinctions exact: discussed/proposed/approved/implemented/tested/accepted. Do not mark design, tests, findings, dependencies or gates closed without evidence.

DEC-026 is binding: reuse the existing PMS-VRY source-code capabilities and parameters; finalize only essential contracts/defects; no additional features, tables, roles, workflows or integrations absent a demonstrated requirement/safety blocker. Existing features include project setup, hierarchy, calendars/schedule/dependencies/Gantt/baselines, progress/EVM, milestones/deliverables, risk/issue, workload, procurement/financial and reporting/client presentation. Keep the UX simple. Advanced Document Control remains deferred/proposal-only.

Latest authoritative branch code/test head before tracking updates: `62262666f6e2d35708b228d211d3cb02ef99652e`; latest offline CI run [49999582730](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49999582730) passed 177/177. The current documentation head before the latest tracking commit is recorded in SESSION_HANDOFF.md. The 177 pass is offline-only and includes a known contradictory test: CoreExecutionDomain.gs permits email-only Assignment matching if actor User_ID is absent, but DEC-016 requires exact User_ID and treats email as non-authorizing. PMS-SEC-005 remains OPEN; remove fallback and update test during offline implementation.

The approved 14-table Core Execution schema is only the first vertical slice, not the full 47-table target schema. Runtime manifest hierarchy mapping remains source-era and conflicts with DEC-001/002; FreshDatabaseInitializer/DB_CONFIG/diagnostics/consumers remain coupled. Complete source-to-target crosswalk for existing feature domains without adding parallel feature models. Then align the runtime schema contract and implement the concrete Sheets port under separately authorized TEST.

Continue from the latest authoritative branch head. Read this prompt first, then MASTER_CONTROL, DECISION_LOG, WORK_PACKAGE_STATUS, SESSION_HANDOFF, MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv and EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md. Verify branch head and live status before work. Update appropriate tracking documents after each work session. Do not touch live data, TEST or Production without explicit authorization; no paid services or costs.

---

## LATEST DELIVERY / DESIGN-CLOSURE CHECKPOINT — reuse existing source; no feature expansion — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`
**Verified HEAD before this documentation update:** `62262666f6e2d35708b228d211d3cb02ef99652e`
**Other branch:** `main` at `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9` (non-authoritative).
**User direction recorded:** Record substantive discussions, decisions, scope clarifications, findings, tests and handoffs in the programme tracking documents. The existing source code already contains the basic parameters and structure; finalize its design and proceed to execution. Do not add more complicated or optional features.

### Binding product/delivery decision (DEC-026)

Reuse the current PMS-VRY source-code capabilities and existing parameters/structures as the baseline. Finalize only the design and implementation contracts needed to make those existing capabilities coherent, canonical, secure, testable and usable. Do not introduce new features, tables, modules, roles, workflows, integrations or advanced controls unless source evidence demonstrates an essential requirement or safety blocker. Preserve all existing binding decisions DEC-001 through DEC-025; this direction does not authorize weakening historical-data, identity, security, audit, fail-closed, TEST-before-Production or zero-cost controls. Advanced Document Control expansion remains deferred and proposal-only; it must not block the core project-management/client-presentation baseline.

### Live verification

- Latest GitHub Actions run [49999582730](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49999582730) completed successfully on this exact HEAD.
- The workflow executed the complete repository Node.js offline regression: **177 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo** (about 1.08 seconds).
- This verifies deterministic offline tests only. It is not a concrete Apps Script/Google Sheets integration test, isolated TEST acceptance, migration validation or Production readiness.

### Existing-source capability census — reuse, do not expand

Read-only review of current `Code.gs`, `Database.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs` and Core Execution modules confirms existing application structures for Project overview/portfolio, five-level execution records, project calendars, schedule dependencies, Gantt/CPM and baselines, weighted progress and progress logs/reviews, milestones, deliverables, risk/issue/project-control records, resource/workload assignments, procurement/financial monitoring, weekly reports and client-presentation/reporting paths. These are existing source capabilities to retain and reconcile—not a request to add parallel modules or new features.

### Evidence-backed design blockers (remain OPEN; no status promoted)

1. **Runtime schema authority and hierarchy storage mismatch — PMS-SCH-037 / DEP-129.** The approved Core Execution JSON is explicitly a first 14-table vertical slice, not a complete target schema for all 47 source inventory tables. The runtime manifest still declares hierarchy storage alignment pending and its internal mapping is source-era: Project → Projects/Project_ID; Module → Main_WBS/Main_WBS_ID; Activity → Activities_Schedule/Activity_ID; Task → Sub_Activities/Sub_Activity_ID; Sub-Task → Tasks/Task_ID. This conflicts with binding DEC-001/002 and canonical target storage Projects, Modules, Activities, Tasks and Sub_Tasks. `FreshDatabaseInitializer.gs` also remains coupled to the 47-table manifest and `DB_CONFIG.TABS`; a manifest-only edit would not align diagnostics, specialized accessors, writers/readers, UI, reports and exports. The 14-table JSON has no authority to silently replace or omit the existing schedule/progress/cost/risk/reporting source domains.
2. **Canonical Task/Sub-Task writer/UI crosswalk and partial-update semantics — DEP-130 and linked field/lifecycle findings.** Existing source function names `apiSaveSubActivity` and `apiSaveTask` are source identifiers only; target names must be `apiSaveTask` and `apiSaveSubTask`. Omitted fields must remain unchanged; explicit clears must be distinguishable and tested. Existing open audit items covering field ranges/date/status semantics and lifecycle audit reasons remain open.
3. **Physical persistence integration — Core Execution adapter contract.** The offline coordinator/port tests do not themselves constitute a concrete `SpreadsheetApp` + `LockService` implementation. The concrete Sheets port, schema/header parity, native cell types, locking, read-back, ambiguous-write recovery, concurrency, backup/restore and capacity evidence remain required before an isolated TEST implementation can be accepted.
4. **Existing feature-domain schema/consumer parity.** Reconcile the already-present calendar, schedule, baseline, progress/EVM, milestone/deliverable, risk/issue, resource, financial and reporting data/relationships to the canonical hierarchy and current permission contracts. Reuse existing source fields/tables where evidence supports them; do not invent duplicate feature structures. Every unresolved legacy mapping remains explicit and quarantined rather than guessed.

### Scope and status

- Core objective: straightforward project management and clear client-facing presentation, backed by sound existing calculations and controls.
- No additional feature scope is approved. Do not create new feature tables merely to make the model look more complete.
- The five-level hierarchy remains Project → Module → Activity → Task → Sub-Task.
- Programme statuses remain unchanged: WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; acceptance scenarios remain NOT_STARTED; PMS-SCH-037 and DEP-129/130 remain OPEN. No finding, dependency, test scenario or gate is closed by this review or by the offline test pass.
- No runtime source, manifest, initializer, physical headers, spreadsheet, Apps Script project, Script Properties, Drive content, TEST, Production, migration or deployment was changed or accessed.

### Exact next design-closure work

1. Reconcile the existing 47-table/source feature inventory against the approved five-level target hierarchy and existing feature consumers, using existing field/relationship registers; classify each existing field as retained target field, renamed canonical field, derived output, snapshot/evidence or source-only migration evidence. Do not add a new feature model.
2. Finish the source-to-target writer/reader/UI/API/report/export crosswalk and resolve only material missing/contradictory contracts.
3. Close the existing Core Execution storage contract against the runtime generator, diagnostics, validators and persistence port; keep the concrete Apps Script/Sheets integration and TEST evidence as a separately gated execution prerequisite.
4. Reconcile the linked acceptance coverage and offline tests; keep all TEST scenarios NOT_STARTED until actually executed in the authorized isolated environment.
5. Update the registers and this handoff after each work session. Do not report design closure until every essential target field, relationship, calculation, consumer, permission and migration exception has an evidence-backed disposition.

**Safety:** Continue only with free repository/offline work. Do not provision, bind or mutate TEST, live data or Production; do not incur costs. TEST acceptance remains mandatory before Production, and Production requires explicit user authorization.

---

## USER-DIRECTED DELIVERY RESET — reuse existing source and proceed to execution — 2026-12-17

**Authoritative branch at checkpoint:** `modernization/control-baseline`
**Verified HEAD before this tracking update:** `b8b53e353b45e56511e19b15f3bfdeca600a050b`
**User direction:** The existing source code already contains the basic parameters and structure. Finalize the design and proceed with execution; do not add more complicated or optional features.

### Binding delivery interpretation

- Reuse the existing application source, approved logical/physical contracts, parameters, modules and working structures. Do not redesign or replace them merely to create a cleaner architecture.
- Resolve only genuine defects, missing essential contracts, security/data-integrity blockers, and gaps required for the agreed project-management and client-presentation purpose.
- Do not introduce new tables, modules, workflows, roles, integrations or advanced controls unless a demonstrated essential requirement or safety issue requires them. Any such exception must be explained and reviewed before implementation.
- Keep the operator experience straightforward: manage projects, the agreed five-level work hierarchy, progress, schedules, milestones, deliverables, issues/risks and clear client-facing status/reporting.
- Retain professional project-management calculations and relationships already present or essential to reliable operation; reuse and validate them rather than inventing additional feature layers.
- Preserve all binding decisions, historical data/IDs, trusted-Administrator and Project-scope safeguards, audit evidence, fail-closed behavior and the no-silent-mapping rule.
- Maintain zero additional operating cost. Use existing/free repository tooling only.
- Continue offline implementation and tests on the authoritative branch. Do not access or mutate live spreadsheets, Apps Script environments, TEST, Production, Drive content, or perform migration/deployment without the applicable explicit authorization. TEST acceptance remains required before Production; Production requires explicit authorization.

### Scope disposition

**Critical path:** existing Core Project Execution implementation and its approved 14-table physical contract; complete the minimum code/schema/manifest/consumer consistency checks, repair evidenced defects, run deterministic offline regression, and prepare the smallest coherent isolated TEST validation package.

**Core user outcomes:** project setup and hierarchy; ownership/assignment; practical schedule and progress tracking; milestones/deliverables; essential risk/issue visibility; consistent project status and client-ready reporting using the same authoritative source calculations.

**Deferred, not deleted:** advanced Document Control proposal entities and nonessential features such as external recipient challenge verification, cryptographic content-integrity gates, elaborate recipient/event machinery and additional governance/retention workflows. Existing approved decisions and evidence remain recorded; proposed Document Control schemas remain proposal-only and must not block the Core Project Execution baseline.

### Current verification evidence

- Live GitHub Actions run [49999064834](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49999064834) completed successfully on this exact HEAD. The workflow ran the repository's complete Node.js offline regression command. This is offline regression only, not Apps Script/Sheets integration or TEST acceptance.
- User-reported local verification from a fresh authoritative-branch ZIP: full offline suite **122/122 passed** and focused schema suite **11/11 passed**. These are offline tests only.
- No acceptance scenario, finding, dependency or programme gate is promoted or closed by these results alone.

### Next exact action

Review the existing Core Execution source and schema package for the smallest remaining essential design/implementation blockers. Record each as (a) required before offline implementation, (b) required before isolated TEST, or (c) deferred. Then continue implementation of the existing Core Project Execution baseline without adding optional feature scope. Update this checkpoint and the tracking registers after each work session.

---

## LATEST PROGRAMME CHECKPOINT — DEC-025 and Document Control acceptance reconciliation — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`. **Verified branch HEAD before this final checkpoint refresh:** `90ed164691fec52b8c13f39507ba55a91c507b70`. This was the tracking checkpoint commit; it follows validated code/test commit `6f7f197b20d5b4a2c6a61d9b782e3c0a73019929`. Other live branch: `main` at `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; main remains non-authoritative. The immediately preceding verified base was `0f688226cfec479787cb10fa38b487c8f8410903`.

### Binding design and completed reconciliation

- DEC-023/024/025 are binding logical design: each Project has one exact designated Drive folder via required, unique, immutable `Projects.Drive_Folder_ID`; real files qualify only through an exact, accessible, unambiguous, cycle-free parent-ID chain to that folder. Nested descendants qualify. Drive shortcuts and third-party shortcuts are rejected as content; shortcut targets are never followed to establish membership.
- The candidate content-integrity gate uses SHA-256 over one fixed export representation, recomputed at review submission, approval and transmittal issue. It remains conditional on repeatable exports, supported formats/size, edit detection and backup/restore evidence in authorized isolated TEST.
- The migration exception register and backup/restore manifest contracts are specified in proposal §§21.15–21.16. Source rows, IDs and evidence are preserved; ambiguous actors, assignments, Project/folder membership, event envelopes and recipients are quarantined, never guessed or normalized.
- Privacy minimums are specified in §21.14. The organization has not identified an authorized privacy/records owner or approved a retention schedule. No retention duration is inferred; append-only event, receipt, audit and migration evidence must not be automatically pruned.
- TST-DOC-002 explicitly covers direct-child and nested-descendant ancestry checks plus rejection of shortcut MIME types. TST-DOC-003 retains recipient privacy, challenge-secret redaction and history-preservation coverage.

### Current programme controls and counts

- WP-03: **AUDITING / bounded design closure**.
- Gate 1: **OPEN**; Gates 2–6: **NOT_STARTED**.
- Acceptance register: **90 scenarios, all NOT_STARTED**.
- Master Audit Register: **118**; Dependency Register: **128**; Cross-WP register: **65, all OPEN**.
- Target dictionary: **249** (109 approved logical +140 proposed Document Control); closure matrix: **1,402**; WP-03 traceability: **1,199** (141 target-field rows and 55 target-relationship rows); relationship register: **206**.
- PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 remains OPEN; TST-DOC-002/003 remain NOT_STARTED. No finding, dependency, acceptance scenario or gate was closed/promoted.

### Offline regression and correction evidence

The live head's initial run 49996576525 failed **176/177** because one assertion expected 108 target fields while the verified closure returned 109. After correcting that stale expectation, run 49997198657 failed **176/177** because another assertion expected 206 closure relationship records while the matrix contains 207 (124 source relationships +83 canonical target relationships). Both assertions were corrected to the counts evidenced by the registers; no coverage or assertion was removed or weakened.

- GitHub Actions [run 49997302502](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49997302502): **177/177 passed, 0 failed** on code/test commit `6f7f197b20d5b4a2c6a61d9b782e3c0a73019929`.
- GitHub Actions [run 49997510623](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49997510623): **177/177 passed, 0 failed** on tracking checkpoint commit `be0d9d0e8776fff7896832a45f5aa9d2f763fc20`.
- GitHub Actions [run 49997665095](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49997665095): **177/177 passed, 0 failed** on the latest verified checkpoint commit `90ed164691fec52b8c13f39507ba55a91c507b70`.

The repository is public and all three runs used the standard `ubuntu-latest` GitHub-hosted runner, which GitHub documents as free and unlimited for public repositories. No paid runner, service or add-on was used. These results are offline Node.js regression only—not Apps Script/Sheets integration, isolated TEST acceptance, migration validation or Production readiness.

### Safety and next exact action

No application runtime, physical schema/header package, runtime manifest, live spreadsheet/data, Drive object, migration, email dispatch, TEST, Production or deployment was changed or accessed. The approved physical 14-table package remains unchanged. Preserve Project → Module → Activity → Task → Sub-Task, historical IDs/data, zero additional operating cost, no guessed mappings, TEST before Production and explicit Production authorization.

**Next exact action:** obtain the organization's authorized privacy/records owner and an approved retention schedule. Until then, retain append-only evidence without automatic pruning. Keep the content digest conditional until its repeatability and restore behavior are proven in separately authorized isolated TEST. Continue design-only; do not initialize the proposed Document Control tables or alter Production.


---


## LATEST APPROVED CHECKPOINT — DEC-018 Document Control audit extension — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Starting HEAD before this design tranche: `b9c0cd19fac818e86cc07b5560ec0b181ab98181`; the working tree was clean. The user explicitly approved the minimal DEC-018 addendum (option 1).

Binding design update: `Audit_Logs.Entity_Key` accepts the five Core Execution hierarchy entity keys plus ten proposed Document Control aggregate/event keys, each mapped to its exact immutable `Entity_ID` field. `Core_Execution_Operation_Journal.Entity_Key` remains limited to the hierarchy. RPC-originated Document Control events correlate through `Request_ID` → `API_Request_Ledger.Request_ID`; Document Control contracts omit `Operation_ID`, and `Audit_Logs.Operation_ID` remains blank for those operations. This approves only the audit discriminator/correlation design; the ten Document Control schemas remain proposed, with no physical initialization, runtime, migration, TEST or Production authorization.

Six proposed Document Control `Operation_ID` fields were removed from the target dictionary, closure matrix and WP-03 traceability. Updated totals: target dictionary 248 (108 approved +140 proposed); closure matrix 1,400; WP-03 traceability 1,197 (140 target fields /54 target relationships); relationship register 205; acceptance register 90 (all NOT_STARTED); Master Audit 118; Dependencies 128; Cross-WP 65 (all OPEN). DEC-018, addendum, proposal §21.10, typed schema references, relation register, TST-AUD-001, TST-DOC-002/003 and schema validator expectations were reconciled. The offline schema validator/test definitions were edited but not executed; the last 175/175 result predates these edits.

Programme state is unchanged: WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all findings/dependencies/XWPs remain OPEN; all 90 acceptance scenarios remain NOT_STARTED. No application runtime source, live Apps Script/Sheets resource, data, migration, TEST, Production or deployment was changed or accessed.

**Next exact action:** continue the remaining Document Control contract closure, beginning with the proposed actor Assignment_ID provenance and the open Drive existence/access and Project-folder ownership, zero-cost external verification, privacy/retention, migration exception and backup/import/export requirements. Keep proposed logical fields distinct from physical approval; do not implement runtime or environment changes.

---

## LATEST SESSION CHECKPOINT — Document Control physical-mapping proposal — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Latest verified branch HEAD before this checkpoint update: `27d800abfcd2ac00abc5531fb992e2c99f7e9c30`. Branch inventory is complete: `main` and `modernization/control-baseline`; no additional branches were returned after pagination.

**Validated code baseline:** GitHub Actions run [49978367667](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49978367667) completed successfully with **175 passed, 0 failed** on commit `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd`. A GitHub compare confirms all 25 commits after that test commit through `27d800abfcd2ac00abc5531fb992e2c99f7e9c30` changed documentation/registers only. No test or application source changed after the passing run; therefore the same offline code baseline remains valid at the current branch head. This does not constitute Apps Script/Sheets integration or TEST acceptance.

**Source-consumer review:** current Document Control writers/readers, Security RPC allowlist/request/response schemas and replay policies, UI, Change Set exclusions, database manifest, deletion/reference guards, scoped CSV export, spreadsheet import, backup/template, start-fresh, executive/dashboard/report/digest paths, Drive file validation and audit projections have been reviewed. Findings are detailed in proposal §§19.1–19.2 and WP-03 audit §§13–14. No new Document Control report/dashboard source consumer was found beyond the Project-scoped current-row Governance read model. Drive_File_ID is validated only as nonblank text; no file existence/access or Project-folder membership check exists. Existing audit writes do not replace append-only domain event history.

**New design recommendation:** proposal §20 now defines candidate ordered fields and physical encodings for the four attempt/event entities: UUIDv4 text IDs, typed text FKs, positive parent-local integer sequences, UTC ISO-8601 timestamps, controlled uppercase enums, immutable actor snapshot text, canonical JSON Event_Details, explicit state/reason fields, Request_ID/Operation_ID correlation, lock/read-back/atomicity and no automatic event pruning. The initial SYSTEM actor allowlist is recommended empty because no autonomous Document Control event is currently required.

**Additional open recommendation:** record exact grant-bearing Project Assignment provenance on USER attempts/events using `Submitted_By_Assignment_ID` / `Actor_Assignment_ID`, validated against User_ID, Project_ID and active assignment at event time. This is a proposed new field/relationship, not yet binding and not yet inserted into the canonical field dictionary or relationship register. Do not treat it as approved. The full field sets for Document_Transmittals, Transmittal_Recipient_Assignments, Transmittal_Receipts and external verification attempts also remain to be specified and reconciled.

Updated tracking: `MASTER_AUDIT_REGISTER.csv` PMS-DOC-001/002/003; `DEPENDENCY_REGISTER.csv` DEP-063/123/132; `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` XWP-065; `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §§19–20; `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §§13–15. Register counts/CSV shape verified: Master Audit 118×11; Dependencies 128×7; Cross-WP 65×11; WP-03 traceability 1,021×16; schema closure matrix 1,237×20; relationship register 168×8. All parsed rows are uniform.

Binding status unchanged: DEC-020 rejected-revision recovery and DEC-021/022 multi-recipient transmittal/independent receipts remain binding. No new binding decision was recorded. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 remains OPEN. No finding, dependency, XWP or gate was closed/promoted.

No application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed. Preserve Project → Module → Activity → Task → Sub-Task; historical IDs/data; no guessed mappings; zero additional operating cost; TEST before Production; and no Production modification without explicit authorization.

**Next exact action:** create the complete canonical target field proposal for the Document Control aggregate: Document_Revisions, review attempts/events, Document_Transmittals/events, External_Recipients, recipient assignments/events, receipts and verification attempts. Reconcile the exact actor-assignment provenance recommendation and Request_ID/Operation_ID relationships with DEC-016/018 and Core Execution. Then update the canonical field dictionary, closure matrix, relationship register, WP-03 traceability and acceptance tests together. Keep all proposed fields clearly marked not physically approved until design review and explicit schema authorization.

---
## LATEST VERIFIED SESSION CHECKPOINT — Document Control source-consumer census and offline regression — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Latest branch HEAD before this tracking-document reconciliation: `52e8c091e9a5e36629f7d3b5f92e48a24a5a65e4`. Repository branch inventory was rechecked with pagination: `main` and `modernization/control-baseline`; the second page was empty and returned no further cursor. `main` remains non-authoritative.

**Offline regression:** GitHub Actions run [49978367667](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49978367667) passed **175/175, 0 failed** on test commit `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd` (Node.js 24). Two earlier attempts on older commits failed 173/175: run 49977462366 due to declaration order, then run 49977856767 due to a target-column name mismatch. Both defects were inspected and corrected without removing/weakening assertions. Commit `df9b7aa` uses the relationship register's exact `target_table_or_entity` column. A GitHub compare confirms the 13 commits from that tested commit to `52e8c091e9a5e36629f7d3b5f92e48a24a5a65e4` changed documentation/registers only; no test or application source changed after the passing run. Thus 175/175 remains valid for the same code at the current HEAD. This is offline regression only, not Apps Script/Sheets integration or TEST acceptance.

**Source-consumer census now completed for the current Document Control source implementation paths:**
- `Governance.gs`: create/submit/acknowledge/reject/approve writers mutate the current document row; `apiGetGovernanceData` returns only Project-filtered current document rows. No event/attempt/assignment history writer or read projection exists.
- `Security.gs`: current allowlist/request/response schemas and replay policies cover only create, submit, receipt, reject and approve. No reopen/resubmit, explicit issue, recipient registration/assignment/reassignment, attempt/event history or per-recipient receipt read API exists. Replay validates current-row status/identity but cannot bind to a persisted assignment.
- `index.html`: seven-column current-row document grid and basic forms only; no history timeline, issue-time recipient assignment or per-assignment receipt projection. Client-entered email is not recipient authority.
- `Code.gs`: no Document Control dataset in scoped CSV export; no Document Control content in executive dashboard/report, PMO digest or project-module report paths. Full backup is a workbook copy; template is header-only from runtime configuration; start-fresh backs up then clears the current document table. Import checks tab coverage and ordered headers, backs up, then replaces configured rows without complete row-level typed-FK/actor/event/append-only migration validation. Shared delete guard checks nine current evidence/supersession reference groups but not proposed event/attempt/transmittal/assignment/receipt entities.
- `ChangeSet.gs`: document metadata-only edits (`Title`, `Document_Type`, `Expiry_Date`); lifecycle/revision/supersession/receipt fields excluded; generic Document Control delete denied. Preserve this separation and exclude append-only event history from Change Set.
- `Database.gs` / `DatabaseSchemaManifest.gs`: only the current document table is declared; proposed attempt/event/assignment entities are not runtime tables.
- **Drive:** creation validates Drive_File_ID only as nonblank text. No file existence/access or Project folder membership check exists in the Document Control path. PMS-DOC-001 / DEP-063 remain OPEN; folder ownership remains an explicit target decision.
- Shared audit writes exist, but they are not the proposed append-only domain event log and do not supply per-parent event sequence, attempt linkage or immutable User_ID/system actor snapshots.

Detailed evidence is in `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §§19.1–19.2 and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §§13–14. Updated `MASTER_AUDIT_REGISTER.csv` (PMS-DOC-001/003), `DEPENDENCY_REGISTER.csv` (DEP-063/123/132), and `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` (XWP-065). No finding, dependency, XWP or gate was closed/promoted.

Register integrity checks after the changes: `MASTER_AUDIT_REGISTER.csv` 118 data rows / 11 columns; `DEPENDENCY_REGISTER.csv` 128 / 7; `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` 65 / 11; `WP03_ACCEPTANCE_TRACEABILITY.csv` 1,021 / 16; `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` 1,237 / 20; `RELATIONSHIP_REGISTER.csv` 168 / 8. Every parsed row in each file has its expected uniform width.

**Still open:** physical field types/nullability/defaults/keys/indexes/retention; exact snapshot schema and allowlisted system actor catalog; event-specific reason/correlation rules; locking/atomicity and append/read-back/reconciliation design; migration exception evidence and unresolved-actor reporting; backup/restore parity for future canonical event tables; zero-cost external receipt verification feasibility; explicit Project-folder ownership decision. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN.

No application runtime source, physical schema, manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed. Preserve Project → Module → Activity → Task → Sub-Task; historical IDs/data; no guessed mappings; TEST before Production; and no Production change without explicit authorization.

**Next exact action:** proceed to physical logical-to-physical closure for the four proposed attempt/event entities and the transmittal/recipient/receipt model, using the full source-consumer findings above. Define exact field encoding/nullability, snapshot structure, system actor allowlist, event-specific requiredness, unique keys/indexes, retention, concurrency and import exception rules. Keep these as proposed until reviewed and approved; do not implement or alter runtime/Production.

---
## LATEST VALIDATION UPDATE — WP-03 actor traceability validator repair — 2026-12-17

Follow-up to the shared-consumer census checkpoint: corrected commit `4dea118d2ff6f0b42c04447281d2a8b3b335f75d` removed the temporal-dead-zone error, but GitHub Actions run [49977856767](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49977856767) still failed **173/175**. Both failures were actor-relationship traceability assertions. Log inspection showed the relationship register header is `target_table_or_entity`, while the validator incorrectly read `target_table`, yielding an empty target key.

Corrective change: commit `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd` now compares against `row.target_table_or_entity`. The exact four relationship records remain required and are still compared by source table, source field, target entity and target key. No expected count or assertion was removed or weakened. A new workflow run for this correction has not yet been retrieved; **validation remains pending and no pass is claimed**.

Previous failure history remains: run 49977462366 on `bd403bd21ac5c4f051a8675c5dc8d1f5c595eda7` failed 173/175 due to declaration order. The first correction fixed that issue; run 49977856767 then exposed the target-column mismatch; `df9b7aa` addresses that second defect.

Source-consumer census, register changes and safety boundaries remain as documented in the preceding checkpoint. No application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-002/003 and DEP-123/132 remain OPEN; no gate or finding was closed/promoted.

**Next exact action:** verify a full Node.js offline regression on `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd` or a later authoritative-branch head. If it fails, inspect exact logs and fix the cause without weakening assertions. Then complete remaining dashboard/search/report and Drive lifecycle source review, reconcile registers, and proceed to physical schema closure only after source consumers and migration exceptions are resolved.

---
## LATEST SESSION CHECKPOINT — WP-03 shared Document Control consumer census and CI defect repair — 2026-12-17

Authoritative branch: `modernization/control-baseline`. This session resumed from recorded checkpoint `bd403bd21ac5c4f051a8675c5dc8d1f5c595eda7`. The failed full offline regression was GitHub Actions run [49977462366](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49977462366) on that commit: **173 passed, 2 failed**. Both failures had the same validator defect: `ReferenceError: Cannot access 'docActorRelationshipRows' before initialization` at `tests/core_execution_schema_spec_validator.js:466`, caused by using the `const` before its declaration.

Corrective change: commit `4dea118d2ff6f0b42c04447281d2a8b3b335f75d` moves the four-row actor-relationship selection before its first use. The assertion and expected count remain intact; no test was removed or weakened. A new CI run for the corrected commit was not yet returned by the available run lookup at the time of this checkpoint. **Do not claim the corrected commit passed until a new full workflow result is retrieved.**

Completed read-only source-consumer census and documentation reconciliation:
- `Code.gs` scoped CSV export (`apiExportScopedDatasetCsv`) has no Document Control dataset or export mapping. Current full backup (`apiCreateDatabaseBackupCopy`) is a full spreadsheet copy; header-only template uses configured runtime tables. `apiStartFreshDatabase` backs up then clears the current document table. No such operation was executed.
- `apiImportDatabaseFromGoogleSheet` / `assertDatabaseImportCoverage_` check populated-tab coverage and exact ordered headers, take a pre-import workbook copy, then replace configured table rows. The inspected import path does not provide complete row-level canonical FK, same-Project ancestry, actor/event envelope, event sequence, append-only or unresolved-actor migration validation.
- `assertDocumentRecordDeleteSafe_` checks nine current evidence/supersession reference groups but not proposed review attempts/events, transmittals, assignments or receipts. Target event history must be append-only and excluded from generic deletion, import overwrite and generic reset.
- `ChangeSet.gs` permits only document metadata fields (`Title`, `Document_Type`, `Expiry_Date`) and excludes lifecycle/revision/supersession/receipt fields; generic Document Control delete is denied. Preserve this separation.
- Active `index.html` exposes current-row document fields and basic lifecycle forms only; it has no attempt/event timeline, issue-time recipient assignment or per-recipient receipt history. Caller-entered email is not assignment proof.
- Exhaustive dashboard/search/report and Drive file permission/folder lifecycle review remains open; this checkpoint does not claim complete whole-application consumer closure.
- Detailed evidence recorded in `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §19.1 and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §13. Updated `MASTER_AUDIT_REGISTER.csv` (PMS-DOC-003), `DEPENDENCY_REGISTER.csv` (DEP-123/132) and `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` (XWP-065). Statuses remain OPEN; no finding, dependency, XWP or gate was closed/promoted.

Validation and safety boundary:
- The corrected validator source change is test-only; no application runtime source, physical schema, runtime manifest, live data, Apps Script/Sheets resource, backup/import/reset/export, Drive object, migration, email, TEST or Production environment was changed or accessed.
- Proposed actor fields/entities remain logical proposals; TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-002/003 and DEP-123/132 remain OPEN. External verification remains conditional on evidenced zero-cost deployment feasibility.
- Binding hierarchy remains Project → Module → Activity → Task → Sub-Task. Preserve historical data/IDs, do not guess mappings, validate TEST before Production, and do not modify Production without explicit authorization.

**Next exact action:** retrieve the workflow result for corrected validator commit `4dea118d2ff6f0b42c04447281d2a8b3b335f75d` (or latest branch head after tracking updates). If it fails, inspect logs and fix the defect without weakening assertions. Then complete the remaining dashboard/search/report and Drive lifecycle census, reconcile every relevant register and handoff, and only then close physical schema and migration details. No runtime implementation until the required design gates and authorization are satisfied.

---
## LATEST SESSION CHECKPOINT — WP-03 actor traceability and source-consumer inventory — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Latest verified checkpoint before this tracking update: `8e6b0f9ef390f2211571f16af6eb4eafcfc1e54f`. A GitHub Actions run was queued for this commit (run 49977392581); its result must be checked before claiming validation. The previous 175/175 offline regression belongs to commit `8f388a05436578d4c1fd44854d9f71c936e26616`, before the current WP-03 changes, and is not evidence for this checkpoint.

Completed in this session:
- Added 14 `TARGET_FIELD` records and four `TARGET_RELATIONSHIP` records to `WP03_ACCEPTANCE_TRACEABILITY.csv` for the §18 actor contract. These are clearly separated from source FIELD/RELATIONSHIP crosswalks; existing 771 source-field and 124 source-relationship counts remain unchanged. WP-03 currently contains 1,021 data records, including the 14 new target actor fields and four target conditional relationships.
- Extended the closure validator and tests to assert exact actor traceability counts and verify each new field/relationship against the canonical target dictionary and relationship register. Corrected the traceability row count assertion after parsing the CSV (all rows have the expected 16 columns).
- Added a source-consumer inventory to `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` §19 and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md` §12.

Verified source boundary:
- `Governance.gs` current revision/submit/reject/approve/receipt writers and governance read model use the existing document row.
- `Security.gs` contains the current RPC allowlist/request schemas, Project/permission checks and current-row receipt/replay guards.
- `Database.gs` and `DatabaseSchemaManifest.gs` declare only the current document table headers; no runtime declarations for the four proposed attempt/event entities were found.
- `index.html` renders the current document list/actions and has no attempt/event/assignment history projection.
- `ChangeSet.gs` includes the document domain and current-row workflow/delete protections; `Code.gs` has shared document-reference/delete and broad import/export/backup surfaces that still need detailed consumer closure.
- No current source writer was found for the four proposed entities, append-only event sequence allocation, immutable event actor snapshots, or system actor allowlist.

This confirms an implementation gap; it does not authorize source-code changes. The target event/attempt/assignment entities remain proposed logical design. Physical schema, runtime, manifests, live data, Apps Script/Sheets resources, TEST/DEVELOP/Production environments, migration, email and deployment were not changed. TST-DOC-002/003 remain NOT_STARTED; PMS-DOC-002/003 and DEP-123/132 remain OPEN. No audit finding, XWP or gate was closed/promoted.

**Next exact action:** check run 49977392581 for the latest checkpoint and repair any validation failures without weakening assertions. Then complete the source-consumer census for Code.gs import/export/backup, reports/search, Drive/document-reference lifecycle, audit projections, all API wrappers, and Change Set/event exclusions; record an explicit contract or evidence-backed N/A for every surface. Only after that close physical field/snapshot/sequence/retention/locking details and migration exceptions. Keep TEST before Production, no Production modification without explicit authorization, and preserve the zero-additional-operating-cost constraint.

---

## LATEST SESSION CHECKPOINT — Document Control actor-field reconciliation and offline validation — 2026-12-17

Authoritative branch: `modernization/control-baseline`. The reconciled design/test commit is `8f388a05436578d4c1fd44854d9f71c936e26616`. GitHub Actions [run 49976776581](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49976776581) completed successfully: **175 passed, 0 failed**, Node.js offline regression. Two intermediate runs failed while the existing register validator still expected the pre-change counts; the failures were inspected, the validator was extended to distinguish approved physical/logical fields from proposed logical actor fields, and exact count/relationship assertions were updated. The final run passed; no assertion was removed or weakened.

Completed:
- Added 14 proposed logical actor fields to the closure matrix and canonical target field dictionary: two review-attempt submitter fields plus four actor-envelope fields on each of three event entities.
- Added four conditional User relationships to the relationship register and closure matrix: one new-attempt submitter FK and three conditional USER event-actor FKs. SYSTEM requires an allowlisted System_Actor_Code and null User_ID; LEGACY_UNRESOLVED is migration-only, with typed actor refs null. All actor categories require immutable snapshots.
- Extended TST-DOC-002/003 with positive/negative USER/SYSTEM actor scenarios, runtime rejection of LEGACY_UNRESOLVED, conditional-field validation, historical unresolved identity preservation and snapshot immutability.
- Extended the offline schema validator and tests to verify 14 proposed actor fields, four conditional relationships, the expanded closure matrix and register counts while preserving the existing 108 approved target-field count and existing acceptance-crosswalk coverage.

Current verified counts: closure matrix 1,237 data records; 14 proposed actor-field rows; 45 canonical target relationship rows; relationship register 168 rows; canonical target dictionary 122 rows (108 approved logical/physical fields plus 14 proposed actor fields). The existing 108 approved target-field coverage remains distinct from the 14 unapproved logical proposals.

No runtime/source behavior, physical schema, manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, email or deployment changed. PMS-DOC-002/003 and DEP-123/132 remain OPEN; TST-DOC-002/003 remain NOT_STARTED; no XWP, audit finding or gate was closed/promoted. Offline 175/175 is not Apps Script/Sheets integration or isolated TEST acceptance.

**Next exact action:** reconcile the new actor fields with WP-03 acceptance traceability and complete the whole-application source-consumer review for revision, transmittal and recipient-assignment actor provenance (API writers/readers, UI, reports, exports, imports and audit projections). Then close exact physical encoding/nullability, snapshot schema, system actor allowlist, event-specific requiredness, keys/indexes/retention and migration exception evidence. Do not promote these logical proposals to physical schema or implementation approval. Keep external receipt verification fail-closed until zero-cost deployment feasibility is evidenced; TEST precedes Production and Production remains explicitly unauthorized.

---

## LATEST SESSION CHECKPOINT — Document Control actor-field register reconciliation — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Verified branch HEAD before this checkpoint update: `d9b9d541b81843040bb793bcad8e36c925a18342`. The four preceding sequential documentation commits added the proposed actor-field rows and conditional actor relationships described below. No source/runtime/test code, physical schema, manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, email or deployment was changed.

Completed this bounded documentation reconciliation:
- Added 14 proposed logical actor-field records to `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`: submitter User reference and immutable submitter snapshot for review attempts; and Actor_Type, conditional Actor_User_ID, conditional System_Actor_Code and immutable Actor_Identity_Snapshot for each of the three event entities.
- Added four conditional User relationships to `RELATIONSHIP_REGISTER.csv`: one required-for-new-attempt submitter relationship and one conditional USER-actor relationship for each event entity.
- Added the same 14 proposed logical fields to `CANONICAL_TARGET_FIELD_DICTIONARY.csv`.
- Extended `TST-DOC-002` and `TST-DOC-003` expected results/evidence with positive and negative USER/SYSTEM actor cases, migration-only LEGACY_UNRESOLVED handling, immutable snapshots and fail-closed conditional-field validation.
- Existing DEC-020/021/022 and the Project → Module → Activity → Task → Sub-Task hierarchy remain unchanged. DEP-123/132 and PMS-DOC-002/003 remain OPEN; TST-DOC-002/003 remain NOT_STARTED. No finding, dependency, XWP or gate was closed/promoted.

Important limitation: these are proposed logical records only. Physical field encodings/nullability, exact snapshot schema, system-actor allowlist, event-specific requiredness, keys/indexes/retention, complete source/UI/read/report/export/import consumers and register-integrity/test validation remain open. The actor fields do not constitute physical schema approval or implementation authorization. `LEGACY_UNRESOLVED` is migration-only and must never be emitted by runtime writes; no actor is inferred from email, name or role.

**Next exact action:** reconcile these new logical field rows with WP-03 acceptance traceability and the complete Document Control source-consumer inventory; then close the remaining physical specification questions and validate all register integrity/count checks without weakening assertions. Keep external receipt verification fail-closed pending evidence of zero-cost deployment feasibility. No TEST or Production changes without separate authorization.

---

## LATEST SESSION CHECKPOINT — Document Control actor identity and event contract — 2026-12-17

Live repository recheck at session start: default branch `main`; authoritative branch `modernization/control-baseline`; only those two branches were returned by the complete paged branch search. The branch-ref lookup resolved to pre-session HEAD `926b88d47048efd4098c670bb97590745733e0ce`; the preceding checkpoint's recorded HEAD `e74b9873084ca8aaea3508a7e029521ae0ec914e` was therefore stale. Commit `926b88d` changed only the continuation prompt. GitHub Actions push run [49971971344](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49971971344) completed successfully for that commit. The preceding full offline suite was 175/175 on `e74b987`; no application/test source changed in the prompt-only commit. Offline CI is not Apps Script/Sheets integration or TEST acceptance.

Completed this bounded design tranche:
- Read the required continuation prompt and all seven mandatory control documents on the authoritative branch, plus the Document Control proposal and relevant decision/dependency/relationship evidence.
- Added proposal §18 defining stable actor identity and event-field semantics for `Document_Revision_Review_Attempts`, `Document_Revision_Events`, `Document_Transmittal_Events` and `Transmittal_Recipient_Assignment_Events`.
- New internal submissions and user-originated events require authenticated stable `User_ID` plus immutable identity snapshot. SYSTEM is an explicit allowlisted autonomous-actor exception, never an authentication fallback. `LEGACY_UNRESOLVED` is migration-only; historical email snapshots are never guessed into User FKs. External recipient proof remains bound to its exact assignment and separate identity namespace.
- Defined event envelope, conditional actor references, attempt/event linkage, sequence/locking, state/audit correlation and fail-closed/reconciliation behavior. Exact physical types, snapshot shape, indexes, retention and system-event allowlist remain open for whole-application schema closure.
- Updated DEP-123/132 actor-identity requirements and programme tracking. No audit finding/dependency/XWP was closed; TST-DOC-002/003 remain NOT_STARTED; no gate was promoted.

No runtime or test source, physical schema, manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, email or deployment was changed. Binding hierarchy, zero-cost, preservation/no-silent-correction, TEST-before-Production and explicit Production authorization remain unchanged.

**Next exact action:** reconcile the §18 actor fields and conditional User relationships into the canonical schema closure matrix, relationship register and field dictionary; then complete the four event entities' exact field types/nullability/keys/indexes/retention and source reader/UI/report/export/import consumers. Keep external receipt verification fail-closed until actual zero-cost deployment feasibility is evidenced.

---

## LATEST SESSION CHECKPOINT — Document Control cross-feature evidence reconciliation — 2026-12-17

Authoritative branch `modernization/control-baseline` was reverified at HEAD `e74b9873084ca8aaea3508a7e029521ae0ec914e`; default branch `main` remains non-authoritative. Branch inventory remains the two branches `main` and `modernization/control-baseline`.

**Offline regression:** GitHub Actions run [49971870181](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49971870181) passed on this HEAD: **175 passed, 0 failed**, Node.js offline suite. This does not establish Apps Script/Sheets integration or TEST acceptance.

Completed a focused consumer review across Governance.gs, Code.gs, ChangeSet.gs, DatabaseSchemaManifest.gs and active index.html:
- Confirmed nine cross-feature source consumers: Change Requests, Unified Actions, Quality Inspections, Quality NCR, Quality Actions, Quality Acceptance, EVM Earned Value Evidence, EVM Actual Costs and EVM Period Controls.
- Reconciled their canonical target identity to `Document_Revisions.Document_Revision_ID` in the relationship register and closure matrix. Candidate field names distinguish supporting, evidence and closure evidence revision-ID collections.
- Kept normalized association rows versus typed collection storage explicitly unresolved for whole-application schema review; no JSON/storage shape was silently approved.
- Preserved source-specific same-Project/Approved checks and timing: Change Request creation and transition; Quality result/closure/verification/acceptance; EVM evidence review and period-control approval. Optional and conditional requiredness remains distinct.
- Confirmed the generic delete guard protects all evidence consumers and revision supersession references; target referential protection must cover the same complete consumer set.
- Confirmed generic Change Set document updates are restricted to Title, Document_Type and Expiry_Date; workflow, revision, supersession, transmittal and receipt fields remain on dedicated lifecycle paths.
- Confirmed the active Document Control UI has a seven-column list and Draft creation form, but lacks revision-attempt history, reopen/resubmit, recipient registration/assignment/reassignment and per-recipient receipt history. No dedicated Document Control CSV export was found in the reviewed active UI/API path.
- Confirmed documents are Project-scoped; the source has no Module_ID. Do not infer a Module relationship.

Updated proposal §17, the canonical schema closure matrix, relationship register and XWP-065. All source table/field names remain migration-source references only. No historical recipient was inferred and no receipt was promoted from an unassigned email snapshot.

Still open: stable actor User_ID FK/identity-snapshot contract for revision, transmittal and assignment events; exact event-field requiredness and system-event exceptions; normalized evidence-link storage decision; complete field type/nullability/default/key/index/retention closure; external Drive file verification; and zero-cost external verification deployment feasibility. Findings/dependencies remain OPEN; TST-DOC-002/003 remain NOT_STARTED. No finding closed or gate promoted.

No application runtime source, physical schema, runtime manifest, live data, TEST/DEVELOP/Production resource, migration, email or deployment changed. Programme documentation and closure-register/test count assertions were updated only. Gate 1 remains OPEN; Gates 2–6 NOT_STARTED; WP-03 remains AUDITING/design closure; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependencies remain OPEN; replay remains 31 implemented / 29 fail-closed.

**Next exact action:** define the stable actor identity and event-field contract for Document_Revision_Review_Attempts, Document_Revision_Events, Document_Transmittal_Events and Transmittal_Recipient_Assignment_Events. Require stable User_ID for new internal events, preserve historical email snapshots without guessed links, and explicitly define system/external-event exceptions. Then finish field types, nullability, uniqueness and normalized evidence-link storage before any physical schema approval.


## LATEST SESSION CHECKPOINT — Document Control field and relationship closure — 2026-12-17

Authoritative branch `modernization/control-baseline` was reverified at HEAD `2c100bb471980101c59ea9cbfef8a23e20fe8a15`. Default branch `main` remains non-authoritative. Branch inventory remains `main` and `modernization/control-baseline`.

**Offline regression:** GitHub Actions run [49971361120](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49971361120) completed successfully on commit `2c100bb471980101c59ea9cbfef8a23e20fe8a15`: **175 passed, 0 failed**, Node.js offline suite. The closure-register count assertions and validator were updated to reflect the 13 additional logical relationship records; assertions were not removed or weakened. No TEST environment acceptance is inferred.

Completed bounded Document Control design work:
- Reconciled DEC-022 recipient cardinality and added 13 logical relationship candidates across revision attempts/events, external recipients, transmittals, assignments, receipts, verification attempts and lifecycle events.
- Added explicit Pending / Partially received / Fully received derivation from all issued recipient assignments; recipient set freezes at issue; post-issue correction requires cancel/supersede/reissue.
- Mapped all 26 source revision fields to proposed canonical target dispositions in DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md §16 and the closure matrix.
- Repointed the source supersession crosswalk to canonical `Document_Revisions.Document_Revision_ID`; source `Document_Register` names/fields/IDs remain migration references only.
- Classified source receipt email/time/comments as unverified migration evidence, not recipient assignment or accepted receipt. Source actor emails remain snapshots; stable User_ID mapping requires exact evidence. No earlier review attempts are fabricated from current-row snapshots.
- Completed controlled-reopen authorization review: recommend `Document_Control.approve` under the exact active Project Assignment grant; resubmission uses `Document_Control.edit`. No role-name grant, role ceiling, new resource/action or permission migration is inferred.
- Updated DEP-123/132 and XWP-059/065. Findings/dependencies/XWPs remain OPEN; TST-DOC-002/003 remain NOT_STARTED. No finding was closed or gate promoted.

Current closure register totals: RELATIONSHIP_REGISTER 164 rows; CANONICAL_SCHEMA_CLOSURE_MATRIX 1,219 rows; 41 canonical target relationship rows and 165 combined relationship records. Existing source-field coverage totals remain unchanged. The matrix diff preserves the original row formatting and changes only the 27 Document Control source-field disposition rows plus 13 appended logical relationship rows.

Still open: exact target actor User_ID relationships and event-field requiredness; complete reader/UI/report/export/import consumer reconciliation for all 26 fields; final type/nullability/default/key/index/retention design; Drive file verification; full revision-chain migration exception handling; actual zero-cost external verification feasibility (deployment access/executeAs, account/domain restrictions, MailApp authorization/quota); and TEST acceptance.

No application runtime source, physical schema, runtime manifest, live data, TEST/DEVELOP/Production resource, migration, email or deployment changed. Test count assertions/helper and programme documentation were updated only. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; WP-03 remains AUDITING/design closure; 89 acceptance scenarios remain NOT_STARTED; 64 cross-work-package dependencies remain OPEN; replay remains 31 implemented / 29 fail-closed.

**Next exact action:** finish the Document Control actor identity and event-field contract, then verify the source reader/UI/report/export/import consumers against the 26-field disposition. Close the physical schema proposal only after exact types, nullability, keys, uniqueness and retention are evidenced. Keep historical receipt snapshots unassigned and external verification fail-closed until platform feasibility is proven. Continue whole-application design closure; no runtime or environment mutation without separate authorization.


## LATEST SESSION CHECKPOINT — DEC-022 relationship and lifecycle reconciliation — 2026-12-17

The live authoritative branch was verified at the pre-work head `b77ee71b77b0a1698810d119b7429226cd76542d`; the only commit after its parent changed the continuation prompt to record CI run 49969215072. Branch inventory: `main` (default, non-authoritative) and `modernization/control-baseline` (authoritative). Latest recorded offline CI succeeded on `f3d19bb54ab4bc110c73b1205790b2fc3297da00`; this is not TEST acceptance.

Completed a bounded logical design reconciliation for DEC-020/021/022:
- Removed the stale proposal statement that recipient cardinality was unresolved. Multiple recipients with independent receipts are binding; one recipient is one assignment.
- Added candidate logical entities and relationships for Document_Revisions, review attempts/events, External_Recipients, Document_Transmittals, recipient assignments/events, receipts, external verification attempts and transmittal lifecycle events.
- Defined same-Project scope, exactly one recipient per assignment, zero-or-one accepted receipt per assignment, append-only history, frozen recipient set, and cancel/supersede/reissue invariants.
- Defined Pending / Partially received / Fully received as derived acknowledgement progress across all issued assignments, not a directly editable lifecycle state.
- Added 13 logical relationship candidates to RELATIONSHIP_REGISTER.csv and CANONICAL_SCHEMA_CLOSURE_MATRIX.csv. The records are explicitly marked proposed logical contracts, not physical schema approval.
- Updated DEP-132 and XWP-065. Existing finding/dependency/XWP statuses remain OPEN; TST-DOC-003 remains NOT_STARTED and its current acceptance coverage already includes independent receipts and issue/cancel/reissue controls.

The source table name `Document_Register` and its identifiers are migration-source references only. The candidate target entity uses canonical `Document_Revisions` naming; source IDs may be preserved only through explicit collision-safe mapping. No legacy source name is proposed as a target convention.

Still open: final physical table/field/key/index/retention design; full schema/consumer reconciliation; controlled-reopen `Document_Control.approve` role/grant review; actual zero-cost external verification feasibility (deployment access/executeAs, account/domain restrictions, MailApp authorization/quota); and offline implementation/acceptance. No application/test source, physical schema, runtime manifest, live data, TEST/DEVELOP/Production resource, migration, email or deployment changed.

Programme position unchanged: Gate 1 OPEN; Gates 2–6 NOT_STARTED; WP-03 AUDITING/design closure; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependencies OPEN; replay remains 31 implemented / 29 fail-closed.

**Next exact action:** complete the controlled-reopen authorization/role-grant review against DEC-019 and DEC-020, then reconcile Document Control candidate fields and event/receipt lifecycle with the full canonical schema closure matrix and migration/consumer contracts. Keep external verification fail-closed until zero-cost platform feasibility is evidenced. No runtime implementation or environment mutation without separate authorization.


## CURRENT DESIGN CHECKPOINT — Document Control — 2026-12-17

Read `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` after DEC-020/021. The proposal is source-backed but not yet a physical schema approval. It covers append-only revision events, both rejected-revision recovery paths, safe revision sequence/supersession, registered internal/external recipient identities, explicit transmittal assignments and immutable receipts. External verification channel is unresolved and must be zero-additional-cost compatible.

**One user clarification remains:** Should one transmittal support multiple independently assigned recipients with separate receipts, or exactly one assigned recipient? The proposal recommends multiple; do not treat this as approved until confirmed.

Keep PMS-DOC-002/003, DEP-123/132, XWP-059/065 OPEN and TST-DOC-002/003 NOT_STARTED. Do not change application source, physical schema, live data, TEST/DEVELOP/Production, migrate, send email or deploy without separate authorization. Preserve Project → Module → Activity → Task → Sub-Task, zero-cost, TEST-before-Production and no-Production-change constraints.

---

## USER-APPROVED DOCUMENT CONTROL DECISIONS — 2026-12-17

Read DEC-020 and DEC-021 in full. Both are binding design decisions, not implementation authorization.

- Rejected revisions: Option C — both controlled same-revision reopen/resubmission with append-only review-attempt history and creation of a new sequential revision linked to the latest Approved predecessor. Preserve rejection events and all historical lineage.
- Transmittal recipients: Option C — registered internal PMS-VRY users and formally registered external recipients with distinct identity, authorization and verification. Persist explicit assignment to the exact Project/document revision/transmittal. External verification must be zero-additional-cost compatible. Never infer historical recipients.
- Tracking: PMS-DOC-002 / DEP-123 / XWP-059; PMS-DOC-003 / DEP-132 / XWP-065; TST-DOC-002 / TST-DOC-003. Findings/dependencies/XWPs remain OPEN; tests remain NOT_STARTED.
- No implementation, schema initialization, live storage access, TEST/DEVELOP/Production mutation, migration, email dispatch or deployment is authorized.

**Next exact action:** complete the target contracts for revision attempt/event history, sequence/supersession lineage, registered internal/external recipient identity, transmittal assignment and receipt proof. Reconcile schema, API authorization, UI/readback, audit, migration exceptions and deterministic offline acceptance; then continue the remaining whole-application design closure. Preserve Project → Module → Activity → Task → Sub-Task, zero-cost, TEST-before-Production and explicit Production authorization constraints.

---

## LATEST SOURCE-CONTRACT REVIEW — 2026-12-17

Read-only Change Set and Document Control review completed.

- Change Set: current source already preauthorizes every operation's exact canonical resource Edit/Delete action and Project assignment under the execution lock, before Prepared journal/business writes. The old missing-preflight wording in PMS-SEC-024 / DEP-126 was stale and is corrected. Both remain OPEN pending TST-SEC-014 behavioral and isolated TEST acceptance.
- Change Set provenance remains blocked for Document_Register and Quality_Inspections (PMS-API-009 / DEP-114). DEP-070 append-only attempt history and DEP-069 reconciliation evidence retention remain open.
- Document Control: existing findings PMS-DOC-001, PMS-DOC-002, PMS-GOV-005, PMS-SCH-024 and dependencies DEP-063/064/123/055 remain open.
- New finding PMS-DOC-003 / DEP-132: transmittal receipt is not bound to a persisted intended recipient; caller-supplied authenticated email is accepted without matching an assigned recipient. TST-DOC-003 added, NOT_STARTED. Historical recipients must not be guessed.
- No application/test source or live environment changed. Replay remains 31 implemented / 29 fail-closed. No gate, acceptance, dependency or finding was closed; no implementation or Production authorization was granted.

**Next:** consolidate the remaining source findings into bounded canonical target contracts and acceptance coverage; retain fail-closed behavior wherever provenance or authorization cannot be proven. Preserve the canonical hierarchy Project → Module → Activity → Task → Sub-Task and all zero-cost/TEST-before-Production/no-Production-change constraints.

---

## LATEST REGRESSION VERIFICATION — 2026-12-17

The offline regression initially found one documentation-induced failure: the authorization crosswalk had 15 columns while the repository test requires exactly 14 (174/175 passed). The crosswalk was corrected without changing the test: the canonical target endpoint names are now recorded inside the existing `Canonical_Target_Resource_Action_Disposition` field, and the original 14-column schema is restored. No test was weakened or modified.

GitHub Actions run **49962498812** on commit `073c1f0a0068e98c69d252dfd37e21f5ad9ad918` completed successfully: **175 passed, 0 failed**, Node.js 24. The full offline regression job ran every repository test file. The latest source/test baseline remains unchanged; all work in this continuation is documentation-only. Do not describe the earlier 174/175 run as the final result.

The current crosswalk is 14 columns on every row and retains canonical endpoint mappings in the existing target-disposition field. Canonical hierarchy remains **Project → Module → Activity → Task → Sub-Task**. All source legacy identifiers are migration references only. Replay coverage remains **31 implemented / 29 fail-closed**. No audit/dependency status, gate, acceptance status or implementation authorization changed.

**Next:** continue Change Set execution and Document Control revision source-contract/replay reviews. Preserve the zero-cost, TEST-before-Production and no-Production-change constraints.

---

## LATEST CHANGE GOVERNANCE SOURCE REVIEW — 2026-12-17

Reviewed Change Request approval stages, Change Request transitions, and Unified Action create/update/transition contracts. Confirmed the existing PMS-SEC-026 / DEP-128 action-separation issue: the source chooses Approvals.edit or Approvals.approve from the requested status, not stage existence, so new stages can be created without Approvals.create or directly in a decision state. A further stage-level segregation gap is now recorded in the same finding: the assigned approver is checked against the authenticated actor, but not against the parent Change Request.Requested_By; final-transition actor independence does not prevent the requester from deciding their own stage. The target must reject requester self-decision at the stage boundary.

Also confirmed DEP-113: approval assignees/delegators are persisted as email snapshots without Assigned_To_User_ID; DEP-121: ordinary Unified Action update can change Source_Module/Source_Record_ID; DEP-096: source record ownership is checked but no separate source-feature View grant is checked in the current source writer. `apiTransitionUnifiedAction` already has source-rule replay reauthorization; it was not newly enabled. Full source analysis is in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 14 and the crosswalk. Existing findings/dependencies remain OPEN; no duplicate finding or replay policy was added.

No application/test source or live environment was changed. Programme gates and acceptance status remain unchanged. Replay remains **31 implemented / 29 fail-closed**.

**Next:** continue the remaining Change Set execution and Document Control revision source-contract/replay reviews; preserve immutable approval history, exact source provenance and fail-closed behavior.

---

## LATEST EVM CALCULATION / SNAPSHOT SOURCE REVIEW — 2026-12-17

Reviewed `apiCalculateEvmPeriod`. The current source gate is `Financials.create` through the legacy alias resolver; target is `Financial_Monitoring.create`. The writer requires the latest approved time-phased baseline, matching period-end dates, cumulative Approved EV/AC rows and one independently Approved completeness control per period. It stores immutable cumulative EV and AC source ID arrays and calculated metrics. However, the calculation path does not itself revalidate every EV execution-node ancestry, Quality Acceptance source and current evidence-document approval; cumulative AC/EV and derived metrics need finite-result guards; and the snapshot reader does not reconcile both source ID arrays (existing PMS-SCH-022, PMS-SCH-024, PMS-NUM-001 / DEP-052, DEP-055, DEP-095). Replay remains fail-closed pending deterministic full source/control/provenance/formula reconstruction. Evidence is in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 13 and the crosswalk.

Replay remains **31 implemented / 29 fail-closed**. No replay policy, audit/dependency status, gate, acceptance status or implementation authorization changed. No application/test source or live environment was changed. The latest documentation-head workflow remains pending/queued until a completed conclusion is returned; no new test pass is claimed.

**Next:** continue the remaining EVM/Change Governance source-contract review; keep unresolved endpoints fail-closed.

---

## LATEST PROGRESS LOG / REVIEW SOURCE REVIEW — 2026-12-17

Reviewed `apiSaveProgressLog` and `apiReviewProgressLog`. Target authorization must distinguish `Progress.create|edit|approve` from conditional `Project_Schedule.edit`: the latter is required only when an approved privileged workflow synchronizes a linked leaf Activity. These paths may update Activity progress/quantity/status/dates, recalculate hierarchy/Project roll-ups and write audit; rollback/read-back spans the secondary effects. A Progress approval must never imply schedule Edit. Completed replay remains fail-closed because current log status cannot prove whether the original request applied the Activity changes or reproduce the exact roll-up/audit response. Detailed source contract is in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 12.

No replay policy was enabled; coverage remains **31 implemented / 29 fail-closed**. No audit/dependency status, gate, acceptance status or implementation authorization changed. No source/test code or live environment was changed.

**Next:** continue with the remaining high-impact progress/quality/EVM cross-ledger replay candidates; keep all uncertain paths fail-closed.

---

## LATEST QUALITY ACCEPTANCE / DERIVED PROGRESS SOURCE REVIEW — 2026-12-17

Reviewed `apiRecordQualityAcceptance` and the project progress engine. The source requires `Quality_Management.approve`, Project assignment, exactly one Activity/Task/Sub-Task execution target, same-Project ancestry and active state; Accepted Quantity-Based mode requires a leaf node. Evidence requires unique same-Project Approved document revisions. The optional source `WBS_ID` is only checked for same-Project ownership, not compared to the selected node's derived Module (existing PMS-GOV-002). The operation appends acceptance and audit, then recalculates derived progress; the response includes a generated ID and roll-up. Completed replay remains fail-closed because request-to-acceptance/audit provenance and current evidence/roll-up state cannot be safely reconstructed without rerunning mutations.

Source node fields/enums are migration references only. The target uses canonical typed Activity, Task and Sub-Task identity; do not retain source `SUB_ACTIVITY`/ambiguous `TASK` labels as target values. Detailed evidence is in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 11. Replay remains **31 implemented / 29 fail-closed**; no audit/dependency status or gate changed, no code/test source or live environment changed.

**Next:** continue the remaining source-specific replay review, including progress submission/review and any conditional Activity synchronization; keep unresolved endpoints fail-closed.

---

## LATEST HIERARCHY LIFECYCLE SOURCE REVIEW — 2026-12-17

Reviewed the source Module/Activity and Task/Sub-Task archive/restore workflows. The existing execution-node restore path resolves legacy parent discriminators but does not itself enforce the canonical immediate Task parent before attempting restoration; the progress engine rejects direct Module/Activity Sub-Task ancestry later, triggering rollback. The target must enforce the typed `Task_ID` parent before mutation. The execution-node lifecycle also accepts but does not persist its reason argument (DEP-131 remains OPEN). All entity Archive and Restore actions remain separate from Edit under DEC-013/DEP-112/DEP-125. Full evidence is in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 10 and `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md` section 13.

Replay remains **31 implemented / 29 fail-closed**. No audit/dependency status, gate, acceptance status or implementation authorization changed; no source/test code or live environment was changed. The latest documentation-head GitHub Actions run is still pending at the time of this note; do not claim a new pass until it completes.

**Next:** review the Quality Acceptance and derived-progress replay contracts against the canonical leaf-node and evidence-document requirements; preserve fail-closed behavior where current source/evidence provenance cannot be reconstructed.

---

## LATEST HIERARCHY SOURCE-CONTRACT REVIEW — 2026-12-17

The canonical hierarchy remains **Project → Module → Activity → Task → Sub-Task**. Source-to-target API names are recorded in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 8 and the crosswalk's `Target_Endpoint_Name` column. In particular, source `apiSaveSubActivity` writes logical Task and maps to target `apiSaveTask`; source `apiSaveTask` writes logical Sub-Task and maps to target `apiSaveSubTask`. Neither source function name is to be reused as a mismatched target name.

The focused source review of `apiSaveActivity` and `apiSaveExecutionDependency` is recorded in section 9. It confirms conditional dependency authorization, same-Project hierarchy/ancestry checks, separate CPM relationship ownership, cycle/duplicate protection, progress roll-ups, audit and compensating rollback. Both remain fail-closed for completed replay because current state cannot uniquely reconstruct the original multi-record, audit and derived-response effects. No replay policy was enabled; count remains **31 implemented / 29 fail-closed**.

No source or test code changed. No audit/dependency status, gate, acceptance status or implementation authorization changed. The last completed offline regression remains run 49959268508 (175 passed, 0 failed) on its recorded source/test baseline; subsequent changes are documentation-only. A workflow run associated with the current documentation head is pending and must not be described as passed until it completes.

**Next:** continue the remaining source-specific replay review, prioritizing Project/Module/Activity/Task/Sub-Task lifecycle and derived progress/Quality Acceptance paths. Keep unresolved replay endpoints fail-closed and keep all live environments untouched.

---

# FOLLOW-UP SOURCE REVIEW ADDENDUM — 2026-12-17 — PROJECT CREATE CONTRACTS

A focused source review of `apiCreateProject` and `apiCreateProjectBaseline` has been added to `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md`, and their crosswalk evidence has been expanded.

- `apiCreateProject`: current authorization is `Projects.create` with no Project ID; it writes a Project, creator Project_Assignments row and CREATE_PROJECT audit event with compensating rollback. The idempotency ledger does not provide a durable unique link to those secondary writes/audit event. A generated ID and matching current row alone do not prove the original create. Replay remains fail-closed.
- `apiCreateProjectBaseline`: current source requires `WBS_Schedule.approve`, active Project and no unapplied approved Change Request; it captures an immutable snapshot, while the response omits `Snapshot_JSON` and audit Updated_Value records only ID/Project/revision. The original snapshot cannot be proven from the cached response. Replay remains fail-closed.
- Replay count remains **31 implemented / 29 fail-closed**. No policy was enabled, no target authorization mapping was approved, and no audit/dependency status changed.

**Next:** continue the source-specific review of the remaining create/update and hierarchy workflows. Do not add replay policies where request-to-write provenance, current authorization, ownership, secondary effects or exact response disclosure cannot be fully proven. Keep all uncertain endpoints fail-closed.

---

# LATEST VERIFIED SOURCE/TEST CHECKPOINT — 2026-12-17

**Authoritative branch at test time:** `modernization/control-baseline`, commit `e9c7af11322c72700dc8d0d404bb4724375db6cf`.  
**GitHub Actions:** [run 49959110646](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49959110646), workflow run 138 — **175 passed, 0 failed**, Node.js 24. The workflow executed every repository test file; the final lock-release flush recovery case passed.  
**Source/test scope:** the 10 commits after `bbc2764cffe933bd4bdf3676cc813dc02044bc30` are documentation-only; no application or test source changed. The replay review remains **31 implemented / 29 fail-closed**. No new replay policy was enabled.  
**Limit:** offline regression only; not Apps Script/Sheets integration, TEST acceptance, migration readiness or Production readiness. No live environment or deployment was accessed or changed. The documentation-only commit(s) following this test do not change the tested source.

---

# LATEST CHECKPOINT ADDENDUM — 2026-12-17 — DOCUMENTATION HEAD REGRESSION VERIFIED

**Authoritative branch HEAD:** `30d1d63ced9b7e37aa28e078fecc93cb031e4210`  
**Source/test baseline:** `bbc2764cffe933bd4bdf3676cc813dc02044bc30` (source files unchanged in the documentation-only commits after this baseline).  
**GitHub Actions:** [run 49958701935](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49958701935), job “Complete Node.js offline regression” — **175 passed, 0 failed**, Node.js 24. The workflow ran every repository test file and completed successfully. The log also confirms the final lock-release flush recovery test passed.  
**Branch inventory:** `main` (default, non-authoritative) and `modernization/control-baseline` (authoritative). Default-branch HEAD recorded as `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`.

## What changed since the source/test baseline

The five commits after `bbc2764` are documentation-only. They added `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md`, corrected five source-evidence rows in `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv`, and updated `WORK_PACKAGE_STATUS.md`, `SESSION_HANDOFF.md`, `MASTER_CONTROL.md` and this continuation prompt. No application source, test source, target authorization decision, audit status or dependency status changed.

## Current replay position

**31 implemented source-rule replay policies / 29 fail-closed endpoints** of 60 idempotent endpoints. No new policy was enabled by the remaining-endpoint review. The five crosswalk corrections are source-description corrections only; they do not approve target resource/action mappings.

## Exact next action

Continue the remaining 29 endpoint source-contract analysis, selecting the next create/update candidate only if the entire current authorization, actor identity, generated-record resolution, Project ownership/assignment, secondary writes, audit evidence and exact response disclosure can be reconstructed read-only and behaviorally tested. Otherwise retain fail-closed behavior. Do not modify live Apps Script/Sheets, permissions, Script Properties, triggers, TEST/DEVELOP/Production data, or deploy. Keep the audit/dependency/acceptance/work-package/handoff registers synchronized; change audit/dependency statuses only when supported by new evidence.

---

# LATEST VERIFIED CHECKPOINT — 2026-12-17 — 31 SOURCE-RULE REPLAY POLICIES VERIFIED

**Authoritative branch:** `modernization/control-baseline`  
**Source/test commit:** `bbc2764cffe933bd4bdf3676cc813dc02044bc30`  
**GitHub Actions:** [run 49957608488](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49957608488) passed **175/175** Node.js offline tests; 0 failed, 0 cancelled, 0 skipped.  
**Branch HEAD before this documentation update:** `bbc2764cffe933bd4bdf3676cc813dc02044bc30`.  
**Default branch:** `main`, HEAD `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; it is not authoritative. The remote branch inventory contains only `main` and `modernization/control-baseline`.

## Replay-policy progress

The authorization crosswalk now records **31 implemented source-rule replay policies / 29 fail-closed endpoints** among 60 idempotent mutation endpoints. This is current-source replay reauthorization only; it does not approve draft target permission mappings or close underlying audit findings.

Two additional create-replay policies are implemented and behaviorally tested:

- `apiSaveMeetingRecord`: current `Meeting_Management.create`, Project assignment and active Project; unique current Meeting_ID and same-Project ownership; same original creator; current Scheduled state; current chair membership; exact minimal success response.
- `apiSaveChangeRequest`: current `Change_Management.create`, Project assignment and active Project; unique current Change_Request_ID and same-Project ownership; `Requested_By` must match the authenticated actor; current Draft state; current supporting-document validity and captured source-baseline identity/revision; exact minimal success response.

The EVM tranche remains eight of nine implemented. `apiCalculateEvmPeriod` stays fail-closed: its calculation path does not itself revalidate all current execution references, Quality Acceptance links and approved evidence documents needed for safe replay disclosure. Full cumulative formula, control, provenance and exact snapshot recomputation is also still required. Do not weaken this to ID/status-only matching.

## Remaining review and programme status

The remaining 29 unresolved endpoints cover Project creation/baselines, WBS/Activity/Task/Dependency writes, progress, Quality Acceptance, Change Governance transitions/approvals, calendar, trigger, escalation, deletion and archive workflows. Complex multi-record writes, progress rollups, hierarchy/reference checks, deferred capabilities and deletion audit correlation remain distinct replay-policy blockers. Continue the holistic source review; add policies only where current authorization, ownership, actor, response disclosure and side effects can be completely reconstructed and behaviorally tested.

Existing findings remain OPEN: `PMS-SCH-024`, `PMS-NUM-001`, `PMS-SCH-022`, `PMS-SEC-022 / DEC-013`, and `PMS-SEC-023 / DEC-014`. No new finding was created and no audit/dependency status changed. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; 89 acceptance scenarios remain NOT_STARTED; 64 cross-work-package dependency groups remain OPEN; WP-03 remains AUDITING.

## Verification and boundary

The 175/175 result is the complete Node.js offline regression on the exact source/test commit above. It does not establish Apps Script/Sheets integration, TEST acceptance, migration readiness or Production readiness. No live spreadsheet, Apps Script runtime, permission grant, historical record, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed. Zero additional operating cost, historical-data preservation, no-silent-correction, TEST-before-Production and explicit Production authorization remain binding.

**Next exact action:** continue the holistic endpoint review, prioritizing high-impact hierarchy, progress, Quality/Change Governance and lifecycle/deletion paths. Keep every unresolved endpoint fail-closed until its complete source-specific replay contract and behavioral tests pass. Keep tracking documents synchronized and do not modify live environments.

---


# LATEST VERIFICATION ADDENDUM — 2026-12-17 — 20 REPLAY POLICIES

**Authoritative branch:** \`modernization/control-baseline\`  
**Source/test commit:** \`402e317d28f126b781174636e05ecdacf3437c4e\`  
**Full offline regression:** [GitHub Actions run 49950217245](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49950217245) — **157 passed, 0 failed, 0 skipped** on Node.js 24.

## Fixed-key Project Controls registry update replay

Added read-only update replay reauthorization for \`apiSaveProjectControlRecord\`:
- The caller-supplied registry key must be an own key of the fixed server-side \`CONTROLS_REGISTRY_CONFIG\`; arbitrary/prototype keys are rejected.
- The original payload must contain the configured record ID. Create replay remains fail-closed.
- Current permission is resolved from the fixed registry entry's \`cfg.module\` and requires \`edit\`; current Project assignment and active Project are rechecked.
- The record is resolved only through the configured table and ID column, and current Project ownership is enforced.
- The stored response must have the exact \`{success, record}\` shape and its record fields must exactly match the current row. Volatile \`_rowIndex\` is excluded from comparison.
- Any supplied Module references are revalidated using the same source reference validator.

This policy does not change target resource/action mapping approval. The replay crosswalk now records **20 implemented source-rule policies** and **40 fail-closed/not implemented** idempotent endpoints.

## Deletion replay remains fail-closed

Deletion endpoints return a minimal success response after removing the source record. The current audit record stores a before-image, but the replay policy interface does not carry a unique audit-event identity or durable request-to-audit link. A record ID/action match alone cannot distinguish repeated delete/recreate/delete lifecycles. Therefore no deletion replay policy was enabled. Deletion endpoints remain fail-closed until the audit/request evidence can uniquely identify the original mutation without guessing.

## Verification and boundary

The 157/157 result is GitHub Actions offline Node.js regression on the exact source/test commit above. It is not Apps Script/Sheets integration or TEST acceptance. No live spreadsheet, permission grant, historical record, Script Property, trigger, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed. Zero additional operating cost remains in force.

**Next exact action:** continue reviewing WBS archive/delete and dynamic-registry delete replay. Keep them fail-closed until their original audit event, ownership, lifecycle and reference-integrity evidence can be uniquely reconstructed. Then proceed through EVM and remaining source-specific workflow policies.

---

# LATEST VERIFICATION ADDENDUM — 2026-12-17 — 19 REPLAY POLICIES

**Authoritative branch:** \`modernization/control-baseline\`  
**Verified source/test commit:** \`3455467310df01d24add0f1f53805b8f9bd61d49\`  
**Full offline regression:** [GitHub Actions run 49949599196](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49949599196) — **156 passed, 0 failed, 0 skipped** on Node.js 24.

## Three additional update-only replay policies

Added read-only completed-replay reauthorization for:
- \`apiSaveFinancialItem\` — current \`Financials.edit\`, active Project and assignment, exact response-field/current-row match, and linked Module ownership.
- \`apiSaveProcurementItem\` — current \`Procurement.edit\`, active Project and assignment, exact response-field/current-row match, and linked Module ownership.
- \`apiSaveTeamWorkloadAssignment\` — current \`Team_Workload.edit\`, active Project and assignment, exact response-field/current-row match, and linked Module ownership.

These policies deliberately authorize only update replays with an existing record ID in the original payload. Create requests have no existing payload ID and remain fail-closed; no generated ID is inferred from a mutable or incomplete response. A replay never reruns the mutation. The helper rejects unexpected response shapes, missing records, stale returned fields, changed Project ownership, archived records/Modules, and revoked permission or assignment.

The crosswalk now records **19 implemented source-rule replay policies** and **41 fail-closed/not implemented** idempotent endpoints. This is replay-readiness evidence only; it does not approve the draft target resource/action mappings.

## Verification and boundary

The 156/156 result is GitHub Actions offline Node.js regression on the exact source/test commit above. It does not establish Apps Script/Sheets runtime behavior or TEST acceptance. No live spreadsheet, grants, historical records, Script Properties, triggers, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed. Zero additional operating cost remains in force.

**Next exact action:** review the remaining deletion and dynamic-registry idempotent endpoints against their audit-log ownership, fixed registry configuration, exact response disclosure and secondary-reference preconditions. Keep unresolved endpoints fail-closed; add policies only where source evidence and behavioral tests establish the complete read-only reauthorization contract.

---

# LATEST VERIFICATION ADDENDUM — 2026-12-17 — 16 REPLAY POLICIES

**Branch before documentation update:** `3a4ecdcca2850df48993ab21fbc64c587e820be9`  
**Latest full offline regression:** [GitHub Actions run 49948035644](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49948035644) — **155 passed, 0 failed, 0 skipped** on Node.js 24.

## Additional Project-level replay policies

Added source-rule policies for `apiUpdateProject` and `apiArchiveProject`. Both require current `Projects.edit`, current Project assignment and exact Project identity. The stored full Project response must canonically match the current Project row, so later changes withhold stale responses. The archive/restore policy also verifies the current archived state against the original `archiveFlag`; it uses a Project-specific resolver so a valid restore replay is not rejected merely because the Project is archived.

The registry and crosswalk now record **16 implemented source-rule replay policies** and **44 fail-closed/not implemented** idempotent endpoints. The target authorization crosswalk remains draft; these policies preserve current source checks and do not approve target resource/action mappings.

Behavioral tests cover exact Project response matching, stale response denial, and archive-state matching. Full offline regression passed 155/155. No live app, TEST or Production resources were changed.

---

# LATEST VERIFICATION ADDENDUM — 2026-12-17 — REPLAY AUTHENTICATION REGRESSION

**Branch before documentation update:** `3c83acde6fc88c55c40c74a76d1a0992fc5c43dd`  
**Latest full offline regression:** [GitHub Actions run 49947637847](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49947637847) — **153 passed, 0 failed, 0 skipped** on Node.js 24.

The 14 endpoint-specific policies remain unchanged. Added behavioral tests for the completed-replay dispatcher verifying that it invalidates the relevant table cache paths, rebuilds context using the current token, verifies the authenticated actor against the original ledger actor before calling the endpoint policy, passes raw stored response JSON to the policy, and rejects actor changes or policy denials. The crosswalk still records 14 implemented source-rule replay policies and 46 fail-closed/not implemented; target authorization decisions remain draft.

No live Apps Script/Sheets, TEST or Production resources were modified or accessed. This is offline validation only, not TEST acceptance.

---

# LATEST VERIFICATION ADDENDUM — 2026-12-17 — 14 REPLAY POLICIES

**Branch before documentation update:** `2a5f9bd67a83e7d67a3a91b728fdb1fc6a823147`  
**Latest policy/test commits:** `7c250328ef9cb77abdd535e77be3af46e3a00377` / `2a5f9bd67a83e7d67a3a91b728fdb1fc6a823147`  
**Latest full offline regression:** [GitHub Actions run 49947242786](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49947242786) — **150 passed, 0 failed, 0 skipped** on Node.js 24.

## Replay policy coverage

The registry now contains 14 source-evidence-backed, read-only endpoint policies:
- Document: create revision, submit for review, acknowledge transmittal, approve and reject revision.
- Quality: create NCR, create Quality Action, save inspection request, record inspection result, verify Quality Action, transition Quality Action and transition NCR.
- Governance: transition Unified Action and transition Meeting.

Create policies resolve the new record ID from the stored response, then verify current Project assignment, exact record ownership and expected current record state. Document revision creation also checks the returned revision number against the stored record. Quality inspection result replay checks that the result value and Completed state still match the current record. Existing transition/review policies continue to check current action grants and response/current-record status.

The crosswalk's separate replay columns now report **14 implemented source-rule reauthorization policies** and **46 fail-closed/not implemented** idempotent endpoints. Target authorization decisions remain draft; replay readiness does not approve target resource/action mappings.

## Validation

Behavioral offline tests now cover new-record ID resolution in addition to current-record authorization, assignment revocation, cross-Project ownership, archived records and stale response status. The complete suite passed 150/150. This remains offline validation only, not Apps Script/Sheets integration or TEST acceptance. No live application, TEST or Production resources were modified or accessed.

**Next:** continue the remaining 46 endpoint reviews. Prioritize dynamic registry, deletion, WBS hierarchy/archive/restore, secondary writes and EVM segregation. Do not enable an endpoint without exact current authorization and response-disclosure evidence.

---

# LATEST VERIFICATION ADDENDUM — 2026-12-17 — ENDPOINT-SPECIFIC REPLAY POLICIES

**Authoritative branch before this documentation commit:** `70f3deb367a82ded4632cf8aa9e1bee870c128ce`  
**Policy implementation:** `202738545fdc305fc10734be41e41cb5381f76c8`  
**Behavioral regression tests:** `70f3deb367a82ded4632cf8aa9e1bee870c128ce`  
**Latest full offline regression:** [GitHub Actions run 49946813954](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49946813954) — **148 passed, 0 failed, 0 skipped** on Node.js 24.

## Nine implemented replay policies

The explicit registry now has source-evidence-backed, read-only reauthorization policies for:
- `apiApproveDocumentRevision`
- `apiRejectDocumentRevision`
- `apiSubmitDocumentRevisionForReview`
- `apiAcknowledgeDocumentTransmittal`
- `apiVerifyQualityAction`
- `apiTransitionQualityAction`
- `apiTransitionQualityNcr`
- `apiTransitionUnifiedAction`
- `apiTransitionMeetingRecord`

These policies recheck the exact current source permission, current Project assignment, exact record-to-Project ownership, and the stored response identity/status against the current record. The transmittal acknowledgement policy also checks that the authenticated caller remains the recipient and that the stored transmittal/receipt details match the current Document Register row. For Quality NCR and Meeting transitions, a close operation requires the current approve action.

The policy helper rejects archived records. A stale stored status, missing record, cross-Project record, archived record or revoked assignment withholds the cached response. Policies parse the raw stored JSON only after the current authenticated context has been reconstructed.

## Remaining 51 idempotent endpoints

The crosswalk now includes separate `Replay_Policy_Status` and `Replay_Policy_Evidence` columns. This does not change the draft target authorization decisions in `Crosswalk_Status`. Nine policies are marked `IMPLEMENTED_SOURCE_RULE_REAUTHORIZATION`; the remaining 51 are `FAIL_CLOSED_NOT_IMPLEMENTED`. Non-idempotent endpoints are `NOT_APPLICABLE`.

The remaining endpoints include complex create/update payloads, deletion, dynamic registries, WBS hierarchy ownership and archive/restore, secondary writes, EVM segregation of duties, trusted global administration, and DEC-019-blocked capabilities. They remain blocked until their precise response disclosure and ownership rules are implemented and tested.

## Cache behavior verified against Database.gs

Only `Role_Permissions` and `System_Settings` are CacheService-backed. The replay check invalidates `Role_Permissions` before rebuilding the context. Auth_Sessions, Users and Project_Assignments are read directly from Sheets by the authentication/context functions; their invalidation calls are harmless no-ops unless those tables are later made cacheable. Do not describe all four as cached tables.

## Validation and limitations

The offline regression now includes behavioral harness checks for successful current-record replay authorization, revoked Project assignment, changed Project ownership, archived records and stale response status. The complete suite passed 148/148. This does not prove Apps Script/Sheets integration or TEST acceptance. No live data, permission grants, Script Properties, triggers, TEST/DEVELOP or Production resources were modified or accessed. No paid service was introduced.

**Next:** continue the endpoint-by-endpoint review for the remaining 51 idempotent endpoints. Do not enable a policy without source evidence, exact response-record resolution and a passing behavioral regression. Keep Production behind explicit separate authorization.

---

# LATEST VERIFICATION ADDENDUM — 2026-12-17 — COMPLETED REPLAY MITIGATION

**Authoritative branch:** `modernization/control-baseline`  
**Latest verified branch HEAD before this documentation update:** `d870538df8b0f3a8526918f0921dedb6a98c8302`  
**Source correction commit:** `f8c6be0a22599c98d1c75c29a9661b8d1a41de65`  
**Regression-test correction commit:** `d870538df8b0f3a8526918f0921dedb6a98c8302`  
**Latest full offline regression:** [GitHub Actions run 49945697692](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49945697692) — **144 passed, 0 failed, 0 skipped** on Node.js 24 / GitHub-hosted Ubuntu.

## Completed interim security mitigation

- `Security.gs` now requires an approved endpoint-specific replay policy before disclosing any stored `COMPLETED` idempotency response.
- The replay policy registry is intentionally empty because all 60 idempotent endpoints in `RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv` remain `DRAFT_NOT_APPROVED`.
- Therefore, matching completed replays currently fail closed with a reconciliation instruction. They do not disclose cached response data and do not rerun the original mutation.
- The policy hook invalidates the Role_Permissions cache and reconstructs current authentication context. Auth_Sessions, Users and Project_Assignments are read directly from Sheets on the current context path (they are not CacheService-backed in Database.gs). It confirms the original actor and requires an endpoint policy to approve current authorization and response disclosure before a cached response can be returned.
- Regression coverage verifies that the policy gate runs before cached JSON parsing and that the completed replay branch does not dispatch the mutation.

**Important limitation:** this is a protective interim mitigation, not completion of endpoint-specific replay authorization. Completed-request retries are intentionally unavailable for all 60 endpoints until their source authorization, exact Project/record ownership and response-disclosure rules are reviewed and approved. Clients must reconcile the original operation; they must not resubmit it with a new key merely to bypass this block.

## Remaining security work

1. Build and verify endpoint-specific policies from source evidence, including dynamic registry keys, hierarchy ownership, EVM segregation of duties, workflow state, conditional secondary writes, trusted Administrator operations and DEC-019 blocks.
2. Add behavioral tests for grant revocation, Project-assignment removal, changed record ownership, archived records, actor mismatch, cache invalidation and no duplicate mutation/audit.
3. Complete semantic request-schema review for all 107 endpoints and remaining crosswalk-driven source/target corrections.
4. Run a consolidated full offline regression after the complete endpoint-policy tranche.
5. Keep TEST integration and all Production actions behind their existing separate authorization gates.

Offline tests do not establish Apps Script/Sheets integration, TEST acceptance or Production readiness. No grants, permission rows, historical records, Script Properties, triggers, TEST/DEVELOP or Production resources were modified or accessed. No paid services were introduced. Programme gates, acceptance scenarios and dependency statuses remain unchanged.

---

# LATEST VERIFICATION ADDENDUM — 2026-12-17

**Latest source/test commit:** `4dd39c0fc7ff9e0f83ba49daf838f897f9fe1870`  
**Latest automated regression:** [GitHub Actions run 49942958810](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49942958810) — **143 passed, 0 failed, 0 skipped**.  
**Additional UI safeguard:** Digest Trigger UI now disables enabling when no schedule is active; an existing active schedule can still be unchecked/disabled. The server rejects enabling and the scheduled handler remains inert under DEC-019.  
**Outstanding top priority:** completed idempotency replay still requires endpoint-specific current reauthorization and exact record-ownership checks. Do not treat the RPC security tranche as complete.

---

# CURRENT CHECKPOINT — APPROVED OFFLINE RPC SECURITY IMPLEMENTATION IN PROGRESS — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Verified HEAD before this documentation checkpoint:** `264521dee5418b32ac4e2c6ded1c5315dac1106b`  
**User direction:** complete the design efficiently, then begin execution as soon as the required design and TEST gates permit; zero additional operating cost is mandatory.  
**Automated regression:** GitHub Actions run [49942515680](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49942515680) — **143 passed, 0 failed, 0 skipped** on Node.js 24 / GitHub-hosted Ubuntu. This is offline Node testing, including source-contract tests; it is not Apps Script/Sheets integration or TEST acceptance.

## Completed offline implementation in this tranche

- Added GitHub Actions workflow `.github/workflows/core-execution-offline-regression.yml`; pushes to this authoritative branch run `node --test tests/*.test.js`.
- `Security.gs`: declared request schemas are enforced on direct authenticated RPC wrappers, legacy `apiDispatch`, and `apiDispatchV2`; missing schemas fail closed.
- `Security.gs`: `apiArchiveExecutionRecord` Project_ID is included at positional argument index 2 in the idempotency Project scope (existing DEP-105 / TST-SEC-008).
- `ChangeSet.gs`: all Change Set operations receive canonical resource/action preflight before Prepared journal or business writes. Generic deletes for conditionally applicable Document_Control and Quality_Management remain fail-closed.
- `Code.gs`: System Readiness and Digest Trigger Status require trusted Administrator identity; trigger configuration no longer depends on Projects.view and may only disable existing triggers while DEC-019 dispatch is deferred.
- `Code.gs` / `index.html`: Unified PMO Digest read and export are separate. Read checks the exact nine-source View union and withholds clipboard-ready text; Export checks the exact nine-source Export union before returning text. The UI requests Export only when Copy is selected.
- `Code.gs`: manual and scheduled PMO digest dispatch are blocked/inert; snapshot and escalation read/write are blocked under DEC-019.
- `Code.gs` / `index.html`: Client Presentation metadata checks Projects, Modules, Permits, Milestones, Deliverables and Risks View grants and omits bearer token/share URL fields. Generation/publication remains blocked under DEC-019.
- `Code.gs`: adopted section 36 progress policy is applied to weighted recalculation; Gantt quick-update uses Activities.edit; linked Progress Log Activity synchronization requires Project_Schedule.edit.
- Added `tests/security_rpc_ingress_contract.test.js` and `tests/security_rpc_target_controls.test.js`; the complete repository suite currently reports 143/143.

## Critical remaining work — do not mark the security batch complete

1. **Completed idempotency replay reauthorization is still outstanding.** The current replay path can still return cached `Response_JSON` without a fixed endpoint-specific policy, current canonical View/source-union checks, and exact record-ownership verification. Do not claim this vulnerability is fixed, and do not weaken it with guessed generic mappings.
2. Expand semantic validation of nested request schemas endpoint-by-endpoint: required fields, field bounds, enums, array item contracts and cross-field invariants. Do not reject unknown fields without compatibility evidence.
3. Complete remaining crosswalk-driven corrections and tests: dynamic registry authorization, Project Register View gate, endpoint-specific record ownership, `apiSaveProjectWbsDepth` retirement/read-only disposition, exact report/CSV export unions, and remaining endpoint response-sensitivity controls.
4. Review the current source and test diffs together, then run one consolidated full regression after the complete tranche. The 143 passing tests do not prove Apps Script runtime or live Sheets behavior.
5. Continue whole-application design closure; do not mistake this RPC tranche or the 14-table Core Execution first slice for a completed application design.

## Programme state and non-negotiable controls

- WP-03 remains AUDITING / design closure. Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- 89 acceptance scenarios remain NOT_STARTED; 64 cross-work-package dependencies remain OPEN.
- Master Audit Register remains 117 findings (92 OPEN, 7 DESIGN_REQUIRED, 3 AUDITING, 15 blank statuses). Dependency Register remains 127 rows (110 OPEN, 13 AUDIT_REQUIRED, one NOT_STARTED, one blank and two malformed status cells). Do not guess or silently repair statuses.
- No grants, permission rows, historical records, Script Properties, live triggers, emails, snapshots, TEST/DEVELOP resources, or Production data were modified or accessed.
- No live Apps Script/Sheets execution, migration, deployment, or Production change is authorized by this approval. TEST validation remains mandatory before Production; Production requires separate explicit authorization.
- Use only free repository tooling and GitHub Actions for offline validation. No paid APIs, Gemini generation, subscriptions, or new operating-cost services.
- Preserve historical data and IDs. Legacy names remain migration-source references only, never target architecture conventions.
- No branch merge or new branch. Keep changes on `modernization/control-baseline`; leave `main` and `audit/repository-review` untouched.

**Next action:** continue the approved offline RPC security batch by designing and implementing endpoint-specific completed-replay reauthorization from the 107-row crosswalk, including explicit record-owner resolvers and fail-closed handling for dynamic/blocked endpoints. Add deterministic regression coverage before considering the batch ready for merge or TEST.

---

## Superseded historical checkpoint follows

# HISTORICAL CHECKPOINT — RPC SECURITY CROSSWALK RECONCILED (SUPERSEDED)

**Authoritative branch:** `modernization/control-baseline`  
**Source code review base:** `edeae99420411b7080fde724fa538e92016a4fd6` (reviewed executable source files unchanged in this tranche)  
**Crosswalk:** `docs/modernization/RPC_ENDPOINT_AUTHORIZATION_CROSSWALK_DRAFT.csv` (107 endpoint rows; blob `cfeaea39bf2cfb4a543f084ce80e81dd883081a6`)  
**Correction scope:** `docs/modernization/RPC_SECURITY_OFFLINE_CORRECTION_SCOPE.md` (blob `4c8dfe45dd04d387fc390e48cfdeb8d8518e6cc9`)  
**Authorization audit:** `docs/modernization/ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` Section 70 (blob `9b0b17b13e06c28f2a7234b71dd5d91e1144a39f`).

## Verified endpoint crosswalk

- 107 private RPC allowlist endpoints; 60 idempotent mutation endpoints.
- 109 request-schema entries overall: all 107 allowlisted endpoints plus password login and logout. 30 nested-object schema definitions.
- 73 endpoint bodies contain a direct `assertPermission_` call; 34 do not. The 34 are not assumed unprotected: they include helper-based authorization, trusted-Administrator checks, composite per-resource flags, authenticated context routes and the public Google credential login route.
- Crosswalk structure validated: 107 unique endpoint rows; all source function definitions/signatures located; 107/107 schema entries present; no legacy-oriented target resource names; no unsupported target resource/action references against the binding matrix. Conditional actions remain conditional.

## Confirmed entry-path and replay findings

1. Direct callable wrappers enforce authentication but do not invoke the common request-schema validator.
2. Legacy `apiDispatch` enforces allowlisting/authentication but omits common request-schema validation. `apiDispatchV2` validates before dispatch.
3. The common validator returns true if a schema is missing; nested validation is partial and does not generally reject unknown keys or establish every field bound, enum, array-item or cross-field constraint.
4. A matching COMPLETED idempotency replay returns cached response before endpoint-specific authorization/record/workflow checks are re-run.
5. `apiArchiveExecutionRecord` has Project_ID as its third primitive argument, but `idempotencyProjectScope_` omits that positional mapping. Its payload fingerprint still includes Project_ID, so this is a Project-key namespace collision/availability defect, not evidence of cross-Project cached disclosure. Existing DEP-105 and TST-SEC-008 are reused.
6. `apiApplyApprovedChangeSet` checks Approvals.approve but lacks atomic per-operation resource/action preflight before its Prepared journal/business writes. Existing PMS-SEC-024 / DEP-126 / TST-SEC-014 / XWP-062 applies.
7. Unified Digest read requires the nine-source View union; Copy Digest must separately require the exact nine-source Export union before returning exportable digestText.
8. `apiGetPresentationScopeOptions` currently returns `shareToken` and `shareUrl` through ordinary metadata and reads source datasets without independent source View checks. `apiGenerateClientPresentation` also returns a token/URL but remains deferred/blocked.
9. `apiSaveProjectWbsDepth` is a fixed-depth compatibility endpoint, not a target hierarchy mutation. Retire or make it read-only/no-op; do not invent a write grant.
10. Adopted section 36 policy governs derived progress: Project_Schedule.edit for explicit recalculation; Projects.edit only when Progress_Method changes; Quality_Management.view for accepted-quantity mode; derived hierarchy writes remain constrained internal effects. Gantt quick-update requires Activities.edit; linked Progress Activity synchronization additionally requires Progress.approve and Project_Schedule.edit.
11. System Readiness and Digest Trigger Status are not fully aligned with the trusted-Administrator-only boundary. Digest Trigger configuration writes do perform an Administrator check under lock; preserve that check and remove unnecessary Project-grant dependency in the target.
12. Project Register requires Projects.view in addition to page/Project-scope checks; Meeting and Change Request save endpoints currently use Create checks for updates; schedule CSV export needs the full canonical Export union.

## Canonical and DEC-019 reconciliation

The crosswalk records the canonical five-level hierarchy mapping (source Sub-Activity save → Tasks; source Task save → Sub_Tasks), separate Archive/Restore actions, Users_Admin identity boundaries, exact composite source View unions, dynamic registry/report keys, export unions, Project scope and response sensitivity. The binding 14-row DEC-019 disposition remains unchanged: digest dispatch, snapshot capture/read, escalation read/write and Client Presentation generation/publication remain blocked/deferred; System Readiness and trigger status/configuration are trusted-Administrator-only; presentation metadata must redact bearer values.

## Register reconciliation

- Reused existing IDs; no new audit/dependency/test IDs were created.
- TST-API-002 now covers consistent request-schema enforcement across direct wrappers, legacy `apiDispatch` and `apiDispatchV2`, plus nested schema/writer parity.
- TST-SEC-008 now explicitly covers the third-argument Project_ID scope for `apiArchiveExecutionRecord`; XWP-013 references existing DEP-105.
- All 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependencies remain OPEN.
- Master register remains 117 findings (92 OPEN, 7 DESIGN_REQUIRED, 3 AUDITING, 15 blank statuses). Dependency register remains 127 rows (110 OPEN, 13 AUDIT_REQUIRED, one NOT_STARTED, one blank and two malformed status cells). No unresolved register values were guessed or silently repaired.

## Diverged offline branch

The existing `offline/core-execution-lock-release-recovery` branch has four documentation-only commits ahead, including Section 70 and three checkpoint updates. Its Section 70 evidence has been reconciled into the authoritative crosswalk, correction scope, audit Section 70 and existing traceability registers. It remains divergent and was **not merged**. No new branch was created; `main` and `audit/repository-review` were not modified.

## Proposed offline correction scope and boundary

`RPC_SECURITY_OFFLINE_CORRECTION_SCOPE.md` defines one coordinated batch for consistent schema enforcement across direct wrappers, compatibility dispatch and V2 dispatch, plus read-only current authorization revalidation before cached idempotency replay disclosure. It includes archive scope extraction, Change Set operation preflight, digest Export, bearer redaction and a consolidated regression plan.

This scope is a proposal for review, not implementation authorization. **No Security.gs/Code.gs/Governance.gs/EVM.gs/ChangeSet.gs source code, grants, permission rows or tests have been changed.** The 124/124 Core Execution result remains user-reported synthetic/fake-port evidence only. No live Apps Script/Sheets, TEST/DEVELOP/Production, spreadsheet, Script Property, trigger, email, migration or deployment was accessed or changed.

WP-03 remains AUDITING / design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED. Zero-cost, historical preservation, no silent mapping, TEST-before-Production and separate explicit Production authorization remain binding.

**Exact next action:** review the 107-row endpoint crosswalk and correction scope together. After acceptance, implement one coordinated offline Security RPC correction batch and request one fresh-ZIP full regression, not repeated micro-tests.

---


---


---


---

# RPC SECURITY IMPACT REVIEW — CURRENT SOURCE VERIFIED — 2026-12-17

**Candidate branch:** `offline/core-execution-lock-release-recovery`  
**Source HEAD reviewed:** `445a7677dc1541642c3a0b8c64e31a96b16f622a`  
**Authoritative programme branch:** `modernization/control-baseline` (unchanged).  
**Disposition:** source finding confirmed; no RPC implementation change made.

## 1. Completed idempotent replay skips endpoint-specific authorization

In `Security.gs`, `dispatchIdempotentMutationV2_` authenticates the current actor and derives actor/endpoint/Project/key scope. When a matching ledger row has status `COMPLETED` and the payload fingerprint matches, it returns `JSON.parse(Response_JSON)` at the replay branch before calling `apiDispatch`. Therefore the endpoint function's current authorization and business preconditions are not re-executed on replay.

Positive source examples:
- `Code.gs apiUpdateProject` performs `assertPermission_('Projects', 'edit', projectId)` at the start of execution.
- `Code.gs apiSaveActivity` checks Schedule Activity permissions, record ownership, and any dependency permission before mutation.
- `Governance.gs apiSaveMeetingRecord` checks `Meeting_Management.create` and Project assignment.
- `Governance.gs apiRecordChangeApproval` checks the current Approvals action, Project assignment, approver assignment, role and workflow order.

A user's grant or Project assignment can change after the original request completed. The actor/endpoint/Project/key identity scope does not itself prove that the actor remains authorized. A matching replay can therefore disclose the previously stored response without re-running the endpoint-specific authorization checks. This is a confirmed authorization revalidation gap in the current code path, not evidence that any live request was exploited.

**Required target behavior:** re-resolve current identity, exact endpoint resource/action requirements, Project assignment, record ownership and relevant workflow/state preconditions before disclosing a cached response. The check must be read-only and must not re-run the mutation. Composite endpoints require all source checks. Define a reviewed endpoint-to-authorization contract rather than guessing from function names or reusing a broad role gate.

## 2. Direct callable endpoint wrappers enforce authentication only

`installApiAuthenticationGuards_` wraps each name in `PMS_API_ALLOWLIST_` and checks only that `getCurrentUserContext_()` is authenticated before calling the original function. The endpoint name is available in the wrapper closure, but no common argument/schema validator is called there.

By contrast, `apiDispatchV2` calls `validateApiV2Request_(endpoint, args)` before dispatch. `apiDispatch` does not call that validator, and `validateApiV2Request_` returns true when an endpoint has no entry in `API_V2_REQUEST_SCHEMAS_`. The versioned schemas therefore do not establish complete validation coverage for all allowlisted endpoints or all direct calls.

This confirms an inconsistent validation boundary. It does **not** establish that every direct endpoint is exploitable: individual endpoint implementations contain their own validation and authorization checks, and some request schemas are intentionally versioned/partial. A blanket invocation of the current V2 validator from every wrapper is not safe until schema coverage and legacy argument compatibility are reconciled.

**Required target behavior:** inventory every callable endpoint and its accepted argument contract; classify direct-call compatibility; complete authoritative schemas for all exposed routes; then enforce the same endpoint-specific validation at every supported entry path before endpoint execution. Preserve login/logout and explicitly public tokenized endpoints under their separate contracts. Unknown/unclassified routes fail closed only after an approved compatibility transition plan.

## 3. Decision boundary and next implementation tranche

DEC-019 explicitly approves target authorization design only; it does not authorize resolver/endpoint changes, grant creation, migration, runtime integration, or deployment. The current branch contains no endpoint authorization policy registry that can be safely applied to all existing legacy endpoints without further design and crosswalk work.

Accordingly, this review makes no Security.gs changes and does not modify `PMS_API_ALLOWLIST_`, `API_V2_REQUEST_SCHEMAS_`, the idempotency ledger, grants, source permissions, or any live data. Existing DEP-100 / DEP-125 and the authorization coverage audits remain open; do not close or silently reinterpret them. The replay reauthorization and universal entry-point validation gaps require explicit endpoint-level crosswalks and regression coverage as part of the authorized target implementation tranche.

**Next action:** prepare a bounded endpoint security crosswalk from `PMS_API_ALLOWLIST_` and `PMS_IDEMPOTENT_MUTATION_ENDPOINTS_` to exact canonical resource/action, Project/record scope, workflow checks, accepted argument schema, and response sensitivity. Reconcile all 14 DEC-019 PMO endpoint dispositions and existing DEP-100/DEP-125 constraints. Do not change legacy RPC code or target grants until that crosswalk and implementation scope are approved.

**Evidence boundary:** static current-source review only. No endpoint was invoked, no ledger or spreadsheet read at runtime, no user grants changed, no tests were added for the legacy RPC path, and no Apps Script deployment or TEST/DEVELOP/Production resource was accessed or changed.

---

# VERIFICATION RESULT — LOCK-RELEASE RECOVERY CANDIDATE — 2026-12-17

**User-run full offline test suite: PASS — 124/124.**

The user executed `node.exe --test` from the extracted candidate branch's `tests` directory and supplied the complete output in the conversation. Reported summary:

- tests: 124
- pass: 124
- fail: 0
- cancelled: 0
- skipped: 0
- todo: 0
- duration: 311.4315 ms

The new regression test `lock release response loss after commit reports committed outcome without compensation` passed. The full run also passed the hierarchy/domain, physical contract, 45 physical adapter, schema package, authorization, service, and core execution port test groups shown in the supplied output.

**Evidence classification:** user-provided local Node.js test output, not CI and not a live Apps Script/Google Sheets integration test. It validates the offline JavaScript contracts only. It does not establish ScriptLock semantics, SpreadsheetApp persistence, concurrency, quotas, backup/restore, or deployment readiness.

**Candidate status:** offline correction branch remains separate from `modernization/control-baseline`; no merge or deployment authorized by this test result. Keep live storage untouched. Next work should continue with the next isolated offline security/authorization correction, preceded by current-branch and source verification. Do not repeat the already-passing test batch unless its source changes.

---

# OFFLINE CANDIDATE UPDATE — LOCK-RELEASE RESPONSE LOSS — 2026-12-17

**Programme baseline:** `modernization/control-baseline` at `914d88c2929ffcfb0170abaadbde40ff0961047b` (unchanged).  
**Isolated correction branch:** `offline/core-execution-lock-release-recovery`  
**Latest candidate commit:** `2bcdd79d77daa3b8609cb116bfc2dcd0dd3bde38`  
**Status:** implementation and regression test committed; user verification pending.

The offline coordinator previously called `releaseLock(lock)` in a `finally` block without classifying a thrown release response. If the release call actually released the lock but its response was lost, the thrown error could obscure the already committed business mutation and unique audit row. The candidate now reports `COMMITTED_OUTCOME_LOCK_RELEASE_UNCONFIRMED` after an audit commit, and `EXECUTION_OUTCOME_LOCK_RELEASE_UNCONFIRMED` before commit. It does not retry lock release, compensate a committed mutation, alter completed request evidence, or claim that lock state is known.

Added deterministic injected-port test: `lock release response loss after committed mutation reports committed outcome without compensation`. It simulates release taking effect and then throwing. Expected assertions: entity and one audit remain, operation remains COMMITTED, request remains COMPLETED, no compensation, lock is released in the fake port, and the caller receives the explicit committed/lock-release-uncertain error.

The physical adapter test file now contains **45 tests** (previously 44). The prior user-verified full suite was 123/123; the expected new full-suite count is 124, **not yet verified**. No local execution was possible in this session because the execution environment could not resolve github.com. Do not record the new test or suite as passing until the user runs a fresh ZIP.

**Verification request:** download the ZIP for `offline/core-execution-lock-release-recovery`, run `node.exe --test` once from its `tests` directory, and provide the complete output. This single full-suite run includes the 45 physical adapter tests. No separate focused test command is required.

This candidate branch is not the authoritative programme branch and has not been merged. No Apps Script runtime, SpreadsheetApp, ScriptLock, spreadsheet, Script Property, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed. Keep the candidate separate until the full offline suite result is reviewed.

---

# LATEST WHOLE-REPOSITORY OFFLINE REVIEW CHECKPOINT — 2026-12-17

**Review report:** `docs/modernization/WHOLE_REPOSITORY_OFFLINE_REVIEW_BASELINE.md`  
**Review baseline commit:** `fee0b71e514a4bee393fe40ab9a5603592e8dcc8`  
**Source inventory update:** `0615113a5594ab47f3ac2bf41200e283c74a6dfc`  
**Authoritative branch:** `modernization/control-baseline`

The user directed a consolidated whole-repository offline review rather than one-file/one-test increments. This checkpoint supersedes the narrower next-action wording in older handoff sections. The review re-established all three live branches, inventoried the 112-entry authoritative tree, read the required control documents, reconciled register state, inventoried the Core Execution tests and source modules, and revalidated high-risk source paths across Code.gs, Database.gs, Security.gs, Governance.gs, DatabaseSchemaAudit.gs and the initializer modules.

Key verified control totals: 117 master findings (3 Critical, 47 High, 62 Medium, 3 Low, 1 Review; 15 blank statuses), 127 dependencies (110 Open, 13 Audit Required, 10 blank dependency types, one blank status), 64 cross-work-package dependencies all OPEN, and 89 acceptance scenarios all NOT_STARTED. Register semantic anomalies also remain: malformed severity cell PMS-SEC-023; malformed status cells DEP-100 and DEP-124. No status/type/severity was guessed or silently repaired.

Confirmed high-risk paths include the unguarded public runPMSecurityMigration wrapper (PMS-SEC-011), the public default-permission initializer, duplicate initializeFirstAdministrator declarations, import/reset operations targeting getMasterSpreadsheet_ without an explicit TEST-only target, direct-RPC Boolean validation gaps, completed idempotent replay without current reauthorization, Archive/Restore/Edit mismatch, approval/Change Set authorization gaps, and Task/Sub-Task partial-update field loss. See the review report for exact source paths and existing finding IDs.

The seven Core Execution modules have been added to SOURCE_INVENTORY.csv. The 123/123 test result remains user-reported offline fake-port evidence only; all nine current test files cover Core Execution. There is no concrete SpreadsheetApp/LockService persistence adapter and no whole-application automated regression suite. The sample workbook is present in the repository but its binary content was not independently reopened in this review; prior workbook-derived findings remain attributed to the existing audit documents.

**Safety:** no Apps Script function, spreadsheet, Script Property, trigger, email, TEST/DEVELOP/Production resource, migration, deployment or live data was accessed or changed. No source-code correction was made in this review. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.

**Next action:** finish the remaining source/control cross-check against the existing domain audits, then prepare and implement coordinated offline correction batches—starting with security entry-point and target isolation—along with functional/static regression tests. Do not request repeated small user test runs; request one consolidated fresh-ZIP verification after the batch. No concrete Sheets adapter or environment provisioning without separate explicit authorization.

---

# VERIFIED FINAL LOCK-RELEASE FLUSH RECOVERY — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Package:** `WP03-PKG-001` — Core Project Execution Schema Contract  
**Phase:** offline implementation and deterministic verification only.

## User-executed full regression result

The user ran `node.exe --test` from the extracted repository's `tests` directory. The complete output reports:

- **123 tests; 123 passed**
- **0 failed; 0 cancelled; 0 skipped; 0 todo**
- Duration: **304.2523 ms**
- The run includes the new test **`final lock-release flush failure after commit requires request reconciliation`**, which now passes.
- All 44 physical port adapter tests are included in the 123-test full-suite result.

This confirms the narrow finalizer correction committed as `5a9904e31a8f6a05791397b1b98844b1b5a3919d` satisfies the reported offline regression scenario. The user's console output does not print the downloaded ZIP's exact commit SHA; do not attribute the run to a cryptographically pinned commit. The focused adapter-only command was not separately reported in this turn.

## Evidence boundary and programme state

These are deterministic offline Node.js tests using injected/fake ports. They do **not** establish Apps Script runtime compatibility, a live Google Sheets adapter, actual storage behavior, TEST acceptance, migration readiness or Production readiness.

- Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- All 89 acceptance scenarios remain NOT_STARTED.
- All 64 cross-work-package dependency groups remain OPEN.
- The 14-table / 133-column Core Project Execution schema remains a bounded first slice, not the complete application schema.
- Full-application field/FK/consumer closure, Assignment_ID-specific permission migration mapping, historical Audit_ID preflight, concrete platform integration and TEST acceptance remain open.
- Zero additional operating cost, historical preservation, no silent corrections, TEST before Production and separate explicit Production authorization remain binding.
- No runtime integration, live storage, environment mutation, migration or deployment was performed or authorized.

## Exact next action

Continue offline review of the physical coordinator's remaining interrupted request/operation transition paths against the approved recovery contract. Select the next uncovered contract-supported failure point, add a deterministic regression test, inspect the current implementation, and make only a narrowly justified correction. Do not start a concrete Apps Script/Sheets adapter or mutate any environment without separate explicit authorization.

---

# CURRENT CHECKPOINT — FINAL LOCK-RELEASE FLUSH RECOVERY — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Package:** `WP03-PKG-001` — Core Project Execution Schema Contract  
**Phase:** offline implementation and deterministic verification only.

## User-executed regression evidence

The user ran `node.exe --test` from the fresh branch ZIP after adding the final-flush test:
- 123 tests; 122 passed; 1 failed.
- The sole failure was `final lock-release flush failure after commit requires request reconciliation`.
- Observed error: `FINAL_FLUSH_FAILED` escaped from the coordinator's `finally` block.
- The remaining 122 tests passed.

## Narrow correction committed; verification pending

Production coordinator correction commit: `5a9904e31a8f6a05791397b1b98844b1b5a3919d`.

The finalizer now catches a final flush failure after the audit commit point, preserves the committed entity/audit and operation, appends a verified request transition to `RECONCILIATION_REQUIRED` when the request event chain is verified, updates the request projection, reports a reconciliation-required outcome, and releases the lock in a nested `finally`. It does not compensate after audit commit. If request evidence is already unverified, it does not fabricate a transition.

**Not yet verified.** No claim is made that the correction passes tests. User must download a fresh ZIP of the authoritative branch and run from its `tests` directory:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
Expected counts remain 44 focused / 123 full-suite tests; actual results are pending.

No concrete SpreadsheetApp/LockService port, runtime integration, TEST/DEVELOP/Production access, data migration, or deployment is authorized. The correction changes only the offline coordinator finalization path.

---

# CURRENT CHECKPOINT — COMMITTED OPERATION PROJECTION RECOVERY — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Package:** `WP03-PKG-001` — Core Project Execution Schema Contract  
**Current phase:** offline implementation and deterministic verification; no runtime or environment authorization.

## New bounded recovery test — user execution pending — 2026-12-17

Review of the latest coordinator and physical recovery contract identified an uncovered interruption point: the coordinator calls `flush()` once before returning success and again in `finally` before releasing the lock. The existing test covers failure of the first flush, but not failure of the final lock-release flush. The contract requires flush before lock release and states that post-audit-commit flush failure must preserve the entity/audit, avoid compensation, and require request reconciliation through a verified request event/projection transition.

Added test-only commit `6f4e409654b4c1861842b4e8e04dc477163b6f8a`:
- `final lock-release flush failure after commit requires request reconciliation`
- The first flush succeeds; the second flush throws.
- Expected contract assertions: committed entity and audit preserved; no compensation; request transitions COMPLETED → RECONCILIATION_REQUIRED; lock released.
- No production implementation code or physical schema was changed.

**Verification pending.** The current physical adapter file has 44 tests; expected full-suite count is 123. These are expected counts only, not passing results.

**Exact next action:** from a fresh ZIP of `modernization/control-baseline`, run from the extracted `tests` directory:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
The new test is expected to expose whether the final flush failure is handled by the same post-commit reconciliation contract as the first flush. Do not change implementation until the observed result is reviewed. Runtime integration and environment changes remain unauthorized.


## Latest user-verified offline test evidence — 2026-12-17

The user downloaded a fresh ZIP from the authoritative branch and ran `node.exe --test` from the extracted repository's `tests` directory. The complete suite reports:

- **122 tests; 122 passed**
- **0 failed; 0 cancelled; 0 skipped; 0 todo**
- Duration: **307.8777 ms**
- The complete run includes all **43 tests** in `core_execution_physical_port_adapter.test.js`, including the corrected committed-operation-projection failure-injection test.
- The schema-focused command was separately run earlier and passed **11/11**.

The prior 121/122 run exposed that the test injected failure on the APPLIED projection rather than the COMMITTED projection. Test-only correction commit: `0f0ac62f348b7bc18964af06ddaaad2705cc95fe`. The corrected test now targets only `next.Status === 'COMMITTED'`; no production implementation code changed in that correction.

This is offline deterministic Node.js evidence using injected/fake ports. It does not verify Apps Script runtime compatibility, a live Google Sheets adapter, actual storage behavior, TEST acceptance, migration readiness or Production readiness. The console output does not identify the ZIP's exact commit SHA; attribute the result to the fresh branch ZIP containing the test correction, not to a cryptographically pinned SHA.

## Approved recovery correction now committed

Review identified a post-audit-commit failure path: the COMMITTED operation event could be verified while the operation projection update failed before persistence, leaving the event history at COMMITTED but the projection at APPLIED.

The user approved a deterministic failure-injection test and a narrowly scoped correction. The branch now contains:

- Test commit `36eca72382baf6337fcbd6e97b8e1a5f1278e733`: operation projection failure after the verified COMMITTED event.
- Implementation commit `de79251957a263a52e814ef067ac4deff38717b7`: read-back-first recovery; update only if the current projection exactly equals the last verified APPLIED row; verify the exact COMMITTED row after one guarded compare-and-set.
- Test commit `7563649dabd9d66601420b5af9bfa120d9b69105`: changed/foreign projection test proves recovery does not overwrite a changed row or blindly retry.
- Contract commit `93d62d9d9f6f8d9574625e615a713df03f77ac51`: records the event/projection order and recovery boundary.

After the audit commit point, the entity and unique audit row are never compensated. If the operation projection is unreadable or differs from both the exact APPLIED and expected COMMITTED rows, it is preserved for trusted reconciliation. The request follows its own verified reconciliation path.

## Verification status — latest full offline suite passed

The user supplied the complete output from a fresh branch ZIP:

- Physical port adapter: **43/43 passed**, included in the full-suite run.
- Complete offline suite: **122/122 passed; 0 failures**.
- Schema-focused suite: **11/11 passed** in the earlier separate run.

The latest full-suite output includes the corrected test `operation projection failure after COMMITTED event is recovered by exact guarded read-back`. The focused adapter command was not separately rerun after the test-only correction; its 43 tests are verified as part of the complete suite.

**Next bounded action:** user-run the newly added final lock-release flush failure test and complete offline regression suite; review any evidenced failure before changing implementation.

## Programme state and boundaries

- The 14-table / 133-column Core Project Execution schema remains a bounded first-slice planning contract, not the complete PMS-VRY schema.
- DEC-016/017/018/019 remain binding design decisions. They do not authorize runtime initialization, a concrete Sheets adapter, live storage access, environment provisioning, migration or deployment.
- Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN.
- Assignment_ID-specific permission migration, full-application field/FK/consumer closure, historical Audit_ID preflight and TEST integration/acceptance remain open prerequisites.
- Zero additional operating cost, historical preservation, no silent corrections, TEST before Production and separate explicit Production authorization remain binding.
- No SpreadsheetApp/LockService execution, live spreadsheet, TEST/DEVELOP/Production resource, migration, trigger, email, publication or deployment was accessed or changed.


---

# VERIFIED FULL OFFLINE TEST SUITE — 109/109 PASS — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Latest branch HEAD before this evidence update:** `b4040277cf75e4b378efebf0ca2969d7e1b27053`  
**New failure-injection test commit:** `5eb1cfac5bb7d93c8f60ef6cd986908177319375`  
**Recovery contract clarification commit:** `4b2f663fe7c678b083c83b8cfbc4568b8f8dafaa`

## User-verified result
The user downloaded a fresh ZIP from the authoritative branch and ran `node --test` from the extracted repository's `tests` directory. The output explicitly includes the new test, **"flush failure after commit preserves the operation and reconciles the completed request"**, and reports:

- **109 tests**
- **109 passed**
- **0 failed**
- **0 cancelled**
- **0 skipped**
- **0 todo**
- Duration: **154.9825 ms**

This confirms the full offline suite, including the new post-commit flush failure test, passed in the user's downloaded snapshot. The console output did not print the archive's exact commit SHA; therefore the test result is attributed to the fresh branch ZIP containing the new test, not asserted as cryptographically pinned to a specific SHA. The latest branch HEAD known when the ZIP was requested was `b4040277cf75e4b378efebf0ca2969d7e1b27053`.

The focused-only adapter command was not separately reported; the full suite is the verified regression result.

## Scope and evidence boundary
This is deterministic offline Node.js test evidence using injected/fake ports. It does not establish Apps Script runtime compatibility, a concrete live Google Sheets adapter, real spreadsheet behavior, concurrency safety under actual Apps Script locks, TEST acceptance, migration readiness, or Production readiness. No live storage, spreadsheet, TEST/DEVELOP/Production resource, migration, trigger, email, publication or deployment was accessed or changed.

**Programme gates unchanged:** Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN. No gate or work-package closure is inferred from this unit-test result.

**Next bounded action:** continue offline review of the physical coordinator's remaining interrupted request/operation transition paths against the approved contract. Add only contract-supported deterministic failure-injection tests; do not invent retry, attempt-number, or attempt-history semantics. Do not implement live adapters or environment changes.

---

# POST-COMMIT FLUSH RECOVERY TEST ADDED — USER VERIFICATION PENDING — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this control-document update:** `4b2f663fe7c678b083c83b8cfbc4568b8f8dafaa`  
**Failure-injection test commit:** `5eb1cfac5bb7d93c8f60ef6cd986908177319375`  
**Recovery contract clarification commit:** `4b2f663fe7c678b083c83b8cfbc4568b8f8dafaa`

## Verified prior baseline
The user previously ran the complete offline Node.js suite on downloaded source snapshot `c9b7595d64385d4c1ef37bfc2df62de8611143a3`: **108 tests; 108 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo** (155.1799 ms). That evidence applies to that prior snapshot and remains the regression baseline; it does not verify the new flush-failure test.

## Bounded gap and test
The coordinator calls the required port `flush()` before returning success and again in `finally` before releasing the lock. A failure at the first flush occurs after the unique audit and COMMITTED operation have been verified. The contract requires that this post-commit failure never compensate the business entity or append a rollback audit; instead, the already-completed request is moved to RECONCILIATION_REQUIRED only through a verified request event/projection transition.

Added one deterministic injected-port test:
- First flush throws `FLUSH_RESPONSE_LOST`.
- The final flush succeeds.
- Entity remains present, operation remains COMMITTED, exactly one audit remains, no compensation occurs, request becomes RECONCILIATION_REQUIRED with the verified COMPLETED → RECONCILIATION_REQUIRED event, and the lock is released.

The physical recovery contract now explicitly records this rule. No runtime coordinator behavior or retry/attempt-number semantics were changed.

## Verification status — pending
The new test has **NOT YET BEEN EXECUTED** by the user. Expected focused physical-port suite count is 41 and expected full-suite count is 109, subject to actual discovery; do not record either as passing until output confirms it.

**Exact next action:** from the extracted repository's `tests` directory run:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
Provide the complete outputs. If focused passes, assess the full-suite result. Fix only evidenced failures.

## Scope and programme status
Offline injected-port test and contract clarification only. No SpreadsheetApp/LockService runtime adapter, live storage, spreadsheet, TEST/DEVELOP/Production resource, migration, trigger, email, publication or deployment was accessed or changed. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No work-package or gate status is promoted.

---

# VERIFIED FULL OFFLINE TEST SUITE — 108/108 PASS — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Downloaded and tested source snapshot HEAD:** `c9b7595d64385d4c1ef37bfc2df62de8611143a3`  
**Relevant implementation commit:** `918b277212e8744c1f26ec2314ab153159ffbf3b`  
**Failure-injection test commit:** `2d844f533b06576222390b6e6a9b2885e083bfe0`  
**Recovery contract commit:** `78e1336be938607a5040ec53df4d4e28a7be552e`

## User-verified full-suite result
The user downloaded the updated branch snapshot and ran `node --test` from the extracted repository's `tests` directory.

- **108 tests; 108 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo.**
- Reported duration: **155.1799 ms**.
- The full suite includes both new compensation ambiguity cases:
  1. Update compensation persists the exact before-image and then throws; exact read-back verifies restoration.
  2. Create compensation removes the created entity and then throws; exact absence read-back verifies removal.
- This supersedes the earlier 106/106 checkpoint for the preceding source snapshot.
- The user supplied the complete output for the full suite. The separately requested focused-only command was not supplied, so only the full-suite result is recorded.

## Change now regression-tested
The physical adapter now determines ambiguous compensation outcomes by exact read-back after an attempted guarded compensation, including when the storage call throws. A verified exact before-image (update) or exact absence (create) is classified as VERIFIED, with the lost-response diagnostic retained. Unavailable or mismatched read-back, or compensation not attempted, remains FAILED and requires reconciliation. Two synthetic failure-injection tests cover the persist-then-throw cases. Retry/attempt numbering semantics were not changed.

## Evidence boundary
This is user-executed deterministic offline Node.js test evidence against the downloaded repository snapshot and synthetic/injected ports. It does not establish Google Apps Script runtime compatibility, a concrete live Google Sheets adapter, real spreadsheet behavior, concurrency safety, TEST acceptance, migration readiness, Production readiness or programme gate closure.

## Next action
Continue with the next bounded offline implementation checkpoint under this continuation prompt. Do not repeat these 108 tests unless relevant source/test changes warrant regression testing. Keep gate, acceptance and dependency statuses unchanged unless separate acceptance evidence supports a change.

## Scope and programme status
Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No SpreadsheetApp/LockService runtime integration, live storage initialization, spreadsheet provisioning, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment was performed or authorized. No work-package or gate status is promoted.

---

# RECOVERY COMPENSATION FIX ADDED — USER TEST EXECUTION PENDING — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Current branch HEAD before this control-document update:** `78e1336be938607a5040ec53df4d4e28a7be552e`  
**Implementation commit:** `918b277212e8744c1f26ec2314ab153159ffbf3b`  
**Failure-injection test commit:** `2d844f533b06576222390b6e6a9b2885e083bfe0`  
**Contract clarification commit:** `78e1336be938607a5040ec53df4d4e28a7be552e`

## Verified prior baseline
Immediately before this change, the user ran the full offline suite on downloaded source snapshot `9dc9902af68f395f5bcba564aa29ed638fe98f0a`: **106 tests; 106 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo** (148.1053 ms). That result remains valid for that earlier snapshot only.

## Bounded recovery gap and change
Review found that a guarded update/create compensation call could persist the exact restoration/removal and then throw because its response was lost. The coordinator previously treated the thrown response as compensation failure without checking the resulting entity state.

The offline coordinator now:
- records whether the guarded compensation call was actually attempted;
- reads the entity back after the call, including when the call throws;
- classifies update compensation as VERIFIED only when the exact canonical before-image is observed;
- classifies create compensation as VERIFIED only when exact absence is observed;
- preserves a diagnostic when the write call threw but read-back proves the compensation; and
- fails closed when the read-back is unavailable, mismatched, or compensation was not attempted.

Two synthetic tests were added: ambiguous update compensation and ambiguous create compensation, each persisting the exact compensation and then throwing. The physical adapter/recovery contract now states this read-back rule. No retry/attempt numbering semantics were changed.

## Verification status — pending
The two new tests and coordinator change are **NOT YET EXECUTED** by the user. Expected physical-port suite count is 40 and expected full-suite count is 108, subject to actual test discovery; do not record either as passing until the complete user output confirms it.

**Exact next action:** from the extracted repository's `tests` directory run:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```
Provide the complete output for both. If the focused suite passes, assess the full suite; fix only evidenced failures.

## Scope and programme status
This is offline injected-port work with synthetic failure tests only. No SpreadsheetApp/LockService adapter, live storage, spreadsheet, TEST/DEVELOP/Production resource, migration, trigger, email, publication or deployment was accessed or changed. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No work-package or gate status is promoted.

---

# VERIFIED FULL OFFLINE TEST SUITE — 106/106 PASS — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Downloaded and tested source snapshot HEAD:** `9dc9902af68f395f5bcba564aa29ed638fe98f0a`  
**User execution:** Windows PowerShell; Node.js built-in test runner; command executed from the extracted repository's `tests` directory.

## User-verified result
The user ran `node --test` and supplied the complete output:

- **106 tests; 106 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo.**
- Reported duration: **148.1053 ms**.
- The full run includes all 38 physical-port adapter tests, including the unverified COMMITTED-event recovery case.
- This supersedes the earlier 38/38 focused-only checkpoint and the 105/105 result for the prior source snapshot.

## Evidence boundary
This is user-executed deterministic offline Node.js test evidence against the downloaded repository snapshot and synthetic/injected ports. It does not establish Google Apps Script runtime compatibility, a concrete live Google Sheets adapter, real spreadsheet behavior, concurrency safety, TEST acceptance, migration readiness, Production readiness or programme gate closure.

## Next action
Use this verified full-suite checkpoint to reassess the next bounded offline implementation step under the continuation instructions. Do not repeat the full suite unless relevant source/test changes warrant regression testing. Keep gate, acceptance and dependency statuses unchanged unless separate acceptance evidence supports a change.

## Scope and programme status
Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No SpreadsheetApp/LockService runtime integration, live storage initialization, spreadsheet provisioning, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment was performed or authorized.

---

---

# VERIFIED FULL OFFLINE TEST SUITE — 105/105 PASS — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Tested implementation snapshot:** source, test and recovery-contract changes through `29e9e2ebc968570dd4572182ae227d4b566e1742`.  
**Branch HEAD when this checkpoint was recorded:** `9f8ba206683a32ac9454087fbf26aafc0e45d8af` (control-document commits may advance HEAD without changing the tested source snapshot).

## User-verified full-suite result
The user downloaded a fresh ZIP of the authoritative branch and ran `node --test` from the extracted repository's `tests` directory.

- **105 tests; 105 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo.**
- Reported duration: **158.4691 ms**.
- All three new recovery tests passed:
  1. An unverified APPLIED event read-back does not trigger a fabricated rollback from stale PREPARED status.
  2. An unverified COMPLETED request event does not trigger a fabricated reconciliation transition from stale IN_PROGRESS status after audit commit.
  3. Response replay rejects reconstructed evidence with an Evidence_ID different from the request's Response_Evidence_ID.
- This supersedes the previous 102/102 checkpoint and resolves the pending-test instruction for this tranche.

## What this evidence establishes — and does not establish
This is user-executed deterministic offline Node.js test evidence for the downloaded branch snapshot and synthetic/injected ports. It does not establish Google Apps Script runtime compatibility, a concrete live Google Sheets persistence adapter, real spreadsheet behavior, concurrency safety, TEST acceptance, migration readiness, Production readiness or programme gate closure.

## Next action
Continue with the next authorized implementation checkpoint in this continuation prompt. Do not ask the user to rerun these 105 tests absent a relevant source change or a new regression need. No further code change is claimed in this checkpoint.

## Scope and programme status
No SpreadsheetApp/LockService runtime integration, live storage initialization, spreadsheet provisioning, TEST/DEVELOP/Production mutation, migration, triggers, email, publication or deployment. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. This offline test result does not promote a work-package or gate status.

---

# VERIFIED FULL OFFLINE TEST SUITE — 102/102 PASS — 2026-12-16

## User-verified full-suite result
- User downloaded a fresh ZIP of `modernization/control-baseline` and ran `node --test` from its `tests` directory.
- **102 tests; 102 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo.**
- Reported duration: 154.7101 ms.
- This verifies the offline Node.js test suite for the downloaded branch snapshot. The branch snapshot included the test-fixture correction commit `ba8fdd70d9124d0d80674153f15e2d67c2bbb373` and continuation/control-document commits through `fe67772bae61fbdce0bd52112a56a1b7348cb43a`.
- This is user-reported execution evidence; it is not a CI run and does not establish Google Apps Script runtime, live Google Sheets integration, concurrency guarantees, TEST acceptance, migration readiness, Production readiness, or gate closure.

## Next programme action
- Preserve the 102/102 result as the verified offline test baseline.
- Continue from the next authorized implementation work package/checkpoint in the continuation instructions; do not repeat the completed full suite unless source changes warrant regression testing.
- Keep all live integrations, environment mutations, migration, deployment and Production changes outside scope unless separately authorized.

## Gate status unchanged
Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No work-package completion or gate status is promoted by this unit-test result alone.

---

# LATEST TEST FIX CHECKPOINT — CORRECT NESTED DOMAIN REFERENCE — 2026-12-16

## User's latest full-suite result
- User ran `node --test` from the repository's `tests` directory.
- **102 tests; 91 passed; 11 failed; 0 cancelled/skipped/todo.**
- All 11 failures originate in `tests/core_execution_sheets_adapter.test.js` setup at line 87, before adapter operations execute.
- The exact defect was `domain.domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT`. The test imports `CoreExecutionDomain.gs` as `domain`; the module exports `PMS_CORE_EXECUTION_ENTITY_CONTRACT` directly, so the nested `domain.domain` access is invalid.
 
## Implemented
- Corrected the single fixture reference to `domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT`.
- No runtime/adapter source change was required for this defect.
- Code commit: `ba8fdd70d9124d0d80674153f15e2d67c2bbb373`.

## Verification and next action
- The correction has **not yet been executed**. The 91/11 result is evidence for the pre-correction snapshot only.
- Download a fresh ZIP of `modernization/control-baseline`; from its `tests` directory run `node.exe --test` and provide the complete output.
- Do not report the full suite as passing until that run confirms it.
- Continue offline/synthetic-port only. No live Apps Script, spreadsheet, environment mutation, migration or deployment.

## Programme gates
Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No work-package status promotion.

---

# LATEST TEST FIX CHECKPOINT — REMOVE FINAL TEST-ONLY GLOBAL — 2026-12-16

## User's latest full-suite result
- **102 tests; 95 passed; 7 failed; 0 cancelled/skipped/todo.**
- All five service/port integration tests now pass.
- The remaining seven failures were in `core_execution_sheets_adapter.test.js`.
- Source inspection confirmed `CoreExecutionSheetsAdapter.gs` now uses the injected `dependencies.entityContract` at all contract lookups; it contains no remaining `PMS_CORE_EXECUTION_ENTITY_CONTRACT` global reference.
- The remaining global references were in the coordinator test fixture's fake-port helpers, after its former global assignment had been removed. This caused the coordinator to fail before exercising its expected mutations/recovery assertions.

## Implemented
- Replaced all four remaining test-helper references with `domain.PMS_CORE_EXECUTION_ENTITY_CONTRACT` in `tests/core_execution_sheets_adapter.test.js`.
- No production/runtime code change was needed for this latest correction.
- Commit: `1e497c320d63e23748ae11afa547a00f011006c9`.

## Verification
- The latest correction has **not yet been executed**. The 95/7 result is the user's previous snapshot, not verification of this commit.
- Next action: download a fresh ZIP of `modernization/control-baseline`; from its `tests` directory run `node.exe --test` and provide the complete output.
- Continue to treat all tests as offline/synthetic-port evidence only. No live Apps Script, spreadsheet, environment or deployment actions.

## Programme gates
Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No work-package status promotion.

---

# LATEST IMPLEMENTATION CHECKPOINT — EXPLICIT DOMAIN INJECTION THROUGH PORT BOUNDARY — 2026-12-16

## Full-suite result received from user
- User ran `node --test` from the repository's `tests` directory.
- **102 tests discovered; 98 passed; 4 failed; 0 cancelled/skipped/todo.**
- All four failures were in `core_execution_service_port_integration.test.js`.
- The common failure was an undeclared global `PMS_CORE_EXECUTION_ENTITY_CONTRACT` referenced by `CoreExecutionPortRepository.gs` and the coordinator boundary. The integration fixture also exposed the coordinator's missing explicit contract injection.
- The previous in-memory repository/service dependency defects are no longer present in this run; the remaining 4 are one shared port-boundary composition defect.

## Implemented on `modernization/control-baseline`
- `CoreExecutionSheetsAdapter.gs` now requires `dependencies.entityContract` and uses it for entity validation, resource authorization and ID-field resolution. It no longer reads the entity contract from a global.
- `CoreExecutionPortRepository.gs` now requires explicit `entityContract`, `canArchive` and `canRestore` dependencies, and uses those dependencies instead of global references.
- `tests/core_execution_sheets_adapter.test.js` now injects the domain entity contract explicitly; the former test-only global assignment was removed.
- `tests/core_execution_service_port_integration.test.js` now injects the contract and lifecycle rules into the coordinator/repository fixtures.
- These changes preserve fail-closed dependency requirements; no global fallback or permissive default was added.

## Current verification state
- The four failures are addressed in source and test fixtures, but **the revised tests have not yet been executed**.
- Do not claim a passing full suite until the user runs the current branch snapshot.
- The prior user-run result remains 98/102 for the snapshot before this latest port-boundary fix.
- No Apps Script runtime composition or endpoint wiring was added. These remain offline/reference modules.
- No live storage, spreadsheet, environment, migration or deployment operation was performed.

## Exact next action
Download and extract the latest `modernization/control-baseline` ZIP. From the extracted repository's `tests` directory, run:
```powershell
node.exe --test
```
Paste the complete output. If any failures remain, fix only evidenced defects and rerun the affected tests and full suite.

## Programme status and boundaries
Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. Work-package statuses are unchanged. Continue zero-cost/offline only. No SpreadsheetApp/LockService runtime adapter, storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication, deployment or Production change. Preserve canonical hierarchy, historical IDs and no-silent-mapping rules.

---

# LATEST CONTINUATION OVERRIDE — USER VERIFIED 55/55 OFFLINE TESTS — 2026-12-16

This override supersedes all older pending-test instructions below it.

## Verified repository and test evidence
- Authoritative branch: `modernization/control-baseline`.
- Exact tested HEAD: `5c8ec9dfe7f91ebe748be35af61786388d77de2a`.
- User downloaded/extracted that branch snapshot and ran all three offline Node.js suites in Windows PowerShell 5.1.
- `tests/core_execution_physical_port_adapter.test.js`: **34/34 passed**.
- `tests/core_execution_sheets_adapter.test.js`: **11/11 passed**.
- `tests/core_execution_physical_contract.test.js`: **10/10 passed**.
- Total: **55 passed; 0 failed; 0 cancelled; 0 skipped; 0 todo**.
- The 34-test physical-port suite includes the four newly added recovery cases: exact update compensation, foreign change blocking compensation, unverified initial request event, and unverified initial operation event.

This is user-executed deterministic offline testing with synthetic/injected ports. It validates these suites only; it does not establish Apps Script/Google Sheets integration, concurrency safety, TEST acceptance, migration readiness, Production readiness or gate closure.

## Exact next action
Run the complete repository Node test suite once from the extracted repository root:
`node.exe --test`

Return the complete summary and any failures. A previous full-suite run on an earlier snapshot discovered 96 tests, with 69 passing and 27 failing due to CommonJS module-boundary dependency injection (missing domain contract/authorization/hierarchy functions in repository/service tests). Treat that as a known prior diagnostic, not as the result for this tested HEAD. Reconfirm the current full-suite result before deciding whether those dependency-injection defects remain.

After the full-suite result, address the next evidenced offline defect with explicit dependency injection and no permissive fallback; keep unrelated coordinator semantics unchanged. Do not repeat the three focused suites unless source changes affect them; if source changes, rerun affected tests and the complete suite.

## Binding boundaries
Continue zero-cost and offline only. No SpreadsheetApp/LockService runtime adapter, storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication, deployment or Production change. Do not invent Operation_Sequence/Attempt_Number retry semantics. Keep Gate 1 OPEN, Gates 2–6 NOT_STARTED, all 89 acceptance scenarios NOT_STARTED, all 64 dependency groups OPEN, and all work-package statuses unchanged absent separate acceptance evidence. Preserve historical data/IDs; no guessed mappings or silent corrections.

---

# LATEST CONTINUATION OVERRIDE — COORDINATOR RECOVERY GUARD ADDED; TESTS PENDING — 2026-12-16

This override supersedes the prior next-action statements below it.

The authoritative branch `modernization/control-baseline` was verified at HEAD `6b6535410369516f2ca7a99660fbd4c9850533e8` before the handoff/control update commits. The implementation increment consists of:
- `7e676537a2ea80fac38adaed55e0d8e7de7a57d4`: coordinator recovery guard.
- `6b6535410369516f2ca7a99660fbd4c9850533e8`: four new recovery tests.

The coordinator now fails closed when its initial request IN_PROGRESS event or operation PREPARED event is not verified. It does not manufacture a later transition from an unverified initial state. In the request-event case, the request remains IN_PROGRESS and no operation is created. In the operation-event case, the operation remains PREPARED without a fabricated rollback event, while the request is marked INDETERMINATE because its IN_PROGRESS event was verified.

Four tests were added for exact update compensation, foreign changes during update, unverified initial request events and unverified initial operation events. They are authored but NOT YET EXECUTED. The physical-port suite is expected to contain 34 tests; do not claim they pass.

**Exact next action:** download a fresh ZIP of this branch and run from the repository root:
`node.exe --test tests/core_execution_physical_port_adapter.test.js`
If it passes, run all three offline suites:
`node.exe --test tests/core_execution_physical_contract.test.js`
`node.exe --test tests/core_execution_sheets_adapter.test.js`
`node.exe --test tests/core_execution_physical_port_adapter.test.js`
Return complete outputs and fix failures before further coordinator work.

Do not invent or change Operation_Sequence / Attempt_Number retry semantics. Continue offline only. No SpreadsheetApp/LockService adapter, storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication, deployment or Production change. Keep all gate, acceptance and dependency statuses unchanged.

---

# LATEST VERIFIED CHECKPOINT — 2026-12-16 — 51/51 OFFLINE TESTS PASSED

This checkpoint supersedes all conflicting earlier test-count and next-action statements below it.

## User-verified fresh-ZIP validation

The user downloaded and extracted the latest `modernization/control-baseline` branch ZIP and supplied complete PowerShell output for all three Node.js suites:

- `tests/core_execution_physical_contract.test.js`: **10/10 passed**.
- `tests/core_execution_sheets_adapter.test.js`: **11/11 passed**.
- `tests/core_execution_physical_port_adapter.test.js`: **30/30 passed**.
- **51 distinct test cases passed; 0 failed, skipped, cancelled or todo.**
- The physical-port suite includes projection-write failure/no-op recovery, event-chain alignment, request reconciliation after completion, lock release, and append ambiguity coverage.

The latest full regression adds 51 successful executions to the 106 previously recorded, for **157 cumulative successful test executions**. Repeated executions are not counted as distinct test cases.

Tested test-file blob SHAs:
- Physical contract: `7d959d40d37672fc9fa6eaec250c3a9c10a6ad52`
- Sheets adapter prototype: `42599c67ad2fdde8076c14e29ca06e5c59d88068`
- Physical-port adapter: `2e9bd9160ff47587f3c06a8a586ddee497933852`

Authoritative branch: `modernization/control-baseline`; tested HEAD: `3e47cc41ab7cf7d0e2ecd8c75e7291fbed4c38aa`.

## What this evidence establishes — and does not establish

This is user-executed deterministic offline Node test evidence using synthetic/injected ports. It validates the tested contract and recovery behavior only. It does **not** establish a concrete Apps Script/Google Sheets persistence adapter, real spreadsheet behavior, concurrency safety, TEST acceptance, migration readiness, Production readiness or programme gate closure. The physical-port coordinator remains an injected-port offline implementation; `CoreExecutionSheetsAdapter.gs` remains a separate prototype.

## Programme status remains unchanged

- Gate 1: OPEN.
- Gates 2–6: NOT_STARTED.
- All 89 registered acceptance scenarios: NOT_STARTED.
- All 64 cross-work-package dependency groups: OPEN.
- No work-package completion, acceptance or gate status is promoted by these tests.

## Next bounded technical action

Continue offline only. Review the now-tested coordinator and port contract for remaining recovery gaps, prioritizing update compensation and interrupted request/operation transitions. Confirm sequence/attempt-number semantics against the approved contract before changing them; do not invent retry orchestration or attempt-history rules. Do not add global evidence enumeration or orphan-detection APIs unless the port contract explicitly supports safe enumeration.

For the next increment, add only contract-supported deterministic failure-injection tests, run the affected suite and all three regression suites, inspect the complete diff, and update control records with actual evidence. Keep implementation progress focused on closing the offline coordinator contract rather than expanding documentation-only audits.

## Non-actions and binding constraints

No SpreadsheetApp/LockService runtime adapter, spreadsheet provisioning, storage initialization, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication, deployment or Production change was authorized or performed. Keep work zero-cost. Preserve historical data and IDs; never guess mappings or silently correct source data. TEST validation remains mandatory before Production, and Production changes require separate explicit authorization.

---

---

# LATEST VERIFIED CHECKPOINT — 2026-12-16

This checkpoint supersedes any conflicting older status or next-action statements below it.

## User-verified offline test evidence
The user downloaded the latest `modernization/control-baseline` ZIP and ran all three Node test suites in PowerShell:
- `tests/core_execution_physical_contract.test.js`: 10/10 passed.
- `tests/core_execution_sheets_adapter.test.js`: 11/11 passed.
- `tests/core_execution_physical_port_adapter.test.js`: 20/20 passed, run twice.
- 41 distinct tests passed; 61 total test executions across the three suite runs; zero failures, skips or cancellations.

This validates only the local offline Node suites. It does not establish Apps Script/Google Sheets integration, concurrency, TEST acceptance, production readiness or gate closure.

## Evidence-integrity tranche
Completed and committed:
- Coverage of both approved evidence owner types (`OPERATION`, `REQUEST`) and all six payload kinds.
- Reordered chunks; missing/duplicate chunks; corrupt chunk and full-payload hashes; mixed ownership/metadata; non-contiguous indexes.
- Exact `Evidence_ID` verification after ambiguous evidence append.
- Coordinator fix: ambiguous evidence append read-back must match evidence ID, payload, owner type, owner ID and payload kind.

Evidence-related source/test commits:
- `ef214e492147df525d2fedc68b448987775e16a6` — evidence ID read-back verification.
- `f375a214bc5db56e15f1ae70965e52af06886d71` — evidence integrity test correction.
- `253319326ed1d871b18aedd5a4e604e9776b51d9` — evidence integrity test tranche.
- User verified the resulting three-suite test set as 41/41 distinct passing tests (61 executions).

## Next bounded action — ambiguous append recovery
A new test tranche has now been committed to exercise ambiguous persisted appends for:
1. API request row;
2. operation journal row;
3. request event;
4. operation event.

Latest test-only commit: `2d10cbe925e2fddb1455c1b86cb5b7186c6af5af`.
These four new tests are authored but **not yet user-executed**. Ask the user to download the latest branch ZIP and run:
```powershell
node --test tests/core_execution_physical_port_adapter.test.js
```
Then run all three regression suites if the focused suite passes. Inspect the output before claiming the new tests pass.

Do not change gate, acceptance-scenario, dependency or work-package completion status based solely on offline synthetic tests. No Apps Script/Sheets adapter, storage initialization, spreadsheet provisioning, TEST/DEVELOP/Production mutation, migration, trigger, deployment or Production change is authorized. Keep work zero-cost.

---

# LATEST CONTINUATION OVERRIDE — USER VERIFIED 34/34 OFFLINE TESTS — 2026-12-16

The user has now run all three Node.js test suites from a fresh extracted repository ZIP and supplied complete terminal output confirming **34/34 passed, 0 failed**:
- `tests/core_execution_physical_contract.test.js`: 10/10.
- `tests/core_execution_sheets_adapter.test.js`: 11/11.
- `tests/core_execution_physical_port_adapter.test.js`: 13/13.

This includes both recovery tests added after the earlier 32/32 snapshot: exact before-image restoration after failed edit audit, and an ambiguous persisted write with a foreign after-image is never labelled `ROLLED_BACK`. Current source/test blobs verified on `modernization/control-baseline`: physical contract test `7d959d40d37672fc9fa6eaec250c3a9c10a6ad52`; Sheets adapter test `42599c67ad2fdde8076c14e29ca06e5c59d88068`; physical-port adapter test `1ae30a906a621610d945a3a47d4abd1177224357`; adapter implementation `ca49ac3e9dd719ee77852d3df0a2945fd3c46afd`; physical contract `409f3bd7e839159b66e8c660e93174467f26ac33`.

The authoritative branch head was independently rechecked as `84344de39e5587c895715d679072670acccd15fc` before this documentation update. The 34/34 result validates these offline suites only. It does NOT establish Apps Script/Sheets integration, TEST acceptance, production readiness, or gate closure.

**Next bounded offline action:** expand deterministic recovery coverage around evidence ownership/orphan detection, missing/duplicate/reordered/corrupt chunks for each owner and payload kind, request/operation/event/evidence append ambiguity, projection write/read-back failures, update compensation, interrupted state transitions, and operation/attempt sequencing. Inspect the port contract before adding orphan detection; do not invent a global evidence-listing capability if the port does not provide one. Keep all gate and acceptance statuses unchanged.

Continue offline only. No SpreadsheetApp/LockService runtime integration, storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment. Preserve zero-cost, canonical hierarchy, historical data/ID preservation, no-silent-mapping and explicit Production authorization constraints.

---

# LATEST CONTINUATION OVERRIDE — 32/32 USER TESTS; TWO NEW RECOVERY TESTS PENDING — 2026-12-16

The user ran all three test suites on snapshot `80904545e6d68e86cd56099876d22471d29fcfca`: 10 physical-contract tests, 11 existing Sheets-prototype tests, and 11 physical-port adapter tests all passed (32/32). These results apply to that snapshot only.

Afterward, the offline physical-port coordinator was corrected for an ambiguous entity write whose read-back is neither the exact before-image nor exact attempted after-image. Such outcomes now fail closed and cannot be reported as rolled back without verified restoration. Two additional synthetic tests were added: exact before-image restoration after failed edit audit, and foreign after-image after ambiguous persisted write must not be labelled rolled back.

Current physical-port suite has 13 tests authored. The current recovery fix and two new tests have NOT YET BEEN EXECUTED. Do not claim 34/34. Current authoritative branch HEAD at this checkpoint: `a54d3a67f1f9b3cfc696e75f4212ad2f930c9bc9` (includes this continuation-document update; adapter/test code is at the immediately preceding implementation commit `b9edc5b560c471eeffbcebda4c17a1ac813b2e78`).

**Next exact action:** download a fresh ZIP of `modernization/control-baseline`, extract it, and run all three commands from repository root:
`node.exe --test tests/core_execution_physical_contract.test.js`
`node.exe --test tests/core_execution_sheets_adapter.test.js`
`node.exe --test tests/core_execution_physical_port_adapter.test.js`
Return full outputs. The physical-port suite should show 13 tests. Fix failures before proceeding.

Continue offline only. No SpreadsheetApp/LockService runtime, spreadsheet initialization, live TEST/DEVELOP/Production changes, migration, trigger, email, publication or deployment. Keep programme gates and acceptance statuses unchanged. Preserve zero-cost, canonical hierarchy, data-preservation, no-silent-mapping and explicit Production authorization requirements.

# LATEST CONTINUATION OVERRIDE — PHYSICAL PORT COORDINATOR DRAFT — 2026-12-16

The current offline implementation draft is `CoreExecutionPhysicalPortAdapter.gs`, with synthetic tests in `tests/core_execution_physical_port_adapter.test.js`. It is a separate injected-port coordinator; the older `CoreExecutionSheetsAdapter.gs` remains a prototype and has not been replaced. The new adapter uses the DEC-018 physical DTO builders, plural physical entity keys at the port boundary, trusted actor resolution, validated Project scope, append-only request/operation events, OPERATION/REQUEST evidence chunks, unique Audit_Logs-by-Operation_ID handling, ambiguous-write read-back and guarded create compensation. It is not a SpreadsheetApp adapter.

The new physical-port suite contains 11 authored tests and is NOT YET EXECUTED. The user separately ran the physical-contract suite 10/10 and legacy adapter suite 11/11; those do not validate the new coordinator. Do not claim new adapter conformance or readiness. Remaining offline coverage includes orphan evidence detection, ambiguous append/projection failure points, update compensation and attempt sequencing.

**Exact next action:** obtain a fresh ZIP from `modernization/control-baseline` because the prior local ZIP is stale, then run:
`node.exe --test tests/core_execution_physical_contract.test.js`
`node.exe --test tests/core_execution_sheets_adapter.test.js`
`node.exe --test tests/core_execution_physical_port_adapter.test.js`
in the extracted repository root. Review complete outputs and fix any failures before extending the coordinator. Keep all programme gates and registered acceptance scenarios unchanged.

No SpreadsheetApp/LockService runtime integration, storage initialization, spreadsheet provisioning, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment is authorized or performed. Continue zero-cost, synthetic/offline work only. TEST remains mandatory before Production, and Production changes require separate explicit approval.

# LATEST CONTINUATION OVERRIDE — OFFLINE PHYSICAL CONTRACT MODULE ADDED — 2026-12-16

The latest bounded implementation increment added `CoreExecutionPhysicalContract.gs` and `tests/core_execution_physical_contract.test.js`. The module contains canonical ordered header constants, DTO builders, operation transition validation, Unicode-safe evidence chunk creation/reconstruction with injected SHA-256, and unique audit append/read-back semantics. The tests are authored but unexecuted; do not describe them as passing. Node is installed in the working container, but the repository checkout is not mounted and outbound network access is unavailable, so run them in a local checkout with `node --test tests/core_execution_physical_contract.test.js`. The existing coordinator remains unaligned and is the next implementation target after executing these tests locally.

# LATEST CONTINUATION OVERRIDE — PHYSICAL ADAPTER CONTRACT DEFINED — 2026-12-16

Read and follow this override after verifying the live branch. DEC-019 authorization design is binding; the next work is not further permission review. The exact DTO/event/evidence/audit/compensation contract is in `docs/modernization/CORE_EXECUTION_PHYSICAL_ADAPTER_AND_RECOVERY_CONTRACT.md`.

The new contract is a design artifact only. Existing injected-port prototype code remains unaligned. Next: implement the contract in offline code and synthetic tests, including Actor_User_ID/Actor_Identity_Snapshot, evidence references and generalized evidence chunks, append-only request/operation events, one Audit_Logs row per Operation_ID with ambiguity lookup, and exact-after-image guarded compensation. Execute deterministic local failure-injection tests. Do not build a SpreadsheetApp/LockService adapter or provision any spreadsheet until offline exit criteria pass and separate explicit authorization is obtained. No live storage, TEST/DEVELOP/Production, migration, trigger, email, publication or deployment is authorized.

# LATEST REVIEW OVERRIDE — DEC-019 TARGET AUTHORIZATION DESIGN APPROVED — 2026-12-16

DEC-019 records user approval of the complete 28-resource × 9-action applicability matrix (252 cells) and all 14 PMO endpoint dispositions as the binding target authorization design. The CSV rows now carry binding status. Derived PMO reads use exact source-module View grants and Project scope; digest copy/export requires the full exact nine-source Export union. No PMO resource key or `dispatch` action is added. Trigger configuration, System Readiness/Cutover Checklist and Audit history remain trusted-Administrator-only. Escalations, PMO Snapshots, Client Presentation publication and bearer-token management remain deferred. Presentation bearer tokens/share URLs must never be returned by ordinary metadata.

**Implementation boundary:** DEC-019 is design approval only. No permission grants, source permission rows, runtime code, spreadsheet, TEST/DEVELOP/Production resource, migration, trigger, email, publication or deployment is authorized. Do not promote acceptance or gate statuses. The next technical task is to resolve Core Execution prototype-to-physical DTO mismatches, implement append-only event/evidence port methods, redesign audit failure paths to guarantee one Audit_Logs row per Operation_ID, and define guarded rollback of an uncommitted create. Then prepare the bounded isolated implementation increment. A disposable Apps Script/Sheets test environment still requires separate explicit authorization; TEST validation before Production remains mandatory.



DEC-018 and its register materialization are complete. The combined Core Project Execution planning baseline contains 14 tables. The parent physical proposal now states its actual DEC-017/018 approval status.

PMO endpoint authorization has been source-reconciled in `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv` (14 capability rows) and §10 of `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`. Derived PMO reads map to source-module View grants; unified digest copy/export requires the exact nine-source Export union. No PMO key is added. Manual digest dispatch is blocked because `dispatch` is outside DEC-014's nine actions. Escalations, PMO Snapshots, Client Presentation publication and bearer-token management are deferred. Trigger configuration, System Readiness/Cutover Checklist and Audit history remain trusted-Administrator-only. This remains a recommendation pending user approval. The 28×9 matrix remains 252 proposal cells and is not yet binding.

`CORE_EXECUTION_APPS_SCRIPT_SHEETS_INTEGRATION_TEST_PLAN.md` is prepared. Integration is **not ready to execute**: the repository has an injected-port coordinator, not a concrete SpreadsheetApp/LockService adapter; prototype actor/evidence DTOs differ from DEC-016/018 physical fields; operation events/evidence chunks need implementation; and the current failure path can append more than one Audit_Logs row for one Operation_ID. Resolve these before integration. Provisioning a disposable Apps Script project/Spreadsheet requires separate explicit authorization.

**Next exact action:** obtain user approval or amendments to the complete 28×9 resource/action applicability matrix and the 14-row PMO disposition proposal. Then resolve the integration blockers and prepare a bounded isolated implementation increment. No live storage access, schema initialization, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment is authorized.

# LATEST REVIEW OVERRIDE — DEC-018 AUDIT/EVIDENCE PHYSICAL DESIGN APPROVED — 2026-12-16

The user approved `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` as an extension of DEC-017. DEC-018 records the binding planning decision: the Core Project Execution physical design baseline is now 14 tables (the original 13-table proposal plus canonical `Audit_Logs`). The existing `Core_Execution_Evidence_Chunks` table uses generalized `Owner_Type + Owner_ID + Payload_Kind` ownership, and `API_Request_Ledger` includes `Response_Evidence_ID`.

The existing closure registers have been extended without rebuilding prior records: +25 physical target fields in the schema closure matrix, +25 entries in the target field dictionary, +10 relationship/integrity entries, and +25 field-to-acceptance traceability links. The linked registered scenarios remain NOT_STARTED. Historical `Audit_ID` uniqueness/blank-key preflight remains mandatory; preserve valid historical IDs and do not guess actor/resource/entity/Project mappings.

**Next exact action:** close the complete endpoint/resource/action applicability contract. Adjudicate every PMO candidate in `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` against DEC-014's fixed 28-resource namespace: explicitly map to existing canonical resource/actions with source evidence, or record a deferred/rejected disposition. Preserve source-module View/Export checks, trusted-Administrator-only trigger/system safeguards and Client Presentation token redaction. Do not silently create PMO resource keys or the proposed `dispatch` action. Then prepare the isolated Apps Script/Sheets integration, concurrency, injected-failure, quota, backup/restore and capacity test plan. Do not promote acceptance/gate statuses or initialize/connect/mutate any live storage or environment.

No physical header, manifest, runtime source, live spreadsheet, TEST/DEVELOP/Production resource, migration or deployment is authorized by DEC-018. TEST validation before Production and explicit Production authorization remain binding.

# LATEST USER-DIRECTED OVERRIDE — PHYSICAL DESIGN BASELINE APPROVED — 2026-12-16

The user approved `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md` as the 13-table physical design baseline for implementation planning. DEC-017 records this approval. It is not authorization to initialize headers, change the physical manifest, access or connect live storage, mutate TEST/DEVELOP/Production, migrate data, deploy or modify Production.

A new `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` was prepared after read-only source review. It proposes the canonical target Audit_Logs ordered headers/key/actor/migration semantics and corrects the evidence-chunk ownership gap for oversized API responses. **The addendum is FOR REVIEW, not approved.** The 28×9 resource/action applicability matrix remains separately unapproved. Apps Script + Google Sheets remains a conditional platform candidate pending isolated integration/failure/concurrency/quota/backup/restore/capacity tests.

**Next exact action:** review the audit/evidence addendum; close the resource/action applicability matrix as a separate authorization decision; then prepare the isolated Apps Script/Sheets integration test plan. Preserve all existing gate and acceptance statuses. Do not initialize headers, change the physical manifest, connect live storage, mutate TEST/DEVELOP/Production or deploy.

---

# LATEST USER-DIRECTED OVERRIDE — AUDIT IDENTITY / PLATFORM REVIEW RECORDED — 2026-12-16

The physical proposal now includes read-only evidence on source Audit_Logs identity and current Google platform constraints. Source Audit_ID is only POTENTIAL_PRIMARY_KEY: generation checks candidates under ScriptLock, but historical uniqueness and target Audit_Logs identity are not proven. Target canonical Audit_Logs headers and Audit_ID FK remain open. Apps Script currently documents six minutes per execution; Sheets documents 20 million cells / 100MB and warns on cells above 50,000 characters during Excel conversion; ScriptLock requires flush before release for pending spreadsheet writes. See the physical proposal's Section 10.

**Next exact action:** prepare the final physical approval boundary by resolving target Audit_Logs schema/identity and reviewing the exact proposed headers, append-only event tables, evidence chunking, ID generation, request retention and applicability matrix. Do not initialize or connect live storage, mutate TEST/DEVELOP/Production, deploy or modify Production.

---

# LATEST USER-DIRECTED OVERRIDE — PHYSICAL SCHEMA PROPOSAL PREPARED — 2026-12-16

The latest `SESSION_HANDOFF.md` records the canonical permission applicability/migration design and the new `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md`. The proposal defines ordered headers and storage/recovery rules for the first Core Project Execution vertical slice, but is NOT approved for initialization. DEP-125/126/127/128/129 remain OPEN; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependencies remain OPEN. No runtime, physical schema, spreadsheet or environment was changed.

**Next exact action:** review the physical proposal against the actual Audit_Logs identity contract and Apps Script/Sheets limits, close only evidence-supported issues, and present the exact physical design decisions requiring user approval. Do not initialize headers, connect live storage, mutate TEST/DEVELOP/Production, deploy or modify Production.

---

# LATEST USER-DIRECTED OVERRIDE — PERMISSION DESIGN BASELINE RECORDED — 2026-12-16

The latest handoff records a 28-resource × nine-action (252-cell) canonical applicability proposal and the Assignment_ID-scoped permission grant migration contract. These are design artifacts, not grants, not a permission seed and not a physical schema approval. The 189-row sample Role_Permissions table remains source evidence only; 22 exact-name resources have candidate classifications, five source-only resources (35 rows) remain unresolved, and exact non-Administrator Assignment_ID mapping is unavailable. No role fan-out, grants, migrations, runtime changes or environment mutations occurred. DEP-125/126/127/128 remain OPEN; TST-SEC-013 and all 89 acceptance scenarios remain NOT_STARTED.

**Next exact action:** prepare the canonical physical schema specification for review, resolving Permission_Grants storage/uniqueness/version/history, API request replay/retention, operation-journal attempt/evidence model, actor/audit references, typed key types, timestamps/indexes/column order and migration staging/collision/reconciliation/rollback. Keep it a proposal until separately approved. Do not initialize headers, connect live storage, mutate TEST/DEVELOP/Production, deploy or modify Production.

---

# LATEST USER-DIRECTED OVERRIDE — DEC-016 LOGICAL REGISTERS CLOSED — 2026-12-16

DEC-016 approval has been recorded. The 48 logical target fields and eight target relationships are now represented in `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`, `CANONICAL_TARGET_FIELD_DICTIONARY.csv`, `RELATIONSHIP_REGISTER.csv` and `WP03_ACCEPTANCE_TRACEABILITY.csv`. CSV row-width/unique-matrix-ID checks passed; all 89 registered acceptance scenarios remain NOT_STARTED. `FIELD_DICTIONARY_BASELINE.csv` remains the unchanged source-evidence dictionary. See the latest `SESSION_HANDOFF.md` and `WORK_PACKAGE_STATUS.md` for exact counts and evidence.

**Next exact action:** close canonical permission/action applicability and legacy grant migration design against DEC-008/009/013/014 and the approved resource/action matrix; then prepare the canonical physical schema specification for review. Explicitly resolve grant applicability/seed mapping, assignment/actor exceptions, lifecycle parsing, Record_Version initialization, request/journal retention, immutable operation attempts, evidence storage, physical types/column order, migration staging/collision/reconciliation/rollback. Do not promote test/gate status, initialize headers, connect live storage, mutate TEST/DEVELOP/Production, deploy or modify Production.

---

# LATEST USER-DIRECTED OVERRIDE — DEC-016 LOGICAL CONTRACT APPROVED — 2026-12-16

The user approved the seven logical target-contract decision groups in `CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md`; see binding DEC-016 in `DECISION_LOG.md`. The proposal is now an approved logical target contract, not a physical schema approval. Continue from the latest `SESSION_HANDOFF.md`: materialize the approved logical fields and relationships in the existing closure/traceability registers, reconcile register integrity, then prepare the physical schema specification and first bounded implementation package. Preserve all open physical and migration decisions; do not infer types, column order, retention, attempt-history or evidence-storage rules. Do not initialize headers, connect live storage, mutate TEST/DEVELOP/Production, deploy or modify Production.

---

# LATEST USER-DIRECTED OVERRIDE — TARGET-FIRST MODERNIZATION — 2026-12-16

This section supersedes any earlier instruction that treats independent TEST/DEVELOP exports as the next prerequisite for target architecture or core application development.

- The user confirms there is no TEST or DEVELOP data available.
- Do not ask the user to create or provide TEST/DEVELOP exports merely to continue target-state design or application development.
- Follow binding DEC-015 in DECISION_LOG.md and the target-state blueprint at docs/modernization/TARGET_STATE_PRODUCT_BLUEPRINT.md.
- Design the application from approved business capabilities, the canonical Project → Module → Activity → Task → Sub-Task hierarchy, recognized project-management/project-controls practices and verified source-code/business-consumer contracts. The legacy workbook is migration evidence, not the target product specification.
- Use clearly synthetic, isolated fixtures and deterministic offline tests for target behavior. Synthetic data is not actual TEST/DEVELOP/Production data and must never be seeded into Production.
- Missing environment snapshots remain a blocker only for environment-specific row-level migration reconciliation and legacy Assignment-specific permission migration. They do not block domain design, authorization-model design, offline application development or tests.
- TEST validation before Production and explicit authorization for every Production change remain binding.
- Do not audit/recreate every legacy column by default. Include target fields because a workflow, control, report, integration, historical-evidence requirement or approved migration need justifies them.
- First bounded development increment: Core Project Execution Vertical Slice. The repository contains the domain kernel, in-memory repository, Assignment_ID-scoped service facade, DEC-012 request/journal mapping, injected-port mutation coordinator and repository-interface wrapper. Five synthetic suites passed 17/17 domain, 10/10 in-memory repository, 13/13 service, 11/11 port coordinator and 5/5 service/port integration tests (56/56 total) in isolated V8 harnesses with test/assert shims; these are not native Node, Apps Script, Google Sheets or registered acceptance tests. The injected port remains fake/in-memory and no live integration exists. Read-only reconciliation confirmed the proposed immediate-parent hierarchy but identified open physical fields. CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md now recommends uniform Lifecycle_State, Record_Version, persisted Project_ID scope, Assignment_Status lifecycle, Assignment_ID-scoped Permission_Grants and Actor_User_ID/Actor_Identity_Snapshot, with a separate operation journal. These are recommendations, not approved decisions. Next obtain approval of that proposal; then update the existing closure/dictionary/relationship/acceptance registers with evidence and run register-integrity reconciliation before preparing the canonical physical schema. Do not create physical headers or connect a spreadsheet. Preserve DEC-008/009/012/013/014/015; no role-ceiling authorization, role-derived grants, dual-write or source-era target names. Do not change current endpoints/Security/UI, deploy or modify Production.
- Latest verified handoff before this prompt refresh: `4aa64755b2791bce42b55f9482fcc6f43b01e540` on `modernization/control-baseline`; branch HEAD at that checkpoint was the same SHA. Re-verify live branch heads before continuing. WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.
- Do not claim Gates, tests, migrations or deployments complete without evidence. Existing gate statuses remain unchanged until assessed.

---

# PMS-VRY — Next ChatGPT Conversation Continuation Prompt

Continue the **PMS-VRY Comprehensive Modernization Programme** in the GitHub repository:

https://github.com/ruffledel20-blip/PMS-VRY

## 0. Historical workbook/field evidence snapshot — 2026-12-16

The following records the earlier source-workbook inventory only. Its old branch SHA, status and next action are historical and are superseded by the latest user-directed override at the top of this file and the latest SESSION_HANDOFF.md. Always verify live branch heads before acting.

- Authoritative branch at the time of this earlier workbook inventory: `modernization/control-baseline`; historical HEAD then: `76799e254e51d50bdbd1465cb2ab3e7867509646`. This is not the current checkpoint.
- Other branch heads at this checkpoint: `main` `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; `audit/repository-review` `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- The uploaded `Sample Legacy Google Sheet Database.xlsx` has been read-only inventoried: 47/47 worksheets and ordered headers match `SCHEMA_INVENTORY.csv`; all 771 workbook header pairs match the 771 unique `FIELD_DICTIONARY_BASELINE.csv` pairs. It contains 195 data rows across six sheets; 41 sheets are header-only. The four hierarchy sheets are empty in this sample, so no execution hierarchy row/ID/FK migration can be validated from it.
- `Role_Permissions` contains 189 rows (seven roles × 27 source resource names), with unique contiguous IDs PRM-0001–PRM-0189 and strict 0/1 action values. The workbook contains one active Administrator assignment only; it does not establish non-Administrator assignment grants or prove cell-for-cell identity with the earlier pasted Production data.
- The 22 exact-name source resource rows were compared with the binding 28-resource × nine-action target applicability matrix: 324 S candidate cells, 147 N unsupported cells, six A trusted-Administrator-only cells and 12 C conditional cells. The five source-era resource rows have been inventoried; `WBS_Schedule` remains a multi-resource endpoint decomposition. No target grants are approved or seeded.
- Current field dictionary: 771 rows — 699 VERIFIED_SOURCE_REVIEW, 67 PARTIAL_EVIDENCE, five UNCLASSIFIED. The canonical schema closure matrix already exists with 755 records and 20 columns; do not rebuild it. It is not an approved physical schema and field/FK contracts remain open.
- Current status: WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependency groups OPEN.
- The earlier TEST/DEVELOP snapshot prerequisite and next action are superseded by binding DEC-015 and the top target-first override. Do not request TEST/DEVELOP data for offline development; the current next action is to complete the injected-port repository/service composition described in the latest SESSION_HANDOFF.md.
- Do not ask the user to resupply the previously supplied Production data. Treat the uploaded workbook as sample legacy evidence unless exact environment identity is established.
- At the time of this historical inventory, no application source/runtime/live resource had been changed. Subsequent commits added only pure isolated reference code and documentation; no live spreadsheet, runtime schema, Script Property, trigger, TEST, DEVELOP or Production resource has been accessed or changed.

## 1. Mandatory first action: recover the live repository checkpoint

Do not assume the branch or commit below is still current. Before doing any work:

1. Inspect all repository branches and identify the current head of:
   - `modernization/control-baseline`
   - `audit/repository-review`
   - `main`
2. Use `modernization/control-baseline` as the authoritative programme branch unless newer repository evidence or a user instruction explicitly changes that authority.
3. Verify the branch HEAD and inspect the latest commit(s). Check for changes since the checkpoint below. Do not merge branches or switch branches without a reason and explicit approval.
4. Read these files from the authoritative branch:
   - `docs/modernization/MASTER_CONTROL.md`
   - `docs/modernization/DECISION_LOG.md`
   - `docs/modernization/WORK_PACKAGE_STATUS.md`
   - `docs/modernization/SESSION_HANDOFF.md`
   - `docs/modernization/MASTER_AUDIT_REGISTER.csv`
   - `docs/modernization/DEPENDENCY_REGISTER.csv`
   - `docs/modernization/EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md`
   - `docs/modernization/REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md)
5. Read supporting audits only when needed for the exact next action. Do not repeat completed source audits.

If the live repository differs from the recorded checkpoint, reconcile the difference first and report the actual state. Never rely on a prior chat summary instead of current repository evidence.

## 2. Binding programme architecture and constraints

The complete application must be modernized under the approved hierarchy:

**Project → Module → Activity → Task → Sub-Task**

The target storage entities/IDs are:
- Projects / Project_ID
- Modules / Module_ID
- Activities / Activity_ID
- Tasks / Task_ID
- Sub_Tasks / Sub_Task_ID

This is a whole-application modernization: database, tabs/headers/IDs/FKs, backend, validation, permissions, business workflows, migration, reporting, integrations, UI, documentation and testing.

Mandatory constraints:
- Do not retain legacy-oriented hierarchy names, labels, tabs, headers, IDs, code structures, UI strings or target conventions. Legacy identifiers may appear only to identify/map migration-source data.
- Do not reopen binding architecture or permission decisions without contradictory evidence or a material new constraint.
- Zero-cost policy: no paid services, subscriptions, licenses, paid APIs or additional operating costs.
- Preserve historical data and IDs wherever possible.
- Never silently correct, normalize, reparent, remap, infer defaults or discard ambiguous records.
- TEST validation before Production.
- No Production modifications, migrations, binding changes or deployment without explicit user authorization.
- Distinguish audit evidence, approved design, implementation, test execution and deployment. Never claim one as another.

## 3. Current reset checkpoint (must verify against live repository)

Recorded pre-reset branch:
`modernization/control-baseline`

Recorded pre-reset HEAD:
`6095eb822815b2acc6aa2fe09a5e0f1e595f5fe8`

Execution Reset documentation commit:
`7c1068530a8270311c24fbaec4a435f6578d06f3`

Recorded control baseline:
- 117 master audit findings.
- 127 component dependencies.
- 124 relationship records.
- 64 cross-work-package dependencies; all 64 OPEN.
- 89 acceptance scenarios; all 89 NOT_STARTED.
- 47 schema table definitions.
- Five entity-level hierarchy mapping rows; full field/FK mapping not closed.
- 771 field dictionary rows: 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED.
- Separate Task/Sub-Task dictionary subset: 64 rows, 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE.
- WP-01, WP-02, WP-03, WP-05 and WP-06 AUDITING; WP-04 and WP-08 NOT_STARTED; WP-07 AUDITING.
- Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- No canonical target schema JSON approved; no modernization runtime implementation, test execution or migration completed.

Control-register exceptions recorded at reset:
- 15 blank master finding statuses and one whitespace-prefixed AUDITING status.
- Ten blank dependency types.
- DEP-072 blank status.
- DEP-100 and DEP-124 have prose in the status column despite correct CSV row widths.
- Do not infer or silently repair these values. Reconcile only from original source evidence and preserve unresolved values.

These are recorded facts from the reset checkpoint, not assumptions about the current live branch. Recount before relying on them.

## 4. Execution Reset approach — do not return to endless audits

The programme is in **EXECUTION RESET / DESIGN CLOSURE**, not yet implementation-ready.

Gate 1 is an inventory-and-evidence-completeness gate, not a requirement to fix every defect before implementation planning. Findings may remain OPEN for scheduled implementation once their scope, evidence, dependencies and acceptance coverage are traceable. Gate 1 remains OPEN until inventory/evidence coverage is demonstrated.

Do not keep expanding audits as an end in itself. Convert existing evidence into approved, implementable contracts and a bounded implementation package. Audit only a specific unresolved issue that blocks target schema, authorization, migration safety or acceptance behavior.

## 5. Exact next action — current checkpoint (2026-12-17)

The canonical schema closure matrix is complete for the current evidence baseline: 1,206 rows, covering all 771 source fields, 108 target fields, all 72 partial/unclassified dictionary fields, 124 typed-reference records and 151 relationship-register rows. The five-row hierarchy entity map, 47-table inventory and 1,003-row acceptance crosswalk have been reconciled. The 14-table / 133-column Core Execution JSON V1 is approved for implementation planning only; it is not a full-application schema or runtime manifest.

DEC-019's 28×9 applicability matrix and 14 PMO endpoint dispositions are binding target design. Four event-field gaps have been closed from offline builder/adapter evidence and recorded in the JSON and physical adapter contract. The Node-only offline validator and 11 deterministic tests are committed, but the user has not executed them.

**Run these two commands from the extracted authoritative branch's `tests` directory:**

```powershell
node.exe --test core_execution_schema_spec.test.js
node.exe --test
```

Expected results, pending actual execution: 11/11 focused and 120/120 full. Paste both complete outputs. Resolve only evidenced test failures.

After the tests pass, continue with the remaining whole-application field/FK/consumer contract closure and Assignment_ID-specific permission migration mapping. Do not fan out grants by role, infer identities from email, or request TEST/DEVELOP exports for offline target design. Do not initialize schema, access live spreadsheets, provision environments, mutate TEST/DEVELOP/Production, migrate or deploy without the relevant separate authorization.
## 6. Repository update requirements

After every substantive work tranche:
- Update `SESSION_HANDOFF.md` with exact completed work, evidence, unresolved issues and one exact next action.
- Update `WORK_PACKAGE_STATUS.md` when work-package or gate status changes.
- Update `MASTER_CONTROL.md` only when programme-level status, scope or gate interpretation changes.
- Update `DECISION_LOG.md` only when an actual binding decision changes; do not create decisions for commentary.
- Update relevant existing rows in `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` and `TEST_AND_ACCEPTANCE_REGISTER.csv` only when new evidence justifies it. Reuse IDs; avoid duplicates.
- Update supporting audit documents only where they carry necessary evidence.
- Preserve the historical audit trail, but keep the current checkpoint concise and authoritative.
- Inspect all proposed changes, verify CSV structure/status domains/unique IDs/cross-register references, and read back every changed file.
- Record the exact resulting commit SHA, files changed, test evidence, environments affected and what was not done.

## 7. Safety and authorization

Do not modify Production. Do not run migration/import/export, change Script Properties, alter spreadsheet bindings or mutate TEST without explicit authorization for that operation. Static source inspection and repository documentation updates do not authorize runtime or data changes. Keep all work zero-cost.

## 8. Required response at the start of the new conversation

First report:
1. actual authoritative branch and current HEAD;
2. any commits or branch differences since the recorded checkpoint;
3. current WP and Gate status from the repository;
4. exact next action from the latest handoff;
5. whether the recorded reset plan remains valid.

Then continue the exact next action. Do not ask the user to repeat information already present in the repository. Do not restart the programme or produce another broad audit summary unless new evidence makes that necessary.


# HIERARCHY NAMING CLARIFICATION — 2026-12-17

The binding target hierarchy remains **Project → Module → Activity → Task → Sub-Task**. Existing source function names are not target API names: source `apiSaveSubActivity` writes logical Task and maps to target `apiSaveTask`; source `apiSaveTask` writes logical Sub-Task and maps to target `apiSaveSubTask`. Target APIs, resources, fields, labels and UI must use canonical names only. Source terms may appear only to identify the exact code/data being migrated. The crosswalk's existing `Canonical_Target_Resource_Action_Disposition` field records canonical target endpoint names separately from the source `Endpoint`; the detailed mapping is in `RPC_REPLAY_REMAINING_ENDPOINT_REVIEW.md` section 8.

This is a terminology/crosswalk correction only. It does not change replay-policy counts, authorization approval, audit/dependency statuses, gates, acceptance status or implementation authorization. No application/test source or live environment was changed.


## LATEST SESSION CHECKPOINT — Document Control source-contract refinement — 2026-12-17

Read `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` sections 9–10. The latest read-only review covers Governance.gs, Security.gs, DatabaseSchemaManifest.gs, index.html, authorization crosswalk and related registers.

Confirmed source contract:
- Current permission map: revision create = Document_Control.create; submit = Document_Control.edit; approve/reject = Document_Control.approve; receipt = Document_Control.edit.
- Permission and Project assignment are rechecked under lock; central authorization rejects writes to archived Projects.
- Existing PMS-GOV-005 / DEP-064: approve/reject do not compare reviewer to Submitted_By. Require independent reviewer for every initial/reopened attempt.
- Existing PMS-DOC-001 / DEP-063: Drive_File_ID is nonblank-only; file existence/access is not checked.
- Existing PMS-DOC-003 / DEP-132: recipient assignment is absent; transmittal issue is currently coupled to review submission; current UI/read API lack recipient assignment and revision/receipt history.

Tracking refined: PMS-GOV-005, PMS-DOC-001, PMS-DOC-003; DEP-064/063/132; TST-DOC-002/003; XWP-059/065. No duplicate findings. All findings/dependencies remain OPEN and tests NOT_STARTED.

Do not assume multiple recipients: cardinality remains unapproved. External verification channel and final physical schema remain open. No source code, schema, live data, TEST/DEVELOP/Production mutation, migration, email or deployment is authorized.

Latest offline CI for the prior documentation head: run 49966260259, **175 passed / 0 failed / 0 skipped**. This is not TEST acceptance.

**Next:** continue non-dependent target design: map the proposed endpoint/use-case inventory to the approved resource/action matrix, assess a zero-cost external verification design against the actual platform constraints, and reconcile logical relationships with canonical schema candidates. Then continue whole-application design closure. Preserve Project → Module → Activity → Task → Sub-Task, zero additional cost, TEST-before-Production and explicit Production authorization.

## DEC-019 Document Control authorization mapping — 2026-12-17

See section 11 of `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md`. Use only the binding Document_Control actions: view/create/edit/approve. Proposed use-case map: create revision/register external recipient = create; submit/resubmit/update/assign/reassign/issue/internal receipt = edit; approve/reject and proposed controlled reopen = approve; read history = view; external receipt uses a narrowly scoped single-use recipient proof, not a new permission action. Do not use Delete for recovery; import/export/archive/restore remain not applicable. Controlled reopen → approve is provisional and must be reconciled with role/grant details before design freeze. No implementation or grant changes are authorized.

## LATEST SESSION CHECKPOINT — external recipient verification feasibility — 2026-12-17

Read `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` section 12. Current Google documentation supports a conditional zero-cost candidate: built-in Apps Script MailApp sends a short-lived, single-use challenge bound to the exact external recipient assignment and transmittal; a narrowly scoped anonymous web-app route verifies it. Google documents `ANYONE_ANONYMOUS` as a possible access mode and MailApp daily quotas currently at 100 consumer / 1,500 Workspace recipients, subject to change.

Actual deployment access/executeAs, owner account type, domain restrictions, MailApp authorization and quota are not in repository evidence. Candidate is not selected or confirmed. If anonymous access or MailApp cannot be used within existing free quotas, external receipt remains fail-closed; no paid service or caller-entered-email fallback. Persist hashed challenge/attempt evidence, enforce exact assignment binding, expiry, one-time consumption, attempt limits and secret non-disclosure.

DEP-132, XWP-065 and TST-DOC-003 refined; all remain OPEN / NOT_STARTED. No deployment setting, email, source code, schema, live data or environment was changed. Continue with logical schema/relationship reconciliation and remaining whole-application design closure; do not infer recipient cardinality.


## LATEST SESSION CHECKPOINT — DEC-022 multiple-recipient transmittal policy — 2026-12-17

The user directed proceeding with the recommendation. DEC-022 is binding: one transmittal supports multiple assigned recipients, each assignment resolves to exactly one registered internal User or external recipient, and each assignment has its own independent accepted receipt. A receipt never acknowledges another recipient. The recipient set is validated and frozen at issue. Pre-issue changes are authorized/audited; post-issue changes require cancellation/supersession and a new transmittal. Each assignment has at most one accepted receipt. One recipient is simply one assignment. Failed/denied verification attempts are security/audit events, not receipts.

DEC-022 is design policy only, not physical schema approval or implementation authorization. Updated DECISION_LOG.md, DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md (§§4, 7, 8, 10, 13), PMS-DOC-003, DEP-132, TST-DOC-003, XWP-065, MASTER_CONTROL.md, WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md. Findings/dependencies remain OPEN; TST-DOC-003 remains NOT_STARTED. No runtime/source/test code, physical schema, live data, TEST/DEVELOP/Production resource, migration, email or deployment changed.

CI run 49968606256 completed successfully for pre-DEC-022 commit 6a844184649e3c7b9640a82356d1a80aee467faf. It does not validate the later documentation commits and is not TEST acceptance. Re-run/verify CI for the latest head before claiming current-head validation.

**Next exact action:** verify live branch head and latest CI; then reconcile multi-recipient relationship cardinalities and transmittal recipient-set freeze/cancel/reissue transitions against canonical target schema, field dictionary and relationship register. Continue with controlled-reopen role/grant review and zero-cost external verification prerequisites. Keep all work documentation/design-only until separate implementation authorization; preserve Project → Module → Activity → Task → Sub-Task, zero additional cost, TEST-before-Production and explicit Production authorization.


## Post-decision offline CI evidence — 2026-12-17

GitHub Actions run 49969215072 tested commit f3d19bb54ab4bc110c73b1205790b2fc3297da00 and completed with conclusion SUCCESS. The “Complete Node.js offline regression” job completed successfully. This is offline repository regression only; it is not isolated TEST acceptance, migration validation or Production approval.


## CONTINUATION CHECKPOINT — live branch verification and restart-resume design guard — 2026-12-18

- Live authoritative branch HEAD verified: `154368a2ee173c05350a96da7b17bc4d29dd2ddd`; `main` remains `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`. The branch is present and the prior implementation commit `3e6f45a1a248731a57cf3af5b5f38c57a54358e2` remains in its history.
- Exact implementation commit CI run `50095738505` was independently re-read and is `completed / success`. It ran the 272-test offline Node suite. The prior continuation prompt had a mismatched Actions URL (run ID in text did not match the URL); the canonical run URL is https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50095738505.
- Re-read the required continuation prompt and all required tracking/control documents from the authoritative branch. No source/test changes were made in this verification-only tranche.
- Critical restart-resume design constraint discovered: `API_Request_Ledger` stores only the payload fingerprint, not the original request payload. Therefore process-restart context rehydration cannot recreate or trust the payload from the fingerprint. Any rehydration API must receive the caller's original payload and independently recompute the exact stored fingerprint, or fail closed. It must also reconstruct audit intents only from the exact original `REQUEST_RESERVED` event / REQUEST-owned `EVENT_DETAILS` evidence, verify the full request event chain, and independently revalidate the original actor/scope without replacing the original actor snapshot with the trusted Administrator.
- The current coordinator exposes only in-memory issued-context checks and does not expose a persisted-context rehydration API; the operation reconciler requires such an issued context. The current request finalizer has no `RECONCILIATION_RESUMED` transition. No safe request resume or new attempt issuance is therefore claimed yet.
- No physical headers/tables/columns, application endpoints, Apps Script/Sheets, TEST/DEVELOP/Production, live data, migration or deployment were changed. WP-03 remains AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; TST-AUD-001 NOT_STARTED.
- Next implementation action: define and test a restart-safe coordinator rehydration contract (original payload supplied and fingerprint-verified; exact REQUEST_RESERVED event/evidence reconstruction; current actor/scope authorization revalidation) before implementing request-level `RECONCILIATION_RESUMED`, deterministic event/projection/flush recovery, and attempt-aware operation context issuance. Preserve same Request_ID, original actor snapshot, Audit_ID/fingerprint, old attempt history, and increment Attempt_Number exactly once. Keep RPC/Sheets and TEST access gated.


## WP-01 INDUSTRY-STANDARDS / CONSUMER-MATRIX CHECKPOINT — 2026-12-19

**Active package:** WP-01 — Architecture and hierarchy. **Status:** AUDITING.

**Completed in this tranche (documentation/source review only):**
- Verified current authoritative branch and source files; branch HEAD at start of tranche was `2655d73a7771e966a75e13837f2e283fc60040de`. The repository branch list contains `modernization/control-baseline` and `main`; `audit/repository-review` is not present. `main` remains at `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`. No branch was merged or switched.
- Added [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md), establishing the design basis from ISO 21502:2020, ISO 21511:2018, PMI PMBOK Guide Eighth Edition (2025), PMI WBS Practice Standard Third Edition (2019), and GAO Schedule Assessment Guide GAO-16-89G.
- Added [WP01_HIERARCHY_CONSUMER_MATRIX.md](WP01_HIERARCHY_CONSUMER_MATRIX.md), mapping the canonical domain kernel, runtime writers/resolver, progress roll-up, schedule graph/CPM, Quality Acceptance, EVM, re-parent/archive/delete, UI, read and export consumers.
- Identified a standards-critical design issue: the scope/WBS hierarchy and schedule network are distinct concepts. Current Activity records carry both hierarchy and scheduling behavior; WP-01 must define whether/how the Activity entity serves both roles or whether existing scope/deliverable concepts need a separate explicit link. No new entity is approved.
- Identified a typed-identity mismatch: CoreExecutionDomain uses typed identity, but findExecutionScheduleNode_ searches unqualified IDs across Activity/Task/Sub-Task and rejects text collisions. Resolve the logical endpoint contract before WP-03 physical field decisions.
- Confirmed strict Sub-Task parent checks in save/progress coexist with a broader shared resolver and UI/CPM legacy inference paths. These must be separated into strict target write contracts and explicit legacy read/migration exceptions.

**Standards-derived design requirements:** total-scope/100% WBS coverage; deliverable-oriented decomposition; appropriate work-package/control-account level; schedule coverage and logical predecessor/successor graph; realistic durations/resources/calendars; valid critical path and float; baseline versus current forecast/actual separation; traceable progress basis; deliverable acceptance evidence; typed identities; lifecycle and reference integrity; horizontal/vertical traceability; no double counting.

**Still open:** formal glossary and meaning of each hierarchy level; Activity scope-versus-schedule decision; typed schedule endpoint model; WBS/work-package/control-account mapping; progress and EVM measurement/roll-up semantics; deliverable acceptance links; full consumer coverage and finding/test crosswalk.

**Next exact action:** complete the standards-based conceptual relationship model (scope/WBS ↔ schedule activities ↔ deliverables/acceptance ↔ progress/EVM) using existing source/domain entities first; then draft the canonical typed hierarchy/schedule endpoint contract and validate it against every matrix row. No source or test code until these logical semantics are reconciled.

**Controls:** WP-01 remains AUDITING. WP-01 findings remain OPEN; its 18 acceptance assignments remain NOT_STARTED; its 18 cross-WP dependencies remain OPEN. No physical schema, source code, tests, live data, TEST/Production, migration or deployment was changed. Zero-cost and DEC-028 sequencing remain binding.


## WP-01 WORKING SCOPE/SCHEDULE MODEL CHECKPOINT — 2026-12-19

- Added [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md) as a working recommendation: canonical five-level scope/execution hierarchy; separate typed schedule-dependency graph; work packages at the lowest practical accountable level; evidence-based deliverable acceptance; non-duplicated progress/EVM measurement.
- Inspected the full CPM core. Activity/Task/Sub-Task are independent CPM nodes; parent-child hierarchy does not generate schedule precedence. The core requires integer baseline durations and whole-day lag/lead and explicitly notes weekends, holidays and resource calendars are not applied.
- Confirmed the need to define schedule-eligible node types, summary versus work-package scheduling, typed endpoints, milestone links, calendar behavior and anti-double-counting before WP-01 freeze.
- No source or test code, physical schema, live data, TEST/Production, migration or deployment changed. No tests run. WP-01 remains AUDITING; associated findings OPEN, 18 acceptance assignments NOT_STARTED, 18 XWP records OPEN.

**Next exact action:** Reconcile the seven open conceptual decisions against the existing schedule, milestone, deliverable, progress, quality acceptance and EVM records. Produce a canonical typed relationship contract and a minimal source-to-target semantic mapping for WP-01 sign-off; defer physical field design to WP-03.


## WP-01 LEAF WORK-PACKAGE MODEL CHECKPOINT — 2026-12-19

Refined the working model: terminal Activity/Task/Sub-Task nodes are work-package/schedule-eligible units; parent Activity/Task nodes with children are summary scope elements with derived schedule/progress; Module is a scope grouping/summary container. Schedule dependencies are typed edges between eligible terminal work packages. This is a working recommendation, not a frozen decision. Existing parent-level schedule, dependency, progress and EVM records must be preserved and explicitly dispositioned; never silently move or delete them.

Next: validate this leaf-work-package model against the full current records and acceptance scenarios, identify exceptions and exact test cases, then freeze the logical contract before WP-03 physical mapping.


## WP-01 STANDARDS CURRENCY — 2026-12-19

Official-source currency check corrected the WP-01 references: ISO 21511:2026 replaces withdrawn ISO 21511:2018; ISO 21508:2026 is the current EVM standard; ISO 21512:2024/Amd 1:2026 is the current listed implementation-guidance amendment; ISO 21502:2020 remains the published guidance edition during revision; PMI PMBOK Guide Eighth Edition (November 2025) and GAO-16-89G remain references. See [WP01_INDUSTRY_PRACTICE_CONFORMANCE.md](WP01_INDUSTRY_PRACTICE_CONFORMANCE.md). Next technical task remains to validate the draft leaf-work-package/schedule model against actual existing parent-level schedule, progress, milestone and EVM records before freezing it. No code, tests, physical schema or live environment changed.


## WP-01 NEXT TECHNICAL CHECKPOINT — 2026-12-19

Read [WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md](WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md) before continuing. The source review confirms that progress roll-up is immediate-child-based, but the lower-node schedule resolver uses unqualified IDs, Activity and lower-node dependency writers are split, terminal-only eligibility is not enforced, and EVM references do not enforce terminal-only attribution. Continue WP-01 by inspecting the exact milestone and Project-calendar source contracts, then map all 18 WP-01 acceptance scenarios and shared dependencies to the proposed rules. Do not freeze the leaf-work-package model until those interfaces and historical exception boundaries are reconciled. Do not change source, physical schema, live data, TEST/Production, migration or deployment in this tranche.


## WP-01 NEXT CHECKPOINT — milestone/calendar contract and acceptance traceability — 2026-12-19

Milestone source review is partly complete: Milestones are separate cross-module control records, Module archive guards inspect `Main_WBS_ID`, and the Gantt/CPM payload does not currently include Milestone nodes. Project-calendar read/version/assignment APIs and immutable baseline calendar ID/version capture exist; the adapter conditionally maps CPM dates against the assigned calendar. Next inspect the underlying milestone field contract and calendar mapper implementation, then map all 18 WP-01 acceptance scenarios and 18 WP-01 XWP records to the architecture rules. Keep the leaf-work-package model as a recommendation until these interfaces and legacy exception boundaries are fully reconciled. No source, tests, physical schema or live environment changes in this documentation tranche.


## WP-01 NEXT CHECKPOINT — register crosswalk complete — 2026-12-19

Read [WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md](WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md). The complete crosswalk now maps 17 WP-01 audit assignments, 18 acceptance scenarios and 18 XWP dependencies to the canonical architecture questions and package boundaries. All findings remain OPEN, all scenarios NOT_STARTED and all XWP dependencies OPEN. Continue by inspecting the underlying milestone field contract and calendar mapper implementation, then reconcile the proposed terminal work-package/typed schedule model with the source and map any remaining design gaps. Do not change source, tests, physical schema or live environments until the logical design and bounded implementation plan are reviewed.


## WP-01 COMPONENT DEPENDENCY REGISTER REVIEW — 2026-12-19

[WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md](WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md) now includes the component Dependency Register items directly affecting WP-01, including hierarchy source census, typed schedule graph/node identity, progress/EVM, calendar history, baseline snapshots, milestone field contracts and schema/consumer parity. Preserve all original OPEN/AUDIT_REQUIRED statuses. Next inspect the exact milestone field contract and Project calendar mapper/version implementation, then finish the logical schedule/progress/EVM rules and crosswalk before any source implementation.


## LATEST WP-01 CHECKPOINT — branch-wide reuse audit — 2026-12-19

**Verified branch HEAD before this checkpoint:** `62e816c6a04df3ff0978a220c81fb639e5f8b150`; subsequent documentation commits record this review. The full recursive branch tree contained 143 entries and was not truncated. The branch compare against `main` reports a divergent history (3,321 ahead / 4 behind at the final verification HEAD); do not merge/rebase or change the authoritative branch without separate review/authorization. The modernization branch remains authoritative.

The review reused existing audits rather than repeating them: `PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md`, `SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md`, `SCHEDULE_DEPENDENCY_IDENTITY_FIELD_AUDIT.md`, `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`, `PROJECT_CONTROLS_AND_BASELINE_AUDIT.md`, `PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md`, `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`, `QUALITY_AND_EXECUTION_RELATIONSHIP_AUDIT.md`, `EVM_AND_PMO_REPORTING_AUDIT.md`, `USER_AND_CALENDAR_REFERENCE_AUDIT.md`, `WP01_WP02_TARGETED_IMPACT_REVIEW.md`, `TARGET_STATE_PRODUCT_BLUEPRINT.md` and `WHOLE_REPOSITORY_OFFLINE_REVIEW_BASELINE.md`. Integrated findings are in `WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md` §8.

Milestone source contract now verified: Project-owned, optional Module `Main_WBS_ID`, UI-required `Milestone_Name`, UI status choices Pending/In Progress/Completed/Delayed/Missed, optional Baseline_Date/Forecast_Date/Actual_Date. Shared backend writer does not enforce UI requiredness/status/date format. Milestones are not CPM nodes or direct typed dependency endpoints. Remaining WP-01 decision: is Module-level traceability sufficient, or is a direct terminal-work-package reference essential? Do not add a new CPM feature by default.

Project calendar mapper inspected: configured working weekdays, holidays and date exceptions are applied; date exceptions override weekday/holiday rules. CPM core still calculates working-day offsets and has no resource calendar/capacity model. Existing calendar audit already records historical assignment referential-integrity and global assignment-ID writer-check gaps.

The canonical typed schedule edge proposal and edge matrix already exist in `SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md`; reuse it. No duplicate source audit, new finding/dependency/test IDs, source code, tests, physical schema, live data or environment changes were made.

**Next WP-01 action:** integrate the existing source contracts into one concise logical architecture decision set: hierarchy/summary versus terminal work package; typed schedule identity and allowed edges; milestone scope; progress roll-up; quality acceptance; one-time EVM attribution; and preservation/exception rules. Prepare the final WP-01 design review and bounded implementation handoffs. Do not re-audit fields or create competing graph/calendar contracts. WP-01 remains AUDITING.


## FINAL BRANCH-WIDE VERIFICATION — 2026-12-19

Final verified authoritative HEAD: `06eef97c94cc4b18dd259cb27e7b52ef032b928e`. Comparing the branch-wide review start `62e816c6a04df3ff0978a220c81fb639e5f8b150` to this HEAD shows exactly seven commits, and all seven changed documentation files only: MASTER_CONTROL, NEXT_SESSION_CONTINUATION_PROMPT, SESSION_HANDOFF, WORK_PACKAGE_STATUS, WP01_BASELINE_ASSESSMENT, WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL and WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION. No application source, tests, schemas, registers or runtime files changed in this tranche. The final GitHub compare against `main` reports 3,321 commits ahead and 4 behind; the history is divergent and no merge/rebase was performed. No Actions run was returned for the documentation-only final HEAD. The prior offline regression result remains the earlier exact-commit evidence, not a test of this documentation-only HEAD.


## LATEST WP-01 NEXT ACTION — integrated contract consumer validation — 2026-12-19

Review section 8 of WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md as the integrated logical architecture proposal. Validate every rule against WP01_HIERARCHY_CONSUMER_MATRIX.md and the existing source audits; do not repeat field/source reviews. The proposal retains the five-level hierarchy, terminal work-package measurement, typed unified schedule graph using the existing edge proposal, assigned Project calendar mapping, Project/optional Module milestone control records (not CPM nodes by default), immediate-child progress roll-up, separate acceptance, one-time EVM attribution and explicit legacy exception preservation. WP-01 remains AUDITING; no finding/test/dependency is closed by this draft. Next: complete the consumer-by-consumer contract coverage check and bounded package handoffs. No application source, tests, physical schema or live environment changes without the appropriate package scope/gates.


## WP-01 CONSUMER COVERAGE CHECK COMPLETE — 2026-12-19

WP01_HIERARCHY_CONSUMER_MATRIX.md now contains a contract coverage crosswalk for every hierarchy, schedule, progress, quality, EVM, lifecycle, UI, export, milestone, calendar and baseline consumer. Each consumer is mapped to sections 8.1–8.6 of WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md and an implementation owner. Design coverage is complete; runtime conformance is not yet established. The remaining business-level design question is whether the existing Project/optional Module milestone link is sufficient. Next prepare the WP-01 decision review and bounded package handoffs; do not repeat source audits.


## LATEST WP-01 CHECKPOINT — integrated design and package handoffs — 2026-12-19

Read `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md` first for the consolidated architecture decision set and receiving-package boundaries. WP-01 status is DESIGN (proposed, not frozen). The working model retains Project → Module → Activity → Task → Sub-Task; applies the 100% scope rule; treats terminal Activity/Task/Sub-Task as candidate work packages; reuses the existing typed dependency graph; retains Project calendar version mapping; recommends current Project-owned/optional Module-scoped milestones without a new CPM link; derives parent progress from valid immediate-child bases; separates acceptance; prevents duplicate EVM; and preserves legacy exceptions. The quantity rule now explicitly prohibits summing unlike units. WP-01 exit no longer requires global closure of shared implementation findings or downstream tests: it requires an architecture disposition and owner/handoff for each relevant finding, test and XWP, while global register statuses remain unchanged until their owners provide evidence.

**Next exact action:** verify the 17 WP-01 finding dispositions, 18 acceptance assertions/test owners, 18 XWP counterpart handoffs and relevant component dependency list against the current registers; record the WP-01-owned disposition without changing global statuses. Then prepare the final design review. Do not start WP-02 until WP-01 design freeze/exit evidence is accepted. Keep WP-09 last and separately authorized.


## WP-01 NEXT ACTION — design disposition verification — 2026-12-19

The consolidated review and handoffs are in `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md`. The WP-01 acceptance/dependency crosswalk has now been checked against the live registers and expanded for additional component dependency source contracts. Global statuses are unchanged: 17 finding assignments OPEN; 18 acceptance assignments NOT_STARTED; 18 XWP records OPEN. Component Dependency Register has 128 rows and no WP assignment column; crosswalk entries identify topic relevance and package boundary only. Next verify the architecture disposition/owner for each of the 17 findings and all 18 XWPs; do not change global statuses. WP-01 remains DESIGN pending final design review/freeze.


## WP-01 CHECKPOINT OFFLINE REGRESSION — 2026-12-19

GitHub Actions run [50456070695](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50456070695) for exact commit `4abdbfc1891662c615bd9b5ba91345d2eab36071` completed SUCCESS. Its single job, `Complete Node.js offline regression`, completed successfully. This is repository-wide offline Node.js regression evidence for that exact commit; it does not establish Apps Script/Sheets live integration, WP-08 overall readiness, isolated TEST acceptance, migration validation or Production readiness. Subsequent commits in this tranche are documentation-only; no application source or tests changed after the tested commit. WP-01 remains DESIGN, proposed/not frozen; no finding, dependency, acceptance scenario or gate was closed/promoted by the CI result.


## WP-01 COMPONENT-DEPENDENCY HANDOFF REVIEW — 2026-12-19

Reverified live branch HEAD `443cfc35de4fbfdde884d45895388572586ca91c` before the documentation update; branch remains divergent from `main` (3,352 ahead / 4 behind), with no merge/rebase. Added explicit receiving-package handoffs for DEP-059 (calendar assignment history), DEP-066 (baseline snapshot completeness/Project/calendar parity), DEP-067 (Milestone/Deliverable/Permit reporting projection parity) and DEP-068 (server-side registry field validation) to `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md` §10. Their global statuses remain OPEN. Also confirmed DEP-072 malformed status/type fields and DEP-129 schema/consumer parity remain unresolved and unchanged; DEP-117/119/127 remain open quantity/progress/derived-write dependencies.

WP-01 remains DESIGN, proposed/not frozen. The new handoffs clarify WP-03/05/06/07/08 receiving boundaries; they do not transfer implementation to WP-01 or close global register rows. Next: finish the full exit-checklist review against all 13 proposed decisions, all 17 finding dispositions, 18 acceptance assertions, 18 XWP handoffs and the complete legacy exception boundary. Record final technical review and freeze evidence only if every criterion is satisfied. Do not start WP-02 before WP-01 exit. No source/test/schema/live data/TEST/Production/migration/deployment action occurred.

## WP-01 FINAL TRACEABILITY AND TECHNICAL REVIEW — 2026-12-19

Re-read the current authoritative registers and verified exact WP-01 identity coverage: 17/17 Master Audit findings, 18/18 Test and Acceptance scenarios and 18/18 Cross-Work-Package dependencies. The acceptance crosswalk now explicitly assigns WP-08 as offline execution owner for all 18 scenarios and WP-09 as live TEST execution/acceptance owner only where the registered evidence explicitly requires isolated TEST, and only after WP-01–WP-08 closure and separate authorization. The XWP crosswalk now preserves exact originating package values (including combined origins) and documents counterpart handoff/closure evidence conditions for all 18 records. No source register statuses, assignments, origin values or mappings changed.

The Activity scope-versus-schedule question is resolved at proposed logical design level: Activity is a WBS scope element; a terminal Activity can be a work package/CPM node; an Activity with Task children is summary-only and not independently CPM-eligible. Existing typed schedule edge families remain separate from hierarchy. Component Dependency Register remains 128 rows with no WP assignment field; no ownership is inferred.

Final technical review finds the 13 proposed architecture decisions coherent and the design ready for formal owner acceptance/freeze review. WP-01 remains DESIGN — NOT FROZEN until the integrated contract and A-08 Milestone boundary (Project-owned, optional same-Project Module scope; no direct work-package FK/CPM milestone feature in current scope) are accepted and tracking records reconciled. No source, tests, schema, live data, TEST/Production, migration or deployment changed. Next: complete owner acceptance/freeze review; if accepted, record WP-01 COMPLETE and only then activate WP-02. WP-09 remains last.

## WP-01 CLOSED — WP-02 NEXT — 2026-12-19

WP-01 is **COMPLETE — DESIGN CLOSED** under binding logical design decision DEC-029. Re-read DEC-029 and the adopted `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md` before any downstream work. The WP-01 logical contract is frozen; physical schema, implementation, migration, live TEST and Production remain unauthorized by DEC-029. Exact traceability: 17/17 finding IDs, 18/18 acceptance IDs and 18/18 XWP IDs match current registers; all global statuses remain unchanged. WP-08 owns offline test execution; WP-09 owns only expressly required live TEST portions after WP-01–WP-08 closure and separate authorization. Exact XWP originating package values, including combined origins, remain preserved.

**Next exact action:** start WP-02 — Security and permissions baseline review. Reuse existing security/permission audits and decisions; do not repeat source audits. Verify binding Project Assignment, grant, resource/action, Administrator, page View and derived-progress write policies against current source and package registers; map WP-02 finding/test/XWP assignments and downstream handoffs. Keep the product simple and zero-cost. Do not alter source/runtime/schema or live environments until WP-02 design/implementation scope and gates permit it. WP-09 remains last.

## WP-02 CURRENT BASELINE — 2026-12-19

WP-02 is active, status **AUDITING**. Read `WP02_BASELINE_ASSESSMENT.md` before continuing. Register baseline: 30 Master Audit assignments (25 OPEN, one DESIGN_REQUIRED, four blank/unresolved); 25 acceptance assignments (all NOT_STARTED); 23 XWP records (all OPEN). Preserve XWP-015 origin `UNRESOLVED` and combined origin values. Current source blobs for Security.gs/Code.gs/index.html differ from the historical security audit fingerprints; do not assume old findings are current. Revalidate every WP-02 finding against current source, reuse existing audit sections and record only current differences/unverified paths. Current bounded checks confirm role-based ceilings, 27 resource/seven action source registry, role-derived page access and legacy Procurement/Financial alias translation remain; common request-schema validation exists across direct wrappers and both dispatchers; archive flags are typed Boolean in current request schemas; completed replay uses endpoint-specific current reauthorization and fails closed without an approved policy. Project Assignment helper behavior has tightened and must be checked across all consumers/tests. No source, runtime, schema, grant, live data, TEST, migration or Production changes are authorized by this baseline. Next: finish finding-by-finding current-source revalidation and package handoffs.

## WP-02 CURRENT-SOURCE REVALIDATION CHECKPOINT — 2026-12-19

Read `WP02_BASELINE_ASSESSMENT.md` §10. Current-source deltas verified: Project Assignment helper strictness; API request validation across direct wrappers and both dispatchers; Boolean archive argument schemas; apiArchiveExecutionRecord Project scope index 2; 29 approved endpoint-specific completed-replay policies with fail-closed remainder; DEC-019 blocks PMO snapshot and manual digest dispatch; Client Presentation generation blocked and scope options omit token fields. These are not finding closures without regression/consumer evidence.

Still open in current source: role-based permission ceilings and role-derived page visibility; 27-resource/seven-action runtime versus binding 28×9 target; legacy Procurement/Financial aliases; cross-resource metadata and composite export authorization; non-Team-Member Progress Log submitter spoofing; generic registry Approve bypass; Progress→Activity action mismatch; WBS lifecycle using Edit; Change Approval Pending stage Create/Edit separation; archive reason not persisted in audit; duplicate first-Administrator bootstrap names. Continue the remaining finding-by-finding source review, keeping all global statuses unchanged.

## WP-02 ADDITIONAL SOURCE FINDINGS — 2026-12-19

Read `WP02_BASELINE_ASSESSMENT.md` §11. Confirmed current gaps: read-only Admin role matrix, fixed PMO role guard, public Apps Script migration wrapper without enforced environment guard, duplicate initializeFirstAdministrator declarations, Client Presentation bearer endpoint without observed expiry/revocation, generic Project Controls Create/Edit bypassing Approve, Progress→Activity missing explicit Activities.edit, WBS lifecycle using WBS_Structure.edit, Change Approval Pending stage using Approvals.edit rather than Create, and archive reason not passed to audit. Archived Project ordinary updates are now explicitly rejected, but archive/restore uses Projects.edit. Keep all global statuses unchanged until evidence-backed test/owner closure.

## LATEST CONTINUATION — WP-02 current-source revalidation — 2026-12-19

Authoritative branch remains `modernization/control-baseline`. WP-01 is COMPLETE — DESIGN CLOSED under DEC-029; WP-02 is active / AUDITING. Read `WP02_BASELINE_ASSESSMENT.md` §§1–12 before proceeding. Section 12 records current source blob fingerprints, strict Project Assignment helper findings, confirmed authorization gaps, existing offline test coverage and exact-commit CI applicability.

Latest offline CI run 50456070695 succeeded on source/test commit `4abdbfc1891662c615bd9b5ba91345d2eab36071`. The 41 commits to `7f20a6ebb73e264b618e5561429642f2a7035f9c` and subsequent `de82e1a0df505d6a0373b60943ea967da30d60c6` changed documentation only. No fresh suite run on the documentation HEAD is claimed.

**Next exact action:** complete remaining WP-02 current-source consumer review, then prepare the exact 30-finding, 25-acceptance and 23-XWP disposition/test-owner/counterpart handoff crosswalk. Preserve every original ID, blank status, unresolved/combined XWP origin and global register status. Reuse existing security audits and test suites; do not duplicate source inventories. Do not change source/runtime/permission rows/physical schema or access live TEST/Production. WP-09 remains last and separately authorized.

## LATEST CONTINUATION — WP-02 branch-wide reuse and traceability — 2026-12-19

Authoritative branch remains `modernization/control-baseline`. WP-01 is COMPLETE — DESIGN CLOSED under DEC-029; WP-02 remains AUDITING.

Read `WP02_BASELINE_ASSESSMENT.md` §§1–13 and `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md` before continuing. A full recursive branch inventory has confirmed substantial existing work across permission contracts, resource/action coverage, identity/assignment, PMO disposition, migration preflight, RPC ingress/replay and focused offline regression suites. Reuse it; do not repeat the audits or rebuild existing matrices.

The crosswalk records all 30 WP-02 finding assignments, 25 acceptance assignments and 23 XWP records. Preserve exact statuses and origins, including four blank findings, one DESIGN_REQUIRED finding, XWP-015 UNRESOLVED and XWP-007 WP-01|WP-03. The PMS-SEC-023 Severity cell is an unresolved register-integrity exception; do not repair by guessing.

Current source exact counts: 108 private allowlist endpoints; 110 request-schema entries; 100 response-schema entries including the public deck endpoint; nine private allowlisted endpoints missing response schemas; 60 idempotent endpoints; 29 explicit replay policies; 31 endpoints fail closed. TST-API-001's eight-missing count is stale. Reconcile before acceptance.

Before implementation, align TST-API-003/XWP-038 (email dispatch), TST-SEC-005/XWP-025 (snapshots) and TST-SEC-003/XWP-023 (bearer-token lifecycle) with DEC-019's blocked/deferred boundaries. Do not enable these capabilities without a separate decision.

The successful offline Actions run 50456070695 is on source/test commit `4abdbfc1891662c615bd9b5ba91345d2eab36071`; the 46 intervening commits to the reviewed HEAD are documentation-only. Do not claim a fresh test run on the documentation HEAD or live TEST acceptance.

Next exact action: reconcile the response-schema coverage/test acceptance, complete exact finding-to-test assertion mapping and 23 XWP counterpart handoffs, then complete WP-02 design closure evidence. Preserve all register statuses and origins. No live TEST or Production access, migration, source/runtime/schema/permission change or deployment. WP-09 remains last.

## WP-02 DEC-019 ACCEPTANCE ALIGNMENT — 2026-12-19

Latest scope corrections are recorded in WP02_BASELINE_ASSESSMENT.md §14 and WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md: TST-API-001 now names nine response-schema omissions; TST-API-003/XWP-038 and TST-SEC-005/XWP-025 test blocked/no-side-effect behavior under DEC-019; TST-SEC-003/XWP-023 remain deferred pending separate token-lifecycle approval. All statuses/IDs/origins remain unchanged. No code was changed.

## WP-02 RPC RESPONSE-SCHEMA IMPLEMENTATION — 2026-12-19

The nine previously missing private response schemas have been implemented in Security.gs. Current count: 108 private allowlist endpoints, 110 request schemas and 109 response schemas (108 private plus one public deck reader); zero private response-schema omissions. Seven new tests in tests/security_rpc_response_contract.test.js passed as part of full repository offline Actions run 50467099178 on exact source/test HEAD cc07479de4c095a65258929550f4408efb9754e4.

PMS-API-002 remains OPEN and TST-API-001 remains NOT_STARTED pending formal acceptance review. Nested request semantic validation and 31 fail-closed idempotent endpoints remain open. No live TEST or Production acceptance is claimed.

## WP-02 ENDPOINT CROSSWALK PARITY — 2026-12-19

The RPC endpoint authorization draft now contains 108 unique endpoint rows matching the 108-name private API allowlist. The previously omitted apiExportUnifiedPmoDigest row was added with exact nine-source Export checks and DEC-019 no-dispatch boundary; the draft remains DRAFT_NOT_APPROVED. All 108 private endpoints now have response schemas (109 total including one public deck reader). Seven new response-contract tests passed in full offline Actions run 50467099178 on exact source/test HEAD cc07479de4c095a65258929550f4408efb9754e4. PMS-API-002 remains OPEN and TST-API-001 remains NOT_STARTED pending formal acceptance review.

## WP-02 BEARER-TOKEN REVIEW — 2026-12-19

Current Client Presentation source review is recorded in CLIENT_PRESENTATION_AUDIT.md §7 and WP02_BASELINE_ASSESSMENT.md §17. Generation remains blocked under DEC-019; the public reader uses exact-one-token/PUBLISHED gating and sanitized output, but plaintext Share_Token storage, no expiry/revocation writer, no archived-Project check and the active-spreadsheet read mismatch remain. Do not add token lifecycle endpoints/schema or enable publication. Carry the database binding mismatch (PMS-SCH-031 / DEP-071) to the database/schema work package. TST-SEC-003 remains NOT_STARTED, XWP-023 OPEN, PMS-SEC-008 BLANK.

## WP-02 TRACEABILITY AND HANDOFF UPDATE — 2026-12-19

Exact finding-to-test mapping audit is recorded in WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md §10: 11/30 finding rows explicitly name registered acceptance scenarios; 19/30 are unmapped at finding-row level; eight distinct scenario IDs are explicitly named. All 25 WP-02 acceptance scenarios remain NOT_STARTED. Section 11 decomposes all 23 XWP receiving-package handoffs into package-level deliverables, preserving exact origin/affected values; all 23 remain OPEN pending receiver evidence.

Next exact action: inspect the 19 unmapped findings against the existing scenario expected-result/evidence fields and current source tests; propose no inferred mapping. In parallel, verify receiving-package artifacts/interfaces against the §11 deliverable checklist and record missing evidence. Do not promote statuses, gates or package completion.

## WP-02 SCENARIO TRACEABILITY REFINEMENT — 2026-12-19

Crosswalk §§10.4–10.5 records nine additional scenario-level links supported by exact acceptance wording or explicit XWP semantic mapping. Supported crosswalk mapping now covers 20/30 findings; ten remain unmapped/conflicting: PMS-SEC-005, 007, 008, 015, 016, 017, 018, 019, 020 and 021. Only 11 Master Audit rows explicitly name test IDs. All 25 registered WP-02 scenarios remain NOT_STARTED; no test IDs/statuses were changed. Preserve the TST-REF-011/PMS-SEC-007 delegation conflict, DEC-019 bearer lifecycle deferral, and the need for separate coverage for composite export, bootstrap, Deliverables/Approvals decisions and Progress approval schedule sync.

## WP-02 ACCEPTANCE SCENARIO UPDATE — 2026-12-19

Eight controlled acceptance scenarios TST-SEC-017–TST-SEC-024 were added. WP-02 acceptance assignments now total 33, all NOT_STARTED. They cover WBS reference visibility, atomic composite schedule Export, Project-name disclosure, permission bootstrap protection, first-Administrator bootstrap uniqueness, Deliverables/Approvals Approve authorization, Progress schedule-sync dual grants, and assignment/Sub-Task assignee identity lifecycle. TST-SEC-024 is linked to XWP-004. All 23 XWPs remain OPEN. Only PMS-SEC-007 (delegation policy conflict with TST-REF-011) and PMS-SEC-008 (bearer-token lifecycle deferred under DEC-019) remain without a complete non-conflicting scenario mapping. No implementation or acceptance pass is claimed. Continue by verifying receiver artifacts against the handoff matrix and then close remaining WP-02 evidence gaps without promoting statuses.


## WP-02 RECEIVER ARTIFACT REVIEW — 2026-12-19

Crosswalk §11.4 verifies existing WP-01–WP-08 receiving artifacts and their evidence limits. WP-01 design interface is available; WP-03/04/06/08 artifacts are partial; WP-05 retains open security/workflow defects; WP-07 UI action parity is not accepted. No receiver has formally accepted all relevant XWPs. All 23 XWPs remain OPEN and all 33 WP-02 acceptance scenarios remain NOT_STARTED. Next: continue current-source finding review and resolve the two policy gaps only through binding decisions; prepare concrete offline assertions for TST-SEC-017–024 without claiming acceptance.

## WP-02 CANONICAL RECEIVING INTERFACE CONTRACT — 2026-12-19

Added `WP02_CANONICAL_EXPORT_APPROVAL_AND_BOOTSTRAP_AUTHORIZATION_CONTRACT.md` after rechecking current source and existing branch artifacts. It defines: (1) the nine schedule export source groups mapped to eight canonical Export resources, with complete preflight before any source read and atomic denial; (2) separation of Deliverables/Approvals decision transitions from generic Create/Edit, requiring the exact resource Approve grant and server-derived decision identity; and (3) distinct trusted-owner bootstrap entry points, no RPC/UI exposure, no automatic blank-flag seeding, and fail-closed first-Administrator uniqueness. It records WP-03/WP-05/WP-06/WP-07/WP-08 receiving responsibilities and reuses TST-SEC-018, TST-SEC-020–024 without changing IDs or statuses.

This is a design/receiving-interface artifact only. WP-02 remains AUDITING; PMS-SEC-016/018/019/020 remain OPEN; TST-SEC-017–024 remain NOT_STARTED; all 23 WP-02 XWPs remain OPEN. No runtime source, tests, permission rows, physical schema, live environment, migration or deployment was changed. Next: reconcile this contract against the canonical resource/data dictionary and receiving-package artifacts, then implement the WP-02-owned source corrections only where the current schema and identity contracts are already binding; add offline assertion coverage without claiming acceptance.


## WP-02 CANONICAL RESOURCE AND BOOTSTRAP BOUNDARY RECONCILIATION — 2026-12-19

The new export/approval/bootstrap contract was checked against `CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md`, `ROLE_PERMISSION_CONTRACT_AUDIT.md`, the canonical field dictionary and current Security.gs/Code.gs/Governance.gs. Its eight export resources are all members of the binding DEC-014 28-resource namespace: Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables. The nine physical source groups map to those eight resources without creating a new grant or preserving a source-era alias. Current runtime still registers legacy WBS_Schedule/WBS_Structure/Schedule_Activities/Dependencies and lacks the canonical hierarchy/schedule grant identities, so the composite preflight cannot safely be wired into current runtime until WP-03/WP-05 establish the approved grant store and resource resolver.

Approval review confirms Approvals and Deliverables are canonical resource keys with the existing approve action; the generic registry writer is not a valid decision transition boundary. The contract now explicitly records the Apps Script owner limitation: runtime active/effective-user email comparison alone cannot prove project ownership; bootstrap requires an independently verified owner/editor access-control roster and is blocked if that cannot be established. No source/test code or permission rows were changed. WP-02 remains AUDITING; findings OPEN, TST-SEC-017–024 NOT_STARTED, XWPs OPEN.


## WP-02 FIRST-ADMINISTRATOR BOOTSTRAP COLLISION CORRECTION — 2026-12-19

A branch-wide Apps Script global-function review confirmed duplicate declarations of \`initializeFirstAdministrator()\` in \`FreshDatabaseAdminBootstrap.gs\` and \`InitialSetup.gs\`. The legacy \`InitialSetup.gs\` allowlist writer has been retired (file retained as a non-executable deprecation notice); the guarded fresh-database bootstrap remains the sole declared \`initializeFirstAdministrator(databaseSpreadsheetId)\` entry point. Added a source-contract regression assertion in \`tests/security_rpc_target_controls.test.js\` to enforce exactly one declaration, ensure the legacy writer does not call \`setPMSuperAdminEmails_()\`, and ensure the bootstrap is not in the private RPC allowlist.

GitHub Actions run 50469793652 passed the complete repository offline Node.js regression suite on exact commit \`a51dc694e6bcca6d1372b9af51148c2642020e03\`. This proves the offline regression suite passes at that exact commit; it is not live Apps Script/Sheets behavior, trusted-owner roster verification, first-Administrator bootstrap execution, or acceptance evidence. The separate permission-matrix initializer and blank-flag seeding behavior remain unresolved because the runtime's current permission schema/resource namespace is not yet aligned with DEC-014. Do not invoke or modify live permission data.

PMS-SEC-019 remains OPEN; PMS-SEC-018 remains OPEN; TST-SEC-020 and TST-SEC-021 remain NOT_STARTED; all 23 XWPs remain OPEN. WP-02 remains AUDITING. No finding, test, dependency, package or gate status is promoted. No live environment, spreadsheet, permission row, deployment, trigger, credential or token was accessed or changed.


## WP-02 DELIVERABLES / APPROVALS GENERIC-WRITER SOURCE RECHECK — 2026-12-19

Current source and UI were rechecked after the bootstrap correction. Both Deliverables and Approvals are registered in \`CONTROLS_REGISTRY_CONFIG\` and are saved through the same \`apiSaveProjectControlRecord\` endpoint. That endpoint authorizes only \`create\` or \`edit\` via \`assertPermission_\`, then copies the full client payload into the record and calls \`saveRecordAndAuditUnderLock_\`; it has no dedicated decision-command branch or Approve-grant check. The UI schemas expose \`Approval_Status\` as an editable select for both resources and \`submitControlsRegistryForm\` includes every configured field in the generic payload. The status vocabularies differ: Deliverables offers Not Submitted / Under Internal Review / Submitted to Client / Approved / Approved with Comments / Rejected; Approvals offers Pending Submission / Submitted / Under Review / Approved / Approved with Conditions / Rejected. \`Approving_Person_Or_Authority\` is a free-text field and is not authenticated actor identity.

This confirms PMS-SEC-020 remains a current source defect. No patch was applied because a safe correction requires an approved entity-specific transition map, initial-state rules, required evidence/reason rules and decision actor/time fields, plus the receiving WP-05 server command and WP-07 UI separation. Guessing or collapsing the two status vocabularies would silently change workflow semantics. The existing canonical contract in \`WP02_CANONICAL_EXPORT_APPROVAL_AND_BOOTSTRAP_AUTHORIZATION_CONTRACT.md\` remains the receiving interface; do not add a parallel endpoint or status normalization in WP-02.

PMS-SEC-020 remains OPEN and TST-SEC-022 remains NOT_STARTED. All 23 XWPs remain OPEN; WP-02 remains AUDITING. No register status, package gate or acceptance result is promoted.


## CURRENT SESSION CHECKPOINT — second public bootstrap wrapper identified — 2026-12-19

**Branch:** `modernization/control-baseline`. This is a documentation-only evidence correction; the current branch HEAD must be re-verified at the next session.

- Re-read `FreshDatabaseAdminBootstrap.gs`, `InitialSetup.gs` and `tests/security_rpc_target_controls.test.js`.
- Confirmed two public top-level bootstrap wrappers: `initializeFirstAdministrator(databaseSpreadsheetId)` and `initializeConfiguredTestAdministrator()`. The TEST convenience wrapper reads `PM_TEST_DATABASE_SPREADSHEET_ID` and calls the same internal bootstrap implementation.
- Both wrappers reach `initializeFirstAdministratorForSpreadsheet_`, whose shared pre-lock and post-lock checks require nonblank active and effective user identities to equal `PM_DATABASE_BINDING_OWNER_EMAIL`. The internal implementation is underscore-suffixed; both wrappers are public globals and may be callable through `google.script.run` unless the actual deployment/context and invocation controls deny them.
- Existing source-contract test counts only `initializeFirstAdministrator` declarations and does not enumerate every public bootstrap wrapper or establish browser-call denial. Correct the overbroad interpretation of “one public bootstrap entry point”: one named first-Administrator declaration remains, but a second public TEST convenience wrapper exists.
- Updated PMS-SEC-019 and TST-SEC-021 evidence/acceptance wording to name both wrappers. Statuses remain PMS-SEC-019 OPEN and TST-SEC-021 NOT_STARTED; no finding, test, XWP, dependency, package or gate was promoted.
- No source/test code, Script Properties, spreadsheet, permission row, deployment, migration, TEST/DEVELOP/Production or credential was accessed or changed. No bootstrap function was invoked. No tests were run; the prior 282/282 offline CI evidence remains tied to source/test commit `6df9acb07f2f0bc9e299fee6ff342d139b578ac3`, not these documentation edits.

**Next action:** continue WP-02 evidence reconciliation. Treat both public wrappers as one shared bootstrap security boundary; do not claim direct browser-call denial from source identity checks. Preserve the requirement to verify actual owner/editor roster, deployment execution mode and both wrapper invocation paths in separately authorized isolated TEST. Do not invoke bootstrap or change the guard to work around missing active identity.


## CURRENT SESSION CHECKPOINT — TEST bootstrap wrapper pre-guard Script Properties read — 2026-12-19

- Further inspected `initializeConfiguredTestAdministrator()` line order. It reads `PM_TEST_DATABASE_SPREADSHEET_ID` from `PropertiesService.getScriptProperties()` before calling the shared internal bootstrap, where active/effective owner identity is first checked. Thus the TEST wrapper currently fails the required deny-before-Script-Properties boundary even though the shared implementation later rejects an unauthorized identity before opening the spreadsheet.
- Treat this as a confirmed current-source defect under PMS-SEC-019 / TST-SEC-021, not merely an unknown live behavior. Both public wrappers need an approved invocation boundary and owner identity validation before any protected Script Properties or spreadsheet access.
- Do not invoke either wrapper. Do not claim browser-call denial or editor-only security. No source/test code was changed; finding/test statuses remain OPEN / NOT_STARTED respectively; WP-02 remains AUDITING.
- Next: determine a supportable editor-only invocation design that can protect both paths before configuration reads, then add offline source-order assertions for every public wrapper. Preserve the existing fail-closed shared guard; do not weaken it or infer the actual Apps Script owner/editor roster/deployment mode.

## CURRENT CONTINUATION CHECKPOINT — WP-02 security/action reconciliation — 2026-12-20

Continue the PMS-VRY Comprehensive Modernization Programme from the live authoritative branch `modernization/control-baseline`. **Branch:** `modernization/control-baseline`; live branch HEAD verified at the start of this tracking refresh: `c90cc451aeb1a392f54bc8a7e3797f56c6928a4d`. Exact-HEAD GitHub Actions run [50581620311](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50581620311) completed SUCCESS with **340 passed / 0 failed / 0 skipped**. The last source/test change is `afa79906e183f01bd3cbc8176b5a852032262982`; changes after it are documentation/tracking only. Re-verify the live branch head before the next work session.

Offline tests are not live Apps Script/Sheets TEST acceptance.

WP-01 remains COMPLETE — DESIGN CLOSED under DEC-029. WP-02 is the active package and remains AUDITING. WP-03 through WP-08 follow in order; WP-09 remains the final separately authorized live TEST verification and acceptance package. Do not jump to WP-03.

### Current WP-02 source corrections
- Progress/Weekly CSV and Print/Save PDF use `apiGetProgressAndWeeklyReportExportData()` with exact `Progress.export` / `Weekly_Reports.export` authorization before source reads, selected-Project filtering, exact Team Member `Submitted_By_Email` ownership, no legacy display-name fallback, and `EXPORT_REPORT` audit.
- Database Import/Export UI is shown only for trusted identity-derived Administrator context; the modal handler denies before DOM access. All four server transfer endpoints require trusted Administrator identity before Drive/Spreadsheet/master-database access; VM tests prove role-label-only Administrator denial with zero external access.
- Project Register Create/Edit controls and form visibility follow `Projects.create` / `Projects.edit`. Project Register navigation, `switchView` and data API follow `Projects.view`; backend denies before Project-row reads and retains assigned-Project filtering.
- Manual PMO digest dispatch is blocked under DEC-019 before permission, mail service, lock, Script Properties, source reads or audit until a binding dispatch/source-export contract is approved.
- Client Presentation generation/publication is deferred under DEC-019 before permission/source/AI/Drive/Spreadsheet/audit. Scope metadata omits bearer values. Public token reads require one unique PUBLISHED token and exactly one non-archived owning Project; missing, duplicate or archived Project identities deny. Existing published token revoke/rotate/expiry lifecycle remains unimplemented.

### Remaining WP-02 state and blockers
- Crosswalk: 28/30 findings have explicit acceptance mappings; PMS-SEC-007 (delegated Progress Log authoring policy conflict) and PMS-SEC-008 (DEC-019-deferred bearer-token lifecycle) intentionally remain unmapped. Do not invent a mapping or infer policy approval.
- All 33 WP-02 acceptance scenarios remain NOT_STARTED. All 23 XWPs remain OPEN. No finding, dependency, test, package gate or acceptance status was promoted.
- PMS-SEC-003 / DEP-100 / XWP-051 remain OPEN for remaining Project Overview, WBS/Gantt, other report/clipboard exports, PMO resource/action mapping, privileged-role gates and page/action parity. PMS-SEC-004 / DEP-009 remain OPEN for other role-derived page mappings; only Project Register is now aligned to `Projects.view`.
- PMS-SEC-016 requires canonical grant resolver and source manifest for eight-resource schedule Export preflight. PMS-SEC-018/019 retain bootstrap/owner/editor identity blockers. For PMS-SEC-019, both public wrappers are fail-closed; private underscore helpers are not directly editor-selectable and no approved editor-only invocation path exists. WP-05 must define a supported editor-only path before any bootstrap; do not call the helpers or add a public pass-through. PMS-SEC-020 requires entity-specific Deliverables/Approvals transition contracts. Preserve WP-03/WP-05/WP-06/WP-07 receiving dependencies.
- PMS-SEC-008 / DEP-072 / XWP-023 remain OPEN/DEFERRED: current public-reader Project check is only an interim safeguard; do not implement token lifecycle or re-enable generation without a separate binding decision. Existing active-spreadsheet/configured-master mismatch remains separately tracked.

### Mandatory Work Package Exit Audit practice
Before advancing from any Work Package to the next, create and complete a dedicated `WPxx_EXIT_AUDIT.md` (e.g. `WP02_EXIT_AUDIT.md`). Assess every exit criterion against design/source, tests, dependencies, cross-package handoffs, open exceptions, approvals and residual risk; record a formal PASS/FAIL/CONDITIONAL decision; reconcile all tracking registers. Do not move to the next WP on a progress summary alone. WP-02 has not exited and no exit audit is claimed.

### Next exact action
Re-verify the live branch head, then continue WP-02 branch-wide current-source/finding/test/dependency reconciliation. Search the branch before editing to avoid duplicate work. Implement only corrections supported by already-binding canonical contracts; otherwise record precise receiving dependencies or ask for the one binding policy decision needed. Run the complete free offline Node.js suite after every source/test change and record exact commit/run. No live Apps Script/Sheets, TEST/DEVELOP/Production, permission row, migration, deployment, credential, token operation, trigger, email or paid action is authorized. Preserve zero additional operating cost, historical data/IDs, five-level hierarchy, no guessed mappings and TEST-before-Production.

## CURRENT SESSION CHECKPOINT — duplicate accepted-quantity identity rejection — 2026-12-20

**Verified branch HEAD before test commit:** `c68454bb7793bb6e01c0eea7cf9b82bedb1960af`  
**Test commit / current verified branch HEAD:** `d00e246913d2b53b8c8f36bcd7df7c5024c0cec1`  
**Exact-commit offline CI:** [GitHub Actions run 50631451424](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50631451424) — SUCCESS.

### Work implemented
- Added an actual-engine negative fixture to `tests/progress_engine_write_allowlist.test.js` with two Accepted quality records sharing the same `Acceptance_ID`.
- Verified the engine rejects duplicate accepted identity before any progress write and leaves both source acceptance rows unchanged.
- This exercises the existing source guard at `Database.gs` accepted-quantity validation; no application source behavior was changed.

### Evidence limits / controls
- This is deterministic offline evidence for duplicate accepted IDs only. It does not close the malformed-row, ancestry, leaf-only, all-caller authorization, partial-write/read-back/rollback, or live Apps Script/Sheets evidence gaps.
- WP-02 remains ACTIVE — AUDITING. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. No Work Package, finding, dependency, acceptance scenario, or gate was closed/promoted.
- WP-01 remains design-closed only with implementation/acceptance outstanding. WP-09 remains reserved for separately authorized live TEST verification and acceptance.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration, or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** continue source-backed negative tests for accepted-quantity ancestry and malformed/incomplete input, then test caller-specific authorization only where the canonical contract is explicit. Keep WP-02 open and do not issue its Exit Audit until all exit evidence is met.

## CURRENT SESSION CHECKPOINT — accepted-quantity ancestry and leaf-only negative fixtures — 2026-12-20

**Verified branch HEAD before test commit:** `2697e5dbdc0746e2049478dcf76bfd9acc6960d3`  
**Test commit / exact tested HEAD:** `d0437e7e3c6a1b771bfa65c495a46668f8d3ee20`  
**Exact-commit offline CI:** [GitHub Actions run 50635781125](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50635781125) — SUCCESS; **354 passed / 0 failed / 0 skipped**.

### Work implemented
- Added an actual-engine negative fixture proving an Accepted quality record with inconsistent Activity ancestry is rejected before any progress write.
- Added an actual-engine negative fixture proving Accepted quality quantity cannot target a Task with active Sub-Tasks (non-leaf target); rejection occurs before any progress write.
- Both fixtures assert source acceptance rows remain unchanged. Validation behavior is already implemented in `Database.gs`; this tranche adds deterministic offline evidence and does not change application source.

### Evidence limits / controls
- Together with the prior duplicate-ID and non-positive-quantity fixtures, the accepted-quantity suite now covers those four specific failure cases. It does not establish full malformed-row validation, cross-project foreign acceptance detection, all non-leaf variants, every caller's authorization, read-back/rollback safety, or live Apps Script/Sheets behavior.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- WP-01 remains design-closed only with implementation/acceptance outstanding. WP-09 remains reserved for separately authorized live TEST verification and acceptance.
- No live endpoint, spreadsheet, permission row, TEST/DEVELOP/Production environment, migration, deployment or historical data was accessed/changed. No paid service was used.

**Next exact action:** inspect the accepted-quantity validation for remaining schema/ownership gaps (especially missing IDs and foreign-project acceptance rows) and continue caller-specific authorization tests only where canonical permission contracts are explicit. Do not infer behavior where the current contract is silent; keep WP-02 open and do not issue its Exit Audit until all exit evidence is met.

## CURRENT SESSION CHECKPOINT — missing accepted-quantity identity rejection — 2026-12-20

**Starting branch HEAD:** `da50fa132c73e49b2a98673fde224da8b5ce6d06`
**Test commit:** `b0f498262f38e420fe6a16973f012d538e43702c`
**Exact-commit offline CI:** [run 50638528297](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50638528297) — queued at checkpoint creation; recheck before reporting final status.

### Work implemented
- Added an actual-engine negative fixture for an Accepted quality record with a blank `Acceptance_ID`.
- Verified missing identity is rejected before any progress write and the source acceptance row remains unchanged.
- This exercises the existing `Database.gs` guard; no application source behavior changed.

### Evidence limits / controls
- Accepted-quantity offline negative coverage now includes non-positive quantity, duplicate identity, missing identity, inconsistent Activity ancestry and non-leaf Task targeting.
- Foreign-project Accepted rows remain a contract question: current source filters by `Project_ID` before validating. Do not silently change this behavior or treat exclusion as a proven rejection until the Quality Acceptance ownership/write contract is reconciled.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, acceptance scenario or Work Package was closed/promoted.
- No live Apps Script/Sheets, TEST/DEVELOP/Production, migration or deployment was accessed or changed. No paid service was used.

**Next exact action:** reconcile Quality_Acceptance creation/update ownership and project-scope contract, then decide whether foreign-project Accepted rows must be rejected or remain outside the selected Project calculation. Continue source-backed node-type/ID mismatch and non-leaf Activity fixtures; do not invent policy or advance WP-02 without full exit evidence.

---

## CURRENT SESSION CHECKPOINT — accepted quantity node identity / non-leaf Activity fixtures — 2026-12-20

**Test commit:** `c773b82d55ad41fdc42d1c134b8fe06a2d9b6c4d`
**Exact-commit offline CI:** [run 50639635842](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50639635842) — queued at checkpoint creation; recheck before reporting final status.

### Work implemented
- Added actual-engine negative fixtures for inconsistent `Execution_Node_Type`, inconsistent `Execution_Node_ID`, and Accepted quantity targeting a non-leaf Activity.
- Each fixture asserts rejection before any progress write and preservation of the source Quality Acceptance row.
- These tests exercise existing guards in `Database.gs`; no application source behavior changed.

### Evidence limits / controls
- Accepted-quantity offline negative coverage now includes missing/duplicate identity, non-positive quantity, inconsistent Activity ancestry, non-leaf Task and Activity targets, and node type/ID mismatches.
- Foreign-project Accepted rows remain a contract question because the engine filters by Project_ID before validation. Reconcile the Quality Acceptance writer/ownership contract before changing or declaring this behavior defective.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, scenario or Work Package was closed/promoted.
- No live endpoint, spreadsheet, TEST/DEVELOP/Production, migration or deployment was accessed or changed. No paid service was used.

**Next exact action:** reconcile project-scope ownership for Quality Acceptance; then continue only remaining source-backed acceptance quantity and caller/write-set gaps. Do not create WP-02 Exit Audit until every exit criterion is evidenced.

---



## CURRENT SESSION CHECKPOINT — weighted progress endpoint authorization and outer rollback boundary — 2026-12-20

**Source commit:** `edb3d97b7242c21e6bd0dd9cd1d53513c1dd360d` (initial endpoint rollback refactor); final source/test commit: `1582b622e332314e49041fa9277767cb71ff9e3c`.
**Exact-commit offline CI:** [GitHub Actions run 50648812339](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50648812339) — SUCCESS; **364 passed / 0 failed / 0 skipped**.

### Work implemented
- Inspected the public UI call site and `Code.gs apiRecalculateWeightedProgress()`. The endpoint requires `Project_Schedule.edit`; changing `Progress_Method` additionally requires `Projects.edit`; the Accepted Quantity-Based Accomplishment method additionally requires `Quality_Management.view`. Existing source-level regression coverage now asserts these permission gates precede the first Project write.
- Identified that the previous endpoint catch block restored full Activity/Sub-Activity/Task records unconditionally. A fresh after-image captured after the engine returned would not solve this safely: an intervening manual Sheet edit could be mistaken for an engine-produced value.
- Removed the unsafe outer full-record rollback. The progress engine remains responsible for its own conditional compensation when its writes fail. If the engine completes but the subsequent audit write fails, the endpoint now refuses an unsafe post-rollup rollback and returns an explicit audit-transaction failure/recovery note. If the engine fails after a requested method change, the endpoint restores only `Progress_Method`, and only if its current value still matches the endpoint's requested value.
- Added source-contract regression tests for the permission gates and safe refusal of post-rollup outer rollback. These are offline source-level assertions, not a dynamic Apps Script endpoint test or live Sheets verification.

### Evidence limits / controls
- Offline CI proves the repository's 364 tests pass; the new endpoint checks verify source structure and ordering, not every runtime permission matrix or audit-failure injection path. A dedicated dynamic endpoint harness and isolated TEST read-back remain outstanding.
- This change deliberately prioritizes avoiding overwrite of concurrent/manual edits over pretending the endpoint can atomically reverse a completed engine roll-up after a later audit failure. That failure can leave the completed recalculation applied without its success audit; the returned error makes this state explicit. This is not equivalent to a fully atomic transaction.
- PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED; WP-02 remains ACTIVE — AUDITING. No finding, dependency, scenario, Work Package or gate was closed/promoted.
- No live Apps Script/Sheets, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No paid service was used.

**Next exact action:** add a deterministic endpoint-level harness for the three permission combinations and inject an audit-writer failure after a successful engine call, verifying the endpoint does not overwrite a simulated intervening manual edit and reports the applied-but-unaudited state. Then continue remaining caller/write-set evidence. Keep WP-02 open; no Exit Audit or WP-03 advance until every exit criterion is evidenced.


## CURRENT SESSION CHECKPOINT — weighted progress endpoint runtime harness — 2026-12-20

**Test commit:** `d95d2086b1c3a49913108ce6f81303f0b7a32bdb`
**Exact-commit offline CI:** [GitHub Actions run 50649545095](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50649545095) — SUCCESS; **368 passed / 0 failed / 0 skipped**.

### Work implemented
- Added a deterministic VM harness that executes the actual `Code.gs apiRecalculateWeightedProgress()` endpoint with in-memory Project, permission, audit and progress-engine ports.
- Runtime permission coverage now verifies: `Project_Schedule.edit` alone permits a recalculation using the existing method; changing the method additionally requires `Projects.edit`; selecting Accepted Quantity-Based Accomplishment additionally requires `Quality_Management.view`. Denied method/quality combinations are rejected before Project writes or engine execution.
- Injected an audit-writer failure after successful engine completion and a simulated concurrent manual Project description edit. The endpoint reports the applied-but-unaudited state and preserves the concurrent description edit; it does not attempt unsafe outer rollback.
- Injected engine failure after a requested method change. The harness verifies the endpoint restores only `Progress_Method` when its value remains the endpoint's requested value, and refuses restoration when an external change has replaced it.
- Two intermediate harness-only CI attempts failed due to test extraction/newline construction defects. Both were corrected in the final test commit; no application source correction was needed in this tranche.

### Evidence limits and controls
- This is deterministic offline endpoint execution using stubs, not live Apps Script/Sheets read-back, lock behavior, audit persistence, or isolated TEST acceptance. The audit-failure case deliberately confirms the documented non-atomic applied-but-unaudited state; it does not close that acceptance gap.
- WP-02 remains ACTIVE — AUDITING. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 remains NOT_STARTED. No finding, dependency, acceptance scenario, Work Package or gate was closed/promoted.
- No live endpoint, spreadsheet, TEST/DEVELOP/Production environment, migration or deployment was accessed or changed. No historical data changed; no paid service was used.

**Next exact action:** continue remaining WP-02 caller-specific authorization and progress-engine write-set/failure-boundary evidence, reusing branch-wide tests and source findings. Keep WP-02 open; do not issue its Exit Audit or advance to WP-03 until every exit criterion is evidenced.
