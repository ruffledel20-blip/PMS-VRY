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

## CURRENT SESSION CHECKPOINT — approval-stage Create/Edit/Approve separation (2026-12-19)

WP-02 remains ACTIVE — AUDITING. `Governance.gs` now selects the exact `Approvals` action from persisted stage state: new Pending stage=`create`; existing Pending stage update/delegation=`edit`; decision on an existing Pending stage=`approve`. Direct creation in a decision status is rejected. The Change Management stage form now gates Pending/decision options using the corresponding Approvals grants and includes the Administrator Skip reason. Added backend and UI source-contract regressions. Complete offline Node.js repository regression passed on exact source/test commit `67ae525029e71633cadf4c97629539076eb785df` in [Actions run 50482594777](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50482594777). PMS-SEC-026 remains OPEN; remaining Governance form parity and isolated TEST acceptance remain outstanding. No live environment/data was accessed and no acceptance status was promoted.

## CURRENT SESSION CHECKPOINT — change requester approval segregation source correction (2026-12-19)

WP-02 remains ACTIVE — AUDITING. `Governance.gs` now prevents a persisted Change Request requester from recording an `Approved` or `Rejected` decision on their own request. The guard requires nonblank stored requester and authenticated actor identities and runs before the approval-stage write. A source-contract regression was added. GitHub Actions run 50482216721 passed the complete offline Node.js repository test suite on exact source/test commit `eae1c62561a10e35b4ab9154f92a21e130ef1194`. PMS-SEC-026 remains OPEN because Create/Edit/Approve separation, UI parity and isolated TEST acceptance are outstanding. No live environment or data was accessed; no acceptance status was promoted.



## CURRENT SESSION CHECKPOINT — WP-02 legacy preflight input contract proposal (2026-12-19)

Added `WP02_LEGACY_PERMISSION_PREFLIGHT_INPUT_CONTRACT_V1.md` as a proposed design, not an approved authorization/migration policy. It pins the source schema/registries, proposes an empty legacy alias set, explicitly keeps all 27×7 legacy resource/action cells UNRESOLVED, defines typed frozen-snapshot and deterministic fingerprint rules, stable diagnostics, Administrator diagnostic-only handling and blocked migration readiness. Seven proposal decisions require review. DEP-102 remains OPEN; WP-02 remains AUDITING. No source/test code, live data or environment changed. Next: review/approve or amend the proposal before implementing the pure validator and golden hash tests. Keep target Assignment-scoped grant preflight separate.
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

## WORK-PACKAGE RECONCILIATION UPDATE — 2026-12-19

The approved eight work-package definitions in §3 have been reconciled against the current Master Audit, component Dependency, Cross-Work-Package Dependency and Test/Acceptance registers. The authoritative detailed scope/crosswalk, assignment counts, register exceptions, current-status evidence and sequencing rules are recorded in [WORK_PACKAGE_RECONCILIATION.md](WORK_PACKAGE_RECONCILIATION.md).

Use the original approved titles in §3. The latest evidence establishes WP-03 as AUDITING / bounded design closure, Gate 1 OPEN and Gates 2–6 NOT_STARTED; it does not establish current overall status for the other seven packages. Do not carry forward older package statuses as current. Register assignment totals are not unique finding/test totals. Blank or malformed control fields remain unresolved; no statuses, owners or mappings are to be guessed.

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

## CURRENT SESSION CHECKPOINT — Audit_Logs resource and non-resource event contract defined — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Verified branch HEAD before this tracking refresh:** `b021130d41d1b9bd51d0b9da04b6ee7c98cf1ca2`  
**Latest exact-HEAD offline CI:** [run 50035659348](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50035659348) — SUCCESS, **196 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo**.

### Work completed
- Finalized the writer-specific Module_Name→Resource_Key map under the existing 28-resource namespace.
- Applied DEC-018 to non-resource events without adding schema: blank Resource_Key/Entity fields, one of the nine approved Action_Key values, and a bounded machine-readable Reason code.
- Authentication LOGIN: Action_Key=create; reason AUTHENTICATION_LOGIN_PASSWORD or AUTHENTICATION_LOGIN_GOOGLE_OAUTH; Auth_Sessions remains the session record.
- DATABASE_START_FRESH: Action_Key=delete, no resource/entity/project. DATABASE_IMPORT: Excel_Import_Export/import. DATABASE_EXPORT and DATABASE_TEMPLATE_EXPORT: Excel_Import_Export/export.
- WBS_Structure/WBS_Schedule map by exact writer/table/entity to Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies or Project_Schedule. Meetings→Meeting_Management; Project_Calendars→Project_Schedule; EVM/Financials→Financial_Monitoring; Procurement→Procurement_Logistics.
- Updated the existing DEC-018 addendum, closure matrix, actor/audit semantics audit, PMS-SCH-028, DEP-058 and WP-03 traceability. The Module_Name target contract is DEFINED; historical migration remediation remains required.

### Remaining work and safety
- Historical Audit_Logs rows were not inspected. Ambiguous Module_Name/Record_ID combinations remain migration exceptions; no automatic mapping.
- PMS-SCH-028 and DEP-058 remain OPEN for stable actor identity, API idempotency Scope_Key verification, contextual Record_ID/typed Entity_Key mapping, PMO snapshot and Change Set provenance.
- DEC-027 is binding: product identity is PPCS; continue the existing PMS-VRY repository without parallel rebuild or feature expansion.
- No application source, physical schema, live data, TEST, Production, migration or deployment changed. No new resource, action, table or field was added. Zero additional operating cost.

### Next exact action
Complete the Audit_Logs.Record_ID→typed Entity_Key/Entity_ID and Actor_User_ID/Actor_Identity_Snapshot crosswalk using exact source table/key and authenticated User_ID evidence. Keep PMO snapshot capture blocked under DEC-019.

---



## PREVIOUS PROGRAMME CHECKPOINT — assignment identity and Project lifecycle controls — 2026-12-17

The latest bounded source hardening is committed on `modernization/control-baseline`. Exact GitHub Actions run [50006764365](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50006764365) passed the full offline Node regression **196/196** on `7961c8015dccae16faab9e7cefc6754ab1e28ffa`.

The assignment resolver and synchronization paths now require exact stable User_ID, unique User and Project references, globally unique Assignment_ID, a unique active User/Project pair, explicit Active/TRUE lifecycle state and consistent email snapshots. Email-only historical rows are preserved and do not grant access. Password/Google session authentication rejects duplicate User_IDs. User update/status and Governance approval-assignee checks were aligned to the central resolver. Inactive Users receive no effective Project grants. Sub-Task saves preserve omitted stable assignee IDs and validate supplied/changed User_ID values against an exact active same-Project assignment; email-only values remain non-authorizing snapshots. Archived Projects reject new assignments and all ordinary project-scoped writes; only the dedicated archive/restore endpoint bypasses the lifecycle guard. Existing assignments remain read-only under DEC-013; separate Archive/Restore action parity remains DEP-125 open.

**Programme status is unchanged:** WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; `PMS-SEC-005` OPEN pending actual row-level preflight; `TST-SEC-001` and isolated TEST scenarios NOT_STARTED. Offline tests do not close findings, dependencies, acceptance scenarios or gates.

No live spreadsheet, Apps Script, Drive, TEST, Production, migration or deployment was accessed or changed. Zero additional operating cost. Binding hierarchy remains Project → Module → Activity → Task → Sub-Task; DEC-026 continues to prohibit unnecessary feature expansion.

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

## LATEST OFFLINE IDENTITY-CONFORMANCE IMPLEMENTATION — 2026-12-17

**Code/test checkpoint:** `5ed1a07b642d46ceebeb8f21e0eb53e38e28d998`; subsequent commits in this branch update the monitoring and handoff documents only.  
**Preceding live HEAD:** `1154a7eac977207aed16a4fb5c0f0b4097bcf1c9`.  
**Non-authoritative main:** `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`.

### Work completed in this session

- Re-read the continuation prompt and required programme controls on the live authoritative branch.
- Implemented the already-binding DEC-016 identity rule in `CoreExecutionDomain.gs`: a non-Administrator must have a nonblank authenticated stable `User_ID`; active Assignment matching now requires exact `Assignment.User_ID === actor.userId`. Email is not used as an authorization fallback.
- Replaced the contradictory email-only authorization test and added a separate test rejecting an Assignment without an exact stable `User_ID`.
- Code commit: `6b04a5f0e6f181bc132df8fbe47fc808d909de1c`.
- Test commit: `5ed1a07b642d46ceebeb8f21e0eb53e38e28d998`.

### Verification and status

- The preceding offline CI run `50001022557` passed on the prior documentation-only HEAD `1154a7e...`; it predates this code/test correction and does not verify this change.
- No workflow run or status check was returned for `5ed1a07...` at the time of this checkpoint. The updated focused test and complete offline regression therefore remain **verification pending**, not passed.
- `PMS-SEC-005` remains **OPEN**; `TST-SEC-001` remains **NOT_STARTED**. No finding, dependency, acceptance scenario or gate is closed by the code change alone.
- No spreadsheet, Apps Script project, Drive data, TEST or Production environment was accessed or changed. No migration, deployment, paid service or additional operating cost was incurred.

### Next bounded action

Run the focused `tests/core_execution_domain.test.js` test and the complete repository offline regression against this exact HEAD; inspect and correct only evidenced failures. Then continue the existing source-to-target field/relationship/consumer crosswalk and runtime schema/consumer parity work. Preserve the approved five-level hierarchy and do not expand feature scope. TEST execution still requires separate explicit authorization; Production remains prohibited without explicit user authorization.

---

## LATEST DESIGN-CLOSURE CONTROL UPDATE — DEC-026 / exact Assignment identity — 2026-12-17

- User direction is now binding as DEC-026: reuse existing PMS-VRY source capabilities and parameters; no feature expansion or parallel modules/tables without an evidenced essential need.
- Source capability census confirms the application already contains project setup, hierarchy, schedule/calendar/dependency/Gantt/baseline, progress/EVM, milestones/deliverables, risk/issue, workload, procurement/financial and reporting/client-presentation paths.
- The approved 14-table Core Execution schema is a first vertical slice only; it does not replace or complete the 47-table source inventory. The runtime manifest still uses source-era hierarchy storage mappings and is not authoritative; full target generator/consumer parity remains OPEN (PMS-SCH-037 / DEP-129).
- The exact email-only fallback defect in `CoreExecutionDomain.gs` was corrected in offline source commit `6b04a5f0e6f181bc132df8fbe47fc808d909de1c`; its contradictory test was replaced and a second missing-Assignment-User_ID case added in `5ed1a07b642d46ceebeb8f21e0eb53e38e28d998`. Focused and full offline regression are pending execution. The wider `PMS-SEC-005` finding remains OPEN because legacy assignment identity/synchronization behavior elsewhere in the source also requires reconciliation. PMS-SEC-005 and TST-SEC-001 remain OPEN/NOT_STARTED.
- Latest complete offline CI: [run 50000771921](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50000771921), **177/177 passed** on documentation commit `ebbdca1c017b0850a703226a4f1b5906ba209756`. The pass includes the contradictory email-fallback test and therefore is not security-conformance closure.
- Scope/status: WP-03 AUDITING / bounded design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 90 acceptance scenarios NOT_STARTED. No finding/dependency/gate is closed.
- Next: verify the exact User_ID correction with focused and complete offline regression; then finish the evidence-backed source-to-target field/relationship/consumer crosswalk for existing feature domains and align schema generator/diagnostics/consumers. Prepare separately authorized TEST validation only after design and offline prerequisites. No new features; no live/TEST/Production mutation or costs.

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

## PROJECT-MANAGEMENT PROFESSIONAL PRACTICE PRINCIPLE — 2026-12-17

The user further clarified that PMS-VRY must remain simple to operate while its underlying design follows recognized industry project-management and project-controls practice. This is a binding product-design direction: **professional project-management rigor underneath; simple, clear and practical experience on the surface.**

### Required design coverage
The core product design must account for, where applicable to the project type and scale:
- Scope and work breakdown: Project → Module → Activity → Task → Sub-Task; deliverables, acceptance criteria, scope change and traceability.
- Schedule management: calendars, working/non-working days, durations, dependencies, constraints, milestones, schedule baselines, critical-path analysis, forecast dates and schedule variance.
- Cost management: approved budgets/baselines, commitments, actual costs, estimates to complete, estimate at completion, variance and cost forecasts where cost tracking is in scope.
- Progress and performance measurement: clear progress rules, weighted roll-ups, planned versus actual progress, milestone status, earned value management where suitable, and explainable performance indicators.
- Resource and responsibility management: accountable owners, assignments, availability/capacity and workload visibility.
- Risk, issue and change control: identified risks/issues, probability/impact, response/mitigation, owners, due dates, decisions and controlled change history.
- Quality and delivery: requirements, acceptance criteria, reviews, defects/nonconformities and approvals.
- Reporting and client presentation: reliable dashboards, status summaries, milestone and deliverable views, schedule/cost trends, S-curves or equivalent visualizations when data supports them, forecasts, and controlled client-facing reports.

### Calculation and relationship integrity
- Define each metric with its purpose, unit, inputs, formula, timing, rounding/display rule, owner and source of truth. Show planned, actual, baseline and forecast values distinctly; never silently substitute one for another.
- Define typed relationships and cardinality, parent-child roll-up rules, dependency semantics, cycle prevention, date/calendar behavior and status-transition rules before implementation.
- Use recognized methods such as Work Breakdown Structure, network scheduling/critical path and Earned Value Management where appropriate; do not force a heavyweight method onto projects that do not need it.
- Every roll-up, percentage, forecast and variance must be reproducible from traceable source records. Missing, stale or invalid inputs must be visible; do not invent defaults or present misleading precision.
- Keep calculation logic centralized and tested. Reports and dashboards must consume the same authoritative calculations as operational screens.
- Keep the user experience straightforward: progressive disclosure, sensible defaults only where formally defined, plain-language labels and clear explanations of complex indicators.

### Scope and delivery discipline
This principle does not authorize immediate implementation, new physical tables, paid services, live-data changes, migration or Production deployment. Existing hierarchy, approved decisions, historical IDs, access controls and audit safeguards remain binding. The core project-management and client-presentation baseline takes priority; advanced capabilities are phased according to demonstrated value and dependencies. All proposed formulas and relationships must be documented, validated with tests and accepted in TEST before Production.

---


### Standards and WBS/schedule separation — 2026-12-19

WP-01 shall explicitly apply ISO 21511:2018 (WBS), ISO 21502:2020 (published project-management guidance), PMI PMBOK Guide Eighth Edition (2025), PMI Practice Standard for Work Breakdown Structures Third Edition (2019), and GAO Schedule Assessment Guide GAO-16-89G. ISO/CD 21502 Edition 2 is under development in 2026; the published 2020 edition remains the current published reference pending formal replacement.

The canonical Project → Module → Activity → Task → Sub-Task hierarchy remains binding. However, a deliverable-oriented WBS/scope breakdown and the schedule activity/dependency network are not interchangeable. WP-01 must define the meaning of each level and the explicit relationship between scope elements, schedule activities, work packages/control accounts, deliverables/acceptance and progress/EVM. Existing Activity records currently carry schedule dates/dependencies/CPM behavior; this dual role must be resolved before architecture freeze. Do not add a physical entity or alter schema without evidence and WP-03 ownership. See WP01_INDUSTRY_PRACTICE_CONFORMANCE.md and WP01_HIERARCHY_CONSUMER_MATRIX.md.

## USER-DIRECTED SCOPE CLARIFICATION — simple project management and client presentation — 2026-12-17

The user clarified the programme's practical purpose: **manage projects and make project information easier to present to clients**. This scope direction supersedes any tendency to expand the programme into a broad corporate-governance or enterprise-document-management platform.


The working WP-01 conceptual model is recorded in [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md). It keeps the five-level scope/execution hierarchy distinct from the typed schedule dependency graph. CPM parent-child hierarchy does not imply predecessor logic; Activity/Task/Sub-Task scheduling eligibility, summary/work-package behavior, typed endpoints, milestone traceability, project calendar treatment and progress/EVM anti-double-counting remain explicit design decisions.

### Product priorities
1. Manage projects using the binding hierarchy **Project → Module → Activity → Task → Sub-Task**.
2. Make project status, progress, schedule, milestones, deliverables, issues/risks and supporting evidence easy to understand.
3. Provide clear, professional, client-ready project dashboards and reports, with controlled sharing of only the information intended for clients.
4. Keep setup, daily workflows, permissions and screens straightforward; retain the existing seven System Roles unless a concrete product requirement proves a change is necessary.
5. Preserve historical records and essential authorization/audit safeguards without adding process or data structures that do not materially support project management or client presentation.
6. Keep the solution at zero additional operating cost and test before Production.

### Scope discipline
- Prioritize a usable end-to-end project-management and client-reporting baseline over further speculative governance or document-control expansion.
- Do not add Executive Sponsor, DPO, Records Custodian or other governance job titles as application System Roles merely to model organizational responsibilities.
- Keep existing approved decisions and safety controls recorded; do not silently revoke or rewrite them. Advanced Document Control features (including external recipient verification, cryptographic content-integrity gates and elaborate event/retention machinery) are not to block the core project-management/client-presentation baseline unless a concrete requirement or safety issue demonstrates they are essential.
- Keep proposed Document Control fields and entities proposal-only; do not initialize them or change runtime/physical schema as part of this scope clarification.
- Do not remove existing source data, historical IDs, access controls or audit evidence to make the system appear simpler. Simplify the user experience and defer nonessential capability rather than weaken safeguards.
- No Production, live-data, migration, deployment or paid-service action is authorized by this clarification.

### Programme status
This is a user-directed product-scope clarification, not a new technical schema decision. The Decision Log is therefore unchanged. Existing WP/gate/finding/dependency/acceptance statuses remain unchanged pending a deliberate scope-to-work-package reconciliation. The next tranche is to map the current design and open work into: (a) essential core project-management/client-presentation baseline, (b) essential safety and data-preservation controls, and (c) optional/deferred advanced features; then propose a short, practical implementation sequence.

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


## APPROVED DESIGN CHECKPOINT — DEC-018 Document Control audit extension — 2026-12-17

The user approved a design-only DEC-018 extension: the shared `Audit_Logs.Entity_Key` typed discriminator supports the five Core Execution hierarchy entities and ten proposed Document Control entities, each paired with its exact immutable `Entity_ID`. The `Core_Execution_Operation_Journal.Entity_Key` remains hierarchy-only. RPC-originated Document Control records correlate through `Request_ID` → `API_Request_Ledger.Request_ID`; Document Control contracts omit `Operation_ID`, and `Audit_Logs.Operation_ID` remains blank for those operations. The ten Document Control entity schemas remain proposed logical contracts. This change authorizes no physical headers, runtime/manifest changes, migration, TEST, Production or deployment.

Programme controls are unchanged: zero additional operating cost; Project → Module → Activity → Task → Sub-Task; preserve historical data/IDs; no guessed mapping or silent correction; TEST before Production; no Production changes without explicit authorization. WP-03 remains AUDITING/design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED.

Current traceability totals after this design reconciliation: target dictionary 248 (108 approved +140 proposed); closure matrix 1,400; WP-03 traceability 1,197 (140 target fields /54 target relationships); relationship register 205; acceptance register 90 (all NOT_STARTED); Master Audit 118; Dependencies 128; Cross-WP 65 (all OPEN). The existing validator/test definitions were updated but not executed; the previous 175/175 run predates those edits.

---

## FINAL VALIDATION ADDENDUM — 2026-12-17

GitHub Actions [run 49982647246](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49982647246) passed **175/175, 0 failed** on commit `911837ed95d873c6e8acebfa2a6802742631a1a9`, after the final canonical verification-entity name correction. Subsequent updates are documentation-only; this is offline Node.js regression, not Apps Script/Sheets integration or TEST acceptance.

Current verified counts: target dictionary 254 (108 approved +146 proposed), closure matrix 1,406, WP-03 traceability 1,203 (146 target fields/54 target relationships), relationship register 205 (54 Document Control relationships; two pre-existing Project_Assignments duplicate tuples preserved), test register 90 (all NOT_STARTED), Master Audit 118, Dependencies 128, Cross-WP 65 (all OPEN).

WP-03 remains AUDITING / bounded design closure. Gate 1 OPEN; Gates 2–6 NOT_STARTED. PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 OPEN; TST-DOC-002/003 NOT_STARTED. No finding, dependency, XWP, test or gate was closed/promoted.

The cross-domain Audit_Logs/operation-journal scope blocker remains open. The approved DEC-016/017/018 typed entity allowlists are hierarchy-only; no Document Control Operation_ID FK to Core_Execution_Operation_Journal remains. Proposal §21.11's minimal DEC-018 Audit_Logs entity-key extension is pending explicit approval.

**Next exact action:** obtain approval for the recommended cross-domain Audit_Logs extension or prepare a coherent alternative journal/audit contract before finalizing Document Control correlation fields or physical schema.

---

## LATEST MASTER CONTROL CHECKPOINT — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Current branch inventory confirms `main` and `modernization/control-baseline`; main is non-authoritative. Latest retrieved branch commit before this update: `e4ba7564b38d70ce004d504af0893ec8ff72d439`. File read-back is verified; independent live branch-ref SHA lookup is not exposed by the GitHub connector.

### Programme control status

- Binding target hierarchy remains **Project → Module → Activity → Task → Sub-Task**.
- WP-03 remains **AUDITING / bounded design closure**.
- Gate 1 remains **OPEN**; Gates 2–6 remain **NOT_STARTED**.
- Current acceptance register: **90 scenarios, all NOT_STARTED**.
- Current cross-work-package dependency register: **65 items, all OPEN**.
- Master Audit Register: 118 records; Dependency Register: 128 records.
- PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 remains OPEN; TST-DOC-002/003 remain NOT_STARTED.
- DEC-020, DEC-021 and DEC-022 remain binding. No new binding decision was recorded.

### Current bounded deliverable

Document Control's candidate logical field set is now represented in the target dictionary (254 rows: 108 approved +146 proposed), schema closure matrix (1,406 rows), WP-03 traceability (1,203 rows), relationship register (205 rows) and acceptance coverage. Fifty-four Document Control typed relationships are reconciled across the relevant registers. All 146 new fields remain proposal-only; no physical schema or runtime authorization is inferred.

### Open cross-domain decision — implementation blocker

The approved DEC-016/017/018 Core Execution operation journal and Audit_Logs typed Entity_Key allowlists are restricted to Projects, Modules, Activities, Tasks and Sub_Tasks. Document Control entities are outside that scope. No Document Control Operation_ID FK to Core_Execution_Operation_Journal remains in the registers; Request_ID may reference API_Request_Ledger.Request_ID; shared Audit_Logs entity correlation remains unresolved.

The recommended minimal path in proposal §21.11 is pending explicit user approval: keep Core Execution journal hierarchy-only; use Request_ID for Document Control request correlation; extend Audit_Logs.Entity_Key through a DEC-018 addendum to Document Control aggregate/event entities; leave Audit_Logs.Operation_ID blank for non-Core Execution operations. Do not silently extend DEC-016/017/018 or freeze physical schema before this decision.

### Verification and controls

GitHub Actions [run 49982114662](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49982114662) passed **175/175, 0 failed** on `ebae5d14574e886d43e7cf026cd6eeaacdaac6a7` (offline Node.js regression). Later changes are documentation-only. This is not Apps Script/Sheets integration, TEST acceptance or Production readiness.

Zero additional operating cost, historical ID/data preservation, no guessed mappings or silent corrections, TEST before Production, and no Production changes without explicit authorization remain binding. No application runtime, physical schema, live data, Apps Script/Sheets, migration, TEST or Production resource was changed.

**Next control action:** obtain explicit approval for the proposed DEC-018 cross-domain audit addendum (or direct a different coherent audit/operation design) before closing the Document Control correlation contract.

---

## LATEST SESSION CHECKPOINT — Document Control aggregate field-set proposal — 2026-12-17

Authoritative branch: `modernization/control-baseline`. Current committed HEAD after this tranche: `f900d71b2340da6b9487f88ce2134edfcb1d1c06`. The branch was confirmed by successful sequential GitHub contents updates and commit read-back. Repository branch inventory still identifies `main` and `modernization/control-baseline`; the connector does not expose a separate branch-ref SHA lookup, so the previous pre-tranche HEAD `27d800abfcd2ac00abc5531fb992e2c99f7e9c30` remains the last independently recorded prior head. Do not treat the older checkpoint as current.

**Completed this tranche:** added proposal §21 to `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` with candidate ordered field sets and invariants for `Document_Revisions`, review attempts/events, `Document_Transmittals` and transmittal events, `External_Recipients`, `Transmittal_Recipient_Assignments` and assignment events, `Transmittal_Receipts`, and `External_Receipt_Verification_Attempts`. Explicit actor-assignment field order was corrected in commit `f900d71`. The proposal also records typed relationships, state/lifecycle rules, idempotent receipt constraints, append-only history, digest-only challenge handling, and open decisions that must not be inferred.

**Design boundaries:** §21 remains a logical proposal only. DEC-020/021/022 remain binding policy; no new binding decision was created. Multiple independently receipted recipients per transmittal remain binding. Actor-assignment provenance, revision-to-transmittal cardinality, transmittal numbering scope, Drive Project-folder ownership, external-recipient privacy/email policy and actual zero-cost anonymous verification feasibility remain open. No physical schema, runtime manifest, application code, migration, live data, Apps Script/Sheets resource, email, TEST or Production environment was changed.

**Validation:** proposal §21 was read back from GitHub and commit `7bbd004` / correction commit `f900d71` were retrieved. The last recorded full offline CI evidence remains 175/175 on `df9b7aa53e26564f41628fc77a72cbf9bfb76cfd`; the intervening changes in this tranche are documentation-only. This is not a new CI run, Apps Script/Sheets integration or TEST acceptance.

**Control status unchanged:** WP-03 remains AUDITING / design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN. PMS-DOC-001/002/003 and DEP-063/123/132 remain OPEN; XWP-065 remains OPEN; TST-DOC-002/003 remain NOT_STARTED. No finding, dependency, test or gate was closed/promoted.

**Next exact action:** reconcile the §21 candidate fields into the canonical target field dictionary, canonical schema closure matrix, relationship register, WP-03 acceptance traceability and existing TST-DOC-002/003 coverage. Add only evidence-backed rows/links, preserve existing IDs, validate every CSV row width, unique key and cross-reference, then read back all changed files. Keep the actor-assignment fields visibly proposed until reconciled with DEC-016/018. Do not authorize physical headers or runtime work by implication.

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

Live repository recheck at session start: default branch `main`; authoritative branch `modernization/control-baseline`; only those two branches were returned by the complete paged branch search. The branch-ref lookup resolved to pre-session HEAD `926b88d47048efd4098c670bb97590745733e0ce`; the preceding checkpoint's recorded HEAD `e74b9873084ca8aaea3508a7e029521ae0ec914e` was therefore stale. Commit `926b88d` changed only this continuation prompt. GitHub Actions push run [49971971344](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49971971344) completed successfully for that commit. The preceding full offline suite was 175/175 on `e74b987`; no application/test source changed in the prompt-only commit. Offline CI is not Apps Script/Sheets integration or TEST acceptance.

Completed this bounded design tranche:
- Read the required continuation prompt and all seven mandatory control documents on the authoritative branch, plus the Document Control proposal and relevant decision/dependency/relationship evidence.
- Added proposal §18 defining stable actor identity and event-field semantics for `Document_Revision_Review_Attempts`, `Document_Revision_Events`, `Document_Transmittal_Events` and `Transmittal_Recipient_Assignment_Events`.
- New internal submissions and user-originated events require authenticated stable `User_ID` plus immutable identity snapshot. SYSTEM is an explicit allowlisted autonomous-actor exception, never an authentication fallback. `LEGACY_UNRESOLVED` is migration-only; historical email snapshots are never guessed into User FKs. External recipient proof remains bound to its exact assignment and separate identity namespace.
- Defined event envelope, conditional actor references, attempt/event linkage, sequence/locking, state/audit correlation, and fail-closed/reconciliation behavior. Exact physical types, snapshot shape, indexes, retention and system-event allowlist remain open for whole-application schema closure.
- Updated DEP-123/132 actor-identity requirements and programme tracking. No audit finding/dependency/XWP was closed; TST-DOC-002/003 remain NOT_STARTED; no gate was promoted.

No runtime or test source, physical schema, manifest, live data, Apps Script/Sheets resource, TEST/DEVELOP/Production environment, migration, email or deployment was changed. Binding hierarchy, zero-cost, preservation/no-silent-correction, TEST-before-Production and explicit Production authorization remain unchanged.

**Next exact action:** reconcile the §18 actor fields and conditional User relationships into the canonical schema closure matrix, relationship register and field dictionary; then complete the four event entities' exact field types/nullability/keys/indexes/retention and source reader/UI/report/export/import consumers. Keep external receipt verification fail-closed until actual zero-cost deployment feasibility is evidenced.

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

# LATEST VERIFIED SOURCE/TEST CHECKPOINT — 2026-12-17

**Authoritative branch at test time:** `modernization/control-baseline`, commit `e9c7af11322c72700dc8d0d404bb4724375db6cf`.  
**GitHub Actions:** [run 49959110646](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49959110646), workflow run 138 — **175 passed, 0 failed**, Node.js 24. The workflow executed every repository test file; the final lock-release flush recovery case passed.  
**Source/test scope:** the 10 commits after `bbc2764cffe933bd4bdf3676cc813dc02044bc30` are documentation-only; no application or test source changed. The replay review remains **31 implemented / 29 fail-closed**. No new replay policy was enabled.  
**Limit:** offline regression only; not Apps Script/Sheets integration, TEST acceptance, migration readiness or Production readiness. No live environment or deployment was accessed or changed. The documentation-only commit(s) following this test do not change the tested source.

---

# Latest verification addendum — 2026-12-17

The authoritative branch is at `30d1d63ced9b7e37aa28e078fecc93cb031e4210`. GitHub Actions [run 49958701935](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49958701935) completed the full Node.js offline regression on that documentation-only branch update: **175 passed, 0 failed**, Node.js 24. The application/test source baseline remains `bbc2764cffe933bd4bdf3676cc813dc02044bc30`; the five commits after it contain documentation-only changes. Replay-policy coverage remains 31 implemented / 29 fail-closed. No runtime integration, TEST acceptance, migration, deployment, audit closure, dependency closure or Production authorization is implied.

---

# PMS-VRY Comprehensive Modernization Programme

**Programme ID:** PMS-VRY-MODERNIZATION  
**Control baseline:** 1.0 (initial)  
**Repository:** https://github.com/ruffledel20-blip/PMS-VRY  
**Baseline branch:** `modernization/control-baseline`  
**Governing hierarchy:** Project → Module → Activity → Task → Sub-Task  
**Status:** DESIGN CLOSURE / FIRST PACKAGE OFFLINE VALIDATION — NO RUNTIME AUTHORIZATION

**Latest verification:** source/test commit `bbc2764cffe933bd4bdf3676cc813dc02044bc30`; GitHub Actions run [49957608488](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49957608488) passed **175/175** Node.js offline tests. Authoritative branch HEAD before this documentation update: `bbc2764cffe933bd4bdf3676cc813dc02044bc30`. Replay coverage is **31 implemented / 29 fail-closed** of 60 idempotent endpoints. The new `apiSaveMeetingRecord` and `apiSaveChangeRequest` policies recheck current grants, Project assignment, active Project, unique record ownership, original actor, current lifecycle state and relevant participant/evidence provenance. Eight of nine EVM endpoints have endpoint-specific policies; `apiCalculateEvmPeriod` remains fail-closed pending full deterministic snapshot recomputation and source-provenance validation. This is offline validation, not Apps Script/Sheets integration or TEST acceptance.

## 1. Purpose and authority

This programme governs one comprehensive refactor of PMS-VRY. The repository's modernization control documents are the durable record of scope, decisions, findings, dependencies, status, acceptance criteria and handoffs. Chat conversation is not the authoritative project record.

The live application, production database and deployment configuration are outside the authority of this audit. No production mutation, migration, deployment or database binding change is authorized by this baseline.

## 2. Governing architecture

The complete application is to align to:

| Logical entity | Canonical storage tab | Canonical primary ID |
|---|---|---|
| Project | Projects | Project_ID |
| Module | Modules | Module_ID |
| Activity | Activities | Activity_ID |
| Task | Tasks | Task_ID |
| Sub-Task | Sub_Tasks | Sub_Task_ID |

This is a whole-project refactor, not a cosmetic table rename. It covers physical tabs, headers, IDs, foreign keys, backend names and contracts, validation, permissions, hierarchy resolution, progress, archive/restore, deletion, reporting, exports, dashboards, EVM/CPM integration boundaries, UI, configuration, tags, strings, numeric fields, documentation, data dictionary and tests.

Legacy names are migration-source identifiers, not the final architecture. Existing data, history and IDs are to be preserved wherever possible. No global find/replace and no silent normalization of ambiguous records.

## 3. Programme work packages

1. **WP-01 Architecture and hierarchy:** canonical hierarchy, naming, relationships, cross-component rules and closure of known hierarchy inconsistencies.
2. **WP-02 Security and permissions:** Administrator-managed configurable module/action permissions, independent project scoping, trusted Administrator protections and permission audit trail.
3. **WP-03 Database schema and data dictionary:** canonical physical schema, headers, IDs, foreign keys, field definitions, manifest and schema audit.
4. **WP-04 Data migration and reconciliation:** full legacy inventory, collision-safe staging, mapping, preservation, exception handling, TEST validation and rollback.
5. **WP-05 Backend and business workflows:** CRUD, hierarchy validation, progress, quality, approvals, archive/restore, deletion and governance.
6. **WP-06 Reporting, exports and integrations:** reports, dashboards, CSV exports, EVM, CPM and downstream data contracts.
7. **WP-07 Frontend and user experience:** navigation, permission-aware UI, tables, filters, forms, validation and button-triggered drawers/popups for applicable entry/update workflows.
8. **WP-08 Testing and deployment readiness:** offline/non-live regression, component and contract verification, test planning, environment readiness, security/readiness review and deployment/rollback preparation. WP-08 does not establish live TEST acceptance.
9. **WP-09 Live testing, verification and acceptance:** authorized Apps Script/Sheets integration and end-to-end verification in isolated TEST, role and Project-scope verification, authorized migration/data-integrity validation, failure/recovery checks, user acceptance, defect retest and formal acceptance evidence. WP-09 starts only after WP-01–WP-08 meet their exit criteria and separate TEST access/action authorization is in place; it does not authorize Production.

## 4. Mandatory constraints

- **Zero-cost policy:** no paid service, subscription, license, paid API or additional operating cost.
- **Production safety:** production database and production binding remain untouched until explicit user authorization.
- **Environment sequence:** controlled TEST validation before production.
- **Data preservation:** preserve historical records and identifiers wherever possible; classify ambiguous records for review.
- **No silent repair:** no implicit remapping, status rewriting or normalization of uncertain legacy data.
- **Traceability:** every finding, decision, implementation and test result must be traceable.
- **No unsupported completion claims:** discussion or recommendation is not implementation; implementation is not verification.

## 5. Programme workflow

Every finding receives a stable ID and is recorded in `MASTER_AUDIT_REGISTER.csv`. Every affected component and relationship is recorded in `DEPENDENCY_REGISTER.csv`. Decisions are recorded in `DECISION_LOG.md`. Work package status and gates are maintained in `WORK_PACKAGE_STATUS.md`. The exact next action and session context are maintained in `SESSION_HANDOFF.md`. The schema inventory is maintained in `SCHEMA_INVENTORY.csv`; entity-level migration mapping in `LEGACY_TO_CANONICAL_MAPPING.csv`; test criteria in `TEST_AND_ACCEPTANCE_REGISTER.csv`.

Allowed statuses:
`NOT_STARTED`, `AUDITING`, `OPEN`, `DESIGN_REQUIRED`, `READY_FOR_IMPLEMENTATION`, `IN_IMPLEMENTATION`, `TESTING`, `VERIFIED`, `BLOCKED`, `DEFERRED`.

A finding may be `VERIFIED` only with implementation and test evidence. A work package may close only when its acceptance criteria and dependencies are satisfied.

## 6. Completion gates

- **Gate 1 — Audit completeness:** source, schema, backend, security, UI, reporting, integration, migration and operational dependencies inventoried.
- **Gate 2 — Architecture/design closure:** canonical schema, permissions, migration strategy and cross-component contracts reconciled.
- **Gate 3 — Implementation readiness:** findings classified, dependencies resolved, sequence and acceptance tests approved.
- **Gate 4 — Controlled implementation:** changes applied only in an authorized environment with auditable change records.
- **Gate 5 — Verification:** functional, security, migration, reporting, integration and regression tests pass.
- **Gate 6 — Deployment readiness:** production migration, rollback, authorization, deployment and operational procedures reviewed.

## 7. Controlled programme artifacts

- `MASTER_CONTROL.md` — scope, architecture, constraints and gates.
- `DECISION_LOG.md` — binding decisions.
- `MASTER_AUDIT_REGISTER.csv` — stable findings and status.
- `DEPENDENCY_REGISTER.csv` — source/component dependencies.
- `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` — explicit dependencies and closure conditions linking findings across work packages (64 groups verified at the 2026-12-15 execution-reset checkpoint).
- `SCHEMA_INVENTORY.csv` — manifest tab/header inventory and current/target mapping.
- `HIERARCHY_FIELD_REFERENCE_MAP.csv` — evidence-based candidate mappings for hierarchy fields and consuming workflows.
- `RELATIONSHIP_REGISTER.csv` — parent/foreign-key relationships, denormalized ancestry and unresolved cardinality rules.
- `CORE_EXECUTION_FIELD_AUDIT.md` — source-backed Project/Module/Activity/Task/Sub-Task save-contract review; partial evidence, not an approved schema.
- `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` — Activity field, validation, shared dependency graph ownership, typed endpoint and consumer review.
- `SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md` — unified typed CPM graph, relationship classes, endpoint matrix, consumers, migration and baseline snapshot requirements.
- `DATABASE_IMPORT_PREFLIGHT_AUDIT.md` — TEST-target isolation, current import endpoint safeguards/gaps and deterministic read-only import validation order.
- `WP01_WP02_TARGETED_IMPACT_REVIEW.md` — targeted security, permission, project-scope, identity and hierarchy impact review without restarting WP-01/WP-02.
- `ANCILLARY_MODULE_REFERENCE_AUDIT.md` — source-backed Module optionality, project-wide versus Module-scoped ancillary records, spreadsheet import integrity and Quality NCR relationship review.
- `JSON_REFERENCE_AUDIT.md` — active JSON-embedded document/Module/source references, immutable baseline/presentation snapshots, EVM provenance arrays and zero-cost external AI controls.
- `CHANGE_SET_AND_ACTOR_PROVENANCE_AUDIT.md` — Change Set journal, affected-record transaction pointers, API idempotency ledger and actor identity semantics.
- `USER_AND_CALENDAR_REFERENCE_AUDIT.md` — internal/external Sub-Task assignee identity, Project Calendar Assignment history and historical catalog-version integrity.
- `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md` — table-specific actor IDs, email snapshots, display labels, authentication identity and audit-field ownership.
- `FIELD_DICTIONARY_BASELINE.csv` — all 771 manifest header fields with provisional API type matches, hierarchy mappings and explicit unclassified status; not yet an approved final dictionary.
- `SOURCE_INVENTORY.csv` — source-file inventory and legacy-reference scan counts.
- `LEGACY_TO_CANONICAL_MAPPING.csv` — entity-level migration map; field/FK mapping is explicitly pending.
- `MIGRATION_PLAN.md` — migration preconditions, collision handling and staged approach.
- `TEST_AND_ACCEPTANCE_REGISTER.csv` — acceptance test scenarios and evidence requirements.
- `TARGET_STATE_PRODUCT_BLUEPRINT.md` — standards-led product domains, workflows, conceptual model, offline test strategy and delivery sequence.
- `WORK_PACKAGE_STATUS.md` — work package progress and gate assessment.
- `SESSION_HANDOFF.md` — exact continuation checkpoint.

## 8. Current baseline limitations

This is an initial control baseline, not a claim that the repository audit or full-application schema is complete. Existing findings in the audit register are carried forward from prior source inspections and are marked for current-source revalidation where appropriate. As of 2026-12-17, a bounded 14-table / 133-column Core Project Execution canonical schema JSON V1 has been prepared and approved for implementation planning under DEC-017/018, with DEC-019 authorization applicability design; it is not a runtime manifest, initializer, live spreadsheet header set or complete PMS-VRY physical schema. Full-application field/FK/consumer contracts and complete legacy-to-canonical row mapping remain open. Do not fabricate unresolved types, nullability, defaults, IDs or mappings from incomplete inventory. No live database inventory has been performed as part of this baseline.

## 9. Source of truth and precedence

For project control, use this order:
1. Current approved canonical decisions in `DECISION_LOG.md`.
2. `MASTER_CONTROL.md` for scope, architecture, constraints and gates.
3. `MASTER_AUDIT_REGISTER.csv` and `DEPENDENCY_REGISTER.csv` for findings and dependencies.
4. `WORK_PACKAGE_STATUS.md` for current progress.
5. `SESSION_HANDOFF.md` for the exact continuation point.

If a chat statement conflicts with these records, stop and reconcile the discrepancy; do not silently override a binding decision.


## 8. External services and zero-cost enforcement

The zero-cost policy prohibits paid services, subscriptions, licenses, paid APIs and additional operating costs. Client presentation generation has a deterministic local builder; the optional Gemini content-generation path requires both `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION=true` and `PMS_ALLOW_BILLABLE_GEMINI_USAGE=true`. Under this programme, `PMS_ALLOW_BILLABLE_GEMINI_USAGE` must remain disabled. Do not enable a billable external API or other paid service without a separately approved change to the binding zero-cost policy.

- `DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md` — document, weekly report, financial, procurement and workload field semantics, optional Module scope and reporting/export behavior.
- `PROJECT_CONTROLS_AND_BASELINE_AUDIT.md` — Project Controls identity/ownership, optional Module links, Risk scoring validation, Meetings and Project_Baselines source contracts.
- `PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md` — Milestone/Deliverable/Permit reporting field-contract drift and Project Controls backend requiredness/enum/date validation.
- `CHANGE_SET_JOURNAL_AUDIT.md` — Change Set journal field semantics, reconciliation evidence retention and append-only attempt-history requirements.
- `CLIENT_PRESENTATION_AUDIT.md` — PMO snapshot semantics, Client Presentation database binding, bearer-token revocation and zero-cost AI gates.
- `ROLE_PERMISSION_PREFLIGHT_SPEC.md` — deterministic read-only preflight for missing, duplicate, unknown and malformed role/resource/action identities; no automatic repair.
- `ROLE_PERMISSION_CONTRACT_AUDIT.md` — current Role_Permissions manifest, resolver, seed, duplicate identity, Administrator API/UI behavior and proposed deny-by-default target contract.
- `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` — source-verified current PMO endpoint gates and proposed configurable resource/action matrix; target mapping is not yet approved.
- `USER_IDENTITY_AND_PERMISSION_AUDIT.md` — Users, password credentials, authentication sessions, project assignment identity and Role_Permissions composite uniqueness.
- `QUALITY_AND_EXECUTION_RELATIONSHIP_AUDIT.md` — source-backed Quality, Progress, execution assignee, archive/delete and EVM provenance relationships; reconciles existing findings without duplication.
- `UNIFIED_ACTION_SOURCE_RELATIONSHIP_AUDIT.md` — allowlisted polymorphic source mapping, Project/archival validation, source deletion guards, Action Register UI projection and export coverage.
- `EVM_AND_PMO_REPORTING_AUDIT.md` — EVM baseline/evidence/actual-cost/period-control/snapshot lifecycle, Project Controls projection, PMO snapshot authorization, archive error states and auxiliary schema authority.
- `NUMERIC_COERCION_OVERFLOW_AUDIT.md` — static source trace of Procurement/Financial numeric writers, aggregations, Executive Dashboard, PMO alerts/snapshots, EVM monetary calculations/currency links and CSV/display precision; partial audit, not a numeric policy approval.\n- `PMO_SNAPSHOT_SCHEMA_AUTHORITY_AUDIT.md` — source-backed PMO_Snapshots auxiliary header authority, initializer/import/template/readiness parity and non-destructive validation design.


## PMO reporting census reconciliation — 2026-12-13

The current PMO/portfolio source census confirms that `PMO_SNAPSHOTS` is one of the 47 manifest table definitions and is classified as a manifest auxiliary table; it is not a `DB_CONFIG.TABS` key. Fresh database initialization, import coverage/planning and template generation include the auxiliary tab through explicit auxiliary contracts. The remaining schema issue is duplicated header authority and incomplete existing-sheet header parity, not absence from the manifest. Reporting source helpers also suppress read failures into empty results; see PMS-REP-006. The latest verified register totals are 68 findings, 75 component dependencies, 119 relationship entries, 30 cross-work-package groups, 771 field dictionary rows and 43 acceptance scenarios; 90 fields remain unclassified.


## PMO source-read contract audit checkpoint — 2026-12-13

The PMS-REP-006 source pass revalidated all four safe-reader implementations and their executive, alert, schedule-risk, escalation and snapshot consumers in Code.gs. Missing tabs and caught binding/read exceptions are collapsed into empty arrays; composed endpoints can still return success, and computePhase19CurrentMetrics_ does not enforce source completeness before apiCapturePmoSnapshot appends. The source audit now defines six distinct states (available, empty, missing, restricted, inaccessible, read_error), safe diagnostic correlation, and snapshot completeness/comparability gates. Existing PMS-REP-006, DEP-077, XWP-028 and TST-REP-005 are confirmed; no duplicate finding or dependency is added. The required-versus-optional source matrix and any schema representation for incomplete snapshots remain design decisions to close before implementation. No runtime change is authorized.


## PMO snapshot metric-scope audit checkpoint — 2026-12-13

A separate source-backed integrity issue was confirmed in Project snapshot composition. For a selected Project_ID, computePhase19CurrentMetrics_ takes financial totals from the selected Project's executive row but takes alert, overdue and open-escalation counts from endpoints that aggregate all Projects visible to the capturing actor. The snapshot writer then stores the mixed metrics under the selected Project_ID. Added PMS-REP-007, DEP-078, XWP-029 and TST-REP-006. Project snapshots must use one Project-only scope across every metric; portfolio snapshots must use one explicitly defined contributor set. Existing snapshots remain unchanged pending a historical classification design. Latest verified totals: 67 findings, 74 component dependencies, 119 relationship entries, 29 cross-work-package groups, 771 field dictionary rows and 42 acceptance scenarios; 90 fields remain unclassified. No source/runtime or database changes were made.


## PMO snapshot scope matrix and legacy classification checkpoint — 2026-12-13

Completed the source-backed PMO snapshot scope matrix for the current seven persisted metrics. Project, Financial_Monitoring, Team_Workload, Milestones, Deliverables, Permits and Escalations are the required source classes; Procurement_Logistics, Progress and Weekly_Reports do not currently contribute to the seven stored snapshot metrics. The design defines Project-only versus trusted-Administrator portfolio scope, source/permission completeness consequences, mixed-currency handling, unscoped-row treatment and a read-only classification model for historical snapshots. Recommended portfolio contributor eligibility is one consistent non-archived Project set, subject to final scope-definition approval. Source review also found that executive portfolio roll-up excludes archived Projects while alert, schedule-risk and escalation paths do not. Added PMS-REP-008, DEP-079, XWP-030 and TST-REP-007. Historical snapshots remain untouched and unverified until contemporaneous evidence supports classification. Latest totals: 68 findings, 75 component dependencies, 119 relationship entries, 30 cross-work-package groups, 771 field dictionary rows and 43 acceptance scenarios; 90 fields remain unclassified. No runtime or data changes were made.


## PMO snapshot design-closure tranche — 2026-12-13

Source review confirmed financial completeness semantics: the nullable sum returns unavailable for a successful empty ledger, missing per-Project rows, or any blank/invalid/negative contributing amount; Budget_Variance requires both Budget and Actual. The design distinguishes these cases from true zero and from restricted/missing/inaccessible/read_error sources. Global escalation aggregation also admits blank-Project_ID rows and counts them as open, so they cannot contribute to a scoped snapshot. Added PMS-REP-009 / DEP-080 / XWP-031 / TST-REP-008. Documented a proposed immutable, versioned contributor manifest with canonical sorted Project_IDs and a verifiable hash, plus evidence tiers for read-only historical reconciliation. The non-archived portfolio profile remains a technical recommendation pending approval. Latest totals: 69 findings, 76 component dependencies, 119 relationship entries, 31 cross-WP groups, 771 dictionary rows and 44 acceptance scenarios; 90 fields remain unclassified. No runtime or live data changes were made.

## Authoritative current control totals — 2026-12-13

This section supersedes earlier historical checkpoint totals recorded above. Current register counts were re-fetched and counted from the latest branch files:

- Audit findings: **70**
- Component dependencies: **77**
- Relationship entries: **119**
- Cross-work-package dependency groups: **32**
- Field dictionary rows: **771**, of which **70 remain unclassified**
- Acceptance scenarios: **45**
- Work package state: WP-01/02/03/05/06 **AUDITING**; WP-04/07/08 **NOT_STARTED**.

Latest PMO reporting audit coverage is EVM_AND_PMO_REPORTING_AUDIT.md sections 14–18. Section 18 revalidates the existing PMS-SCH-022 EVM source-array member-reconciliation gap; no duplicate finding was added. PMS-REP-009 addresses blank-Project_ID escalation rows counted by global portfolio readers. The historical snapshot reconciliation design confirms capture audit after-images can corroborate snapshot payloads but do not prove contributor Project membership or metric/source completeness. No live PMO_Snapshots or Audit_Logs rows were read. No implementation or deployment readiness is claimed; binding zero-cost, historical-preservation, TEST-before-production and explicit-production-authorization controls remain in force.

## Field dictionary checkpoint — 2026-12-13

Eleven additional fields were source-reviewed and classified in FIELD_DICTIONARY_BASELINE.csv: seven Audit_Logs fields and four Projects metadata fields. The 771-field dictionary now has **70 unclassified fields**. The review did not inspect historical stored values or change application code/data.

## Security decision reconciliation checkpoint — 2026-12-13

USER_IDENTITY_AND_PERMISSION_AUDIT.md section 7 revalidates PMS-SEC-001/003/004/009/010 against DEC-008/009. The remaining source gaps are: hard-coded non-Administrator action ceilings; separate hard-coded page-access map; duplicate permission identities resolved last-row-wins; and global/blank PMO snapshot rows exposed to privileged management readers rather than trusted global viewers only. These are existing findings, not new duplicates. DEC-008 global Administrator trust remains a system invariant; DEC-009 requires configurable grants for ordinary roles while retaining independently justified assignment, ownership, approval and archive safeguards. No source/runtime or data changes were made.

## Main WBS field-review checkpoint — 2026-12-13

Four Main_WBS metadata fields were source-reviewed and classified; Record_Revision and Updated_At remain unclassified pending evidence. The 771-field dictionary now has **75 unclassified fields**. No live WBS data or application code was changed.
 
## Activity field-review checkpoint — 2026-12-13

Five Activity progress/schedule metadata fields were source-reviewed. The schedule variance helper maps missing or invalid date inputs to zero; this caveat is documented in the dictionary and reporting audit. The 771-field dictionary now has **70 unclassified fields**.

## Activity schedule variance availability audit checkpoint — 2026-12-13

A full scan of the 16 root application source files and targeted consumer inspection confirmed that `calculateScheduleVarianceDays_` returns numeric zero when baseline or selected reference finish is missing/invalid. `apiSaveActivity` and `apiQuickUpdateGanttActivity` persist this result; `index.html` and `Presentation.html` display it as `0d`, and the hierarchical WBS export includes the numeric value. This masks unavailable variance as genuine zero and is distinct from PMS-SCH-016's permissive input-date validation. Added PMS-SCH-032, DEP-081, XWP-032 and TST-SCH-007. The future contract must distinguish unavailable from zero across writers and consumers; historical values remain untouched. Current totals: **70 findings, 77 component dependencies, 119 relationship entries, 32 cross-work-package groups, 771 field dictionary rows (70 unclassified) and 45 acceptance scenarios**. Source audit only; no runtime, TEST or production data changes.


## EVM source-array provenance revalidation checkpoint — 2026-12-13

The EVM source review revalidated PMS-SCH-022 / DEP-052 / XWP-010 / XWP-011 / TST-REF-012. The calculation writer stores cumulative approved EV and AC source ID arrays after scoped count/total checks; the latest reader parses only the EV array shape, does not validate its members, does not parse the AC array and sets `earnedValueSourceComplete=true` without member-level proof. The source ID uniqueness helper is scoped to the rows passed, not proven table-wide. Section 18 of EVM_AND_PMO_REPORTING_AUDIT.md records the exact reader/writer contract and test implications. No duplicate finding, runtime change or data access was made.


## Execution field classification tranche — 2026-12-13

Thirteen additional fields were classified from the existing source writers/readers for the canonical Task, Sub-Task and Quality Acceptance entities (source terminology only): archive flags, creation/update timestamps, reported planned/actual progress inputs, progress-source initialization flags and acceptance event timestamp. The review traced the execution child normalizer and hierarchy progress calculator, including 0–100 validation and legacy fallback behavior. `FIELD_DICTIONARY_BASELINE.csv` remains 771 rows, now with **57 UNCLASSIFIED**. This is source-review metadata only; no stored values or runtime data were inspected or changed. The canonical type labels describe API/domain semantics, not proof of native spreadsheet cell types.


## API idempotency ledger field classification tranche — 2026-12-13

Seven `API_Request_Ledger` fields were source-reviewed against the durable idempotency state machine: endpoint name, canonical-payload SHA-256 fingerprint, serialized replay response, reservation/update/expiry timestamps and optional failure diagnostic. The audit also verified exact header parity, reservation/state after-image read-back and duplicate/missing Request_ID/Scope_Key blocking. The field dictionary remains 771 rows, with **50 UNCLASSIFIED**. No live ledger rows or stored values were inspected; no runtime/data changes.


## Authoritative register refresh — 2026-12-13 (branch census)

The latest fetched `modernization/control-baseline` branch census supersedes earlier checkpoint counts: **72** master audit findings, **79** component dependencies, **119** relationship entries, **33** cross-work-package dependency groups, **771** field dictionary rows (**14 UNCLASSIFIED**, 199 PARTIAL_EVIDENCE) and **47** acceptance scenarios. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. The latest source tranche reviewed Quality lifecycle/identity/timestamp contracts and created no new finding. These are audit/control records, not implemented fixes or passing tests. No live data, TEST or production resources were accessed and no runtime/schema/database binding changes were made. All binding decisions and environment restrictions remain unchanged.


## Authoritative current source-audit checkpoint — 2026-12-13

The latest verified branch checkpoint includes a source-only field-contract tranche for Progress_Updates and structured Change Set metadata. The 771-row field dictionary now contains 561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE and 5 UNCLASSIFIED rows. The nine updated fields are Progress_Updates.Log_ID, Approval_Status and Notes, plus Record_Revision and Updated_At for Main_WBS, Activities_Schedule and Risks. The six Change Set metadata rows remain partial because creation/default and complete cross-writer semantics are not established. Remaining unclassified fields are System_Settings.Setting_Key/Setting_Value and Quality_NCR.Containment_Status/Root_Cause/Disposition.

The branch register census remains 72 audit findings, 79 component dependencies, 119 relationship entries, 33 cross-work-package groups and 47 acceptance scenarios. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. These are open audit/control records, not implemented fixes or passed tests. The next audit focus is the 47-table typed FK/consumer census and row-level import preflight, followed by PMS-SCH-022 EVM source-array member reconciliation and DEC-008/009 permission page/action reconciliation. No live data, TEST or production resource was accessed; no runtime/schema/database binding changes were made. Zero-cost, historical-preservation, TEST-before-production and explicit-production-authorization controls remain binding.


## EVM provenance acceptance refinement — 2026-12-13

Existing PMS-SCH-022 / DEP-052 / XWP-010 / XWP-011 remain the governing records. TST-REF-012 was strengthened to cover both immutable EV and Actual Cost source arrays independently and together, with member-type, blank/duplicate, table-wide duplicate, missing/foreign, baseline ID/revision, cumulative-period, approval-state and historical-immutability cases. The scenario remains NOT_STARTED; no implementation or test pass is claimed. Register totals and field dictionary totals are unchanged: 72 findings, 79 dependencies, 119 relationships, 33 cross-WP groups, 47 acceptance scenarios and 771 dictionary rows (561 verified, 205 partial, 5 unclassified). No runtime or data access/change occurred.


## Database import preflight audit checkpoint — 2026-12-13

The source-only import audit is recorded in `DATABASE_IMPORT_PREFLIGHT_AUDIT.md`. Current `apiImportDatabaseFromGoogleSheet` validates certain populated-tab coverage and matching headers, sanitizes formula-leading text, checks source-file stability, backs up the bound master and attempts rollback on exceptions. It does not perform full row-level preflight across keys, typed FKs, Project ownership, hierarchy, polymorphic edges, JSON provenance, calendar history or journals, and it does not read back/reconcile successful writes. The endpoint targets `getMasterSpreadsheet_()` without a mandatory isolated TEST destination gate. These are already represented by PMS-MIG-002/PMS-MIG-003 and related dependency records; no duplicate finding was created. Existing TST-REF-003 has been expanded and remains NOT_STARTED. No code/runtime/manifest/database/data changes or TEST/production access occurred. Zero-cost and historical-preservation controls remain binding.


## Corrected current register census — 2026-12-13

A fresh row count after the import-preflight updates confirms: **72** audit findings, **79** component dependencies, **119** relationship entries, **34** cross-work-package dependency groups, **47** acceptance scenarios and **771** field dictionary rows (**561** VERIFIED_SOURCE_REVIEW, **205** PARTIAL_EVIDENCE, **5** UNCLASSIFIED). This supersedes the immediately preceding checkpoint's cross-work-package count of 33; the actual current register has 34 data rows. WP-01/02/03/05/06 remain AUDITING and WP-04/07/08 remain NOT_STARTED.


## Historical audit branch authority and reconciliation

`audit/repository-review` is retained as the historical read-only audit/documentation branch defined by its own branching record. `modernization/control-baseline` remains the sole authoritative programme-control branch. The branches are substantially diverged (509 commits ahead / 421 behind in the comparison), so no blind merge, cherry-pick or branch deletion is permitted. The initial historical findings/document crosswalk is maintained in `AUDIT_BRANCH_RECONCILIATION.md`; historical findings are not copied into the master register until source revalidation and semantic deduplication are complete. Initial crosswalk found eight reused IDs with different root causes (collisions) and 57 historical IDs absent under the same identifier; no semantic match is yet confirmed. No change to binding decisions, implementation authority, TEST gates or production restrictions results from this reconciliation.

## Migration and reset safety source checkpoint — 2026-12-13

Current source review confirms two additional environment/authorization controls are required before implementation readiness: PMS-SEC-011 (public migration wrapper outside the API authentication guard) and PMS-MIG-004 (Start Fresh lacks an isolated TEST target guard). Supporting records: DEP-082/083, XWP-033/034, TST-SEC-006 and TST-MIG-005. The migration wrapper targets the master database without internal authorization; Start Fresh is authenticated and Administrator-restricted but targets the master database without checking a distinct configured TEST target. Both are source-established only; no function was invoked, no Script Properties or bindings were inspected, and no code or data was changed. DEC-006 remains binding. No production mutation is authorized.

Latest control-register totals after this tranche: 72 findings, 79 component dependencies, 119 relationship entries, 34 cross-work-package groups, 47 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). Work package states remain WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED.

## Client presentation bearer-token authorization checkpoint — 2026-12-13

PMS-SEC-012 is now recorded for the Project View-only disclosure of public client-deck bearer credentials by apiGetPresentationScopeOptions. It is separate from PMS-SEC-008's revocation/expiry lifecycle issue. Supporting controls: DEP-084, XWP-035 and TST-SEC-007 (NOT_STARTED). No runtime or data changes were made; DEC-008/009 remain binding.

Latest verified totals: 73 findings, 80 component dependencies, 119 relationship entries, 35 cross-work-package groups, 48 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). Work package states unchanged.

## Historical PMO snapshot authorization crosswalk checkpoint — 2026-12-13

Historical PMS-SEC-001 is confirmed as the same root cause as current PMS-SEC-010. The source reader returns blank/PORTFOLIO snapshots to privileged management users without verifying trusted global-viewer status; project-labelled snapshots remain assignment-filtered. No duplicate finding was added. Existing PMS-SEC-010 / XWP-025 / TST-SEC-005 govern remediation. No historical PMO_Snapshots/Audit_Logs rows were accessed, and no runtime/data changes occurred. Register totals are unchanged at 73 findings, 80 dependencies, 119 relationships, 35 cross-WP groups, 48 acceptance scenarios and 771 dictionary rows (561 verified, 205 partial, 5 unclassified).

## API response-schema coverage checkpoint — 2026-12-13

PMS-API-002 is confirmed: 107 private allowlisted endpoints have request-schema coverage, but eight lack endpoint-specific response schemas and validateApiV2Response_ silently skips those endpoints. Added DEP-085, XWP-036 and TST-API-001 (NOT_STARTED). Google sign-in response design must preserve legacy failure results before adding a schema. Historical PMS-API-003 remains a conditional control-flow risk; no currently reachable private mutation returning a schema-covered legacy failure object was identified. No endpoint was invoked and no runtime/data changes occurred.

Verified register totals after this tranche: 74 findings, 81 component dependencies, 119 relationship entries, 36 cross-work-package dependency groups, 49 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED.


## API object-schema key and alias parity checkpoint — 2026-12-13

Historical PMS-API-001 is confirmed as a distinct current-source request-contract gap. API_V2_OBJECT_SCHEMAS_ contains duplicate definitions for apiSaveChangeRequest and apiRecordChangeApproval; the latter's effective definition omits the writer-supported lower-case status alias, bypassing nested schema type validation for that alias. The writer still enforces its approval status domain. The apiSaveChangeRequest effective schema retains the writer-supported supportingDocumentIds alias, so no equivalent lost alias was confirmed for that endpoint. PMS-SCH-025 remains separate (field-dictionary evidence attribution). Added PMS-API-001, DEP-086, XWP-037 and TST-API-002 (NOT_STARTED). No runtime or data changes occurred.

## PMO digest dispatch idempotency checkpoint — 2026-12-13

Historical PMS-API-004 is confirmed: manual digest email dispatch is not included in the durable API mutation idempotency allowlist, and scheduled digest dispatch has no durable per-send identity or sent-state guard. Added PMS-API-004, DEP-087, XWP-038 and TST-API-003 (NOT_STARTED). The future design must account for ambiguous provider acceptance and avoid automatic retries that can duplicate an email; no exactly-once guarantee is assumed. Zero-cost policy remains binding; no email, trigger, Script Property or runtime path was exercised.

## Authoritative register census after API idempotency reconciliation — 2026-12-13

Freshly fetched current-branch register counts after recording PMS-API-001 and PMS-API-004: **76 audit findings**, **83 component dependencies**, **119 relationship entries**, **38 cross-work-package dependency groups**, **51 acceptance scenarios**, and **771 field dictionary rows** (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. TST-API-001, TST-API-002 and TST-API-003 remain NOT_STARTED. This census supersedes prior checkpoint totals; no test execution, implementation closure or deployment readiness is claimed.

## Archive Boolean validation checkpoint — 2026-12-13

Historical archive Boolean validation is confirmed as a direct/legacy RPC boundary gap. API v2 request schemas and apiDispatchV2 enforce Boolean archiveFlag values for apiArchiveProject, apiSetWbsRecordArchived and apiArchiveExecutionRecord, but direct authenticated wrappers and legacy apiDispatch bypass request-schema validation. The writers use JavaScript truthiness, so a direct string FALSE argument is treated as true. Added PMS-API-006, DEP-088, XWP-039 and TST-API-004 (NOT_STARTED). Historical PMS-API-005 remains open as the broader mutation-exception inventory. No endpoint or archive row was accessed or modified; no code/runtime changes occurred.

## Authoritative register census after archive Boolean audit — 2026-12-13

Freshly fetched current-branch register totals after adding PMS-API-006: **77 audit findings**, **84 component dependencies**, **119 relationship entries**, **39 cross-work-package dependency groups**, **52 acceptance scenarios** and **771 field dictionary rows** (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. TST-API-001/002/003/004 remain NOT_STARTED. This census supersedes prior counts. No test execution, runtime remediation or deployment readiness is claimed.

## API Boolean mutation-boundary scope refinement — 2026-12-13

PMS-API-006 now covers four affected writers: apiArchiveProject, apiSetWbsRecordArchived, apiArchiveExecutionRecord and apiReviewProgressLog. The first three use archiveFlag truthiness; apiReviewProgressLog uses applyToSchedule truthiness and can synchronize an approved Progress Log to its linked Activity when a direct/legacy caller supplies string FALSE. Reviewed neighboring Boolean writers have local exact-type/exact-true checks. DEP-088, XWP-039 and TST-API-004 were expanded accordingly. Historical PMS-API-005 remains open pending complete behavior-based classification across mutation endpoints.

## Workflow status enum audit checkpoint — 2026-12-13

PMS-API-007 confirms backend enum validation gaps in Procurement Delivery_Status, Financial Monitoring Financial_Status and Team_Workload Assignment_Status. The UI offers closed option lists, but the corresponding backend writers persist arbitrary trimmed strings and API v2 object contracts do not validate nested enum values. Added DEP-089, XWP-040 and TST-API-005 (NOT_STARTED). Preserve each workflow's separate vocabulary under DEC-011 and retain unknown historical values pending review; no bulk normalization is authorized.

## Authoritative register census after workflow enum audit — 2026-12-13

Fresh current-branch counts after PMS-API-007: **78 audit findings**, **85 component dependencies**, **119 relationship entries**, **40 cross-work-package dependency groups**, **53 acceptance scenarios** and **771 field dictionary rows** (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. TST-API-001 through TST-API-005 remain NOT_STARTED. This supersedes prior totals; no test execution or implementation closure is claimed.

## Team Workload numeric range checkpoint — 2026-12-13

PMS-DATA-009 confirms the UI's 0–200 per-assignment Workload_Allocation_Pct bound is not enforced by the backend writer, which checks only finite/non-negative values. The cross-project aggregate >100 over-allocation indicator is a separate diagnostic and must remain uncapped. Added DEP-090, XWP-041 and TST-API-006 (NOT_STARTED). No historical workload rows were read or changed.

## Authoritative register census after Team Workload numeric audit — 2026-12-13

Fresh current-branch counts after PMS-DATA-009: **79 audit findings**, **86 component dependencies**, **119 relationship entries**, **41 cross-work-package dependency groups**, **54 acceptance scenarios** and **771 field dictionary rows** (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. TST-API-001 through TST-API-006 remain NOT_STARTED. This supersedes prior counts; no tests or implementation were executed.

## Historical Team Workload identity reconciliation — 2026-12-13

Historical PMS-WKR-002 is confirmed against current Code.gs: the directory groups by Employee_Name, while project reference names use Employee_ID and the workload roll-up, Executive Dashboard and PMO digest fall back from Employee_ID to Employee_Name. This can merge same-name people or split one person with conflicting IDs, corrupting utilization/over-allocation results. Added PMS-WKR-002, DEP-091, XWP-042 and TST-WKR-001 (NOT_STARTED). Employee_Name is display-only; define an immutable internal/external resource identity and do not infer Employee_ID equals Users.User_ID. No live identity/workload rows were read or changed.

## Authoritative register census after Team Workload identity reconciliation — 2026-12-13

Fresh current-branch totals after PMS-WKR-002: **80 audit findings**, **87 component dependencies**, **119 relationship entries**, **42 cross-work-package dependency groups**, **55 acceptance scenarios** and **771 field dictionary rows** (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. TST-API-001 through TST-API-006 and TST-WKR-001 remain NOT_STARTED. This supersedes prior counts; no tests or implementation were executed.

## Procurement, weekly report and meeting contract checkpoint — 2026-12-13

Current authoritative registers after this tranche: 86 audit findings, 93 component dependencies, 48 cross-work-package dependency groups, 61 acceptance scenarios and 771 field dictionary rows. Added PMS-PROC-001 (explicit Procurement Total_Cost arithmetic mismatch), PMS-WKR-001 (weekly period and original submission attribution), and PMS-MTG-001 (unbounded generic meeting nested JSON/narrative). Added DEP-092–094, XWP-043–045 and TST-PROC-001/TST-WKR-002/TST-MTG-001; all new tests are NOT_STARTED. Financial Monitoring arithmetic policy remains unresolved without a new finding: currency, precision, rounding, blank/missing/invalid and upper-bound semantics require an approved canonical contract. No runtime or data changes occurred. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. Production untouched.

## Numeric coercion and overflow audit — first-pass checkpoint — 2026-12-13

- Current UI inputs for Procurement Quantity, Unit_Cost, Total_Cost and Financial Monitoring Budget_Amount, Committed_Amount and Actual_Spend set min=0 and decimal steps but no maximum. Backend numeric helper `nullableNonNegativeNumber_()` accepts any finite non-negative JavaScript Number; the actual monetary/quantity upper bounds and decimal precision therefore remain unspecified.
- Financial Monitoring project/portfolio aggregate helper `sumNullableNonNegativeField_()` explicitly returns unavailable when the running sum becomes non-finite. Do not remove this fail-closed behavior.
- Procurement reader derives a line value from Quantity × Unit_Cost only when Total_Cost is blank and checks that fallback product is finite. The writer's blank-total calculation rounds with `Number((qty * unitCost).toFixed(2))` without an explicit finite-product check; project summary then reduces chosen line values without a finite aggregate guard before rounding. These are included in PMS-PROC-001's overflow and consumer-parity verification, but maximum values/precision must be defined before a production rule is proposed.
- EVM uses `evmMoney_()` to reject non-finite/negative inputs. Baseline period totals are compared with finite BAC; EV/AC period totals are reconciled against finite declared control totals. This provides fail-closed reconciliation in those paths. CPI/SPI/forecast divisions still have no explicit finite-result guard; extreme-value ratio behavior remains a test target, not a confirmed live defect.
- No separate Financial Monitoring/EVM finding is added in this pass. Currency basis, unit semantics, precision, rounding, blank/missing/invalid distinctions and maximum-value policy remain canonical-contract work; do not invent arbitrary caps or currency conversions, and do not impose committed/actual <= budget without a business decision.
- Static source review only; no test fixtures were executed against Apps Script, no spreadsheet data was accessed, and no runtime or historical data was changed. Existing register counts remain 86 findings, 93 dependencies, 48 cross-WP groups, 61 acceptance scenarios and 771 field dictionary rows.

## Exact next numeric-audit actions

1. Complete cross-consumer trace for Procurement and Financial Monitoring values through Executive Dashboard, PMO snapshots/alerts, EVM links and CSV exports; explicitly distinguish source precision from display rounding.
2. Verify EVM ratio/result finiteness and source-array provenance against historical Document 145; determine whether any extreme numeric case is a distinct finding or already covered by a canonical bound requirement.
3. Reconcile currency inheritance and Project currency consistency before proposing any monetary conversion or maximum.

## Current control reconciliation — 2026-12-14

This checkpoint supersedes earlier historical register totals in this document. Current records on `modernization/control-baseline` show:

- **89** audit findings.
- **97** component dependencies.
- **122** relationship entries.
- **52** cross-work-package dependency groups.
- **65** acceptance scenarios.
- **771** field dictionary rows, with **5 UNCLASSIFIED** fields retained pending source evidence.
- WP-01/02/03/05/06 remain **AUDITING**; WP-04/07/08 remain **NOT_STARTED**.
- Programme remains **AUDIT / PREPARATION — NOT READY FOR IMPLEMENTATION OR DEPLOYMENT**.

The 2026-12-14 source reviews added PMS-REP-010 / DEP-099 / XWP-050 / TST-REP-009 for the Audit_Logs module/reason display mismatch, and DEP-100 / XWP-051 to track DEC-008/009 page/action gate reconciliation. Existing PMS-NUM-001 / DEP-095 / TST-NUM-001 and PMS-PROC-001 / DEP-092 / TST-PROC-001 were expanded with current-source overflow evidence. PMS-SEC-014 / DEP-101 / XWP-052 / TST-SEC-009 records the archived Project ordinary-update bypass through Projects.edit. No binding decision changed. DEC-001 through DEC-012 remain as recorded in DECISION_LOG.md.

### Branch preservation note

`audit/repository-review` remains a separate historical review branch. Its current comparison with `modernization/control-baseline` shows a divergent history and documentation-only differences under `docs/audit/`; no application source-file differences were present in that comparison. Preserve its review records and reconcile useful findings selectively. Do not merge the branch wholesale or treat it as the active programme control baseline.


## DEC-013 — Separate lifecycle permissions

Archive and Restore are distinct configurable actions, not implicit privileges of ordinary Edit.

- Project lifecycle: `Projects.archive` and `Projects.restore`.
- Hierarchy lifecycle: `WBS_Structure.archive` and `WBS_Structure.restore` for Module, Activity, Task and Sub-Task records.
- `Edit` remains limited to ordinary field updates. An archived Project is read-only for ordinary metadata updates; the archived-Project exception in the authorization layer must be narrowed to the authorized restore path.
- The canonical permission action vocabulary, role-permission data contract, backend guards, UI controls and acceptance tests must all expose the same lifecycle actions.
- Existing Edit grants must not be silently copied to Archive or Restore. Any initial role mapping must be explicit, reviewed and validated in isolated TEST.
- Preserve independent Project assignment, ownership, active-Project, hierarchy/ancestry, parent-child dependency, historical progress/quality reference and audit controls. Permission grants do not override these safeguards.
- Archive visibility remains a separate read-access question; Restore authority does not grant blanket access to archived records.

This is a binding design decision, not implementation authorization. No application source, live permission configuration, spreadsheet data, TEST or production resource is changed by recording it.

## PMO permission UI parity source pass — 2026-12-14

The PMO permission matrix audit now includes a source-to-consumer pass confirming matching PMO endpoint call paths in both `index.html` and `Presentation.html` for alerts, schedule risk, digest build/dispatch, digest schedule, escalations, snapshots/templates, cross-module work, system readiness and Client Presentations. The endpoint/resource/action recommendations remain proposals; this does not verify effective permission-based UI visibility or authorize implementation. See `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` section 6. Source hashes and the endpoint/UI coverage are recorded there.


## Seven-role resource/action coverage audit — 2026-12-14

Created `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` after reconciling `Security.gs` source-defined roles, 27 current resource keys, seven action verbs and the seven role ceilings. The artifact records the exact current ceiling patterns for all seven roles and distinguishes those source ceilings from any approved target grants. It also classifies the PMO candidate resources/actions as proposals only, records DEC-013 Archive/Restore as separate required actions absent from the current schema, and extends the deterministic deny-by-default coverage-report contract. No role mapping, registry, schema, source code or permission data was changed. No live spreadsheet was read and no tests/preflight were run.


## DEC-008/009 endpoint and page-gate reconciliation — 2026-12-14

Extended `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` with a source-backed first pass over the fixed PMO privileged-role guard, WBS `canManageWbs` capability and the independent role-derived page-access map. The four-role PMO allowlist and role-derived WBS/page visibility are additional policy layers beyond effective permission rows; Project assignment and trusted-Administrator safeguards remain independent invariants. The audit is a partial endpoint/page-gate pass, not complete resource/action closure. No source or permission data changed; no tests/live data access occurred.


## High-risk endpoint authorization reconciliation — 2026-12-14

Extended `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 9 with source-confirmed endpoint details: Project Archive/Restore still share `Projects.edit`, the archived-Project write exception also leaves ordinary `apiUpdateProject` enabled, WBS Archive/Restore still share `WBS_Structure.edit` plus a fixed privileged-role guard, Portfolio CSV checks `Projects.export`, PMO snapshot/escalation paths rely on broad Projects grants without proving source-module View coverage, and Procurement/Financial writer/deleter call sites retain legacy aliases resolved by `assertPermission_()`. These are reconciliations of existing findings DEC-013 / PMS-SEC-014 / DEP-101 / DEP-100 and related PMO dependencies, not duplicate findings or new decisions. No source, schema or live permission data changed; no tests or preflight were run.


## Direct backend permission-call inventory — 2026-12-14

The role/resource/action audit now records a static inventory of 67 direct `assertPermission_()` call sites across 56 enclosing `Code.gs` functions, plus positive source-module View filtering patterns in the Project Overview, Portfolio, Executive Dashboard, Project Controls and registry readers. This is syntactic backend inventory only; helper/indirect guards, API v2 replay, full endpoint side effects and both-template consumer parity remain open. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 10. No source, schema or live permission data changed; no tests/preflight were run.

## Project Controls registry authorization consumer pass — 2026-12-14

The DEC-008/009 audit reconciled all seven `CONTROLS_REGISTRY_CONFIG` keys with the shared registry View/Create/Edit/Delete endpoints and the target `index.html` permission-driven controls. Registry WBS reference choices separately require `WBS_Schedule.view`; composite Project Controls inputs are filtered by source-module View grants. The generic registry response includes an unused `approve` flag, while approval transitions require separate Governance endpoint classification. User confirmed `Presentation.html` has no intended use and authorized its removal during the later cleanup stage; it remains a removal candidate until the full reference/dependency census is completed. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 11 and `SESSION_HANDOFF.md`. No source/schema/permission data or runtime resources changed; no tests/preflight were run.

## Governance transition authorization endpoint pass — 2026-12-14

The DEC-008/009 audit classified 20 Governance endpoints and confirmed direct call references from target `index.html`. Current semantics distinguish create/edit/approve across Meeting Management, Change Management, Approvals, Action Register, Document Control and Quality Management. Independent Project assignment checks remain in each endpoint; final decision/closure transitions and effective-grant UI visibility still require control-level reconciliation. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 12. No source/schema/permission data or runtime resources changed; no tests/preflight were run.

## Governance UI action-gate mismatch — 2026-12-14

The DEC-008/009 source-to-consumer audit confirmed that `index.html` gates multi-action Governance form groups using Create only. Edit/Approve transition controls are therefore visible to Create-only users and hidden from Edit/Approve-only users across Change Management, Action Register, Meetings, Document Control and Quality Management. Backend checks still enforce the required action; no bypass was demonstrated. Existing DEP-100 / XWP-051 were extended rather than adding a duplicate finding. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 12.5. No source/schema/permission data changed and no tests/preflight were run.

## Target UI action-gate census — Project Register, WBS and exports — 2026-12-14

The DEC-008/009 target UI census confirmed action visibility mismatches in Project Register, WBS Structure/Activity and module report Export. Project Register controls are not bound to Projects action grants; WBS Structure controls rely on role-only `canManageWbs`; the Activity panel is Create-only despite Edit actions; WBS Restore is not discoverable; report Export visibility is tab-based; and navigation uses a separate fixed role page map rather than effective module View. Backend authorization checks remain in place; no bypass was demonstrated. Existing PMS-SEC-003 / PMS-SEC-014 / DEP-100 / DEP-101 were extended. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 13. No source/schema/permission/live data changes and no tests/preflight.

## API v2 completed replay authorization gap — 2026-12-14

The DEC-008/009 backend coverage review reconfirmed PMS-SEC-013 in `Security.gs`: completed idempotent requests return the stored response before current endpoint resource/action and Project-assignment checks. Authentication and payload fingerprint validation do not reauthorize the cached response. The target correction must be side-effect-free, endpoint/action/Project-specific and must not re-execute the mutation. Preserve existing ledger integrity, actor/endpoint/Project/key/payload binding and indeterminate recovery. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 14. No API dispatch, ledger access, source/schema/permission changes or tests/preflight occurred.

## Composite reader and export source authorization — 2026-12-14

The DEC-008/009 backend audit retained positive source-module View filtering in the major composite readers and identified two cross-resource gaps: Procurement/Financial reader exposes MAIN_WBS reference labels without WBS_Schedule.view; schedule CSV includes Milestones and Deliverables under WBS_Schedule.export alone. The idempotency crosswalk also found apiArchiveExecutionRecord omits its third positional Project_ID from scope derivation. Registered PMS-SEC-015, PMS-SEC-016 and PMS-API-008, with DEP-103 through DEP-105. Existing PMS-SEC-013 remains the separate completed-replay reauthorization defect. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` sections 14–15. No API/export/ledger access, source/schema/permission/live data changes or tests/preflight.

## Team Workload reference metadata authorization — 2026-12-14

Additional composite-reader review found `apiGetTeamWorkloadData()` returns WBS Module IDs/names without WBS_Schedule.view and Project_Name labels without Projects.view, although the cross-Project workload rows themselves remain limited to assigned/global Projects and require Team_Workload.view. Updated PMS-SEC-015 and added PMS-SEC-017 / DEP-106; DEP-103 now covers both Procurement/Financial and Team Workload WBS reference lists. Positive per-source gating in Project Reference Names and Gantt readers is preserved. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` sections 15.5–15.6. Static review only; no endpoint/data access or source/schema/permission changes, no tests.

## EVM authorization crosswalk — 2026-12-14

Static review of all ten EVM endpoints confirms shared Financial_Monitoring action enforcement through `evmRequireProject_()`, Project assignment and active-Project checks, plus independent record/baseline/period/evidence integrity and submitter/approver segregation. EVM read/export remains within Financial_Monitoring source scope, and all EVM idempotent endpoints have explicit Project scope mapping. No new authorization finding. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 16. No endpoint/data access, source changes or tests.

## Current audit register census — 2026-12-14

Read-back of the live registers on this branch confirms 93 unique audit finding IDs and 102 unique dependency IDs. Latest findings PMS-SEC-015/016/017 and PMS-API-008 and dependencies DEP-103 through DEP-106 are recorded. WP-01/02/03/05/06/07 remain AUDITING; WP-04/08 remain NOT_STARTED. This remains audit/preparation only; no implementation, acceptance testing, migration, deployment or Production work has been authorized.


## PMO authorization crosswalk checkpoint — 2026-12-14

Static review of PMO Alert Thresholds, Schedule Risk, unified digest, digest dispatch/trigger, escalation and snapshot endpoints is recorded in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 17. Positive per-source View and Project-scope checks were confirmed in composite alert/schedule/digest/candidate readers. Existing PMS-SEC-010 covers global/blank snapshot visibility; PMS-API-004 / DEP-087 cover duplicate digest dispatch; PMS-REP-005 through PMS-REP-009 cover snapshot and PMO read-state/scope integrity. Broad Projects View/Edit gates remain target permission-model gaps under the unapproved PMO resource/action matrix and DEP-100. Trusted-Administrator-only digest trigger configuration is a safeguard to preserve. No new finding/dependency was added. No runtime, source, schema, permission, spreadsheet, Script Property, trigger, TEST or Production state was changed or accessed; no tests/preflight were run.


## Authorization audit continuation checkpoint — 2026-12-14

The latest static authorization pass reviewed the non-idempotent privileged database/system endpoints and their dispatch/authentication boundary. Database backup, template creation, Start Fresh and import retain internal trusted-Administrator checks; destructive reset/import recheck authority under lock and use pre-operation safeguards. This does not satisfy TEST-target isolation. Existing DEP-082 and DEP-083 remain open. No new audit/dependency IDs were added. The exact continuation point and next endpoint groups are recorded in SESSION_HANDOFF.md; detailed evidence is in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 18. Programme remains AUDIT / PREPARATION and not ready for implementation or deployment. No application code, schema, permission, spreadsheet, TEST or Production resource was changed.


## User/role and Client Presentation authorization checkpoint — 2026-12-14

Static review of user/role administration and Client Presentation generation/public bearer-token lifecycle is recorded in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 19. User create/status operations use Users_Admin grants with transaction safeguards, while profile update/password reset/permanent deletion require trusted Administrator authority. Client Presentation generation is Project-scoped and uses Projects Edit; existing PMS-SEC-012 governs bearer-token exposure through View-scoped options, PMS-SEC-008 / DEP-072 governs missing revoke/expiry lifecycle, and PMS-SCH-031 / DEP-071 governs the database binding mismatch. No new finding/dependency was added. Current live register census is 93 unique nonblank findings and 102 unique dependencies. The earlier 94 count was corrected by a quote-aware CSV parse; four blank trailing records are not finding IDs. Programme remains AUDIT / PREPARATION, not ready for implementation or deployment. No application, account, permission, database, TEST or Production resource was changed.


## Report/export and UI lifecycle gate census — 2026-12-14

The report/export permission crosswalk, both-template UI action-gate census and database-transfer/public-deck routing review are recorded in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 20. Existing PMS-SEC-016 / DEP-104 governs the composite schedule export source-grant gap; PMS-SEC-003 governs cross-template UI/action-gate parity; PMS-REP-001 governs legacy export permission aliases; PMS-SEC-014 and DEC-013 govern Project lifecycle semantics; DEP-082/DEP-083 remain open for TEST isolation. The active `doGet()` serves `index.html` and `ClientDeck.html`; `Presentation.html` is a cleanup candidate only after a repository-wide reference/deployment scan. No new finding/dependency was added and no application source, data, grant, TEST or Production resource was changed. Programme remains AUDIT / PREPARATION and not ready for implementation/deployment.


## Approved source cleanup — Presentation.html removed — 2026-12-14

Root `Presentation.html` was removed under the user's prior explicit approval after a source-inventory-wide runtime reference scan found no include/template reference from the other inventoried source files. The active `doGet()` serves `index.html` and `ClientDeck.html`; ClientDeck remains required and was preserved. `SOURCE_INVENTORY.csv` now marks the old template `REMOVED_UNUSED` with historical counts and the removal reason. Historical audit references describe the pre-removal source state. No other application source, behavior, schema, permissions, data, TEST or Production resource was changed; no tests/deployment were run.


## Register census correction — 2026-12-14

At the pre-crosswalk read-back, `MASTER_AUDIT_REGISTER.csv` contained **93 unique nonblank finding IDs** and `DEPENDENCY_REGISTER.csv` contained **102 unique dependency IDs**. A quote-aware CSV parse identified four blank trailing records in the audit CSV; they were not findings. This was an earlier census and is superseded by the later post-crosswalk total of 102 findings / 112 dependencies / 53 XWP groups recorded below.


## Public role-permission bootstrap authorization finding — 2026-12-14

Static review identified public `initializeDefaultRolePermissions()` outside the private API allowlist/authentication wrapper; its active/effective-user equality check is not a reliable script-owner proof under the documented execute-as-user WebApp mode, and it calls a helper that can add Role_Permissions rows/fill blank flags without a dedicated audit event. Recorded as PMS-SEC-018 / DEP-107. PMS-SEC-001 (fail-closed permission resolution) and PMS-SEC-011 (public migration wrapper) remain distinct. Current register census is 94 unique nonblank findings and 103 unique dependencies. No initializer or live permission/Script Property/deployment/TEST/Production resource was accessed or changed; no tests or deployment were run.


## Duplicate Administrator bootstrap entry-point finding — 2026-12-14

Two public `initializeFirstAdministrator` functions with incompatible signatures and responsibilities are declared in `FreshDatabaseAdminBootstrap.gs` and `InitialSetup.gs`. Apps Script project files share a global scope; the active declaration cannot be established from repository metadata. Added PMS-SEC-019 / DEP-108. Resolve with unique private/editor-only entry points and one documented owner-verified bootstrap sequence. Current register census is 95 unique nonblank findings and 104 unique dependencies. No bootstrap, Script Property, deployment, permission, TEST or Production resource was accessed or changed.


## Public entry-point and indirect mutation-helper inventory — 2026-12-14

The public function/allowlist census and indirect mutation-helper disposition are recorded in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 24. The active `index.html` routes its only direct `google.script.run` call through `apiDispatchV2`; no direct UI call to unallowlisted helpers was found. PMS-SEC-018/DEP-107 and PMS-SEC-019/DEP-108 record the public permission seeder and duplicate first-Administrator bootstrap declaration. Change Set and EVM mutation helpers have source-level action/Project/source guards; PMS-API-004, PMS-API-006 and PMS-REP-001 remain open. Current register census is 95 unique nonblank findings and 104 unique dependencies. No additional finding was added; no application source, settings, data, grants, TEST or Production resource was changed.


## Governance/Quality UI action-gate and DEC-010 review — 2026-12-14

Active `index.html` review found the Meetings form visibility key maps to Quality_Management rather than Meeting_Management, and the single Create flag gates Edit/Approve forms; added evidence to PMS-SEC-003 / DEP-100. Governance/Quality forms are static inline panels rather than DEC-010 button-triggered drawers/popups; added PMS-UI-001 / DEP-109. Dedicated EVM mutation workflows are not surfaced in active index.html; only a read-only EVM summary is shown in Project Controls, remaining WP-07/WP-06 UI coverage. Current register census is 96 unique nonblank findings and 105 unique dependencies. No API/form/data/source/grant/TEST/Production action was executed or changed.


## Deliverables/Approvals approval-action authorization finding — 2026-12-14

PMS-SEC-020 / DEP-110 records that generic Project Controls create/edit can set final `Approval_Status` outcomes for Deliverables and Approvals without requiring the separate matching Approve action. This is distinct from PMS-GOV-007 validation and PMS-SEC-003 UI visibility. Current register census is 97 unique nonblank findings and 106 unique dependencies. No API, record, source, grant, TEST or Production resource was changed or accessed.


## Progress/Weekly and Project Controls UI action-gate review — 2026-12-14

PMS-SEC-003 now also records Progress/Weekly CSV export visibility that ignores returned Export flags and combined Create/Edit form visibility mismatches across Project Controls, Progress/Weekly, Team Workload and Procurement/Financial. Progress log approval endpoints independently enforce Progress.approve. PMS-UI-001 / DEP-109 now covers the inline forms across these workspaces as well as Governance/Quality, contrary to DEC-010. Register census remains 97 unique findings and 106 dependencies. No export/API/form/data/source/grant/TEST/Production action was executed or changed.


## WBS/Gantt and database-transfer UI gate census — 2026-12-14

PMS-SEC-003 now includes Project Overview/WBS/Gantt/Progress/Weekly client-side report/print/export paths that ignore separate Export grants, role-only WBS/execution Archive controls with no Restore path, and PMO Tools visibility of the Admin-only database-transfer modal to all users. The module report export endpoint correctly enforces Export; database-transfer backend guards remain trusted-Administrator-only. DEP-082/DEP-083 TEST isolation remains open. No new finding/dependency added; census remains 97 findings and 106 dependencies. No transfer, export, print, archive/restore, source, data, grant, TEST or Production action was executed or changed.


## WBS form action gates and Progress-to-schedule authorization — 2026-12-14

PMS-SEC-003 now includes WBS Module/Activity/Task/Sub-Task UI action mismatches; PMS-UI-001 / DEP-109 includes WBS forms requiring DEC-010 drawers. Added PMS-SEC-021 / DEP-111 because Progress approval can update linked Activity progress without explicit WBS_Schedule.edit; require Progress.approve plus WBS_Schedule.edit for schedule synchronization. Current census is 98 unique findings and 107 dependencies. No API/data/grant/source/TEST/Production resource was accessed or changed.


## WBS Archive/Restore backend action-gate finding — 2026-12-14

PMS-SEC-022 / DEP-112 records that Module/Activity and Task/Sub-Task lifecycle endpoints both use WBS_Structure.edit and a privileged-role gate for Archive and Restore, contrary to DEC-013's separate WBS_Structure.archive and WBS_Structure.restore actions. This is separate from PMS-SEC-003 UI controls and PMS-SEC-014 Project lifecycle. Current register census is 99 unique nonblank findings and 108 dependencies. No lifecycle API, source, grant, data, TEST or Production resource was accessed or changed.


## WBS Structure hard-coded role-ceiling cross-check — 2026-12-14

PMS-SEC-001 records that the existing source functions apiSaveMainWbs, apiSaveSubActivity and apiSaveTask require a hard-coded privileged-role check for source WBS_Structure Create/Edit, blocking otherwise Administrator-configured grants to other roles under DEC-009. These function names are source/migration references only; target API/entity names follow Project → Module → Activity → Task → Sub-Task. PMS-SEC-022 separately records Archive/Restore using Edit. No new finding/dependency was added; no source/grant/data/TEST/Production resource was changed.


## WP-02 canonical permission contract checkpoint — 2026-12-14

ROLE_PERMISSION_CONTRACT_AUDIT.md now cross-references the latest source findings and target implications. Current source has 27 resources, 7 roles, 7 actions and 10 Role_Permissions fields; Can_Archive/Can_Restore remain absent. PMS-SEC-001/003 and PMS-SEC-018–022/PMS-UI-001 cover resolver ceilings, UI parity, public bootstrap entry points, approval action gates, Progress-to-schedule sync and WBS lifecycle actions. The active Role Permissions Matrix remains read-only and hides Can_Import/Can_Export. Current register census is 99 unique findings and 108 dependencies. No source/schema/dictionary/permission row/grant/Script Property/TEST/Production resource was changed or accessed. Next tranche: WP-03 typed FK/consumer reconciliation.


## WP-03 EVM source-array provenance revalidation — 2026-12-14

Revalidated EVM snapshot EV/Actual Cost source arrays across writer, scoped validators, latest reader, Project Controls summary, raw EVM reader/export and generic import. Reader validates EV array shape only and does not parse Actual Cost array or resolve members; raw readers/export preserve arrays; import provenance preflight remains absent. Updated two relationship-register rows and corresponding dictionary evidence notes only; classifications/schema unchanged. Existing PMS-SCH-022 / DEP-052 / XWP-010 / XWP-011 / TST-REF-012 remain; no new finding/dependency. Five unclassified fields preserved. Census remains 99 findings / 108 dependencies. No live data, EVM endpoint, import/export, TEST or Production resource accessed or changed.


## WP-03 Quality relationship and field contract reconciliation — 2026-12-14

Quality relationships are now traced through writer, validator, reader, active UI, export, progress/EVM consumer and deletion guard. RELATIONSHIP_REGISTER.csv and source-proven FIELD_DICTIONARY_BASELINE.csv Quality rows were updated. Existing PMS-GOV-001/002/003/004, PMS-HIE-007 and PMS-MIG-002 remain; no new finding/dependency. Five unclassified dictionary fields were preserved. Current census remains 99 findings and 108 dependencies. No live data, endpoint, export, TEST or Production resource was accessed or changed.


## WP-03 User identity and approval-assignee email-change finding — 2026-12-14

PMS-GOV-011 / DEP-113 records that User email changes update Project_Assignments.User_Email but leave pending Change_Approvals.Assigned_To unchanged, causing pending approval assignment mismatch against the current ctx.email. Target contract: stable Assigned_To_User_ID and explicit audited pending reassignment or block email change; preserve completed snapshots. Current census: 100 unique findings and 109 dependencies. No live user, assignment or approval row accessed or changed.


## WP-03 Project Calendar/Assignment consumer reconciliation — 2026-12-14

Project Calendar catalog/assignment writers, history validator, effective reader, Gantt/CPM, baseline snapshot, active UI and schedule CSV consumers are reconciled in PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md. Relationship-register and field-dictionary rows updated with source-proven evidence. PMS-SCH-026 / DEP-059 / TST-REF-009 and PMS-SCH-029 remain; no new finding/dependency. Five unclassified fields preserved. Census remains 100 findings / 109 dependencies. No live calendar, assignment, baseline, endpoint, export, TEST or Production resource accessed or changed.


## WP-03 Change Set provenance and schema reconciliation — 2026-12-14

Change Set apply/reconcile writer, validator, journal, business pointers, Audit_Logs, UI and export consumers are reconciled. Five existing pointer-bearing domains are updated in relationship/dictionary evidence. Added PMS-API-009 / DEP-114: Document_Register and Quality_Inspections are enabled by ChangeSet.gs but lack Change_Set_ID/Change_Request_ID in the canonical schema; the writer stamps them and readback/rollback cannot verify. Add fields or disable these domains before writes. Existing PMS-GOV-008/DEP-069 and DEP-070 remain. Current census is 101 unique findings and 110 dependencies. No Change Set API, live row, approval, baseline, export, TEST or Production resource accessed or changed.

## WP-03 task assignee and actor-snapshot consumer reconciliation — 2026-12-14

Task assignee writer/UI/reader/export/deletion-guard trace and actor-snapshot crosswalk are recorded in USER_IDENTITY_AND_PERMISSION_AUDIT.md and ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md. Existing PMS-GOV-004/PMS-SCH-027 were expanded with the email-change/deletion-guard interaction; PMS-GOV-011 remains the pending Change Approval email-change finding. Actor fields are distinguished as live identity pairs, live assignee references, historical snapshots or polymorphic idempotency keys. Five unclassified fields preserved. Census remains 101 findings and 110 dependencies. No live rows or account actions accessed.

## WP-03 Audit Log and API_Request_Ledger consumer reconciliation — 2026-12-14

Audit_Logs writer/reader/UI trace and API_Request_Ledger lifecycle are recorded in ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md section 9. PMS-REP-010/TST-REP-009 now target active index.html only. API ledger retention is 90 days/batch 20; only expired COMPLETED/RESET_INVALIDATED rows are pruned; IN_PROGRESS/INDETERMINATE persist without an Admin recovery API/UI. Added DEP-115. Existing PMS-SEC-013/DEP-098, DEP-058 and PMS-API-008/DEP-105 remain. Current census is 101 unique findings and 111 unique dependencies. No live audit/ledger row or endpoint accessed.

## WP-03 Document Register and Change Request relationship consumer reconciliation — 2026-12-14

Document Register revision chain, Change Request evidence/baseline pairs, Change_Approvals and Change_Set_Journal request links are reconciled across writers, validators, readers, UI, export and deletion guards. Relationship-register and field-dictionary evidence updated. Existing PMS-SCH-024/DEP-055, PMS-MIG-002, PMS-API-001, PMS-GOV-010/DEP-097, PMS-DOC-001, PMS-GOV-005, PMS-GOV-011/DEP-113 and PMS-API-009/DEP-114 remain; no new finding/dependency. Five unclassified fields preserved. Census remains 101 findings and 111 dependencies. No live rows or Drive files accessed.

## WP-03 external/ancillary Project reference cross-check — 2026-12-14

Project Control Main_WBS references and Meeting Chair/Attendee identity semantics are reconciled in the relationship register and field dictionary. Existing PMS-GOV-007, PMS-REP-003, PMS-SEC-016 and PMS-GOV-009 remain; no new finding/dependency. Presentation.html is removed; active report consumers are index.html and PMO digest. Five unclassified fields preserved. Census remains 101 findings and 111 dependencies. No live rows or exports accessed.

## WP-03 external locator and scalar Project Control reference classification — 2026-12-14

Project Control WBS links, Repository_Links external URL semantics and Permit free-text requirements are reconciled in the relationship register and field dictionary. No Issues/Risks JSON source arrays exist in the current schema. Existing PMS-GOV-007/PMS-REP-003 remain; no new finding/dependency. Five unclassified fields preserved. Census remains 101 findings and 111 dependencies.

## WP-03 Project Control and WBS delete-safety matrix — 2026-12-14

Main_WBS/Activity delete helpers were compared against current live scalar relationships; all direct Main_WBS references in RELATIONSHIP_REGISTER and Activity dependencies/children/quality/EVM/Unified Action references are covered, with missing/inconsistent ownership blocking. Project Control child delete protections are documented in ANCILLARY_MODULE_REFERENCE_AUDIT.md section 14. No uncovered live WBS relationship or new finding/dependency identified. Five unclassified fields preserved. Census remains 101 findings and 111 dependencies. No live row or delete executed.

## WP-03 Project Control person-label field semantics — 2026-12-14

Five Project Control responsible-person fields are verified as optional string display labels, not User FKs. Field dictionary and actor audit updated. PMS-GOV-007 remains for backend requiredness/enum/date validation. Five unclassified fields preserved. Census remains 101 findings and 111 dependencies.

## WP-03 Project Control free-text field type closure — 2026-12-14

Six Project Control Remarks/Description fields verified as optional strings and updated in the field dictionary. PMS-GOV-007 remains for backend requiredness/enums/dates. Five UNCLASSIFIED fields preserved. Census remains 101 findings and 111 dependencies. No live rows accessed; no new finding/dependency.

## WP-03 hierarchy/progress/idempotency field type verification — 2026-12-14

Source-backed types/requiredness updated for Main_WBS hierarchy fields, actor snapshots, API_Request_Ledger identifiers and Progress_Updates attribution. PMS-SEC-007 expanded for caller-supplied Approved_By on non-Approved progress rows. Five UNCLASSIFIED fields preserved. Census remains 101 findings and 111 dependencies. No new finding/dependency.

## WP-03 field dictionary type/requiredness census closure — 2026-12-14

Activities_Schedule.Updated_By is verified as a system-generated string actor snapshot. The 771-field dictionary now has five intentionally UNCLASSIFIED fields and zero remaining UNCONFIRMED field types/requiredness outside those five. This is metadata verification only; WP-03 remains AUDITING and Gate 1 remains OPEN. No live rows or tests accessed.


## WP-03 acceptance traceability crosswalk — 2026-12-14

Created `WP03_ACCEPTANCE_TRACEABILITY.csv` (771 dictionary fields + 122 relationships) and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`. Formatting-only CSV repairs preserve all existing scenario IDs, wording and relationship semantics; acceptance register parses as 66 six-column scenarios and relationship register as 122 eight-column entries. Literal candidates: 25 direct / 189 ambiguous / 557 unmapped fields; 2 direct / 40 ambiguous / 80 unmapped relationships. All scenarios remain NOT_STARTED. Added PMS-TEST-001 / DEP-116 / XWP-053. Five UNCLASSIFIED fields remain unchanged. Current counts: 102 findings / 112 dependencies / 53 XWP / 122 relationships / 66 scenarios / 771 fields. WP-03 remains AUDITING and Gate 1 OPEN. No tests or runtime/data operations were executed.


## Current WP-03 acceptance traceability control — 2026-12-14

The acceptance traceability crosswalk now distinguishes literal candidate generation from semantic adjudication. `WP03_ACCEPTANCE_TRACEABILITY.csv` retains 893 source rows and original raw candidate classifications, with added semantic test IDs, false-positive associations, review statuses and rationale. All 771 field rows now link to TST-SCH-002 for structural header/runtime parity; 454 no-literal-match fields remain header-parity-only pending field-behavior review or documented N/A. Of 122 relationship rows, 121 have scenario links and Escalations.Owner_Email is documented N/A as optional contact metadata without a Users FK target. All 189 ambiguous field candidates and 40 ambiguous relationship candidates have dispositions; all 53 XWP groups have planned scenario mappings. The 25 direct field and 2 direct relationship candidates have been reviewed as literal matches but still require test-owner confirmation of expected-result/evidence completeness.

All 68 acceptance scenarios remain NOT_STARTED; Gate 1 remains OPEN. TST-REP-002 title/owner evidence, the legacy Tasks table Task/Sub-Task mapping, the TST-SEC-010 user-role registry scope, and XWP-009 writer-time Quality NCR ancestry remain open. XWP-015's originating work package remains unresolved. No application implementation, test execution, migration, TEST, or Production action was performed. Five UNCLASSIFIED dictionary fields remain unchanged.


## Latest acceptance scenario coverage — 2026-12-14

The acceptance register now contains 68 scenarios. TST-REF-014 covers event-time actor snapshot provenance/preservation; TST-SEC-011 covers Project assignment role snapshot and compatibility alias parity. TST-REF-007 was extended for PMO_Snapshots.Captured_By; TST-WKR-002 covers Weekly_Reports.Submitted_By; TST-MTG-001 covers Meeting Chair_Email and Attendees_JSON.

All 122 relationship rows are accounted for: 121 have acceptance scenario links and Escalations.Owner_Email is documented N/A as optional contact metadata without a Users FK target. All 771 dictionary fields link to TST-SCH-002 for structural header/runtime parity; 454 no-literal-match fields remain header-parity-only pending behavior review or N/A. XWP-053 maps all 68 scenarios. XWP-009 remains a partial coverage gap; XWP-015 originating WP remains unresolved. All 68 scenarios remain NOT_STARTED and Gate 1 remains OPEN.


## Current WP-03 field behavior review — 2026-12-14

The first staged review of the 454 header-parity-only fields added 38 behavior-specific field mappings: 22 account/credential/session fields to TST-SEC-012; seven Role_Permissions action flags plus Users.Role_ID to expanded TST-SEC-010; five Project_Assignments lifecycle/attribution fields to TST-REF-015; and three Audit_Logs actor/before-after fields to expanded TST-REP-009. **416 fields remain header-parity-only.** System_Settings.Setting_Key/Setting_Value remain UNCLASSIFIED; Audit_Logs.Audit_ID is not asserted unique pending key-contract evidence. TST-SEC-010 now explicitly includes Users.Role_Name/Role_ID registry parity, resolving that mapping-scope question. Acceptance register: 70 scenarios, all NOT_STARTED. Gate 1 remains OPEN; WP-03 remains AUDITING. No test, implementation, migration, TEST or Production operation was performed.


## Project master-record audit checkpoint — 2026-12-14

The WP-03 Project table field-behavior tranche reviewed all 27 `PROJECTS / Projects` fields against current source writers, request schemas, readers, UI/report consumers, progress roll-up and whole-database import boundary. All 27 dictionary rows are now VERIFIED_SOURCE_REVIEW. Added PMS-SCH-034 / DEP-118 for Project_Name clearing on update and PMS-SCH-035 / DEP-119 for unsupported Progress_Method values accepted by ordinary Project create/update although recalculation rejects them. TST-SCH-009 maps all 27 Project fields and remains NOT_STARTED. XWP-055 records cross-work-package Project master-record contract dependencies. Existing PMS-SCH-013, PMS-SEC-014, PMS-API-006, DEC-010 and DEC-013 were referenced without reopening binding decisions. Project Register's permanently visible entry form is carried into the DEC-010 WP-07 drawer refactor.

Verified unique control counts at this checkpoint: 105 audit findings; 115 component dependencies; 122 relationship rows; 55 cross-work-package groups; 72 acceptance scenarios; 771 dictionary fields. The WP-03 crosswalk has 409 field rows still labelled SCHEMA_HEADER_PARITY_ONLY. All 72 scenarios remain NOT_STARTED. WP-03 remains AUDITING; Gate 1 remains OPEN. Five UNCLASSIFIED dictionary fields remain unchanged. No runtime tests, source edits, live-data changes, TEST or Production operations were performed.


## Activity field-behavior audit checkpoint — 2026-12-14

The first Activity validation tranche source-reviewed the 35-field Activities_Schedule contract and confirmed the current physical-name mapping is a migration source only: canonical target is Activities / Activity_ID, with the parent mapped to Modules / Module_ID. Added PMS-SCH-036 / DEP-120 for truthiness-based Is_Critical conversion in apiSaveActivity and apiQuickUpdateGanttActivity; TST-SCH-010 and XWP-056 capture the cross-work-package acceptance contract. The Is_Critical dictionary row is now VERIFIED_SOURCE_REVIEW. Status enum drift remains within existing DEP-044. The Activity audit is partial: remaining fields, typed relationships and downstream consumers must be reconciled before this table is considered complete. No runtime or data operation was performed.


## Canonical hierarchy and legacy-elimination rule — binding clarification

The binding target hierarchy is Project → Module → Activity → Task → Sub-Task. This is a complete replacement of the legacy hierarchy throughout the modernized application, not a compatibility layer or dual-schema arrangement.

The canonical target must contain only the approved entity names, identifiers, relationships and contracts. Legacy hierarchy names, IDs, tags, labels, strings, sheet/tab names, headers, API properties, code symbols, permission resources, report/export labels and compatibility aliases must not remain as active target structures or accepted runtime alternatives. Apply this rule across database schema and manifests, Google Sheets, Apps Script, backend, UI, permissions, integrations, imports/exports, reports, documentation describing the target, and tests.

Legacy names and identifiers may appear only where necessary to identify and trace source evidence in audit records, migration mappings, reconciliation reports, exception records and immutable historical artifacts. Such references are not permission to preserve legacy target structures. Historical content must be mapped into the canonical model through evidence-backed migration; ambiguous identity or relationship cases remain explicit exceptions until resolved. Do not silently rewrite historical records, invent mappings, or perform global find/replace. Where old and new names collide (including physical tab-name collisions), use staged, collision-safe migration and retire the legacy target structure after verified cutover.

This clarification makes explicit the application of DEC-001 and DEC-002; it does not create a new hierarchy decision, relax DEC-005, or authorize implementation, migration, TEST execution, deployment or Production changes.


## Additional source-backed audit artifacts — 2026-12-14

- `UNIFIED_ACTION_SOURCE_RELATIONSHIP_AUDIT.md` now also records the distinct ordinary-update source-provenance mutation risk (PMS-ACT-002 / DEP-121 / TST-GOV-011 / XWP-057).
- `ESCALATION_DATA_CONTRACT_AUDIT.md` records the current UI/backend catalogue mismatch and owner-identity gap (PMS-ESC-001 / DEP-122 / TST-REP-010 / XWP-058).
- Both findings are source-review items only. All acceptance scenarios remain NOT_STARTED; no application source, live data, TEST or Production resource was changed or accessed.


## Register integrity audit artifact — 2026-12-14

`REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md` records the initial 19 malformed rows in each control register and the subsequent structural repair. All 110 master-audit rows now parse to 11 columns and all 120 dependency rows to 7 columns. Fifteen master finding statuses, ten dependency types and DEP-072 status remain explicitly blank pending source evidence. PMS-AUD-002 / DEP-124 / TST-AUD-002 / XWP-060 remain OPEN for semantic classification and final reference validation; no values were inferred.

- Four empty quoted placeholder records were removed from each master, dependency and acceptance register after confirming they contained no identifiers or field content. No non-empty finding, dependency or acceptance record was removed.

- The canonical-target scan and correction is recorded in ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md: 15 legacy target labels in the field dictionary and 15 matching WP03 target labels were replaced with canonical entity/key names; three stale candidate field names were corrected to Related_Module_ID. TST-AUD-002 now verifies canonical-target purity.

- A full canonical-target scan across all 11 modernization CSVs corrected the stale dictionary/crosswalk target labels. The fresh scan found no legacy hierarchy names in canonical target columns; remaining legacy identifiers are confined to source-evidence fields and audit notes.

- Completed the hierarchy reference-map gap: Permits, Repository and Approvals optional Module references are now mapped to canonical Related_Module_ID → Modules. HIERARCHY_FIELD_REFERENCE_MAP contains 49 rows and covers all 25 source hierarchy-reference fields identified in FIELD_DICTIONARY_BASELINE.csv.


## Canonical permission resource namespace — 2026-12-14

Added source-confirmed finding PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061. Current source permission keys WBS_Structure, WBS_Schedule and Schedule_Activities conflict with the binding canonical hierarchy/resource naming rule. Recommended per-entity mapping preserves DEC-013's separate Archive/Restore semantics; exact target resource map is pending user approval. No code or permission data changed; DECISION_LOG is unchanged pending that approval.


## 10. Canonical permission resource namespace — 2026-12-14

DEC-014 binds the modernized permission namespace to the target application rather than source-era resource labels. The 28-resource base registry is defined in CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md. The hierarchy resources are Projects, Modules, Activities, Tasks and Sub_Tasks; schedule resources are Project_Schedule and Schedule_Dependencies. Gantt is included under Project_Schedule. Procurement and Financial Monitoring use Procurement_Logistics and Financial_Monitoring. No legacy hierarchy key, obsolete domain alias, compatibility fallback or dual-write is permitted in the target.

DEC-013 is clarified so Archive and Restore are independently configurable for Projects, Modules, Activities, Tasks and Sub_Tasks, separate from Edit. The target Role_Permissions contract requires explicit Can_Archive and Can_Restore fields. Historical source permission grants require a reviewed role/resource/action mapping; broad source grants must not be automatically expanded and Edit must not imply lifecycle actions.

This decision closes target resource naming only. Endpoint/action applicability, the full UI/report/export matrix, PMO candidate resources, role grant mapping, deny-by-default resolver, Administrator management API/UI and TEST acceptance remain open. WP-02 remains AUDITING and Gate 1 remains OPEN. No application code, permission rows, live data, TEST or Production resource was changed or accessed.


## Source-code-driven target database design — 2026-12-15

The target database design is governed by the approved modernized architecture and complete source-code/business-consumer reconciliation, not by the current Production tabs, headers or source-era physical schema. Existing database structures are migration evidence only. The five binding hierarchy storage targets remain Projects/Project_ID, Modules/Module_ID, Activities/Activity_ID, Tasks/Task_ID and Sub_Tasks/Sub_Task_ID under DEC-001/002. All other target tables and headers must be derived from verified entity ownership, writers, readers, validators, typed relationships, UI/report/export consumers and lifecycle rules before approval. The current 47-table runtime manifest is explicitly non-authoritative for fresh initialization and marks hierarchy storage alignment pending; it must not be adopted wholesale as the target schema. See TARGET_DATABASE_SCHEMA_SOURCE_RECONCILIATION.md. This clarification does not authorize source changes, schema changes, TEST mutation, migration or Production activity.


## Authoritative control totals — 2026-12-15

This read-back supersedes earlier dated totals in this document. Counts were parsed from the current control-branch CSV files with quoted-field handling:

- Master audit findings: **115** (11-column rows; all rows structurally aligned).
- Component dependencies: **125** (7-column rows; all rows structurally aligned).
- Relationship register entries: **124**.
- Cross-work-package dependency groups: **64**.
- Field dictionary entries: **771**, with **5 UNCLASSIFIED** fields unchanged.
- Acceptance scenarios: **88**, all **NOT_STARTED**.
- WP03 acceptance crosswalk: **385** FIELD rows remain `SCHEMA_HEADER_PARITY_ONLY` at this read-back.

Programme remains AUDIT / PREPARATION — NOT READY FOR IMPLEMENTATION OR DEPLOYMENT. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. The newly added PMS-SCH-037 / DEP-129 and source-driven schema reconciliation work do not close Gate 1 or authorize implementation, TEST mutation, migration or Production activity.


## Authoritative control totals — 2026-12-15 (after PMS-SCH-038)

Latest quoted-CSV read-back on the control branch:
- MASTER_AUDIT_REGISTER: **116** findings, all 11-column rows.
- DEPENDENCY_REGISTER: **126** dependencies, all 7-column rows.
- RELATIONSHIP_REGISTER: **124** relationship rows.
- CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER: **64** groups.
- FIELD_DICTIONARY_BASELINE: **771** fields, with **5 UNCLASSIFIED** unchanged.
- TEST_AND_ACCEPTANCE_REGISTER: **89** scenarios; all **NOT_STARTED**.
- WP03_ACCEPTANCE_TRACEABILITY: **895** rows total (771 FIELD and 124 relationship rows); **385** FIELD rows remain `SCHEMA_HEADER_PARITY_ONLY`.

PMS-SCH-038 / DEP-130 / TST-SCH-014 are control records only. The new finding remains OPEN; no code fix or test has been performed. Programme remains AUDIT / PREPARATION and is not ready for implementation or deployment.


## Authoritative control totals — 2026-12-15 (after Task/Sub-Task lifecycle and consumer reconciliation)

Latest quoted-CSV read-back from `modernization/control-baseline`:
- MASTER_AUDIT_REGISTER: **117** findings (11 columns).
- DEPENDENCY_REGISTER: **127** dependencies (7 columns).
- RELATIONSHIP_REGISTER: **124** relationship rows.
- CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER: **64** groups.
- FIELD_DICTIONARY_BASELINE: **771** fields; **5 UNCLASSIFIED** unchanged.
- TEST_AND_ACCEPTANCE_REGISTER: **89** scenarios; all **NOT_STARTED**.
- WP03_ACCEPTANCE_TRACEABILITY: **895** rows (771 FIELD and 124 relationship rows).

These totals supersede the preceding 116/126 checkpoint where it conflicts. PMS-AUD-003 / DEP-131 and Task/Sub-Task consumer refinements are documentation/control updates only. No code fix or acceptance test has been performed. Programme remains AUDIT / PREPARATION, not ready for implementation or deployment; WP-03 remains AUDITING and Gate 1 remains OPEN.


## 10. Execution reset and bounded transition to implementation — 2026-12-15

The programme is now in **EXECUTION RESET / DESIGN CLOSURE**. This is a delivery-control change, not a change to the approved architecture, scope, permission decisions or safety constraints. The authoritative operational plan is `EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md`; the concise continuation prompt is `NEXT_SESSION_CONTINUATION_PROMPT.md`.

### Gate 1 interpretation

Gate 1 is an inventory-and-evidence-completeness gate, not a requirement to resolve every identified defect before implementation planning. Gate 1 may close when all in-scope runtime components, data surfaces, consumers and cross-work-package dependencies have been inventoried; every known issue is traceable to a stable finding/dependency and acceptance scenario or explicitly recorded as an evidence gap; and the remaining uncertainty is visible and bounded. Findings may remain OPEN for scheduled implementation. A missing fact that changes target schema, data preservation, authorization, migration safety or acceptance behavior remains a design blocker for the affected workstream; it must not be guessed.

Gate 1 remains OPEN until its inventory/evidence exit criteria are demonstrated. This clarification does not close the gate, waive any required evidence or authorize runtime changes.

### Delivery sequence

1. **Control stabilization:** maintain one current status and handoff; retain historical audit entries as evidence, not as competing current instructions; validate register schemas and status semantics without inventing missing values.
2. **Design closure:** complete the canonical field/relationship contract, target schema, typed reference and consumer contracts, permission/action contract, migration mapping and acceptance traceability. Use existing evidence and perform only targeted gap review.
3. **Implementation readiness:** define the first bounded implementation package, exact files/interfaces, dependencies, offline tests, rollback and TEST entry criteria. Gate 2 and Gate 3 must be satisfied for the relevant scope.
4. **Controlled delivery:** implement in the authorized development workflow, validate in TEST before Production, and require separate explicit Production authorization.

### Current verified control baseline

At the 2026-12-15 reset read-back: 117 master audit findings; 127 component dependencies; 124 relationship records; 64 cross-work-package dependencies; 89 acceptance scenarios; 47 schema table definitions; five entity-level hierarchy mapping rows; and 771 field dictionary rows (677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED). All 64 cross-work-package dependencies are OPEN and all 89 acceptance scenarios are NOT_STARTED. The 64 Task/Sub-Task dictionary entries separately comprise 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE; do not confuse that subset with the 771-row overall dictionary.

The register read-back also found unresolved semantic integrity issues: 15 blank master-finding statuses and one whitespace-prefixed AUDITING value; ten blank dependency types; DEP-072 with blank status; and DEP-100/DEP-124 with prose in the status column. These values are not to be inferred or silently normalized. See the appended 2026-12-15 validation in REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md. No register status was promoted by this reset.

No application source, schema, live data, Apps Script project, TEST or Production resource was changed or tested during the reset. No migration or deployment was executed. Production remains untouched and unauthorized.


## 10. Target-state design and evidence boundary

The target application is designed from approved business capabilities, the governing Project → Module → Activity → Task → Sub-Task hierarchy, recognized project-management/project-controls practices and source-code/business-consumer contracts. The legacy spreadsheet schema is migration evidence; it is not the product specification.

Under binding DEC-015:
- Absence of TEST or DEVELOP datasets does not block target-state product design, canonical domain modeling, offline development or deterministic functional/security testing.
- Synthetic fixtures may be used only in an isolated test harness and must never be represented as actual environment data or seeded into Production.
- Independent source/environment snapshots remain necessary for row-level migration reconciliation and legacy Assignment-specific permission migration.
- Actual TEST validation remains mandatory before Production. No Production migration, binding change or deployment is authorized without explicit user approval.
- Do not audit or reproduce every legacy field by default. Carry a field into the target model only when justified by a business workflow, control, report, integration, historical-evidence or approved migration requirement. Preserve unmapped historical information as explicit migration evidence or exceptions rather than silently discarding it.
- The first development increment is the bounded Core Project Execution Vertical Slice defined in TARGET_STATE_PRODUCT_BLUEPRINT.md. The technical platform remains subject to zero-cost capability assessment; this direction does not authorize a platform switch or runtime mutation.

The existing completion gates remain in force. Gate status must be supported by evidence and must not be promoted merely because target-state design proceeds independently of missing environment data.


## Current implementation-planning checkpoint — 2026-12-17

The bounded WP03-PKG-001 Core Project Execution schema contract is in offline implementation/verification. The 14-table / 133-column schema is a first vertical slice, not the complete application schema. The user has verified 11/11 schema-focused tests and 120/120 tests in the complete offline suite on the prior downloaded source snapshot.

A post-audit-commit operation-projection recovery gap was subsequently tested and corrected on `modernization/control-baseline`. The coordinator now performs read-back-first recovery only from the exact verified APPLIED projection to the expected COMMITTED projection. A changed or unreadable projection is not overwritten; the verified entity and audit outcome are preserved for trusted reconciliation. Two deterministic tests cover successful exact recovery and fail-closed behavior for a changed projection. The recovery contract and current continuation/work-package/session checkpoint records have been updated.

**Latest-branch verification is pending user execution:** the physical-port suite now contains 43 tests and the expected complete-suite count is 122. These counts are pending, not passing evidence. The user must download a fresh ZIP from the authoritative branch and run both commands from its `tests` directory:
```powershell
node.exe --test core_execution_physical_port_adapter.test.js
node.exe --test
```

Programme gates are unchanged: Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN. No runtime schema initialization, concrete Sheets adapter execution, live storage access, TEST/DEVELOP/Production mutation, migration or deployment is authorized by this checkpoint. DEC-016/017/018/019 remain binding design only. Zero additional operating cost, historical preservation, no silent corrections, TEST-before-Production and separate explicit Production authorization remain binding.

## User-approved Document Control decisions — 2026-12-17

DEC-020 and DEC-021 are binding design decisions:
- Rejected revisions support both controlled same-revision reopen/resubmission with append-only review-attempt history and a new sequential revision linked to the latest Approved predecessor.
- Transmittals support registered internal users and formally registered external recipients under distinct identity, authorization and verification rules.

These decisions do not authorize application implementation, schema initialization, live storage access, data migration, TEST/DEVELOP mutation, email dispatch or deployment. External recipient verification must fit the zero-additional-cost policy. Historical rejection events, revision lineage, transmittal assignments and receipt evidence must be preserved; no guessed historical recipient or lineage mappings are permitted. PMS-DOC-002/003, DEP-123/132 and XWP-059/065 remain OPEN; TST-DOC-002/003 remain NOT_STARTED.

## Document Control target-contract proposal — 2026-12-17

`DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md` now translates DEC-020 and DEC-021 into a source-backed target proposal. It covers append-only revision review attempts, safe supersession, distinct internal/external recipient identities, explicit transmittal assignments and immutable receipts. The proposal remains non-binding pending logical/physical schema review; no implementation is authorized. The remaining user-level cardinality question is whether each transmittal may have multiple assigned recipients with independent receipts or exactly one recipient.

## Document Control source-contract refinement — 2026-12-17

The current source action map and UI/read limitations are recorded in `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md`. A fresh review reconfirmed PMS-GOV-005 / DEP-064 reviewer self-decision, PMS-DOC-001 / DEP-063 Drive file existence/access verification, and PMS-DOC-003 / DEP-132 recipient assignment. Transmittal issue is coupled to review submission in current source; target must separate the persisted issue/assignment lifecycle. Current UI/read model lacks review-attempt and recipient/receipt history. These are design requirements only; no duplicate findings or authorization changes were made. All affected findings/dependencies remain OPEN and tests NOT_STARTED.

## DEC-019 authorization reconciliation — Document Control — 2026-12-17

The Document Control target proposal now maps the DEC-020/021 use cases to the binding DEC-019 applicability matrix without adding resource keys or actions. Document_Control supports view/create/edit/approve; Delete remains conditional only through the approved Change Set documents domain; import/export/archive/restore remain not applicable. Proposed use-case mapping and the one provisional reopen-to-approve mapping are recorded in proposal section 11. No new authorization decision or grant is made; the proposed endpoint mapping remains subject to endpoint-level review and tests.

## External recipient zero-cost feasibility checkpoint — 2026-12-17

A conditional candidate is now documented: built-in Apps Script MailApp plus an assignment-bound, short-lived, single-use challenge through a narrowly scoped anonymous web-app route. Google documents anonymous access as an available setting, but actual deployment/domain policy may prohibit it. MailApp is quota-limited (currently 100 recipients/day for consumer accounts, 1,500/day for Workspace; quotas can change). Actual deployment access/executeAs, account type, admin policy and MailApp authorization are not present in the repository and remain unverified. External receipt must remain fail-closed if these prerequisites are unavailable; no paid service or caller-email fallback.


## DEC-022 — multiple independently receipted transmittal recipients — 2026-12-17

The user directed adoption of the technical recommendation. A transmittal may contain multiple recipient assignments; each assignment resolves to exactly one registered internal User or external recipient and has its own independent accepted receipt. One receipt never acknowledges another recipient. The complete recipient set is validated and frozen at issue. Pre-issue corrections are authorized and audited; post-issue recipient changes require cancellation/supersession and a new transmittal, not in-place mutation. Each assignment has at most one accepted receipt; failed proof attempts remain security/audit events. A single-recipient transmittal is the one-assignment case.

DEC-022 is binding design policy only. It does not approve physical headers, runtime implementation, schema initialization, live data, TEST/DEVELOP/Production changes, migration, email dispatch or deployment. External verification remains conditional on actual zero-cost platform feasibility. PMS-DOC-003 / DEP-132 / TST-DOC-003 / XWP-065 were aligned; findings/dependencies remain OPEN and tests NOT_STARTED.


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



### WP-01 working leaf-work-package model — 2026-12-19

The working recommendation in [WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md](WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md) assigns scheduling and objective progress to terminal Activity/Task/Sub-Task work packages. Parent Activity/Task nodes with children are summary scope elements; Module is a grouping/summary container. Schedule dependencies are typed edges between eligible terminal work packages, never inferred from hierarchy. This remains subject to source-record and acceptance validation before WP-01 design freeze; existing parent-level records must be preserved and explicitly dispositioned.


## WP-01 BRANCH-WIDE AUDIT REUSE CHECKPOINT — 2026-12-19

The authoritative modernization branch was inventoried recursively (143 entries, not truncated) and compared with `main`; GitHub reports a divergent history (3,321 ahead / 4 behind at the final verification HEAD). Do not merge/rebase; retain `modernization/control-baseline` as the programme authority unless separately instructed.

WP-01 source evidence has been reconciled against existing branch audits, including Project Calendar, Schedule Dependency Graph/Identity, Activity fields/dependencies, Project Controls/Baselines, Task/Sub-Task, Quality/Execution, EVM/PMO, User/Calendar and target product blueprint. See `WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION.md` §8. Do not duplicate these source audits or introduce a competing typed dependency graph.

Verified refinements: Project calendar date mapping applies configured weekdays, holidays and exceptions (exceptions override weekday/holiday rules); no resource calendar/capacity model exists in CPM. Milestones are Project-owned with optional Module scope and Baseline/Forecast/Actual dates, but backend validation is weaker than the UI; Milestones are not CPM nodes or typed dependency endpoints. Their direct terminal work-package linkage remains an open minimal-scope decision.

WP-01 remains AUDITING. All 17 finding assignments OPEN, 18 acceptance scenarios NOT_STARTED and 18 XWP records OPEN. No source/test/schema/live environment changed. Next: integrate the existing contracts into the final WP-01 logical architecture decision set and package handoffs, then proceed to WP-02 only after WP-01 exit evidence is complete.


## FINAL BRANCH-WIDE VERIFICATION — 2026-12-19

Final verified authoritative HEAD: `06eef97c94cc4b18dd259cb27e7b52ef032b928e`. Comparing the branch-wide review start `62e816c6a04df3ff0978a220c81fb639e5f8b150` to this HEAD shows exactly seven commits, and all seven changed documentation files only: MASTER_CONTROL, NEXT_SESSION_CONTINUATION_PROMPT, SESSION_HANDOFF, WORK_PACKAGE_STATUS, WP01_BASELINE_ASSESSMENT, WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL and WP01_SCHEDULE_AND_PROGRESS_MODEL_RECONCILIATION. No application source, tests, schemas, registers or runtime files changed in this tranche. The final GitHub compare against `main` reports 3,321 commits ahead and 4 behind; the history is divergent and no merge/rebase was performed. No Actions run was returned for the documentation-only final HEAD. The prior offline regression result remains the earlier exact-commit evidence, not a test of this documentation-only HEAD.


## WP-01 INTEGRATED LOGICAL CONTRACT DRAFT — 2026-12-19

Section 8 of WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md consolidates the proposed WP-01 logical architecture contract. It reuses the existing audited typed dependency edge matrix and calendar/milestone field contracts rather than creating parallel models. The proposal covers the five-level hierarchy, summary/terminal work-package distinction, schedule graph, Project calendar mapping, current Project/Module milestone boundary, progress roll-up, separate acceptance, one-time EVM attribution and legacy preservation. Status remains proposed/AUDITING, not frozen. Next: validate the contract against every hierarchy consumer and prepare bounded handoffs to WP-02 through WP-08.


## WP-01 DESIGN REVIEW AND HANDOFF BASELINE — 2026-12-19

The consolidated WP-01 design review is `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md`. It proposes the logical architecture decisions and bounded package handoffs. The recommended current Milestone contract retains Project ownership and optional same-Project Module scope; no direct work-package foreign key or CPM milestone feature is proposed. This is a design recommendation pending review, not a new binding DEC. WP-01 status is DESIGN, proposed/not frozen. Its exit is based on approved architecture dispositions, traceability, handoffs and explicit legacy exception rules; shared implementation findings/tests/XWPs remain globally open until their owning packages produce evidence. WP-01 does not authorize source/schema/live TEST/migration/deployment work.


## WP-01 REGISTER DISPOSITION CROSSWALK — 2026-12-19

The live register crosswalk was rechecked and expanded in `WP01_ACCEPTANCE_AND_DEPENDENCY_CROSSWALK.md`. It retains 17 WP-01 Master Audit assignments, 18 Test/Acceptance assignments and 18 Cross-WP dependencies with their original global statuses. Additional relevant component dependencies are now included as source-topic crosswalks; the component register has no WP assignment column, so no ownership was inferred. WP-01 remains DESIGN, proposed/not frozen. No register statuses or source code changed.


## WP-01 CHECKPOINT OFFLINE REGRESSION — 2026-12-19

GitHub Actions run [50456070695](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50456070695) for exact commit `4abdbfc1891662c615bd9b5ba91345d2eab36071` completed SUCCESS. Its single job, `Complete Node.js offline regression`, completed successfully. This is repository-wide offline Node.js regression evidence for that exact commit; it does not establish Apps Script/Sheets live integration, WP-08 overall readiness, isolated TEST acceptance, migration validation or Production readiness. Subsequent commits in this tranche are documentation-only; no application source or tests changed after the tested commit. WP-01 remains DESIGN, proposed/not frozen; no finding, dependency, acceptance scenario or gate was closed/promoted by the CI result.


## WP-01 COMPONENT-DEPENDENCY HANDOFF REVIEW — 2026-12-19

WP-01's design review now includes explicit receiving-package boundaries for DEP-059 (Project calendar assignment history), DEP-066 (immutable baseline snapshot completeness and Project/calendar parity), DEP-067 (Milestone/Deliverable/Permit reporting projection parity) and DEP-068 (server-side registry field validation). These component dependency rows remain OPEN; no global status or owner was changed. DEP-072's malformed type/status fields and DEP-129's cross-domain schema/consumer parity remain unresolved and untouched. DEP-117/119/127 remain open progress/quantity/authorization dependencies.

WP-01 remains DESIGN (proposed/not frozen). The next action is a complete exit-checklist and historical-exception review. Do not start WP-02 until WP-01's architecture/design exit is evidenced. No application source, tests, physical schema, live data, TEST/Production, migration or deployment changed.


## WP-01 FINAL TRACEABILITY AND TECHNICAL REVIEW — 2026-12-19

WP-01's register identity check now confirms 17/17 finding IDs, 18/18 acceptance IDs and 18/18 XWP IDs against the live authoritative registers. The acceptance crosswalk separates WP-08 offline test execution from WP-09 live TEST execution, and the XWP crosswalk preserves registered originating package values and records counterpart handoff/closure conditions. The Activity scope-versus-schedule question is resolved at proposed logical design level: terminal Activity can be a work package/CPM node; Activity with Task children is summary-only. No register assignments/statuses were changed.

Technical review finds the 13 proposed architecture decisions coherent. WP-01 remains DESIGN — NOT FROZEN pending formal owner acceptance of the integrated contract and A-08 Milestone boundary. No implementation/schema/live TEST/migration/deployment authority is implied. WP-02 remains on hold until WP-01 exits; WP-09 remains last.

## WP-01 DESIGN CLOSURE — 2026-12-19

WP-01 is **COMPLETE — DESIGN CLOSED** under DEC-029. The adopted logical architecture is recorded in `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md` and `WP01_CONCEPTUAL_SCOPE_SCHEDULE_MODEL.md`. Traceability was verified against the live registers: 17/17 WP-01 findings, 18/18 acceptance scenarios and 18/18 XWPs. The crosswalk distinguishes WP-08 offline test execution from gated WP-09 live TEST execution and records exact XWP origin values/counterpart handoffs. Global finding, acceptance, XWP and component dependency statuses remain unchanged.

The next active package is WP-02 — Security and permissions. WP-03's existing AUDITING evidence is preserved but does not supersede the DEC-028 sequence. WP-09 remains last after WP-01–WP-08 closure and separate TEST authorization. DEC-029 freezes logical design only; no application source, physical schema, migration, live data, TEST or Production action is authorized.

## WP-02 STARTED — security and permissions baseline — 2026-12-19

WP-02 is now the active package and is recorded as **AUDITING**. The baseline is `WP02_BASELINE_ASSESSMENT.md`. Current register scope is 30 Master Audit assignments (25 OPEN, one DESIGN_REQUIRED, four blank/unresolved), 25 acceptance scenarios (NOT_STARTED) and 23 XWP records (OPEN). Current-source fingerprints differ from the historical security audit fingerprints, so source-level findings must be revalidated before closure. No register statuses were changed. WP-01 is COMPLETE — DESIGN CLOSED under DEC-029. WP-03's earlier AUDITING evidence is preserved but work proceeds in sequence. No source/runtime/schema/live TEST/migration/Production action occurred.

## WP-02 CURRENT-SOURCE REVALIDATION CHECKPOINT — 2026-12-19

Targeted source revalidation confirms that several historical findings now have source-level corrections, including common API request validation, Boolean archive argument schemas, Project-scope idempotency mapping for apiArchiveExecutionRecord, 29 approved completed-replay reauthorization policies, DEC-019 blocking of PMO snapshot/manual digest dispatch and stricter Project Assignment helpers. It also confirms material remaining gaps in the role-based permission ceiling, role-derived page visibility, canonical Assignment-scoped grants, cross-resource/export authorization, Progress Log submitter identity, approval/action separation, WBS Archive/Restore action separation, derived progress writes, audit reason traceability and bootstrap naming. Detailed evidence is in `WP02_BASELINE_ASSESSMENT.md` §10. WP-02 remains AUDITING; no global register status or source was changed.

## WP-02 ADDITIONAL SOURCE FINDINGS — 2026-12-19

Further current-source review (see `WP02_BASELINE_ASSESSMENT.md` §11) confirms the Admin role matrix is read-only, fixed PMO role guards remain, the public Apps Script migration wrapper lacks an enforced environment guard, duplicate first-Administrator bootstrap names remain, Client Presentation bearer retrieval has no observed expiry/revocation check, generic Project Controls writes do not enforce Approve, Progress→Activity writes lack explicit Activities.edit, WBS lifecycle uses Edit, Change Approval Pending stage uses Edit rather than Create, and archive reason is not passed into audit. Archived Project ordinary update is now rejected, while archive/restore still uses Projects.edit. WP-02 remains AUDITING and no global status is changed.

## WP-02 CURRENT-SOURCE REVALIDATION CHECKPOINT — 2026-12-19

WP-02 remains the active package (AUDITING) following WP-01 design closure under DEC-029. Current-source consumer revalidation, exact source fingerprints, assignment identity findings, confirmed gaps and existing offline test coverage are recorded in `WP02_BASELINE_ASSESSMENT.md` §12. The review reuses existing security/permission audits and focused tests; it does not change global finding/test/dependency statuses or authorize source/runtime/schema/live-environment changes.

The latest exact offline CI run 50456070695 succeeded on source/test commit `4abdbfc1891662c615bd9b5ba91345d2eab36071`. Forty-one commits to `7f20a6ebb73e264b618e5561429642f2a7035f9c`, plus the subsequent WP-02 documentation update, changed documentation only. This is applicable prior offline evidence, not a fresh run on the current documentation HEAD and not live TEST acceptance.

Next milestone: finish WP-02 current-source consumer review and create the 30-finding / 25-acceptance / 23-XWP disposition and receiving-package handoff crosswalk. Preserve unresolved and combined origins and all global statuses.

## WP-02 BRANCH-WIDE REUSE CHECKPOINT — 2026-12-19

The complete branch tree and commit range have been checked to prevent repeated work. Existing security/permission, canonical resource, identity/assignment, PMO, migration-preflight, RPC and WP-01/WP-02 impact artifacts are indexed in `WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md`. The crosswalk reconciles 30 WP-02 finding assignments, 25 acceptance assignments and 23 XWP records without changing their IDs, origins or statuses.

Current-source API count recheck found 108 private allowlist endpoints, 110 request-schema entries, 100 response-schema entries and nine private endpoints missing response schemas. Current replay coverage remains 29 explicit policies for 60 idempotent endpoints; 31 fail closed. The registered TST-API-001 count and three DEC-019-deferred capability scenarios require reconciliation before implementation. WP-02 remains AUDITING; no finding, scenario, dependency or gate is closed.

The 46 commits after the successful source/test baseline are documentation-only. No application source/test, live environment, permission rows, schema or data were changed.

## WP-02 DEC-019 ACCEPTANCE ALIGNMENT — 2026-12-19

Acceptance wording is now aligned with the binding DEC-019 boundary: TST-API-001 counts nine private response-schema omissions; TST-API-003/XWP-038 and TST-SEC-005/XWP-025 verify blocked/no-side-effect dispatch and snapshot behavior; TST-SEC-003/XWP-023 remain deferred pending a separate bearer-token lifecycle decision. IDs and global statuses are unchanged. Details are in WP02_BASELINE_ASSESSMENT.md §14 and WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md.

## WP-02 RESPONSE-SCHEMA CORRECTION — 2026-12-19

The private RPC response-schema gap is now corrected: 108/108 private allowlist endpoints have explicit response schemas (109 total schemas including the public deck reader). Seven new focused tests verify the nine previously missing endpoint contracts and the full repository offline Actions run 50467099178 passed on source/test HEAD `cc07479de4c095a65258929550f4408efb9754e4`. PMS-API-002 remains OPEN and TST-API-001 remains NOT_STARTED pending formal acceptance review. No live TEST or Production acceptance is claimed.

## WP-02 API CONTRACT AND CROSSWALK CHECKPOINT — 2026-12-19

All 108 private allowlist endpoints now have explicit response schemas (109 total including the public deck reader), and the 108-row RPC endpoint authorization draft now exactly matches the private allowlist; the previously omitted `apiExportUnifiedPmoDigest` row is included. Seven new response-contract tests pass in full repository offline Actions run 50467099178 on source/test HEAD `cc07479de4c095a65258929550f4408efb9754e4`. PMS-API-002 remains OPEN and TST-API-001 remains NOT_STARTED pending formal acceptance review. The endpoint crosswalk remains DRAFT_NOT_APPROVED; no live TEST/Production acceptance is claimed.

## WP-02 BEARER-TOKEN DEFERRED BOUNDARY — 2026-12-19

Current Client Presentation source was revalidated and recorded in CLIENT_PRESENTATION_AUDIT.md §7 and WP02_BASELINE_ASSESSMENT.md §17. Generation remains blocked; the public reader retains exact-one-token/PUBLISHED checks and sanitized output but lacks expiry/revocation and owning-Project archived-state checks; Share_Token is stored plaintext. The reader's active-spreadsheet binding mismatch remains with PMS-SCH-031 / DEP-071 for the database/schema package. DEC-019 defers token lifecycle; no token-management implementation is authorized. TST-SEC-003 remains NOT_STARTED, XWP-023 OPEN, PMS-SEC-008 BLANK.

## WP-02 TRACEABILITY/HANDOFF CHECKPOINT — 2026-12-19

WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md §§10–11 records the exact finding-to-test mapping audit and decomposes all 23 XWP receiving-package handoffs. Only 11 of 30 finding rows explicitly name registered acceptance scenarios; 19 remain unmapped at the finding-row level. Eight distinct scenario IDs are explicitly named. All 25 acceptance scenarios remain NOT_STARTED and all 23 XWPs remain OPEN. The handoff decomposition is not receiver acceptance; no finding, scenario, dependency, gate or package status is closed/promoted.

## WP-02 SCENARIO TRACEABILITY REFINEMENT — 2026-12-19

WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md §§10.4–10.5 records nine additional scenario-level links supported by exact expected-result/evidence wording or explicit XWP semantic mappings. Twenty of 30 WP-02 findings now have supported crosswalk links; ten remain unmapped/conflicting. Only 11 Master Audit finding rows explicitly name test IDs; no register cells were amended. All 25 registered WP-02 scenarios remain NOT_STARTED.

## WP-02 ACCEPTANCE REGISTER UPDATE — 2026-12-19

Eight controlled scenarios TST-SEC-017–TST-SEC-024 were added to cover findings PMS-SEC-005 and PMS-SEC-015 through PMS-SEC-021. WP-02 acceptance assignments now total 33, all NOT_STARTED. Only PMS-SEC-007 (delegation policy conflict) and PMS-SEC-008 (DEC-019 token lifecycle deferral) remain without a complete non-conflicting scenario mapping. No finding/test/dependency status was closed or promoted; all 23 XWPs remain OPEN. See WP02_FINDING_TEST_XWP_TRACEABILITY_CROSSWALK.md §10.6.


## WP-02 RECEIVER ARTIFACT CHECK — 2026-12-19

Crosswalk §11.4 verifies existing WP-01–WP-08 receiving artifacts and distinguishes design/implementation artifact presence from receiver acceptance. No receiving package has formally accepted all relevant WP-02 dependencies. All 23 XWPs remain OPEN; all 33 WP-02 acceptance scenarios remain NOT_STARTED. No package or gate status changed.


## WP-02 SOURCE CORRECTION CHECKPOINT — 2026-12-19

PMS-SEC-015/017 source corrections are implemented: WBS reference reads require current source WBS_Schedule.view (or trusted Administrator), and Team Workload Project names require Projects.view with Project_ID fallback. New offline source-contract tests are included. Exact-source GitHub Actions run 50468950255 passed 281/281 on commit 81b8458224a52628625c8759720ad3cde6b96dca. Findings remain OPEN; TST-SEC-017/019 remain NOT_STARTED. The WBS_Schedule key remains a source-era compatibility concern; canonical target resource is Project_Schedule under DEC-014.


## WP-02 REMAINING SOURCE GAP CHECKPOINT — 2026-12-19

Current source recheck confirms open composite export, bootstrap exposure/name-collision and approval-decision authorization gaps (PMS-SEC-016/018/019/020), plus the PMS-SEC-007 policy conflict and DEC-019-deferred PMS-SEC-008 lifecycle. These require canonical downstream interfaces; no finding, scenario, dependency or gate is closed. See WP02 crosswalk §10.10.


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

## CURRENT PROGRAMME SEQUENCE RECONFIRMATION — 2026-12-19

DEC-028 remains the controlling sequence. WP-01 is **COMPLETE — DESIGN CLOSED** under DEC-029, based on `WP01_DESIGN_REVIEW_AND_PACKAGE_HANDOFFS.md`. This is logical architecture closure only; it does not promote shared findings, acceptance scenarios, dependencies or downstream implementation. WP-02 is the next active package and remains **AUDITING**. WP-03 through WP-08 follow in order; WP-09 remains the final live TEST verification/acceptance package and requires WP-01–WP-08 exit evidence plus separate authorization.

Live branch HEAD was verified as `ecfe1f1b45529c762125d77e30f59b26ce09fed2` before this tracking update. Exact-HEAD GitHub Actions run 50469999292 succeeded; the latest source/test commit `a51dc694e6bcca6d1372b9af51148c2642020e03` also has successful complete offline regression run 50469793652. These runs are offline evidence, not live Apps Script/Sheets acceptance. WP-02 register statuses remain unchanged: 30 finding assignments (25 OPEN, 1 DESIGN_REQUIRED, 4 blank/unresolved), 33 acceptance assignments (all NOT_STARTED), 23 XWPs (all OPEN). Preserve unresolved origins and malformed register exceptions.

The next execution remains WP-02. Reconcile the full finding/test/XWP set against current source and receiving contracts; do not resume the older WP-03 checkpoint as the default. Composite export, permission bootstrap and approval-transition corrections remain blocked where canonical grant/schema or workflow interfaces are not yet binding. No legacy permission aliases, guessed mappings or guessed state transitions are permitted. Zero additional operating cost, historical-data/ID preservation, no live TEST before WP-09, and no Production access remain binding.

### 10.12 PMS-SEC-019 — fail-closed active-owner identity guard (2026-12-19)

A deeper Apps Script exposure review identified that a global function not ending in an underscore can be called through `google.script.run`; exclusion from the private `apiDispatchV2` allowlist does not make a global function private. The existing first-Administrator wrapper must remain manually invocable from the Apps Script editor, so simply renaming it with a trailing underscore would remove it from the editor's Run-function list. The official Apps Script HTML-service guidance confirms that underscore-suffixed functions are private and cannot be called by `google.script.run`, while editor-run guidance confirms that underscore-suffixed functions are not directly selectable in the editor. See Google documentation: https://developers.google.com/apps-script/guides/html/communication and https://developers.google.com/apps-script/guides/standalone.

The chosen source-level mitigation preserves the editor entry point but makes the owner identity check fail closed: both the initial and post-lock checks now require a nonblank `Session.getActiveUser().getEmail()` exactly matching `PM_DATABASE_BINDING_OWNER_EMAIL`, as well as the effective identity matching that configured owner. A blank active identity no longer passes merely because the effective identity matches. This blocks the known web-app-as-owner context in which the active caller identity is hidden but the effective identity is the deploying owner. Added regression assertions for both checks and for removal of the prior optional-active-identity condition.

GitHub Actions run 50470790534 passed the complete repository offline Node.js regression suite on exact source/test commit `efdfac8bb6cf6ba0e9556d1ce01d5f8676297364`. This is source/offline evidence only. It does not establish that Apps Script editor execution always exposes the active owner identity, verify the actual deployment mode, verify the project owner/editor roster, or prove live web-app denial. If the editor context does not expose the active identity, bootstrap now deliberately fails closed and requires a separately approved setup method; do not weaken the check or execute bootstrap to work around it. PMS-SEC-019 remains OPEN, TST-SEC-021 remains NOT_STARTED, related XWPs remain OPEN, and WP-02 remains AUDITING. No live Apps Script, spreadsheet, permission row, TEST/DEVELOP/Production, deployment, credential or token was accessed.


## CURRENT SESSION CHECKPOINT — second public bootstrap wrapper identified — 2026-12-19

A fresh source recheck found two public bootstrap wrappers in `FreshDatabaseAdminBootstrap.gs`: `initializeFirstAdministrator(databaseSpreadsheetId)` and `initializeConfiguredTestAdministrator()`. The latter reads the configured TEST spreadsheet ID and enters the same internal bootstrap implementation. Both share the nonblank active/effective owner identity checks before and after lock acquisition. The existing offline source test checks only the named `initializeFirstAdministrator` declaration; it does not enumerate all public bootstrap wrappers or prove direct `google.script.run` denial. PMS-SEC-019 remains OPEN and TST-SEC-021 remains NOT_STARTED. The register/crosswalk/continuation evidence has been corrected; no runtime/test source or live environment was changed. Next: retain the shared fail-closed guard and require separately authorized TEST verification of both wrapper invocation paths, owner/editor roster and deployment mode. No bootstrap execution is authorized.


## CURRENT SESSION CHECKPOINT — TEST bootstrap pre-guard configuration read — 2026-12-19

The TEST convenience wrapper `initializeConfiguredTestAdministrator()` reads `PM_TEST_DATABASE_SPREADSHEET_ID` through Script Properties before entering the shared active/effective owner identity guard. This is a confirmed current-source gap against TST-SEC-021's deny-before-Script-Properties requirement. Both public wrappers need a supported invocation boundary and identity validation before protected configuration/storage access. PMS-SEC-019 remains OPEN; TST-SEC-021 remains NOT_STARTED. No runtime/test code or live state was changed; no bootstrap was invoked. Next: design the safe editor-only invocation path and add offline source-order assertions before any live verification.

## CURRENT SESSION CHECKPOINT — WP-02 security/action reconciliation — 2026-12-20

**Branch:** `modernization/control-baseline`; live branch HEAD verified at the start of this tracking refresh: `c90cc451aeb1a392f54bc8a7e3797f56c6928a4d`. Exact-HEAD GitHub Actions run [50581620311](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50581620311) completed SUCCESS with **340 passed / 0 failed / 0 skipped**. The last source/test change is `afa79906e183f01bd3cbc8176b5a852032262982`; changes after it are documentation/tracking only. Re-verify the live branch head before the next work session.

WP-01 remains COMPLETE — DESIGN CLOSED under DEC-029. WP-02 remains ACTIVE — AUDITING; WP-03 through WP-08 remain in sequence; WP-09 remains the final separately authorized live TEST verification/acceptance package. No WP-02 exit decision or test status was promoted.

### WP-02 source corrections recorded in this tranche
- Progress/Weekly CSV and Print/Save PDF now use a server-side exact `Progress.export` / `Weekly_Reports.export` preflight, Project filtering, Team Member exact `Submitted_By_Email` ownership, and `EXPORT_REPORT` audit evidence. Legacy display-name fallback is rejected; missing actor email returns no rows.
- Database Import/Export UI is hidden from non-Administrators; the modal handler denies before DOM access. The four backup/template/import/start-fresh server endpoints retain and behavior-test the identity-derived Administrator guard before Drive/Spreadsheet/master-database access.
- Project Register Create/Edit form and row controls now follow effective `Projects.create` / `Projects.edit`; the direct edit handler denies before DOM writes. Project Register navigation, switchView and data API now require effective `Projects.view` before Project-row reads and retain assigned-Project filtering.
- Manual PMO digest dispatch is unconditionally blocked under DEC-019 before permission, email, lock, Script Properties, source reads or audit until a binding dispatch/source-export contract is approved.
- Client Presentation generation/publication remains deferred under DEC-019 before permission/source/AI/Drive/Spreadsheet/audit access. Metadata scope reads omit bearer values. Public deck token reads now deny missing, duplicate or archived owning Projects and retain sanitized slide output.

### Remaining WP-02 controls
- PMS-SEC-003 / DEP-100 / XWP-051 remain OPEN: other Project Overview, WBS/Gantt, report/clipboard exports, PMO resource/action mapping, privileged-role gates and page/action parity remain incomplete.
- PMS-SEC-004 / DEP-009 remain OPEN: Project Register is now aligned to `Projects.view`, but other pageAccess entries remain role-derived and require canonical View mapping.
- PMS-SEC-007 remains a binding delegated Progress Log authoring policy conflict. PMS-SEC-008 / DEP-072 / XWP-023 remain deferred under DEC-019 because existing published bearer tokens still lack an in-app revoke/rotate/expiry lifecycle. These are deliberate policy gaps; do not guess or silently map them.
- PMS-SEC-016, PMS-SEC-018, PMS-SEC-019 and PMS-SEC-020 retain their canonical grant/bootstrap/owner/workflow receiving blockers. PMS-SEC-019 public wrappers remain fail-closed; private underscore helpers are not directly editor-selectable and no approved editor-only invocation path exists. Bootstrap remains unavailable pending WP-05 invocation design and independent owner/editor verification. All 23 XWPs remain OPEN; all 33 WP-02 acceptance scenarios remain NOT_STARTED; the finding/test crosswalk remains 28/30 explicitly mapped, with PMS-SEC-007 and PMS-SEC-008 intentionally unmapped.

### Mandatory Work Package Exit Audit practice
Before advancing from any Work Package to the next, create and complete a dedicated `WPxx_EXIT_AUDIT.md` (for example, `WP02_EXIT_AUDIT.md`). It must assess every exit criterion against source/design, tests, dependencies, cross-work-package handoffs, open exceptions, approvals and residual risk; state PASS/FAIL/CONDITIONAL with evidence; reconcile all tracking registers; and record the formal decision. Do not start the next WP on a progress summary alone. WP-02 has not exited and no exit audit is claimed yet.

**Next exact action:** continue WP-02 branch-wide source-to-finding/test/dependency reconciliation, rechecking current branch state first and avoiding duplicate work. Resolve only source-backed corrections with already-binding contracts; retain the two policy gaps and downstream receiving dependencies. Run the complete free offline Node suite after every source/test change. No live Apps Script/Sheets, TEST/DEVELOP/Production, permission row, migration, deployment, token operation, trigger, email or paid action was used or authorized.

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

Test commit `b0f498262f38e420fe6a16973f012d538e43702c` adds an actual-engine negative fixture proving a blank `Acceptance_ID` on an Accepted Quality_Acceptance row is rejected before any progress write, with the source row unchanged. This exercises existing validation in `Database.gs`; application source was not changed. Exact-commit offline CI is run [50638528297](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50638528297), initially queued; recheck status and count.

The existing accepted-quantity evidence set now covers missing/duplicate identity, non-positive quantity, inconsistent Activity ancestry and a non-leaf Task target. Foreign-project Accepted rows remain unresolved because current source filters by Project_ID before validation. Reconcile the authoritative Quality_Acceptance write/ownership contract before changing or declaring that behavior defective.

PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 NOT_STARTED; WP-02 ACTIVE — AUDITING. No acceptance scenario, finding, dependency or gate is closed. No live environment or paid service was used.

---

## CURRENT SESSION CHECKPOINT — accepted quantity node identity / leaf targeting — 2026-12-20

Test commit `c773b82d55ad41fdc42d1c134b8fe06a2d9b6c4d` adds actual-engine negative fixtures for mismatched `Execution_Node_Type`, mismatched `Execution_Node_ID`, and Accepted quantity targeting a non-leaf Activity. All assert fail-closed behavior before progress writes and unchanged source acceptance rows. Existing `Database.gs` guards are exercised; application source was not changed. Exact-commit CI [50639635842](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/50639635842) was queued at checkpoint creation; recheck.

Offline accepted-quantity negative coverage now includes identity presence/uniqueness, positive quantity, ancestry, leaf-targeting and node type/ID consistency. Foreign-project row treatment remains unresolved pending authoritative Quality Acceptance writer/ownership contract reconciliation. PMS-SEC-025 / DEP-127 / XWP-063 remain OPEN; TST-SEC-015 NOT_STARTED; WP-02 ACTIVE — AUDITING. No live environment or paid service used.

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
