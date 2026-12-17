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

# LATEST VERIFIED HANDOFF — USER VERIFIED 55/55 OFFLINE TESTS — 2026-12-16

This checkpoint supersedes older pending-test instructions below it.

## Repository and user-executed validation
- Authoritative branch: `modernization/control-baseline`.
- Exact tested HEAD: `5c8ec9dfe7f91ebe748be35af61786388d77de2a`.
- User ran the three offline Node.js suites from the fresh extracted branch ZIP in Windows PowerShell 5.1:
  - Physical-port adapter: **34/34 passed**.
  - Sheets adapter: **11/11 passed**.
  - Physical execution contract: **10/10 passed**.
- **55 passed; 0 failed, cancelled, skipped or todo.**
- The four newly added physical-port recovery tests all passed, covering exact update compensation, foreign after-image protection, unverified initial request event and unverified initial operation event.

## Evidence limits
These are deterministic offline tests using synthetic/injected ports. They do not establish a concrete Apps Script/Google Sheets persistence adapter, real spreadsheet behavior, concurrency safety, TEST acceptance, migration readiness, Production readiness or programme gate closure. The Sheets adapter remains a prototype; the physical-port coordinator remains an injected-port offline implementation.

## Programme status unchanged
- Gate 1: OPEN.
- Gates 2–6: NOT_STARTED.
- All 89 registered acceptance scenarios: NOT_STARTED.
- All 64 cross-work-package dependency groups: OPEN.
- No work-package completion or gate status is promoted by these tests.

## Exact next action
Run the full repository suite once from the extracted repository root using:
```powershell
node.exe --test
```
Return the complete output. A previous full-suite run on an earlier snapshot discovered 96 tests: 69 passed and 27 failed, concentrated in Node CommonJS module-boundary dependency injection (missing domain hierarchy/archive/restore and contract/authorization symbols in repository/service tests). That is prior diagnostic evidence only; verify the current HEAD result rather than assuming the same count or failures.

If the same dependency-injection failures remain, correct the repository/service factories and test wiring by passing explicit domain dependencies. Do not add permissive defaults or global fallbacks. Keep this separate from the now-passing coordinator recovery tranche. After changes, rerun affected suites and the full repository suite.

## Constraints and non-actions
Offline/synthetic work only. No SpreadsheetApp/LockService adapter, live storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication, deployment or Production change. Keep zero-cost. Preserve historical data/IDs, canonical hierarchy and no-silent-mapping rules. TEST remains mandatory before Production; Production changes require separate explicit authorization.

---

# LATEST VERIFIED HANDOFF — RECOVERY GUARD IMPLEMENTED; 4 TESTS PENDING — 2026-12-16

This checkpoint supersedes older next-action statements below it.

## Live repository checkpoint
- Authoritative branch: `modernization/control-baseline`.
- Current HEAD: `6b6535410369516f2ca7a99660fbd4c9850533e8`.
- Previous tested baseline HEAD: `d9369f82411872f863f7fcdb9e7149523975e4d7`.
- Two commits added after that baseline:
  - `7e676537a2ea80fac38adaed55e0d8e7de7a57d4` — fail closed when an initial request/operation event is not verified.
  - `6b6535410369516f2ca7a99660fbd4c9850533e8` — add four focused recovery tests.
- Only `CoreExecutionPhysicalPortAdapter.gs` and `tests/core_execution_physical_port_adapter.test.js` changed in this increment.

## Implementation change
The coordinator no longer manufactures a later state transition when the initial request IN_PROGRESS event or operation PREPARED event could not be verified:
- If the initial request event is unverified, the request reservation remains IN_PROGRESS and no operation is created.
- If the initial operation PREPARED event is unverified, the operation projection remains PREPARED; no rollback event is fabricated. Because the request's IN_PROGRESS event was verified, the request is marked INDETERMINATE.
- Normal verified transitions and exact compare-and-set compensation remain unchanged.
- Operation_Sequence and Attempt_Number remain 1 for this single-operation request flow. No retry/attempt sequencing semantics were invented.

## New tests — authored, NOT YET EXECUTED
Four tests were added:
1. Failed update projection restores the exact before-image and records APPLIED → ROLLED_BACK.
2. A foreign change during an update blocks compensation and requires reconciliation.
3. An unverified initial request event leaves the request IN_PROGRESS without a false follow-on event.
4. An unverified initial operation event leaves the attempt PREPARED and the request INDETERMINATE.

The physical-port suite is now expected to contain 34 tests (30 previously verified + 4 new tests). The new tests and source change have not yet been run. Do not claim 34/34 or 55/55.

## Exact next action
Download a fresh ZIP of `modernization/control-baseline`, extract it, and run from the repository root:

```powershell
node.exe --test tests/core_execution_physical_port_adapter.test.js
```

If it passes, run the complete three-suite offline regression:

```powershell
node.exe --test tests/core_execution_physical_contract.test.js
node.exe --test tests/core_execution_sheets_adapter.test.js
node.exe --test tests/core_execution_physical_port_adapter.test.js
```

Return the complete output. Fix any failures before extending the coordinator. Do not change operation sequence/attempt-number semantics without explicit support in the approved contract.

## Programme and environment status
Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 registered acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. No work-package completion or gate status is promoted.

Offline/injected-port code and synthetic tests only. No SpreadsheetApp/LockService adapter, storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication, deployment or Production change was authorized or performed. Keep zero-cost and all hierarchy, preservation, no-silent-mapping and explicit Production-authorization constraints binding.

---

# LATEST VERIFIED HANDOFF — 51/51 OFFLINE TESTS PASSED — 2026-12-16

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

# LATEST CONTINUATION OVERRIDE — USER VERIFIED 34/34 OFFLINE TESTS — 2026-12-16

The user ran all three Node.js suites from a fresh extracted repository ZIP and supplied terminal output confirming **34/34 passed, 0 failed**: physical contract 10/10; existing Sheets prototype 11/11; physical-port coordinator 13/13. This includes both newly added recovery tests for exact before-image restoration after failed edit audit and foreign after-image handling after an ambiguous persisted write.

The current branch source/test blobs were rechecked and match the tested suites: physical contract test `7d959d40d37672fc9fa6eaec250c3a9c10a6ad52`; Sheets adapter test `42599c67ad2fdde8076c14e29ca06e5c59d88068`; physical-port adapter test `1ae30a906a621610d945a3a47d4abd1177224357`; physical-port adapter `ca49ac3e9dd719ee77852d3df0a2945fd3c46afd`; physical contract `409f3bd7e839159b66e8c660e93174467f26ac33`.

Authoritative branch head independently verified before this handoff update: `84344de39e5587c895715d679072670acccd15fc`. The result is offline synthetic test evidence only; it does not establish a concrete Apps Script/Sheets adapter, TEST acceptance, production readiness, or programme gate closure.

**Next exact action:** continue offline failure-recovery coverage. First inspect evidence and port contracts, then add tests for evidence ownership/orphan detection (only if the port exposes sufficient enumeration), missing/duplicate/reordered/corrupt evidence across owner/payload kinds, ambiguous request/operation/event/evidence appends, projection write/read-back failures, update compensation, interrupted transitions and operation attempt sequencing. Do not add unsupported port capabilities merely to satisfy a test. Keep Gate 1 OPEN, Gates 2–6 NOT_STARTED, all 89 acceptance scenarios NOT_STARTED and all 64 cross-work-package dependency groups OPEN.

No SpreadsheetApp/LockService integration, storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment occurred. No gate/acceptance status is promoted. All programme constraints remain binding.

---

# LATEST CONTINUATION OVERRIDE — USER VERIFIED 32/32 BASELINE; RECOVERY EDGE-CASE FIXES ADDED — 2026-12-16

The user downloaded the branch snapshot at `80904545e6d68e86cd56099876d22471d29fcfca` and ran all three suites locally. The user supplied terminal output confirming **32/32 passed, 0 failed**: physical contract 10/10; existing Sheets prototype 11/11; new physical-port coordinator 11/11. These results apply to that exact earlier snapshot.

After receiving those results, branch review identified a recovery classification defect: when an entity write threw after persisting but the read-back was neither the exact before-image nor exact attempted after-image, the coordinator could incorrectly leave `entityWriteObserved` false and classify the operation as `ROLLED_BACK`. The adapter was corrected to distinguish exact no-write proof from an unknown/foreign after-image; unknown outcomes now force guarded compensation/read-back and fail closed as `ROLLBACK_FAILED`/reconciliation when exact restoration cannot be proved.

Two additional synthetic tests were added:
- failed edit audit restores the exact before-image using compare-and-set;
- ambiguous persisted write with a foreign after-image is never labelled rolled back.

The new physical-port suite now has **13 authored tests**. The two new tests and the recovery fix have **NOT YET BEEN EXECUTED**. Therefore do not report the current branch as 34/34 or as fully validated. The user’s 32/32 result remains valid for the earlier snapshot only.

Current authoritative branch HEAD was verified at `b9edc5b560c471eeffbcebda4c17a1ac813b2e78` (2026-12-16T14:28:49Z), commit message `Test update rollback and ambiguous foreign write recovery`. Adapter file blob SHA `ca49ac3e9dd719ee77852d3df0a2945fd3c46afd`; physical-port test blob SHA `1ae30a906a621610d945a3a47d4abd1177224357`.

**Next exact action:** obtain a fresh ZIP from `modernization/control-baseline` and rerun all three commands from the extracted repository root:
`node.exe --test tests/core_execution_physical_contract.test.js`
`node.exe --test tests/core_execution_sheets_adapter.test.js`
`node.exe --test tests/core_execution_physical_port_adapter.test.js`
Return all outputs. Expect the physical-port suite to report 13 tests if the new snapshot is present. Fix any failures before further implementation.

The current coordinator remains offline/injected-port code only. The old Sheets adapter remains a prototype. No SpreadsheetApp/LockService integration, storage initialization, spreadsheet provisioning, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment occurred. Keep gate and acceptance statuses unchanged; no Production authorization exists. Zero-cost and all programme architecture constraints remain binding.

# LATEST CONTINUATION OVERRIDE — PHYSICAL PORT COORDINATOR DRAFT ADDED — 2026-12-16

The authoritative branch was re-verified at `518d7158ba5cf5f67d7d42f9773e23e2ce7f9b4f` before this handoff update. The latest bounded offline tranche added:

- `CoreExecutionPhysicalPortAdapter.gs`: a new injected-port coordinator that consumes `CoreExecutionPhysicalContract.gs` builders, uses the approved plural physical entity keys at the port boundary, requires trusted actor resolution and server-validated Project scope, writes request/operation projections with append-only state events, writes OPERATION/REQUEST-owned evidence chunks, verifies reconstruction/hashes, applies unique Audit_Logs-by-Operation_ID handling, resolves ambiguous appends by exact read-back, and uses a narrow guarded create-compensation method rather than generic delete.
- `tests/core_execution_physical_port_adapter.test.js`: deterministic synthetic tests covering canonical DTOs, request replay, response evidence, ambiguous entity/audit writes, exact create compensation, foreign-change protection, post-audit response failure, authorization denial, oversized event evidence and Unicode chunking.
- Follow-up fixes cover ambiguous row/event/evidence appends, persisted projection read-back, state-event/projection alignment and validated Project scope.

**Validation boundary:** the new physical-port adapter suite is authored but NOT YET EXECUTED. Do not describe the new coordinator as passing or implementation-ready. The user previously executed the separate legacy prototype suite successfully (11/11), and the physical-contract suite separately passed (10/10). Those results do not exercise this new physical-port coordinator. The Node test harness global binding was corrected in commit `29fc60e6e5ea3dcff57b82a1ca3c6b49d76a4a26`.

**Important architecture boundary:** `CoreExecutionSheetsAdapter.gs` remains the older prototype and has not been replaced or promoted. The new physical-port coordinator is a separate offline implementation draft. It is not a SpreadsheetApp adapter and must not be connected to any spreadsheet or runtime. Further review and failure-injection coverage remain necessary, including orphan evidence detection, all projection/append ambiguity paths, update compensation, operation attempt sequencing, and failure recovery from each state transition.

**Next exact action:** download a fresh ZIP of `modernization/control-baseline` (the previous local ZIP predates these commits), extract it to a new folder, and run all three suites from that folder:
`node.exe --test tests/core_execution_physical_contract.test.js`,
`node.exe --test tests/core_execution_sheets_adapter.test.js`, and
`node.exe --test tests/core_execution_physical_port_adapter.test.js`.
Return the complete outputs. Fix failures before extending the implementation. Keep all acceptance and gate statuses unchanged.

**No environment actions:** no SpreadsheetApp/LockService runtime adapter, spreadsheet provisioning, header initialization, live binding, TEST/DEVELOP/Production mutation, migration, trigger, email, publication or deployment occurred. No permission grants were seeded. Zero-cost constraint, target hierarchy, data-preservation and explicit Production authorization constraints remain binding.

## Offline physical-contract increment — 2026-12-16

Added `CoreExecutionPhysicalContract.gs` as a pure offline module and `tests/core_execution_physical_contract.test.js` with focused Node test cases. The module centralizes exact approved ordered headers for request ledger/events, operation journal/events, evidence chunks and Audit_Logs; canonical JSON serialization; request/operation/audit row builders; operation transition validation; Unicode-safe evidence chunking and per-chunk/full SHA-256 verification through an injected hash service; and unique Audit_Logs append/read-back with Operation_ID and Audit_ID preflight plus ambiguous-write lookup (never blind retry).

The module is intentionally standalone at this increment. The existing `CoreExecutionSheetsAdapter.gs` has NOT yet been refactored to consume it; legacy prototype DTOs and the old rollback audit behavior remain in that coordinator and are still blockers. No source runtime integration, SpreadsheetApp/LockService adapter, storage initialization, or environment mutation occurred.

**Test evidence:** ten Node test cases were added. They have NOT been executed in this session. The GitHub repository returned no workflow runs and no commit status for the implementation commit. Node is installed in the working container, but the repository checkout is not mounted and outbound network access is unavailable, so the committed tests could not be executed. Treat tests as authored but unexecuted, not passing evidence.

**Next exact action:** run `node --test tests/core_execution_physical_contract.test.js` in a local Node environment, correct any failures, then refactor the injected-port coordinator to use these builders and port methods for append-only events/evidence/audit uniqueness. Remove the generic `deleteEntity` dependency and replace it with the narrowly guarded create-compensation primitive. Keep all acceptance/gate statuses unchanged.
## Latest checkpoint — physical adapter/recovery contract defined — 2026-12-16

The new `CORE_EXECUTION_PHYSICAL_ADAPTER_AND_RECOVERY_CONTRACT.md` translates the approved DEC-016/017/018/019 design into exact physical DTO mappings and port/failure semantics. It resolves the design ambiguity for:
- Request and operation DTOs using `Actor_User_ID` + immutable `Actor_Identity_Snapshot`, not `Actor_ID`.
- Evidence-ID references/chunks instead of inline before/after image JSON; REQUEST-owned `RESPONSE_JSON` evidence for large responses.
- Append-only request/operation state events and generalized OPERATION/REQUEST evidence ownership.
- One Audit_Logs row maximum per Operation_ID, resolved by lookup after ambiguous append; failure/rollback history remains in operation events.
- Exact-after-image compare-and-set compensation for an uncommitted create/update only; no ordinary delete and no overwriting foreign concurrent changes.

This is a design/contract artifact only. Existing prototype code has NOT yet been aligned to it. No runtime source was changed, no test was executed, and no spreadsheet, Apps Script project, Script Property, trigger, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed.

**Current status remains unchanged:** WP-03 AUDITING/design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependency groups OPEN. The 56 synthetic V8 tests remain prior supplemental evidence only.

**Exact next action:** implement the contract in the offline injected-port coordinator and synthetic port: canonical request/operation/audit DTOs; append-only event methods; generalized evidence chunk write/read/hash verification; unique Audit_Logs-by-Operation_ID handling; and guarded compensation. Add deterministic failure-injection tests and run them in an isolated local harness. Do not implement SpreadsheetApp/LockService or provision a disposable spreadsheet until offline exit criteria pass and separate environment authorization is obtained.

## LATEST CONTINUATION CHECKPOINT — DEC-019 authorization design approved — 2026-12-16

- DEC-019 approves the complete 28-resource × 9-action applicability matrix (252 cells) and all 14 PMO endpoint dispositions as binding target authorization design.
- The CSV registers now mark all 252 cells and 14 endpoint rows as binding. The canonical 28-resource namespace and nine-action vocabulary remain fixed; no PMO resource key or `dispatch` action is added.
- Derived PMO reads require exact source-module View grants and Project scope. Unified digest copy/export requires the complete nine-source Export union. Dispatch is blocked; trigger configuration, System Readiness/Cutover Checklist and Audit history remain trusted-Administrator-only. Escalations, PMO Snapshots, Client Presentation publication and token management remain deferred. Ordinary metadata must not expose bearer tokens/share URLs.
- DEC-019 is design approval only. No grants, source permissions, runtime, spreadsheet, environment, migration, trigger, email, publication or deployment changed. Acceptance and gate statuses remain unchanged.
- Next: resolve the documented Core Execution adapter/physical DTO mismatch, add append-only event/evidence port methods, enforce one audit row per Operation_ID, and define guarded rollback. Then prepare a bounded isolated implementation increment; a disposable Apps Script/Sheets environment requires separate explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — DEC-018 and PMO authorization disposition — 2026-12-16

- DEC-018 approved the audit/evidence addendum as a 14-table physical planning baseline. Register updates and counts are recorded above.
- Source-backed PMO authorization reconciliation is now documented in `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv` (14 rows) and §10 of `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`.
- Derived PMO reads map to exact source-module View grants; unified digest copy/export requires the exact nine-source Export union. No PMO resource key is added.
- Manual digest dispatch is blocked because `dispatch` is outside the nine-action vocabulary. Escalations, PMO Snapshots, Client Presentation publication and bearer-token management are deferred. Digest trigger configuration, System Readiness/Cutover Checklist and Audit history remain trusted-Administrator-only.
- The 28×9 matrix remains 252 evidence-backed proposal cells; the PMO disposition is a recommendation pending user approval. No grant or endpoint is authorized by this work.
- Next: obtain user approval/amendments to the complete authorization proposal; prepare the isolated Apps Script/Sheets integration, concurrency, injected-failure, quota, backup/restore and capacity test plan. Do not initialize/connect live storage, mutate TEST/DEVELOP/Production, migrate or deploy.


## Integration test readiness review — 2026-12-16

Created `CORE_EXECUTION_APPS_SCRIPT_SHEETS_INTEGRATION_TEST_PLAN.md` (SIT-01 through SIT-14). It defines an isolated disposable Apps Script V8 + Google Sheets test environment, 14 test groups, injected failure points, lock/concurrency checks, evidence hashing/chunk reconstruction, backup/restore, quota/capacity measurements and entry/exit gates.

**Important code-to-physical blockers discovered:**
- `CoreExecutionSheetsAdapter.gs` is an injected-port mutation coordinator, not a SpreadsheetApp adapter; `CoreExecutionPortRepository.gs` is also synthetic.
- Current request/operation/audit objects use `Actor_ID` and inline before/after JSON, while DEC-016/018 require `Actor_User_ID`, `Actor_Identity_Snapshot` and evidence references/chunks.
- Request/operation event and generalized evidence-chunk port methods are not yet implemented.
- The prototype can append a commit audit and later a rollback audit for the same Operation_ID, conflicting with DEC-018's unique nonblank Operation_ID in Audit_Logs.
- Failed-create compensation uses a physical delete method; define it narrowly as guarded rollback of the exact uncommitted create, not user deletion, and preserve attempt evidence.

The integration plan is ready for review, but **integration execution is not ready**. A real port, physical DTO alignment and failure/audit uniqueness redesign must precede any disposable spreadsheet test. Provisioning that test environment requires explicit authorization. No live spreadsheet, TEST/DEVELOP/Production resource, schema, trigger, Script Property, migration or deployment was accessed or changed.


---

## LATEST CONTINUATION CHECKPOINT — DEC-018 audit/evidence design approval — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`
**Base HEAD:** `1fc21dbc771885e6989d30297d84d06961dfa210` (document blob SHA; branch head independently verified before commit sequence)

### Approval and decision recorded
- User approved `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` as a physical design extension to DEC-017.
- Recorded DEC-018 in `DECISION_LOG.md`: combined Core Project Execution design is 14 physical tables, comprising the original 13-table baseline plus canonical `Audit_Logs`.
- Approved amendments: exact 14-column Audit_Logs contract; append-only immutable audit semantics; historical Audit_ID preservation only after duplicate/blank preflight; stable Actor_User_ID plus identity snapshot; canonical resource/entity/action attribution; generalized operation/request evidence ownership; and `API_Request_Ledger.Response_Evidence_ID`.
- This approval is a design planning baseline only. It does not authorize header/manifest/runtime changes, live storage access, environment mutation, migration or deployment.

### Register updates
- `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`: 803 → 828 records (+25 physical fields), 20 columns retained.
- `CANONICAL_TARGET_FIELD_DICTIONARY.csv`: 48 → 73 records (+25 fields), 11 columns retained.
- `RELATIONSHIP_REGISTER.csv`: 132 → 142 records (+10 relationships/integrity entries), eight columns retained.
- `WP03_ACCEPTANCE_TRACEABILITY.csv`: 943 → 968 records (+25 field-to-existing-scenario links), 16 columns retained.
- `FIELD_DICTIONARY_BASELINE.csv` remains unchanged as the 771-row source-evidence baseline.
- The 89 linked registered scenarios remain NOT_STARTED. No acceptance evidence was fabricated or promoted.

### Mandatory migration and implementation constraints
- Historical Audit_ID duplicate/blank preflight is mandatory. Preserve valid historical IDs; do not regenerate IDs to conceal exceptions.
- Never infer historical Actor_User_ID from email, or Project_ID/Resource_Key/Entity_Key/Entity_ID from untyped source identifiers.
- Evidence chunks are immutable, ordered, owner-typed and hash-verified; orphan/missing/duplicate chunks block terminal commit. Oversize request responses use REQUEST / RESPONSE_JSON chunks; never truncate.
- No runtime source, physical headers, manifest, live spreadsheet, TEST/DEVELOP/Production resource, migration or deployment was changed or accessed.

### Exact next action
Close the full endpoint/resource/action applicability contract. Adjudicate every PMO candidate in `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` against DEC-014's fixed 28-resource namespace; explicitly map to existing canonical resource/action with evidence, or defer/reject. Do not silently add PMO keys or `dispatch`. Preserve source-module View/Export checks, trusted-Administrator system safeguards and presentation-token redaction. Then prepare isolated Apps Script/Sheets integration, concurrency, injected-failure, quota, backup/restore and capacity tests. Keep gates and acceptance statuses unchanged.

## LATEST CONTINUATION CHECKPOINT — Core Project Execution Vertical Slice contract and isolated kernel — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this handoff refresh:** `5bf385508d13f44969c8b6d69a73e6f7d3d7f6f2`  
**Prior verified checkpoint:** `f099a4d1161dd8b8696bedb106766c1c746661fe`

### Live branch and mandatory instructions
- Rechecked the branch list: `main`, `audit/repository-review`, `modernization/control-baseline`. The authoritative branch remains unchanged.
- Read the latest `NEXT_SESSION_CONTINUATION_PROMPT.md`, `MASTER_CONTROL.md`, `DECISION_LOG.md`, `WORK_PACKAGE_STATUS.md`, `SESSION_HANDOFF.md`, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md` and `TARGET_STATE_PRODUCT_BLUEPRINT.md`.
- The authoritative branch HEAD was identical to `f099a4d1161dd8b8696bedb106766c1c746661fe` before this tranche. No intervening branch changes were found.

### Concrete domain contract and code added
- `058eaa92f008a819cf347cb10a9e7c5041ba9388` — added `docs/modernization/CORE_EXECUTION_VERTICAL_SLICE_CONTRACT.md`.
- `bfc8d0be532f8d6e4c8df872eb850f3c017f884d` — added `CoreExecutionDomain.gs`, a pure, persistence-independent domain kernel.
- `cec723f2df4891f3638016ba35610a1456331455` — added `tests/core_execution_domain.test.js`.
- `d87b78c04e4561096016b6f7ab98e9a0016ac6ec` — corrected the typed-identity synthetic fixture.
- `efe8d8186087d69e5aba70b191d438f30dc793fe` — made the authorization kernel fail closed on unknown resources/actions and authenticated User_ID mismatch.
- `d6fe88ad3507b444a70bda9a5eeb73055b6c6442` — added fail-closed authorization edge-case tests.
- `8942ab1a2e879fce57bddb7ab967c05cedfd074d` — updated `WORK_PACKAGE_STATUS.md`.
- `5bf385508d13f44969c8b6d69a73e6f7d3d7f6f2` — advanced `NEXT_SESSION_CONTINUATION_PROMPT.md`.

### Contract coverage
The domain contract defines:
- immutable typed identity for Project_ID, Module_ID, Activity_ID, Task_ID and Sub_Task_ID;
- exact immediate-parent relationships and same-Project ancestry;
- ACTIVE/ARCHIVED lifecycle as a proposed domain vocabulary separate from workflow Status;
- Assignment_ID + canonical resource + action grant resolution, default deny, and role labels as descriptive only;
- identity-derived trusted Administrator authority and administrator-only system operations;
- separate Archive/Restore actions, bottom-up archive and top-down restore preconditions;
- persistence, idempotency, audit, concurrency and minimal UI service boundaries;
- entry/exit conditions before integrating the kernel with live Apps Script services.

### Test evidence
- Executed all 17 tests from `tests/core_execution_domain.test.js` against the committed `CoreExecutionDomain.gs` source in an isolated JavaScript harness; all 17 passed.
- The harness exercised valid hierarchy, cross-Project parent rejection, missing parent, typed IDs, duplicate IDs, lifecycle ancestry, explicit Assignment grants, cross-Project denial, inactive/ambiguous assignments, role-label spoofing, trusted Administrator, unknown resource/action denial, identity mismatch, archive and restore preconditions.
- This is pure-domain contract test evidence only. It is not a native Apps Script runtime test, persistence adapter integration, UI test, migration rehearsal or any of the 89 registered programme acceptance scenarios.

### Important source integration findings
Read-only source inspection confirmed:
- Current `Security.gs` still derives effective access from role ceilings and role/resource rows. This is incompatible with the binding Assignment_ID-scoped model in DEC-008/009 and must be replaced at the target authorization boundary; no role-derived grants or dual-write.
- Current Project creation creates a Project Assignment as a side effect. Target Assignment creation must be an explicit Administrator-governed operation; do not infer grants from Project_Role/Assigned_Role.
- Current hierarchy endpoints and storage are coupled to source-era names/structures. The target must expose canonical entity names and IDs, not compatibility aliases in the target UI/API.
- `Database.gs` uses Google Sheets row mutation and LockService; it does not provide relational FKs or general multi-table transactions. Persistence must enforce integrity and guarded compensation explicitly.

### Status and non-actions
- WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 registered acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.
- The domain contract and lifecycle vocabulary remain proposed; no canonical physical schema or permission-grant table was approved.
- The pure kernel is not integrated into current API endpoints, persistence, authorization or UI.
- No live spreadsheet/database, TEST, DEVELOP or Production resource was accessed or changed. No schema initialization, migration, import/export, deployment or permission grant seeding occurred.
- Existing zero-cost, ID/history preservation, no silent correction, TEST-before-Production and explicit Production authorization constraints remain binding.

### Exact next action
Define the concrete physical field/relationship contract and persistence adapter for the five canonical hierarchy entities and Assignment_ID-scoped grants, using the domain contract and binding DEC-008/009/013/014. Then map the exact existing server/UI consumers that must be replaced and specify how the current role-ceiling resolver and implicit Project Assignment creation are removed without dual-write. Keep this design-only until the physical contract and integration plan are approved; then implement the first isolated repository adapter and service operations against synthetic fixtures. Do not modify a live spreadsheet or Production, do not request TEST/DEVELOP exports for this design work, and do not switch platforms without the zero-cost capability evidence and approval.

---

## LATEST CONTINUATION CHECKPOINT — user-directed target-first modernization — 2026-12-16

**Authoritative branch:** modernization/control-baseline  
**Branch HEAD before this handoff refresh:** 862b1e0c943ab060adc781e4c7fa22a437e26e9f  
**Prior verified branch HEAD before this design tranche:** d34d3688f81ae17e36b6b5f9aad3918daa7a9c73

### User direction and binding process change
The user confirmed that TEST and DEVELOP datasets are not available and authorized a redesign based on international project-management standards and publicly available working project-control systems. The user also directed that the programme not spend excessive time auditing legacy data that is unavailable or difficult to validate.

DEC-015 now records the binding interpretation:
- Target-state product design, domain modeling, authorization-model design and offline application development are not blocked by TEST/DEVELOP datasets.
- Use recognized project-management/project-controls practices and approved business capabilities to define the target product.
- Use clearly synthetic, isolated fixtures for deterministic offline functional/security tests. Synthetic data is not real environment data and must never be seeded into Production.
- Independent environment snapshots remain required for environment-specific row-level migration reconciliation and legacy Assignment-specific permission migration.
- TEST validation before Production and explicit Production authorization remain mandatory.
- Do not reproduce every legacy field by default. A target field must be justified by a business workflow, control, report, integration, historical-evidence requirement or approved migration need.

### New target-state design baseline
Created docs/modernization/TARGET_STATE_PRODUCT_BLUEPRINT.md in commit 6707edbc7e2574a7caac965208bd2f599e1c0cc2. It defines:
- Standards references: ISO 21502:2020, PMI PMBOK Guide Eighth Edition, GAO schedule and cost-estimating guides, and OpenProject product patterns.
- Product domains covering governance, canonical hierarchy, schedule/baselines, resources/workload, progress/performance, cost/procurement, risk/issues/change, quality/compliance, documents/collaboration, reporting, security and audit.
- End-to-end initiation, setup, planning, execution, monitoring/control, change and close workflows.
- Conceptual domain grouping without pretending to approve physical fields/types/defaults.
- Synthetic fixture coverage, offline testing principles, target-first migration strategy and delivery phases.
- First proposed development increment: Core Project Execution Vertical Slice across Project/Module/Activity/Task/Sub-Task, Assignment-scoped authorization, hierarchy/lifecycle validation, audit/idempotency, minimal UI and offline tests.
- Runtime platform choice remains open pending a zero-cost capability assessment. No platform switch is approved.

### Control-document updates
- fe7ad272884f1ad4db38641fe752da1d244eb489 — added binding DEC-015 to DECISION_LOG.md.
- ec3ed666225907acf005f86348d86a0a9a3cdad0 — updated MASTER_CONTROL.md with the target-state design/evidence boundary and blueprint reference.
- c89bbe538cc2543c4da0acfcdeb432da4a86a689 — updated WORK_PACKAGE_STATUS.md with the new direction and unchanged gate/test status.
- 862b1e0c943ab060adc781e4c7fa22a437e26e9f — updated NEXT_SESSION_CONTINUATION_PROMPT.md to supersede earlier TEST/DEVELOP-as-design-prerequisite instructions.
- 8188e35869c2a2c45351269b0ec6afcf30ab3510 — recorded read-only current-platform reconnaissance in TARGET_STATE_PRODUCT_BLUEPRINT.md.
- 018010c8fae8399db4e2417527942a11b7dafb47 — recorded the current platform candidate and proof obligations in WORK_PACKAGE_STATUS.md.
- 47ff0a702eac9dd74ea266e97cafa9ea33ab6974 — updated the continuation prompt with the source-backed runtime findings.
- This handoff refresh records the exact continuation point after those commits.

### Current runtime platform reconnaissance — read-only

Inspected the authoritative-branch source files:
- Code.gs: 575,273 characters; 213 server functions; web-app entry uses doGet, HtmlService and ContentService; includes project, hierarchy, schedule, baseline and controls API endpoints.
- Database.gs: 120,775 characters; 43 functions; uses SpreadsheetApp, LockService and PropertiesService; includes record access/mutation, ID generation, cache and schedule-calendar helpers.
- Security.gs: 143,052 characters; 53 functions; includes authentication, effective permission resolution, Project Assignment scope and server-side authorization.
- index.html: 557,870 characters; 258 browser functions; calls the server through google.script.run and uses browser storage.
- No root appsscript.json or package.json was found at the checked paths.

Recommendation: keep the existing Google Apps Script + Google Sheets platform as the initial zero-additional-cost candidate, not an unconditional final decision. Its suitability must be proven with isolated synthetic tests for referential integrity, lock/concurrency behavior, retries/idempotency, rollback/compensation, backup/restore and performance/quotas. Put persistence behind explicit domain-facing interfaces. No platform switch, paid dependency or live spreadsheet mutation is authorized by this assessment.

### Programme status and non-actions
- WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.
- No canonical physical schema was approved. The blueprint is a proposed product/domain baseline, not a physical schema.
- No application source code, runtime schema, live spreadsheet, database, TEST, DEVELOP or Production resource was changed or accessed.
- No tests were executed, no migration/import/export occurred, no permission grants were seeded and no deployment occurred.
- No audit/dependency/test register status was promoted. No additional finding or dependency ID was created.
- Existing migration safeguards, zero-cost policy, historical ID preservation, no silent correction, TEST-first and explicit Production authorization remain binding.

### Exact next action
Use the completed source-stack reconnaissance to define the concrete domain/service contracts, persistence interface and deterministic synthetic test harness for the Core Project Execution Vertical Slice. Start with the Project → Module → Activity → Task → Sub-Task path, Assignment-scoped authorization, ancestry/lifecycle validation, audit/idempotency and minimal UI. Keep the existing Apps Script + Sheets platform as the initial candidate and prove its limits before committing to it. Do not request TEST/DEVELOP exports for this work. Keep migration-specific reconciliation and legacy Assignment grant migration as a separate later workstream requiring actual source snapshots. Do not switch platforms or mutate any live environment without the relevant approval.

---

## LATEST CONTINUATION CHECKPOINT — live repository and schema closure matrix review — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Verified HEAD before this documentation update:** `c4fd2ace8bfc42f0e5436f7c4e510d0b5d5a8df0`.

### Documentation updates from this continuation
- `6e63ba9edb5ed244d8e77868400f258c357c2a56` — recorded this live repository/schema closure review in `SESSION_HANDOFF.md`.
- `2174deac131769976fd9f3889923a7a5803c61d8` — recorded the same substantive checkpoint in `WORK_PACKAGE_STATUS.md`; this was the verified branch HEAD before this handoff refresh.
- Read-back verification succeeded for both updated files. No other repository files were changed in this tranche.
- No application source changes, runtime schema changes, tests, migrations, imports/exports, environment mutations or deployments occurred.

### Live repository verification
- Repository default branch is `main`; authoritative programme branch remains `modernization/control-baseline`.
- Current branch heads: authoritative `c4fd2ace8bfc42f0e5436f7c4e510d0b5d5a8df0`; `main` `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; `audit/repository-review` `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- Compare results: authoritative branch is 1,896 commits ahead / four behind `main`, and 1,896 ahead / 421 behind `audit/repository-review`. Branches are divergent. No merge or branch switch was performed.
- The latest handoff commit is `c4fd2ace8bfc42f0e5436f7c4e510d0b5d5a8df0`; this supersedes the prior pre-handoff SHA recorded in the previous checkpoint.

### Canonical schema closure matrix — reviewed, not rebuilt
- Existing `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` is present (755 data records; 20 columns; blob SHA `72bb97e22024a923d46f52748461e96d381cce37`). Do not recreate it.
- Record composition: 94 FIELD_DICTIONARY, 496 ACCEPTANCE_CROSSWALK, 40 STATUS_RECONCILIATION, 124 RELATIONSHIP_REGISTER and one CANONICAL_TARGET_RELATIONSHIP.
- The 94 dictionary records comprise all 67 PARTIAL_EVIDENCE and five UNCLASSIFIED fields, plus 22 selected VERIFIED_SOURCE_REVIEW fields. They are not a duplicate 771-row dictionary.
- Across the 496 acceptance-crosswalk records, traceability is 135 DIRECT_CANDIDATE, 54 REVIEW_AMBIGUOUS and 307 NOT_EXPLICITLY_MAPPED. Semantic review is 437 CONFIRMED_SCOPE_CANDIDATE, 56 REVIEWED_PARTIAL and three EVIDENCE_GAP.
- All 124 relationship-register rows have classified reference semantics but remain `TARGET_SEMANTICS_CLASSIFIED_CONTRACT_RECONCILIATION_REQUIRED`; the 40 status-reconciliation rows remain `METADATA_RECONCILED_TARGET_CONTRACT_OPEN`.
- The matrix contains proposed dispositions and closure rules, not an approved physical schema. The current runtime 47-table manifest remains non-authoritative. Do not promote dictionary statuses, infer types/defaults, or publish canonical schema JSON until each affected field and relationship contract is closed and approved.

### Design conclusions and bounded package preparation
- Existing typed-reference register contains 124 reference records with explicit reference kinds, Project-scope/ancestry rules, migration exception classes and fail-closed handling. These are design evidence, not row-level migration results.
- The migration plan already defines immutable row-level exception evidence and classes for identity, FK, ancestry, typed references, JSON references, version history, assignment identity, actor snapshots, status domains, scope sentinels and provenance. Exception counts remain NOT YET MEASURED because no independent environment snapshots were read.
- First bounded implementation package candidate: WP-03 schema-registry/initializer/diagnostic parity, limited to versioned approved schema representation, registry/initializer generation, exact ordered-header diagnostics and deterministic offline tests. Exclude data migration, permission grant seeding, live binding changes, UI/workflow refactors and Production. This package is NOT READY until the canonical schema contract and permission-seed boundary are approved; any TEST mutation requires separate explicit authorization.
- Existing acceptance scenarios to reuse include TST-SCH-001 and TST-SCH-002. They remain NOT_STARTED; no tests were executed.

### Environment evidence boundary
- The prior pasted four-table dataset is recorded as Production evidence; the uploaded `Sample Legacy Google Sheet Database.xlsx` is a separate sample legacy workbook and is not a TEST or DEVELOP snapshot.
- No independent TEST or DEVELOP exports for `Role_Permissions`, `Project_Assignments`, `Users` and `Projects` were found in the current repository checkpoint or searchable Library. Do not ask the user to resupply the already-provided Production payload. Do not infer TEST/DEVELOP from the sample workbook or Production.
- No source spreadsheet, TEST, DEVELOP or Production resource was accessed or modified. No application source/runtime schema change, migration, import/export, deployment or test was performed.

### Exact next action
Continue design-only closure using the existing 755-record matrix and 124-row typed-reference register: resolve crosswalk rows from already-recorded evidence where possible; keep unsupported or ambiguous rows explicitly open; complete field/FK migration dispositions, collision-safe staging, reconciliation and rollback design. In parallel, the permission migration remains blocked on independent read-only TEST and DEVELOP snapshots for the four named tables. Then finalize the canonical schema specification and assess the first bounded WP-03 package against Gate 2/3 prerequisites. No runtime schema change until those prerequisites and the relevant environment authorization are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — source-era resource row disposition — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD immediately before this handoff update:** `3cf631d24d2d73a3da710261974f7cab82556b0e`.

### Completed
- Inspected all 35 source-era resource rows (five keys × seven roles) in the uploaded workbook, including all seven action values.
- Recorded the exact role/action patterns in `ROLE_PERMISSION_CONTRACT_AUDIT.md` section 19. Administrator and the three broad-privilege roles have all seven flags TRUE on all five source-era keys; Management and Client have View only; Project Team Member has View/Create/Edit on `Schedule_Activities` and `Dependencies`, View only on `WBS_Schedule` and `Gantt_Chart`, and no `WBS_Structure` grant.
- Applied the existing target applicability matrix:
  - `WBS_Structure` spans four entity resources; Approve/Import are unsupported on all four, and Delete is unsupported for Tasks/Sub_Tasks. Do not fan out.
  - `Schedule_Activities` is an Activities candidate; dependency edge changes additionally require Schedule_Dependencies.
  - `Dependencies` is a Schedule_Dependencies candidate; Activity dependency changes additionally require Activities; Delete remains conditional logical deactivation.
  - `Gantt_Chart` maps to Project_Schedule under DEC-014; Create/Delete/Import are unsupported there.
  - `WBS_Schedule` remains a broad multi-resource endpoint gate; no single target grant is valid.
- Refined PMS-SEC-023 and DEP-125 with this disposition and updated `WORK_PACKAGE_STATUS.md`. No target grants were created; no source row was modified; no migration was executed.

### Latest documentation commits
- `0390b549458e4a310a3ba427da53b56c76bbda00` — source-era resource/action disposition.
- `ce47cb4e60c0984092f409e364f0c32c80cfc44b` — PMS-SEC-023 update.
- `475eb5bf4c5040cbc67fca07a5c0b2301899b622` — DEP-125 update.
- `375a128dd6dd3f062335edbe9e7ba6d3252284aa` — work-package status update.
- `3cf631d24d2d73a3da710261974f7cab82556b0e` — refreshed `NEXT_SESSION_CONTINUATION_PROMPT.md` with the live workbook/permission checkpoint, current counts and superseding next action.
- This handoff update is the only additional file in the next commit.

### Exact next action
Obtain and reconcile independent read-only TEST and DEVELOP permission snapshots (Role_Permissions, Project_Assignments, Users and Projects). Do not infer either environment from the sample workbook or from Production. The 324 S cells remain candidates only and require explicit Assignment_ID mapping; the sample contains one Administrator assignment and no non-Administrator assignment examples. Preserve the 147 N, six A and 12 C exceptions, and keep WBS_Schedule endpoint decomposition open. Then continue field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — source action applicability comparison — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD immediately before this handoff update:** `1be248a18ec0366d96677ddba911196dff39eb29`.

### Completed after the resource-name crosswalk
- Compared the 132 non-Administrator rows for the 22 exact-name source resources with the binding 28-resource × nine-action applicability matrix in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 57.
- Result: 324 source TRUE cells fall in S (source-supported) cells and are candidates only; 147 fall in N (unsupported) cells; six fall in A (trusted-Administrator-only) cells; 12 fall in C (conditional) cells; zero fall in SYS cells.
- Per-role applicability results:
  - Project Director: 85 S, 49 N, 2 A, 0 SYS, 4 C.
  - Project Manager: 85 S, 49 N, 2 A, 0 SYS, 4 C.
  - Assistant Project Manager: 85 S, 49 N, 2 A, 0 SYS, 4 C.
  - Management: 19 S, all other categories zero.
  - Project Team Member: 40 S, all other categories zero.
  - Client: 10 S, all other categories zero.
- The 147 N cells, six A cells and 12 C cells are not transferable as ordinary assignment grants. The 12 C cells require the exact target operation/state conditions. The 324 S cells are not yet target grants because source identity is role-based and the workbook has only one Administrator assignment.
- The 35 source-era rows (five source-era resource keys × seven roles) remain unresolved for per-action endpoint decomposition. The six canonical resource keys absent from the source permission table remain unseeded.
- Updated section 18 of `ROLE_PERMISSION_CONTRACT_AUDIT.md`, PMS-SEC-023, DEP-125 and the current work-package status with this exception report. No finding/dependency/test was closed.

### Latest documentation commits
- `dc94e7b01742803180f33d5d89819fb2dece020e` — source action applicability exception report.
- `a5ec3e3b603a7b341703a1cdf308e4b962780d6d` — corrected source action applicability counts.
- `6bce536fe738cd3464845364bdb15f3212308fd3` — PMS-SEC-023 action exception evidence.
- `393c15f07809aed8f1f6d833bc423b2916793e55` — DEP-125 action exception evidence.
- `1be248a18ec0366d96677ddba911196dff39eb29` — work-package status checkpoint.
- This handoff update is the only additional file in the next commit. No application source or runtime resource was changed.

### Exact next action
Complete the per-action disposition of the 35 source-era resource rows using the existing endpoint crosswalk and target applicability matrix; preserve unresolved/ambiguous rows without fan-out. Then independently confirm TEST and DEVELOP permission snapshots before any assignment-specific migration mapping. Continue field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — permission resource namespace crosswalk — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD immediately before this handoff update:** `d937cd6e565b796eb119a0863a76071d51dd51c1`.

### Completed after the workbook inventory checkpoint
- Extended `ROLE_PERMISSION_CONTRACT_AUDIT.md` section 16 with deterministic row validation and per-role source action counts; added section 17 with the source-to-canonical resource namespace crosswalk.
- Verified `Permission_ID` values are unique, contiguous and ordered `PRM-0001`–`PRM-0189`; all seven action columns contain strict 0/1 values and no blanks/invalid values; no duplicate `Role_Name` + source resource pair exists.
- Per-role TRUE counts across the 27 source resource rows:
  - Administrator: View/Create/Edit/Delete/Approve/Import/Export = 27 each.
  - Assistant Project Manager: 25 each.
  - Client: View 15; all write/Approve/Import/Export actions 0.
  - Management: View 24; all write/Approve/Import/Export actions 0.
  - Project Director and Project Manager: 25 each.
  - Project Team Member: View 21, Create 13, Edit 13, Export 1; Delete/Approve/Import 0.
- Classified 22 source resource names as exact-name matches with DEC-014's canonical namespace, subject to action applicability. Three exact-name matches (`Users_Admin`, `Audit_Logs` and system database Import/Export) remain trusted-Administrator-only.
- Recorded the five source-era resource decompositions: `WBS_Structure` is not one-to-one with Modules/Activities/Tasks/Sub_Tasks; `WBS_Schedule` is a multi-resource source gate; `Schedule_Activities` maps to Activities with a second Schedule_Dependencies check where applicable; `Dependencies` maps to Schedule_Dependencies with Activities also required for Activity dependency edits; `Gantt_Chart` maps to Project_Schedule. No role-based grant fan-out or target grant seeding is authorized.
- Updated `WORK_PACKAGE_STATUS.md` so the completed resource-name crosswalk is distinguished from the still-open action-level mapping and assignment-specific grant migration.

### Latest documentation commits
- `0a3083b88b8b58536639c3d531164e9e38aeab8c` — deterministic sample permission counts.
- `ee1753b7f0bae1fd6e4f4f0a3502bbe79a94ebd4` — source resource namespace crosswalk.
- `d937cd6e565b796eb119a0863a76071d51dd51c1` — work-package status update.
- This handoff update is the only additional file in the next commit. No application source was modified.

### Exact next action
Complete action-level applicability and endpoint mapping for the 28 canonical resources and nine target actions, using the source-row inventory and binding DEC-008/009/013/014. The resource-name crosswalk is source evidence only. Assignment-specific target grant migration remains OPEN because the sample contains only one Administrator assignment and no non-Administrator assignment examples. Do not fan out grants to the six absent canonical keys or seed target grants. Then continue field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — uploaded workbook source inventory and schema parity — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD immediately before this handoff update:** `184374d819e0ca10cb268dc3383c27cac4882888`.

### Live repository verification
- Authoritative branch remains `modernization/control-baseline`; default branch `main` is not authoritative.
- Branch heads verified at the start of this continuation: authoritative branch `4c35adfc414cb6c654d97af2ffb4137c56fe9a2f`; `main` `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; `audit/repository-review` `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- This continuation advanced only the authoritative branch. Documentation commits in this tranche:
  - `99faac18f1f07673f8fd5f908c6ff796bdcbd951` — direct endpoint/action preflight, section 67.
  - `8e65004772474006ec0603c2148e28806dcebfa8` — prior direct endpoint checkpoint.
  - `9ada8fd27932b1b4c17acf534dbe6eff85f6635e` — PMO snapshot completeness, section 68.
  - `118641bd2dcc2df463b749e8d910720d9a991ade` — DEP-100 evidence refinement.
  - `6cf3e9af4e5d72a1c198f5db32f55ab410704156` — uploaded workbook schema/source reconciliation.
  - `ec51206b033c14d5cb85d08506c32e68c590cd96` — sample permission source-row inventory.
  - `0e1534a0999a770d1a574afbfbca48872ea13031` — PMS-SEC-023 source evidence.
  - `c0fc4a81766fb0f78283737be4dee94122901586` — DEP-125 source evidence.
  - `184374d819e0ca10cb268dc3383c27cac4882888` — work-package status checkpoint.
- No merge/switch occurred and no application source code was committed.

### Uploaded workbook inventory — completed read-only
Workbook `Sample Legacy Google Sheet Database.xlsx` is at the repository root, uploaded in commit `4c35adfc414cb6c654d97af2ffb4137c56fe9a2f`; blob SHA `3a1df37ddaec05069e0da0f2b9d032277180a7c8`.

- Parsed 47 worksheets. All 47 names match `SCHEMA_INVENTORY.csv`; all ordered headers match exactly. Zero missing/extra sheets and zero header mismatches.
- Workbook has 771 header fields. The 771 unique `FIELD_DICTIONARY_BASELINE.csv` table/field pairs match the workbook/schema inventory exactly. This confirms header parity only; it does not approve target field contracts.
- There are 195 populated data rows across six sheets: Users 1; Role_Permissions 189; Project_Assignments 1; Audit_Logs 2; Projects 1; API_Request_Ledger 1. The other 41 worksheets are header-only.
- The four hierarchy source sheets (`Main_WBS`, `Activities_Schedule`, `Sub_Activities`, `Tasks`) and schedule dependency/baseline/calendar tables are empty in this sample. The workbook contains no populated execution hierarchy rows, historical execution IDs or dependency edges. Do not infer that live/Production tables are empty from this sample.
- `Auth_Credentials` and `Auth_Sessions` are header-only; there are no credential/session rows in this workbook.
- The four source hierarchy storage mappings match the existing mapping register: `Main_WBS` → `Modules`; `Activities_Schedule` → `Activities`; `Sub_Activities` → `Tasks`; source `Tasks` → `Sub_Tasks`. Project remains `Projects`. No target headers/types/FKs were approved.

### Permission source-row inventory — completed for the sample workbook
- `Role_Permissions` has 189 rows, exactly seven roles × 27 source resource names. Every one of the seven action cells is populated. No duplicate Permission_ID or duplicate Role_Name/resource pair was found.
- Five source-era keys are `WBS_Structure`, `WBS_Schedule`, `Schedule_Activities`, `Dependencies` and `Gantt_Chart`. Six canonical DEC-014 keys are absent from the source permission table: `Modules`, `Activities`, `Tasks`, `Sub_Tasks`, `Project_Schedule` and `Schedule_Dependencies`.
- The sample contains one active Administrator User and one active Project Assignment linked to `PRJ-BSCS`. It does not contain non-Administrator assignment examples from which to infer assignment-grant migration.
- Workbook row counts/identifiers align with the previously recorded metadata for the user's pasted Production data, but exact cell-for-cell equivalence is not established. The original pasted Production row bodies remain unrecovered. Do not ask the user to resupply them.
- No role-based fan-out, legacy-key carry-forward or target grant seeding is approved. The target remains Assignment_ID × canonical Resource_Key under DEC-008/009/014.

### Authorization review completed in this tranche
- Section 67 records direct endpoint findings, including the single `WBS_Schedule.export` gate over a nine-tab/eight-canonical-resource schedule CSV bundle; target behavior requires atomic per-source Export preauthorization.
- Section 68 records that PMO contributor readers apply source View gates, but the snapshot aggregation layer drops source coverage metadata and can persist partial/restricted alert or overdue counts as ordinary numeric values. Target behavior must preauthorize all required source Views or persist explicit completeness metadata and distinguish restricted/partial from verified zero.
- DEP-100 and DEP-125 and PMS-SEC-023 were refined with this evidence; no new finding, dependency or decision IDs were created.
- Existing independent safeguards remain: trusted Administrator, Project assignment, ownership, ancestry, active Project, workflow/state, audit, lock and rollback. No gate or acceptance test was closed.

### Current programme position
- WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.
- Field dictionary remains 771 rows: 699 VERIFIED_SOURCE_REVIEW, 67 PARTIAL_EVIDENCE and five UNCLASSIFIED. Workbook header parity does not promote any field metadata or close field/FK contracts.
- No canonical physical schema or bounded implementation package is approved. No runtime implementation or migration is authorized.

### Safety and non-actions
Read-only repository/workbook inspection and documentation updates only. No application source, runtime schema, permission row, live spreadsheet, database, Script Property, trigger, TEST or Production resource was changed or accessed. No test, import/export, migration or deployment was executed. Zero additional operating cost, historical ID preservation, no silent corrections, TEST-first and explicit Production authorization remain binding.

### Exact next action
Complete the source-to-target permission resource/action reconciliation using the now-inventoried 189 sample rows and binding DEC-008/009/013/014. Keep source-era resource names only as migration references; do not fan out grants to the six absent canonical keys or create assignment grants without explicit reviewed mapping. Then continue the remaining field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package. Recover/compare the original pasted Production payload only if it becomes available in prior conversation context; do not ask the user to resupply it. TEST and DEVELOP evidence must be confirmed independently.

---

## LATEST CONTINUATION CHECKPOINT — direct endpoint and composite export parity preflight — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Audit update commit:** `99faac18f1f07673f8fd5f908c6ff796bdcbd951`  
**HEAD immediately before this handoff update:** `99faac18f1f07673f8fd5f908c6ff796bdcbd951`.

### Live repository verification
- Repository default branch remains `main`; authoritative programme branch remains `modernization/control-baseline`.
- Branch heads verified at the start of this continuation: `modernization/control-baseline` `4c35adfc414cb6c654d97af2ffb4137c56fe9a2f`; `main` `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9`; `audit/repository-review` `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- The authoritative branch already contained the single workbook-upload commit beyond the previous handoff checkpoint. This tranche adds one security-audit documentation commit only. No branch merge/switch occurred.

### Completed this tranche
- Read the mandatory continuation prompt and required control documents from the live authoritative branch before work.
- Rechecked current `Code.gs`, `Security.gs`, `Database.gs` and `EVM.gs` revisions and extended the existing `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` with section 67. No new audit artifact, finding ID, dependency ID or binding decision was created.
- Confirmed source-specific View checks in Project Overview, Portfolio, Executive Dashboard, Progress/Weekly Reports, Project Controls Inputs and Procurement/Financial composite readers. Confirmed `apiGetProjectModuleReportData()` applies the selected resource's Export action.
- Confirmed `apiSaveExecutionDependency()` preauthorizes Create/Edit before node lookup and selects Edit for existing relationships; confirmed Project Calendar assignment delegates to a helper that rechecks schedule Edit and Project assignment under lock. These remain source-era identifiers to be mapped to the DEC-014 target namespace, not target keys.
- Confirmed the schedule CSV export currently gates a nine-tab bundle with one `WBS_Schedule.export` check. The bundle spans eight canonical source resources: Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables. Target export must preauthorize every included source grant atomically and return no partial CSV. This refines existing PMS-SEC-003/PMS-SEC-016 and DEP-104/DEP-125; no duplicate finding or dependency was created.
- Reconfirmed that `apiGetProjectRegisterData()` page-only access, Project Archive/Restore Edit substitution, and Gantt/calendar source-era keys are already tracked; they were not duplicated.
- Confirmed the effective role ceiling denies Users_Admin and Audit_Logs to non-Administrators; this preserves the trusted-Administrator-only system boundary.
- Read back section 67 after the audit update and confirmed its heading, composite-export finding and closure implications are present.

### Existing PRODUCTION permission evidence recovery
- The 2026-12-15 conversation metadata confirms the previously supplied PRODUCTION datasets: `Role_Permissions` (189 rows, `PRM-0001`–`PRM-0189`), `Project_Assignments` (`ASG-0001`), `Users` (`USR-001`) and `Projects` (`PRJ-BSCS`), with the recorded identity chain `USR-001 → ASG-0001 → PRJ-BSCS`.
- Prior conversation metadata also records an earlier inventory summary of seven roles and 27 modules per role. The exact original row payload was not returned by the current history-recovery result, so no deterministic row-level reclassification or grant mapping is claimed. Do not ask the user to resupply it merely because the payload is not in the repository.
- TEST and DEVELOP permission snapshots remain unconfirmed and must be assessed independently.

### Workbook evidence status
- `Sample Legacy Google Sheet Database.xlsx` is present at the repository root on the authoritative branch, uploaded in commit `4c35adfc414cb6c654d97af2ffb4137c56fe9a2f` (blob SHA `3a1df37ddaec05069e0da0f2b9d032277180a7c8`; 88,487 bytes).
- Repository presence and identity are verified, but the workbook's worksheets, headers and row contents have not yet been inspected. Treat it only as legacy-source evidence; no legacy structure or name becomes a target convention.
- No application source, runtime schema, spreadsheet, database, Script Property, trigger, TEST or Production resource was changed or accessed. No tests, export, import, migration or deployment was executed.

### Current programme position
- WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.
- The permission/action design remains subject to design closure under DEC-008/009/013/014. No canonical physical schema or bounded implementation package has passed readiness review.
- The new audit section is source evidence only. It does not close any finding, dependency, acceptance scenario or gate.

### Exact next action
Continue the remaining direct and indirect server-side endpoint/action census only where the current source audit shows an unresolved authorization contract; prioritize composite source preauthorization, exact Create/Edit/Approve/Delete separation and trusted-Administrator-only boundaries. In parallel, continue recovery of the original PRODUCTION pasted row payload without asking the user to resupply it, and complete an actual worksheet/header/row inventory of the already-uploaded legacy workbook when its binary contents can be read. Then complete field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — indirect permission endpoint parity review — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD before this handoff update:** `be758a781e31950e0df8cffba1ac32a1f83577bf`.

### Live repository verification
- Default branch: `main`; authoritative programme branch: `modernization/control-baseline`.
- Branch heads at the beginning of this continuation: authoritative branch `1e90a3b04d234f0956687f8a0c13c864e29e3701`; `main` `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- This continuation advanced only `modernization/control-baseline`. Documentation commits in order: `cb1fc3b92caa59f80b9cf94bcc6338809d27ab92` (page/WBS parity audit), `9017fb92a01de7f6164d8753935cfaabf9488ff9` (status), `3d6eef01e535de20a1e9becf366712265d39ec50` (handoff), `8305db6c2d9f68a785909f8278b9af8bc31972ce` (indirect endpoint audit), and `be758a781e31950e0df8cffba1ac32a1f83577bf` (status). No branch merge/switch occurred.

### Completed this tranche
- Extended `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` with sections 65–66. Source revisions inspected: `Security.gs` SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`, `Code.gs` SHA `0531ce3706fa77fa894a5bec81caea1532874b84`, and `index.html` SHA `99db8255043f6a05628e4c6732a2efb227a7a30f`.
- Section 65 records role-derived page visibility, Project Register's page-only read gate, mixed WBS role/source-resource capability flags, and the `Excel_Import_Export` visibility mismatch with the trusted-Administrator-only applicability classification.
- Section 66 maps the fixed-role `assertPrivilegedManagementRole_()`, `assertPrivilegedWbsRole_()` and `assertScheduleActivityPermission_()` helpers and their endpoint families. It distinguishes positive source-module View checks in selected composite readers from missing contributor preauthorization in PMO snapshot read/capture paths.
- Recorded trusted-Administrator-only boundaries for trigger status/configuration and system readiness, the use of Projects Edit for escalation create/update and snapshot capture, the absence of an approved PMO dispatch grant, and Client Presentation scope response exposure of bearer `Share_Token` values.
- Retained Project assignment, ownership, parent/ancestry, active-Project, workflow/state, source-module View, audit and trusted-Administrator safeguards as independent target requirements. Reused existing DEP-009, DEP-073, DEP-100, DEP-125 and related security findings; no new IDs or decisions were created.

### Corrected previously supplied PRODUCTION source evidence
The user had already pasted these four PRODUCTION datasets in the 2026-12-15 conversation:
- `Role_Permissions`: 189 rows (`PRM-0001`–`PRM-0189`).
- `Project_Assignments`: one row (`ASG-0001`).
- `Users`: one row (`USR-001`).
- `Projects`: one row (`PRJ-BSCS`).
- Recorded identity chain: `USR-001 → ASG-0001 → PRJ-BSCS`.

Treat these as existing user-supplied migration evidence; do not ask the user to resupply them. They were pasted data, not a live spreadsheet read. Their exact row bodies are not stored in the repository or present in the currently recovered context, so the deterministic 189-row inventory has not been rerun. Recover the original conversation payload before claiming row-level reconciliation. TEST and DEVELOP datasets remain unconfirmed and must be assessed independently.

### Current programme position
- Permission/action architecture remains a design proposal under DEC-008/009/013/014; no physical schema, grant migration or runtime authorization is approved or implemented.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependency groups OPEN.
- No canonical physical schema or first bounded implementation package has passed readiness review.

### Safety and non-actions
Read-only repository source inspection and documentation updates only. No application source, runtime schema, spreadsheet, permission row, database, Script Property, trigger, TEST or Production resource was changed or accessed. No tests, preflight, import/export, migration or deployment was executed. Zero-cost, historical preservation, no silent correction, TEST-first and explicit Production authorization remain binding.

### Exact next action
Continue the endpoint/action parity review for remaining direct and indirect server-side endpoint families, focusing on per-source preauthorization before composite reads/writes, action separation for create/update/lifecycle operations, and trusted-Administrator-only controls. In parallel, recover the original PRODUCTION pasted table payload from the 2026-12-15 conversation for deterministic offline row-level classification; do not ask the user to resupply it. Confirm TEST and DEVELOP data independently only when available. Then complete field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — permission/page action-parity source review — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD before this handoff update:** `9017fb92a01de7f6164d8753935cfaabf9488ff9`.

### Live repository verification
- Repository default branch remains `main`; authoritative programme branch remains `modernization/control-baseline`.
- Branch heads verified before this documentation tranche: `modernization/control-baseline` at `1e90a3b04d234f0956687f8a0c13c864e29e3701`, `main` at `8a3a2129c7ef40ceb50631607e707926afc2f8a6`, and `audit/repository-review` at `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- This tranche advanced only `modernization/control-baseline`: permission audit commit `cb1fc3b92caa59f80b9cf94bcc6338809d27ab92`, followed by work-package status commit `9017fb92a01de7f6164d8753935cfaabf9488ff9`. No branch merge/switch occurred.

### Completed this tranche
- Inspected current `Security.gs`, `Code.gs` and `index.html` source revisions and extended the existing `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 65; no new audit artifact, finding ID, dependency ID or binding decision was created.
- Confirmed role-derived page visibility: `buildAuthenticatedUserContext_()` builds `pageAccess` separately from role permissions; `getRolePageAccess_()` assigns most module pages to every known role and uses hard-coded Client exceptions. `index.html` navigation and tab selection consume this map rather than effective canonical View grants.
- Confirmed `apiGetProjectRegisterData()` uses `assertPageAccess_('Project_Register')` and assignment filtering but does not directly require `Projects.view`. The assignment and duplicate-ID safeguards must remain; target visibility must be tied to canonical `Projects.view`.
- Confirmed `apiGetProjectWbsAndSchedule()` requires source `WBS_Schedule.view`, but returns role-derived `canManageWbs/canEdit`, legacy `Schedule_Activities.create/edit`, and `WBS_Schedule.create` flags. `index.html` uses the role-derived flag for Module/Activity edit/archive/delete controls. Target controls must use each canonical entity/action grant; Archive and Restore remain distinct under DEC-013.
- Confirmed `Excel_Import_Export` page visibility uses the four-role privileged classification although the approved applicability matrix classifies system Import/Export as trusted-Administrator-only. `Users_Permissions` and `Audit_Logs` remain trusted-Administrator-only.
- Reused existing DEP-009, DEP-100, DEP-073 and DEP-125 references; no statuses were closed or promoted. Static findings are recorded in audit section 65.

### Corrected prior permission-source evidence
The user had already supplied the four PRODUCTION source tables as pasted data in the 2026-12-15 conversation:
- `Role_Permissions`: 189 rows, `PRM-0001`–`PRM-0189`.
- `Project_Assignments`: one row, `ASG-0001`.
- `Users`: one row, `USR-001`.
- `Projects`: one row, `PRJ-BSCS`.
- Recorded identity chain: `USR-001 → ASG-0001 → PRJ-BSCS`.

These are existing user-supplied PRODUCTION migration evidence, not a live spreadsheet read. The exact pasted row bodies are not stored in the repository or available in the recovered current context, so the 189-row deterministic inventory has not been rerun. Do not ask the user to resupply these data merely because they are absent from the repo. Recover the original pasted payload from conversation history before claiming row-level reconciliation. TEST and DEVELOP datasets remain unconfirmed; do not infer them from PRODUCTION.

### Current programme position
- Permission/action design remains proposed under binding DEC-008/009/013/014; no physical schema, grant migration or runtime authorization has been approved or implemented.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependency groups OPEN.
- No canonical physical schema or first bounded implementation package has passed readiness review.

### Safety and non-actions
Only read-only repository source inspection and documentation updates were performed. No source code, runtime schema, spreadsheet, permission row, database, Script Property, trigger, TEST or Production resource was changed or accessed. No tests, preflight, import/export, migration or deployment was executed. Zero-cost, historical preservation, no silent correction, TEST-first and explicit Production authorization remain binding.

### Exact next action
Continue the existing endpoint/action enforcement parity review, prioritizing Project Register, WBS entity lifecycle, and remaining indirect/composite endpoint guards. In parallel, recover the original PRODUCTION pasted table payload from the 2026-12-15 conversation for deterministic offline row-level classification; do not ask the user to resupply it. Confirm TEST and DEVELOP evidence independently only when available. Then complete field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — schema closure matrix semantic-link reconciliation — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD before this handoff update:** `1bd1aa6398f6a35eb04c98c79aafa57e60428f1c`.

### Live branch verification
- Repository default branch remains `main`; authoritative programme branch remains `modernization/control-baseline`.
- Current branch heads at checkpoint recovery: `modernization/control-baseline` was `7c2ddd1fbf2201e2e8491ebd79ad05db5cd20146`; `main` was `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` was `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- Since the prior documented Project/Module checkpoint at `e1f919f68052d19b6d93718ecde60227d1fbce0b`, the live authoritative branch had three commits changing only the closure matrix and the two checkpoint documents. This tranche adds the matrix and control-document commits recorded below. No branch merge/switch occurred.

### Completed this tranche
- Compared the current 755-record, 20-column `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` with the current `WP03_ACCEPTANCE_TRACEABILITY.csv`.
- Found 55 stale `SCHEMA_HEADER_PARITY_ONLY` matrix semantic statuses despite exact current semantic dispositions in the crosswalk: 44 ACCEPTANCE_CROSSWALK rows and 11 STATUS_RECONCILIATION rows.
- Synchronized all 55 records using exact source table/field matches. Updated the crosswalk metadata status, semantic-review status and traceability status in the matrix. For the 44 ACCEPTANCE_CROSSWALK rows, changed the target disposition to state that semantic scope is linked but the target field contract remains open; changed parity-only contract status to `TARGET_CONTRACT_RECONCILIATION_REQUIRED`. Preserved the existing target disposition/contract status for the 11 STATUS_RECONCILIATION rows.
- Read-back validation before commit: 755 data rows, 20 columns on every row, 755 unique matrix IDs, no unmatched source table/field pairs, and zero remaining `SCHEMA_HEADER_PARITY_ONLY` values in the matrix semantic-review column.
- Commits: matrix `a356b3703bbd624b663486186361a90695870bdb`; work-package status `1bd1aa6398f6a35eb04c98c79aafa57e60428f1c`. This handoff update follows.
- No dictionary status, source evidence, acceptance scenario status, finding, dependency, relationship, decision or XWP status was promoted/closed. No tests were executed.

### Current programme position
- Field dictionary remains 771 rows: 699 VERIFIED_SOURCE_REVIEW, 67 PARTIAL_EVIDENCE, five UNCLASSIFIED.
- Closure matrix remains a design-control artifact, not an approved canonical schema.
- All 40 Project/Module STATUS_RECONCILIATION target dispositions remain proposed/open pending full target type, nullability, default, key/FK, validation and migration closure.
- Permission design baselines are already documented: 28 canonical resources × nine action applicability cells; Assignment_ID × Resource_Key grant identity; fail-closed semantics; trusted-Administrator-only grant management; no role fan-out. These are design proposals under binding decisions, not approved physical schema or implemented authorization.
- TEST/DEVELOP/PRODUCTION row-level snapshots for Role_Permissions, Project_Assignments, Users and Projects have not been collected. Source-row migration preflight and Assignment_ID-specific grant mapping therefore remain blocked; do not infer grants or fan out by role.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 XWP groups OPEN. No canonical physical schema or bounded implementation package has passed readiness review.

### Safety and non-actions
Documentation/control artifacts only. No application source, runtime schema, database, spreadsheet, Apps Script, permission row, TEST or Production resource was accessed or modified. No test, preflight, import/export, migration or deployment was executed. Zero-cost, historical preservation, no silent correction, TEST-first and explicit Production authorization remain binding.

### Exact next action
Continue the permission/action page-parity preflight using the existing source-backed `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` and related permission audits; record endpoint-to-canonical-resource/action coverage and unresolved enforcement gaps without reopening DEC-008/009/013/014. Obtain frozen read-only CSV snapshots of `Role_Permissions`, `Project_Assignments`, `Users` and `Projects` independently for TEST, DEVELOP and PRODUCTION to run the existing deterministic source-row migration inventory. Do not write grants or modify any environment. Then complete field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — Project and Module status-reconciliation target dispositions — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**HEAD before this handoff update:** `0b6d92611483876531ef57b582a93d49c8aa4504`.

### Live branch verification
- `modernization/control-baseline` was verified at `e1f919f68052d19b6d93718ecde60227d1fbce0b` before this tranche; this tranche advanced only that branch.
- `main` remains at `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` remains at `280f04197e8967b16d51897aeeeeeab2e3944c8d`. No merge or branch switch was performed.

### Completed this tranche
- Reused the 40 existing STATUS_RECONCILIATION records in CANONICAL_SCHEMA_CLOSURE_MATRIX.csv; no new rows or IDs were created.
- Added explicit proposed target dispositions and field-specific closure gaps/rules to the remaining 34 undecided records: 23 Projects fields and 11 Modules fields. Preserved the six previously classified Module records.
- Classified persisted values, derived hierarchy outputs, display labels versus User references, controlled classifications, monetary values, date-only values and calendar-dependent durations under the approved Project → Module → Activity → Task → Sub-Task hierarchy.
- Kept all 40 records' target-contract status open. This is disposition classification only, not approval of target types, requiredness, nullability, defaults, constraints, physical schema or migration mappings.
- Read-back validation and final counts are recorded in this session; the field dictionary remains 699 VERIFIED_SOURCE_REVIEW, 67 PARTIAL_EVIDENCE and five UNCLASSIFIED.

### Current programme position
- All 40 STATUS_RECONCILIATION records now have explicit proposed target dispositions; target contracts remain open pending field/FK mapping, business-rule approval and migration evidence.
- API_Request_Ledger has 13 source-verified fields; Change_Set_Journal has 17 source-verified fields. Their target gaps remain open, including INDETERMINATE reconciliation and immutable Change Set attempt history.
- Task/Sub-Task still has 45 PARTIAL_EVIDENCE fields. Quality_NCR.Containment_Status/Root_Cause/Disposition and System_Settings.Setting_Key/Setting_Value remain UNCLASSIFIED.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- No canonical physical schema, migration specification or bounded implementation package has passed approval/readiness review.

### Safety and non-actions
Only documentation/control artifacts on the authoritative branch changed. No source code, runtime schema, database, spreadsheet, Apps Script, TEST or Production resource was accessed or modified. No tests, import/export, migration or deployment was executed.

### Exact next action
Continue the permission source-row migration and action/page parity preflight using DEC-008/009/013/014 and the existing role/resource/action audits. Then complete field/FK migration exception mapping, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---
## LATEST CONTINUATION CHECKPOINT — Change Set and API Request Ledger source-evidence closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**HEAD before this handoff update:** `f37f965a8aa1fccd54fb444ebdda37b139147a30`.

### Live branch verification
- `modernization/control-baseline` was verified at `3079a612d8cbdd9c4eaa864081f896c9edd91566` before this tranche; this tranche advanced only that branch.
- `main` remains at `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` remains at `280f04197e8967b16d51897aeeeeeab2e3944c8d`. No merge or branch switch was performed.

### Completed this tranche
- Reused the existing Change Set, Change Set Journal and API Request Ledger source audits; no broad source audit was repeated.
- Promoted API_Request_Ledger.Actor_ID, Project_ID and Status to VERIFIED_SOURCE_REVIEW; synchronized the matching three WP-03 FIELD rows and six matrix records. Project_ID is conditional by endpoint scope; Status is system-generated on reservation.
- Verified the source idempotency state machine: IN_PROGRESS, COMPLETED, INDETERMINATE and RESET_INVALIDATED; documented replay, reset invalidation, pruning and expired-row reuse. INDETERMINATE has no automated reconciliation/expiry path in inspected source.
- Confirmed all 17 Change_Set_Journal fields remain source-verified. Target design still needs immutable per-attempt history and durable reconciliation evidence; five business-row pointers remain mutable latest-transaction provenance.
- Repository read-back after the preceding Quality tranche and this tranche confirms 771 dictionary rows, 895 crosswalk rows and 755 unique closure-matrix records with 11/16/20 columns. Field dictionary is now 699 VERIFIED_SOURCE_REVIEW, 67 PARTIAL_EVIDENCE and five UNCLASSIFIED.
- Preserved semantic review, acceptance/test, finding, dependency and relationship statuses. No new IDs were created.

### Current programme position
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- Task/Sub-Task still has 45 PARTIAL_EVIDENCE fields. The three Quality_NCR fields Containment_Status, Root_Cause and Disposition and two System_Settings fields remain UNCLASSIFIED.
- No canonical physical schema, migration specification or bounded implementation package has passed approval/readiness review.

### Safety and non-actions
Only documentation/control artifacts on the authoritative branch changed. No source code, runtime schema, database, spreadsheet, Apps Script, TEST or Production resource was accessed or modified. No tests, import/export, migration or deployment was executed.

### Exact next action
Reconcile the remaining STATUS_RECONCILIATION matrix records against source evidence and target dispositions, then continue permission source-row migration and action/page parity preflight. Complete field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---
## LATEST CONTINUATION CHECKPOINT — Quality source-metadata evidence reconciliation — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**HEAD before this handoff update:** `100abb2cd62e3be009afe421a87686950f9bead8`.

### Live branch verification
- `modernization/control-baseline` was verified at `251fb338bf482f876a2b2731efc6cff2534f520f` before this tranche; this tranche advanced only that branch.
- `main` remains at `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` remains at `280f04197e8967b16d51897aeeeeeab2e3944c8d`. No merge or branch switch was performed.

### Completed this tranche
- Reused the existing Quality writer/reader/validator/UI/report/export audit and Quality evidence JSON audit; no source audit was repeated.
- Promoted 12 Quality field dictionary metadata classifications to VERIFIED_SOURCE_REVIEW: Quality_Inspections (Inspection_ID, Activity_ID, WBS_ID), Quality_NCR (NCR_ID, Inspection_ID, Activity_ID, WBS_ID), and Quality_Acceptance (Sub_Activity_ID, Task_ID, Execution_Node_Type, Execution_Node_ID, WBS_ID).
- Synchronized the 12 matching WP-03 FIELD crosswalk rows and all 24 corresponding canonical schema closure matrix records. Read-back confirmed the 771-row dictionary, 895-row crosswalk and 755-record matrix retain their expected widths (11/16/20 columns) and unique matrix IDs.
- Preserved target contract remediation statuses, semantic review states, acceptance/test states and all existing IDs. The three Quality_NCR fields Containment_Status, Root_Cause and Disposition remain UNCLASSIFIED; the two System_Settings fields also remain UNCLASSIFIED.
- The Quality source semantics are verified; open target/migration blockers remain generated-key collision preflight, Inspection/NCR ancestry reconciliation, Quality Acceptance typed-node alias/ID/ancestry reconciliation, historical evidence integrity and import preflight.

### Current programme position
- Field dictionary: 696 VERIFIED_SOURCE_REVIEW, 70 PARTIAL_EVIDENCE, five UNCLASSIFIED (771 total).
- Task/Sub-Task still has 45 PARTIAL_EVIDENCE fields; their existing contract gaps remain open rather than being relabelled as complete.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- No canonical physical schema, migration specification or bounded implementation package has passed approval/readiness review.

### Safety and non-actions
Only documentation/control artifacts on the authoritative branch changed. No source code, runtime schema, database, spreadsheet, Apps Script, TEST or Production resource was accessed or modified. No tests, import/export, migration or deployment was executed.

### Exact next action
Continue with Change Set and API Request Ledger field-level source/consumer contracts using the existing audits. Then reconcile the remaining STATUS_RECONCILIATION records and permission source-row migration/action-page parity; complete field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---
## LATEST CONTINUATION CHECKPOINT — Task/Sub-Task Project ownership source-evidence closure tranche — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `480294c36683a545fe8a1852088360376114fb6b`.

### Live repository verification
- `modernization/control-baseline` was verified at `56bda196d39726cbad526ba14e214de0663e89a5` before this tranche; this session added the three schema-evidence synchronization commits and is updating the checkpoint documents now.
- `main` remains at `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` remains at `280f04197e8967b16d51897aeeeeeab2e3944c8d`. Branches remain divergent; no merge or branch switch was performed.
- The authoritative branch was 148 commits ahead of the recorded pre-reset checkpoint `6095eb822815b2acc6aa2fe09a5e0f1e595f5fe8` before this tranche.

### Completed this tranche
- Reused the existing Task/Sub-Task consumer and persistence audit (sections 27–32), field dictionary, acceptance crosswalk and canonical schema closure matrix.
- Verified source-level Project ownership semantics for the Task and Sub-Task `Project_ID` fields: required by each writer request contract; active Project and record ownership checks on write/update; Project-scoped Task/Sub-Task reads; same-Project parent-chain checks.
- Promoted the two dictionary metadata statuses to `VERIFIED_SOURCE_REVIEW` and synchronized the two matching WP03 FIELD records and four corresponding matrix records.
- Read-back confirmed 684 VERIFIED_SOURCE_REVIEW, 82 PARTIAL_EVIDENCE and five UNCLASSIFIED fields (771 total); CSV widths remain correct (dictionary 11, crosswalk 16, matrix 20).
- Kept target schema status explicitly separate: both `Project_ID` target contracts remain proposed, with same-Project parent-chain and historical orphan/cross-Project preflight conditions open. Semantic review statuses, tests, findings and dependencies were not promoted or closed.

### Current programme position
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- The existing 755-record closure matrix remains the controlling matrix; the Task/Sub-Task field target proposals are not an approved physical schema.
- No canonical physical schema, migration specification or bounded implementation package has passed approval/readiness review.

### Safety and non-actions
Only documentation/control artifacts on `modernization/control-baseline` changed. No source code, runtime schema, database, spreadsheet, Apps Script, TEST or Production resource was accessed or modified. No tests, import/export, migration or deployment was executed. No Production operation was taken.

### Exact next action
Continue the remaining 82 PARTIAL_EVIDENCE dictionary fields without repeating the completed Task/Sub-Task source reviews in sections 27–32. Resolve only evidence-backed gaps for assignment, weight, duration/calendar, status and progress provenance, then Quality Acceptance/NCR/Inspection, Change Set and API Request Ledger. Preserve all five UNCLASSIFIED fields. Complete remaining STATUS_RECONCILIATION and permission source-row mapping, field/FK migration exceptions, collision-safe staging, reconciliation and rollback design before canonical schema approval and the first bounded implementation package.

---

## LATEST CONTINUATION CHECKPOINT — Project Calendar Assignment source-evidence closure tranche — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `49c19429ffcb15f968c8451fd74e181c811ed78f`.

### Completed this tranche
- Reused `USER_AND_CALENDAR_REFERENCE_AUDIT.md`, `FIELD_DICTIONARY_BASELINE.csv`, `WP03_ACCEPTANCE_TRACEABILITY.csv` and `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`; no source audit was repeated.
- Promoted five `Project_Calendar_Assignments` source-field metadata classifications to VERIFIED_SOURCE_REVIEW: `Calendar_Assignment_ID`, `Project_ID`, `Calendar_ID`, `Calendar_Version` and `Supersedes_Assignment_ID`.
- Synchronized all five statuses across the field dictionary, matching acceptance crosswalk FIELD rows and canonical schema closure matrix.
- Preserved the target/migration gaps: global assignment-ID uniqueness is not enforced by the writer's Project-filtered precheck; historical catalog pair/hash validation is incomplete; supersession/effective-interval migration semantics remain open. `Calendar_Version_ID` remains PARTIAL_EVIDENCE pending its global identity/preflight closure.
- Updated `WORK_PACKAGE_STATUS.md`; no finding, dependency, relationship, decision or acceptance ID was added or closed.

### Current field and programme status
- Field dictionary: 682 VERIFIED_SOURCE_REVIEW, 84 PARTIAL_EVIDENCE and five UNCLASSIFIED (771 total).
- The 47 Task/Sub-Task partial dictionary records remain PARTIAL_EVIDENCE, but their matrix target dispositions now align to the existing crosswalk: 41 CONFIRMED_SCOPE_CANDIDATE and six REVIEWED_PARTIAL. Proposed target contracts are not physical schema approval.
- The 124 relationship records remain source-semantics classified with zero relationship evidence gaps. Field crosswalk parity-only and hierarchy-pending counts remain zero; 101 REVIEWED_PARTIAL and three EVIDENCE_GAP rows remain.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- Forty STATUS_RECONCILIATION records remain separately tracked; six Main_WBS records have target dispositions. Permission source-row migration and action/page parity remain open.
- No canonical physical schema or bounded implementation package has been approved.

### Safety and non-actions
Only documentation on `modernization/control-baseline` changed. No application source, runtime schema, database, spreadsheet, Apps Script, TEST or Production resource was accessed or modified. No test, import/export, migration or deployment was executed. Zero-cost, historical data/ID preservation, no silent correction, TEST-first and explicit Production authorization remain binding.

### Exact next action
Reconcile the remaining 84 PARTIAL_EVIDENCE dictionary fields using existing evidence, without repeating completed audits. Continue with Task/Sub-Task assignment, weight, duration/calendar, status and progress provenance gaps, then Quality Acceptance/NCR/Inspection references, Change Set provenance and API Request Ledger actor/scope/status. Promote only source metadata supported by complete writer/validator/reader/consumer evidence; preserve all five UNCLASSIFIED fields. Then close remaining STATUS_RECONCILIATION target dispositions and permission source-row migration preflight, complete field/FK migration exception and rollback design, and prepare the canonical schema specification plus first bounded implementation package. No runtime schema change until applicable design/readiness conditions are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — Task/Sub-Task dictionary disposition reconciliation tranche — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `1491245649c4dd952f84a5f0c11b65ac8f4237cc`.  
**Prior checkpoint HEAD:** `0f4ca4350d68de2e8bf77e49d0bec393d4d5bd0d`.

### Live branch verification
- `modernization/control-baseline` was verified at `757e30d877966ec356e070e49b4206164a720206` before this tranche; it was one commit ahead of the prior `0f4ca...` checkpoint, changing this handoff only.
- `main` was `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` was `280f04197e8967b16d51897aeeeeeab2e3944c8d`. Branches remain divergent; no merge or switch was performed.
- The authoritative branch was 140 commits ahead of the recorded pre-reset checkpoint `6095eb822815b2acc6aa2fe09a5e0f1e595f5fe8`.

### Completed this tranche
- Reused the existing 755-record, 20-column `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`; no new matrix or broad source audit was created.
- Reconciled 47 PARTIAL_EVIDENCE Task/Sub-Task dictionary matrix records to the corresponding 47 FIELD records in `WP03_ACCEPTANCE_TRACEABILITY.csv`.
- Replaced generic/undecided target dispositions with the existing proposed canonical entity/key and the field-specific consumer, remediation and migration constraints already recorded in the crosswalk.
- Matching crosswalk semantic statuses: 41 CONFIRMED_SCOPE_CANDIDATE and six REVIEWED_PARTIAL. All 47 remain proposed, not approved physical schema.
- Preserved dictionary metadata statuses exactly: 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE and five UNCLASSIFIED. No metadata status, acceptance status, finding or dependency was promoted or closed.

### Current programme position
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- All 124 relationship records remain source-semantics classified with zero relationship evidence gaps. Field crosswalk has zero SCHEMA_HEADER_PARITY_ONLY and zero REVIEW_PENDING_HIERARCHY_CONFIRMATION; 101 REVIEWED_PARTIAL and three EVIDENCE_GAP rows remain, the latter corresponding to the three unclassified Quality_NCR fields.
- Forty STATUS_RECONCILIATION records remain separately tracked; six Main_WBS records have target dispositions. Do not treat those six mappings as closure of the remaining metadata reconciliation.
- Permission target grant identity remains Assignment_ID + canonical Resource_Key, one unique row per assignment/resource, nine explicit action flags and all-FALSE initialization. No role-wide grant fan-out. Source-row migration, exact endpoint/action and UI/page parity, and acceptance evidence remain prerequisites.
- No canonical physical schema or bounded implementation package has been approved.

### Safety and non-actions
Only documentation on `modernization/control-baseline` was changed. No application source, runtime schema, database, spreadsheet, Apps Script, TEST or Production resource was accessed or modified. No tests, migration, import/export or deployment was executed. No Production action was taken. Zero-cost, historical data/ID preservation, no silent correction, TEST-first and explicit Production authorization remain binding.

### Exact next action
Reconcile the remaining 42 PARTIAL_EVIDENCE dictionary fields using existing source evidence, prioritizing Project Calendar Assignment history, Quality Acceptance/NCR/Inspection cross-references, Change Set provenance and API Request Ledger actor/scope/status semantics. Preserve all five UNCLASSIFIED fields. Then close the remaining STATUS_RECONCILIATION target dispositions and permission source-row migration preflight without inventing role grants. Complete the field/FK migration exception, collision-safe staging, reconciliation and rollback contracts. Only then prepare the canonical schema specification and first bounded implementation package with offline acceptance coverage, TEST-only entry criteria, dry-run reconciliation, rollback and read-back checks. Do not change runtime schema before applicable design/readiness conditions are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — relationship and field crosswalk closure tranche — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `0f4ca4350d68de2e8bf77e49d0bec393d4d5bd0d`.

### Completed
- Canonical schema closure matrix reconciled against field dictionary, schema inventory, relationship register, entity mapping evidence and acceptance crosswalk.
- Relationship records: 124/124 source-semantics classified; zero relationship evidence gaps. Relationship crosswalk: 121 confirmed candidates, one false positive, one not applicable, one reviewed partial.
- Field crosswalk: zero SCHEMA_HEADER_PARITY_ONLY and zero REVIEW_PENDING_HIERARCHY_CONFIRMATION. Current field semantic statuses include 101 REVIEWED_PARTIAL and three EVIDENCE_GAP rows (all three are UNCLASSIFIED Quality_NCR fields).
- Reconciled 21 Main_WBS→Module field dispositions; six Main_WBS metadata status-reconciliation target mappings; 42 governance/schedule fields; 24 baseline/calendar/quality fields; 15 operational metadata fields.
- Field dictionary metadata unchanged: 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED. Preserve all five unclassified fields.
- Target permission identity remains Assignment_ID + Resource_Key, one unique row per assignment/resource, nine explicit action flags, all-FALSE initialization; no role-wide grant fan-out.

### Current status
WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP items OPEN. Register exceptions: 15 blank master statuses, ten blank dependency types, DEP-072 blank status and DEP-100/124 malformed status-column content. No tests, migrations or deployments executed.

### Exact next action
Close the 89 PARTIAL_EVIDENCE dictionary fields where source evidence supports it, starting with Task/Sub-Task field contracts, assignment/weight/progress provenance, Project calendar assignment history, Quality Acceptance/NCR/Inspection cross-references and Change Set/API ledger provenance. Preserve all five UNCLASSIFIED fields. Complete remaining 40 status-reconciliation target dispositions and permission source-row migration preflight. Then prepare canonical schema specification and first bounded implementation package with TEST-only entry criteria, offline acceptance coverage, dry-run reconciliation, rollback and read-back checks. No runtime schema change until Gate 1 and package-specific readiness conditions are satisfied; TEST before Production; Production only with explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — canonical Module field contract tranche — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `f5fc4dcf6a2789cc24ad41723c1998ec21dbeee4`.

### Work completed
- Reviewed 21 Main_WBS source fields and assigned canonical Module target dispositions; added six Main_WBS status-reconciliation target mappings.
- Target semantics: Module_Code unique per Project; WBS_Level/WBS_Type fixed entity metadata; Parent_WBS_ID has no target parent relation; Sequence is a Display_Order candidate; WBS_Weight maps to Module_Weight; Project_ID remains owner.
- Created/Updated actor values are snapshots; dates and durations have explicit source behavior; Responsible_Team_Lead is free text; archive state is lifecycle; Remarks are descriptive.
- Kept Module_Description/Description precedence and Module planned/actual progress authority as partial. Record_Revision and Updated_At remain partial.
- Relationship matrix: 124/124 classified, zero relationship evidence gaps. Field parity-only count: 101 → 80. Field dictionary statuses remain 677 verified, 89 partial and five unclassified.
- No runtime source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests or migrations executed.

### Current status
WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP items OPEN. Register exceptions remain 15 blank master statuses, ten blank dependency types, DEP-072 blank status and DEP-100/124 malformed status-column content.

### Exact next action
Continue the 80 remaining field-semantic/target-disposition gaps, starting with Meetings, Unified_Actions, Change_Approvals, Schedule_Dependencies, Project_Baselines, Project_Calendars and Change_Requests. Reuse existing source audits and inspect only missing facets. Preserve 89 partial-evidence and five unclassified fields. Then complete migration field/FK preflight, prepare the canonical schema specification and define the first bounded implementation package with TEST-only entry criteria and rollback. No runtime schema change until Gate 1 and package-specific readiness conditions are satisfied; TEST before Production; Production only with explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — canonical relationship crosswalk closed; field-contract closure next — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `0f41d8d6d4d33a994f11db26a4b7650ab8d138a2`.

### Completed
- All 124 relationship records are source-semantics classified in the canonical schema closure matrix; relationship evidence gaps are zero. Target contracts remain subject to physical type, cardinality, migration and acceptance closure.
- Relationship crosswalk: 121 CONFIRMED_SCOPE_CANDIDATE, one FALSE_POSITIVE_ONLY, one NOT_APPLICABLE_RELATIONSHIP and one REVIEWED_PARTIAL. Traceability/test statuses were not promoted.
- Closed field-semantic tranche for Risks, Issues and Approvals; typed hierarchy/schedule relationships; permission/assignment identity; Project/Module operational references; EVM typed nodes, document and baseline links; governance/audit identities and calendar/presentation links.
- Target hierarchy is Project → Module → Activity → Task → Sub-Task. Persist immediate-parent references; derive higher ancestry. No legacy-oriented names/structures are target conventions.
- Target permission identity is Assignment_ID + Resource_Key, unique per assignment/resource, nine explicit action flags, all-FALSE initialization; no role-wide grant fan-out.

### Remaining
- 101 FIELD crosswalk rows remain SCHEMA_HEADER_PARITY_ONLY.
- Field dictionary: 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED. Forty status-reconciliation records remain separate.
- All 89 acceptance scenarios remain NOT_STARTED; XWP 64/64 OPEN; WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED.
- Register exceptions: 15 blank master statuses; ten blank dependency types; DEP-072 blank status; DEP-100/124 malformed status-column content. PMS-SCH-012 whitespace was normalized without semantic change.
- No runtime source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests or migrations executed.

### Exact next action
Close the 101 field-semantic/target-disposition gaps, starting with Main_WBS→Modules and the 40 metadata reconciliation entries. Reconcile actual source headers and writers/readers/validators/consumers; do not equate parity-only fields with target fields. Then close supported PARTIAL_EVIDENCE items, preserve five UNCLASSIFIED fields, complete permission/migration preflight and prepare the canonical schema specification plus first bounded implementation package. No runtime schema change until Gate 1 and package-specific readiness conditions are satisfied; TEST before Production; Production only with explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — assignment identity and permission reference closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `71156626c3ce9748e4bd5682f58af326fbd08bb5`.

### Work completed
- Reused ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md sections 57–61 and binding DEC-008/009/013/014.
- Reconciled six more identity/permission relationships: Auth_Sessions.User_ID, Project_Assignments.User_ID/Project_ID, Role_Permissions.Role_Name, Project_Assignments role snapshots and Role_Permissions source composite identity.
- Confirmed target grant identity Assignment_ID + canonical Resource_Key, one unique row per assignment/resource, nine explicit Boolean action flags and all-FALSE initialization. Role_Name + Module_Name is migration evidence only; no role-based fan-out.
- Reused the complete 28-resource × nine-action applicability matrix and assignment-scoped Administrator read/write/UI design already in sections 57–61. Trusted Administrator management, assignment lifecycle, Project scope, record ownership and approval/archive safeguards remain separate.
- Relationship register/matrix remains 124/124 aligned: 77 target-semantics-classified but contract-reconciliation-required; 47 evidence gaps.
- Existing source defects remain open; no implementation or tests are claimed.

### Current status
XWP 64/64 OPEN; all 89 acceptance scenarios NOT_STARTED; WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED. Register exceptions remain 15 blank master statuses, ten blank dependency types, DEP-072 blank status and DEP-100/124 malformed status-column content. No missing value was guessed.

No runtime source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests or migrations executed.

### Exact next action
Close the remaining 47 relationship evidence gaps using existing audits first, inspecting only missing facets. Then complete canonical field/FK migration mapping and permission source-row preflight, prepare the canonical schema specification from the closed matrix, and define the first bounded implementation package with TEST-only entry criteria and rollback. Do not start runtime schema changes before Gate 1 and package-specific design/readiness conditions are satisfied; TEST before Production; Production only with explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — hierarchy and schedule relationship contract tranche — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `b125f10802ec933e094c80af2bf614b3b322b524`.

### Work completed
- Reused existing Activity and Task/Sub-Task audits to close ten relationship evidence gaps without repeating source reviews.
- Added writer/resolver, validation, reader and UI/report/export consumer references for Activity→Module, Task→Activity, Sub-Task→Task, derived ancestry, legacy parent discriminator and typed schedule dependency endpoints; EVM evidence Module ancestry was reconciled without reopening the completed source-array audit.
- Relationship register/matrix remains 124/124 aligned. Target contract statuses: 71 TARGET_SEMANTICS_CLASSIFIED_CONTRACT_RECONCILIATION_REQUIRED; 53 EVIDENCE_GAP.
- The 71 classifications remain design candidates, not physical schema approval. No migration or runtime schema work was performed.
- XWP remains 64 OPEN with 64 acceptance links; XWP-015 origin remains UNRESOLVED. No owner or sequence was inferred.
- Register exceptions remain: 15 blank master statuses; ten blank dependency types; DEP-072 blank status; DEP-100 and DEP-124 malformed status-column content. PMS-SCH-012 whitespace-only formatting was normalized to AUDITING.

### Current programme status
WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP items OPEN. No runtime/source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests or migrations executed.

### Exact next action
Close the remaining 53 relationship evidence gaps using the cited source audits first, inspecting only missing facets. Prioritize Project/Module ownership, quality/evidence references, assignment identity, document references, Change Set provenance and permission storage. Do not repeat the 71 classified relationships or completed hierarchy/EVM source reviews. Then close remaining permission/action and migration design prerequisites and prepare the canonical schema specification and first bounded implementation package. No runtime schema changes until readiness gates are met; TEST before Production; Production only with explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — typed relationship evidence closure and register read-across — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `0a7431a10fc137bf8fbdf710fe205c9b4d05c802`.

### Work completed
- Reviewed all 124 existing relationship-matrix records against the relationship register's existing source evidence. Kept the 20 previously classified rows unchanged.
- Added 41 role-specific target dispositions where writer, reader, validator and UI/report/export consumer evidence is explicitly present.
- Classified the remaining 63 records as EVIDENCE_GAP with the exact missing evidence facets recorded; this does not assert that the underlying behavior is absent.
- Preserved the relationship register and crosswalk 124/124 parity, all IDs and traceability statuses.
- Read across all 64 XWP items: all remain OPEN; all 64 reference acceptance scenarios; mapping statuses are 61 MAPPED_CANDIDATES, one PARTIAL_COVERAGE_GAP, one MAPPED_WITH_SOURCE_CLASSIFICATION_NOTE and one META_CROSSWALK_CONTROL.
- XWP-015 remains UNRESOLVED for originating WP because its source record omitted that value. No accountable-person owner or explicit sequence column exists; no owner/order was inferred.
- Corrected only the whitespace prefix on PMS-SCH-012 status, preserving AUDITING as its exact semantic value.
- Preserved the remaining register exceptions: 15 blank master finding statuses; ten blank dependency types; DEP-072 blank status; DEP-100 and DEP-124 prose/misalignment in the status column. No missing value was guessed.

### Current status
- Relationship target disposition: 61 source-semantics-classified but contract-reconciliation-required; 63 evidence gaps. None are physical schema approval.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP items OPEN.
- No runtime code/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests or migrations executed.

### Exact next action
Close the 63 relationship evidence gaps using the existing audit evidence first, inspecting only the missing facets. Prioritize Project/Module and execution-node identity, typed polymorphic/JSON references, assignment identity and lifecycle/delete guards. Do not repeat the 41 evidence-complete or 20 previously classified relationships. Then complete XWP ownership/sequence read-across without inferring owners/order, resolve register exceptions only from original source evidence, close remaining permission/action and migration design prerequisites, and prepare the canonical schema specification and first bounded implementation package. No runtime schema changes until readiness gates are met; TEST before Production; Production only with explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — Risk, Issue and Approval field-contract reconciliation — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`.  
**Verified HEAD before this handoff update:** `d900961c121e88ef558b0556bd89952d8d471162`.

### Work completed
- Reused the current dictionary, schema inventory, relationship register, closure matrix, acceptance crosswalk, existing Project Controls audit and source files Code.gs, Governance.gs and index.html.
- Updated 34 canonical schema matrix records and 48 acceptance crosswalk FIELD entries for Risks, Issues and Approvals.
- Confirmed Project ownership, optional same-Project Module reference, reader/UI scope and Risk/Issue deletion protections.
- Reconciled Risk scoring inputs and derived rating, Issue-specific fields/status/priority/date behavior, and generic Approval registry field/action semantics.
- Kept the generic Approvals registry distinct from staged Change_Approvals; preserved PMS-GOV-006, PMS-GOV-007, PMS-SEC-020 and DEP-128.
- Crosswalk SCHEMA_HEADER_PARITY_ONLY reduced from 133 to 101. Dictionary metadata statuses, traceability statuses, all finding/dependency IDs and all 89 test statuses remain unchanged.

### Remaining constraints
- No canonical physical schema is approved. Target physical types, lengths, nullability, defaults, schema-generator/consumer parity and complete migration field/FK mapping remain open.
- No behavioral test was executed. All 89 acceptance scenarios remain NOT_STARTED.
- No runtime code, schema, data, Google Sheet, Apps Script, TEST or Production resource was changed or accessed. No migration, import/export or deployment occurred.

### Exact next action
Continue with evidence-led typed FK and consumer reconciliation using the existing relationship register. For each unresolved relationship, identify the actual writer, reader, validator, UI/report/export consumer, Project/Module ownership rule, lifecycle/delete protection and migration disposition. Reuse completed source audits and existing IDs. Then complete register-integrity exception reconciliation and the 64 XWP ownership/sequence read-across, close remaining permission/action and migration design prerequisites, and prepare the canonical schema specification and first bounded implementation package. Do not start runtime schema changes until applicable design/readiness gates are satisfied; TEST must precede Production and Production requires explicit authorization.

---

## LATEST CONTINUATION CHECKPOINT — Client Presentation and Escalation field-contract closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this handoff update:** `b99f144c043c8845b503064c15743cbe907541de`.

### Work completed
- Verified all three branch heads; authoritative branch remains `modernization/control-baseline`. No switch/merge.
- Read continuation prompt and governing control documents/registers.
- Reused `CLIENT_PRESENTATION_AUDIT.md`, `ESCALATION_FIELD_AND_CONSUMER_AUDIT.md`, `ESCALATION_DATA_CONTRACT_AUDIT.md`, field dictionary and crosswalk.
- Classified 17 parity-only field contracts: Client_Presentations (9) and Escalations (8), in matrix and crosswalk.
- Preserved the zero-cost generator restriction, Module-scoped selected references, immutable/sanitized presentation snapshot boundary, unenforced escalation catalogues and unresolved owner identity.
- Kept PMS-SCH-031, PMS-SEC-008, PMS-ESC-001, PMS-REP-006 and PMS-REP-009 OPEN. No new finding/dependency/test IDs.

### Verified result
- Matrix: 755 records, 20 columns, unique IDs. Crosswalk: 895 records = 771 FIELD + 124 RELATIONSHIP, 16 columns.
- Semantic `SCHEMA_HEADER_PARITY_ONLY`: 150 → 133 for this tranche. Traceability status values unchanged.
- Risks, Issues and Approvals remain unclassified in this tranche because existing validation audit does not contain complete field-level writer/reader/consumer semantics. No inferred closures.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.

### Safety and non-actions
Documentation-only changes on the authoritative branch. No runtime source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests, import/export, migration, deployment or Production action. No branch switch, merge or new branch. Binding architecture, zero-cost, preservation and authorization constraints remain unchanged.

### Exact next action
Perform bounded source-code writer/reader/validator/UI consumer review for Risks, Issues and Approvals. Reconcile actual field behavior, same-Project Module references, workflow status/priority domains, actor/time provenance, report consumers and approval action gates. Preserve PMS-GOV-006, PMS-GOV-007 and PMS-SEC-020; reuse IDs and do not invent acceptance IDs. Then reconcile typed FK/consumer decisions, register-integrity exceptions and 64 XWP ownership/sequence read-across. Do not start runtime schema work until applicable gates are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — Project Controls reporting field-contract closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this handoff update:** `efee1436e42c1c22db8973928c141292d114f534`.

### Work completed
- Reused `PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md` §§1–6, source-reviewed dictionary rows, `Code.gs apiSaveProjectControlRecord` and active UI registry schemas.
- Classified 16 parity-only fields: Milestones (3), Deliverables (6), Permits (7), in the schema closure matrix and acceptance traceability crosswalk.
- Classified optional date text without claiming strict backend validation; optional text; Deliverable revision as a text label; Permit requirements as free text rather than Document_Register ID links; and Deliverables workflow-specific approval/priority values.
- Preserved the Government_Agency UI-required/backend-unvalidated gap. PMS-REP-003 reporting projection mismatch and PMS-GOV-007 backend validation remain OPEN. No dictionary status promotion or new register IDs.

### Verified result
- Matrix: 755 records, 20 columns, unique IDs. Crosswalk: 895 records = 771 FIELD + 124 RELATIONSHIP, 16 columns.
- Semantic `SCHEMA_HEADER_PARITY_ONLY`: 166 → 150 for this tranche.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- Report projection precedence, backend validation, physical schema approval and behavioral acceptance remain open. No tests or runtime changes.

### Safety and non-actions
Documentation-only changes on the authoritative branch. No runtime source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests, import/export, migration, deployment or Production action. No branch switch, merge or new branch. Binding architecture, zero-cost, preservation and authorization constraints remain unchanged.

### Exact next action
Continue evidence-backed Reporting/operational-ledger semantic closure for Risks, Issues, Approvals, Client Presentations and Escalations using existing audits. Preserve report projection and backend validation gaps. Then reconcile typed FK/consumer decisions, register-integrity exceptions and 64 XWP ownership/sequence read-across before assessing Gate 1. Do not start runtime schema work until applicable gates are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — Financial Monitoring and Procurement field-contract closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this handoff update:** `e7b915845ed4bc631b485b52180347dc693f52fe`.

### Work completed
- Reused `DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md` §§3–4, `NUMERIC_COERCION_OVERFLOW_AUDIT.md` §§2–7, source-reviewed dictionary rows, current ledger writers and Change Set clean-payload behavior.
- Closed 13 parity-only FIELD semantic candidates: eight Financial_Monitoring and five Procurement_Logistics, in the canonical schema closure matrix and acceptance traceability crosswalk.
- Financial contracts cover optional text, optional finite nonnegative amounts with currency/precision left open, and Change Set-only revision/actor/timestamp fields. Procurement contracts cover required description, optional reference/vendor text, unvalidated optional delivery-date text and remarks; no vendor FK invented.
- Corrected two existing crosswalk notes: Financial_Status and Delivery_Status are defaulted text values, not fixed enums. No dictionary status promotion or new finding/dependency/test IDs.

### Verified result
- Matrix: 755 records, 20 columns, unique IDs. Crosswalk: 895 records = 771 FIELD + 124 RELATIONSHIP, 16 columns.
- Semantic `SCHEMA_HEADER_PARITY_ONLY`: 179 → 166 for this tranche.
- Existing PMS-PROC-001, PMS-NUM-001 and PMS-SCH-022 remain the governing findings for procurement arithmetic, derived numeric finiteness and EVM source-array provenance; no duplicates.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- Monetary precision/scale, currency inheritance, overflow, derived ratios, export parity, physical nullability/defaults and behavioral tests remain unresolved. No schema approval or implementation readiness is claimed.

### Safety and non-actions
Documentation-only changes on the authoritative branch. No runtime source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests, import/export, migration, deployment or Production action. No branch switch, merge or new branch. Binding architecture, zero-cost, preservation and authorization constraints remain unchanged.

### Exact next action
Reconcile Reporting projections and remaining acceptance gaps against the existing source audits, then complete any remaining evidence-backed operational ledger fields. Preserve open numeric precision/overflow, currency, Project/Module scope, deletion/EVM linkage and export gaps. Next complete typed FK/consumer decisions, register-integrity exceptions and the 64 XWP ownership/sequence read-across before assessing Gate 1. Do not begin runtime schema work until applicable gates are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — Team Workload field-contract closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this handoff update:** `35a7630d0831c41aae35e6c8622bdac22634834d`.

### Work completed
- Reused `DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md` §5, source-reviewed Team_Workload dictionary rows, `Code.gs apiSaveTeamWorkloadAssignment` and `ChangeSet.gs changeSetCleanPayload_`.
- Closed ten parity-only Team_Workload field semantic candidates in the canonical schema closure matrix and updated the ten matching crosswalk semantic review statuses.
- Classified optional trimmed profile/scope/remarks text; optional unvalidated date text; and conditional Change Set-only Record_Revision, Updated_By and Updated_At. Explicitly retained that generic workload saves do not stamp the three Change Set provenance fields.
- Did not reinterpret Employee_ID as Users.User_ID, alter the existing 0–200 workload allocation contract, promote dictionary metadata or create new register IDs.

### Verified result
- Matrix: 755 records, 20 columns, unique IDs. Crosswalk: 895 records = 771 FIELD + 124 RELATIONSHIP, 16 columns.
- Semantic `SCHEMA_HEADER_PARITY_ONLY`: 189 → 179 for this tranche.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 XWP groups OPEN.
- No physical schema approval or test execution claimed. Physical nullability/default/precision and manifest/initializer/consumer parity remain open.

### Safety and non-actions
Documentation-only changes on the authoritative branch. No runtime source/schema/data, spreadsheet, Apps Script, TEST or Production resource changed or accessed. No tests, import/export, migration, deployment or Production action. No branch switch, merge or new branch. Binding architecture, zero-cost, preservation and authorization constraints remain unchanged.

### Exact next action
Continue with Financial Monitoring and Procurement/Logistics semantic closure using the existing ledger audit and numeric-coercion/overflow evidence. Preserve open amount precision/overflow, currency, optional Module allocation, EVM linkage/deletion and acceptance gaps. Then reconcile remaining schema/FK/consumer decisions, register-integrity exceptions and the 64 XWP ownership/sequence dependencies before assessing Gate 1. Do not begin runtime schema work until applicable gates are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — Weekly Reports field-contract closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this handoff update:** `6db7c91d0101eb3a04e4f945018f78949e5c6cf9`.

### Work completed
- Verified live branch HEAD and read the mandatory continuation prompt, programme control/decision documents, registers, reset plan, register-integrity audit and the existing Weekly Reports source audit.
- Reused `DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md` §2/§6, `FIELD_DICTIONARY_BASELINE.csv` and `Code.gs apiSaveWeeklyReport`; no repeated source audit.
- Closed 20 parity-only Weekly Reports FIELD semantic candidates in `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` and set the 20 matching `WP03_ACCEPTANCE_TRACEABILITY.csv` semantic review statuses to `CONFIRMED_SCOPE_CANDIDATE`.
- Covered paired Reporting_Week/Reporting_Period requirements; optional narrative fields; defaulted free-text Responsible_Team_Lead (not a User FK); blank-or-0–100 planned/actual progress with create defaults and omission-preserving updates; and Project_Status as a same-Project snapshot.
- No dictionary status promotion or new register IDs. The separate traceability status dimension was not altered.

### Verified result
- Matrix: 755 records, 20 columns. Crosswalk: 895 records = 771 FIELD + 124 RELATIONSHIP.
- Semantic `SCHEMA_HEADER_PARITY_ONLY`: 209 → 189 (20 Weekly Reports fields reclassified).
- All 89 acceptance scenarios remain NOT_STARTED; TST-SCH-002 is structural parity only. No physical target schema approval or behavioral test completion is claimed.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 64 XWP groups OPEN.
- Physical field types/precision/length/nullability/defaults and manifest/initializer/consumer parity remain open. Weekly Reports optional Module scope remains a canonical Module FK contract to be approved, not a change performed here.

### Safety and non-actions
Documentation-only changes on `modernization/control-baseline`. No runtime source, schema, data, spreadsheet, Apps Script, TEST or Production resource changed or was accessed. No tests, import/export, migration, deployment or Production action. No branch switch, merge or new branch. All binding architecture, zero-cost, preservation and authorization constraints remain unchanged.

### Exact next action
Continue source-backed Reporting/operational-ledger semantic closure using the existing audit, prioritizing Financial Monitoring, Procurement/Logistics and Team Workload. Preserve numeric precision/overflow, Project/Module scope, consumer and acceptance gaps; do not treat structural parity as behavior validation. Then reconcile remaining schema/FK/consumer decisions, register-integrity exceptions and 64 XWP ownership/sequence dependencies before assessing Gate 1. Do not start runtime schema work until the applicable gates are satisfied.

---

## LATEST CONTINUATION CHECKPOINT — PMO snapshot field-contract closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this checkpoint update:** `8111904de8e8a9db57f68cba090f8b53378c0d77`.

### Work completed
- Verified the live branch and current commit before work; reviewed the mandatory continuation prompt, control documents, registers, execution reset plan and the existing schema closure artifacts.
- Reused the existing `PMO_SNAPSHOT_SCHEMA_AUTHORITY_AUDIT.md` and 13-field PMO dictionary evidence. Closed the nine remaining PMO snapshot crosswalk fields that were still parity-only: Label, Captured_At, Total_Budget, Total_Committed, Total_Actual, Budget_Variance, Overdue_Items, High_Alerts and Notes.
- Updated nine corresponding rows in `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` with target disposition, evidence, contract status, exact remaining physical-schema/acceptance gap and field-specific closure rule.
- Updated the nine matching FIELD rows in `WP03_ACCEPTANCE_TRACEABILITY.csv` to `CONFIRMED_SCOPE_CANDIDATE`. Existing TST-REP-004/007/008 remain NOT_STARTED; structural TST-SCH-002 is not behavioral evidence.
- No dictionary metadata was promoted. Five UNCLASSIFIED fields remain preserved. No new finding, dependency, relationship or test ID was created.

### Verified result
- Matrix: 755 records, 20 columns (no duplicate matrix records introduced).
- Crosswalk: 895 records = 771 FIELD + 124 RELATIONSHIP.
- Crosswalk semantic `SCHEMA_HEADER_PARITY_ONLY`: reduced from 218 to 209.
- WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED.
- The nine field semantics are now classified, but the PMO physical target schema remains subject to canonical type/nullability/default/precision/timestamp approval and manifest/initializer/consumer parity. This tranche does not approve the schema or authorize implementation.

### Safety and non-actions
Documentation-only updates on the authoritative branch. No source code, runtime schema, spreadsheet, Apps Script, TEST or Production resource changed or was accessed. No tests, import/export, migration, deployment or production action was performed. No branch switch, branch merge or new branch was created. Binding hierarchy, zero-cost, preservation, TEST-before-Production and explicit Production authorization constraints remain unchanged.

### Exact next action
Continue with the remaining 209 parity-only field contracts using existing source audits, prioritizing Reporting, Weekly Reports and operational ledgers. Close only evidence-backed semantics; retain unresolved fields as explicit blockers. Then reconcile the remaining type/nullability/default/FK/consumer/acceptance decisions, register-integrity exceptions and 64 XWP ownership/sequence read-across. Do not repeat completed PMO, Task/Sub-Task, Quality, Calendar, EVM, Change Set, Document or typed-reference reviews. Do not begin runtime schema changes until the applicable design and implementation-readiness gates are satisfied.

---


## LATEST CONTINUATION CHECKPOINT — canonical field and migration design progress — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this handoff refresh:** d5c0716cc81ab7dc1dfba6561322c32646a0c94c.

### Completed in this continuation
- Reconciled all 64 Task/Sub-Task field contracts and consumers using existing audit sections 27–31.
- Reconciled all 45 Quality Inspection/NCR/Acceptance field contracts, 15 related relationships and one typed execution-node composite contract. The three Quality_NCR fields remain UNCLASSIFIED.
- Reconciled six Project Calendar field contracts and five relationship records, with one physical composite version FK represented once.
- Created CANONICAL_TYPED_REFERENCE_REGISTER.csv with 124 classified references and explicit migration exception classes.
- Defined row-level migration exception inventory requirements in MIGRATION_PLAN.md. Actual exception counts remain NOT YET MEASURED because no source environment rows were accessed.
- Reconciled 24 cross-domain fields across Project Assignments, Audit Logs, Modules, Schedule Dependencies, Change Requests/Approvals, Document Register, API Request Ledger, Progress Updates and Risks.
- Reconciled 62 EVM field crosswalk rows using existing EVM audit evidence.
- Reconciled 17 Change_Set_Journal and 26 Document_Register field crosswalks. Proposed immutable Change_Set_Attempts child preserves per-attempt evidence; this is a candidate design, not an approved table.
- Consolidated permission/action readiness against DEC-008/009/013/014 without reopening the binding architecture.

### Current schema/traceability position
- Canonical schema closure matrix: 755 unique records, 20 columns.
- WP-03 crosswalk: 771 FIELD and 124 RELATIONSHIP records.
- All 89 PARTIAL_EVIDENCE dictionary fields have explicit target/consumer dispositions; five UNCLASSIFIED fields remain preserved (three Quality_NCR, two System_Settings).
- Crosswalk semantic statuses: 218 SCHEMA_HEADER_PARITY_ONLY; 174 REVIEW_AMBIGUOUS; 440 NOT_EXPLICITLY_MAPPED in the separate traceability dimension. Do not treat TST-SCH-002 structural parity as business-behavior validation.
- All 124 registered typed references are classified; physical target FK/schema approval remains outstanding.
- All 89 acceptance scenarios remain NOT_STARTED. No tests executed.

### Gate/readiness decision
Gate 1 remains OPEN. Remaining blockers are the 218 parity-only and 174 ambiguous field rows; 15 blank finding statuses, one whitespace status, ten blank dependency types, DEP-072 blank status and DEP-100/DEP-124 status-column shifts; all 64 XWP groups remain OPEN pending final ownership/sequence read-across; and source row-level exception counts are unmeasured. See WORK_PACKAGE_STATUS.md and REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md section 9. Gates 2–6 remain NOT_STARTED.

### Environment and safety boundary
The Google Drive connector is disabled by organization policy in this workspace; no live Google Sheet was accessed. No application source code, runtime schema, data, Apps Script project, TEST or Production resource changed. No migration, import/export, deployment or production operation was run. Production remains untouched. Zero-cost, TEST-before-Production and explicit Production authorization constraints remain binding.

### Exact next action
Continue targeted semantic adjudication of remaining parity-only/ambiguous fields by reusing existing source audits, beginning with PMO snapshots, Reporting, Weekly Reports and remaining operational ledgers. Do not repeat Task/Sub-Task, Quality, Calendar, EVM, Change Set, Document or typed-reference source reviews. Then reconcile register-integrity exceptions from direct source evidence and complete the 64 XWP ownership/sequence read-across before requesting Gate 1 closure. Do not begin runtime implementation until applicable design/readiness gates and TEST authorization are met.



## LATEST CONTINUATION CHECKPOINT — Change Set and Document field contracts — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this documentation tranche:** 97e5246cb60b8ee1933e3f36026c606ec525af80.

**Completed:** reconciled all 17 Change_Set_Journal and 26 Document_Register field crosswalks against existing source audits. The target proposal separates stable Change Set parent from immutable attempt child to prevent retry overwrite; prior attempt history already lost from the mutable source row and discarded reconciliation notes remain exceptions. Document Register target semantics include Project-scoped revision key, strict workflow/date rules, transmittal issue/receipt events, stable recipient User_ID plus email snapshot and actor snapshots. Six Change Set and ten Document previously unrepresented crosswalk field records were added to the matrix; 26 former parity-only fields were semantically classified. Matrix now contains 755 unique records; parity-only count is 218.

**Open findings:** PMS-SCH-030/DEP-070, PMS-GOV-008/DEP-069, PMS-DOC-001, PMS-GOV-005 and PMS-SCH-024 remain open. TST-SCH-005, TST-GOV-005, TST-DOC-001/002, TST-GOV-002, TST-REF-002/006/007/014 remain NOT_STARTED. No dictionary metadata promoted; no new finding/dependency/test IDs. No source/runtime code, schema, data, TEST or Production resource changed.

**Next action:** continue targeted semantic adjudication of remaining parity-only fields using existing source audits, prioritizing PMO snapshots, Change Requests/Approvals, Reporting, Weekly Reports and operational ledgers. Do not repeat completed EVM, Change Set, Document, Task/Sub-Task, Quality, Calendar or typed-reference reviews. Reconcile control-register integrity and XWP ownership before Gate 1 closure.



## LATEST CONTINUATION CHECKPOINT — Change Set and Document field contracts — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this documentation tranche:** fafc0938afa85ef584eef409cdf9094263863587.

**Completed:** reconciled all 17 Change_Set_Journal and 26 Document_Register field crosswalks against existing source audits. The target proposal separates stable Change Set parent from immutable attempt child to prevent retry overwrite; prior attempt history already lost from the mutable source row and discarded reconciliation notes remain exceptions. Document Register target semantics include Project-scoped revision key, strict workflow/date rules, transmittal issue/receipt events, stable recipient User_ID plus email snapshot and actor snapshots. Six crosswalk fields were newly represented in the matrix; 26 former parity-only fields were semantically classified. Matrix now contains 745 unique records; parity-only count is 218.

**Open findings:** PMS-SCH-030/DEP-070, PMS-GOV-008/DEP-069, PMS-DOC-001, PMS-GOV-005 and PMS-SCH-024 remain open. TST-SCH-005, TST-GOV-005, TST-DOC-001/002, TST-GOV-002, TST-REF-002/006/007/014 remain NOT_STARTED. No dictionary metadata promoted; no new finding/dependency/test IDs. No source/runtime code, schema, data, TEST or Production resource changed.

**Next action:** continue targeted semantic adjudication of remaining parity-only fields using existing source audits, prioritizing PMO snapshots, Change Requests/Approvals, Reporting, Weekly Reports and operational ledgers. Do not repeat completed EVM, Change Set, Document, Task/Sub-Task, Quality, Calendar or typed-reference reviews. Reconcile control-register integrity and XWP ownership before Gate 1 closure.



## LATEST CONTINUATION CHECKPOINT — EVM field semantic crosswalk — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this tranche:** 2388636ba7c6c45a3c89a895961d372d503a9822.

**Completed:** reconciled 62 EVM field crosswalk rows using existing EVM source audit sections 17–19 and verified field dictionary. Tables covered: Cost Baselines 10, Earned Value Evidence 9, Actual Costs 8, Period Snapshots 20, Period Controls 15. Canonical field mapping includes Sub_Activity_ID→Task_ID, Task_ID→Sub_Task_ID and WBS_ID→Module_ID. Removed false-positive TST-REF-011/TST-GOV-002 candidate links and preserved their false-positive dispositions. Existing EVM acceptance scenarios were linked; all remain NOT_STARTED.

**Remaining:** 0 EVM field contracts remain REVIEWED_PARTIAL due known source-array/provenance or reference validation gaps; PMS-SCH-022/DEP-052/XWP-010/XWP-011 remain open. EVM dictionary statuses unchanged. Crosswalk parity-only count is now 244. Gate 1 remains OPEN due other parity-only/ambiguous fields, control-register integrity exceptions and XWP ownership review. No code/schema/data/TEST/Production changes.

**Next action:** continue targeted semantic evidence-gap adjudication using existing audit evidence, prioritizing the remaining EVM/Change Set/Document/PMO fields and their consumer/test mappings. Do not repeat completed EVM source reviews or create duplicate findings/tests. Reconcile register integrity and XWP ownership before Gate 1 closure.



## LATEST CONTINUATION CHECKPOINT — Gate 1 evidence-readiness assessment — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this tranche:** 70b133a90015bb0d493bf807926243ba044fbf1a.

**Completed:** reconciled semantic-review status for 24 cross-domain fields; 12 former parity-only labels were advanced to reviewed/confirmed scope, and the remaining 12 already had semantic classifications. Crosswalk and matrix statuses now agree with the target/consumer contracts. Dictionary metadata remains unchanged. A Gate 1 readiness assessment was added to WORK_PACKAGE_STATUS.md: Gate 1 remains OPEN.

**Gate 1 blockers:** 306 crosswalk fields remain SCHEMA_HEADER_PARITY_ONLY; 174 REVIEW_AMBIGUOUS; 440 NOT_EXPLICITLY_MAPPED in the separate traceability dimension; 15 blank finding statuses; ten blank dependency types; DEP-072 blank status; DEP-100/124 malformed status-column values; 64 XWP groups remain OPEN; row-level source exceptions remain NOT YET MEASURED. Five UNCLASSIFIED fields are preserved. All 89 tests remain NOT_STARTED.

**Exact next action:** targeted semantic evidence-gap adjudication of remaining parity-only fields, then register-integrity and XWP ownership read-across. Do not repeat completed Task/Sub-Task, Quality, Calendar, typed-reference or cross-domain source reviews. No source code, schema, runtime data, TEST or Production resource changed.



## LATEST CONTINUATION CHECKPOINT — cross-domain field contract tranche — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this tranche:** 3032a293ae44be1e5ec09417b204e6e334c7998d.

**Completed:** mapped 24 existing partial-evidence fields across Project Assignments, Audit Logs, Modules, Schedule Dependencies, Change Requests, Change Approvals, Document Register, API Request Ledger, Progress Updates and Risks. Updated all 24 crosswalk fields; refreshed 24 dictionary matrix records and added 12 missing crosswalk matrix records. Matrix now contains 739 unique records. No dictionary status promoted. System_Settings.Setting_Key and Setting_Value remain UNCLASSIFIED.

**Target decisions:** Project assignment email is consistency-only, not authorization; audit Module_Name maps to canonical Resource_Key but system-event mapping remains open; revision tokens remain ChangeSet-managed; Change Approval assignees require stable User_ID; document supersession is an immediate Approved same-Project revision chain; API ledger actor and Project scope are typed snapshots, not simple FKs; Progress Log uses canonical Module_ID and strict same-Project Activity ancestry.

**Validation:** all 24 crosswalk field rows and corresponding matrix rows updated; existing tests linked only where relevant and remain NOT_STARTED. No source/runtime code, schema, data, TEST or Production resource changed.

**Exact next action:** close the remaining field contracts from existing evidence and reconcile the 89 PARTIAL_EVIDENCE plus five UNCLASSIFIED dictionary fields without repeating source reviews. Preserve the two System_Settings fields and three NCR fields as UNCLASSIFIED. Then complete canonical schema approval and implementation entry gates; no runtime changes before TEST authorization.



## LATEST CONTINUATION CHECKPOINT — migration exception design contract — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this tranche:** 5098534a07b3cb4a939804c2114b6dce795f6458.

**Completed:** MIGRATION_PLAN.md advanced to DESIGN IN PROGRESS and now defines the row-level exception inventory contract, required source snapshot evidence, 11 deterministic exception classes and fail-closed handling. The typed-reference register now explicitly distinguishes stable User_ID from mutable email snapshots, actor snapshots from User FKs, and Project/PORTFOLIO scope sentinels from ordinary Project FKs. The 124-reference register remains fully classified; matrix remains 727 records.

**Unmeasured, not zero:** actual row-level exceptions cannot be counted until independent read-only source snapshots are available. No TEST/DEVELOP/PRODUCTION spreadsheet rows were accessed. Google Drive is disabled by organization policy in this workspace. No source data, runtime schema, application code, TEST or Production resource changed.

**Next action:** obtain authorized read-only source snapshots through an approved route, then run deterministic row-level identity/FK/ancestry/JSON/version/assignment/provenance preflight and produce exception counts before staging. Continue remaining target field/schema closure in parallel. Permission/action design baselines remain fixed; runtime permission implementation remains gated by schema approval and Gate 1/2/3 readiness.



## LATEST CONTINUATION CHECKPOINT — typed-reference classification closure — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this tranche:** d5a0f6baa01aef97538975b617ebbc63dd6e7ccb.

**Completed:** classified all 124 registered typed references. The 20 specialized source relationship types initially marked generic/open now have explicit semantic classes and rules: schedule-edge mirror, revision authorization, EVM acceptance/financial provenance, source/approved baseline provenance, document/calendar succession, credential/user FK, owner/approver assignment identity, assignment email consistency, contact metadata, creator snapshot and conditional Project/portfolio/idempotency scope. Matrix remains 727 records; no duplicate IDs.

**Boundary:** classification closure is not physical schema approval or migration execution. Historical chains, exact target types/nullability/cardinality, row-level exception inventory, source permission snapshots and runtime authorization remain open. No source data, application code, TEST or Production resource changed.

**Next action:** continue with evidence-backed closure of the remaining reference target contracts and migration exception mapping. Do not repeat completed source reviews. Permission design baselines are consolidated; implementation remains gated by canonical schema approval, endpoint/action readiness and TEST authorization.


## LATEST CONTINUATION CHECKPOINT — permission/action readiness consolidation — 2026-12-15

**Authoritative branch:** modernization/control-baseline. **Verified HEAD before this tranche:** 37133451421ff6607649b320033430fc03fc2235.

**Completed:** consolidated permission/action implementation readiness against binding DEC-008/009/013/014 in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 64. The existing 28-resource × nine-action matrix (252 explicit applicability cells), Assignment_ID-scoped grant model, proposed storage/API/UI contract, assignment lifecycle checks and read-only source migration inventory are treated as established design baselines, not reopened.

**Outstanding blockers:** target schema approval; canonical fail-closed resolver; trusted-Administrator grant API/UI; both-template page/action parity; stable Assignment_ID/User_ID/Project_ID preflight; per-endpoint and composite-operation action checks; lifecycle audit reason; and row-level TEST/DEVELOP/PRODUCTION source snapshots. Google Drive is disabled by organization policy in this workspace; no live Sheets data was accessed. No role grant, code, schema, TEST or Production resource changed.

**Exact next action:** proceed with evidence-backed closure of the remaining typed reference contracts and row-level migration mapping. In parallel, prepare the first bounded permission implementation package but do not execute it until Gate 1/2/3 design/readiness conditions and offline/TEST authorization are met. Preserve all binding decisions and zero-cost/TEST-before-Production constraints.



## LATEST CONTINUATION CHECKPOINT — canonical typed reference registry — 2026-12-15

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this tranche:** `de4fe95775898db858e10c0d9531404e55f531b7`.

**Completed:** created `CANONICAL_TYPED_REFERENCE_REGISTER.csv` with all 124 source relationship records and exact existing crosswalk links. It classifies reference semantics, canonical hierarchy target candidates, Project-scope/ancestry rules, lifecycle/delete/reparent evidence, migration exception classes and fail-closed handling. The closure matrix now has 727 unique records and includes all 124 registered relationships. Existing 20 Calendar/Quality relationship matrix rows were refreshed; 104 missing relationship rows were added. The 64 Task/Sub-Task field/consumer tranche remains recorded.

**Important boundary:** this is an inventory and exception-control register, not final physical FK/schema approval. Actor snapshots, role snapshots, free-text lists, immutable snapshots, audit correlations and typed assignments are not automatically converted into relational FKs. Non-hierarchy target names and unsupported type/nullability/cardinality decisions remain open. No source relationship row, audit finding, dependency or test ID was changed or created. All acceptance tests remain NOT_STARTED.

**Next action:** close remaining reference-specific target contracts and exact row-level migration mapping, then consolidate permission/action implementation readiness against binding DEC-008/009/013/014. The 28-resource × nine-action applicability matrix and assignment-scoped grant model are already documented; do not reopen them. Permission implementation still requires endpoint/UI parity, grant preflight and environment snapshots. No runtime implementation or TEST/Production operation is authorized.



## LATEST CONTINUATION CHECKPOINT — Task/Sub-Task target and consumer consolidation — 2026-12-15

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this tranche:** `f151959998c54a20e6f5f72b007684be82261125`. No branch switch or merge.

**Completed:** consolidated 64 Task/Sub-Task field contracts against existing audit sections 27–31; updated all 64 field crosswalk rows and eight existing typed relationship crosswalk rows; added the 23 missing field crosswalk matrix records. Matrix now contains 623 unique records. Canonical Task has required Activity_ID immediate parent; canonical Sub-Task has required Task_ID immediate parent; Project_ID remains required and same-Project; higher ancestry is derived, not duplicated. Source polymorphic parent pair is migration evidence only. Task/Sub-Task IDs remain distinct typed key spaces.

**Unresolved target decisions deliberately preserved:** exact ID generator/collision policy; Task free-text assignment classification; physical typed assignment representation; Sequence ordering semantics; Task/Sub-Task weighting rules; Project calendar/date/duration semantics; Execution_Status domain/transitions; progress provenance migration; typed-reference/lifecycle registry. Conflicting/missing/duplicate/cross-Project source rows remain migration exceptions. No silent reparenting, identity repair or guessed assignment mapping.

**Validation:** matrix 623 unique IDs/20 columns; crosswalk 771 FIELD + 124 RELATIONSHIP/16 columns; 64 field rows and eight relationship rows updated. Dictionary metadata unchanged: Task/Sub-Task 47 PARTIAL_EVIDENCE and 17 VERIFIED_SOURCE_REVIEW. Acceptance tests remain NOT_STARTED. No source code, runtime DB, spreadsheet, Apps Script, TEST or Production resource changed/accessed; no tests, import/export, migration or deployment.

**Programme status:** WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED. Canonical schema is not approved and implementation is not yet authorized.

**Exact next action:** complete remaining evidence-backed field decisions and the canonical typed FK/reference registry plus migration exception mapping; close permission/action contract prerequisites against DEC-008/009/013/014 and existing audits. Do not repeat completed source reviews or mutate runtime schema before applicable design and TEST authorization gates.

The Quality and Calendar checkpoints below are retained as historical records; this checkpoint supersedes them.
# PMS-VRY Session Handoff


## LATEST CONTINUATION CHECKPOINT — 2026-12-15

**Authoritative branch:** `modernization/control-baseline`. **Verified HEAD before this tranche:** `2977ee007c6a2019e0bcf45051f29d48c7ce63d4`. Branch heads remain `audit/repository-review` = `280f04197e8967b16d51897aeeeeeab2e3944c8d` and `main` = `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; no merge or branch switch.

**Completed this tranche:** converted existing Quality Inspection/NCR/Acceptance evidence into target contracts for all 45 fields (14 Inspection, 16 NCR, 15 Acceptance), 15 registered/inbound relationship contracts, and one canonical typed execution-node composite reference. Updated all 45 Quality field crosswalk rows and 15 related relationship crosswalk rows. The closure matrix now has 559 unique records: 94 incomplete dictionary-field records, 404 crosswalk-field records, 40 retained metadata reconciliation records, five Calendar relationship records, 15 Quality-related relationship records and one canonical typed execution relationship.

**Target contract:** Inspections and NCR retain optional same-Project Activity/Module context; source WBS_ID maps to canonical Module_ID. If both Activity and Module are supplied, they must match ancestry. NCR Inspection_ID remains optional and standalone NCR remains valid; when linked, any supplied execution context must agree with the Inspection. Quality Acceptance requires one typed execution pair with canonical discriminator ACTIVITY/TASK/SUB_TASK. Source SUB_ACTIVITY maps to Task; source TASK maps to Sub-Task. Source Activity_ID and WBS_ID are derived ancestry evidence, not duplicate target FKs. Conflicts are migration exceptions, not corrected or reparented. Actor emails remain event snapshots; evidence arrays remain validated same-Project Approved-document reference lists.

**Preserved uncertainty:** Quality_NCR.Containment_Status, Root_Cause and Disposition remain UNCLASSIFIED. No dictionary metadata status changed. Existing PMS-GOV-001/002/003, PMS-HIE-007, PMS-MIG-002 and PMS-SCH-024 remain OPEN. Existing TST-GOV-008/009/010, TST-HIE-001, TST-REF-002/003/014 are linked; all 89 tests remain NOT_STARTED. No test executed.

**Programme readiness:** WP-01/02/03/05/06/07 AUDITING; WP-04/08 NOT_STARTED. Gate 1 OPEN; Gates 2–6 NOT_STARTED. Canonical schema is not approved. No runtime/source/schema/data/Spreadsheet/Apps Script/TEST/Production resource changed or accessed. No migration, import/export, deployment or Production operation.

**Exact next action:** continue the 64-field Task/Sub-Task target and consumer contract closure by consolidating existing audit sections 27–31 against the dictionary, crosswalk and acceptance register. Reuse completed source reviews; resolve only outstanding type/requiredness/nullability/default/validation/lifecycle and migration exception decisions. Then continue remaining field/FK migration and permission/action closure before defining the first bounded implementation package. No runtime schema change before applicable design/readiness gates.

The previous Project Calendar checkpoint is retained below as historical evidence and is superseded by this checkpoint.


## PRIOR CONTINUATION CHECKPOINT — Project Calendar tranche — 2026-12-15

**Verified authoritative branch HEAD before this tranche:** `3ec2f4a7b880c0163abbe897b021b8b5a99f5e94`.

**Resulting schema-closure tranche commit:** `2a95db1e9978b82826b134d1f8458e6cc26f707e`. The five files changed in that tranche were `WP03_ACCEPTANCE_TRACEABILITY.csv`, `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`, `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`, `SESSION_HANDOFF.md` and `WORK_PACKAGE_STATUS.md`. This tranche closes a bounded Project Calendar target-contract group using existing field, schema, relationship, acceptance and source/consumer evidence; no branch switch or merge occurred.

**Completed:** defined six field contracts and five relationship contracts for immutable Project Calendar versions and Project Calendar assignment history. The matrix now records the persisted Calendar_Version_ID and Calendar_Assignment_ID identities, required Project FK, composite (Calendar_ID, Calendar_Version) catalog FK, and append-only same-Project supersession chain. It preserves both source relationship-register entries for the same composite catalog reference while specifying exactly one target FK. Existing TST-REF-003, TST-REF-005 and TST-REF-009 links are mapped as planned coverage; no new test ID was created.

**Remaining blocker:** PMS-SCH-026 / DEP-059 remains OPEN. Writer-side history preflight is Project-filtered and may miss global assignment-ID collisions; reader-side catalog/hash resolution covers only the latest assignment. Target contract requires global identity validation and exact-one catalog/hash validation for every historical assignment. The five calendar relationship rows remain traceable, including the duplicate representation; no source history is altered.

**Readiness:** closure matrix now has 524 records (94 incomplete dictionary fields, 385 parity-only FIELD crosswalk rows, 40 retained metadata reconciliation rows, five relationship rows). The six dictionary metadata statuses remain unchanged. All 89 acceptance scenarios remain NOT_STARTED. WP-01/02/03/05/06/07 AUDITING; WP-04/08 NOT_STARTED. Gate 1 OPEN; Gates 2–6 NOT_STARTED. No runtime code, TEST or Production changes; no tests or migration performed.

**Exact next action:** continue schema closure for the typed Quality Inspection/NCR/Acceptance execution-node and ancestry contracts using the existing Governance, EVM, hierarchy and ancillary consumer audits. Preserve the five UNCLASSIFIED fields until direct source evidence supports classification. Then complete remaining permission/action and migration design prerequisites before defining the first bounded implementation package. No runtime schema changes or Production action are authorized.

The previous continuation checkpoint is retained below as historical evidence and is superseded by this checkpoint.


## PRIOR CONTINUATION CHECKPOINT — 2026-12-15

**Verified authoritative branch HEAD before this documentation tranche:** `25b42ebe6307470bf52de7dc87d44a5adbe6224a`. The branch is two commits ahead and zero behind the previously recorded schema-closure checkpoint `02f2b7ed86a20c66b17b56aa96db03d02148b216`. Current branch heads were separately resolved: `main` = `8a3a2129c7ef40ceb50631607e707926afc2f8a6`; `audit/repository-review` = `280f04197e8967b16d51897aeeeeeab2e3944c8d`. No branch switch or merge was made.

**Completed in this tranche — exact metadata-status reconciliation:** all 40 exact FIELD-key disagreements between the field dictionary and acceptance crosswalk were resolved. Each had dictionary `VERIFIED_SOURCE_REVIEW` and crosswalk `PARTIAL_EVIDENCE`. Existing `CORE_EXECUTION_FIELD_AUDIT.md` evidence covers all 27 Project fields and all 31 Module fields. The 40 crosswalk metadata values were synchronized to the matching dictionary statuses; dictionary statuses were not changed. Candidate IDs, traceability status, semantic review status and planned test links were preserved. The closure matrix retains all 40 reconciliation rows and now records both prior and current crosswalk metadata statuses.

**Read-back validation:** 771 dictionary fields and 771 crosswalk FIELD rows; zero remaining exact-key metadata-status disagreements. Both status distributions now match: 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED. Closure matrix: 519 records — 94 incomplete dictionary fields, 385 header-parity-only crosswalk fields, 40 retained status-reconciliation records. This closes only duplicated metadata status; it does not approve target schema semantics.

**Still open:** 89 PARTIAL_EVIDENCE plus five UNCLASSIFIED fields; 385 crosswalk FIELD rows with only structural header-parity review; complete field/FK and consumer contract; permission/action contract under DEC-008/009/013/014; migration staging/reconciliation/rollback; canonical schema specification; first bounded implementation package. All 89 acceptance scenarios remain NOT_STARTED. WP-01/02/03/05/06/07 remain AUDITING; WP-04/08 NOT_STARTED. Gate 1 OPEN; Gates 2–6 NOT_STARTED. No runtime code, spreadsheet, Apps Script project, TEST or Production resource was changed or accessed. No tests, migration or deployment were performed.

**Exact next action:** continue the canonical schema closure matrix from the 94 incomplete dictionary records and 385 header-parity-only FIELD rows. Reuse the completed Project and Module source-contract reviews and all existing consumer audits; do not repeat them. Resolve only missing type/requiredness/nullability/default/key/FK/validation/lifecycle/consumer/migration decisions. Then close the remaining permission/action and migration design prerequisites and define the first bounded implementation package. Do not create canonical schema JSON or modify runtime schema until design closure and applicable readiness gates are satisfied.

The prior reset checkpoint below is retained as historical evidence; this latest checkpoint supersedes its next-action text.

**Last updated:** 2026-12-15  
**Programme baseline:** 1.0  
**Current branch:** `modernization/control-baseline`  
**Current phase:** EXECUTION RESET / DESIGN CLOSURE — canonical schema, permission contract, migration mapping and implementation-entry preparation.  
**Production status:** Untouched; no production action authorized.

## PRIOR EXECUTION RESET CHECKPOINT — retained historical snapshot

**Verified pre-reset branch HEAD:** `6095eb822815b2acc6aa2fe09a5e0f1e595f5fe8`  
**Execution Reset commit:** `7c1068530a8270311c24fbaec4a435f6578d06f3`  
**Latest schema-closure work commit:** `02f2b7ed86a20c66b17b56aa96db03d02148b216`  
**Current phase:** EXECUTION RESET / DESIGN CLOSURE — not yet implementation-ready.  
**Programme architecture:** Project → Module → Activity → Task → Sub-Task. Binding decisions remain binding; no architecture change is proposed.

### Verified state

- WP-01, WP-02, WP-03, WP-05 and WP-06: AUDITING.
- WP-04 and WP-08: NOT_STARTED. WP-07: AUDITING.
- Gate 1: OPEN. Gates 2–6: NOT_STARTED.
- Registers: 117 findings; 127 component dependencies; 124 relationships; 64 cross-WP dependencies (all OPEN); 89 acceptance scenarios (all NOT_STARTED).
- Field dictionary: 771 rows — 677 VERIFIED_SOURCE_REVIEW, 89 PARTIAL_EVIDENCE, five UNCLASSIFIED.
- Separate Task/Sub-Task dictionary subset: 64 rows — 17 VERIFIED_SOURCE_REVIEW, 47 PARTIAL_EVIDENCE.
- Canonical target schema JSON is not yet finalized/approved. Entity-level mapping has five rows; full field/FK mapping is not closed. `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv` now contains 519 records: 94 incomplete dictionary fields, 385 parity-only crosswalk FIELD rows and 40 exact dictionary/crosswalk metadata conflicts.
- No application implementation, tests, migration, TEST mutation or Production action has been performed in this reset.

### Execution Reset rules

1. Stop expanding audit documents unless a specific evidence gap blocks a target contract, migration safety, permission decision or acceptance scenario.
2. Treat Gate 1 as inventory/evidence completeness, not as a demand to resolve every defect. Findings may remain OPEN for implementation once fully identified, scoped and traceable. Gate 1 remains OPEN until its evidence-coverage exit criteria are demonstrated.
3. Preserve all existing IDs, statuses and evidence. Do not infer missing status/type/default/enum/nullability/identity mappings. The register integrity audit records 15 blank master-finding statuses, one whitespace-prefixed status, ten blank dependency types, blank DEP-072 status, and malformed status-column content in DEP-100 and DEP-124. Do not silently repair these.
4. Do not repeat completed EVM source-array census, Activity predecessor mirror/backfill review, typed dependency source review, WP03 semantic adjudication of the 25 direct field and 2 direct relationship candidates, or the 189 ambiguous field / 40 ambiguous relationship candidate dispositions unless contradictory source changes are found.
5. Do not introduce legacy-oriented names or structures into the target. Legacy identifiers are permitted only as source-mapping evidence.
6. Zero-cost policy remains binding. Preserve historical data and IDs wherever possible. No silent data correction. TEST before Production. Production requires explicit user authorization.

### Exact next action

Continue the **canonical schema closure matrix** from existing evidence; do not restart source discovery. First reconcile the 40 exact metadata-status conflicts between the dictionary and WP03 crosswalk. Then resolve the 94 incomplete dictionary records and 385 parity-only crosswalk FIELD records by reference to existing audits. The matrix is a closure tracker, not an approved schema. Reconcile the 771 dictionary rows, 47 schema definitions, 124 relationships, five entity mappings, WP03 acceptance crosswalk and supporting audits into field/table-level target decisions: canonical target entity/field, target type, requiredness/nullability/default, PK/FK/typed relationship, validation, persisted vs derived vs snapshot vs actor/audit vs lifecycle role, consumers, migration source mapping, evidence and unresolved approval. Focus only on the 89 PARTIAL_EVIDENCE and five UNCLASSIFIED dictionary fields and the 385 crosswalk FIELD rows currently marked SCHEMA_HEADER_PARITY_ONLY, while validating already-verified fields by reference rather than repeating their audits. Preserve all metadata statuses until their evidence rules are satisfied.

Then close the remaining target permission/action contract under DEC-008/009/013/014 and the migration/acceptance dependencies. Publish the canonical schema artifact only when all required target fields and relationships are supported or explicitly dispositioned as excluded/derived/snapshot/source-only with evidence. Define the first bounded implementation package and its offline tests. Do not begin runtime schema changes until the target schema is approved and the applicable design/readiness gates are satisfied.

### Required repository updates on every continuation

Read this checkpoint and the governing files first. After work, update this handoff, WORK_PACKAGE_STATUS.md and the relevant supporting audit/register entries. Update MASTER_CONTROL.md only for programme-level status or gate changes. Update DECISION_LOG.md only for an actual binding decision change. Never promote a finding, dependency, dictionary field or test without evidence. Record exact commit SHA, files changed, tests performed/not performed, environment impact and next action.

**Canonical schema closure matrix:** `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`  
**Detailed reset plan:** `EXECUTION_RESET_AND_IMPLEMENTATION_ENTRY_PLAN.md`  
**Reusable next-chat prompt:** `NEXT_SESSION_CONTINUATION_PROMPT.md`

The historical session entries below are retained as evidence. They are not the current next-action instruction when they conflict with this checkpoint.

## Governing references

Read these files before continuing:
1. `MASTER_CONTROL.md`
2. `DECISION_LOG.md`
3. `WORK_PACKAGE_STATUS.md`
4. `MASTER_AUDIT_REGISTER.csv`
5. `DEPENDENCY_REGISTER.csv`
6. This file.

## Binding architecture and constraints

- Project → Module → Activity → Task → Sub-Task.
- Canonical physical targets: Projects/Project_ID; Modules/Module_ID; Activities/Activity_ID; Tasks/Task_ID; Sub_Tasks/Sub_Task_ID.
- Full-project refactor, not only table renaming.
- Zero-cost policy.
- Preserve history and IDs wherever possible; no silent normalization.
- Canonical schema and dependency inventory before runtime schema changes.
- TEST before production; production untouched without explicit authorization.
- Trusted Administrator alone has global authority; configurable permissions for other roles with independent project scoping.
- Drawer/popup entry and update UI where applicable.

## Verified repository facts at baseline creation

- Repository: `ruffledel20-blip/PMS-VRY`, default branch `main`.
- Root contains application source including `Code.gs`, `Database.gs`, `DatabaseSchemaAudit.gs`, `DatabaseSchemaManifest.gs`, `Security.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs`, `ExecutionHierarchyProgress.gs`, `FreshDatabaseInitializer.gs`, `FreshDatabaseAdminBootstrap.gs`, `index.html`, `Presentation.html`, and related files.
- At baseline creation, `docs/modernization/` did not exist on `main`.
- A separate branch `modernization/control-baseline` was created from `main`; control documents are being established there.
- No production database was accessed or changed.

## Carried-forward findings

The audit register contains findings from prior source inspections. They must be revalidated against current source before implementation. Particularly important:
- legacy storage names and IDs remain in runtime configuration;
- physical table-name collision between legacy `Tasks` (logical Sub-Task) and canonical `Tasks` (logical Task);
- schema manifest is pending/non-authoritative and its referenced canonical JSON file was absent from the inspected tree;
- read-only schema audit appears coupled to fresh-initialization validation;
- hard-coded permission ceilings and read-only permission matrix conflict with agreed configurable permission model;
- hierarchy strictness differs across save, progress, Quality Acceptance, EVM and restore paths;
- some governance records may permit Activity and separately supplied Module/WBS references to disagree;
- reporting/export permission aliases still require canonicalization.

## WP-03 schema census progress

- Rechecked `Database.gs`: `DB_CONFIG.TABS` contains 44 runtime keys; execution storage keys still use `Main_WBS`, `Activities_Schedule`, `Sub_Activities`, and `Tasks`.
- Rechecked `DatabaseSchemaManifest.gs`: 47 table definitions; 44 match runtime keys/names, plus three auxiliary definitions. The manifest still declares `authoritativeForFreshInitialization: false`, `storageAlignmentStatus: PENDING`, and a legacy internal storage mapping.
- Confirmed target mapping in manifest architecture: Projects/Project_ID; Modules/Module_ID; Activities/Activity_ID; Tasks/Task_ID; Sub_Tasks/Sub_Task_ID.
- Created `SCHEMA_INVENTORY.csv` with all 47 table definitions and their headers.
- Created `LEGACY_TO_CANONICAL_MAPPING.csv` with the five entity-level mappings. Field and foreign-key mapping remains pending.
- Created `TEST_AND_ACCEPTANCE_REGISTER.csv` with initial cross-work-package test scenarios.
- Scanned all 16 root source files directly for legacy hierarchy identifiers after GitHub code search returned no indexed matches. Counts and file/line totals are recorded in `SOURCE_INVENTORY.csv`; the scan is a locator, not proof of exhaustive semantic dependency review.
- Expanded `DEPENDENCY_REGISTER.csv` with source-file reference census entries.
- Confirmed the runtime manifest currently defines table keys, sheet names and header arrays but does not define field types, nullability, validation rules, foreign-key metadata, defaults or field descriptions. Therefore it is not yet a complete data dictionary.
- Reconfirmed `FreshDatabaseInitializer.gs` requires exactly 47 manifest tables and 44 runtime tab keys; the 3 extra tables are auxiliary. Current runtime keys and manifest table names match each other, so this is not a current parity defect; the problem is their agreed target storage names are not yet aligned.
- Reconfirmed `DatabaseSchemaAudit.gs` calls `validateFreshDatabaseManifest_()` before performing its read-only audit. This blocks the audit while the manifest is pending/non-authoritative.
- The source comment in `DatabaseSchemaManifest.gs` still references `docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json`; that exact canonical JSON file is not yet present on this branch.

## WP-03 field and relationship census progress

- Created `HIERARCHY_FIELD_REFERENCE_MAP.csv` with candidate canonical field mappings and evidence for core hierarchy, quality acceptance, EVM evidence, progress, milestones, deliverables, risks, issues, weekly reports, financial, procurement, workload and schedule dependency references.
- Created `RELATIONSHIP_REGISTER.csv` with immediate hierarchy relationships, denormalized ancestry, polymorphic legacy parent fields, schedule dependencies and ancillary Module links.
- Created `FIELD_DICTIONARY_BASELINE.csv` covering all 771 fields across 47 manifest tables. It includes candidate canonical names, relationship references, any same-named API schema type declaration found in Security.gs, and an explicit `UNCONFIRMED` status where evidence is absent. API type matches are provisional because a field-name match alone does not prove the type/requiredness for every table and endpoint.
- Current HIERARCHY_FIELD_REFERENCE_MAP contains 49 rows, including all 25 source hierarchy-reference fields identified in the field dictionary; RELATIONSHIP_REGISTER contains 124 rows, with 124/124 exact relationship crosswalk matches. The broader FK/consumer audit remains subject to the recorded work-package gates.
- Confirmed canonical Task is legacy `Sub_Activities` (`Sub_Activity_ID`→`Task_ID`); canonical Sub-Task is legacy `Tasks` (`Task_ID`→`Sub_Task_ID`). The `Tasks.Sub_Activity_ID` legacy field is the immediate Task parent for valid Sub-Tasks.
- Confirmed `apiSaveTask` rejects direct Module/Activity parents and requires legacy `Parent_Type=SUB_ACTIVITY`; however `resolveExecutionParent_` accepts MAIN_WBS, ACTIVITY and SUB_ACTIVITY, and UI render helpers still recognize legacy direct-parent records. This remains a consistency/reconciliation issue, not proof the ordinary save endpoint accepts invalid new rows.
- Confirmed Quality Acceptance `Sub_Activity_ID` identifies logical Task, `Task_ID` identifies logical Sub-Task, and `Execution_Node_Type` writes legacy labels `SUB_ACTIVITY` / `TASK`. Canonical enum mapping must be `TASK` / `SUB_TASK` respectively, while preserving Activity.
- Confirmed EVM evidence uses the same legacy node field mapping; its validator can resolve legacy direct parent types through the permissive resolver, so strict canonical parent validation is required.
- Confirmed Module metadata `WBS_Level`, `WBS_Type`, `Parent_WBS_ID` needs disposition: current save writes level 1/type Module and clears Parent_WBS_ID; no active consumer for Parent_WBS_ID was found in the scanned source. Historical data still must be inspected before removal.
- Ancillary Module references are not all equivalent: progress, milestones, deliverables, weekly reports, financial/procurement and team workload may be Module-scoped or project-wide; related Module links on risks/issues are optional associations. Requiredness and cardinality remain open.

## Activity field and schedule-dependency audit update

- Added `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` after tracing `apiSaveActivity`, dependency normalization, and Activity consumers in `Code.gs`, `index.html` and `Presentation.html`.
- Confirmed required active same-project Module parent; same-project active predecessor checks; update-time self/cycle checks; progress input preservation; default FS/zero lag; integer lag including negative lead; and separate ownership of legacy Activity predecessor fields vs CPM Dependencies records.
- Added findings `PMS-SCH-015` to `PMS-SCH-018`: dual dependency representation, incomplete explicit date/status/boolean/lag bounds, unresolved Activity weight semantics, and a shared polymorphic Dependencies table whose relationship class and endpoint types are not explicit.

## Core execution field audit update

- Added `CORE_EXECUTION_FIELD_AUDIT.md` after inspecting the Project create/update, Module save, Activity save, Task save, Sub-Task save and shared execution-child normalization contracts.
- Confirmed Project creation defaults and numeric bounds; Module required fields, code uniqueness and constant WBS metadata; Activity's required active same-project Module parent; Task's immediate Activity parent; Sub-Task's immediate Task parent; shared numeric/progress validation.
- New open dispositions: `PMS-SCH-013` (WBS_Hierarchy_Depth meaning vs canonical hierarchy) and `PMS-SCH-014` (weight/date/status semantics need table/workflow-specific rules). These are source findings, not schema approvals.

## Cross-work-package dependency control

- Added `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv` with seven explicit dependency groups linking canonical naming, execution parent/ancestry, Quality Acceptance/EVM identity, project scope, configurable permissions, schema/migration authority and UI/resource mapping.
- WP-01 and WP-02 remain in AUDITING status; this is a targeted impact-review requirement, not a restart. Do not close either package until its linked dependencies have explicit design dispositions and acceptance tests.
- Current source reconfirmation: `Security.gs` still applies `getRolePermissionCeiling_()` in effective permission calculation; `assertPermission_()` checks project assignment independently; `getRolePageAccess_()` remains a separate role-based page map. These are existing-source observations, not implementation changes.


- Continued field-level reconciliation after the Project Controls/baseline pass: classified the remaining source-supported Change Request/Change Approval fields, the EVM_Period_Snapshots record contract and Project ownership FK, and all Permits/Repository/Approvals registry fields. The field dictionary remains 771 rows; current unclassified field count is 156. EVM snapshot JSON source-array limitations remain covered by PMS-SCH-022 and are not treated as resolved.


- Completed a Change Set Journal source audit and classified all 17 journal fields. Added `CHANGE_SET_JOURNAL_AUDIT.md`. Two further findings are open: **PMS-GOV-008** (Administrator reconciliation evidence is hashed but the submitted note/document reference is not retained) and **PMS-SCH-030** (a same-ID retry after Rolled_Back overwrites the previous attempt's Operations_JSON, before-image hash and failure evidence). Added DEP-069/070, XWP-020/021 and TST-GOV-005/TST-SCH-005. The existing PMS-SCH-028 actor/provenance description was corrected so it no longer implies full retry history is retained.


- Completed PMO snapshot and Client Presentation field/lifecycle review; classified all 26 fields and added the Project ownership relationships. Added `CLIENT_PRESENTATION_AUDIT.md`. Two further findings are open: **PMS-SCH-031** (Client Presentation reads use SpreadsheetApp.getActiveSpreadsheet while writes use getMasterSpreadsheet_/the configured database) and **PMS-SEC-008** (public bearer links have no in-app revocation/expiry and are not blocked when a Project is archived). Added DEP-071/072, XWP-022/023 and TST-SCH-006/TST-SEC-003. Confirmed the deterministic local presentation builder is the default; the optional Gemini path requires both enable and billable-usage flags, and DEC-007 requires billable usage to remain disabled.

## Exact next actions

1. **Continue dependency contract audit:** inventory every Dependencies table writer/import/report, classify Activity CPM versus execution-hierarchy edges, and specify explicit relationship class and typed endpoint fields plus graph-scoped cycle checks.
2. **Validate table-specific field types and requiredness:** use each endpoint's schema, writer, reader and validators. Do not treat a same-named API field declaration as proof for every table. Replace provisional type/requiredness matches with evidence-backed table-specific definitions.
3. **Complete core-table field semantics:** finish Project, Module, Activity, Task and Sub-Task field descriptions, nullability, defaults, ranges, enum/status domains, ownership and derived-field rules. Explicitly disposition Module metadata `WBS_Level`, `WBS_Type`, and `Parent_WBS_ID`.
4. **Complete ancillary-table relationship census:** inspect every `Main_WBS_ID`, `WBS_ID`, `Related_Main_WBS_ID`, `Activity_ID`, `Sub_Activity_ID`, `Task_ID`, `Source_Record_ID`, and JSON-embedded ID reference. Confirm project-wide vs Module-scoped optionality for progress, milestones, deliverables, reports, risks, issues, finance, procurement, workload, quality and EVM.
5. **Inspect all remaining schema fields:** classify each of the 771 fields as key, FK, denormalized ancestry, business value, enum, audit metadata, JSON payload, configuration or deprecated/unused candidate; cite actual writer/reader/validator evidence.
6. **Complete dependency reconciliation:** link each relationship and field to every backend endpoint, UI component, report/export, initialization routine and test that consumes it.
7. **Schema audit design:** document read-only schema inspection independent of fresh-initialization approval; no writes, binding changes or production access.
8. Only after the above is complete, produce the approved canonical JSON schema and final data dictionary, then reconcile runtime manifest/initializer contracts.

No runtime schema changes, migration, database binding or production changes are authorized during this audit.


## Dependency audit checkpoint — 2026-12-12

- Revalidated current branch head before this tranche: `64bccd4026e5d08ab493b4eb50be824b7d7bf02f`; current source files were fetched from `modernization/control-baseline`.
- Clarified physical table identity: runtime key `DB_CONFIG.TABS.DEPENDENCIES` maps to **`Schedule_Dependencies`**. The manifest defines 12 columns and contains no relationship-class or endpoint-node-type columns.
- Confirmed two current writers: `apiSaveActivity()` creates Activity CPM links with a free-text Remarks marker; `apiSaveExecutionDependency()` creates execution hierarchy links with a different free-text Remarks marker.
- Confirmed `wouldCreateDependencyCycle_()` is shared by both writers and traverses all active dependency rows for a Project without relationship-class or endpoint-type filtering.
- Confirmed the Activity predecessor backfill in `Database.gs` deduplicates by Project_ID + raw Predecessor_ID + raw Successor_ID, without checking relationship class.
- Confirmed Activity archive/Change Set deletion, execution archive, Gantt projection and dependency UI include raw-ID consumers that do not consistently filter relationship class and typed endpoints.
- No separate import-specific dependency writer was identified in the inspected root source files during this pass; import workflow coverage remains OPEN pending complete API/import inventory.
- Updated `MASTER_AUDIT_REGISTER.csv` with PMS-SCH-019 through PMS-SCH-021; updated `DEPENDENCY_REGISTER.csv` with DEP-047 through DEP-049; corrected the two Schedule_Dependencies endpoint rows in `RELATIONSHIP_REGISTER.csv`; expanded `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`.
- Current register counts after this tranche: 38 audit findings, 45 component dependencies, 35 relationship rows. Findings are identified, not resolved; no runtime code or database was changed.

## Exact next actions

1. **Continue ancillary Module-reference census:** trace schema, writers, readers, validation and UI for Progress_Updates, Milestones, Deliverables, Weekly_Reports, Risks, Issues, Permits, Repository_Links, Approvals, Financial_Monitoring, Procurement_Logistics and Team_Workload. Establish which records are project-wide versus Module-scoped, and whether Module_ID is optional, required or merely descriptive.
2. **Complete import/change-set reference audit:** identify all import endpoints and payload contracts, verify whether hierarchy and schedule references can be imported, and document which validation is applied. Change Set generic updates currently allow only descriptive/administrative fields for several domains; verify every path rather than assuming Change Set is a general importer.
3. **Complete typed dependency design contract:** define relationship class, endpoint node types, allowed combinations, graph-scoped cycle checks, typed duplicate identity, migration classification, archive/delete semantics, UI/CPM projections and tests.
4. **Validate table-specific field types and requiredness** across all 771 fields using actual endpoint schemas, writers, readers and validators.
5. **Complete core-table field semantics** and reconcile every relationship to backend, UI, reporting, initialization and test consumers.
6. Only after audit/design closure, produce approved canonical JSON schema and final data dictionary, then reconcile runtime manifest/initializer contracts.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized during this audit.


## Ancillary Module-reference and import audit checkpoint — 2026-12-12

- Revalidated ancillary table headers from `DatabaseSchemaManifest.gs` and source writer contracts in `Code.gs`, including `apiSaveProgressLog`, `apiSaveWeeklyReport`, `apiSaveProjectControlRecord`, `apiSaveTeamWorkloadAssignment`, `apiSaveProcurementItem` and `apiSaveFinancialItem`.
- Confirmed Module references are optional on Milestones, Deliverables, Weekly_Reports, Financial_Monitoring, Procurement_Logistics and Team_Workload. Project-wide records are supported when the optional Module is blank. Team_Workload ownership is `Assigned_Project_ID`; Module is an optional allocation scope.
- Confirmed `Progress_Updates` allows project-wide or Module-only logs; when Activity_ID is supplied, Main_WBS_ID is required and must match the Activity's Module.
- Confirmed Related_Main_WBS_ID on Risks, Issues, Permits, Repository_Links and Approvals is an optional related Module association, not record ownership or parentage.
- Confirmed Quality Inspection and NCR Activity/Module references are optional and individually project-validated; cross-reference consistency gaps remain recorded in PMS-GOV-001 and PMS-GOV-003.
- Identified `apiImportDatabaseFromGoogleSheet()` as an Administrator-gated full-database spreadsheet import. It checks table coverage and exact headers, creates a backup and rollback snapshots, and checks source stability; it does not perform row-level primary-key, FK, hierarchy, Module ancestry or typed dependency validation before replacing rows.
- Created `ANCILLARY_MODULE_REFERENCE_AUDIT.md`; refined `RELATIONSHIP_REGISTER.csv`; added PMS-MIG-002 and PMS-GOV-003; added DEP-050 and DEP-051; added XWP-008 and XWP-009; listed the new audit artifact in `MASTER_CONTROL.md`.
- Current counts after this tranche: 40 audit findings, 47 component dependencies, 37 relationship rows and 9 cross-work-package dependency groups. These are open findings/records, not completed fixes.
- No runtime source, spreadsheet, database binding or production data was changed.

## Exact next actions

1. **Finish ancillary relationship census:** verify every Module and Activity reference in remaining workflow endpoints, report builders, deletion/archive checks, exports and JSON payloads; reconcile all relationships against the 47-table manifest.
2. **Specify database-import preflight:** define duplicate-ID checks, required owner checks, FK/ancestry checks, typed Schedule_Dependencies classification, schema compatibility and exception reporting before any target writes. Preserve Administrator authorization, backup, source-stability and rollback safeguards.
3. **Complete Quality/NCR ancestry contract:** decide in design whether NCRs may be standalone; when linked to an Inspection, require all supplied Activity/Module references to agree with Inspection-derived ancestry.
4. **Complete typed dependency contract and historical classification**, then update tests and acceptance criteria.
5. Continue table-specific field semantics and consumer reconciliation across all 771 fields.
6. Do not create the approved canonical JSON or alter runtime manifest until the full census and design closure are complete.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized during this audit.


## JSON reference and CPM topology checkpoint — 2026-12-12

- Rechecked the execution CPM adapter in `Code.gs`: `buildAppsScriptExecutionCpmSummary_()` intentionally combines Activity, Task and Sub-Task nodes and passes all active project dependency rows into a unified CPM calculation. The audit has therefore been corrected: do not assume separate graphs are required. The unresolved requirement is to explicitly define the intended unified graph topology, allowed cross-level edge combinations and typed endpoint identity.
- Revised PMS-SCH-019 through PMS-SCH-021 to reflect this source evidence and avoid asserting that unified graph traversal is itself a defect.
- Classified all JSON fields in the 47-table manifest. Created `JSON_REFERENCE_AUDIT.md` covering active document evidence arrays, selected Module IDs, immutable schedule baselines and client decks, EVM period source-ID arrays, and journal/ledger payloads.
- Added PMS-SCH-022: EVM period snapshots store EV evidence and actual-cost ID arrays, but the latest-snapshot reader parses only the EV array and does not reconcile either stored ID list member-by-member with the source ledgers. The EVM calculation separately reconciles ledger counts/totals with approved period controls; the design must define whether the stored arrays are authoritative provenance or informational metadata.
- Confirmed client presentation generation uses a deterministic local builder unless both external-generation and billable-usage Script Properties are explicitly enabled. Under the binding zero-cost policy, `PMS_ALLOW_BILLABLE_GEMINI_USAGE` must remain disabled.
- Added DEP-052 and XWP-010; listed `JSON_REFERENCE_AUDIT.md` and zero-cost external AI enforcement in `MASTER_CONTROL.md`.
- Current counts: 41 audit findings, 48 component dependencies, 37 relationship rows and 10 cross-work-package groups. No application code, spreadsheet, database binding or production data was changed.

## Exact next actions

1. **Complete remaining ancillary and embedded-reference reconciliation:** inspect every `Source_Record_ID`, evidence JSON, baseline/deck snapshot, report/export consumer and import path against the table-specific dictionary.
2. **Define unified schedule graph contract:** explicitly decide allowed Activity/Task/Sub-Task predecessor/successor combinations, endpoint typing, duplicate identity and cycle validation; preserve the current unified CPM behavior if that remains the approved model.
3. **Define EVM snapshot provenance:** determine whether the stored EV and Actual Cost ID arrays are authoritative evidence; if so, reconcile both arrays to source ledgers, Project_ID, baseline revision and control period.
4. **Specify database-import preflight:** validate unique IDs, project ownership, all FKs, hierarchy ancestry, typed schedule edges and JSON references before target rows are replaced.
5. Continue table-specific field semantics and consumer reconciliation across all 771 fields; no canonical schema approval until complete.
6. Keep billable external AI usage disabled. No paid service or operating cost is authorized.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized during this audit.


## Embedded-reference relationship mapping checkpoint — 2026-12-12

- Expanded `RELATIONSHIP_REGISTER.csv` from 37 to 52 rows to include nine document-evidence JSON lists, typed Unified Action source references, selected Module IDs in client presentations, immutable baseline/deck snapshots and both EVM period source-ID arrays.
- Confirmed `Source_Module + Source_Record_ID` is an explicit typed pair, resolved through an allowlisted source-table map and required to match exactly one active same-Project record.
- Confirmed selected WBS/Module IDs in client presentations are checked against the requested Project before storage.
- Confirmed the immutable schedule baseline snapshot (schemaVersion 3) includes Module, Activity, Task, Sub-Task and active dependency rows; preserve old snapshots and introduce a versioned canonical snapshot reader rather than rewriting approved history.
- Document-evidence JSON lists use a shared Project-scoped validation path, and document deletion parses these lists and blocks referenced document deletion.
- Current verified counts: 41 audit findings, 48 component dependencies, 52 relationship rows and 10 cross-work-package groups.


## Typed endpoint, provenance and import audit checkpoint — 2026-12-12

- Verified the current branch head before this handoff update: `6da43c38d1a401c4fd79f1ddbebca034eb9398ec`. All source inspections and control-document updates in this tranche were made on `modernization/control-baseline`; `main` was not modified.
- Reconciled the current dependency writer contract: Activity CPM writer accepts Activity→Activity; execution dependency writer accepts Activity/Task/Sub-Task predecessors with Task/Sub-Task successors. It explicitly rejects Activity successors in the execution writer. This is the source-accepted edge set, not yet an approved canonical restriction matrix.
- Confirmed the execution CPM adapter combines Activity, Task and Sub-Task into a unified graph. Preserve this behavior unless a new requirement justifies change; canonical identity must be typed and cycle/duplicate/archive/delete/UI consumers must resolve typed endpoints.
- Added **PMS-SCH-023**: `findExecutionScheduleNode_()` uses `Array.find()` within each entity table and does not reject duplicate primary IDs within that same table. This is a confirmed source-level ambiguity; the full database import also lacks row-level uniqueness preflight.
- Refined the EVM provenance audit: the calculation writer generates both EV and Actual Cost ID arrays from approved cumulative source rows after independent period-control count/total reconciliation. The latest snapshot reader checks only that the EV array is array-shaped, does not verify its members, and does not parse the Actual Cost ID array. Recommended treatment is immutable source provenance manifests reconciled to the exact Project/baseline revision/cumulative period source sets; financial values remain governed by source ledgers and approved controls. This recommendation is design-required, not a user-approved schema decision.
- Confirmed Change Sets are a constrained transactional workflow, not a general importer. Dependency fields and workflow-controlled Quality references remain outside its generic field allowlists; optional Risk Module association is validated against same-Project active Module ownership.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`, `JSON_REFERENCE_AUDIT.md`, `ANCILLARY_MODULE_REFERENCE_AUDIT.md`, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv` and `WORK_PACKAGE_STATUS.md`.
- Verified current counts: **42 audit findings**, **49 component dependencies**, **52 relationship rows**, **10 cross-work-package dependency groups**; 771 field baseline remains in place. These counts represent inventory/finding records, not resolved defects.
- No application source, database, spreadsheet, database binding, TEST data or production data was changed. No migration, deployment or paid service was used.

## Exact next actions

1. Continue remaining ancillary and embedded-reference reconciliation across all writers, readers, validation, archive/delete paths, reports, exports, UI projections and tests. Reconcile every relationship against the 47-table manifest.
2. Complete the canonical unified schedule graph contract: typed relationship class and endpoint types; permitted predecessor/successor combinations; table-local and cross-table identity rules; typed duplicate keys; cycle validation; archive/restore/delete semantics; CPM/Gantt/export behavior; and historical classification. Keep unclassifiable rows in reconciliation.
3. Complete EVM snapshot provenance design and versioned-reader requirements. Preserve schemaVersion 3 schedule baseline snapshots and all approved historical snapshots unchanged; canonical future snapshots require an explicit versioned contract.
4. Specify full spreadsheet-import read-only preflight: per-table primary-key uniqueness, Project ownership, every FK and ancestry, typed schedule endpoints/graph, active JSON references, and immutable snapshot/journal preservation. Preflight must finish before any destination write; retain existing Administrator, backup, source-stability and rollback safeguards.
5. Continue table-specific type, nullability, requiredness, default, range, enum, ownership and derived-field definitions across all 771 fields. Keep unsupported assumptions marked UNCONFIRMED.
6. Once WP-03 contracts are sufficiently reconciled, perform targeted WP-01 and WP-02 impact reviews. Do not restart either work package.
7. Only after audit/design closure, prepare the canonical JSON schema and final dictionary, then reconcile runtime manifest and initializer contracts.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized during this audit.


## Ancillary reader and export census checkpoint — 2026-12-12

- Traced Project overview, progress/weekly report, Project Controls registry, Team Workload, Procurement/Financial, Project reference-name, client presentation, project module report and scoped CSV export consumers.
- Confirmed project-level weekly reports with blank Module are intentionally not duplicated in per-Module narrative panels; project-wide records remain visible in Project-level datasets.
- Confirmed Team Workload is owned by `Assigned_Project_ID`; Module is optional allocation scope. Procurement and Financial records are owned by `Project_ID`; Module is optional allocation scope.
- Confirmed report/export endpoints select Project-owned rows (or Assigned_Project_ID for workload) and expose optional Module/Activity references. The `moduleKey` in `apiGetProjectModuleReportData()` selects a functional dataset, not an individual WBS Module.
- Confirmed client presentation generation validates selected Module IDs against the requested Project before storing `Selected_WBS_JSON`; WBS-focused fact packets filter by selected Module while overall decks remain Project-wide.
- Added the reader/export consumer section to `ANCILLARY_MODULE_REFERENCE_AUDIT.md` and DEP-054 to `DEPENDENCY_REGISTER.csv`. Updated WP-03 dependency count to 50.
- A targeted import-function scan across Code.gs, Database.gs, Governance.gs, EVM.gs, ChangeSet.gs, Security.gs and FreshDatabaseInitializer.gs found the full Google Sheets import endpoint as the only named API import path in those files. Change Set is a constrained transactional workflow, not a general importer.
- No new defect was inferred from the read-path behavior: Project ownership and optional Module scoping are consistent with the established writer contracts. Read paths are not FK preflight and must not be treated as such.

## Exact next actions

1. Continue table-specific field semantic reconciliation across all 771 fields, prioritizing ancillary FK/nullability and any JSON-embedded active references not yet matched to every writer and consumer.
2. Complete the unified typed schedule graph contract and its allowed edge matrix; add table-local uniqueness and typed endpoint identity to acceptance tests.
3. Complete EVM snapshot provenance and canonical snapshot-version contracts, preserving schemaVersion 3 and all historical approved snapshots unchanged.
4. Specify import preflight end-to-end and trace each validation step to the pre-write phase; include active JSON references and immutable snapshot/journal handling.
5. Reconcile all findings and dependencies across WP-01/WP-02/WP-03 and update cross-work-package closure conditions before architecture approval.

No runtime source, database, spreadsheet, binding, TEST data or production data was changed.


## Cross-ledger relationship and report/import reconciliation checkpoint — 2026-12-12

- Resumed from the embedded-reference mapping checkpoint and verified the source branch head reviewed for this tranche: ec050c24f62cc0e71aa357fdb3a90676ac958d4a. The control-document update sequence was then verified through branch head 435135cad9ab290c217c1184358c206ea17e355a before this handoff update.
- Reconciled the 47-table manifest's ID-like field candidates against actual writers, validators, readers and deletion guards. Added 13 source-backed relationships to RELATIONSHIP_REGISTER.csv, including EVM cost-baseline links, Source_Acceptance_ID, Source_Financial_ID, Change Request baseline references, Change Approval ownership, Quality Action-to-NCR and document revision supersession.
- Updated the corresponding table-specific field dictionary entries without changing unrelated unconfirmed fields. Candidate field-name matches remain unconfirmed until source semantics are established.
- Added PMS-SCH-024 for cross-ledger relationship census completeness, DEP-055 and XWP-011. Preserved the pre-existing PMS-SCH-023 dependency-endpoint uniqueness finding and DEP-053/DEP-054 entries.
- Reconciled report/export behavior: project report data filters by Project_ID or Assigned_Project_ID for Team Workload; CSV exports preserve serialized JSON fields and use project scope/export authorization/audit logging. These endpoints do not rewrite historical JSON payloads.
- Reconfirmed spreadsheet import replaces rows after Administrator, coverage/header, source-stability and backup/rollback checks, but still lacks row-level cross-ledger FK, hierarchy, JSON and typed dependency preflight. No import was run.
- Verified source behavior: EVM Actual Cost source links enforce same-Project ownership and matching Cost_Category; active source uniqueness is enforced per baseline revision; category changes and deletion are blocked while linked. EVM acceptance links are validated against Quality Acceptance and execution ancestry. Revised EVM baselines require an approved cost-impacting Change Request and supersede the immediately previous approved baseline. Quality Actions require a same-Project NCR; document revisions link to the prior approved same-document revision.
- Verified counts after this tranche: 43 audit findings, 51 component dependencies, 65 relationship rows, 11 cross-work-package groups, 771 field dictionary rows and 14 acceptance test scenarios. Audit and dependency IDs are unique. These remain audit/design records, not resolved implementation defects.
- No application source, spreadsheet, database binding, TEST data or production data was modified.

## Exact next actions

1. Continue the remaining ID/FK census across user/role/assignment, calendar, change-set provenance and other non-hierarchy fields. Verify each candidate against writer, reader, validation and delete/archive paths before adding it as a relationship.
2. Continue table-specific field semantics across the 771-field baseline, including requiredness and status domains; keep unconfirmed entries explicitly unconfirmed.
3. Complete the EVM period-snapshot provenance disposition: decide in design whether both stored EV and Actual Cost ID arrays are authoritative provenance; if so, reconcile each array member to its source ledger, Project, baseline revision and period.
4. Complete the unified Schedule_Dependencies graph contract: typed endpoint identity, allowed Activity/Task/Sub-Task combinations, duplicate identity, cycle validation, archive/delete semantics, UI/CPM projections and historical row classification.
5. Complete database-import preflight design covering unique IDs, project ownership, all active FKs, hierarchy ancestry, typed schedule edges and JSON references before target writes; preserve Administrator authorization, source stability, backup and rollback.
6. Only after the full field/FK census and design closure, produce the approved canonical JSON schema and final data dictionary. Do not alter runtime manifest or initializer before then.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## Endpoint-specific field-schema reconciliation checkpoint — 2026-12-12

- Re-read the latest repository handoff and reconciled the cross-ledger tranche already recorded there: 13 new relationships, PMS-SCH-024, DEP-055 and XWP-011. Preserved those existing IDs and the 65-row relationship register.
- Verified that API V2 object schemas are endpoint-specific. For Progress Logs, Weekly Reports, Team Workload, Procurement, Financial Monitoring, Quality Inspections and Quality NCRs, the actual endpoint schemas allow empty values for the optional Module/Activity/Inspection references described in the ancillary audit.
- Identified a field-dictionary attribution weakness: same-named declarations from unrelated endpoints can be mistaken for table-specific API requiredness. Corrected selected entries in `FIELD_DICTIONARY_BASELINE.csv` using the actual endpoint schemas and writers; shared Project Controls fields without endpoint-specific schema declarations remain UNCONFIRMED for API requiredness.
- Added **PMS-SCH-025** and **DEP-056** for endpoint-specific schema evidence attribution. This is separate from the pre-existing PMS-SCH-024 cross-ledger relationship census.
- Verified the field dictionary still contains 771 data rows. The latest control baseline contains 65 relationship rows and 11 cross-work-package groups; current audit/dependency counts after this update are 44 findings and 52 component dependencies.
- No application source, database, spreadsheet, binding, TEST data or production data was modified.

## Exact next actions

1. Continue the 771-field audit by binding each provisional API type/requiredness declaration to its actual endpoint schema and writer; keep unsupported table-specific semantics UNCONFIRMED.
2. Continue the remaining non-hierarchy ID/FK census across user/role/assignment, calendar, Change Set provenance and other tables, checking writer, reader, validator and delete/archive behavior.
3. Complete EVM period-snapshot provenance and the unified Schedule_Dependencies graph contract, including typed identity, allowed edges, duplicate checks, cycle behavior and historical classification.
4. Complete database-import preflight design for all active FKs, project ownership, hierarchy, typed schedule links and JSON references before destination writes.
5. Reconcile WP-01 and WP-02 impact reviews after WP-03 contracts are sufficiently complete. Do not restart either package.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## User identity and project-calendar reference checkpoint — 2026-12-12

- Continued the non-hierarchy ID/FK census across user identity, project assignment and calendar tables.
- Added eight source-backed relationship mappings: Auth_Credentials.User_ID, Auth_Sessions.User_ID, Project_Assignments.User_ID, Tasks.Assigned_To_User_ID, Unified_Actions.Owner_User_ID, Quality_Actions.Owner_User_ID, the composite Project_Calendar_Assignments.Calendar_ID + Calendar_Version reference, and Project_Calendar_Assignments.Supersedes_Assignment_ID.
- Confirmed Team_Workload.Employee_ID is a distinct workload employee identifier, not Users.User_ID. Users.Role_ID mirrors Role_Name; no separate Roles table exists in the manifest.
- Confirmed calendar assignments reference immutable catalog versions by Calendar_ID + Version, not Calendar_Version_ID. Supersedes_Assignment_ID forms a consecutive same-Project assignment history chain.
- Identified a write-time validation gap: apiSaveTask accepts Assigned_To_User_ID/Assigned_To_Email without verifying active user identity or active assignment to the same Project. Existing user-deletion protection only blocks permanent deletion after the reference exists. Added PMS-GOV-004, DEP-057, XWP-012 and acceptance tests TST-REF-004/TST-REF-005. No runtime code was changed.
- Preserved the pre-existing PMS-SCH-025 field-dictionary evidence-attribution finding and DEP-056 endpoint-specific field contract dependency; did not overwrite their identifiers.
- Verified updated control counts: 45 audit findings, 53 component dependencies, 73 relationship rows, 12 cross-work-package groups, 771 field dictionary rows and 16 acceptance test scenarios. The dependency register IDs are now unique after assigning the new finding DEP-057.
- No application source, spreadsheet, database binding, TEST data or production data was modified.

## Exact next actions

1. Continue Change Set and audit provenance relationships: trace Change_Set_ID and Change_Request_ID fields across all manifest tables, the Change Set Journal and request lifecycle; distinguish transaction provenance from true business FKs.
2. Complete Auth_Sessions and API_Request_Ledger actor/session identity semantics, including whether Actor_ID stores a User_ID, email or opaque actor key. Do not infer from the field name.
3. Complete the remaining field census for Project_Calendar composite keys, user-role identity, assignment history and all remaining non-hierarchy ID fields; retain unconfirmed classifications until writer/reader evidence is complete.
4. Reconcile the Sub-Task assignee validation requirement with the canonical user/project assignment contract and include the finding in WP-01/WP-02 impact review. No implementation until the audit/design gate.
5. Continue EVM snapshot provenance, typed Schedule_Dependencies graph and import-preflight design as previously recorded.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## Change Set and audit actor provenance checkpoint — 2026-12-12

- Continued from the user/calendar reference checkpoint and inspected the Change Set execution adapter, transaction coordinator, reconciliation verifier, API idempotency dispatcher, authentication context and manifest headers.
- Verified Change Set journal contract: Change_Set_ID is a unique transaction key; each journal row has one Project_ID, one approved same-Project Change_Request_ID and an Actor_ID containing the normalized authenticated email. Reconciliation writes Reconciled_By as normalized trusted Administrator email.
- Verified Change Set execution allows at most one journal transaction per Change Request, requires the Change Request to be approved with complete approval stages, and checks its source/target baseline identities and revisions against the latest consecutive approved Project baselines.
- Verified five business tables carry Change_Set_ID and Change_Request_ID (Main_WBS, Activities_Schedule, Risks, Team_Workload, Financial_Monitoring). The Change Set envelope writes the current transaction IDs on affected records and the reconciliation verifier checks them. These columns represent the latest transaction pointer, not complete history: later updates replace the pointer; the journal Operations_JSON, before-image hash and audit events retain transaction evidence.
- Verified the Change Set journal also enforces unique Change_Set_ID readback, same-Project journal ownership, request-to-journal uniqueness, immutable request fingerprint, before-image attestation, and read-after-write verification. Preserve these controls.
- Confirmed an actor identity semantic mismatch: Security.gs dispatchIdempotentMutationV2_ stores API_Request_Ledger.Actor_ID as authenticated User_ID when available, falling back to normalized email; ChangeSet.gs stores Change_Set_Journal.Actor_ID as normalized email. Both share the same field name but are not the same data type/foreign-key contract. Reconciled actor identity must be a typed stable user reference plus email snapshot; legacy values require exact unique matching or exception review.
- Added 12 source-backed Change Set journal and affected-record relationships; updated the field dictionary for journal/request IDs, transaction pointers and actor provenance. Added PMS-SCH-028, DEP-058, XWP-013 and acceptance tests TST-REF-006/TST-REF-007. These are open design/audit items, not implementation fixes.
- Updated counts: 50 audit findings, 56 component dependencies, 101 relationship rows, 15 cross-work-package groups, 771 field dictionary rows and 20 acceptance test scenarios. No IDs were intentionally reused.
- No application source, database, spreadsheet, binding, TEST data or production data was modified.

## Exact next actions

1. Continue actor/audit field semantics across Created_By, Updated_By, Submitted_By, Approved_By, Verified_By, Decision_By, Delegated_From, User_Email and similar fields. Determine which are stable User_ID references, normalized email snapshots, external person names or free-text historical labels; do not infer from suffixes.
2. Complete the EVM period-snapshot provenance review for Earned_Value_Evidence_IDs_JSON and Actual_Cost_Record_IDs_JSON, including duplicate IDs, same-Project ownership, baseline revision and period membership; decide active-source reference versus immutable calculation snapshot.
3. Complete the unified Schedule_Dependencies graph contract, including endpoint type, allowed edge matrix, table-local uniqueness, typed duplicate identity, cycle scope, archive/delete behavior and migration classification.
4. Specify the full database-import integrity preflight in pre-write order: primary-key uniqueness, all active typed FKs, Project ownership, hierarchy ancestry, optional Module consistency, schedule edges, JSON references, immutable snapshots, and journal/ledger preservation. Preserve Administrator authorization, source-stability check, backup and rollback.
5. Reconcile PMS-SCH-028 with WP-02 actor/permission identity, WP-04 historical classification/import, WP-05 audit writers, and WP-08 acceptance coverage before canonical schema approval.
6. After the complete field/FK census and contract closure, produce the canonical JSON schema and final data dictionary. Keep the runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## User-assignment and calendar-history integrity reconciliation — 2026-12-12

- Reconciled the latest Change Set/audit actor checkpoint before editing. Preserved **PMS-SCH-028** for the API_Request_Ledger versus Change_Set_Journal Actor_ID semantic mismatch and **PMS-GOV-004 / DEP-057 / TST-REF-004** for Sub-Task assignee validation. Removed a duplicate secondary assignee finding rather than maintaining two findings for the same issue.
- Added **PMS-SEC-005** for the separate Project_Assignments authorization issue: `getUserAssignedProjectIds_()`, `syncUserProjectAssignments_()` and `buildAuthenticatedUserContext_()` OR-match User_ID and User_Email. A row with User A's ID and User B's email can grant Project scope to both accounts. Canonical access must use User_ID and reject mismatched pairs; email-only fallback is permitted only for uniquely resolved legacy rows.
- Added **PMS-SCH-026 / DEP-059** for Project_Calendar_Assignments history integrity. The writer passes a Project-filtered history set to a validator that also has a global ID uniqueness check; the reader validates the Calendar_ID plus Calendar_Version catalog reference only for the latest assignment. Canonical validation must check every historical assignment, every immutable catalog version, global assignment ID uniqueness and the same-Project supersession chain.
- Write-time Sub-Task assignee validation remains under **PMS-GOV-004 / PMS-GOV-004 / DEP-057**; the separate internal-versus-external representation contract is **PMS-SCH-027 / DEP-060**. The current UI captures free-text Assigned_To_Email; backend persists optional Assigned_To_User_ID/Email without active same-Project User validation. Preserve the unresolved internal-versus-external assignee distinction; do not infer or rewrite historical email values.
- Extended the relationship register with identity, role-enum, assignment, credential/session, approval, meeting, calendar and actor-snapshot semantics. Updated the field dictionary with endpoint/source-backed relationship targets and semantics. Relationship register now has 101 unique source-field entries; field dictionary remains 771 rows.
- Strengthened **XWP-012** for User identity and calendar version relationships and **XWP-008** import preflight. Extended **TST-REF-005** to validate all historical calendar references and added **TST-REF-008** for User_ID/User_Email consistency and legacy fallback.
- Verified current counts after reconciliation: **49 audit findings**, **56 component dependencies**, **101 relationship entries**, **13 cross-work-package groups**, 771 field rows and 21 acceptance test scenarios.
- No runtime source, database, spreadsheet, database binding, TEST data or production data was changed.

## Exact next actions

1. Continue actor/audit field semantics across Created_By, Updated_By, Submitted_By, Approved_By, Verified_By, Decision_By, Delegated_From, User_Email and related fields; distinguish stable User_ID, normalized email snapshot, external person and free-text history.
2. Complete EVM period-snapshot provenance for both source ID arrays, including duplicate IDs, Project ownership, baseline revision and period membership.
3. Complete the unified Schedule_Dependencies graph contract: relationship class, typed endpoints, allowed edge matrix, table-local uniqueness, cycle scope, archive/delete behavior and historical classification.
4. Specify full import preflight in pre-write order: primary keys, all active typed FKs, Project ownership, hierarchy, user identity pairs, calendar composite history, schedule edges, JSON references and immutable snapshot/journal preservation.
5. Reconcile WP-01/WP-02 impacts and the cross-work-package closure conditions before canonical schema approval.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## Calendar-history and assignee-identity cross-register reconciliation — 2026-12-12

- A follow-on source review and cross-register check surfaced two additional current-source contracts already referenced in relationship/field metadata but not yet represented by matching master audit IDs. Preserved existing findings PMS-SEC-005 and PMS-GOV-004, and existing DEP-059.
- Restored the intended audit ID cross-references: PMS-SCH-026 now records Project Calendar Assignment history integrity; PMS-SCH-027 records the Sub-Task internal-versus-external assignee representation contract; the Change Set/Actor identity finding is PMS-SCH-028. This avoids reusing the calendar finding ID for the actor finding.
- Calendar source verification: validateProjectCalendarAssignmentHistory_ checks consecutive per-Project assignment versions and supersession. The assignment writer passes only the selected Project's rows, so global Calendar_Assignment_ID collisions can be missed during write. The reader validates IDs globally but resolves catalog version/hash only for the latest assignment; historical assignment references are not individually verified. Recorded PMS-SCH-026 and retained DEP-059.
- Assignee source verification: index.html handleSaveExecutionChild_ currently submits Assigned_To_Email as free text and does not send Assigned_To_User_ID. apiSaveTask accepts both fields but does not resolve internal Users or distinguish external contacts. Recorded PMS-SCH-027 and DEP-060, while preserving PMS-GOV-004, PMS-GOV-004 and DEP-057.
- Updated XWP-012 to include internal/external assignee identity and historical calendar catalog validation. Added TST-REF-009 and TST-REF-010. TST-REF-008 remains the separate Project_Assignments User_ID/User_Email consistency test. Updated the field dictionary for actor attribution and both Sub-Task assignee fields.
- Reconciled counts from the live branch files: 49 master audit findings, 56 component dependencies, 101 relationship rows, 13 cross-work-package groups, 771 field dictionary rows and 21 acceptance scenarios. Audit/dependency/cross-work-package/test IDs are unique; relationship and field dictionary first-column repeats are expected because they are table/field keys, not finding IDs.
- No runtime source, schema, spreadsheet, binding, TEST data or production data was modified.

## Exact next actions

1. Continue actor/audit field semantics across Created_By, Updated_By, Submitted_By, Approved_By, Verified_By, Decision_By, Delegated_From, Assigned_By, User_Email and similar fields. Classify stable User_ID references, normalized email snapshots, external person names and free-text historical labels separately.
2. Complete EVM period-snapshot provenance for Earned_Value_Evidence_IDs_JSON and Actual_Cost_Record_IDs_JSON, including duplicates, same-Project ownership, baseline revision and period membership.
3. Complete the unified Schedule_Dependencies graph contract: typed endpoints, allowed edge matrix, table-local uniqueness, typed duplicate identity, cycle scope, archive/delete behavior and migration classification.
4. Specify the full database-import integrity preflight in pre-write order, including primary keys, active typed FKs, Project ownership, hierarchy, optional Module consistency, schedule edges, JSON references, immutable snapshots, and journal/ledger preservation.
5. Reconcile PMS-SCH-026, PMS-SCH-027 and PMS-SCH-028 with WP-01/WP-02/WP-04/WP-05/WP-07/WP-08 before canonical schema approval.
6. After the complete field/FK census and contract closure, produce the canonical JSON schema and final data dictionary. Keep the runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## Progress Log ownership and actor-field checkpoint — 2026-12-12

- Added **PMS-SEC-007** to the audit register: Progress Log Team Member edit authorization uses Submitted_By_Email or an email parsed from Submitted_By. Team Member writes stamp the authenticated identity; non-Team-Member writes may supply a submitter value without validating an active same-Project User or explicit delegation.
- Added **DEP-061** and **TST-REF-011** for submitter ownership and delegated authoring. Extended XWP-012 to include this authorization dependency. Historical Full_Name/email display strings remain unchanged.
- Added Progress_Updates Submitted_By, Submitted_By_Email and Approved_By semantics to the relationship register. Also classified Weekly_Reports.Submitted_By, Project_Baselines.Approved_By, Audit_Logs.User_Email and Escalations.Owner_Email. Updated the field dictionary for traced actor email snapshots, display actor values, free-text person labels and Team_Workload.Employee_ID.
- Corrected the calendar finding cross-reference to **PMS-SCH-026**; Sub-Task assignee representation remains **PMS-SCH-027** and its write-time validation remains **PMS-GOV-004**.
- Current verified counts: **50 audit findings**, **57 component dependencies**, **108 relationship entries**, **13 cross-work-package groups**, **771 field rows** and **22 acceptance scenarios**.
- No runtime source, database, spreadsheet, binding, TEST data or production data was changed.

## Exact next actions

1. Complete remaining actor/audit semantics for PMO snapshots, Change Requests, Quality Acceptance and legacy Created_By_Email/Updated_By_Email fields; verify each against the exact writer before classifying.
2. Complete EVM period-snapshot provenance for both source ID arrays, including duplicate IDs, Project ownership, baseline revision and period membership.
3. Complete the unified Schedule_Dependencies graph contract: relationship class, typed endpoints, allowed edge matrix, table-local uniqueness, cycle scope, archive/delete behavior and historical classification.
4. Specify full import preflight in pre-write order: primary keys, active typed FKs, Project ownership, hierarchy, user identity pairs, calendar composite history, schedule edges, JSON references and immutable snapshot/journal preservation.
5. Reconcile WP-01/WP-02 impacts and cross-work-package closure conditions before canonical schema approval.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## PMO, Change Request, Quality Acceptance and Activity actor-field checkpoint — 2026-12-12

- Completed the next actor-field tranche. `PMO_Snapshots.Captured_By` is an event actor identity that may be an authenticated email, safe active-user email or literal `system`; `Change_Requests.Requested_By/Decision_By` and `Quality_Acceptance.Accepted_By` are authenticated email snapshots.
- Confirmed `Activities.Created_By_Email` is stamped from the authenticated actor and preserved on update; the Team Member schedule edit guard checks it first. `Updated_By_Email` is the last-editor email snapshot. Legacy fallback fields `Owner_Email`, `Assigned_To_Email` and `Created_By` are referenced by the guard but are not in the current canonical Activity header inventory; they must not be silently reintroduced into the canonical schema.
- Added these fields to the relationship register and field dictionary with table-specific event/ownership semantics. Relationship register now contains **113 unique source-field entries**; field dictionary remains **771 rows**.
- No new finding was required; these semantics extend the existing actor-provenance and activity ownership contracts. Current counts remain **50 audit findings**, **57 component dependencies**, **13 cross-work-package groups** and **22 acceptance scenarios**.
- No runtime source, database, spreadsheet, binding, TEST data or production data was changed.

## Exact next actions

1. Complete EVM period-snapshot provenance for both source ID arrays, including duplicate IDs, Project ownership, baseline revision and period membership.
2. Complete the unified Schedule_Dependencies graph contract: relationship class, typed endpoints, allowed edge matrix, table-local uniqueness, cycle scope, archive/delete behavior and historical classification.
3. Specify full import preflight in pre-write order: primary keys, active typed FKs, Project ownership, hierarchy, user identity pairs, calendar composite history, schedule edges, JSON references and immutable snapshot/journal preservation.
4. Reconcile WP-01/WP-02 impacts and cross-work-package closure conditions before canonical schema approval.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## Actor and audit-field semantics tranche — 2026-12-12

- Completed source checks for the remaining actor fields called out in the prior handoff: PMO snapshot capture, Change Request requester/decision, Quality Acceptance acceptance, Activity legacy email audit columns and adjacent user/delegation identity fields.
- PMO_Snapshots.Captured_By is written from authenticated context email, active-user email fallback or literal system; it is event attribution, not a Users FK.
- Change_Requests.Requested_By and Decision_By are written from authenticated ctx.email/transition.actor; Quality_Acceptance.Accepted_By is written from authenticated ctx.email. All are historical actor email snapshots, not active User foreign keys.
- Activities_Schedule.Created_By_Email is set from lowercased authenticated email on creation and preserved on update; Updated_By_Email is set on every ordinary Activity save. Team Member edit checks compare Created_By_Email but do not turn it into a stable User_ID FK. Change Set updates separately stamp Updated_By with the transaction actor email. The three fields are distinct writer-specific audit semantics.
- Change_Approvals.Delegated_From stores the previous assignee email on reassignment; on initial delegation, non-Administrator must identify self, while Administrator may provide the value. It is a delegation-history email snapshot, not the current Assigned_To FK.
- Auth_Sessions.User_ID remains the stable account reference. Username is populated for PASSWORD sessions, Identity_Email is populated for GOOGLE_OAUTH sessions, and Auth_Method identifies PASSWORD or GOOGLE_OAUTH. Audit_Logs.User_Email may contain username:<name> for password authentication or an email for Google authentication; it is an actor identity label, not a guaranteed email/FK.
- Unified_Actions.Owner_Email and Quality_Actions.Owner_Email are validated email lookup values for exactly one active same-Project User and must agree with Owner_User_ID; Owner_User_ID remains the stable FK. Quality_Inspections.Inspector is free text, not a User reference.
- Updated field dictionary semantics for these fields and corrected Delegated_From; added the two validated Owner_Email relationships. Extended XWP-013. No new finding was added because the Progress Log ownership control gap is already recorded as PMS-SEC-007 / DEP-061 / TST-REF-011.
- Current reconciled counts: 50 audit findings, 57 component dependencies, 115 relationship entries, 13 cross-work-package groups, 771 field dictionary rows and 24 acceptance test scenarios. Relationship source-field keys and field-dictionary table-field keys are unique.
- No runtime source, schema, database, binding, TEST data or production data was modified.

## Exact next actions

1. Complete the unified Schedule_Dependencies graph contract: relationship class, typed endpoints, allowed edge matrix, table-local uniqueness, cycle scope, archive/delete behavior and historical classification.
4. Specify full import preflight in pre-write order: primary keys, all active typed FKs, Project ownership, hierarchy, user identity pairs, calendar composite history, schedule edges, JSON references and immutable snapshot/journal preservation.
5. Reconcile WP-01/WP-02 impacts and cross-work-package closure conditions before canonical schema approval.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## EVM Period Snapshot source-provenance checkpoint — 2026-12-12

- Completed the source lifecycle review for EVM period snapshots. `apiCalculateEvmPeriod` builds both source ID arrays from accepted earned-value evidence and actual-cost records across cumulative approved periods after checking Project, baseline revision, period controls, counts and totals.
- Confirmed approved source rows are frozen by the review/period-close guards: review endpoints accept only Submitted rows and new source records are blocked for an Approved control period. This protects ordinary workflow immutability but does not replace import/manual-data validation.
- Confirmed `buildLatestApprovedEvmPeriodForProject_` parses and returns the earned-value ID array only; it does not parse or return `Actual_Cost_Record_IDs_JSON`, nor reconcile every ID against source records, global table uniqueness, Project, baseline revision and period membership.
- Refined **PMS-SCH-022 / DEP-052 / XWP-010**: both arrays should remain immutable provenance manifests, not live recalculation inputs. Added field dictionary and relationship mappings for both arrays and **TST-REF-012** for valid, malformed, duplicate, missing, cross-Project, wrong-baseline and wrong-period cases.
- Current counts: **50 audit findings**, **57 component dependencies**, **115 relationship entries**, **13 cross-work-package groups**, **771 field rows** and **24 acceptance scenarios**.
- No runtime source, database, spreadsheet, binding, TEST data or production data was changed.

## Exact next actions

1. Complete the unified Schedule_Dependencies graph contract: relationship class, typed endpoints, allowed edge matrix, table-local uniqueness, cycle scope, archive/delete behavior and historical classification.
2. Specify full import preflight in pre-write order: primary keys, active typed FKs, Project ownership, hierarchy, user identity pairs, calendar composite history, schedule edges, JSON references and immutable snapshot/journal preservation.
3. Reconcile WP-01/WP-02 impacts and cross-work-package closure conditions before canonical schema approval.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## Remaining actor-field classification closure — 2026-12-12

- Completed the remaining actor-like fields still marked UNCLASSIFIED in the 771-field baseline: Auth_Credentials.Username is a normalized lowercase unique password-login identifier linked through User_ID, while Audit_Logs.User_Name is a historical display actor snapshot from Full_Name (or identity-label fallback). Neither is a Users foreign key.
- Confirmed all actor-like fields selected for this source pass now have a source-backed classification; fields still marked PARTIAL_EVIDENCE are not automatically promoted and remain subject to table-specific writer/reader review.
- Updated ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md and FIELD_DICTIONARY_BASELINE.csv. The relationship register currently contains 115 unique source-field entries after the previously added validated Owner_Email mappings and concurrent progress/identity mappings.
- Current verified counts: 50 audit findings, 57 component dependencies, 115 relationship entries, 13 cross-work-package groups, 771 field dictionary rows and 22 acceptance test scenarios.
- No runtime source, database, schema, binding, TEST data or production data was modified.

## Exact next actions

1. Complete the unified Schedule_Dependencies graph contract: relationship class, typed endpoints, allowed edge matrix, table-local uniqueness, cycle scope, archive/delete behavior and historical classification.
3. Specify full import preflight in pre-write order: primary keys, all active typed FKs, Project ownership, hierarchy, user identity pairs, calendar composite history, schedule edges, JSON references and immutable snapshot/journal preservation.
4. Reconcile WP-01/WP-02 impacts and cross-work-package closure conditions before canonical schema approval.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## Unified schedule dependency graph contract audit — 2026-12-12

- Completed source trace across apiSaveActivity, apiSaveExecutionDependency, findExecutionScheduleNode_, wouldCreateDependencyCycle_, buildAppsScriptExecutionCpmSummary_, buildAppsScriptCpmSummary_, legacy predecessor backfill, archive/delete guards, Change Set deletion, both UI dependency projections and Project_Baselines snapshots.
- Confirmed the current physical tab is Schedule_Dependencies with 12 manifest headers. It stores raw Predecessor_ID and Successor_ID but no Relationship_Class or endpoint node types. Current Remarks markers are Linked via WBS & Schedule, Linked via Execution Hierarchy and Migrated from legacy Schedule Activity predecessor field.
- Confirmed the CPM engine deliberately uses one unified Project graph containing Activity, Task and Sub-Task nodes. The Activity editor writes Activity→Activity edges only. The execution editor accepts Activity/Task/Sub-Task predecessors and Task/Sub-Task successors; Activity successors are rejected by that endpoint. The UI labels predecessor types but submits only the raw ID.
- Confirmed both writers use a shared raw-ID cycle checker across all active Project edges. The unified graph behavior should be preserved, but node identity and traversal must become typed (node type + ID). The execution resolver rejects cross-table ID collisions but uses Array.find within each table, so same-table duplicate IDs can still resolve to the first row (PMS-SCH-023).
- Confirmed Activity form owns one legacy single-predecessor CPM link and preserves separately managed CPM edges; execution form owns one primary predecessor link per Task/Sub-Task and preserves other managed relationships. Schedule_Dependencies becomes authoritative for a successor once any normalized row exists, even if inactive; the legacy Activity predecessor must not be resurrected.
- Confirmed CPM/Gantt readers consume all active dependency rows regardless of Remarks; dependency tables in index.html and Presentation.html display raw endpoint IDs without node type or relationship class. Activity archive, execution archive and Change Set Activity deletion compare raw IDs; Change Set deletion also treats inactive rows as historical references. Project_Baselines schemaVersion 3 stores untyped active dependency rows.
- Confirmed legacy backfill deduplicates on Project_ID + raw endpoint pair without relationship class or typed identity; activityById object construction can overwrite duplicate Activity_ID rows. These are migration risks, not proof of existing live-data corruption.
- Recorded the current source-accepted edge matrix as a compatibility baseline: ACTIVITY_CPM = Activity→Activity; EXECUTION_SCHEDULE = Activity/Task/Sub-Task→Task/Sub-Task. No Module endpoints and no Task/Sub-Task→Activity successor edges. This is a design proposal to formalize, not a runtime implementation.
- Canonical recommendation: keep one unified graph; add Relationship_Class, Predecessor_Node_Type, Predecessor_Node_ID, Successor_Node_Type and Successor_Node_ID; enforce table-local unique IDs and unique active typed endpoint pairs; use typed cycle traversal; treat Remarks as descriptive only. Keep inactive history; classify legacy rows from corroborating writer/Activity evidence, with blank/conflicting rows flagged for review. Introduce typed dependency representation in the next approved baseline snapshot version while preserving schemaVersion 3 snapshots unchanged.
- Updated PMS-SCH-018/019/020/021/023, DEP-046/047/048/049/053, the field dictionary and relationship semantics; added XWP-014 and TST-SCH-003. No new audit finding was required because the existing findings cover the confirmed issues.
- Current counts: 50 audit findings, 57 component dependencies, 115 relationship entries, 14 cross-work-package groups, 771 field dictionary rows and 24 acceptance scenarios. No register IDs are reused.
- No runtime source, database, schema manifest, spreadsheet, binding, TEST data or production data was modified.

## Exact next actions

1. Complete the read-only import integrity preflight specification in deterministic pre-write order, including all primary keys, typed FKs, hierarchy, same-Project ownership, user identity pairs, calendar history, typed schedule edges, JSON source references and immutable journal/snapshot preservation.
2. Reconcile the typed schedule graph recommendation with WP-01/WP-02/WP-04/WP-05/WP-06/WP-08 before canonical schema approval.
3. Complete the remaining table/field semantics and cross-work-package impact reviews; then prepare the canonical JSON schema and final data dictionary.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## Database import target and preflight audit — 2026-12-12

- Verified apiImportDatabaseFromGoogleSheet is Administrator-only and reauthorizes under ScriptLock, but always targets getMasterSpreadsheet_ (PM_DATABASE_SPREADSHEET_ID or editor active spreadsheet). It does not read PM_TEST_DATABASE_SPREADSHEET_ID, accept a separate TEST target, check that target differs from the bound WebApp database or require an explicit per-operation confirmation.
- Therefore, if PM_DATABASE_SPREADSHEET_ID currently points to production, the endpoint can replace production tabs after Administrator authorization alone. The current binding value was not inspected; no import was run and no database was changed. Recorded PMS-MIG-003 / DEP-062.
- Existing safeguards verified: source must differ from target; populated-tab coverage and matching-tab header equality are checked; source Drive last-updated timestamp is compared before/after plan capture; formula-like imported strings are sanitized; full target spreadsheet copy is made before writes; target sheet values/formulas and API_Request_Ledger are snapshotted for rollback; completed idempotency responses are invalidated after import; failures attempt restoration and retain the backup.
- Gaps verified: missing empty tabs may be skipped; headers are compared only for tabs present in both workbooks, not against an approved manifest version; no row-level PK/FK/Project ownership/hierarchy/calendar/typed dependency/JSON/Change Set Journal preflight; no post-write read-back or full referential-integrity reconciliation; the endpoint imports Change_Set_Journal from source without validating journal/request provenance. API_Request_Ledger is excluded from source import and target completed replays are invalidated.
- The owner-only initializeConfiguredBlankTestDatabase path is explicitly TEST-targeted and refuses the currently bound WebApp database, but it initializes a blank database and does not protect apiImportDatabaseFromGoogleSheet. Do not treat the blank initializer guard as an import safety control.
- Updated PMS-MIG-002 and added PMS-MIG-003 / DEP-062; expanded XWP-008; added TST-MIG-004 (target isolation); existing TST-MIG-003 continues to cover import preflight, post-write verification and rollback. No code or runtime change was made.
- Current counts: 53 audit findings, 60 component dependencies, 115 relationship entries, 14 cross-work-package groups, 771 field dictionary rows and 28 acceptance scenarios.

## Deterministic import preflight specification

1. **Authorization and target isolation:** require trusted Administrator plus owner-controlled TEST configuration; require PM_TEST_DATABASE_SPREADSHEET_ID; verify target ID, owner and TEST marker; reject equality with PM_DATABASE_SPREADSHEET_ID; require explicit source/target/row-count confirmation. No production destination is accepted in the rehearsal path.
2. **Source identity and stability:** verify source spreadsheet identity, access and intended TEST provenance; reject source=target; compute a deterministic content fingerprint across all included tabs before validation and recheck source stability before writes.
3. **Manifest and table coverage:** require the exact approved manifest version and complete required tab set; compare every source header, order and column count to the approved canonical schema, not merely the target's current headers. Require the target API_Request_Ledger schema even though source ledger rows are not imported.
4. **Structural and primary-key validation:** validate row width, type, requiredness and nonblank table-local primary keys; reject duplicate IDs and invalid composite uniqueness (including active Project/User assignments, calendar catalog versions, calendar assignment IDs, journal IDs and ledger scope keys).
5. **Core hierarchy and Project ownership:** validate Project IDs; Module.Project_ID; Activity.Module_ID; Task.Activity_ID; Sub_Task.Task_ID; denormalized Project/Module/Activity ancestry; immediate-parent rules; archive-state rules; and every optional Module reference against the same Project. Do not silently repair or normalize legacy ancestry.
6. **User and workflow references:** validate User_ID/User_Email pairs, active same-Project assignments, internal versus external assignees, approval assignees/delegations, action owners, Quality Acceptance/NCR/Action references, document revision chains, and all finance/procurement source links. Preserve email/display actor snapshots as snapshots, not FKs.
7. **Calendar and schedule graph:** validate Calendar_ID+Calendar_Version against exactly one immutable catalog definition and matching hash for every historical assignment; validate global Calendar_Assignment_ID uniqueness and supersession chains. Validate Schedule_Dependencies typed relationship class/endpoints, allowed edge matrix, same-Project membership, active pair uniqueness and unified typed cycle graph; preserve inactive history and flag unclassified legacy rows.
8. **JSON and immutable provenance:** parse every JSON field by declared role (active reference list, immutable snapshot, configuration or audit payload). Validate EVM EV/actual-cost source arrays against globally unique records, Project, cost baseline, revision and cumulative approved periods; validate document/source JSON links; preserve schemaVersion 3 snapshots; validate Change_Set_Journal Operations_JSON, fingerprints, before-image evidence, one-journal-per-request and business-row latest-provenance pointers.
9. **Semantic validation:** apply table/workflow-specific enums, dates, numeric bounds, booleans, currency and requiredness only where confirmed. Preserve workflow-specific statuses, negative schedule leads and historical values. Unconfirmed semantic fields become explicit review exceptions; no silent normalization.
10. **Preflight report and decision gate:** produce blocker/warning/review-exception counts, per-table row counts, ID/key conflicts, FK failures, JSON exceptions and source/target fingerprints. No target write is permitted while any blocker remains. Administrator confirms the exact TEST source and target after reviewing the report.
11. **Backup and staged write:** create and verify a complete target backup; preserve API_Request_Ledger and invalidate only completed replay responses under a documented rule; stage the import in an isolated TEST spreadsheet rather than writing the currently bound WebApp database; write tables in dependency order under lock.
12. **Post-write verification and rollback:** read back every table, compare row counts and deterministic hashes, rerun PK/FK/hierarchy/calendar/schedule/JSON/journal validation, verify audit entries and API ledger state; if any check fails, restore the complete backup and verify the restored hashes before reporting rollback success.

No import, migration, database binding change or production operation is authorized by this audit.
## WP-01 / WP-02 targeted impact review checkpoint — 2026-12-12

- Completed targeted impact review without restarting WP-01 or WP-02. The review maps identity, ownership, import target, project-scope and configurable-permission effects from WP-03/WP-04 findings.
- Preserved binding decisions DEC-001, DEC-008 and DEC-009: canonical Project→Module→Activity→Task→Sub-Task hierarchy; trusted Administrator retains global authority; other module/action permissions remain Administrator-configurable without immutable role ceilings; project scope and genuine system safeguards remain independent.
- WP-01 impacts: Project_Assignments User_ID/User_Email pair consistency; Sub-Task internal/external assignee model and same-Project active-user validation; Progress Log actual recorder versus reported submitter/delegation; typed schedule endpoints; calendar version history; and import ancestry/relationship preflight.
- WP-02 impacts: configurable module permissions must not replace record-level ownership checks, Project membership, approval-stage assignment/segregation, trusted Administrator authority or TEST-target isolation. Database import remains Administrator-only and must additionally require explicit isolated TEST target; an ordinary Import permission cannot bypass the environment guard.
- Removed stale cross-references to PMS-SEC-006, which is not present in the authoritative Master Audit Register. The write-time Sub-Task assignee validation issue remains PMS-GOV-004; the separate internal/external representation issue remains PMS-SCH-027. No finding was invented to fill the missing ID.
- Updated XWP-008 to include WP-01/WP-02 impact, refreshed WP-01/WP-02 status notes and created WP01_WP02_TARGETED_IMPACT_REVIEW.md. Both work packages remain AUDITING pending final permission matrix/backend acceptance and canonical hierarchy/data-integrity closure.
- Current verified counts: 51 audit findings, 58 component dependencies, 115 relationship entries, 14 cross-work-package groups, 771 field dictionary rows and 26 acceptance scenarios. No register IDs are duplicated.
- No application source, database schema, spreadsheet, binding, TEST data or production data was modified.

## Exact next actions

1. Complete remaining table/field/FK semantics for document, reporting, financial and procurement ledgers, including optional Module scope and JSON-embedded references; do not infer requiredness from field names.
2. Reconcile all 47 manifest tables against the relationship and field dictionaries, identify any remaining unmapped primary/foreign keys and close unresolved legacy value classifications.
3. After the full census and design contracts are closed, prepare the canonical JSON schema and final data dictionary. Keep DatabaseSchemaManifest.gs non-authoritative until explicit parity approval.
4. Keep WP-04 implementation NOT_STARTED until WP-03 design closure and TEST-only import/migration controls are approved. No import, migration, database binding change or production operation is authorized.

## Document, reporting, finance, procurement and workload ledger audit — 2026-12-12

- Verified Document_Register is Project-scoped (no Module_ID field). Document_Number groups revisions within Project; Revision is generated sequentially; next revision is blocked until the previous revision is Approved; Supersedes_Document_Record_ID points to the latest approved same-Project/same-number revision. Transmittal_Number defaults to TR-Document_Record_ID and is unique within Project. Receipt acknowledgement is authenticated to the named active same-Project recipient and immutable.
- Confirmed a document integrity gap: apiCreateDocumentRevision requires nonblank Drive_File_ID but does not verify that the Drive file exists or is accessible. assertGovernanceDocumentEvidence_ validates the document record ID, uniqueness, Project and Approved status, but not the underlying file. Added PMS-DOC-001 / DEP-063 / TST-DOC-001.
- Confirmed a governance gap: Document submission stamps Submitted_By; approve/reject endpoints require Document_Control.Approve, Project assignment and UnderReview status, but do not prevent the submitter from approving/rejecting their own revision. Added PMS-GOV-005 / DEP-064 / TST-GOV-002. This applies the programme's approval-segregation safeguard to Document Control.
- Weekly_Reports is Project-scoped with optional Module allocation (Main_WBS_ID); at least Reporting_Week or Reporting_Period is required, but each remains a trimmed string without strict week/date format validation. Overall planned/actual progress is blank or 0–100 and defaults from the Project on create. Project_Status is copied from the Project; Submitted_By is a Full_Name+email display snapshot.
- Financial_Monitoring and Procurement_Logistics require Project_ID and permit optional same-Project active Module allocation (Main_WBS_ID). Financial Cost_Category is free text but must match linked EVM Actual Cost records; amounts are optional nonnegative numbers; Financial_Status defaults On Track but is not an enum. Procurement Total_Cost is derived from Quantity×Unit_Cost only when omitted; a supplied Total_Cost is accepted without arithmetic reconciliation. Expected_Delivery_Date and Delivery_Status remain unvalidated text/free-text status.
- Team_Workload requires Assigned_Project_ID and permits optional same-Project Module allocation. Employee_ID is a workload identifier, not Users.User_ID. Workload_Allocation_Pct is nonnegative but has no 100% cap; no cap is proposed without an approved business rule. Date fields are trimmed strings; Assignment_Status defaults Active but is not an enum.
- Project_Baselines are Project-scoped immutable snapshots; no Module_ID field exists. apiGetProjectModuleReportData and apiExportScopedDatasetCsv filter by Project_ID (or Assigned_Project_ID for workload), not WBS Module_ID. In apiGetProjectModuleReportData, moduleKey selects the application report dataset, not a WBS Module. Module allocations are therefore metadata for current reports, not a Module-level export filter.
- Updated field dictionary semantics for Document_Register, Weekly_Reports, Financial, Procurement and Team_Workload. Corrected optional Module targets to canonical Modules.Module_ID. Updated actor field semantics: ChangeSet clean-payload writer stamps Record_Revision/Change_Set_ID/Change_Request_ID/Updated_By/Updated_At; generic Financial and Team Workload save endpoints do not stamp row-level Updated_By/Updated_At, although audit logs are written.
- Added XWP-015 and the two acceptance scenarios. WP-01/WP-02 targeted review now includes Document Control approval independence. Current counts: 53 audit findings, 60 component dependencies, 115 relationship entries, 15 cross-work-package groups, 771 field dictionary rows and 28 acceptance scenarios.
- No source code, schema manifest, spreadsheet, binding, TEST data or production data was modified.

## Exact next actions

1. Complete the remaining table/field/FK census across project baselines, milestones, deliverables, risks/issues, meetings, notifications and other not-yet-closed manifest ledgers; distinguish database FKs from external resources, actor snapshots and free-text labels.
2. Reconcile every remaining delete/archive guard with the relationship register and import preflight, preserving inactive/history references.
3. Reconcile Document Control file validation and submitter/reviewer segregation into the canonical governance contract and acceptance matrix before implementation.
4. After the full census and design closure, prepare the canonical JSON schema and final data dictionary. Keep runtime manifest non-authoritative until explicit parity approval.
5. WP-04 remains NOT_STARTED; import rehearsal remains TEST-only and unimplemented. No import, migration, database binding change or production operation is authorized.

## Project Controls and baseline source audit checkpoint — 2026-12-13

- Continued from the Document/report/finance/procurement/workload ledger checkpoint. Reconciled current source for Milestones, Deliverables, Risks, Issues, Meetings and Project_Baselines.
- Confirmed Project Controls registry IDs use generated MIL/DEL/RSK/ISS sequences under ScriptLock; Project_ID is required record ownership; Main_WBS_ID / Related_Main_WBS_ID are optional Module associations validated against an active same-Project Module when supplied. Updated the field dictionary accordingly.
- Confirmed Project_Baselines uses generated Baseline_ID, Project-local sequential Revision_Number, authenticated Approved_By display snapshot, generated Approved_Date and immutable schemaVersion 3 Snapshot_JSON. No normal baseline deletion path was identified in the inspected Code.gs functions; failed-create compensation is not a normal delete workflow.
- Confirmed Meeting writer requires an existing active Project and same-Project active User for Chair_Email; Attendees_JSON contains up to 100 free-text attendee labels and is not a User FK. Meeting transitions are Scheduled→Held/Cancelled and Held→Closed; minutes are required before Held/Closed.
- No active Notifications writer/reader was found in the six inspected source files (Code.gs, Governance.gs, ChangeSet.gs, EVM.gs, index.html, Presentation.html). This remains unclassified pending complete root-source scan.
- Added PMS-GOV-006 / DEP-065 / XWP-016 / TST-GOV-003. Risk Probability and Impact are visually marked required but neither select has required:true; the backend does not enforce the five-value domain and computeRiskRatingLabel_ maps blank/unrecognized inputs to 3. This is an audit finding only; no runtime fix was made.
- Created PROJECT_CONTROLS_AND_BASELINE_AUDIT.md and updated the field dictionary and control registers. Counts now: 54 audit findings, 61 component dependencies, 115 relationship entries, 16 cross-work-package groups, 771 field dictionary rows and 29 acceptance scenarios. Existing IDs were preserved; new IDs are unique.
- No application source, schema manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.

## Exact next actions

1. Complete remaining field semantics and FK/consumer census for Milestones, Deliverables, Risks and Issues, including status domains, date semantics, references, report/export projections and all delete/archive paths.
2. Complete the Project_Baselines field and lifecycle review, including revision uniqueness, snapshot integrity, Change Request source/target baseline references, restore and any maintenance/delete paths.
3. Complete Meetings field semantics and full source-level lifecycle/consumer review; scan the remaining root source files to determine whether Notifications has any active writer, reader or UI consumer.
4. Reconcile all 47 manifest tables against the relationship and field dictionaries, especially remaining unclassified primary keys, actor snapshots, JSON references and delete/archive protections.
5. Reconcile PMS-GOV-006 with WP-03/WP-05/WP-07/WP-08 acceptance design. Do not implement until the audit/design gate; preserve historical invalid values without silent correction.
6. Only after full census and design closure, prepare the canonical JSON schema and final data dictionary. Keep runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## Project Controls, baseline and reporting reconciliation checkpoint — 2026-12-13

- Re-read the governing control documents and current registers on `modernization/control-baseline` before continuing.
- Completed the full 16-file root-source census for Project Controls, Project_Baselines, Change Requests, Meetings and Notifications. Notifications is absent from `DB_CONFIG.TABS` and the 47-table manifest; no active Notifications writer, reader, API or UI consumer was found. Remaining text matches are comments/prose only.
- Completed current source field/lifecycle review for Milestones, Deliverables, Risks, Issues, Meetings, Project_Baselines and Change Request baseline references. The field dictionary now records the current UI options, conditional fields, generated timestamps/actors, free-text labels and UI-only versus backend-enforced validation.
- Identified **PMS-GOV-007**: Project Controls required labels, status/priority values and date formats are presented in UI metadata but are not enforced by `apiSaveProjectControlRecord`; added DEP-068 / XWP-019 / TST-GOV-004.
- Identified **PMS-SCH-029**: schemaVersion 3 baseline snapshots contain five schedule arrays, but approval/history validation requires only three and does not validate embedded row Project_ID ownership; added DEP-066 / XWP-017 / TST-SCH-004.
- Reconciled source/target baseline references: Change Requests capture source ID/revision; submission validates the latest approved source; approval validates the next consecutive target; Change Set journal reconciliation revalidates both pairs and snapshot validity.
- Identified **PMS-REP-003**: active schedule-risk and cross-work reporting APIs use stale Milestone/Deliverable field names despite being called by both `index.html` and `Presentation.html`; added DEP-067 / XWP-018 / TST-REP-001 and created `PROJECT_CONTROLS_REPORTING_AND_VALIDATION_AUDIT.md`.
- Delete/archive census: Project Controls tables have no `Is_Archived` columns or archive endpoint; their normal removal path is hard delete, with Risk/Issue Unified Action guards. Meetings have no delete/archive path and use controlled status transitions. Project_Baselines has no normal delete/archive path; only guarded failed-create compensation deletes a just-created row. No baseline restore endpoint was found.
- Updated `PROJECT_CONTROLS_AND_BASELINE_AUDIT.md`, field/relationship dictionaries, master audit/dependency/cross-WP/test registers, Master Control and Work Package Status. Counts now: **61 audit findings, 68 component dependencies, 118 relationship entries, 23 cross-work-package groups, 771 field dictionary rows and 36 acceptance scenarios**. Register IDs were rechecked after this tranche; no duplicate IDs were found in the audit, dependency, cross-work-package or test registers, and table/field composite keys are unique in the relationship and field dictionaries.
- No application source, runtime manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.

## Exact next actions

1. Continue from the verified totals: 57 findings, 64 component dependencies, 115 relationship entries, 19 cross-work-package groups, 771 field dictionary rows and 32 acceptance scenarios; preserve the now-verified unique register keys.
2. Continue field semantics and FK/consumer/delete/archive reconciliation across all 47 manifest tables. The next high-impact unclassified areas are Users/identity tables, Quality/Execution tables, remaining EVM ledgers and PMO/portfolio reporting structures; classify only where source evidence supports it and do not infer undocumented semantics.
3. Reconcile PMS-SCH-029, PMS-REP-003, PMS-GOV-007, PMS-GOV-008, PMS-SCH-030, PMS-SCH-031 and PMS-SEC-008 with the canonical schema, reporting projections, append-only transaction history, configured database binding, bearer-token lifecycle and acceptance design across WP-02/WP-03/WP-05/WP-06/WP-07/WP-08. Keep all fixes unimplemented until the audit/design gate.
4. Finish the complete source-to-consumer map for the Milestone/Deliverable report surfaces and define date precedence and workflow-specific completion semantics before proposing implementation.
5. Only after the full census and design closure, prepare the canonical JSON schema and final data dictionary. Keep the runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## User identity and permission matrix audit checkpoint — 2026-12-13

- Re-read the governing control documents and current registers on `modernization/control-baseline` before this tranche. Revalidated source for Users, Auth_Credentials, Auth_Sessions, Role_Permissions and Project_Assignments across `Code.gs`, `Security.gs`, `Database.gs` and `DatabaseSchemaManifest.gs`.
- Classified all 52 fields in those five identity/access tables in `FIELD_DICTIONARY_BASELINE.csv`. The dictionary remains 771 rows; unclassified fields are now **118**. Added Project_Assignments/Users/Auth relationships and the composite Role_Permissions identity to `RELATIONSHIP_REGISTER.csv`.
- Created `USER_IDENTITY_AND_PERMISSION_AUDIT.md`. Confirmed User_ID is the stable identity; email may be a Google login identity, compatibility snapshot or legacy fallback; password-only non-Administrator accounts may have blank email; Auth_Credentials is optional and at most one per user; sessions are eight-hour bearer sessions with only token digests stored; deactivation revokes active assignments and sessions; reactivation requires explicit reassignment.
- Reconfirmed **PMS-SEC-005** (Project_Assignments User_ID/User_Email OR-match can misattribute access) and **PMS-GOV-004/PMS-SCH-027** (Sub-Task internal/external assignee representation and validation). These were not duplicated or reopened.
- Added **PMS-SEC-009**: duplicate normalized Role_Name + Module_Name rows in Role_Permissions are not rejected by the general effective-permission resolver or additive seed; later rows overwrite earlier ones by iteration order. Added DEP-073 / XWP-024 / TST-SEC-004. Required design is one composite role/resource identity, fail-closed duplicate/unknown-key preflight and preservation of conflicting legacy rows for review.
- Latest verified register totals: **62 audit findings, 69 component dependencies, 119 relationship entries, 24 cross-work-package groups, 771 field dictionary rows and 37 acceptance scenarios**. Unclassified field count: **118**. Audit/dependency/cross-WP/test IDs and relationship/field composite keys were checked; no duplicates.
- No application source, runtime manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.

## Exact next actions

1. Continue the source-backed field/FK census across Quality and Execution tables, especially Quality_Inspections, Quality_NCR, Quality_Actions, Quality_Acceptance, Progress_Updates, Tasks/Sub_Tasks and related ownership/approval references. Reconcile all writers, readers, UI consumers, archive/delete guards and import paths.
2. Continue remaining EVM ledgers and PMO/portfolio reporting structures; classify JSON payload roles and source provenance without inferring missing semantics.
3. Reconcile PMS-SEC-009 with the configurable permission design and acceptance model, preserving binding DEC-008/009 and the independent trusted Administrator/project-scope safeguards. Do not implement before audit/design closure.
4. Reconcile all 47 manifest tables against the 771-row field dictionary and 119-entry relationship register; preserve the 118 explicitly unclassified fields until source evidence is sufficient.
5. Only after full census and design closure, prepare the canonical JSON schema and final data dictionary. Keep runtime manifest non-authoritative until approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## Quality and Execution relationship audit checkpoint — 2026-12-13

- Re-read the governing controls, binding decision log, work package status, handoff and current registers before continuing from the User Identity and Permission checkpoint.
- Created `QUALITY_AND_EXECUTION_RELATIONSHIP_AUDIT.md` after tracing current source in `Governance.gs`, `Code.gs`, `EVM.gs`, `DatabaseSchemaManifest.gs` and `index.html`.
- Reconciled the source contracts for Quality_Inspections, Quality_NCR, Quality_Actions, Quality_Acceptance, Progress_Updates, logical Task/Sub-Task writers, archive/restore guards, delete guards and EVM period snapshot provenance.
- Confirmed that existing findings PMS-GOV-001/002/003, PMS-GOV-004, PMS-SEC-007, PMS-HIE-003/005/007, PMS-SCH-011/022/027 and PMS-MIG-002 already cover the observed integrity gaps. No duplicate finding was added and no finding was closed.
- Confirmed important distinctions for canonical design: legacy `Sub_Activity_ID` is logical Task; legacy `Task_ID` is logical Sub-Task; Quality Acceptance uses exactly one execution target; Progress Log Module/Activity scope is immutable after creation; Quality Action owner is a validated same-Project User; actor email/display values remain historical snapshots; workflow status domains remain separate.
- Confirmed archive guards preserve historical progress/quality references, block active/accepted Quality Acceptance, and block remaining EVM or active dependency references. Generic import still lacks row-level relationship preflight and remains covered by PMS-MIG-002.
- EVM snapshot writer records both EV and Actual Cost source ID arrays; latest reader parses only the EV array and does not reconcile the stored arrays against source ledgers. This remains PMS-SCH-022.
- Register totals remain unchanged: **62 audit findings, 69 component dependencies, 119 relationship entries, 24 cross-work-package groups, 771 field dictionary rows and 37 acceptance scenarios**; 118 fields remain explicitly unclassified. No register IDs or relationship keys were added in this tranche.
- No application source, runtime manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.

## Exact next actions

1. Continue the remaining EVM ledger audit: inspect every EVM writer, approval/rejection transition, source link, baseline revision, period control, snapshot reader, reporting consumer, export and archive/delete/import path. Reconcile existing PMS-SCH-022/PMS-REP-002/PMS-REP-003 and add findings only for independently evidenced gaps.
2. Complete PMO/portfolio reporting structures and JSON payload provenance, including snapshot generation, presentation generation, read permissions, project-versus-portfolio scope and configured database binding.
3. Reconcile all 47 manifest tables against the field dictionary and relationship register; continue classifying the 118 unclassified fields only when source evidence supports it.
4. Reconcile PMS-SEC-009 with configurable permission design and acceptance tests, preserving DEC-008/009 and independent trusted Administrator, project-scope and record-ownership safeguards.
5. After full census and design closure, prepare the canonical JSON schema and final data dictionary. Keep the runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## EVM and PMO reporting audit checkpoint — 2026-12-13

- Re-read MASTER_CONTROL, DECISION_LOG, WORK_PACKAGE_STATUS, SESSION_HANDOFF, the current audit/dependency/cross-WP/test registers and the prior Quality/Execution audit before continuing from the prior checkpoint.
- Created `EVM_AND_PMO_REPORTING_AUDIT.md` after tracing `EVM.gs`, `Code.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`, `index.html`, `PHASE19_HEADERS_` and current control registers.
- Verified EVM cost baseline period/BAC validation, SHA-256 immutable definition fingerprint, sequential approved baseline revisions, Change Request revision authorization, EV evidence submission/review and self-approval rejection, Actual Cost submission/review and Financial source link protection, independent EV/AC period controls, cumulative EVM calculation and immutable snapshot writer.
- Confirmed EVM snapshot arrays remain governed by existing PMS-SCH-022/DEP-052/XWP-011; reader still parses only EV array shape, does not parse Actual Cost array and does not reconcile either array member-by-member to globally unique source records and Project/baseline/revision/period scope.
- Added **PMS-REP-004**: Project Controls catches EVM snapshot validation errors and returns null, while UI reports the same message as a missing snapshot.
- Added **PMS-SEC-010**: PMO PORTFOLIO snapshot is calculated from the creator's visible Project set but stored without contributor IDs; snapshot reader unconditionally exposes PORTFOLIO/blank-scope rows to all privileged management readers, allowing a manager to view aggregates outside their own Project assignment.
- Added **PMS-REP-005**: PMO snapshot archive read helper suppresses missing/inaccessible/read errors into an empty array and endpoint returns success=true.
- Confirmed PMO_Snapshots uses PHASE19_HEADERS_ and separate auxiliary-tab import/template/reset lists; it is not in the current 47-table DatabaseSchemaManifest inventory. Registered schema-authority reconciliation; did not silently add it to manifest.
- Added DEP-074 through DEP-076, XWP-025 through XWP-027 and TST-SEC-005/TST-REP-003/TST-REP-004. Existing findings PMS-SCH-022, PMS-HIE-004/005, PMS-SCH-011, PMS-SCH-024, PMS-MIG-002 and PMS-REP-002 remain open and unchanged.
- Totals now: **65 audit findings, 72 component dependencies, 119 relationship entries, 27 cross-work-package groups, 771 field dictionary rows, 40 acceptance scenarios**; 118 fields remain explicitly unclassified.
- No application source, runtime manifest, database binding, TEST spreadsheet, production data or live EVM/PMO rows were modified or inspected. No migration, deployment or paid service was used.

## Exact next actions

1. Complete the PMO/portfolio reporting census across remaining executive dashboard, alert-threshold, schedule-risk, escalation, cross-module work, snapshot, presentation and export consumers. Reconcile every endpoint's project visibility, module permissions, missing-data semantics and configured database binding. Do not reopen already audited Client Presentation findings unless contradictory source evidence appears.
2. Reconcile PMO_Snapshots auxiliary schema with canonical manifest/inventory, fresh database initialization, TEST import coverage, templates and reset routines; preserve existing snapshot history and do not change runtime schema.
3. Complete the EVM field dictionary review for all 105 EVM ledger fields, including actor snapshots, lifecycle status, dates, numeric measures, revision values and JSON payloads; update only fields whose writer/reader evidence supports a precise classification.
4. Continue the remaining PMO/portfolio and reporting table census, then reconcile all 47 manifest tables and 771 field dictionary rows with the relationship register. Preserve 118 unclassified fields until source evidence supports classification.
5. Reconcile PMS-SEC-010 with the binding Administrator/global authority and independent Project scope model; reconcile PMS-REP-004/005 with report error-state acceptance contracts; preserve DEC-008/009 and zero-cost policy.
6. Only after complete source census and design closure, prepare canonical JSON schema and final data dictionary. Keep runtime manifest non-authoritative until approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## PMO and portfolio reporting source census checkpoint — 2026-12-13

- Re-read the governing control documents and current registers before this tranche. Completed source census for `apiGetPortfolioData`, `apiGetExecutiveDashboardData`, `apiGetAlertThresholdsData`, `apiGetScheduleRiskData`, `apiBuildUnifiedPmoDigest`, `apiGetEscalationsData`, PMO snapshot capture/read, CSV exports and `apiGetPortfolioControlsSummary`.
- Confirmed portfolio and portfolio-controls summary project sets are filtered to the authenticated user's visible Projects; module data and exports require their respective view/export permissions. PMO alert, schedule-risk and escalation endpoints also apply privileged-management and Project visibility gates.
- Added **PMS-REP-006** because the safe PMO source readers return empty arrays for both empty/missing tabs and runtime/binding read errors. This can make dashboard/alert/schedule/escalation results look empty and can contaminate PMO snapshot metrics. Added DEP-077, XWP-028 and TST-REP-005.
- Corrected the previous PMO schema statement: `PMO_SNAPSHOTS` is included in the 47-table manifest and schema inventory as `MANIFEST_AUXILIARY`; it is outside the 44 `DB_CONFIG.TABS` keys, but FreshDatabaseInitializer validates it as one of three auxiliary tabs and import/template paths include it. The remaining issue is duplicated manifest/`PHASE19_HEADERS_` authority and lack of exact header validation on existing populated sheets. XWP-027 and DEP-076 were corrected.
- Refined PMS-SEC-010: no-Project portfolio capture requires trusted Administrator authorization; the archive reader nevertheless returns global portfolio snapshots to any privileged management reader, including project-scoped managers.
- Totals after this tranche: **66 audit findings, 73 component dependencies, 119 relationship entries, 28 cross-work-package groups, 771 field dictionary rows and 41 acceptance scenarios**. 118 fields remain explicitly unclassified. No duplicate IDs were introduced.
- No application source, runtime manifest, database, spreadsheet, TEST data or production data was modified. No migration, deployment or paid service was used.

## Exact next actions

1. Define the structured read-state contract for executive, alert, schedule-risk and escalation sources under PMS-REP-006; ensure PMO snapshot capture cannot persist a complete snapshot from missing/inaccessible/erroring source ledgers.
2. Close PMO_Snapshots auxiliary schema authority: use one header source across the 47-table manifest, initializer, import and template paths; validate existing populated sheet headers without rewriting or discarding snapshot history.
3. Complete the field dictionary review for all 105 EVM fields, including actor snapshots, lifecycle status, dates, numeric measures, baseline revisions, document JSON and immutable provenance arrays. Preserve unknown semantics as unclassified.
4. Continue remaining PMO/portfolio/reporting consumer census and reconcile all 47 manifest tables, 771 field rows and 119 relationship rows; preserve 118 unclassified fields until source evidence supports classification.
5. Reconcile PMS-SEC-010, PMS-REP-004/005/006 and XWP-027 with DEC-008/009, canonical schema authority and TEST acceptance contracts. Preserve zero-cost policy and historical snapshots.
6. Only after full source census and design closure, prepare canonical JSON schema and final data dictionary. Keep runtime manifest non-authoritative until approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## EVM field dictionary review checkpoint — 2026-12-13

- Completed source-backed review of all **105 EVM fields** in `FIELD_DICTIONARY_BASELINE.csv` across baseline, earned-value evidence, actual-cost, period-control and period-snapshot ledgers. All 105 now have `VERIFIED_SOURCE_REVIEW` status.
- Classified generated IDs, Project/baseline revision references, JSON period and document payloads, date/currency/numeric constraints, lifecycle states, actor email snapshots, timestamps and record revisions. Confirmed EVM actor fields are historical email snapshots rather than User FKs. Corrected earned-value node/WBS requiredness: each is optional, while the combined target group is required.
- Total dictionary rows remain 771; explicitly unclassified fields reduced from 118 to **90**. No new audit finding, dependency, cross-WP group or relationship was added; PMS-SCH-022 remains open for full source-array member reconciliation.
- Current programme totals remain 66 findings, 73 component dependencies, 119 relationship entries, 28 cross-work-package groups and 41 acceptance scenarios. No runtime or database changes, migration, TEST mutation, production action or paid service occurred.

## Exact next actions

1. Continue the remaining PMO/portfolio reporting census and define structured empty/missing/restricted/read-error contracts under PMS-REP-004/005/006.
2. Close PMO_Snapshots auxiliary schema authority: use one header source across manifest, initializer, import and template paths; validate existing populated sheet headers without rewriting or discarding snapshot history.
3. Reconcile PMS-SEC-010 with DEC-008 and the trusted global Administrator model; restrict global PORTFOLIO/blank snapshots to global viewers unless a separate immutable scoped-snapshot design is approved.
4. Reconcile the remaining 90 unclassified fields across the other manifest tables and continue the 47-table FK/consumer census; preserve unknown semantics until evidence supports classification.
5. Continue PMS-SCH-022 strict reader/import reconciliation for both EV and AC source arrays, and reconcile EVM/PMO acceptance contracts before design closure.
6. Only after full source census and design closure, prepare the canonical JSON schema and final data dictionary. Keep runtime manifest non-authoritative until approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## PMO snapshot schema authority audit checkpoint — 2026-12-13

- Re-read the governing control documents and current audit/dependency/cross-WP/test registers before continuing from the EVM field dictionary checkpoint.
- Created `PMO_SNAPSHOT_SCHEMA_AUTHORITY_AUDIT.md` after tracing the manifest entry, fresh initializer validation, runtime snapshot writer/reader, readiness check, import coverage and template generation.
- Confirmed `PMO_SNAPSHOTS` is already a `MANIFEST_AUXILIARY` table within the 47-table manifest, outside the 44 `DB_CONFIG.TABS` keys, and is explicitly included in the initializer's three-tab auxiliary set.
- Confirmed the manifest header list and `PHASE19_HEADERS_` currently match exactly (13 ordered columns), but are duplicate sources. Existing populated sheets are not checked for exact ordered-header parity before append; readiness checks existence only; template generation uses the duplicate runtime array.
- Defined the non-destructive target contract: manifest-derived single header authority after schema approval; read-only exact-header validation; fail closed on populated-sheet mismatch; no automatic header rewrite/reorder; preserve snapshot history and IDs. Refined existing XWP-027 / DEP-076 and mapped acceptance to TST-REP-004. No new finding or relationship was added.
- Totals remain **66 findings, 73 component dependencies, 119 relationship entries, 28 cross-WP groups, 771 dictionary rows and 41 acceptance scenarios**; 90 fields remain unclassified.
- No runtime/source/database/TEST/production changes were made. No live spreadsheet or historical snapshot rows were inspected.

## Exact next actions

1. Define and document the structured source read-state contract under PMS-REP-006 for executive, alert, schedule-risk and escalation inputs: successful empty, missing tab, restricted/inaccessible, and read failure must remain distinguishable.
2. Define snapshot completeness semantics: required source failures must block capture or produce an explicitly incomplete/non-comparable snapshot; never persist clean zero/empty metrics from suppressed errors. Reconcile with PMS-REP-004/005 and existing TST-REP-003/004/005.
3. Continue the remaining 90 unclassified field reviews and 47-table FK/consumer census, adding classifications only with writer/reader/validator evidence.
4. Reconcile PMS-SEC-009 and PMS-SEC-010 with the binding configurable-permission and trusted-global-Administrator model; preserve independent Project scope.
5. Continue PMS-SCH-022 EV/AC source-array member reconciliation and import preflight design.
6. Only after complete source census and design closure, prepare the canonical JSON schema and final data dictionary. Keep runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## PMO source read-state contract audit checkpoint — 2026-12-13

- Re-read the current MASTER_CONTROL, DECISION_LOG, WORK_PACKAGE_STATUS, SESSION_HANDOFF and the master audit, dependency, cross-work-package and test registers before continuing. Re-fetched Code.gs from the control-baseline branch and inspected the safe readers and reporting/snapshot call sites.
- Revalidated safePhase11Records_ (Code.gs 6866–6878), safePhase14Rows_ (7314–7326), safePhase15Rows_ (7558–7570) and readPhase18RowsSafe_ (8176–8190): missing tabs and read/binding exceptions collapse into empty arrays; a successfully empty ledger has the same representation.
- Traced apiGetExecutiveDashboardData, apiGetAlertThresholdsData, apiGetScheduleRiskData, apiGetEscalationsData, apiBuildUnifiedPmoDigest, computePhase19CurrentMetrics_ and apiCapturePmoSnapshot. The consumers can return success/zero/no-records despite failed source reads. The snapshot composer does not validate source state/completeness before the writer appends the 13-field snapshot record.
- Added section 12 to EVM_AND_PMO_REPORTING_AUDIT.md with a typed state contract: available, empty, missing, restricted, inaccessible and read_error; safe diagnostic correlation; source coverage and snapshot completeness/comparability rules. Restricted is an authorization state, not a read failure. Missing/inaccessible/read_error must never be represented as empty.
- Strengthened TST-REP-005 with six-state, permission, endpoint-propagation and snapshot-block/incomplete-state acceptance requirements. Existing PMS-REP-006 / DEP-077 / XWP-028 are confirmed; no duplicate finding, dependency, relationship or cross-WP group was added. TST-REP-004 remains the PMO archive/schema authority anchor; TST-REP-003 remains the EVM integrity-state anchor.
- Required-versus-optional source policy per snapshot type remains open design work. The current 13-column snapshot schema cannot represent an incomplete/non-comparable state; do not overload Notes or change runtime schema during audit. Existing snapshot history and IDs must remain immutable.
- Register totals remain 66 findings, 73 component dependencies, 119 relationship entries, 28 cross-work-package groups, 771 field dictionary rows and 41 acceptance scenarios; 90 fields remain unclassified. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. Programme remains not ready for implementation/deployment.
- No application source/runtime code, schema manifest, spreadsheet, database binding, TEST or production data was changed or accessed. No migration, deployment or paid service was used.

## Exact next actions

1. Define the required-versus-optional source matrix for each PMO snapshot scope (Project and global portfolio), including Projects, Financial, Workload, Procurement, Progress, Weekly Reports, Milestones, Deliverables, Permits and Escalations. Decide which permission-restricted modules make a snapshot non-comparable versus legitimately out-of-scope, and require an immutable coverage definition.
2. Reconcile that matrix with the six-state source reader contract and the existing 13-field PMO snapshot schema. Specify the minimal versioned completeness/coverage representation, preserving historical rows and IDs; do not implement or migrate before canonical schema approval.
3. Continue remaining 90 unclassified field reviews and the 47-table FK/consumer census with writer/reader/validator evidence only.
4. Reconcile PMS-SEC-009 and PMS-SEC-010 with DEC-008/009 and the trusted global-Administrator model; preserve independent Project scope.
5. Continue PMS-SCH-022 EV/AC source-array member reconciliation and import preflight design.
6. Only after complete source census and design closure, prepare the canonical JSON schema and final data dictionary. Keep the runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## PMO snapshot metric-scope integrity checkpoint — 2026-12-13

- Continued the source audit by comparing the selected Project_ID flow from apiCapturePmoSnapshot through computePhase19CurrentMetrics_ and the executive, alert, schedule-risk and escalation endpoints.
- Verified a distinct scope mismatch: for a Project snapshot, budget/commitment/actual/variance are taken from the matching Project row in execData.projectRows, but high-alert, overdue and open-escalation counts are taken from endpoints that aggregate all Projects visible to the capturing actor. Those APIs use the selected Project only as a focus indicator; they do not scope their result counts to that Project. apiCapturePmoSnapshot stores the resulting mixed-scope values under the selected Project_ID.
- Added **PMS-REP-007**, DEP-078, XWP-029 and TST-REP-006. Required design: one immutable snapshot scope across every metric; Project snapshots are Project-only; portfolio snapshots use an explicitly defined contributor set. Historical snapshots must not be silently recalculated or relabelled. This finding is distinct from PMS-SEC-010 (global portfolio snapshot authorization) and PMS-REP-006 (read failure masking).
- Updated EVM_AND_PMO_REPORTING_AUDIT.md section 13, MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, MASTER_CONTROL.md and WORK_PACKAGE_STATUS.md.
- Latest totals: **67 findings, 74 component dependencies, 119 relationship entries, 29 cross-work-package groups, 771 field dictionary rows and 42 acceptance scenarios**; 90 fields remain unclassified. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. Programme remains not ready for implementation/deployment.
- Source-level evidence only. Actual stored PMO snapshot values, contributor scope and historical contamination were not inspected. No application source/runtime code, schema, spreadsheet, TEST or production data was modified or accessed. No migration, deployment or paid service was used.

## Exact next actions

1. Define the PMO snapshot scope matrix for Project versus portfolio snapshots, applying one exact scope to every financial and operational metric. Specify how global portfolio contributor Project IDs are captured and retained without exposing them to unauthorized users.
2. Complete the required-versus-optional source matrix for each snapshot scope, including permission-restricted modules, and reconcile it with the six-state source-read contract. Define the versioned completeness/coverage representation without changing the current runtime schema during audit.
3. Reconcile historical PMO snapshots: determine which metrics were generated from project-only versus accessible-portfolio data, identify what can be proven from retained fields, and classify unknowable legacy scope as a review exception. Do not rewrite or relabel history automatically.
4. Continue remaining 90 unclassified field reviews and the 47-table FK/consumer census with writer/reader/validator evidence only.
5. Reconcile PMS-SEC-009/PMS-SEC-010 with DEC-008/009; continue PMS-SCH-022 EV/AC source-array member reconciliation and import preflight design.
6. Only after complete source census and design closure, prepare the canonical JSON schema and final data dictionary. Keep the runtime manifest non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## PMO snapshot scope matrix and legacy classification checkpoint — 2026-12-13

- Re-read the current MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, SESSION_HANDOFF.md and master audit/dependency/cross-WP/test registers before continuing. Re-fetched current Code.gs and inspected the executive, alert, schedule-risk, escalation, snapshot-composer and snapshot-writer paths.
- Defined the source matrix for the seven current persisted snapshot metrics: Total_Budget, Total_Committed, Total_Actual and Budget_Variance require Projects + Financial_Monitoring; High_Alerts requires Projects + Team_Workload + Financial_Monitoring; Overdue_Items requires Projects + Milestones + Deliverables + Permits; Open_Escalations requires Projects + Escalations. Procurement_Logistics, Progress and Weekly_Reports do not currently contribute to those seven stored fields and are not mandatory snapshot sources unless a future version adds corresponding metrics.
- Defined Project scope as exactly one target Project_ID and portfolio scope as trusted global Administrator capture with one immutable contributor Project_ID set. Recommended (not yet binding) portfolio eligibility is a consistent non-archived Project set, with a separate versioned profile required if archived Projects are intentionally included. Mixed-currency portfolio financial totals remain unavailable; no FX API/service is permitted. Blank/unscoped source rows are review exceptions, not silently attributed to a Project.
- Confirmed a further source mismatch: apiGetExecutiveDashboardData excludes archived Projects, while apiGetAlertThresholdsData, apiGetScheduleRiskData and apiGetEscalationsData do not apply the same exclusion. A portfolio snapshot can therefore mix metrics over different Project populations even aside from PMS-REP-007. Added PMS-REP-008, DEP-079, XWP-030 and TST-REP-007.
- Documented section 14 of EVM_AND_PMO_REPORTING_AUDIT.md with the scope/source matrix, six-state permission/completeness consequences, currency and unscoped-row handling, proposed versioned scope representation, and historical classification design. Legacy classes: LEGACY_PROJECT_LABEL_SCOPE_UNVERIFIED, LEGACY_PORTFOLIO_CONTRIBUTORS_UNKNOWN and LEGACY_SCOPE_ID_MISSING. These are proposed classifications for a separate read-only reconciliation report only; no existing snapshot row may be rewritten, recalculated or relabelled by inference.
- Updated MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, MASTER_CONTROL.md and WORK_PACKAGE_STATUS.md. Existing PMS-REP-007 / DEP-078 / XWP-029 / TST-REP-006 remain distinct and unchanged.
- Latest totals: **68 findings, 75 component dependencies, 119 relationship entries, 30 cross-work-package groups, 771 field dictionary rows and 43 acceptance scenarios**; 90 fields remain unclassified. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. Programme is not implementation/deployment ready.
- Evidence is source-only. No live spreadsheet or historical snapshot row was inspected; no application source/runtime code, manifest, schema, database binding, TEST or production data was modified or accessed. No migration, deployment or paid service was used.

## Exact next actions

1. Close the snapshot scope-definition design: confirm the recommended non-archived portfolio contributor rule, specify whether archived Projects require a distinct historical portfolio profile, and define how the exact Project_ID contributor set is stored/hashed/versioned in the future canonical schema.
2. Reconcile required-source completeness semantics with the metric matrix: define how a successfully empty Financial_Monitoring ledger, missing per-Project financial rows, invalid financial amounts, restricted required modules and unscoped Escalations affect each metric and the snapshot completeness state. Do not convert unavailable values to zero.
3. Design the read-only historical snapshot reconciliation report. Identify any contemporaneous source/audit evidence that could establish legacy contributor scope; classify records as unverified when proof is absent. Do not access or modify live historical rows during this source-only phase.
4. Continue remaining 90 unclassified field reviews and the 47-table FK/consumer census, evidence-backed only.
5. Reconcile PMS-SEC-009 and PMS-SEC-010 with DEC-008/009 and trusted global-Administrator authority; continue PMS-SCH-022 EV/AC source-array member reconciliation and import preflight design.
6. Only after complete source census and design closure, prepare canonical JSON schema and final data dictionary. Runtime manifest remains non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## PMO snapshot financial completeness and legacy evidence checkpoint — 2026-12-13

- Re-read the latest control baseline, decision log, work package status, session handoff, registers and PMO reporting audit before continuing. Re-fetched Code.gs source for financial aggregation, snapshot composition/writer and escalation aggregation.
- Verified sumNullableNonNegativeField_: an empty row set returns null; any blank/null, non-numeric, negative or non-finite amount returns null; Budget_Variance requires both Budget and Actual. Successful empty Financial_Monitoring, no matching per-Project rows and invalid financial amounts are not numeric zero and require distinct unavailable/exception classifications.
- Verified apiGetEscalationsData admits blank-Project_ID rows for a trusted global viewer and includes them in counts.open. Added PMS-REP-009 / DEP-080 / XWP-031 / TST-REP-008. Scoped Open_Escalations must count only rows with a valid Project_ID in the frozen contributor set; blank/invalid rows belong in exception reporting.
- Documented future scope-manifest design: retain the full sorted unique contributor Project_ID set, scope profile/version, archived eligibility, source read-state/coverage, contributor count, and a verifiable hash over canonical serialization. Hash alone is insufficient; full contributor IDs must remain retrievable. Proposed default profile PORTFOLIO_ACTIVE_NON_ARCHIVED_V1 remains a recommendation pending design approval; archived-inclusive reporting requires a distinct versioned profile.
- Documented historical reconciliation evidence tiers. A capture audit event may corroborate actor/time/scope label but does not prove contributor membership, source read states, permission coverage or metric filtering. Current Projects/assignments cannot be used to infer historical contributors. A read-only report must preserve original snapshot rows and classify records as unverified where direct contemporaneous evidence is absent.
- No live Audit_Logs, Projects, Escalations, Financial_Monitoring or PMO_Snapshots rows were accessed. No application code, runtime schema, TEST or production data was changed.
- Updated EVM_AND_PMO_REPORTING_AUDIT.md section 15, master finding/dependency/cross-WP/test registers, MASTER_CONTROL.md and WORK_PACKAGE_STATUS.md. Latest totals: 69 findings, 76 component dependencies, 119 relationships, 31 cross-WP groups, 771 dictionary rows and 44 acceptance scenarios; 90 fields remain unclassified.

## Exact next actions

1. Complete the proposed snapshot profile definition and immutable contributor-manifest contract, then present the archived-Project eligibility recommendation for explicit confirmation only if it remains a programme-level policy choice. Do not silently make it binding.
2. Complete metric-specific completeness semantics for High_Alerts, Overdue_Items and Open_Escalations, including treatment of invalid/out-of-scope source rows, status domains and duplicate IDs. Confirm which source conditions block a comparable snapshot versus produce a metric-level unavailable result.
3. Design the read-only historical snapshot reconciliation report schema and evidence collection protocol. A later authorized read-only phase may inspect contemporaneous audit/history rows; until then, do not access live historical records or infer contributor sets.
4. Continue the remaining 90 unclassified field reviews and the 47-table FK/consumer census, evidence-backed only.
5. Reconcile PMS-SEC-009/PMS-SEC-010 with DEC-008/009 and trusted global Administrator authority; continue PMS-SCH-022 EV/AC source-array member reconciliation and import preflight design.
6. Only after complete source census and design closure, prepare the canonical JSON schema and final data dictionary. Runtime manifest remains non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.
## PMO metric-specific completeness contract checkpoint — 2026-12-13

- Traced the full High_Alerts, Overdue_Items and Open_Escalations composition paths and the escalation UI status selector.
- High_Alerts includes HIGH resource-capacity and budget-overrun alerts only; medium high-burn and low procurement do not contribute. Workload permission/row completeness and full Financial_Monitoring coverage are required. The current endpoint can return a numeric partial high count even when financial coverage is incomplete; it must not be persisted as complete.
- Overdue_Items depends on Milestones, Deliverables and Permits. Restricted modules and rows with missing/invalid target dates prevent a fully comparable count. The reader uses a generic Status/date fallback contract that differs from manifest field names; PMS-REP-003/TST-REP-002 remain the governing projection finding/test. The current completed-status helper recognizes completed, complete, done, closed, approved, issued, delivered, resolved and cancelled; unknown statuses are treated as active.
- Open_Escalations UI status values are OPEN, ACKNOWLEDGED, IN_ESCALATION and RESOLVED. The backend currently accepts arbitrary status strings and the reader treats every value other than RESOLVED as open. The reader also lacks a full-table unique Escalation_ID check. TST-REP-008 now requires recognized statuses, unique nonblank IDs, valid contributor Project_ID and exception reporting for invalid rows.
- Defined a cross-metric rule: under the existing 13-field snapshot schema, required-source restriction/read failure or row defects that affect metric completeness block a fully comparable capture. Partial/unavailable values must not be converted to zero or presented as complete. A future incomplete snapshot profile requires explicit per-metric state and source/exception coverage in a versioned schema.
- No additional finding was added because the existing PMS-REP-003, PMS-REP-005/006, PMS-REP-007/008/009 findings already anchor these source defects; the new section defines design and acceptance semantics.
- Updated EVM_AND_PMO_REPORTING_AUDIT.md section 15.5 and strengthened TST-REP-008. No runtime code or database was changed or accessed.

## Exact next actions

1. Complete the read-only historical snapshot reconciliation report schema and evidence collection protocol; distinguish capture-event corroboration from direct contributor/source proof.
2. Complete the proposed snapshot profile definition and immutable contributor-manifest contract. Keep PORTFOLIO_ACTIVE_NON_ARCHIVED_V1 as a technical recommendation pending any required programme-level confirmation; archived-inclusive reporting needs a distinct profile/version.
3. Continue the remaining 90 unclassified field reviews and 47-table FK/consumer census, evidence-backed only.
4. Reconcile PMS-SEC-009/PMS-SEC-010 with DEC-008/009 and trusted global Administrator authority; continue PMS-SCH-022 EV/AC source-array member reconciliation and import preflight design.
5. Only after complete source census and design closure, prepare the canonical JSON schema and final data dictionary. Runtime manifest remains non-authoritative until the approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.
## Historical snapshot reconciliation report design checkpoint — 2026-12-13

- Re-read MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, SESSION_HANDOFF.md, the four master registers and EVM_AND_PMO_REPORTING_AUDIT.md before proceeding.
- Inspected apiCapturePmoSnapshot in Code.gs and writeAuditLog_ in Security.gs. Capture calls writeAuditLog_ with CAPTURE_SNAPSHOT / PMO_Snapshots, Record_ID = snapshot Project_ID (or PORTFOLIO), Previous_Value = null and Updated_Value = the complete 13-field snapshot record. writeAuditLog_ JSON-serializes Previous_Value and Updated_Value. The after-image embeds Snapshot_ID, scope label, actor, capture time and metric values.
- Important evidence boundary: a unique, parseable audit after-image matched by embedded Snapshot_ID plus action/module/Record_ID can corroborate the exact snapshot payload. It does not prove contributor Project membership, metric filters, source read states, permission coverage, archived eligibility or currency basis. Audit_Logs Record_ID is Project_ID, not Snapshot_ID. Missing/malformed/multiple/mismatched audit after-images are report exceptions, not grounds to alter the original snapshot.
- Added EVM_AND_PMO_REPORTING_AUDIT.md section 16: reconciliation primary/evidence-detail schema, independent evidence dimensions, classification rules, read-only collection protocol and current evidence boundary. No live PMO_Snapshots or Audit_Logs rows were read; no actual Snapshot_ID has been classified.
- Refreshed WORK_PACKAGE_STATUS.md and MASTER_CONTROL.md with a current superseding control position so the latest totals are explicit rather than relying on stale historical checkpoint lines.
- Verified current counts from the latest register files: **69 findings, 76 component dependencies, 119 relationships, 31 cross-WP groups, 771 field rows (90 unclassified) and 44 acceptance scenarios**. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED.
- No application code, runtime schema, live database, TEST data or production data was changed or accessed. No migration, deployment or paid service was used.

## Exact next actions

1. Review and close the proposed portfolio scope-profile definition. Keep PORTFOLIO_ACTIVE_NON_ARCHIVED_V1 as a technical recommendation until any policy confirmation is explicitly recorded; archived-inclusive snapshots require a distinct profile/version.
2. Complete the remaining 90 field reviews and 47-table FK/consumer census with source-backed references; update the dictionary and relationship/dependency registers only when evidence is complete.
3. Continue the security reconciliation for PMS-SEC-009/PMS-SEC-010 against DEC-008/009 and trusted global Administrator authority.
4. Continue PMS-SCH-022 EV/AC source-array member reconciliation and import row-level preflight design.
5. Obtain explicit authorization before a separate read-only historical data-evidence phase. If authorized, read PMO_Snapshots and Audit_Logs only, generate the report outside the live database, preserve source rows and classify payload corroboration separately from scope proof.
6. Only after full source census and design closure, prepare canonical JSON schema and final data dictionary. Runtime manifest remains non-authoritative until approved parity gate.

No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## Audit and Project metadata field-review checkpoint — 2026-12-13

- Reviewed 11 previously unclassified fields using Security.gs writeAuditLog_, Database.gs insertRecordWithGeneratedId_ / getNowTimestamp_, and Code.gs Project create/update/archive writers.
- Classified Audit_Logs Audit_ID, Timestamp, Action, Record_ID, Previous_Value, Updated_Value and Reason_For_Change; classified Projects WBS_Hierarchy_Depth, Is_Archived, Created_At and Updated_At. Field types, requiredness and evidence references are recorded in FIELD_DICTIONARY_BASELINE.csv. These are source contracts only, not verification of historical stored values or uniqueness constraints.
- Updated EVM_AND_PMO_REPORTING_AUDIT.md section 17, WORK_PACKAGE_STATUS.md and MASTER_CONTROL.md. The 771-field dictionary now has **79 unclassified fields**; register totals remain 69 findings, 76 dependencies, 119 relationships, 31 cross-WP groups and 44 acceptance scenarios.
- No live database rows were inspected. No application code, runtime schema, TEST or production data was changed.

## Next actions

1. Continue field-by-field source review of the remaining 79 unclassified fields, grouping by table and tracing writers, readers, validators, defaults and consumers.
2. Continue the 47-table FK/consumer census and reconcile every proposed relationship to source-backed writer/reader evidence.
3. Continue security findings PMS-SEC-009/PMS-SEC-010 against DEC-008/009 and trusted global Administrator authority; continue PMS-SCH-022 EV/AC source-array and import preflight design.
4. Obtain explicit authorization before any separate read-only historical PMO_Snapshots/Audit_Logs evidence collection. No live data access is authorized by the design alone.
5. Preserve all existing zero-cost, historical-data, TEST-first and production-authorization controls. No runtime schema or production changes.

## Security decision reconciliation checkpoint — 2026-12-13

- Re-read the current identity/permission audit and master security findings. Inspected Security.gs getEffectiveRolePermissions_, seedDefaultPermissions_, initializeDefaultRolePermissions, getRolePageAccess_, buildAuthenticatedUserContext_ and assertPermission_; inspected Code.gs apiGetSnapshotsAndTemplatesData.
- DEC-009 remains incompletely implemented: getEffectiveRolePermissions_ applies getRolePermissionCeiling_ using AND, so configured grants cannot exceed hard-coded role ceilings. Revalidated existing PMS-SEC-001/PMS-SEC-003; no duplicate finding.
- DEC-009 page View is not the single authority: getRolePageAccess_ is a separate hard-coded role map while backend module authorization checks configured permissions. Revalidated PMS-SEC-004.
- PMS-SEC-009 remains distinct: normal resolver and additive seed use last-row-wins duplicate maps; owner-run initializer detects duplicate pairs only after seed and does not protect normal authentication resolution.
- DEC-008 trusted Administrator identity is derived from the trusted allowlist and isGlobalViewer; preserve it as a separate global-authority invariant. Non-Administrator configurable grants do not confer global scope.
- PMS-SEC-010 remains verified: apiGetSnapshotsAndTemplatesData returns blank/PORTFOLIO snapshots unconditionally after privileged-role and Projects.view checks, without requiring ctx.isGlobalViewer. Project-labelled rows are filtered by visible Project IDs.
- Updated USER_IDENTITY_AND_PERMISSION_AUDIT.md section 7, WORK_PACKAGE_STATUS.md and MASTER_CONTROL.md. No new findings were added; no runtime code, live database or TEST/production data was changed or accessed.

## Next actions

1. Continue the remaining 79 unclassified field reviews and 47-table FK/consumer census, source-backed only.
2. Reconcile all hard-coded role checks and page gates against DEC-009, distinguishing genuine system safeguards from legacy permission ceilings; preserve trusted Administrator authority and independent Project scope.
3. Define the exact PMO global snapshot read filter for PORTFOLIO/blank rows and add it to the future TEST suite; do not change runtime code in this audit phase.
4. Continue PMS-SCH-022 EV/AC source-array member reconciliation and import row-level referential-integrity preflight design.
5. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs data review. No live rows were accessed in this pass.
6. No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.

## Main WBS metadata field-review checkpoint — 2026-12-13

- Traced apiSaveMainWbs and apiSetWbsRecordArchived. Classified Main_WBS.Created_Date and Updated_Date as timestamp strings generated by getNowTimestamp_; Module_Description as optional trimmed descriptive text; Is_Archived as a TRUE/FALSE lifecycle flag initialized FALSE and changed by archive/restore.
- Left Record_Revision and Updated_At unclassified because the reviewed writer does not establish their write contract. Four additional rows moved to VERIFIED_SOURCE_REVIEW; remaining unclassified fields: **75 of 771**.
- Updated FIELD_DICTIONARY_BASELINE.csv and EVM_AND_PMO_REPORTING_AUDIT.md section 17.2, with control totals reflected in MASTER_CONTROL.md and WORK_PACKAGE_STATUS.md. No live WBS rows or application code were changed.

## Next actions

1. Continue remaining 75 unclassified field reviews, prioritizing table groups with complete writer/reader evidence; leave uncertain fields unclassified.
2. Continue 47-table FK/consumer census and source-backed relationship reconciliation.
3. Continue security action/page gate reconciliation under DEC-008/009 and EVM PMS-SCH-022 provenance/import preflight design.
4. Obtain explicit authorization before read-only PMO snapshot/Audit_Logs evidence collection.
5. No runtime schema changes, migration, TEST database mutation or production changes are authorized.
 
## Activity progress and schedule field-review checkpoint — 2026-12-13

- Traced Code.gs apiSaveActivity, Database.gs calculateScheduleVarianceDays_ and ExecutionHierarchyProgress.gs reported-progress resolver.
- Classified Unit_Of_Measure as optional trimmed text; Reported_Planned_Progress and Reported_Actual_Progress as optional validated 0–100 percentages; Progress_Input_Initialized as the boolean input-source selector; Schedule_Variance_Days as signed whole-calendar-day finish variance.
- Recorded an important caveat: calculateScheduleVarianceDays_ returns 0 when either date is missing or invalid, conflating unavailable with genuine zero variance. Consumer impact review remains necessary; no new finding was created in this tranche. Record_Revision and Updated_At remain unclassified.
- Five more fields classified; 70 of 771 remain unclassified. Updated FIELD_DICTIONARY_BASELINE.csv and EVM_AND_PMO_REPORTING_AUDIT.md section 17.3; control/status records updated. No live data or runtime code was changed.

## Next actions

1. Continue the remaining 70 unclassified field reviews, including the unresolved Activity Record_Revision/Updated_At semantics only when writer/reader evidence is sufficient.
2. Continue the 47-table FK/consumer census and verify the consumer impact of schedule variance zero-on-invalid behavior.
3. Continue DEC-008/009 security reconciliation and PMS-SCH-022 EV/AC provenance/import preflight design.
4. Obtain explicit authorization before any read-only historical PMO snapshot/Audit_Logs evidence collection.
5. No runtime schema changes, migration, TEST database mutation or production changes are authorized.

## Schedule variance availability audit checkpoint — 2026-12-13

- Re-read the control baseline, decision log, work-package status and current session handoff before continuing. Binding decisions DEC-001 through DEC-012 remain unchanged.
- Scanned all 16 root application `.gs`, `.html` and `.js` files for `Schedule_Variance_Days` and `calculateScheduleVarianceDays_`; inspected both writers, the shared helper, Change Set restrictions, both schedule table consumers and the hierarchical WBS export.
- Confirmed `calculateScheduleVarianceDays_` returns 0 for blank or invalid dates. `apiSaveActivity` and `apiQuickUpdateGanttActivity` persist the result. `index.html` and `Presentation.html` render it as `0d`; hierarchical WBS export emits the numeric value. Change Set does not provide an alternate writer because the derived field is blocked.
- Added PMS-SCH-032, DEP-081, XWP-032 and TST-SCH-007; expanded ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md. No runtime code, schema, live data or TEST database was changed/accessed.
- Verified current control totals: 70 findings, 77 dependencies, 119 relationships, 32 cross-work-package groups, 771 field dictionary rows (70 unclassified), 45 acceptance scenarios. Branch head will be verified after control-document updates.

## Exact next actions

1. Continue source-backed classification of the remaining 70 unclassified dictionary fields. Prioritize complete table writer/reader groups; leave fields unclassified where evidence is insufficient.
2. Continue the 47-table FK and consumer census, including relationship cardinality, typed identity, import, archive/delete, report/export and initializer consumers.
3. Continue PMS-SCH-022 reconciliation of both EV and Actual Cost provenance arrays, including ID uniqueness, Project, baseline revision and cumulative period membership.
4. Continue row-level import preflight design against the typed hierarchy and dependency graph; do not run imports or mutate TEST.
5. Continue DEC-008/009 security action/page gate reconciliation without changing runtime code.
6. The recommended non-archived portfolio contributor profile remains a technical recommendation, not a binding decision. Do not treat it as approved.
7. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs data review.
8. No runtime schema changes, migration, database binding, TEST database mutation or production changes are authorized.


## EVM source-array provenance revalidation — 2026-12-13

- Re-fetched EVM.gs and traced apiCalculateEvmPeriod, buildLatestApprovedEvmPeriodForProject_, evmAssertUniqueLedgerIdentities_ and apiGetEvmProjectData.
- The writer selects cumulative approved EV and AC rows under Project + Cost_Baseline_ID + Baseline_Revision + cumulative Control_Period scope, rechecks approved period-control counts/totals, and stores both ID arrays.
- The reader parses only Earned_Value_Evidence_IDs_JSON as an array; it does not validate its members, does not parse Actual_Cost_Record_IDs_JSON, and returns earnedValueSourceComplete=true after only the EV array-shape check. Source-ID uniqueness helper is scoped to the rows passed (Project/baseline subset), not proven table-wide.
- This is a revalidation/refinement of existing PMS-SCH-022 / DEP-052 / XWP-010 / XWP-011 / TST-REF-012, not a duplicate finding. Updated EVM_AND_PMO_REPORTING_AUDIT.md section 18. No runtime or database changes.
- No live EVM source rows, snapshots, TEST or production data were accessed.

## Exact next actions

1. Continue the remaining 70 unclassified field reviews with evidence from each table's writers, readers and validators; retain UNCLASSIFIED where contracts cannot be established.
2. Continue the 47-table relationship and consumer census, emphasizing exact typed FK identity, cardinality, import, archive/delete and report/export consumers.
3. Design row-level import preflight for both EVM source arrays and the full typed hierarchy/dependency model, without executing imports.
4. Continue DEC-008/009 security action/page-gate reconciliation.
5. Do not access historical PMO_Snapshots/Audit_Logs rows without explicit read-only review authorization.
6. No runtime schema changes, migration, database binding, TEST mutation or production changes are authorized.


## Execution field dictionary continuation checkpoint — 2026-12-13

- Classified 13 additional fields: six each for Sub_Activities and Tasks (`Is_Archived`, `Created_At`, `Updated_At`, `Reported_Planned_Progress`, `Reported_Actual_Progress`, `Progress_Input_Initialized`) and Quality_Acceptance.`Accepted_At`.
- Evidence: Code.gs apiSaveSubActivity/apiSaveTask/apiArchiveExecutionRecord/normalizeExecutionChildPayload_/preserveExecutionFields_; ExecutionHierarchyProgress.gs calculateExecutionHierarchyProgress_; Governance.gs apiRecordQualityAcceptance.
- Reported progress inputs are optional finite 0–100 values. Progress_Input_Initialized is set TRUE by the writers and selects Reported_* inputs over legacy fields. Actual progress may instead be derived from quantity/accepted quantity under the configured progress method.
- Archive flags are FALSE on creation and changed through archive/restore. Created_At is generated on creation; Updated_At on save/archive/restore. Accepted_At is generated at acceptance event.
- Updated FIELD_DICTIONARY_BASELINE.csv and CORE_EXECUTION_FIELD_AUDIT.md. Dictionary remains 771 rows; unclassified count is now 57.
- This is source/API-contract classification only; no stored values, TEST or production data were inspected or changed.

## Exact next actions

1. Continue field classification in grouped source-backed tranches. Prioritize API_Request_Ledger, Escalations, Quality_Acceptance JSON provenance, System_Settings and calendar/dependency metadata. Avoid broad-name matches that do not establish table-specific behavior.
2. Continue the 47-table FK and consumer census, including row identity uniqueness, typed relationships, archive/delete protections and reporting/export consumers.
3. Continue PMS-SCH-022 source-array member reconciliation design and row-level import preflight.
4. Continue DEC-008/009 security page/action gate reconciliation.
5. No live historical PMO snapshot/audit log inspection, TEST mutation, migration, schema change, production binding or deployment without explicit authorization.


## API idempotency ledger field tranche — 2026-12-13

- Classified seven API_Request_Ledger fields: Endpoint, Payload_Fingerprint, Response_JSON, Created_At, Updated_At, Expires_At and Failure_Message.
- Evidence: Security.gs getIdempotencyLedgerSheet_, dispatchIdempotentMutationV2_, pruneExpiredIdempotencyLedgerRows_ and invalidateCompletedIdempotencyReplays_.
- Contract: endpoint string; SHA-256 canonical request fingerprint; conditionally persisted JSON response for replay; ISO-8601 UTC reservation/state/expiry timestamps; optional diagnostic failure string. Writer checks exact header order and performs reservation/transition after-image read-back.
- Updated FIELD_DICTIONARY_BASELINE.csv and CHANGE_SET_AND_ACTOR_PROVENANCE_AUDIT.md. Dictionary remains 771 rows; unclassified count now **50**.
- No live API_Request_Ledger rows or stored values were inspected. No runtime or database changes.

## Exact next actions

1. Continue remaining 50 unclassified fields, next prioritizing Escalations, System_Settings, Quality evidence JSON and schedule/calendar metadata.
2. Continue 47-table FK/consumer census and reconcile exact table-specific ID uniqueness and cardinality.
3. Continue PMS-SCH-022 source-array member validation and import preflight design.
4. Continue DEC-008/009 permission page/action reconciliation.
5. No live PMO historical row inspection, TEST mutation, migration, runtime/schema change or production binding without explicit authorization.


## Escalations field and consumer audit — 2026-12-13

- Re-read the governing control documents and registers; branch head at the start of this session was `cfc8420d1087456396a6c057cff6f862acabc2f0`.
- Source-reviewed all 11 Phase 18 Escalations fields against `Code.gs` (`PHASE18_HEADERS_`, `ensurePhase18Sheet_`, `readPhase18RowsSafe_`, `apiGetEscalationsData`, `apiUpsertEscalationItem`). Updated `FIELD_DICTIONARY_BASELINE.csv` and created `ESCALATION_FIELD_AND_CONSUMER_AUDIT.md`.
- Field contracts include generated Escalation_ID, Project_ID/PORTFOLIO sentinel behavior, unvalidated Source_Type/Severity/Status strings, required Title, actor-defaulted Owner_Email, optional Notes, actor snapshot and ISO timestamp semantics. The source reader collapses missing/empty/read-error states to an empty array; this must reconcile with PMS-REP-006. Blank Project_ID rows remain included for trusted global viewers, consistent with the open PMS-REP-009 concern.
- No new finding was created. Existing PMS-REP-006 and PMS-REP-009 remain the governing findings; no live rows, TEST or production data were accessed.
- Dictionary remains 771 data rows; the unclassified count is reduced from 50 to **45**. This is source/API-contract classification only, not stored-value, native cell-type or table-wide uniqueness verification.

## Exact next actions

1. Continue source-backed classification of the remaining 45 fields, next prioritizing System_Settings, calendar/schedule metadata and remaining JSON-reference fields.
2. Continue the 47-table typed FK/consumer census, including table-wide ID uniqueness, cardinality, import, archive/delete and report/export consumers.
3. Continue PMS-SCH-022 source-array member validation and row-level import preflight design without executing imports.
4. Continue DEC-008/009 permission page/action reconciliation.
5. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
6. No runtime/schema changes, migration, database binding, TEST mutation or production changes are authorized.


## System_Settings field review — 2026-12-13

- Scanned all 16 root application source files for System_Settings, Setting_Key, Setting_Value and the known client-visible key. Only the bootstrap reader, cache configuration, schema header declaration and client-side consumer were found; no writer, seed routine, setting-management endpoint or table-specific validator was found in the inspected root source.
- The client exposes only `enable_financial_module`; index.html and Presentation.html compare its string form with TRUE and default it to TRUE when absent. This does not establish the type or domain of every Setting_Value.
- Created `SYSTEM_SETTINGS_FIELD_AUDIT.md`. Both Setting_Key and Setting_Value remain UNCLASSIFIED; no dictionary row was changed and no new finding was created. The dictionary remains 771 rows with 45 UNCLASSIFIED and 209 PARTIAL_EVIDENCE rows.
- No stored values, TEST or production data were accessed.

## Exact next actions

1. Continue with calendar/schedule metadata and remaining JSON-reference fields, retaining UNCLASSIFIED where the full writer contract cannot be established.
2. Continue the 47-table typed FK/consumer census, import preflight and PMS-SCH-022 provenance design.
3. Continue DEC-008/009 permission page/action reconciliation.
4. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes are authorized.


## Project calendar field and consumer audit — 2026-12-13

- Source-reviewed Project_Calendars and Project_Calendar_Assignments using Database.gs calendar normalization, immutable-version creation, assignment writer/history validator, and both UI consumers. Classified eight previously UNCLASSIFIED fields: Definition_JSON, Definition_Hash, Created_At, Change_Reason, Assignment_Version, Effective_From, Effective_To and Assigned_At. Created `PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md`.
- Calendar definitions are immutable by Calendar_ID + Version and protected by normalized JSON plus SHA-256 hash. Assignments use a Project-scoped sequential Assignment_Version and append-only supersession chain. Effective_To is blank on create; no writer populating it was found.
- Reconfirmed the existing PMS-SCH-027 dependency: the reader resolves only the latest assignment's calendar version, not every historical assignment row. Also, the assignment writer passes only same-Project rows to the history validator, so that invocation does not prove global Calendar_Assignment_ID uniqueness; the read path passes the full table. No duplicate finding was created.
- Dictionary remains 771 rows; unclassified fields reduce from 45 to 37. No live data, TEST or production resources were accessed; no runtime/schema change.

## Exact next actions

1. Continue remaining source-backed field reviews, prioritizing Schedule_Dependencies identity/timestamps, unified action JSON and lifecycle metadata, and Quality evidence JSON.
2. Continue the 47-table typed FK/consumer census, including historical calendar references and table-wide ID uniqueness.
3. Continue PMS-SCH-022 source-array member validation and row-level import preflight design without executing imports.
4. Continue DEC-008/009 permission page/action reconciliation.
5. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
6. No runtime/schema changes, migration, database binding, TEST mutation or production changes are authorized.


## Schedule dependency identity and timestamp field audit — 2026-12-13

- Source-reviewed Dependency_ID, Created_At and Updated_At across the Activity schedule dependency writer, typed execution dependency writer and legacy dependency migration. Updated `FIELD_DICTIONARY_BASELINE.csv` and created `SCHEDULE_DEPENDENCY_IDENTITY_FIELD_AUDIT.md`.
- Current writers generate DEP-prefixed IDs and timestamps; the legacy migration preserves Created_Date/Updated_Date when present and falls back to getNowTimestamp_. Selected mutation paths perform scoped duplicate checks, but this does not prove global historical ID uniqueness.
- Existing typed predecessor/successor identity and cross-level edge dependencies remain open; no new finding was created. No live data, TEST or production resources were accessed.
- Dictionary remains 771 rows; unclassified fields reduce from 37 to 34.

## Exact next actions

1. Continue remaining source-backed field reviews, prioritizing Unified_Actions lifecycle/evidence JSON and Quality evidence JSON.
2. Continue the 47-table typed FK/consumer census, including dependency endpoint identity, allowed cross-level edges, table-wide ID uniqueness and import preflight.
3. Continue PMS-SCH-022 source-array member validation and DEC-008/009 permission page/action reconciliation.
4. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes are authorized.


## Unified_Actions field and consumer audit — 2026-12-13

- Source-reviewed Governance.gs writer, transition API, source resolver, project-filtered read API, approved-document evidence validator and Code.gs document deletion guard. Updated 16 field dictionary rows, including six formerly UNCLASSIFIED fields, and created `UNIFIED_ACTIONS_FIELD_AND_CONSUMER_AUDIT.md`.
- Unified Action IDs use ACT + five-digit sequence. The reader detects missing/duplicate IDs only within the visible Project slice, not globally. Source_Module uses a nine-value closed registry and Source_Record_ID must resolve exactly once to a same-Project non-archived source record. Owner_User_ID is derived from a uniquely active User and active same-Project assignment. Evidence JSON is a serialized array of unique, same-Project Approved Document_Record_IDs; evidence is optional for Unified Actions.
- Status values are Open/InProgress/Blocked/Completed/Cancelled, with new records Open-only and Completed/Cancelled terminal. Action_Type, Priority and Escalation_Level do not have backend closed enums in the reviewed writer. Historical JSON payloads and stored values were not inspected. No new finding was created.
- Dictionary remains 771 rows: 544 VERIFIED_SOURCE_REVIEW, 199 PARTIAL_EVIDENCE and 28 UNCLASSIFIED. This is source-contract classification only; no native cell-type, stored-value, global uniqueness or historical JSON conformance verification.
- No live data, TEST or production resources were accessed; no runtime/schema changes.

## Exact next actions

1. Continue Quality evidence JSON and lifecycle metadata across Inspections, NCR, Quality_Actions and Quality_Acceptance, tracing writers, readers and deletion guards.
2. Continue the 47-table typed FK/consumer census, especially polymorphic source references and import row-level preflight.
3. Continue PMS-SCH-022 source-array member validation and DEC-008/009 permission page/action reconciliation.
4. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes are authorized.


## Quality evidence JSON field audit — 2026-12-13

- Source-reviewed Evidence_Document_IDs_JSON / Closure_Evidence_JSON across Quality_Inspections, Quality_NCR, Quality_Actions and Quality_Acceptance. Updated four dictionary rows and created `QUALITY_EVIDENCE_JSON_FIELD_AUDIT.md`.
- Shared validator requires an array of unique nonblank Document_Record_IDs, each resolving exactly once to an Approved document owned by the same Project. Evidence is optional on inspection request but required on result; required on NCR closure and Quality Action verification (both also require positive verification); required on Quality Acceptance creation. NCR/action evidence fields initialize to empty JSON arrays. Acceptance is immutable progress evidence and triggers progress recalculation.
- Governance read API does not validate historical evidence JSON members; document deletion guard scans all four evidence fields. Historical stored JSON was not inspected. No new finding was created.
- Dictionary remains 771 rows: 548 VERIFIED_SOURCE_REVIEW, 199 PARTIAL_EVIDENCE and 24 UNCLASSIFIED. No live data, TEST or production resources were accessed; no runtime/schema change.

## Exact next actions

1. Continue Quality lifecycle/identity field classification beyond evidence JSON, especially inspection/NCR/quality-action timestamps, status transitions, owner identity and execution-node references.
2. Continue the 47-table typed FK/consumer census and import row-level referential-integrity preflight.
3. Continue PMS-SCH-022 immutable source-array member validation and DEC-008/009 permission page/action reconciliation.
4. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes are authorized.


## Quality lifecycle and identity field continuation — 2026-12-13

- Re-read governing controls and the relevant master audit/dependency/relationship/cross-WP/test registers. Branch head at the start of this tranche: `3a713fed9a9f0b5a4b6e09355c5a965a653593ea`.
- Source-reviewed Governance.gs quality inspection creation/result recording, NCR creation/transitions, Quality Action creation/transitions/verification and Quality Acceptance creation; cross-checked DatabaseSchemaManifest.gs headers and existing deletion safeguards.
- Classified ten additional fields in FIELD_DICTIONARY_BASELINE.csv. The dictionary remains 771 rows with 14 UNCLASSIFIED and 199 PARTIAL_EVIDENCE rows. Added the continuation to QUALITY_EVIDENCE_JSON_FIELD_AUDIT.md.
- No new finding was created; existing PMS-GOV-001/002/003, PMS-HIE-003/007, PMS-SCH-011 and PMS-SCH-024 remain applicable. No live data, TEST or production data were accessed; no runtime/schema/database binding changes.
- Current register counts at this checkpoint: 72 findings, 79 component dependencies, 119 relationships, 33 cross-WP groups and 47 acceptance scenarios. WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED.

## Exact next actions

1. Continue the 47-table typed FK/consumer census and row-level import preflight design, prioritizing table-wide identity uniqueness, polymorphic references, archive/delete behavior and reporting/export consumers.
2. Continue PMS-SCH-022 EV and Actual Cost source-array member reconciliation and preserve its existing immutable provenance constraints.
3. Continue DEC-008/009 permission action/page-gate reconciliation without changing runtime code.
4. Review remaining 14 UNCLASSIFIED fields only where table-specific writer/reader/validator evidence is available; retain UNCLASSIFIED otherwise.
5. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
6. No runtime/schema changes, migration, database binding, TEST mutation, production changes or deployment without the required authorization and gates.


## Progress Log and Change Set revision field audit — 2026-12-13

- Re-read the governing control files, binding decisions, handoff and current registers before continuing from branch head 73d45f78b064847401515393c8b057a661ed12bb.
- Source-reviewed the `Progress_Updates` writer/reviewer in Code.gs and the structured Change Set revision adapter in ChangeSet.gs.
- Classified nine previously unclassified dictionary fields: Progress_Updates.Log_ID (generated `LOG` ID), Approval_Status (Submitted/Approved/Rejected workflow), Notes (optional trimmed text); and Record_Revision / Updated_At on Main_WBS, Activities_Schedule and Risks.
- The six Change Set metadata classifications remain `PARTIAL_EVIDENCE`: revision is a positive integer optimistic-concurrency token checked against the current revision and advanced on committed change; Updated_At is generated on the Change Set commit path. Creation/default semantics and ownership across every ordinary writer are not established.
- Five fields remain UNCLASSIFIED: System_Settings.Setting_Key, System_Settings.Setting_Value, Quality_NCR.Containment_Status, Quality_NCR.Root_Cause and Quality_NCR.Disposition. No writer/validator evidence was sufficient to assign full semantics to these fields.
- Dictionary remains 771 data rows: 561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE and 5 UNCLASSIFIED. These are source/API-contract classifications, not historical stored-value, native cell-type or table-wide uniqueness verification.
- No new audit finding or dependency was created. No live data, TEST or production resource was accessed; no runtime/schema/binding changes were made.

## Exact next actions

1. Continue the 47-table typed FK/consumer census, prioritizing table-wide identity uniqueness, polymorphic source references, archive/delete behavior and reporting/export consumers.
2. Continue PMS-SCH-022 EV and Actual Cost source-array member reconciliation, retaining immutable provenance and verifying every referenced member against source-ledger identity, Project and baseline scope.
3. Reconcile DEC-008/009 permission action and page gates against configurable Role_Permissions without changing runtime code.
4. Keep the five remaining UNCLASSIFIED fields unclassified unless table-specific writer/reader/validator evidence becomes available.
5. Obtain explicit authorization before any read-only historical PMO_Snapshots/Audit_Logs row review.
6. No runtime/schema changes, migration, database binding, TEST mutation, production changes or deployment without required authorization and programme gates.


## EVM source-array acceptance coverage refinement — 2026-12-13

Revalidated PMS-SCH-022 against EVM.gs and the existing TST-REF-012. The reader gap remains exactly as documented: EV array shape only; Actual Cost array not parsed; neither list's members are resolved. TST-REF-012 has been strengthened to test both arrays independently and together, including non-array/member types, blank and duplicate members, table-wide duplicate IDs across scopes, missing/orphan/foreign IDs, wrong baseline ID/revision, non-cumulative periods, non-approved rows and historical snapshot immutability. The test remains NOT_STARTED; this is acceptance-definition work, not implementation or a passing test. No new finding/dependency and no runtime/data changes.

Next: continue the 47-table typed FK/consumer census and DEC-008/009 permission reconciliation. Historical PMO_Snapshots/Audit_Logs row review still requires explicit authorization.


## Database import preflight source audit — 2026-12-13

- Re-read all governing controls and current registers from branch head 29e2d64b19873e1428ee3775918f3b01ba59339d before this tranche.
- Reviewed `apiImportDatabaseFromGoogleSheet`, `assertDatabaseImportCoverage_` and `sanitizeImportedSheetRows_` in Code.gs. The current import path checks Administrator authorization, bound-master target selection, populated-tab coverage conditions, matching-tab header parity, source-file timestamp stability, backup capture and exception rollback. It does not run complete row-level PK/FK/hierarchy/typed-edge/Project/JSON/calendar/journal preflight, require full exact manifest inventory/version parity, or perform successful-import read-back reconciliation. It also targets `getMasterSpreadsheet_()` rather than a separately gated TEST target; this remains the existing PMS-MIG-003 restriction.
- Created `DATABASE_IMPORT_PREFLIGHT_AUDIT.md` and expanded existing TST-REF-003 with explicit 47-table inventory, table-wide key uniqueness, typed relationship/ancestry/JSON/journal checks, post-write reconciliation and rollback evidence. TST-REF-003 remains NOT_STARTED.
- No duplicate finding was created; PMS-MIG-002 / PMS-MIG-003 / DEP-050 / DEP-062 / XWP-008 remain governing records. No code, manifest, spreadsheet, TEST or production data was changed or accessed.

## Exact next actions

1. Continue typed FK/consumer census table by table, with emphasis on source/target key cardinality, archive/delete behavior and reporting/export consumers.
2. Continue DEC-008/009 permission action/page-gate reconciliation against Role_Permissions without runtime changes.
3. Keep PMS-SCH-022/TST-REF-012 and all other acceptance tests NOT_STARTED until implemented and evidenced in isolated TEST.
4. Obtain explicit authorization before read-only historical PMO_Snapshots/Audit_Logs row review.
5. No runtime/schema changes, migration, database binding, TEST mutation, production changes or deployment without required authorization and programme gates.


## Verified register census after import-preflight tranche — 2026-12-13

Re-fetched and counted current branch registers after the latest commits: 72 audit findings, 79 component dependencies, 119 relationship entries, **34** cross-work-package dependency groups, 47 acceptance scenarios and 771 dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). This corrects the prior handoff's cross-work-package count of 33; the current register has 34 data rows. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. Continue from this exact checkpoint.


## Historical audit branch reconciliation — 2026-12-13

- Re-read the governing control baseline and registers before this tranche. The historical branch is `audit/repository-review`; its original branching document defines it as a read-only audit/documentation branch with no automatic deployment. It remains retained as historical source evidence.
- Verified audit branch tip `280f04197e8967b16d51897aeeeeeab2e3944c8d`, control branch starting tip `fd2b75c1fedf7d3d9faebb31f6d81d513c975f99`, common ancestor `4d84d10de04cf1510e248a4401ab184e139a2e79`; Git reports the branches diverged (509 commits ahead / 421 behind from the control branch perspective). No merge/cherry-pick is appropriate.
- Historical `audit/` contains 151 numbered documents (1–150). Latest checkpoint is Document 150, Team Workload Identity and Cross-Project Aggregation Reconciliation. Document 139 states WP-01 remains open and not ready for implementation/migration.
- Compared historical `audit/01_FINDINGS_REGISTER.md` (68 headings, 65 unique IDs) with current `MASTER_AUDIT_REGISTER.csv`: 8 exact-ID matches and 57 IDs without an exact-ID match. This is an ID-level inventory only; no assumption that unmatched IDs are new or duplicates. Six additional candidate IDs from Documents 144 and 146–150 are PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
- Created `AUDIT_BRANCH_RECONCILIATION.md` with branch authority, divergence, historical finding crosswalk, latest-document inventory, candidate findings and rules for semantic deduplication. No new finding/dependency was added pending source revalidation.
- No code, runtime manifest, spreadsheet, Script Property, Apps Script project, trigger, deployment, TEST data or production resource was changed or accessed. No branch merge, cherry-pick or deletion occurred.

## Exact next actions

1. Semantically reconcile the 57 historical findings without exact-ID matches against current master findings, starting with high-risk security, migration, data-safety and API findings.
2. Revalidate PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002 against current source and deduplicate against existing controls.
3. Reconcile Documents 139–150 against the current field dictionary, relationship register, acceptance register and WP-01/WP-03 status.
4. Only then update the master audit register with confirmed distinct findings or explicit supersession/cross-reference dispositions.
5. Resume the typed FK/consumer census and DEC-008/009 page/action reconciliation. Keep TEST and production gates unchanged.


## Audit branch semantic crosswalk tranche — 2026-12-13

- Compared the same nine high-impact source files across `audit/repository-review` and `modernization/control-baseline`; all nine blob SHAs are identical. Historical static evidence for those files therefore applies to the current control-branch source snapshot, while remaining static (not runtime) evidence.
- Added preliminary cross-ID candidates to `AUDIT_BRANCH_RECONCILIATION.md`: PMS-DB-001→PMS-SCH-003; PMS-DB-002→PMS-SCH-001/PMS-SCH-002; PMS-DATA-002→PMS-MIG-002/PMS-MIG-003; historical PMS-DOC-001→PMS-SCH-004; historical PMS-SEC-001→PMS-SEC-010; historical PMS-SEC-003→PMS-SEC-005; PMS-REL-004→PMS-GOV-003; PMS-DECK-001→PMS-SEC-008; historical PMS-SEC-008 authorization note→DEC-008/009 supersession candidate. These are preliminary and do not close findings.
- Rechecked the Gemini path in current Code.gs. External generation requires both `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION=true` and `PMS_ALLOW_BILLABLE_GEMINI_USAGE=true`; otherwise the deterministic local generator is used. The enabled path calls the Gemini API with `GEMINI_API_KEY`. No Script Properties were read and no API call was made. DEC-007 remains binding; no paid/external AI path is authorized.
- No application code, manifest, Script Properties, spreadsheet, TEST or production resource was changed or accessed. No new finding/dependency was created in this tranche.

Next: continue semantic adjudication of unmatched historical findings, especially unauthenticated migration wrapper, Start Fresh guard, snapshot reader scope, presentation options token exposure, workload identity, Procurement arithmetic, Meeting JSON, API response schemas and archive/status/numeric validation. Add only source-revalidated distinct findings; map duplicates to existing IDs and preserve historical IDs in the crosswalk.

## Historical migration authorization and reset isolation tranche — 2026-12-13

- Re-read MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, SESSION_HANDOFF.md and AUDIT_BRANCH_RECONCILIATION.md before continuing from the historical audit-branch semantic crosswalk checkpoint.
- Revalidated historical PMS-SEC-004 against current `Database.gs` and `Security.gs`. Public `runPMSecurityMigration()` is not in `PMS_API_ALLOWLIST_`; `installApiAuthenticationGuards_()` therefore does not wrap it. The underlying `runPMSecurityMigration_()` has no internal authenticated-Administrator check and writes to `getMasterSpreadsheet_()`. Added PMS-SEC-011 / DEP-082 / XWP-033 / TST-SEC-006.
- Revalidated historical PMS-DATA-001 against `apiStartFreshDatabase()`. The endpoint is authentication-wrapped and Administrator-restricted, but its destructive target is `getMasterSpreadsheet_()` and it does not require or verify a distinct `PM_TEST_DATABASE_SPREADSHEET_ID`. Added PMS-MIG-004 / DEP-083 / XWP-034 / TST-MIG-005.
- Both findings are VERIFIED_CURRENT_SOURCE static evidence; both acceptance tests remain NOT_STARTED. No migration/reset function was invoked. No Script Properties, spreadsheet contents, database binding, TEST or production resources were accessed. No application source/runtime/data change was made. DEC-006 remains binding; DECISION_LOG.md was not changed.
- Verified register totals: 72 findings, 79 dependencies, 119 relationships, 34 cross-WP groups, 47 acceptance scenarios, 771 dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED.

## Exact next actions

1. Continue semantic adjudication of the historical findings, next prioritizing presentation options bearer-token exposure and PMO snapshot reader scope; compare root causes and call sites against existing PMS-SEC-008/010 and related findings before adding anything.
2. Reconcile historical API response-schema, digest duplicate-send, archive Boolean, workflow enum and numeric validation findings against current endpoint contracts and existing register entries.
3. Continue Documents 139–150 semantic reconciliation against field dictionary, relationship register and acceptance coverage; revalidate PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
4. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without the required programme gates and explicit authorization.

## Client presentation bearer-token access control tranche — 2026-12-13

- Revalidated historical PMS-SEC-002 against Code.gs and Security.gs. apiGetPresentationScopeOptions requires a privileged management role plus Projects View and returns Share_Token/shareUrl; apiGenerateClientPresentation separately requires Projects Edit; apiGetPublishedClientDeckByToken accepts the token as an unauthenticated bearer credential. This confirms view-only credential disclosure, distinct from PMS-SEC-008's missing revocation/expiry lifecycle.
- Added PMS-SEC-012, DEP-084, XWP-035 and TST-SEC-007. The test remains NOT_STARTED. No token values/live deck rows were read and no endpoint was invoked.
- No application code, permission configuration, Script Properties, spreadsheet, TEST or production resource was changed. DEC-008/009 remain binding.
- Current totals: 73 findings, 80 dependencies, 119 relationships, 35 cross-WP groups, 48 acceptance scenarios and 771 dictionary rows (561 verified, 205 partial, 5 unclassified). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED.

## Exact next actions

1. Continue semantic adjudication of historical PMO snapshot reader scope and API response-schema coverage; compare against PMS-SEC-010 and existing response-contract findings before creating new IDs.
2. Reconcile historical digest duplicate-send, archive Boolean, workflow enum, numeric validation and workload identity findings against current writers/readers.
3. Continue revalidating Documents 139–150 candidates: PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
4. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required gates and explicit authorization.

## Historical PMO snapshot authorization crosswalk — 2026-12-13

- Confirmed historical PMS-SEC-001 is semantically equivalent to current PMS-SEC-010. apiGetSnapshotsAndTemplatesData assignment-filters Project-labelled snapshots but unconditionally admits blank/PORTFOLIO rows after only privileged-management-role and Projects View checks; it does not require ctx.isGlobalViewer for those global rows.
- Existing PMS-SEC-010 / XWP-025 / TST-SEC-005 remain the governing records; no duplicate finding or dependency was added. Project-labelled rows remain assignment-filtered.
- No historical PMO_Snapshots/Audit_Logs rows were read. No endpoint was invoked and no runtime/data changes were made.
- Totals unchanged: 73 findings, 80 dependencies, 119 relationships, 35 cross-WP groups, 48 acceptance scenarios and 771 dictionary rows (561 verified, 205 partial, 5 unclassified).

## Exact next actions

1. Reconcile historical API response-schema coverage and response normalization against current API_V2_REQUEST_SCHEMAS_, API_V2_OBJECT_SCHEMAS_ and endpoint envelopes; deduplicate against existing findings before adding new IDs.
2. Reconcile historical digest duplicate-send safeguards, archive Boolean validation, workflow enum enforcement and numeric validation against current writers/readers and acceptance tests.
3. Continue validating Documents 139–150 candidate findings: PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
4. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required gates and explicit authorization.

## API response-schema coverage adjudication — 2026-12-13

- Re-read governing control documents and resumed from the historical API response-contract checkpoint.
- Revalidated historical PMS-API-002 in current Security.gs: 107 private allowlisted endpoints; 109 request schemas (two dispatcher exceptions); 100 response schemas including one public tokenized endpoint; eight private allowlisted endpoints lack endpoint-specific response schemas. The validator returns true for a missing schema.
- Inspected return shapes for all eight endpoints. Password reset/deletion endpoints return success markers; Change Set journal reconciliation returns success/reconciled/idempotent/changeSetId/status; Google login returns token/expiry/user on success and legacy success:false/error on failure. Adding its response schema before correcting failure normalization would trigger the existing validate-before-normalize behavior.
- Added PMS-API-002, DEP-085, XWP-036 and TST-API-001. The test remains NOT_STARTED. Historical PMS-API-003 remains conditional: no currently reachable private mutation with a schema-covered legacy failure return was identified in the source census.
- No endpoint was invoked. No source code, Script Properties, spreadsheet, TEST or production resource was changed. DEC-001 through DEC-012 remain unchanged.
- Current totals: 74 findings, 81 dependencies, 119 relationships, 36 cross-WP groups, 49 acceptance scenarios and 771 dictionary rows (561 verified, 205 partial, 5 unclassified). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED.

## Exact next actions

1. Continue historical API findings: revalidate duplicate API object-schema keys (PMS-API-001) and classify whether the existing effective schema still loses supported aliases; compare against PMS-SCH-025 and field-level schema evidence before adding any duplicate finding.
2. Continue historical digest duplicate-send safeguard (PMS-API-004), archive Boolean validation, workflow enum enforcement, numeric coercion and workload bounds.
3. Continue Documents 139–150 semantic reconciliation, prioritizing PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
4. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required gates and explicit authorization.


## API object-schema duplicate-key and alias audit — 2026-12-13

- Re-read governing control documents and current registers; confirmed active branch HEAD before review was 4dbb5f8f0fc788fed0c682e5a0a08d1327d964f1.
- Revalidated historical PMS-API-001 against Security.gs API_V2_OBJECT_SCHEMAS_ and Governance.gs writers. Exactly two duplicate endpoint keys were found: apiSaveChangeRequest and apiRecordChangeApproval. The later apiRecordChangeApproval schema drops the supported lower-case status alias; the writer accepts Status/status and still enforces the closed approval status domain. apiSaveChangeRequest's effective schema retains supportingDocumentIds and includes Description; no equivalent alias loss was confirmed.
- Compared against PMS-SCH-025 and confirmed a separate root cause: field-dictionary evidence attribution versus runtime object-schema duplicate-key/alias parity.
- Added PMS-API-001, DEP-086, XWP-037 and TST-API-002. TST-API-002 remains NOT_STARTED. No endpoint was invoked; no application source, TEST data, production data or database binding was changed or accessed.

## Exact next actions

1. Revalidate historical PMS-API-004 duplicate digest-send safeguard against current source; trace trigger, manual send, idempotency key, send-state persistence and failure/retry paths. Compare with existing API idempotency controls before adding a finding.
2. Continue historical archive Boolean validation, workflow enum enforcement, numeric coercion and workload bounds; map each to existing findings/tests or add only confirmed distinct gaps.
3. Reconcile Documents 139–150 semantic findings, prioritizing PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
4. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required gates and explicit authorization.

## PMO digest duplicate-send safeguard audit — 2026-12-13

- Revalidated historical PMS-API-004 against Code.gs manual apiDispatchPmoDigestEmail() and scheduled runScheduledPmoDigestTrigger_() senders plus Security.gs durable API idempotency controls. The manual sender is not in PMS_IDEMPOTENT_MUTATION_ENDPOINTS_; neither path persists a durable per-dispatch claim/outcome state. Trigger configuration cleanup is not send idempotency.
- Added PMS-API-004, DEP-087, XWP-038 and TST-API-003. TST-API-003 remains NOT_STARTED. The design requirement is duplicate suppression by dispatch identity and explicit INDETERMINATE handling for uncertain provider acceptance, not an unsupported exactly-once guarantee.
- No email, endpoint, trigger or Script Property was exercised; no application source, TEST or production data was changed or accessed.

## Exact next actions

1. Revalidate historical archive Boolean validation against every writer, reader, UI form and import path; compare with existing archive lifecycle and schema findings.
2. Continue historical workflow enum enforcement and numeric coercion findings, mapping each field to its table-specific writer and existing tests.
3. Revalidate workload bounds and identity semantics across create/update, reporting, exports and cross-project aggregation.
4. Continue Documents 139–150 semantic reconciliation, prioritizing PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
5. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
6. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required gates and explicit authorization.

## Verified register census after API idempotency tranches — 2026-12-13

Fresh branch register census: 76 audit findings, 83 component dependencies, 119 relationship entries, 38 cross-work-package dependency groups, 51 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED. TST-API-001/002/003 remain NOT_STARTED. Latest verified active branch HEAD is to be re-fetched at the start of the next session; production remains untouched and no implementation/deployment readiness is claimed.

## Archive Boolean validation audit — 2026-12-13

- Revalidated archive Boolean handling across Security.gs request schemas, apiDispatchV2, legacy apiDispatch and installApiAuthenticationGuards_ direct wrappers, plus Code.gs writers and index.html UI calls.
- apiArchiveProject, apiSetWbsRecordArchived and apiArchiveExecutionRecord have Boolean argument schemas enforced by apiDispatchV2. Direct authenticated endpoint wrappers apply authentication only; legacy apiDispatch also bypasses validateApiV2Request_. Each writer uses JavaScript truthiness, so a direct authenticated string FALSE can be interpreted as true and archive a record. The normal UI call path supplies Boolean values.
- Added PMS-API-006, DEP-088, XWP-039 and TST-API-004 (NOT_STARTED). Historical PMS-API-005 remains an open broader mutation-exception inventory; this one archive case does not close it. PMS-SCH-016 Is_Critical truthiness is a separate field-specific finding.
- No endpoint was invoked, no archive record read/changed, no TEST or production mutation and no application source/runtime change.

## Exact next actions

1. Continue behavior-based classification of historical PMS-API-005 by inventorying every mutation endpoint with typed argument schemas and direct/legacy RPC entry paths. Identify which bypassed fields can alter authorization, state transitions, identity, or destructive operations; map only proven cases.
2. Revalidate historical workflow enum enforcement against writer, reader, UI and import paths; preserve DEC-011 workflow-specific historical statuses.
3. Continue numeric coercion and workload bounds/identity audit across writers, reporting, exports and cross-project aggregation.
4. Continue Documents 139–150 semantic reconciliation, prioritizing PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
5. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
6. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required programme gates and explicit authorization.

## Verified register census after archive Boolean audit — 2026-12-13

Fresh current-branch census: 77 audit findings, 84 component dependencies, 119 relationship entries, 39 cross-work-package dependency groups, 52 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED. TST-API-001/002/003/004 remain NOT_STARTED. Latest verified HEAD must be re-fetched at the next session start. Production remains untouched; no implementation/deployment readiness is claimed.

## API Boolean mutation-boundary scope refinement — 2026-12-13

- Expanded PMS-API-006 after reviewing other typed Boolean mutation arguments. apiReviewProgressLog() uses applyToSchedule directly as a truthy condition; direct/legacy string FALSE can therefore cause an approved Progress Log to update its linked Activity. It shares the same schema-bypass root cause as the archive writers.
- Reviewed nearby Boolean writers: apiToggleUserStatus() has a Boolean type guard; apiVerifyQualityAction() and apiTransitionQualityNcr() require literal true for verification; apiSaveProgressLog() uses shouldApplyProgressLogToSchedule_(), which requires literal true for an explicit apply request. No equivalent unsafe string coercion was confirmed in those reviewed functions.
- Updated PMS-API-006, DEP-088, XWP-039 and TST-API-004 to include the four affected writers. TST-API-004 remains NOT_STARTED. Historical PMS-API-005 remains open for complete behavior-based classification of other mutation exceptions.
- No endpoint was invoked, no progress or archive row was read/changed, and no TEST/production/runtime mutation occurred.

## Workflow status enum audit — 2026-12-13

- Compared index.html select domains with Code.gs apiSaveProcurementItem, apiSaveFinancialItem and apiSaveTeamWorkloadAssignment. Delivery_Status, Financial_Status and Assignment_Status are persisted as trimmed caller strings without backend membership checks; API v2 nested payload validation is absent for these fields.
- Added PMS-API-007, DEP-089, XWP-040 and TST-API-005 (NOT_STARTED). Distinct from PMS-GOV-007 (Project Controls) and PMS-SCH-014/016 (execution fields). DEC-011 requires workflow-specific vocabularies. Existing unknown historical values must remain unchanged until governed review.
- No rows were read or changed; no runtime code, TEST or production resource was touched.

## Exact next actions

1. Continue the historical PMS-API-005 mutation-exception inventory. Reconcile the remaining typed argument and payload fields against direct/legacy/v2 call paths and identify only behaviorally unsafe bypasses.
2. Continue numeric coercion and workload bounds/identity audit across Procurement, Financial Monitoring, Team Workload, EVM, reporting, exports and cross-project aggregation. Distinguish numeric strings intentionally accepted by UI from malformed values, overflow, negatives and unbounded allocation totals.
3. Continue Documents 139–150 semantic reconciliation, prioritizing PMS-MTG-001, PMS-ACT-002, PMS-COST-001, PMS-DECK-001, PMS-PROC-001 and PMS-WKR-002.
4. Continue typed FK/consumer census and DEC-008/009 page/action reconciliation without runtime changes.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required programme gates and explicit authorization.

## Verified register census after workflow enum audit — 2026-12-13

Fresh register counts: 78 audit findings, 85 component dependencies, 119 relationship entries, 40 cross-work-package dependency groups, 53 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED. TST-API-001 through TST-API-005 remain NOT_STARTED. Latest branch HEAD must be re-fetched at the next session start. Production remains untouched.

## Team Workload numeric range audit — 2026-12-13

- Compared index.html wl-alloc min=0/max=200 with apiSaveTeamWorkloadAssignment and nullableNonNegativeNumber_. Backend rejects malformed/non-finite/negative values but does not cap at 200; values above the UI maximum can be persisted by alternate callers.
- Verified apiGetTeamWorkloadData separately sums active assignments across visible Projects and marks totals >100 as overallocated. This is an aggregate diagnostic, not a per-assignment bound; do not cap aggregate totals at 100.
- Added PMS-DATA-009, DEP-090, XWP-041 and TST-API-006 (NOT_STARTED). No workload rows were read or changed.

## Exact next actions

1. Continue the historical PMS-API-005 mutation-exception inventory and revalidate remaining numeric coercion/Boolean and payload-boundary cases.
2. Reconcile historical PMS-WKR-002 Team Workload identity and cross-project aggregation semantics against the existing workload writer/reader, Project Assignment identity controls, and the new PMS-DATA-009 bound; avoid duplicating the allocation-range issue.
3. Revalidate historical PMS-PROC-001 Procurement arithmetic and PMS-COST-001 financial arithmetic against current writers, UI, readers and exports; verify rounding, explicit totals, quantity/unit-cost consistency and overflow without altering historical values.
4. Continue Documents 139–150 semantic reconciliation for PMS-MTG-001, PMS-ACT-002 and PMS-DECK-001, then typed FK/consumer census and DEC-008/009 page/action reconciliation.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required programme gates and explicit authorization.

## Verified register census after Team Workload numeric audit — 2026-12-13

Fresh register counts: 79 audit findings, 86 component dependencies, 119 relationship entries, 41 cross-work-package dependency groups, 54 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED. TST-API-001 through TST-API-006 remain NOT_STARTED. Latest branch HEAD must be re-fetched at the next session start. Production remains untouched.

## Historical Team Workload identity reconciliation — 2026-12-13

- Retrieved historical Document 150 and revalidated PMS-WKR-002 against current Code.gs. The writer treats Employee_ID as optional free text; apiGetProjectEmployeeDirectory groups by Employee_Name; apiGetProjectReferenceNames groups by Employee_ID; apiGetTeamWorkloadData, apiGetExecutiveDashboardData and PMO threshold digest use Employee_ID-or-Employee_Name fallback. Same-name people can merge; inconsistent IDs can split one person and distort utilization/over-allocation.
- Added PMS-WKR-002, DEP-091, XWP-042 and TST-WKR-001 (NOT_STARTED). Employee_Name remains display-only. Define immutable internal/external resource identity; do not infer Employee_ID equals Users.User_ID. Ambiguous identities must suppress person-level totals rather than be merged. Per-Project Team_Workload.view on every contributing Project remains a DEC-008/009 permission reconciliation requirement.
- Reconciled historical PMS-DATA-009 to the current allocation-range gap (UI 0–200, backend non-negative-only); its current ID is PMS-DATA-009, supported by DEP-090/XWP-041/TST-API-006. This is separate from PMS-WKR-002 identity semantics.
- No live workload or user rows were read; no runtime, TEST or production changes occurred.

## Exact next actions

1. Continue the broader historical PMS-API-005 mutation-exception inventory; classify remaining typed arguments and payload fields by actual writer behavior and side-effect risk.
2. Revalidate historical PMS-PROC-001 and PMS-COST-001 arithmetic against Procurement and Financial writers, UI, reporting and exports; test rounding, explicit totals, quantity/unit-cost consistency, precision and overflow.
3. Reconcile historical PMS-WKR-001 weekly report period/attribution rules and PMS-MTG-001 meeting JSON/type/size rules against current source and Document 83.
4. Reconcile PMS-ACT-002, PMS-DECK-001 and remaining Documents 139–150; continue typed FK/consumer census and DEC-008/009 page/action reconciliation.
5. No runtime/schema changes, migration, database binding, TEST mutation or production changes without required programme gates and explicit authorization.

## Verified register census after Team Workload identity reconciliation — 2026-12-13

Fresh current-branch register counts: 80 audit findings, 87 component dependencies, 119 relationship entries, 42 cross-work-package dependency groups, 55 acceptance scenarios and 771 field dictionary rows (561 VERIFIED_SOURCE_REVIEW, 205 PARTIAL_EVIDENCE, 5 UNCLASSIFIED). WP-01/02/03/05/06 AUDITING; WP-04/07/08 NOT_STARTED. TST-API-001 through TST-API-006 and TST-WKR-001 remain NOT_STARTED. Latest branch HEAD must be re-fetched at the next session start. Production remains untouched.

## API mutation-boundary inventory checkpoint — 2026-12-13

- Revalidated the current Security.gs source on both modernization/control-baseline and audit/repository-review; the Security.gs blob SHA is identical on both branches (f84b6c4c27f0cd1170181066627b4fd3a8723eb2). This confirms the audit branch is not being ignored; the current source artifact inspected is shared by both branches. The authoritative modernization control records remain on modernization/control-baseline.
- The current private PMS_API_ALLOWLIST_ contains 107 endpoints, and API_V2_REQUEST_SCHEMAS_ contains schemas for all 107 private endpoints (plus the two dispatcher-only login/logout entries). No private allowlisted endpoint is missing an argument schema.
- apiDispatchV2() calls validateApiV2Request_() before dispatch. Legacy apiDispatch() and installApiAuthenticationGuards_() direct wrappers do not call that validator; the latter adds authentication only. This is an established common boundary condition, not by itself proof that every bypassed field creates a distinct unsafe mutation.
- Existing PMS-API-006 already records the source-confirmed truthy-Boolean side effects in three archive writers and apiReviewProgressLog; do not duplicate those cases under the broader historical PMS-API-005 review. The current MASTER_AUDIT_REGISTER.csv has no PMS-API-005 row, so retain it as a historical audit work item until the remaining endpoint/field cases are behaviorally classified and mapped to existing findings or a demonstrably distinct finding.
- Static source inspection only. No endpoint was invoked; no TEST or production resource, database binding, Script Property, or stored record was accessed or changed. No runtime code was modified.


## Historical PMS-API-005 mutation-exception classification — 2026-12-13

- Reopened the exact historical finding in `docs/audit/01_FINDINGS_REGISTER.md` on `audit/repository-review`; it is a classification correction, not a new runtime defect. The three named exceptions were rechecked against current source on `modernization/control-baseline`.
- `apiApplyApprovedChangeSet()` in `ChangeSet.gs` delegates to `executeApprovedChangeSetAppsScript_()`, which fingerprints the request, serializes execution through the adapter lock, checks prior Change Set Journal identity/fingerprint/status, returns a replay result for an already Committed journal, and blocks unresolved Prepared/Rollback_Failed or inconsistent prior states for reconciliation. Preserve this domain-level replay protection; do not add generic mutation-ledger handling that conflicts with it.
- `apiToggleUserStatus(userId, setActive, reason)` in `Code.gs` requires an exact Boolean and writes the requested active state (including related assignment/session revocation on deactivation); it is not a toggle-by-inversion command. Keep the explicit set-state contract. Current frontend source includes direct calls, but caller retry behavior has not been runtime-tested.
- `apiSaveProjectWbsDepth(projectId, depth)` in `Code.gs` performs privileged-role and Project existence checks, then returns the fixed two-tier compatibility response without a visible database write. Treat it as a compatibility/no-op endpoint; do not classify it as an ordinary data mutation or remove it until all callers and compatibility requirements are retired.
- Classification disposition: the three historical exceptions are source-confirmed and should be cross-referenced as already-classified behavior, not entered as new findings. Historical PMS-API-005 remains open only for the broader mutation-exception inventory and caller/retry verification; it is not closed by this tranche. No new finding, dependency, acceptance scenario or decision was added.
- Static source review only. No endpoint was invoked, no TEST or production resource was accessed, no runtime code or stored record was changed, and no user-facing behavior was tested.

## Procurement, weekly report and meeting contract audit — 2026-12-13

- Reconciled historical Document 148 against current Code.gs, index.html and Presentation.html. PMS-PROC-001 is confirmed: apiSaveProcurementItem independently accepts explicit Total_Cost, Quantity and Unit_Cost; it derives the total only when blank, while apiGetProcurementFinancialData prefers the explicit stored total. A conflicting explicit total therefore propagates into the project procurement summary. Currency, unit, precision and legitimate adjustment semantics remain unresolved; do not implement a simple equality rule until those semantics are approved. Historical Total_Cost values must remain unchanged pending governed reconciliation.
- Financial Monitoring parity was rechecked. apiSaveFinancialItem validates Budget_Amount, Committed_Amount and Actual_Spend as optional finite non-negative numbers and protects Cost_Category when non-rejected EVM Actual Cost evidence references the Financial_ID. No separate Financial Monitoring arithmetic finding is raised in this tranche. Row-level currency, precision, rounding, blank-value and upper-bound policy remain open; do not infer currency conversion or silently cap committed/actual values at budget.
- Reconciled historical Document 83 and current Code.gs for PMS-WKR-001. apiSaveWeeklyReport requires only one of Reporting_Week or Reporting_Period to be nonblank, stores both as free text, and on every edit replaces Submitted_By and Submission_Date with the current editor/time. Canonical period syntax, date-range/week-year consistency, duplicate/overlap and Project-versus-Module uniqueness remain undefined. Original submission attribution must be separated from update attribution.
- Reconciled historical Document 146 and current Governance.gs for PMS-MTG-001. Meeting create/transition authorization, lifecycle and server actor/time stamping are present and must be preserved. Attendees are capped at 100 strings but have no per-item length/duplicate/identity contract; Agenda_JSON and Decisions_JSON accept generic objects only; narrative and serialized nested payload size/depth are unbounded. Define versioned bounded contracts while retaining external attendees and historical JSON readability.
- Added PMS-PROC-001, PMS-WKR-001 and PMS-MTG-001 to MASTER_AUDIT_REGISTER.csv; added DEP-092 through DEP-094, XWP-043 through XWP-045 and TST-PROC-001, TST-WKR-002 and TST-MTG-001. All three tests remain NOT_STARTED. Existing PMS-API-007 status-enum, PMS-DATA-009 workload-range, PMS-WKR-002 identity and PMS-SEC-008 permission concerns remain distinct; no duplicate finding was created.
- Evidence is current source review only, cross-checked against historical audit documents on audit/repository-review. No runtime endpoints, spreadsheets, TEST/production resources, Script Properties or triggers were accessed or changed. No runtime code or historical records were modified. No new programme decision was required; DEC-001 through DEC-012 remain binding.

## Exact next actions

1. Continue the numeric coercion/overflow and monetary semantic audit across Procurement, Financial Monitoring, EVM, portfolio aggregation, reporting and CSV exports. Keep currency, unit, precision, rounding, blank/missing/invalid and maximum-value semantics separate; do not invent caps or conversions.
2. Continue EVM source-array provenance and typed foreign-key/consumer reconciliation, including Project/Module ancestry and delete/archive references.
3. Continue DEC-008/009 page visibility, per-Project scope and action-gate reconciliation; preserve the Administrator authority boundary and configurable action grants.
4. Reconcile remaining Documents 139–150 findings (including PMS-ACT-002 and PMS-DECK-001) against current writers/readers/callers. Update registers only where distinct source evidence supports it.
5. Keep all new acceptance scenarios NOT_STARTED until an isolated zero-cost TEST environment and explicit TEST authorization are available. No runtime/schema changes, migration, production binding or deployment without programme gates and explicit authorization.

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

## Continuation sequence confirmed — 2026-12-13

The immediate next tranche is the **numeric coercion and overflow audit**, because its first-pass checkpoint is the latest open audit entry and it has explicit unfinished actions below. This is a sequencing decision only; it does not supersede or close the earlier typed foreign-key/consumer reconciliation work.

### Ordered continuation

1. Complete Procurement and Financial Monitoring cross-consumer tracing through Executive Dashboard, PMO snapshots/alerts, EVM links and CSV exports. Record source precision separately from display rounding, identify every writer/reader/aggregation/export path, and verify overflow handling at each boundary.
2. Verify EVM calculated ratio/forecast finiteness under extreme but finite input values, and reconcile EV/Actual Cost source-array member provenance against PMS-SCH-022 and historical audit Document 145. Determine whether any confirmed gap is distinct or already covered; do not duplicate findings.
3. Reconcile Project currency inheritance and currency consistency across Financial Monitoring, Procurement, EVM and PMO before proposing conversion, aggregation or maximum-value rules. Do not invent currency conversion or monetary caps.
4. Resume the outstanding typed foreign-key and consumer reconciliation: relationship-by-relationship writer, reader, validator, UI/report/export and initialization coverage; then continue table-specific field type/requiredness and core/ancillary field semantics.
5. Continue DEC-008/009 permission page visibility, independent Project scope and action-gate reconciliation after the data-contract tranche, preserving the trusted Administrator boundary and configurable grants for ordinary roles.
6. Preserve the five currently UNCLASSIFIED dictionary fields until direct source evidence supports classification: System_Settings.Setting_Key, System_Settings.Setting_Value, Quality_NCR.Containment_Status, Quality_NCR.Root_Cause and Quality_NCR.Disposition.

### Control and reporting requirements

- Keep the existing finding/dependency/test IDs where they already cover the behavior; add or amend register entries only when distinct source evidence justifies it.
- Update MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv and TEST_AND_ACCEPTANCE_REGISTER.csv only when the audit establishes a concrete change. Keep all acceptance tests NOT_STARTED unless authorized TEST execution occurs.
- After each material tranche, reconcile SESSION_HANDOFF.md, MASTER_CONTROL.md and WORK_PACKAGE_STATUS.md as appropriate, and verify committed file contents.
- Static source review only unless separately authorized. No production data access, runtime mutation, schema change, migration, TEST execution or deployment is authorized.
- Work package states remain unchanged; audit sequencing does not imply implementation readiness or closure.

## Numeric cross-consumer source trace — 2026-12-13

Created NUMERIC_COERCION_OVERFLOW_AUDIT.md and indexed it in MASTER_CONTROL.md. This is a partial static-source tranche; no endpoint, Apps Script test, spreadsheet row, Script Property or production resource was accessed.

### Confirmed source trace
- Procurement: apiSaveProcurementItem validates finite non-negative inputs but its blank-Total_Cost multiplication has no explicit finite-product guard; explicit Total_Cost is not reconciled to Quantity × Unit_Cost. apiGetProcurementFinancialData checks fallback line-product finiteness but does not guard the aggregate reduce result before rounding. Both remain within existing PMS-PROC-001; do not duplicate.
- Financial Monitoring: sumNullableNonNegativeField_ rejects invalid inputs and non-finite running totals. This is used by the project view and Executive Dashboard/portfolio totals. Selected project burn-ratio calculations do not explicitly guard the calculated result; apiGetAlertThresholdsData does guard variance and raw burn finiteness.
- Executive/PMO: Executive Dashboard project totals use the fail-closed sum helper and portfolio totals require one consistent nonblank Project.Currency. computePhase19CurrentMetrics_ derives snapshot financial metrics from Executive Dashboard output and rejects non-finite values; apiCapturePmoSnapshot stores those metrics. PMO alert burn calculations have their own finite guard. PMO snapshots do not persist Procurement monetary totals or EVM ratios/forecasts.
- EVM: evmMoney_ rejects non-finite/negative inputs; EV/Actual Cost and controls must match the approved baseline Currency_Code. The calculation path accumulates cumulative PV/EV/AC and calculates SPI/CPI/EAC/ETC/VAC without an explicit finite-result guard before constructing the snapshot. The latest-snapshot reader validates stored amount finiteness and recomputes metrics, but this does not replace writer-side validation. PMS-SCH-022 remains the separate member-level provenance gap for both immutable source-ID arrays.
- Currency: Financial_Monitoring and Procurement_Logistics have no row-level Currency_Code fields in the manifest. EVM records do. The EVM baseline writer validates ISO code syntax but the reviewed path does not compare it to Project.Currency. Financial_ID links to EVM Actual Cost enforce Project ownership/category matching; the EVM Actual_Cost_Amount is separately supplied, not derived from Financial_Monitoring.Actual_Spend.
- CSV/display: Procurement, Financial and EVM CSV exports serialize raw source rows through convertRecordsToCsv_ without display rounding. UI monetary formatters display two decimal places. Executive Dashboard/PMO snapshot totals are rounded to two decimals before their response/snapshot boundary; this is display/persisted-snapshot rounding, not proof that source fields are stored at two-decimal precision.

### Disposition
- No new finding or test ID added in this partial pass. PMS-PROC-001 and PMS-SCH-022 remain the existing governing records. TST-PROC-001 and TST-REF-012 remain NOT_STARTED; no tests were executed.
- Numeric policy remains open: currency inheritance, quantity/unit semantics, precision, rounding, adjustment, blank/missing/invalid handling and numeric bounds must be defined before implementation. No arbitrary caps, currency conversions or committed/actual <= budget rule.
- Work package states and implementation/TEST/production gates are unchanged.

### Exact next actions
1. Complete extreme finite-value analysis and offline synthetic acceptance coverage for Procurement product/aggregate overflow, Financial burn ratios, EVM cumulative sums and SPI/CPI/EAC/ETC/VAC result finiteness. Determine whether any gap merits a distinct finding after checking existing PMS-PROC-001 and PMS-SCH-022 scope.
2. Reconcile Project.Currency against EVM baseline Currency_Code and the implicit currency basis of Financial/Procurement records; document the required business decision without assuming conversion.
3. Finish numeric tranche documentation/register reconciliation, then resume the typed foreign-key/consumer census relationship-by-relationship, followed by table-specific field semantics and DEC-008/009 page/action-gate checks.
4. Preserve the five UNCLASSIFIED fields: System_Settings.Setting_Key, System_Settings.Setting_Value, Quality_NCR.Containment_Status, Quality_NCR.Root_Cause and Quality_NCR.Disposition.

## Numeric extreme-value analysis — 2026-12-13

Extended NUMERIC_COERCION_OVERFLOW_AUDIT.md with locally evaluated JavaScript IEEE-754 counterexamples. Finite non-negative operands can produce Infinity for Procurement quantity × unit cost, procurement aggregate, Financial burn percentage, EVM SPI, EVM EAC and cumulative Actual Cost. This is mathematical boundary analysis only; no Apps Script endpoint or application test was executed, and Google Sheets persistence behavior remains unverified.

Additional source note: Security.gs declares nested EVM amount fields as type number in API v2 object schemas, while evmMoney_ itself converts with Number(value) and exact-empty checks; whitespace-only text converts to zero if it reaches the helper. The direct authenticated RPC wrapper does not apply the v2 request schema. Track this within the existing API mutation-boundary reconciliation; do not create a duplicate finding before full route adjudication.

Numeric status remains PARTIAL. No finding or test ID was added. PMS-PROC-001 and PMS-SCH-022 remain the governing findings; TST-PROC-001 and TST-REF-012 remain NOT_STARTED. Next: complete currency inheritance/Project currency consistency analysis and define offline acceptance vectors for source precision, overflow and read-back; then resume typed FK reconciliation. The five unclassified dictionary fields remain unchanged.

## Numeric audit finding and register reconciliation — 2026-12-13

After the continued extreme-value review, the Financial Monitoring/EVM derived-result finiteness gap was confirmed as distinct from Procurement line arithmetic and EVM source-array provenance. Added **PMS-NUM-001** (MEDIUM, OPEN), **DEP-095**, **XWP-046** and **TST-NUM-001** (NOT_STARTED).

- PMS-NUM-001 covers Financial Monitoring burn-ratio and EVM cumulative/ratio/forecast result finiteness where finite accepted inputs can produce non-finite results and selected writer/project-view paths lack a finite-result guard.
- PMS-PROC-001 remains responsible for Procurement product/aggregate overflow, explicit Total_Cost mismatch and consumer parity. No duplicate finding was added.
- PMS-SCH-022 remains responsible for EV and Actual Cost source-array member-by-member provenance. TST-REF-012 remains NOT_STARTED.
- TST-NUM-001 is an offline/isolated-TEST acceptance scenario for finite extremes, overflow/underflow, cumulative totals, ratios/forecasts and cross-consumer behavior. It has not been executed.
- Project.Currency versus EVM baseline Currency_Code remains unresolved as a business contract. Financial/Procurement tables have no row-level Currency_Code. No currency conversion, arbitrary cap or committed/actual <= budget rule is assumed.

Register census after reconciliation: **87 findings, 94 component dependencies, 119 relationship entries, 49 cross-work-package groups, 62 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED)**. WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED. No application tests, implementation, migration, database access or production action occurred.

### Exact next actions
1. Finish the currency-basis source crosswalk and document the unresolved Project.Currency/EVM baseline decision point without inventing a conversion or inheritance rule.
2. Reconcile numeric test coverage: TST-PROC-001, TST-NUM-001 and TST-REF-012. Keep all NOT_STARTED until an isolated zero-cost TEST environment and explicit TEST authorization exist.
3. Close the numeric audit documentation/register reconciliation, then resume the outstanding typed FK/consumer census relationship-by-relationship; continue table-specific field types/requiredness and DEC-008/009 page/action-gate checks.
4. Preserve the five UNCLASSIFIED dictionary fields: System_Settings.Setting_Key, System_Settings.Setting_Value, Quality_NCR.Containment_Status, Quality_NCR.Root_Cause and Quality_NCR.Disposition.

## Numeric audit static tranche completed — 2026-12-13

Completed the source cross-consumer trace and Project currency crosswalk in NUMERIC_COERCION_OVERFLOW_AUDIT.md. Project create defaults Currency to USD and update accepts it without ISO-code validation; portfolio aggregation requires a common nonblank Project.Currency; Financial_Monitoring and Procurement_Logistics have no row-level Currency_Code; EVM baseline requires a three-letter code and enforces internal EV/AC/control consistency but the reviewed path does not require equality with Project.Currency. DECISION_LOG.md contains no binding Project-vs-EVM currency equality rule. This is a business policy decision, not a license to assume conversion or inheritance.

Numeric static audit records are now reconciled: PMS-PROC-001 / DEP-092 / XWP-043 / TST-PROC-001 cover Procurement arithmetic; PMS-NUM-001 / DEP-095 / XWP-046 / TST-NUM-001 cover Financial/EVM derived-result finiteness; PMS-SCH-022 / DEP-052 / XWP-010/XWP-011 / TST-REF-012 cover EVM source-array provenance. All tests remain NOT_STARTED. Numeric source review is complete for this tranche; no Apps Script or TEST execution was performed.

**Next workstream: resume typed foreign-key and consumer reconciliation.** Start from RELATIONSHIP_REGISTER.csv and reconcile each relationship against actual table headers, writers/imports, validators, readers, archive/delete guards, UI, reports/exports, initializer and tests. Keep the field dictionary's five UNCLASSIFIED fields untouched. Preserve current register counts: 87 findings, 94 dependencies, 119 relationship entries, 49 cross-WP groups, 62 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED). WP-01/02/03/05/06 remain AUDITING; WP-04/07/08 remain NOT_STARTED.

## Typed FK reconciliation checkpoint — Sub-Task assignee — 2026-12-13

Continued from RELATIONSHIP_REGISTER.csv. Reconciled Tasks.Assigned_To_User_ID and Tasks.Assigned_To_Email across Code.gs apiSaveTask/normalizeExecutionChildPayload_/preserveExecutionFields_, index.html handleSaveExecutionChild_ edit/create payload, and assertUserDeletionHasNoGovernedReferences_. Confirmed a concrete update-time loss: UI omits User_ID; apiSaveTask nevertheless creates an own normalized property with undefined, writes blank, and prevents preserveExecutionFields_ from retaining the existing ID. An ordinary edit can silently clear the stable User FK.

Disposition: expanded existing PMS-SCH-027 and DEP-060; retained PMS-GOV-004 for missing same-Project active-user validation; updated RELATIONSHIP_REGISTER.csv, XWP-012 and QUALITY_AND_EXECUTION_RELATIONSHIP_AUDIT.md; added TST-REF-013 (NOT_STARTED). No duplicate finding was added. No code/data change or test execution occurred.

Register census: **87 findings, 94 component dependencies, 119 relationship entries, 49 cross-WP groups, 63 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED)**. Work package states unchanged.

### Next typed FK audit target
Continue the relationship-by-relationship pass with the polymorphic Unified_Actions.Source_Module + Source_Record_ID reference. Reconcile its allowlisted source table/key mapping, Project/active-row validation, all writer/update paths, readers, UI, archive/delete guards, reports/exports, import preflight and tests. Do not assume that writer validation alone establishes complete consumer integrity.

## Typed FK reconciliation checkpoint — Unified Action source reference — 2026-12-13

Reconciled Unified_Actions.Source_Module + Source_Record_ID across Governance.gs assertUnifiedActionSource_/apiUpsertUnifiedAction, Code.gs unifiedActionSourceModuleForRecord_/apiDeleteProjectControlRecord/apiDeleteWeeklyReport/apiDeleteWbsRecord, ChangeSet.gs changeSetHasUnifiedActionReference_, Governance.gs apiGetGovernanceData, index.html Action Register projection and apiExportScopedDatasetCsv.

Confirmed writer-side allowlist/table-key resolution, exact-one-match ambiguity rejection, same-Project ownership and non-archived-source check. Source deletion guards map the same supported source types and block referenced deletion. No writer/delete-guard FK defect was added. The consumer gap is that apiGetGovernanceData returns Source_Record_ID but the Action Register UI omits it; no Unified_Actions CSV export is currently supported. Added PMS-GOV-009, DEP-096, XWP-047 and TST-GOV-006 (NOT_STARTED); updated RELATIONSHIP_REGISTER.csv and created/indexed UNIFIED_ACTION_SOURCE_RELATIONSHIP_AUDIT.md.

Register census: **88 findings, 95 component dependencies, 119 relationship entries, 50 cross-WP groups, 64 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED)**. Work package states unchanged. No code, data, import, test or production action occurred.

### Next typed FK audit target
Continue with Project_Calendar_Assignments.Calendar_ID + Calendar_Version and Supersedes_Assignment_ID. Reconcile catalog version identity/hash, historical assignment-chain validation (including non-latest rows), assignment writer/reader, project calendar consumers, archive/delete protections, template/import paths and acceptance tests under existing PMS-SCH-026. Do not reopen the already documented schema contract or mutate historical assignments.

## Typed FK reconciliation checkpoint — Project Calendar assignment history — 2026-12-13

Revalidated Project_Calendar_Assignments.Calendar_ID + Calendar_Version and Supersedes_Assignment_ID across Database.gs create/assign/history/read paths, Code.gs API/export and baseline snapshot consumers, Security.gs endpoint contracts, index.html and Presentation.html. Existing PMS-SCH-026 / DEP-059 / TST-REF-009 remain authoritative; no new finding was added.

Confirmed: assignment writer validates the selected catalog version/hash and appends a sequential same-Project supersession row, but passes only target-Project assignments to validateProjectCalendarAssignmentHistory_. Reader passes the full table and checks global Calendar_Assignment_ID uniqueness, but validates catalog Calendar_ID+Version and hash only for the latest assignment. Earlier historical catalog references remain unverified. TST-REF-009 was expanded to explicitly cover pre-existing global duplicate IDs across Projects, all historical catalog references, hash mismatch and supersession/version sequence; it remains NOT_STARTED.

Both index.html and Presentation.html expose the same calendar setup flow. The UI shows it only to ctx.isAdmin, while apiAssignProjectCalendar checks WBS_Schedule edit plus Project assignment; global calendar version creation requires trusted Administrator. This permission-gate mismatch is recorded for later DEC-008/009 reconciliation, not changed in this WP-03 pass. Corrected the calendar audit's PMS-SCH-027 typo to PMS-SCH-026; updated PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md, RELATIONSHIP_REGISTER.csv and USER_AND_CALENDAR_REFERENCE_AUDIT.md.

Register census unchanged: **88 findings, 95 component dependencies, 119 relationship entries, 50 cross-WP groups, 64 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED)**. No runtime or data changes; no test execution.

### Next typed FK audit target
Continue with Project_Baselines.Snapshot_JSON and its embedded hierarchy/dependency/calendar references under PMS-SCH-029. Trace snapshot writer, approval/change-request validator, latest-baseline readers, Gantt/UI/report/export consumers, import preflight and historical immutability. Distinguish schemaVersion 3's full writer structure from the narrower approval validator; do not regenerate or rewrite historical snapshots.

## Typed FK reconciliation checkpoint — Project Baselines snapshot — 2026-12-13

Reconciled Project_Baselines.Snapshot_JSON under PMS-SCH-029 across Code.gs buildProjectBaselineSnapshotUnderLock_, Governance.gs assertChangeApprovalBaselineSnapshot_/getApprovedProjectBaselines_/apiTransitionChangeRequest, ChangeSet.gs baseline validation, Code.gs Gantt and Project Controls/portfolio readers, index.html and Presentation.html Gantt overlay, and scoped schedule CSV export.

Confirmed: schemaVersion 3 writer emits mainWbs, activities, subActivities, tasks, dependencies and scheduleCalendar, with Project-filtered rows. Approval/history validator requires only mainWbs, activities and dependencies plus calendar state and does not verify embedded row Project_ID. Gantt returns raw snapshots and UI treats missing arrays as empty; Project Controls/portfolio buildAppsScriptBaselineSummary_ requires only activities and treats missing subActivities/tasks as empty, without checking schemaVersion or embedded Project_ID. Schedule CSV exports raw Snapshot_JSON. Expanded PMS-SCH-029 / DEP-066 / XWP-017 / TST-SCH-004 and RELATIONSHIP_REGISTER.csv; added consumer trace to PROJECT_CONTROLS_AND_BASELINE_AUDIT.md. No new finding was added. TST-SCH-004 remains NOT_STARTED; historical snapshots were not changed.

Register census unchanged: **88 findings, 95 component dependencies, 119 relationship entries, 50 cross-WP groups, 64 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED)**. No runtime/data/test/import/production action occurred.

### Next typed FK audit target
Continue with Change_Requests.Supporting_Document_IDs_JSON and Document_Register.Supersedes_Document_Record_ID. Reconcile evidence-ID JSON parsing, same-Project Approved document checks, duplicate/missing/malformed IDs, writer and transition paths, document deletion/revision supersession, UI entry, reports/exports and import preflight. Keep the immutable document revision chain and historical evidence intact.

## Typed FK reconciliation checkpoint — Change Request evidence and Document revision chain — 2026-12-13

Completed the next relationship tranche for Change_Requests.Supporting_Document_IDs_JSON and Document_Register.Supersedes_Document_Record_ID.

Source evidence:
- Governance.gs assertGovernanceDocumentEvidence_ validates an array, normalizes members with governanceText_ (which String-coerces before trimming), rejects duplicate normalized IDs, requires exactly one Document_Register match, verifies same-Project ownership and Approved status, and returns IDs for JSON serialization.
- Security.gs effective API_V2_OBJECT_SCHEMAS_.apiSaveChangeRequest accepts canonical Supporting_Document_IDs_JSON and alias supportingDocumentIds as arrays. Governance.gs apiSaveChangeRequest reads only input.supportingDocumentIds. A canonical-only caller therefore passes v2 array validation but the writer serializes an empty evidence list. This extends existing PMS-API-001 / DEP-086 / XWP-037 / TST-API-002; no duplicate API finding was created.
- index.html Change Management create form submits Title, Rationale and Impact_Assessment_JSON only; no evidence IDs are collected or sent. The Change Requests table projection omits Supporting_Document_IDs_JSON. apiGetGovernanceData returns raw Project-scoped rows and applies Change_Management view permission, but no dedicated Change Request or Document Control CSV export key exists.
- apiTransitionChangeRequest validates baseline and approval conditions but does not parse/revalidate the stored Supporting_Document_IDs_JSON before Submitted or Approved. The shared validator has no explicit array item-count, ID-length or serialized-size bound and does not require each member to be a string before coercion.
- Code.gs assertDocumentRecordDeleteSafe_ scans Change Request evidence and all other registered evidence JSON fields; malformed JSON fails closed. It also checks Document_Register.Supersedes_Document_Record_ID references and rejects deletion of referenced documents. The generic governed delete path additionally blocks permanent deletion of Approved document revisions.
- Governance.gs apiCreateDocumentRevision requires the previous latest revision to be Approved and the new Revision to equal maxRevision+1; it points the new row at the selected latest Approved Document_Record_ID. It does not validate all prior revisions for unique revision numbers, gaps, exact predecessor cardinality or a valid complete same-Project/same-Document_Number supersession chain before appending. The UI document list omits Supersedes_Document_Record_ID. ChangeSet.gs blocks generic changes to revision/status/supersession fields, preserving the dedicated workflow as the only reviewed writer.

Disposition:
- Expanded PMS-SCH-024 to cover complete historical Document revision-chain validation; updated DEP-055, XWP-011 and TST-REF-002.
- Expanded PMS-API-001 and TST-API-002 for canonical/lower-camel supporting-document field parity and persistence.
- Added PMS-GOV-010, DEP-097, XWP-048 and TST-GOV-007 for Change Request evidence lifecycle/UI traceability and transition revalidation.
- Expanded TST-REF-003 for Document evidence JSON and full supersession-chain import preflight.
- Updated RELATIONSHIP_REGISTER.csv, JSON_REFERENCE_AUDIT.md and DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md.
- No duplicate finding was added for document revision chain because its relationship/acceptance scope is carried under PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002. Existing deletion guards and immutable Approved revision behavior are preserved.

Current register census (CSV record count, excluding header): 86 findings, 93 dependencies, 119 relationships, 48 cross-WP groups, 62 acceptance scenarios, 771 dictionary rows (5 UNCLASSIFIED). Earlier inconsistent census figures in prior checkpoint notes are superseded by this re-fetched count. All tests remain NOT_STARTED. No runtime code, database, spreadsheet, import, TEST or production resource was accessed or changed.

### Next typed FK audit target
Continue with EVM_Cost_Baselines.Source_Change_Request_ID and Supersedes_Cost_Baseline_ID, then trace EVM_Earned_Value_Evidence.Source_Acceptance_ID and the linked EVM baseline/evidence/cost/period-control references. Reconcile exact-one and same-Project matching, approved Change Request semantics, revision succession, unique source use, writer/review/reader, deletion guards, API/UI, exports and import preflight. Preserve historical EVM ledgers and immutable snapshots; extend existing EVM and cross-ledger findings rather than creating duplicates.

## Typed FK reconciliation checkpoint — EVM baseline and Quality Acceptance references — 2026-12-13

Reconciled EVM_Cost_Baselines.Source_Change_Request_ID and Supersedes_Cost_Baseline_ID, EVM_Earned_Value_Evidence.Cost_Baseline_ID and Source_Acceptance_ID.

Confirmed: Source_Change_Request_ID is checked through an exact-one global lookup, same-Project ownership, Approved status, parsed cost-impact assessment (cost.affected=true and nonblank summary), and one-approved-baseline-per-Change-Request rule. Revised baselines require the source Change Request and approval rechecks it. Change Request deletion is blocked while referenced.

Baseline succession: latest approved reader enforces revisions 1..N and verifies the latest definition hash. Creation derives Supersedes_Cost_Baseline_ID from the latest approved row; approval checks immediate predecessor and revision+1. It does not validate every prior approved supersession link/hash, and the initial-baseline branch checks revision=1 without explicitly requiring a blank predecessor.

Source_Acceptance_ID: writer and review resolve exactly one same-Project Acceptance, require Accepted status and matching execution ancestry. Creation prevents duplicate non-Rejected evidence links per Project/baseline/revision/Acceptance; review does not repeat that uniqueness check, leaving imported duplicate Submitted rows dependent on import preflight. Quality Acceptance is undeletable through the governed delete path.

apiGetEvmProjectData returns Project-scoped raw ledger rows after within-Project primary-ID checks; it does not resolve all typed references on read. Project Controls uses the latest cumulative EVM period reader. The clients expose EVM summary and raw five-table EVM CSV export but no direct EVM baseline/evidence create/review form. EVM CSV preserves the source and supersession fields. Import row-level validation remains under PMS-MIG-002.

Disposition: expanded PMS-SCH-024, DEP-055, XWP-011, TST-REF-002 and TST-REF-003; no new finding or dependency. PMS-SCH-022 continues to govern immutable EV/Actual Cost snapshot source-array member provenance. All tests remain NOT_STARTED; no application endpoint, data, import, TEST or production resource was accessed or changed.

Register census unchanged: 86 findings, 93 component dependencies, 119 relationships, 48 cross-WP groups, 62 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED). Earlier inconsistent handoff census values remain superseded by the re-fetched register counts.

### Next typed FK audit target
Continue with EVM_Actual_Costs.Source_Financial_ID and EVM_Period_Controls.Evidence_Document_IDs_JSON, then verify EVM_Period_Controls and EVM_Period_Snapshots readers/writers, source uniqueness, document evidence, deletion protection, cumulative provenance, UI/CSV and import preflight. Preserve immutable period snapshots and historical Actual Cost/source records; extend PMS-SCH-022/PMS-SCH-024 and existing EVM tests rather than creating duplicate findings.

## Typed FK reconciliation checkpoint — EVM Actual Cost source and period-control evidence — 2026-12-13

Reconciled EVM_Actual_Costs.Source_Financial_ID, EVM_Period_Controls.Evidence_Document_IDs_JSON, EVM_Period_Controls.Cost_Baseline_ID and EVM_Period_Snapshots.Cost_Baseline_ID.

Source_Financial_ID is optional. Creation and review require an exact-one same-Project Financial item and matching Cost_Category. Creation prevents a duplicate non-Rejected source link per baseline revision. Period-control approval and EVM calculation call evmAssertFinancialSourceLinks_, which validates every non-Rejected row for Project/baseline/revision scope, unique source use, exact-one Financial_ID and category parity. Financial category changes and deletion are blocked while referenced.

EVM_Period_Controls.Evidence_Document_IDs_JSON is validated at submission as optional unique same-Project Approved document IDs; evidence is required when EV or AC totals are positive. Period-control approval does not reparse/revalidate the stored JSON. The document deletion guard scans this field and fails closed on malformed JSON or matching references. This is an import/legacy integrity gap; do not weaken the deletion guard.

Period controls bind to the latest approved baseline and approval rechecks ID/revision, dates and currency. EVM period snapshots derive the baseline ID/revision; latest reader filters to the current approved baseline and validates period/currency/amounts. Snapshot source-array member provenance remains under PMS-SCH-022 / TST-REF-012. The API reader returns raw Project-scoped ledgers; UI exposes EVM summary and raw CSV export but no direct EVM transaction form.

Disposition: expanded PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002 / TST-REF-003; updated RELATIONSHIP_REGISTER.csv, JSON_REFERENCE_AUDIT.md and EVM_AND_PMO_REPORTING_AUDIT.md. No new finding/dependency. All tests remain NOT_STARTED; no runtime/data/import/TEST/production action occurred.

Register census unchanged: 86 findings, 93 component dependencies, 119 relationships, 48 cross-WP groups, 62 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED).

### Next typed FK audit target
Continue the remaining PMO snapshot and audit provenance relationships in RELATIONSHIP_REGISTER.csv, starting with PMO_Snapshots.Project_ID and its source/completeness metadata, then Audit_Logs and API_Request_Ledger actor/record references. Keep the explicit authorization requirement for any historical PMO_Snapshots/Audit_Logs row review; continue static source/manifest/consumer audit only until that authorization is granted. Preserve immutable PMO snapshots and audit history; extend existing PMS-REP-006, PMS-SEC-010 and PMS-SCH-028 records rather than creating duplicates.

## PMO snapshot and audit-provenance source review — 2026-12-13

Static source review revalidated the PMO snapshot and audit identity relationships without reading historical rows.

- PMO_Snapshots is a 13-field MANIFEST_AUXILIARY table, excluded from the 44 DB_CONFIG.TABS keys but included in initializer/import/template paths. PHASE19_HEADERS_ duplicates the manifest header contract; ensurePhase19Sheet_ does not validate exact headers on an existing populated sheet (existing PMS-SCH-002/DEP-076/XWP-027).
- Project_ID is either a real Project_ID or PORTFOLIO sentinel. Trusted Administrator is required to capture global snapshots, but archive reads expose PORTFOLIO/blank snapshots to privileged management readers without global-viewer authorization (PMS-SEC-010). Snapshot rows do not store contributor Project IDs, scope-definition version or source-read completeness state (PMS-REP-006/007/008/009). readPhase19RowsSafe_ returns [] for missing/read-error and archive reader still returns success (PMS-REP-005).
- PMO capture Audit_Logs event uses Module_Name=PMO_Snapshots, Action=CAPTURE_SNAPSHOT and Record_ID=Project_ID or PORTFOLIO; Updated_Value contains the complete snapshot including Snapshot_ID. Audit_Logs has no Project_ID column; User_Email is event-time text; Record_ID is contextual with Module_Name/Action, not a universal FK. Historical snapshot corroboration requires read-only parsing of Updated_Value and matching the embedded Snapshot_ID.
- API_Request_Ledger.Actor_ID stores lowercased User_ID when available or email fallback, not a stable uniform Users FK. Project_ID is endpoint-derived and may be blank for global operations. Scope_Key hashes actor, endpoint, project and idempotency key. Existing replay lookup checks Scope_Key and Payload_Fingerprint but does not recompute the stored digest from stored identity fields. This extends PMS-SCH-028/DEP-058/XWP-013/TST-REF-007/TST-AUD-001.
- New security finding PMS-SEC-013: a completed idempotent request is returned from Response_JSON before current Project assignment and module/action permission are rechecked. A still-authenticated actor whose access was revoked can replay a cached response during retention. Added DEP-098, XWP-049 and TST-SEC-008. Do not re-execute the mutation on replay; future remediation must reauthorize current access before returning cached content.
- Import replaces Audit_Logs from the source plan but excludes/preserves the target API_Request_Ledger and invalidates completed responses. Migration design must explicitly disposition target/source audit histories; backup supports rollback but does not merge them.

No live PMO_Snapshots, Audit_Logs, Users, Project_Assignments or API_Request_Ledger rows were read. No endpoint, account, permission, trigger or Script Property was accessed or changed. No TEST or production action occurred.

### Current register census
87 findings, 94 dependencies, 122 relationships, 49 cross-WP groups, 63 acceptance scenarios, 771 dictionary fields (5 UNCLASSIFIED). Earlier inconsistent checkpoint counts are superseded by the current re-fetched register record counts.

### Next action and authorization boundary
Continue static source/manifest/consumer review of remaining Audit_Logs and API_Request_Ledger contracts. A separate read-only historical-evidence reconciliation of PMO_Snapshots and Audit_Logs is still not authorized; do not inspect those live rows until the user explicitly authorizes that specific read-only review.

## Audit log consumer field-parity checkpoint — 2026-12-14

Re-established the authoritative branch and re-read MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, this handoff, MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv from `modernization/control-baseline`.

### Completed static source reconciliation

- Reconciled the ten-field Audit_Logs manifest schema with `Security.gs writeAuditLog_()`, `Code.gs apiGetExecutiveDashboardData()` / `safePhase11Records_()`, and the audit-tab renderers in both `index.html` and `Presentation.html`.
- Confirmed the writer persists `Module_Name` and `Reason_For_Change`, while both renderers read `Entity` / `Table_Name` / `Module` and `Summary` / `Details` / `Notes`. Canonical writer-generated rows consequently show a dash in the module/entity and summary columns.
- Added **PMS-REP-010**, **DEP-099**, **XWP-050** and **TST-REP-009**. The test remains `NOT_STARTED`.
- Reconfirmed existing controls/findings: PMS-SCH-028 covers actor and contextual Record_ID semantics plus Scope_Key integrity; PMS-SEC-013 covers current-authorization bypass on completed idempotent replay; PMS-REP-006 covers safe-reader failure-state masking. These were extended by source cross-reference only; no duplicate findings were added.
- `Audit_Logs` remains Administrator-only in the current role/page gate. Its rows have no Project_ID; Record_ID remains contextual with Module_Name/Action. Do not interpret it as a universal FK or infer project ownership from Record_ID alone.
- `API_Request_Ledger` is a 13-field technical idempotency ledger with a 90-day retention period, 40,000-character response limit and cleanup batches of up to 20 expired COMPLETED/RESET_INVALIDATED rows. The dispatcher reserves and verifies IN_PROGRESS rows, verifies COMPLETED and INDETERMINATE after-images, blocks conflicting/in-progress retries and treats oversized responses as INDETERMINATE. Missing/duplicate Request_ID or Scope_Key values fail closed. The completed-response branch still returns Response_JSON before current endpoint permission/Project assignment reauthorization (PMS-SEC-013). Scope_Key is matched but not recomputed from stored identity fields (PMS-SCH-028).
- Audit_Logs source code, manifest and both HTML consumers were reviewed statically. API_Request_Ledger has no user-facing UI/report/export reader in either HTML template; its reviewed consumers are the API dispatcher and reset/import controls. No historical rows were inspected.

### Repository branch reconciliation

- Active control branch: `modernization/control-baseline`.
- `audit/repository-review` is retained as a separate historical review branch. Its comparison with the control baseline is divergent and contains documentation-only differences under `docs/audit/`; no application source-file differences appeared in the comparison. Reconcile findings selectively; do not merge wholesale.

### Current register census and programme status

**88 findings; 95 component dependencies; 122 relationships; 50 cross-WP groups; 64 acceptance scenarios; 771 dictionary fields (5 UNCLASSIFIED).**

WP-01/02/03/05/06 remain `AUDITING`; WP-04/07/08 remain `NOT_STARTED`. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. The programme is not ready for implementation or deployment.

### Exact next actions

1. **API_Request_Ledger lifecycle static pass is complete.** Reservation, completion, indeterminate recovery, 90-day retention, 40,000-character response limit, 20-row cleanup batches, reset/import preservation and the absence of a user-facing ledger reader were reconciled. No new finding was added beyond PMS-SCH-028 / PMS-SEC-013. Do not repeat this pass without new evidence.
2. Continue the numeric contract and overflow review under PMS-PROC-001 / PMS-NUM-001, keeping EVM source-array member provenance under PMS-SCH-022 / TST-REF-012. Do not invent monetary caps, currency conversion or precision rules.
3. Continue DEC-008/009 permission page/action-gate reconciliation and retain the five unclassified dictionary fields until evidence supports classification.

### Safety boundary

Static source review only. No application endpoint was invoked; no historical Audit_Logs, PMO_Snapshots, API_Request_Ledger, Users or Project_Assignments rows were read; no Script Properties, live bindings, TEST spreadsheet or production resources were accessed or changed. No application code, schema, migration, deployment or runtime test was performed. Production remains untouched and unauthorized.

## Numeric integrity and EVM provenance continuation — 2026-12-14

Continued the static numeric source review under PMS-PROC-001 / PMS-NUM-001 and rechecked EVM source-array provenance under PMS-SCH-022 / TST-REF-012. Procurement writer, project summary, UI formatting, Executive Dashboard, PMO alert and CSV export paths have now been reconciled.

### New source evidence within existing findings

- In `apiCalculateEvmPeriod()`, each approved Actual Cost period total is compared with its finite period-control declaration. The function then accumulates the period totals into cumulative `ac` without checking `Number.isFinite(ac)`.
- Two or more individually finite, approved period totals can therefore produce cumulative `Infinity`. The function proceeds to calculate CPI/EAC/ETC/VAC and Cost_Variance and builds the snapshot record without a writer-side finite-result guard. The latest-snapshot reader rejects non-finite BAC/PV/EV/AC only after the write boundary.
- No rule currently caps Actual Cost at BAC; do not invent one. The finding concerns arithmetic overflow and finite-result integrity, not a business cap.
- Extended PMS-NUM-001, DEP-095 and TST-NUM-001. The test remains `NOT_STARTED`; no new finding/dependency was created.
- Reconfirmed PMS-SCH-022: the snapshot writer records both cumulative EV evidence and Actual Cost ID arrays, while the latest-snapshot reader parses only the EV array and reconciles neither array member-by-member against source ledgers. This remains an immutable provenance requirement under TST-REF-012; no duplicate finding was created.
- `evmNormalizePeriods_()` rejects an overflowing planned-value sum through its finite-BAC equality comparison; the new cumulative overflow observation is specifically the cross-period Actual Cost accumulator.
- Procurement save-time multiplication lacks a finite-product guard; project summary aggregation lacks a running-sum finite guard. Both templates suppress non-finite display values, while CSV exports raw rows and do not reconcile the derived summary. Existing PMS-PROC-001 / DEP-092 / TST-PROC-001 were extended; no duplicate finding was created.

### Exact next actions

1. Continue the DEC-008/009 permission page and action-gate reconciliation already identified in the handoff. Do not repeat the completed permission-storage design review.
2. Preserve the five unclassified dictionary fields. Keep EVM currency inheritance/conversion and numeric precision/bounds as unresolved policy questions; do not invent caps or currency conversion.
3. Continue EVM source-array provenance only as part of PMS-SCH-022 / TST-REF-012; do not recalculate historical snapshots or inspect live historical rows.

### Evidence and safety boundary

Static source review only, using current `modernization/control-baseline` source. No endpoint was invoked; no spreadsheet rows, historical EVM snapshots, PMO_Snapshots, Audit_Logs, Script Properties, TEST bindings or production resources were accessed. No runtime test, code change, schema change, migration, deployment or production action occurred. All affected tests remain `NOT_STARTED`.

## DEC-008/009 page and action-gate source reconciliation — 2026-12-14

Revalidated the current permission matrix and both UI templates without repeating the completed permission-storage design review.

- `getEffectiveRolePermissions_()` still ANDs configured Can_* flags with `getRolePermissionCeiling_()`; missing rows inherit the ceiling and the additive seed fills blank flags from it. This revalidates PMS-SEC-001 / PMS-SEC-003.
- `getRolePageAccess_()` remains a separate hard-coded role/page map. Both `index.html` and `Presentation.html` use it for navigation, project tabs and view switching. Configured View grants therefore do not fully control page visibility (PMS-SEC-004).
- `assertPageAccess_()` is defined but no invocation was found in the reviewed source; backend data/mutation endpoints use `assertPermission_()` and independent Project assignment checks. Page access is currently a UI gate, not backend authorization.
- Both HTML templates show the Role Permissions Matrix as a read-only table without edit/save controls (PMS-SEC-002).
- `assertPrivilegedManagementRole_()` adds a hard-coded Administrator/Project Director/Project Manager/APM allowlist to PMO alert, schedule-risk, digest, escalation, snapshot, cross-module-work, system-readiness and Client Presentation scope/generation endpoints. `canManageProject_()` repeats the role list for UI tools. Each endpoint needs an explicit classification as a genuine independent safeguard or ordinary configurable project-scoped action; DEC-008/009 contain no blanket exemption for all PMO management functions.
- Preserved trusted Administrator-only global authority, Users/Permissions and Audit Logs access, and protected system operations. No change to the binding decisions.

Revalidated PMS-SEC-001/002/003/004; added DEP-100 and XWP-051; expanded TST-SEC-001 (NOT_STARTED). No new audit finding was created.

### Updated control census

**88 findings; 96 component dependencies; 122 relationships; 51 cross-WP groups; 64 acceptance scenarios; 771 dictionary fields (5 UNCLASSIFIED).**

### Endpoint-by-endpoint role-gate classification

The current Code.gs callsites were enumerated. Each has the hard-coded privileged role gate before the listed permission check:

| Endpoint | Current configured permission check | Resource/action issue to resolve |
|---|---|---|
| apiGetPortfolioData (includeArchived=true) | Portfolio.view plus isPrivilegedProjectRole_() | Archived-Project visibility is separately role-gated; classify it as a configurable view action or documented safeguard, preserving assignment scope. |
| apiGetAlertThresholdsData | Projects.view plus source-module View checks | Classify extra role gate; preserve source-module scope. |
| apiGetScheduleRiskData | Projects.view plus source-module View checks | Classify extra role gate; preserve source-module scope. |
| apiBuildUnifiedPmoDigest | Projects.view | Preserve source endpoint/module scoping. |
| apiDispatchPmoDigestEmail | Projects.view | Side-effecting email dispatch has no separate Export/dispatch action check. |
| apiGetDigestTriggerStatus | Projects.view; non-Admin config redacted | apiSaveDigestTriggerConfig separately requires trusted Administrator. |
| apiGetEscalationsData | Projects.view | No dedicated Escalations resource key. |
| apiUpsertEscalationItem | Projects.edit | Create/update uses broad Projects.edit; no dedicated Escalations Create/Edit key. |
| apiGetSnapshotsAndTemplatesData | Projects.view | No dedicated PMO snapshot View key; preserve PMS-SEC-010 scope restriction. |
| apiCapturePmoSnapshot | Projects.edit | Snapshot creation uses broad Projects.edit; global capture remains trusted-Admin-only. |
| apiGetCrossModuleWorkData | Projects.view plus source-module View checks | No dedicated Cross-Module Work resource key; classify extra role gate. |
| apiGetSystemReadinessStatus | Projects.view | No dedicated System Readiness resource key. |
| apiGetPresentationScopeOptions | Projects.view | No dedicated Client Presentation View/Manage key; DEP-084 bearer-token review remains. |
| apiGenerateClientPresentation | Projects.edit | Deck generation/publication uses broad Projects.edit; preserve DEC-007 zero-cost and token protections. |

The SYSTEM_MODULES list currently has no dedicated keys for Escalations, PMO_Snapshots, PMO_Digest, Cross_Module_Work, System_Readiness or Client_Presentations. Decide explicit resource keys versus documented Projects-level sub-actions during permission design; do not assume a broad Projects grant is the correct authorization for every operation.

### Safety boundary

Static source review only. No live Role_Permissions, Users or Project_Assignments rows were read; no endpoint was invoked; no TEST or production data was accessed or changed. No application code, permission configuration, migration, deployment or production resource was modified.

## Archived Project update versus restore authorization — 2026-12-14

A distinct current-source defect was confirmed and added as **PMS-SEC-014 / DEP-101 / XWP-052 / TST-SEC-009**.

- `assertPermission_()` blocks non-view writes to archived Projects when the requested module is not `Projects`. It exempts the entire Projects module so a user can restore a Project.
- `apiUpdateProject()` also calls `assertPermission_('Projects','edit', projectId)` and does not independently reject an archived Project. It can therefore update ordinary Project metadata after archive.
- `apiArchiveProject()` uses the same `Projects.edit` action for both `ARCHIVE_PROJECT` and `RESTORE_PROJECT`.
- `normalizeProjectStatus_()` excludes `Archived` from ordinary status updates and instructs callers to use the dedicated lifecycle action; `apiUpdateProject()` also excludes `Is_Archived` from its allowed field list. These checks do not close the ordinary metadata-update path.
- The central comment says Projects-module writes remain available so authorized users can restore. The implementation needs a narrower restore-only exception or an explicit lifecycle action model; do not weaken other archived-project safeguards.

**Disposition:** Medium-severity source-confirmed authorization gap. No production records or endpoints were touched. The new acceptance test remains `NOT_STARTED`.

### Updated control census

**89 findings; 97 component dependencies; 122 relationships; 52 cross-WP groups; 65 acceptance scenarios; 771 dictionary fields (5 UNCLASSIFIED).**

### Next audit action

Continue the archived-Project and project lifecycle action-gate inventory across UI buttons and backend writers. Reconcile the dedicated archive/restore endpoint, project metadata update, archive visibility, and other module write guards before designing the final DEC-008/009 permission contract. No code change or TEST mutation is authorized during this audit pass.

### Project lifecycle action-gate cross-check — 2026-12-14

- `apiArchiveProject()` uses `Projects.edit` for both archive and restore. `PERMISSION_ACTIONS_` currently supports only view/create/edit/delete/approve/import/export; archive/restore are not distinct action keys.
- Both `index.html` and `Presentation.html` render Edit and Archive/Restore buttons in the Project Register without checking effective Projects action flags. Backend endpoints still check `Projects.edit`, but the UI can present controls that a future configured revocation should hide or disable.
- `apiUpdateProject()` can edit archived Project metadata because the central archived-write exception applies to all Projects-module operations, not only restore. This is the separate PMS-SEC-014 finding.
- `normalizeProjectStatus_()` excludes Archived from ordinary status changes and `apiUpdateProject()` excludes `Is_Archived` from its allowed fields; these protections do not prevent ordinary metadata edits while archived.
- TST-SEC-001 and TST-SEC-009 now include UI/backend action parity and lifecycle checks. Both remain NOT_STARTED.

### WBS and execution-node lifecycle permission cross-check — 2026-12-14

- `assertPrivilegedWbsRole_()` applies the fixed Administrator/Project Director/Project Manager/APM role allowlist, enforces Project assignment, then calls `assertPermission_('WBS_Structure','edit', projectId)`.
- `apiSetWbsRecordArchived()` uses this guard for Module and Activity archive/restore. `apiArchiveExecutionRecord()` uses it for Task and Sub-Task archive/restore. Both directions use the same `WBS_Structure.edit` action; the permission action vocabulary has no archive/restore entries.
- The writer still applies important independent controls: active Project, Project ownership, ancestry/parent validity, child dependencies, historical progress/quality references and audit. Those safeguards must be preserved if the role/action gate is redesigned.
- This is added to the existing PMS-SEC-003 / DEP-100 / XWP-051 / TST-SEC-001 reconciliation; no duplicate finding was created. TST-SEC-001 remains NOT_STARTED.



## Binding lifecycle permission decision — DEC-013 — 2026-12-14

The user approved the recommendation to make Archive and Restore separate Administrator-configurable actions rather than implicit sub-actions of Edit. DEC-013 is now BINDING.

- Projects: `Projects.archive` and `Projects.restore`.
- Module / Activity / Task / Sub-Task: `WBS_Structure.archive` and `WBS_Structure.restore`.
- Ordinary `edit` does not imply either lifecycle action. Archived Projects must reject ordinary metadata updates; the archived-Project authorization exception must be narrowed to the restore path.
- Update the canonical action vocabulary, permission storage/seed contract, backend guards, Project Register and WBS/execution UI controls, and acceptance tests as one coherent design.
- Do not silently translate existing Edit grants into Archive/Restore grants. Produce an explicit role-mapping proposal and review it before implementation.
- Keep archived-record visibility distinct from restore authority.
- Preserve independent Project assignment, ownership, active-Project, ancestry/parent validity, child dependency, historical progress/quality reference and audit safeguards.

### Next work

1. Reconcile every archive/restore writer and corresponding UI control against DEC-013, including any other lifecycle-capable resources discovered in source.
2. Specify the action vocabulary and permission matrix contract, including explicit grant/deny behavior and safe handling of missing or duplicate role/resource rows.
3. Prepare an explicit, non-automatic existing-role grant mapping for review; do not infer grants from Edit.
4. Update TST-SEC-001 and TST-SEC-009 to assert distinct action enforcement and archived-Project read-only behavior. Keep both tests NOT_STARTED until design closure and explicit TEST authorization.
5. Continue the outstanding PMO role-gate/resource classification and the other audit work already listed above; do not repeat completed permission-storage review.

### Status and safety

DEC-013 closes the archive-versus-edit design question only. It does not close WP-02, Gate 2 or Gate 3. PMS-SEC-014, DEP-100/101 and related cross-work-package dependencies remain OPEN pending implementation and verification. No source code, permission rows, spreadsheets, TEST data, migration, deployment or production resource was changed.


## Lifecycle writer and safeguard inventory after DEC-013 — 2026-12-14

A focused static pass traced the three current archive/restore writer endpoints in Code.gs against the binding DEC-013 action model:

| Writer | Record scope | Current authorization | Required DEC-013 alignment |
|---|---|---|---|
| `apiArchiveProject` | Project | `Projects.edit` for both directions | Select `Projects.archive` or `Projects.restore` based on the requested transition; ordinary `Projects.edit` must not authorize either. |
| `apiSetWbsRecordArchived` | Module / Activity | `assertPrivilegedWbsRole_(..., 'edit')`, then `WBS_Structure.edit` | Use `WBS_Structure.archive` or `WBS_Structure.restore`; separately classify the fixed privileged-role gate under DEC-008/009. |
| `apiArchiveExecutionRecord` | Task / Sub-Task | `assertPrivilegedWbsRole_(..., 'edit')`, then `WBS_Structure.edit` | Use `WBS_Structure.archive` or `WBS_Structure.restore`; separately classify the fixed privileged-role gate under DEC-008/009. |

The current WBS writers contain substantial safeguards that must remain independent of the new action grants: active Project checks; Project ownership; Module/Activity ancestry; active child checks; schedule dependency checks; historical Progress, Quality and Earned Value references; Unified Action references; restore-parent validation; progress recalculation and rollback; and audit writes. These safeguards do not justify retaining a hard-coded role ceiling without the separate DEC-008/009 classification.

Additional reconciled points:
- The current `PERMISSION_ACTIONS_` contains only view/create/edit/delete/approve/import/export. It has no archive or restore action.
- `assertPermission_()` currently exempts the entire Projects module from the archived-Project write block to permit restore. This must become a restore-only exception; `apiUpdateProject` must reject ordinary updates to archived Projects.
- All three archive writers branch on JavaScript truthiness of `archiveFlag`; strict Boolean validation remains an existing DEP-088 requirement and is not resolved merely by adding new permissions. Reject non-Boolean values before any mutation through direct, legacy and versioned RPC routes.
- WBS hard-delete is a separate `delete` action and remains governed by its own preflight/reference safeguards. Do not conflate deletion with Archive or Restore.
- Project Register archive/restore controls in both templates remain out of parity with effective action grants; the UI must use the same effective lifecycle permissions as the backend.

### Next exact actions

1. Continue source-to-consumer reconciliation for every lifecycle button and endpoint, including both HTML templates and all WBS/execution entry points.
2. Specify how the new `Can_Archive` and `Can_Restore` fields (or equivalent canonical action representation) fit the Role_Permissions schema, Administrator matrix, seed logic, effective resolver and API request/response contract. Do not implement or seed fields yet.
3. Resolve role mapping explicitly: no automatic Edit-to-Archive/Restore conversion. Preserve trusted Administrator global authority and Project assignment; classify the WBS privileged-role allowlist and PMO role gates rather than assuming they are approved exceptions.
4. Keep TST-SEC-001, TST-SEC-009 and the strict-Boolean coverage in DEP-088 / TST-API-004 NOT_STARTED pending design closure and explicit isolated TEST authorization.

No application source, permission rows, database values, Apps Script properties, TEST or production resources were changed. This was static source review and documentation-only control work.


## Role_Permissions lifecycle action contract — design proposal — 2026-12-14

The current schema provides one Boolean `Can_*` column per supported action. `Role_Permissions` currently has `Can_View`, `Can_Create`, `Can_Edit`, `Can_Delete`, `Can_Approve`, `Can_Import` and `Can_Export`; the manifest and seed/resolver do not yet include lifecycle actions. Both HTML templates render the matrix read-only, and no role-permission write endpoint was identified in the reviewed Code.gs function inventory.

**Recommended target contract (design proposal; not yet a schema/runtime change):**
- Add `Can_Archive` and `Can_Restore` to the canonical Role_Permissions field contract.
- Add `archive` and `restore` to the canonical action vocabulary and derive the field names consistently as `Can_Archive` and `Can_Restore`.
- Resolve lifecycle grants on the same normalized Role_Name + Module_Name identity as other actions. A missing permission row, missing lifecycle field or blank lifecycle cell must fail closed for non-Administrators; it must never inherit `Can_Edit`.
- Trusted Administrator global authority remains governed by DEC-008. Other roles receive Archive and Restore only through explicit Administrator-configured grants, with Project assignment enforced independently.
- Seed logic may add missing lifecycle columns/blank cells only with a deny-by-default value for non-Administrators. It must not derive values from role ceilings or copy existing Edit flags. Existing explicit values must be preserved.
- Administrator management UI must provide explicit grant/revoke controls and save through an authenticated, trusted-Administrator-only, audited endpoint. Both templates must display the same effective values; no browser-only authorization.
- Duplicate normalized role/resource rows and unknown action/resource keys must fail closed rather than select a row by iteration order.
- The canonical manifest, field dictionary, Role_Permissions API contract, UI matrix and migration plan must be updated together before any runtime schema change. Existing role mappings must be presented for review; no automatic migration is allowed.

This proposal is consistent with DEC-008/009/013 and the zero-cost constraint. It is a design specification for the next audit/design pass, not permission to edit the manifest, seed columns, alter live Role_Permissions rows or deploy code.


### Existing source role behavior — evidence only

The current `getRolePermissionCeiling_()` and WBS writer guard show the following *current implementation behavior*, not an approved future grant matrix:
- Trusted Administrator receives the current full permission set.
- Project Director, Project Manager and Assistant Project Manager currently have broad non-administration action ceilings; WBS lifecycle writers additionally hard-code these roles in `assertPrivilegedWbsRole_()`.
- Management and Client are currently read-only for the listed project modules.
- Project Team Member has module-specific limited Create/Edit permissions but no current WBS lifecycle access through the privileged-role guard.
- Project archive currently follows the effective `Projects.edit` permission; WBS Module/Activity/Task/Sub-Task archive/restore additionally requires the hard-coded privileged WBS role.

Do not copy these current role ceilings mechanically into the target lifecycle grants. They are evidence for a transparent role-mapping proposal only. The target archive and restore grants may differ by role and by direction; the Administrator must be able to configure them, subject to DEC-008 global trust and independent Project scope/ownership controls. No role mapping has yet been approved.


## DEC-013 role-mapping proposal — not yet approved — 2026-12-14

This proposal is based on the current source behavior and is intentionally separate from the binding decision to use distinct lifecycle actions. It is not yet an approved grant configuration and must not be implemented or seeded without review.

| Current role identity | Projects.archive | Projects.restore | WBS_Structure.archive | WBS_Structure.restore | Basis / treatment |
|---|---:|---:|---:|---:|---|
| Trusted Administrator | Global authority | Global authority | Global authority | Global authority | DEC-008 trusted global authority; must be verified by trusted identity, not merely a role label or editable row. |
| Project Director | Grant | Grant | Grant | Grant | Current role ceiling permits Projects.edit; current WBS lifecycle role guard includes this role. |
| Project Manager | Grant | Grant | Grant | Grant | Current role ceiling permits Projects.edit; current WBS lifecycle role guard includes this role. |
| Assistant Project Manager | Grant | Grant | Grant | Grant | Current role ceiling permits Projects.edit; current WBS lifecycle role guard includes this role. |
| Management | Deny | Deny | Deny | Deny | Current role is read-only; no current lifecycle write path. |
| Project Team Member | Deny | Deny | Deny | Deny | Current Projects ceiling is View-only; current WBS lifecycle role guard excludes this role. |
| Client | Deny | Deny | Deny | Deny | Current role is read-only; no current lifecycle write path. |

**Recommended starting point:** grant both directions to Project Director, Project Manager and Assistant Project Manager for both resource keys, while keeping Management, Project Team Member and Client denied. This preserves the current non-Administrator lifecycle-capable role set while separating the action flags. It does not mean all three roles must retain both directions permanently: the new model allows the trusted Administrator to narrow Archive and Restore independently by role and module.

**Important controls:**
- The table is a recommendation for the initial role matrix, not an instruction to bulk-copy `Can_Edit`.
- Trusted Administrator global authority is determined by the trusted identity control under DEC-008; a user merely carrying the string `Administrator` must not gain global authority.
- Non-Administrator grants remain scoped by active Project assignment and record ownership. A module/action grant alone is insufficient.
- Keep the WBS-specific hard-coded role allowlist only as a temporary current-source safeguard during audit; the target should rely on the configured lifecycle action plus independent Project/ownership/ancestry/reference checks. Do not preserve an immutable role ceiling that conflicts with DEC-009.
- Project archive and restore may later be split between different roles if the user-approved role matrix requires it; no such split is assumed here.
- No role grant, schema field, permission row, seed behavior or runtime code was changed.

### Approval status

DEC-013's separate-action design is BINDING. This role-by-role initial grant mapping remains a technical proposal pending explicit review. Continue the audit and design work without applying these grants.


## Additional UI lifecycle parity findings — 2026-12-14

The next source-to-consumer pass extended PMS-SEC-003 rather than creating a duplicate audit finding:

- `apiGetProjectWbsAndSchedule` returns `canManageWbs: isPrivilegedProjectRole_(ctx.role)`. This is a role-only UI hint, not a configured action grant.
- `index.html` uses `canManageWbs` for Module/Activity Edit, Archive and Delete controls, and for Task/Sub-Task Edit and Archive controls. These lifecycle buttons do not distinguish `WBS_Structure.edit`, `archive`, `restore` or `delete` effective actions.
- The `archiveWbsRecord_` call sites pass `true` only. The function accepts an archiveFlag parameter, but no Restore call site or archived-record Restore control was found in the reviewed WBS tree.
- `executionChildActions_` in both `index.html` and `Presentation.html` renders Edit and Archive only. `archiveExecutionChild_` always invokes `apiArchiveExecutionRecord(..., true, ...)`; no Task/Sub-Task Restore control was found in either template.
- `Presentation.html` has Project archive/restore and Task/Sub-Task Archive UI, but no `apiSetWbsRecordArchived` Module/Activity lifecycle call path was found in the reviewed template. Treat this as a template parity/read-only-scope question to resolve, not as proof the Presentation mode must necessarily offer every mutation.
- Project Register archive helper accepts a Boolean direction in both templates, but the controls still do not consult effective action flags.

These are UI/action-gate gaps under existing PMS-SEC-003 and XWP-051. TST-SEC-001 now requires independently gated lifecycle controls, authorized Restore discoverability, direct-backend parity, and explicit treatment of Presentation mode. No new audit ID was created.

The role mapping proposal above remains unapproved. Current source supports only the historical observation that Project Director, Project Manager and Assistant Project Manager are the non-Administrator roles currently permitted by the WBS privileged-role gate; it does not settle whether the future Archive and Restore grants should be identical. Continue with action-matrix and role-gate classification; do not alter code or role rows.


## Continuation checkpoint — after lifecycle UI parity pass — 2026-12-14

### Work completed in this continuation

- Re-read the startup control records on `modernization/control-baseline` before continuing.
- Recorded the DEC-013 role-mapping proposal: trusted Administrator global authority; initial non-Administrator proposal grants both lifecycle directions to Project Director, Project Manager and Assistant Project Manager; denies Management, Project Team Member and Client. This is explicitly **not approved** and must not be seeded or implemented without review.
- Revalidated the current role-gate source: `assertPrivilegedWbsRole_()` requires Project assignment, hard-coded privileged global role and `WBS_Structure.edit`; the three currently privileged non-Administrator roles are Project Director, Project Manager and Assistant Project Manager.
- Extended PMS-SEC-003 with current UI evidence: `canManageWbs` is a role-only hint; WBS and execution Edit/Archive buttons use it instead of effective action flags; no WBS or Task/Sub-Task Restore call path was found; Presentation has execution Archive but no Module/Activity archive call path in the reviewed template.
- Updated TST-SEC-001, XWP-051 and WP-07. WP-07 is now AUDITING (initial UI audit), not implementation.
- Synchronized the Master Control cross-work-package dependency count to 52.

### Verified control census

- 89 audit findings
- 97 component dependencies
- 122 relationship entries
- 52 cross-work-package dependency groups
- 65 acceptance scenarios
- 771 dictionary fields, of which 5 remain UNCLASSIFIED

### Current status and constraints

- WP-01, WP-02, WP-03, WP-05, WP-06 and WP-07: AUDITING.
- WP-04 and WP-08 remain NOT_STARTED; WP-08 scenarios are recorded but not executed.
- WP-02 remains open: DEC-013 resolves the action model, but the role mapping, Role_Permissions contract, backend enforcement, archived-record discovery/restore workflow, both-template UI parity, PMO resource/action classification and duplicate permission identity handling remain design/audit work.
- The role mapping in this handoff is a proposal only. Do not interpret the suggested grants as approved user access.
- TST-SEC-001, TST-SEC-009 and TST-API-004 remain NOT_STARTED.
- No application code, schema manifest, permission rows, Apps Script properties, TEST data, migration or production resource was changed. No tests were run. Zero-cost and TEST-before-production constraints remain binding.

### Next exact action

Continue DEC-008/009 classification by building the canonical resource/action/page matrix from `SYSTEM_MODULES`, endpoint guards, UI consumers and trusted system operations. In particular, classify each `assertPrivilegedManagementRole_()` endpoint and each WBS role-only `canManageWbs` consumer as either (a) a genuine independent invariant, or (b) an Administrator-configurable project-scoped action. Do not expand the proposed role mapping into binding grants. Then reconcile the Role_Permissions schema/resolver/seed/UI contract and duplicate normalized role/resource rows (DEP-073) before implementation planning. Continue field type/requiredness, typed FK consumer reconciliation, EVM provenance and numeric overflow work from the earlier handoff without repeating completed audits.


## PMO resource/action classification pass — 2026-12-14

Created `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` and registered it in `MASTER_CONTROL.md`. DEP-100 now references the artifact; WP-02 status reflects the current proposal.

Key conclusions:
- Current `SYSTEM_MODULES` has 27 keys and omits dedicated PMO Alerts, Digest, Escalations, Snapshots, Cross-Module Work, System Readiness and Client Presentations resources.
- PMO reads and mutations currently piggyback on Projects.view/edit plus `assertPrivilegedManagementRole_`. The email dispatch endpoint uses Projects.view despite sending email; recommend a dedicated dispatch capability.
- Escalation upsert and PMO snapshot capture are writes currently authorized by Projects.edit; recommend resource-specific Create/Edit and Create actions respectively.
- Cross-module work already performs source-module View checks; those checks must remain even after adding a dedicated PMO read grant.
- Digest trigger configuration uses Projects.view plus `isPhase17Admin_`; preserve as a trusted-Administrator system configuration safeguard. Non-Administrator trigger status is redacted.
- Client Presentation scope options return bearer Share_Token/shareUrl under Projects.view; ordinary deck View must not disclose bearer credentials. Separate deck metadata View from token management.
- System Readiness returns connected spreadsheet/sheet metadata; default to trusted-Administrator-only or a separately reviewed redacted view.
- The target resource/action matrix is a technical proposal, not approved. No new resource key, permission action, role grant or schema field has been implemented.

### Current register census remains
89 audit findings; 97 component dependencies; 122 relationship entries; 52 cross-work-package groups; 65 acceptance scenarios; 771 dictionary fields (5 UNCLASSIFIED).

### Next exact action
Reconcile the Role_Permissions data contract end-to-end: manifest headers, data dictionary field definitions, `SYSTEM_MODULES`, `PERMISSION_ACTIONS_`, role ceiling/effective resolver, additive seed behavior, Administrator matrix read/write APIs, and duplicate normalized `Role_Name + Module_Name` handling (DEP-073). Produce a single deny-by-default target contract for missing/duplicate/unknown rows and fields, with no implicit Edit-to-Archive/Restore migration. Then map every endpoint and UI action to that contract, preserving trusted Administrator and source-module/project scope safeguards. Do not change source or live permission data during this audit/design pass.


## Role_Permissions contract reconciliation — 2026-12-14

Created `ROLE_PERMISSION_CONTRACT_AUDIT.md` and registered it in `MASTER_CONTROL.md`. Updated PMS-SEC-001, PMS-SEC-002, DEP-073 and WP-02.

Source-verified current contract:
- Role_Permissions has 10 headers: Permission_ID, Role_Name, Module_Name and seven Boolean action fields (View/Create/Edit/Delete/Approve/Import/Export).
- Field dictionary has 10 matching entries; schema inventory records the same 10 headers.
- `SYSTEM_MODULES` contains 27 keys; `REQUIRED_SYSTEM_ROLES` contains 7 roles; `PERMISSION_ACTIONS_` contains 7 actions.
- `getEffectiveRolePermissions_()` uses hard-coded role ceilings; a missing role/resource row inherits that ceiling. A blank flag in an existing row evaluates false until the additive seed fills it from the ceiling.
- Resolver and seed map normalized role/resource rows with last-row-wins behavior. The Management-specific policy updater has a duplicate check, but the general resolver/seed do not reject duplicates.
- `seedDefaultPermissions_()` creates missing rows from role ceilings and fills blank cells from ceilings; it is not a safe DEC-009/013 grant migration.
- `apiGetRoleAccessAdminData()` is read-only. No authenticated role-permission write endpoint was found in the reviewed Code.gs function inventory. Both HTML templates render a read-only matrix and use `slice(0, 8)`, hiding at least Can_Import and Can_Export in the current 10-column schema.
- The current code inventory review did not inspect live Role_Permissions spreadsheet rows; no claim is made about the number of actual duplicate, missing or malformed rows in TEST/Develop/Production.

Target recommendation is explicit fail-closed grants: missing row/field, blank/malformed flag, duplicate identity, unknown role/resource/action all deny; trusted Administrator global authority remains identity-based; role mapping is explicit and audited; no automatic Edit-to-Archive/Restore mapping. This is documented as a proposal, not a source/schema change.

### Next exact action

Build the read-only permission-contract preflight specification and deterministic remediation report format for TEST/Develop/Production, without reading or modifying live spreadsheets in this audit session. It must report missing role/resource pairs, duplicate normalized pairs, unknown roles/resources, missing action columns, blank/malformed flags and role/resource/action combinations not present in the approved registry. Define how ambiguous pairs are quarantined from effective access without deleting historical rows. Then reconcile the proposed initial grant matrix with DEC-013 and PMO resource proposals before implementation planning. No permission seed, live row mutation or TEST execution is authorized.


## Read-only permission preflight specification — 2026-12-14

Created `ROLE_PERMISSION_PREFLIGHT_SPEC.md` and registered it in `MASTER_CONTROL.md`. Added:
- `DEP-102` — deterministic read-only Role_Permissions preflight dependency.
- `TST-SEC-010` — deterministic report, anomaly coverage and no-mutation acceptance scenario (NOT_STARTED).

The preflight specification covers exact headers, Permission_ID uniqueness, normalized role/resource uniqueness, unknown roles/resources, missing role/resource pairs, missing action columns, blank/malformed Boolean flags, unsupported action grants, deterministic fingerprints, fail-closed outcomes and immutable remediation reporting. It is a specification only; no live Role_Permissions snapshot was read and no preflight was run.

### Updated register census

- 89 audit findings
- 98 component dependencies
- 122 relationship entries
- 52 cross-work-package dependency groups
- 66 acceptance scenarios
- 771 dictionary fields, 5 UNCLASSIFIED

WP-03's register census and WP-02's status are synchronized to the new dependency/test records. All tests remain NOT_STARTED.

### Next exact action

Continue by reconciling the target role/resource/action registry and the approved role mapping. First compare the proposed PMO resource keys with the current 27 SYSTEM_MODULES entries and identify every UI page and endpoint consumer; then decide whether to add the single proposed common `dispatch` action for digest email; deck generation uses `create`, while bearer-token retrieval/rotation/revocation is proposed as a separate `Client_Presentation_Tokens` resource using existing View/Edit/Archive actions. In parallel, maintain the DEC-013 initial role mapping as unapproved until explicitly reviewed. Once the registry is coherent, prepare a read-only coverage report format against all seven roles and each approved resource; do not access live spreadsheets or apply seeds during this audit pass.


### Refined PMO action vocabulary recommendation — 2026-12-14

The PMO matrix proposal has been refined to avoid unnecessary global action verbs:
- Add only one proposed additional common action: `dispatch` for manual digest email sending.
- Generate/publish a new Client Presentation through `Client_Presentations.create`.
- Separate bearer-token access from deck metadata through a `Client_Presentation_Tokens` resource using existing `view`, `edit` (rotate) and `archive` (revoke) actions.
- Keep scheduled digest trigger configuration and default System Readiness diagnostics as trusted-Administrator-only system safeguards.
- Keep source-module View checks, Project assignment and record ownership independent of these grants.

This is still a target-design proposal. It does not add `Can_Dispatch`, new resource keys or grants to the live schema.

## PMO permission UI consumer audit continuation — 2026-12-14

- Re-read the authoritative startup controls and the current audit/dependency register entries on `modernization/control-baseline`.
- Verified DEC-013 remains binding: Project and WBS Archive/Restore are separate configurable actions; Edit does not imply lifecycle authority.
- Completed the PMO endpoint-to-template call-site pass against current source hashes. Both `index.html` and `Presentation.html` invoke matching PMO workflows for alerts, schedule risk, digest build/manual dispatch, trigger status/configuration, escalation read/upsert, snapshot read/capture, cross-module work, readiness diagnostics and Client Presentation scope/generation.
- Extended `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` section 6 with the source hashes and permission implications. This is call-site inventory only; it does not prove UI controls currently enforce effective permissions.
- Recommendation remains: one additional common action, `dispatch`, only for manual digest email; keep trigger configuration trusted-Administrator-only; use `Client_Presentations.create` for deck generation and isolate bearer-token lifecycle under `Client_Presentation_Tokens` using existing View/Edit/Archive actions. These resource/action names remain proposals pending design review.
- No source code, schema, permission row, Script Property, trigger, TEST data, production resource or spreadsheet was changed. No tests were run.

### Exact next action

Continue the canonical role/resource/action coverage contract: assemble the complete seven-role matrix against the proposed resource registry, mark every resource/action combination as applicable or unsupported, and define the deterministic fail-closed read-only coverage report for missing, duplicate, unknown and malformed rows. Keep DEC-013's role mapping unapproved; do not seed grants or extend the Role_Permissions schema until the resource registry and role mapping are reviewed. Preserve the existing independent Project assignment, source-module View, ownership, approval-segregation and trusted-Administrator safeguards.

## Audit branch divergence recheck — 2026-12-14

- Rechecked `audit/repository-review` against `modernization/control-baseline`.
- At that earlier checkpoint, the comparison was 879 commits ahead / 421 behind. This historical snapshot is superseded; the latest live comparison immediately before the current handoff update is 1,192 ahead / 421 behind. See AUDIT_BRANCH_RECONCILIATION.md for the refreshed comparison snapshot.
- The audit branch remains retained as a historical evidence source. No merge, cherry-pick, branch update or deletion was performed. Continue semantic crosswalk from AUDIT_BRANCH_RECONCILIATION.md; do not treat branch divergence as a reason to restart completed audits.



## Seven-role resource/action coverage audit — 2026-12-14

- Read the current handoff and control documents before continuing; resumed on `modernization/control-baseline`.
- Reconciled `Security.gs` source hash `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`: seven exact roles, 27 exact `SYSTEM_MODULES` keys, seven current action verbs and role-specific source ceiling patterns.
- Created `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md`. It records each role's current ceiling by resource/action group, but explicitly does not treat those ceilings as approved future grants. It distinguishes the 27 current resources from PMO candidate resources, marks `dispatch` as a proposal, and records Archive/Restore as mandatory separate DEC-013 actions absent from current source/schema.
- Defined coverage-report requirements for missing/duplicate role-resource pairs, unknown keys, missing/duplicate action columns, malformed Boolean values, unsupported resource/action grants, Permission_ID integrity and registry drift. Affected ambiguous/malformed grants deny; historical rows remain preserved and quarantined.
- No live Role_Permissions rows or any Develop/TEST/Production spreadsheet were read. No seed, permission/schema/source mutation, tests or preflight were run. No implementation/deployment authorization is inferred.

### Exact next action

Continue the DEC-008/009 reconciliation from the coverage audit: build the resource-specific applicability registry from actual endpoint guards and page/UI consumers, including the existing 27 resources and the PMO candidates; classify each resource/action as applicable, unsupported or trusted-Administrator-only with source evidence. Reconcile role-only page gates and privileged-role guards against independent system invariants. Keep all target grants and PMO resource/action additions unapproved; do not read or mutate live permission rows, run seeds, or execute TEST until separately authorized. Then reconcile the DEC-013 Archive/Restore role mapping and the Administrator write/audit contract as explicit decision items.


## DEC-008/009 endpoint and page-gate first pass — 2026-12-14

- Extended `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` with source-backed evidence for `assertPrivilegedManagementRole_()`, `apiGetWbsData.canManageWbs`, both templates' WBS UI guards, and `getRolePageAccess_()`.
- PMO business endpoints have a fixed four-role allowlist (Administrator, Project Director, Project Manager, Assistant Project Manager) independent of resource/action grants. Keep Project assignment checks and trusted-Administrator identity safeguards. Review whether the four-role restriction is a genuine invariant or a duplicate business-role ceiling under DEC-009.
- WBS UI `canManageWbs` is role-derived; backend WBS authorization separately calls `assertPermission_('WBS_Structure', action, projectId)`. The UI capability must ultimately derive from effective grants, with backend checks authoritative and Archive/Restore distinct under DEC-013.
- `getRolePageAccess_()` is another role-derived policy map, not derived from resource View grants. `assertPageAccess_()` is directly used by Project Register API; most page visibility uses `ctx.pageAccess` in the templates.
- This is a targeted first pass, not complete resource/action coverage for all 27 resources. No source, schema, permission row or spreadsheet changed; no live data was read and no tests were run.

### Exact next action

Complete the resource-specific applicability inventory in a controlled sequence: (1) enumerate all endpoint permission guards and resource keys in `Code.gs`/other backend files; (2) map each endpoint to its read/write side effects, Project scope, source-module checks and audit event; (3) map each page and action control in both templates to the same resource/action; (4) classify fixed role gates as independent safeguards or DEC-009 conflicts. Prioritize DEC-008/009 high-risk mismatches already identified (Project archive/restore, legacy Procurement/Financial permission aliases, portfolio export, PMO snapshot/escalation source-module checks, WBS role-only UI, PMO privileged-role guard, pageAccess map). Keep target grants unapproved and do not access live permission rows or execute seeds/TEST without explicit authorization.


## High-risk endpoint authorization reconciliation — 2026-12-14

- Re-read current startup controls and relevant register entries. Continued on `modernization/control-baseline`; DEC-008/009/013 remain binding.
- Extended `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 9 with source-verified endpoint details (Code.gs SHA `0531ce3706fa77fa894a5bec81caea1532874b84`; Security.gs SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`).
- Confirmed Project Archive/Restore both use `Projects.edit`; the archived-project exemption in `assertPermission_()` is resource-wide, so ordinary `apiUpdateProject` also remains possible on archived Projects. This directly confirms existing PMS-SEC-014 / DEP-101 and DEC-013's requirement to narrow the exception to authorized restore only.
- Confirmed WBS Archive/Restore both use `WBS_Structure.edit` through `assertPrivilegedWbsRole_()`, which also imposes a fixed four-role gate. Lifecycle action separation and role mapping remain binding/open respectively.
- Confirmed Portfolio CSV uses `Projects.view` plus `Projects.export`, filtered to assigned Project IDs or global viewers; retain this as distinct portfolio-summary export behavior.
- Confirmed PMO escalation and snapshot read/capture paths use Projects View/Edit plus the fixed privileged-role guard. Those checks do not establish source-module View eligibility for the metrics/data represented. Keep source-module View, Project scope, contributor consistency, provenance and idempotency safeguards independent.
- Confirmed Procurement/Financial writer/deleter call sites still use `Procurement` / `Financials`; aliases currently normalize to `Procurement_Logistics` / `Financial_Monitoring`. Canonicalize only in a controlled implementation after compatibility/call-site review; no evidence of a current alias bypass was found.
- No duplicate finding was added; evidence refines existing DEC-013, PMS-SEC-014/DEP-101, DEP-100 and PMO-related dependencies. No source/schema/permission row/spreadsheet changed; no live permission data, tests or preflight were run.

### Exact next action

Continue the endpoint inventory beyond the high-risk slice: enumerate every backend `assertPermission_()` call, indirect permission resolver, and fixed role guard across all server files; classify endpoint read/write/export/import/approve/delete semantics and source-table consumers. Then reconcile the same actions against both templates' controls and page access. Specifically resolve resource applicability for the remaining 27 resources, not just the lifecycle/PMO/Procurement/Financial subset. Preserve current binding decisions; do not alter source or permissions, access live rows, seed, or execute TEST absent explicit authorization.


## Direct backend permission-call inventory — 2026-12-14

- Static scan of `Code.gs` SHA `0531ce3706fa77fa894a5bec81caea1532874b84` found 67 direct `assertPermission_()` call sites across 56 enclosing functions.
- Recorded resource/action areas and composite readers that correctly gate source data by source-module View: Project Overview, Portfolio, Executive Dashboard, Project Controls Inputs, Project Controls Registry and Portfolio Controls Summary.
- Recorded module-specific export behavior in `apiGetProjectModuleReportData()` and the read-only/Administrator-gated behavior of `apiGetRoleAccessAdminData()`.
- This is not complete closure: indirect guards/resolvers, API v2 and replay gates, side effects, all 27 resource/action applicability sets and UI control parity in both templates remain open. See `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 10.
- No source/schema/permission row/spreadsheet changed; no live permission rows were read; no tests or preflight were run.

### Exact next action

Continue the endpoint-to-consumer matrix for the 56 functions: map each to the actual HTML page/control in both `index.html` and `Presentation.html`, classify View/Create/Edit/Delete/Approve/Import/Export (and DEC-013 lifecycle) by endpoint semantics, and document every indirect guard and source-table dependency. Prioritize `CONTROLS_REGISTRY_CONFIG` and composite report/export paths, then inspect all other server-side files for permission resolvers not present in Code.gs. Reconcile pageAccess and role-only controls against the effective action matrix. Do not modify source, grants or schema, access live permission rows, run seeds or execute TEST without explicit authorization.

## User-confirmed obsolete template cleanup instruction — 2026-12-14

- User explicitly confirmed that they have no use for `Presentation.html` and authorized its removal during the designated source-code cleanup stage.
- Treat `Presentation.html` as an approved removal candidate, not as a target UI or a required deliverable. Do not delete it during the current audit tranche.
- At cleanup time, perform a complete repository reference/dependency check first (server-side routing, `include()`/template includes, HTML links, client-side loaders, build/deployment configuration, scripts, tests and documentation). Record the evidence and remove the file only after confirming no required runtime or target feature depends on it.
- Inspect other source files under the same evidence-based cleanup rule. Remove only demonstrably unused/obsolete code; preserve required Client Deck functionality and all approved modernization requirements.
- `ClientDeck.html` is a separate published-deck viewer and is not covered by the user's confirmation to remove `Presentation.html`. Keep its future role under the Client Deck functional-design review.
- Do not treat the current conditional Gemini integration or deterministic fallback as the approved target design. The binding zero-cost policy remains in force; no billable AI API may be enabled.
- No source file was deleted or modified as part of recording this instruction.

### Exact next action

Resume the existing DEC-008/009 endpoint-to-consumer authorization matrix from the prior checkpoint. Carry the user-confirmed `Presentation.html` removal instruction forward to the later source-code cleanup tranche; before removal, complete the full reference/dependency census and document the cleanup evidence. Preserve the historical `audit/repository-review` branch and all existing audit evidence.

## Project Controls registry authorization consumer pass — 2026-12-14

- Re-read startup controls, decision log and relevant audit/dependency records on `modernization/control-baseline`.
- Reconfirmed current source hashes: Code.gs `0531ce3706fa77fa894a5bec81caea1532874b84`; Security.gs `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`; index.html `99db8255043f6a05628e4c6732a2efb227a7a30f`; Presentation.html `532129a64ec145e9335c2243fecc9a6356a529ba`.
- Reconfirmed Code.gs direct permission inventory at 67 call sites / 56 enclosing functions. Additional static references exist in Governance.gs (40 across 20 functions), Security.gs and other inspected backend files; these require semantic endpoint/helper classification, not raw count comparison.
- Reconciled `CONTROLS_REGISTRY_CONFIG`: seven resources (Milestones, Deliverables, Permits, Risks, Issues, Repository, Approvals); shared reader requires resource View; shared save selects Create/Edit by record identity; shared delete requires Delete plus active Project, ownership and governed-reference safeguards.
- Confirmed registry WBS reference options require separate `WBS_Schedule.view`; `apiGetProjectControlsInputs` independently filters composite source datasets by each source module's View grant.
- In target `index.html`, registry forms are shown when Create or Edit is present; Edit/Delete row controls follow their respective flags. Generic response includes an `approve` Boolean that is not consumed by the UI and is not implemented by these shared endpoints; dedicated Governance approval paths remain to be classified.
- The registry entry form remains a static panel and is subject to the already-binding DEC-010 drawer direction; no UI implementation was performed.
- User has explicitly confirmed no intended use for `Presentation.html` and approved removal during the later cleanup stage. It is now treated as an obsolete cleanup candidate, not a target UI. Do not delete until the complete reference/dependency census is done; preserve `ClientDeck.html` independently.
- Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 11, `WORK_PACKAGE_STATUS.md` and `MASTER_CONTROL.md`. No new finding was added. No source/schema/permission row/spreadsheet/Script Property/TEST/Production resource changed or was accessed; no tests or preflight were run.

### Exact next action

Continue DEC-008/009 endpoint semantics from the remaining Code.gs and Governance.gs endpoints. Classify each transition as Create/Edit/Delete/Approve and identify its resource, Project scope, ownership/approval-segregation checks, source-table effects and audit event. Then inspect remaining backend files for indirect guards, API v2 dispatch/replay gates and composite report/export paths; reconcile actual controls against `index.html` and the separate page-visibility policy. Do not read or mutate live permission rows, seed grants, change schema/source, or execute TEST absent separate authorization. Keep target resource/action additions and role mappings unapproved. Carry the confirmed `Presentation.html` removal into the later cleanup stage after a full reference/dependency census.

## Governance transition authorization endpoint pass — 2026-12-14

- Reviewed `Governance.gs` SHA `08079a638eb55b398ee9de947de6360ba09b8cbf` against target `index.html` SHA `99db8255043f6a05628e4c6732a2efb227a7a30f`.
- Classified 20 permission-guarded Governance endpoints; each has a direct server-call reference in `index.html`.
- Mapped current Create/Edit/Approve semantics for Meeting Management, Change Management, Approvals, Action Register, Document Control and Quality Management. Approval-like state transitions include meeting close, Change Request decisions, document review decisions, Quality inspection results, Quality Action verification/acceptance and NCR close.
- Confirmed each reviewed endpoint independently calls `assertProjectAssignment_(ctx, projectId)`; several mutating paths repeat permission and assignment checks after lock acquisition.
- Recorded unresolved workflow classification: terminal Unified Action transitions currently use Edit; meeting/NCR closure uses Approve; Change Request decisions use Approvals while ordinary transitions use Change_Management. Do not add new action verbs or merge resources without the workflow/segregation review.
- All 20 server calls are present in `index.html`; actual button visibility/disable behavior against effective grants is not yet verified. Backend gates remain authoritative.
- Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 12, `WORK_PACKAGE_STATUS.md` and `MASTER_CONTROL.md`. No new finding was added. No endpoint was invoked, no business rows were read, no source/schema/permission row/spreadsheet/Script Property/TEST/Production resource changed or was accessed; no tests/preflight were run.

### Exact next action

Continue the remaining Governance UI control-gate inspection in `index.html`: for the 20 endpoint call paths, identify the corresponding buttons/forms and whether their visibility/disabled state uses the matching effective resource/action grant or only role/status/assignment state. Record each mismatch without changing source. Then continue remaining backend helper/indirect guards, API v2 and idempotent replay authorization, and composite report/export action classification. Keep target grants and role mappings unapproved; do not access live permission rows, seed, change schema/source or execute TEST without separate authorization. Preserve the confirmed `Presentation.html` cleanup instruction for the later evidence-based cleanup stage.

## Governance UI action-gate mismatch — 2026-12-14

- Inspected `index.html` `renderGovernanceModule_()` and the form dispatch paths for all 20 Governance endpoints.
- Confirmed the whole multi-action form group is rendered only when the module Create grant is true (or trusted Administrator), instead of gating each contained operation by its endpoint action.
- This exposes Edit/Approve controls to Create-only users and hides authorized Edit/Approve workflows from users without Create across Change Management, Action Register, Meetings, Document Control and Quality Management.
- The backend still checks the exact resource/action and Project assignment; no authorization bypass was demonstrated. This is a UI visibility/availability mismatch.
- Extended existing DEP-100 / XWP-051 evidence; no duplicate finding was added. Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 12.5 and `DEPENDENCY_REGISTER.csv`.
- No source/schema/permission row/spreadsheet/Script Property/TEST/Production resource changed or was accessed; no tests or preflight were run.

### Exact next action

Continue the DEC-008/009 target UI gate census in `index.html`: inspect the remaining module forms and buttons for Create/Edit/Delete/Approve/Import/Export and DEC-013 Archive/Restore, comparing each visible control with the exact backend action. Extend existing findings/register dependencies where evidence fits; add no duplicate finding. Then inspect remaining indirect server-side guards, API v2/replay authorization and report/export paths. Keep role mappings and target grants unapproved; no live permission-row access, seeding, source/schema changes or TEST execution without separate authorization. Retain the user-confirmed `Presentation.html` removal instruction for the later cleanup stage after full reference/dependency checks.

## Target UI action-gate census — Project Register, WBS and exports — 2026-12-14

- Re-read current authoritative controls, decision log, work package status, handoff and relevant audit/dependency rows before continuing on `modernization/control-baseline`.
- Reviewed `Security.gs` fixed `getRolePageAccess_()` / `assertPageAccess_()`, target `index.html` `applyRoleNavigation_()`, `selectProjectTab()`, Project Register table, WBS rendering and report-export controls, and related Code.gs endpoints.
- Confirmed page navigation uses a separate fixed role map rather than effective per-resource View flags. Server data endpoints still enforce their own authorization checks; page visibility is not the security boundary.
- Confirmed Project Register Edit and Archive/Restore buttons are rendered without checking Projects Edit/Archive/Restore grants. Backend Project writers still enforce current Create/Edit actions; lifecycle endpoint still uses Projects.edit for both directions contrary to DEC-013.
- Confirmed WBS Structure panel and Module/Activity Edit/Archive controls use role-only `canManageWbs`; backend writer also requires WBS_Structure action. Activity entry panel is shown only for Schedule_Activities.create, although Edit-only users have an Edit path; no archived WBS restore route is exposed in the reviewed active-only data/UI path.
- Confirmed module report Export button visibility depends on tab name, while `apiGetProjectModuleReportData()` independently enforces module Export and Project assignment.
- Extended existing PMS-SEC-003 / PMS-SEC-014 / DEP-100 / DEP-101 evidence and added `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 13. No duplicate finding was created.
- No endpoint was invoked; no live business or permission rows were read; no source/schema/permission row/spreadsheet/Script Property/TEST/Production resource changed or was accessed; no tests/preflight were run.
- The earlier Governance mismatch remains confirmed: multi-action forms gated by Create only. `Presentation.html` remains approved for later cleanup only after full dependency/reference census; `ClientDeck.html` remains separate.

### Exact next action

Continue server-side authorization coverage beyond the direct endpoint inventory: inspect API v2 dispatch, completed idempotent replay, indirect helpers/resolvers and all remaining server-side files. In particular, reconcile PMS-SEC-013 replay reauthorization so a completed cached response cannot be disclosed after permission/assignment revocation; map each endpoint to the same current resource/action and Project-scope checks without re-executing mutations. Then complete composite report/export readers and the target UI control matrix for remaining module forms. Keep target grants and role mappings unapproved; no live permission-row access, seeds, source/schema changes, TEST execution or Production work without explicit authorization.

## API v2 and idempotent replay authorization pass — 2026-12-14

- Reviewed `Security.gs` SHA `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`: `apiDispatchV2`, request/response validators, `apiDispatch`, private API allowlist/auth wrappers, idempotent endpoint list, Project-scope derivation and `dispatchIdempotentMutationV2_`.
- Confirmed authentication, allowlisting, structural validation, actor/endpoint/Project/key/payload fingerprint binding, ledger uniqueness checks, IN_PROGRESS reservation, after-image verification and indeterminate recovery are present and should be preserved.
- Confirmed PMS-SEC-013: a matching unexpired COMPLETED row returns parsed `Response_JSON` before `apiDispatch()` and before endpoint resource/action and Project-assignment checks. Current authentication is refreshed, but current authorization is not. A revoked yet still authenticated user may retrieve the cached response during the retention period.
- Recorded required correction: a side-effect-free, endpoint/action/Project-specific authorization check must run before returning cached data; do not re-execute the mutation. Some endpoint authorization depends on record identity, transition state, recipient, ownership or approval segregation, so a static one-pair map may be insufficient.
- Structural request/response validators and authentication wrappers are not authorization. Existing PMS-SEC-013 remains OPEN / VERIFIED_CURRENT_SOURCE; no duplicate finding.
- Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 14, `WORK_PACKAGE_STATUS.md` and `MASTER_CONTROL.md`. No API dispatch/replay was attempted, no idempotency ledger or business rows were read, and no source/schema/permission/spreadsheet/Script Property/TEST/Production resource changed or was accessed. No tests/preflight were run.

### Exact next action

Complete endpoint-by-endpoint API v2 authorization coverage: validate every idempotent endpoint's Project-scope derivation, identify the exact current action/record/transition authorization needed for safe replay, and inventory non-idempotent endpoints that rely on endpoint guards. Then continue remaining indirect helpers and composite report/export readers. Extend existing PMS-SEC-013/other audit records without duplicates. Keep all changes at static-audit/documentation level; no source edits, live ledger/permission access, seeds, TEST or Production actions without explicit authorization.

### Idempotency Project-scope derivation crosswalk — 2026-12-14

- Compared all 60 `PMS_IDEMPOTENT_MUTATION_ENDPOINTS_` entries with `idempotencyProjectScope_()`.
- 47 endpoints use explicit Project-first-argument mapping; five use explicit positional mapping. The remaining eight were reviewed: two are global operations (Create Project; Administrator-only calendar version creation), and five expose Project_ID in payload objects discovered by generic traversal.
- Confirmed `apiArchiveExecutionRecord(recordTypeValue, recordIdValue, projectIdValue, archiveFlag, reason)` is missing from the positional mapping although Project_ID is argument 3. Its idempotency scope key and ledger Project_ID are therefore empty for this Project-scoped operation.
- The canonical payload fingerprint includes all arguments, including Project_ID; a different Project payload with the same actor/endpoint/key conflicts rather than replaying another Project's response. No cross-Project response disclosure was demonstrated. This remains a scope-integrity/correctness defect, not an expansion of PMS-SEC-013's replay disclosure claim.
- Target correction is to add argument index 2 (zero-based) for this endpoint and verify ledger Project_ID. Preserve existing WBS privileged-role, WBS_Structure action, Project assignment, record ownership and active-Project checks.
- Recorded in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 14.5 and `WORK_PACKAGE_STATUS.md`. No API request was dispatched and no live idempotency ledger was accessed.

### Exact next action

Continue composite report/export reader authorization review and remaining indirect helper coverage. In parallel, retain PMS-SEC-013 as the completed-response current-authorization gap and carry the `apiArchiveExecutionRecord` Project-scope mapping defect as a targeted idempotency correction. No source changes, ledger/permission access, seeds, TEST or Production work without explicit authorization.

## Composite reader and export source authorization pass — 2026-12-14

- Reviewed current Code.gs composite readers/exporters and target `index.html` consumers.
- Positive patterns preserved: Project Overview, Portfolio, Executive Dashboard, Portfolio Controls Summary, Project Controls Inputs and Progress/Weekly Reports filter source datasets by each resource's View grant and Project scope; module report export enforces the selected resource's Export grant; Executive Dashboard audit rows remain trusted-Administrator-only.
- Confirmed PMS-SEC-015: `apiGetProcurementFinancialData()` requires Procurement and Financial View but unconditionally returns active MAIN_WBS IDs/names without WBS_Schedule.view. Target UI uses these references in optional Module selectors. Limited cross-resource metadata exposure; Project assignment and the two primary source View grants remain enforced.
- Confirmed PMS-SEC-016: `apiExportScopedDatasetCsv('schedule')` checks WBS_Schedule.export but includes Milestones and Deliverables rows, which have separate resource Export actions. Target correction is remove them from the bundle or independently require their Export grants before inclusion.
- Confirmed PMS-API-008: `apiArchiveExecutionRecord(recordTypeValue, recordIdValue, projectIdValue, archiveFlag, reason)` is idempotent but its third positional Project_ID is missing from `idempotencyProjectScope_()`; the ledger's Project_ID and scope key omit Project. Payload fingerprint prevents different Project arguments from replaying; no cross-Project response disclosure was demonstrated.
- Added audit findings PMS-SEC-015, PMS-SEC-016 and PMS-API-008; dependencies DEP-103, DEP-104 and DEP-105. Existing PMS-SEC-013 remains the distinct completed-response reauthorization gap.
- Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 15, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `WORK_PACKAGE_STATUS.md` and `MASTER_CONTROL.md`.
- No API/export was invoked; no live business, permission or idempotency ledger rows were accessed; no source/schema/permission/spreadsheet/Script Property/TEST/Production resource changed. No tests/preflight were run.

### Exact next action

Continue backend helper and endpoint coverage for composite reads and exports not yet classified, including remaining API v2 endpoint mappings, EVM/report data sources, PMO digest/alert/snapshot readers and all export entry points. For each composite response/export, reconcile every source table with its resource View/Export action and Project filter; preserve trusted-Administrator-only audit/system data and current endpoint guards. Then complete target UI action gates for remaining Import/Export and lifecycle controls. Do not change source, grants or schema; do not access live permission/ledger rows or execute TEST absent explicit authorization.

## Team Workload composite reader follow-up — 2026-12-14

- Inspected `apiGetGanttAndBaselines()`, `apiGetTeamWorkloadData()`, `apiGetProjectReferenceNames()`, `apiGetCrossModuleWorkData()`, `apiGetScheduleRiskData()` and `apiGetAlertThresholdsData()`.
- Positive controls: Gantt requires Gantt_Chart.view and independently gates WBS_Schedule and Projects source data; Project Reference Names gates Projects, WBS Schedule and Team Workload maps independently; Cross-Module Work and Schedule Risk gate Milestones/Deliverables/Permits by source View and visible Project IDs; Alert Thresholds gates workload, financial and procurement data by their View grants.
- Extended PMS-SEC-015: both `apiGetProcurementFinancialData()` and `apiGetTeamWorkloadData()` return MAIN_WBS IDs/names without WBS_Schedule.view.
- Added PMS-SEC-017: `apiGetTeamWorkloadData()` returns Project_Name labels for assigned/global Project IDs without Projects.view. The Team Workload records remain limited to the caller's assigned/global Project set.
- Added DEP-106 and refined DEP-103; updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` sections 15.5–15.6, `MASTER_AUDIT_REGISTER.csv` and `DEPENDENCY_REGISTER.csv`.
- No API was invoked and no live rows were read. No source/schema/permission/spreadsheet/Script Property/TEST/Production resource changed; no tests/preflight were run.

### Exact next action

Continue remaining composite reporting/export and endpoint/helper authorization paths not yet classified. Prioritize EVM readers and export bundle, Project/Team Workload data source scope, PMO snapshot/digest readers and the remaining API v2 endpoint map. For each returned source field, distinguish source resource permission from Project assignment and role-only safeguards. Keep all changes at static audit/documentation level until explicit implementation authorization.

## EVM authorization crosswalk — 2026-12-14

- Reviewed `EVM.gs` SHA `ec161fd25af732afbcd511bc71765d3e142ca431`.
- Classified all ten EVM endpoints: baseline/evidence/actual-cost/period-control creation and period calculation use Financial_Monitoring.create; baseline/evidence/actual-cost/period-control review/approval use Financial_Monitoring.approve; EVM ledger reader uses Financial_Monitoring.view.
- Confirmed `evmRequireProject_()` applies canonical Financial_Monitoring action, Project assignment and active-Project checks for all paths.
- Confirmed approval segregation (creator/submitter cannot approve own baseline/evidence/cost/period control) and independent baseline revision, period state, record ownership and evidence/source-link validations.
- Confirmed EVM read and EVM CSV export remain within Financial_Monitoring resource scope; all ten EVM idempotent endpoints are explicitly Project-first-argument mapped.
- No new authorization finding. Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 16, `WORK_PACKAGE_STATUS.md` and `MASTER_CONTROL.md`. No EVM endpoint or live data was accessed; no source/schema/permission/spreadsheet/Script Property/TEST/Production resource changed; no tests/preflight were run.

### Exact next action

Continue remaining report/export and API helper paths not yet semantically classified. Reconcile any composite export source tables to their individual Export grants; inspect remaining indirect authorization helpers and endpoint maps, including PMO snapshot/digest outputs and any non-idempotent EVM/report dispatch paths. Preserve the confirmed PMS-SEC-013 replay reauthorization gap and PMS-API-008 scope mapping correction. No source edits, live permission/ledger reads, seeds, TEST or Production actions without explicit authorization.

## Current register census and programme state — 2026-12-14

Read-back verification after the latest audit additions:
- `MASTER_AUDIT_REGISTER.csv`: 93 unique finding IDs.
- `DEPENDENCY_REGISTER.csv`: 102 unique dependency IDs.
- Latest findings: PMS-SEC-015 (WBS reference metadata), PMS-SEC-016 (composite schedule export source grants), PMS-SEC-017 (Project-name metadata through Team Workload), PMS-API-008 (idempotency Project-scope mapping).
- Latest dependencies: DEP-103, DEP-104, DEP-105 and DEP-106.
- Work packages WP-01, WP-02, WP-03, WP-05, WP-06 and WP-07 remain AUDITING; WP-04 and WP-08 remain NOT_STARTED.
- Overall programme remains AUDIT / PREPARATION — NOT READY FOR IMPLEMENTATION OR DEPLOYMENT. Acceptance scenarios have not been executed. Historical totals earlier in this handoff are dated checkpoints and are superseded by this read-back for the two live CSV registers.


## PMO digest, escalation and snapshot authorization crosswalk — 2026-12-14

- Continued the server-side PMO authorization audit using current `Code.gs` SHA `0531ce3706fa77fa894a5bec81caea1532874b84`.
- Reconciled Alert Thresholds and Schedule Risk readers: both require Projects View, constrain Projects to the caller's assigned/global set, and independently gate their contributing Team Workload, Financial Monitoring, Procurement, Milestones, Deliverables and Permits sources by their own View grants. Unified digest and escalation-candidate construction reuse these guarded readers; no new composite source bypass was found.
- Confirmed `apiGetSnapshotsAndTemplatesData()` admits blank/PORTFOLIO snapshot rows for non-global privileged management readers. This is already PMS-SEC-010; no duplicate. Preserve its required correction: restrict global/legacy unscoped snapshots to trusted global Administrators, without relabelling or deleting historical values.
- Confirmed manual digest email still uses privileged-management role + Projects View rather than a dedicated Dispatch action, and manual/scheduled duplicate-send protection remains absent. Existing PMO matrix, PMS-API-004 and DEP-087 govern; no duplicate finding.
- Confirmed digest trigger configuration independently requires trusted Administrator context and scheduled handler validates installed trigger identity. Preserve this system-only safeguard; no Script Properties or triggers were accessed.
- Confirmed snapshot capture still uses Projects Edit and escalation upsert uses Projects Edit for both create/update. Target PMO_Snapshots.create and PMO_Escalations.create/edit remain proposed, not approved or implemented. Existing DEP-100 and DEP-075 apply.
- Confirmed source read-state, metric scope and escalation integrity are already covered by PMS-REP-005 through PMS-REP-009 and DEP-076 through DEP-080.
- Added section 17 to `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md`. No new finding/dependency was justified.
- Static review only: no endpoint, snapshot/escalation/Project/audit/permission row, Script Property or trigger was accessed; no email was sent; no source/schema/permission/spreadsheet/TEST/Production resource changed; no tests/preflight were run.

### Exact next action

Continue the remaining API v2 non-idempotent endpoint and indirect-helper authorization crosswalk, then finish remaining report/export entry points and UI Import/Export/lifecycle action-gate parity. Preserve existing PMS-SEC-013 and PMS-API-008 distinctions. Do not modify source, grants or schema, inspect live permission/ledger rows, execute TEST, or touch Production without explicit authorization.


## Non-idempotent privileged system endpoint review — 2026-12-14

- Continued from the recorded PMO digest/snapshot authorization crosswalk and exact next action.
- Reviewed the private API allowlist, API dispatch/authentication wrappers, and the high-impact non-idempotent database/system endpoints: database backup, header-only template creation, Start Fresh, and Google Sheets import.
- Confirmed the dispatch allowlist and direct-call wrappers enforce authentication; each reviewed database-transfer operation also invokes the internal trusted-Administrator guard. Destructive reset/import recheck Administrator authority inside the mutation lock. Backup/template operations use lock protection and attempt cleanup of created files/audit records after failure.
- Confirmed Start Fresh requires exact typed confirmation and captures affected-sheet snapshots before clearing; import checks source/target tab coverage, exact ordered headers, target snapshots, source stability and a pre-import backup before applying the plan.
- These source-level safeguards do not resolve TEST isolation. Existing PMS-SEC-018 / DEP-082 and PMS-SEC-019 / DEP-083 remain open; no duplicate findings were added. Administrator authority is not a substitute for a separately verified TEST target.
- Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 18. No application code, schema, permissions, live rows, spreadsheet, Script Property, trigger, TEST or Production resource was accessed or changed. No endpoint, backup, import, reset, migration, test or deployment was run.

### Exact next action

Complete the remaining non-idempotent API endpoint authorization inventory and indirect helper/resolver coverage, with particular attention to user/role administration, presentation publishing/token lifecycle and other externally visible or side-effecting endpoints. For each endpoint, distinguish authentication, trusted-Administrator safeguards, resource/action permission, Project assignment, record ownership/state and any external side effect. Then close the remaining report/export and UI Import/Export/lifecycle action-gate census. Reuse existing findings and dependencies; add no duplicates. Keep this static and documentation-only; do not access live permission/ledger rows, send email, generate/publish decks, change source/schema/grants, execute TEST, or touch Production without explicit authorization.


## User/role administration and Client Presentation authorization checkpoint — 2026-12-14

- Completed the next source-level tranche for user/role administration and Client Presentation publishing/token lifecycle.
- User-list reads require Users_Admin.view; user creation and status changes use Users_Admin.create/edit with locking, validation, audit and rollback controls. Profile update, password reset and permanent deletion require trusted Administrator authority; deletion also checks governed references and protects the last trusted Administrator. Role access data is returned only to trusted Administrators and sensitive token/password/hash fields are redacted.
- Client Presentation generation uses privileged-management role + Projects.edit + Project assignment and rechecks before write. Default generation is local/deterministic; billable Gemini requires two flags, with billable use still prohibited. The View-scoped options endpoint exposes Share_Token/shareUrl (existing PMS-SEC-012); the public token reader checks unique token + PUBLISHED and sanitizes output, but revocation/expiry and archived-Project denial remain absent (existing PMS-SEC-008 / DEP-072). The presentation database-binding mismatch remains PMS-SCH-031 / DEP-071.
- No new finding/dependency was added. Evidence and boundaries are in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 19. No live user/role/credential/session/assignment/permission/deck/Project/audit rows were accessed; no account action, password reset, deck generation/publication, external AI call, email, Script Property, test, migration or deployment was run.
- Current register census remains 93 unique audit finding IDs and 102 unique dependency IDs. WP-01/02/03/05/06/07 remain AUDITING; WP-04/08 remain NOT_STARTED; Gate 1 remains OPEN and Gates 2–6 NOT_STARTED. Programme remains AUDIT / PREPARATION — NOT READY FOR IMPLEMENTATION OR DEPLOYMENT.

### Exact next action

Continue the remaining externally visible/non-idempotent endpoint and indirect-helper inventory only where not already covered; then complete the report/export source-to-resource Export-grant matrix and the UI Import/Export plus Project/WBS/execution Archive/Restore action-gate parity census. Reconcile each UI control to its backend endpoint, resource/action gate, Project assignment, role-only safeguard and external side effect. Reuse existing findings/dependencies; do not duplicate or reopen binding decisions. Keep the work static and documentation-only; do not access live permission/ledger/business rows, send email, generate/publish decks, change source/schema/grants, execute TEST or touch Production without explicit authorization.


## Report/export and UI lifecycle gate census — 2026-12-14

- Completed the current `apiExportScopedDatasetCsv()` resource/action crosswalk and reviewed both HTML templates' Governance/Export UI, Project Register lifecycle controls, WBS/execution archive controls, database-transfer modal and active web-app routing.
- Export datasets: portfolio (Projects), workload (Team_Workload), procurement (legacy Procurement/Procurement_Logistics alias), financials (legacy Financial_Monitoring/Financials alias), schedule (WBS_Schedule plus Milestones and Deliverables), progress, weekly_reports, quality and EVM (Financial_Monitoring/Financials). Project-scoped outputs are filtered to the selected Project; portfolio output is restricted to the caller's global/assigned Project set; an export audit event is written. The schedule bundle's Milestones/Deliverables grant omission remains PMS-SEC-016 / DEP-104; legacy permission aliases remain PMS-REP-001.
- Both templates render all nine Governance/Export buttons to non-Administrators too; backend resource/action gates remain enforced. This is UI parity under existing PMS-SEC-003, not a demonstrated backend bypass. Project Register controls and role-only WBS/execution controls/no-Restore paths are also already covered by PMS-SEC-003 / PMS-SEC-014 and DEC-013.
- The active `doGet()` serves `index.html` and the public deck viewer `ClientDeck.html`; preserve ClientDeck. `Presentation.html` is not selected by doGet and no include reference was found in index.html or Code.gs during this pass. Keep it as a cleanup candidate until repository-wide source/build/deployment references are checked; do not delete it prematurely.
- Database transfer UI exists in index.html; backup/template/import/Start Fresh backend operations retain trusted-Administrator checks, but DEP-082/DEP-083 TEST-target isolation remains open. No transfer or lifecycle endpoint was run; no CSV generated; no source file deleted/changed; no data, Script Property, TEST or Production resource touched.
- Detailed evidence is in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 20. No new finding/dependency was added.

### Exact next action

Finish the repository-wide dependency/reference scan for `Presentation.html` and other cleanup candidates, including Apps Script template calls, includes, HTML navigation and deployment/build references; retain ClientDeck.html. Then reconcile any remaining non-idempotent side-effecting endpoints and update the UI/action-gate crosswalk only where evidence is new. Preserve the existing PMS-SEC-003, PMS-SEC-016, PMS-SEC-014, PMS-REP-001 and DEP-082/DEP-083 records. Continue static/documentation-only; do not delete source, run imports/exports/backups/resets, change grants/schema, execute TEST or touch Production without explicit authorization.


## Approved unused-template cleanup — 2026-12-14

- Completed the source inventory-wide reference scan for `Presentation.html`. No runtime include/template reference was found in the other inventoried source files. The active `doGet()` serves `index.html` for the dashboard and `ClientDeck.html` for public deck rendering.
- Removed root `Presentation.html` under the user's prior explicit approval. Updated `SOURCE_INVENTORY.csv` to `REMOVED_UNUSED`, retaining original counts as historical metadata and recording the reason. `ClientDeck.html` was preserved. Historical audit text naming the old template remains historical evidence, not a current dependency.
- Commit for deletion: `e534ee67335559cd9c22b671e0eb22f00b8fd9c9`. No other source file, application behavior, schema, permission, data, Script Property, trigger, TEST or Production resource was changed. No deployment/test was run.

### Exact next action

Continue the remaining non-idempotent side-effecting API endpoint inventory and indirect helper coverage not yet semantically classified. Then reconcile remaining UI controls in the active `index.html` and `ClientDeck.html` against backend resource/action gates, Project assignment, role-only safeguards and side effects. Preserve the existing audit/dependency IDs and do not duplicate completed findings. Keep static/documentation-only except for already-authorized cleanup; do not modify application behavior, schema or grants, access live data, execute TEST or touch Production without explicit authorization.


## Register census correction — 2026-12-14

A fresh quote-aware CSV parse of the current `MASTER_AUDIT_REGISTER.csv` confirms **93 unique nonblank finding IDs** (97 parsed CSV records including the header, with four blank trailing records ignored). The current `DEPENDENCY_REGISTER.csv` contains **102 unique dependency IDs**. This supersedes the earlier 94-finding count in this handoff. No register rows were added, removed or changed during this recount.


## Public role-permission bootstrap finding — 2026-12-14

- Static endpoint/helper inventory found public `initializeDefaultRolePermissions()`, absent from the private 107-entry API allowlist and therefore not wrapped by `installApiAuthenticationGuards_()`. Its active/effective-user equality check is not a reliable owner test in the source-documented `Execute as: User accessing the web app` mode. It calls `seedDefaultPermissions_()`, which can add missing Role_Permissions rows and fill blank action flags from role ceilings without a dedicated audit event.
- Added PMS-SEC-018 and DEP-107. Existing PMS-SEC-001 remains the fail-closed permission-resolution/seed semantics finding; PMS-SEC-011 remains the public database-migration wrapper finding. Actual deployment execution mode and invocation history were not inspected. No function or live permission row was accessed or modified.
- Current register census after addition: **94 unique nonblank audit findings** and **103 unique dependencies**. Other inventory totals remain as last recorded; they were not re-counted in this tranche.
- Detailed evidence: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 22.

### Exact next action

Continue the source-wide inventory of public, non-allowlisted Apps Script functions and indirect write helpers, with special attention to the duplicate `initializeFirstAdministrator` declarations in `InitialSetup.gs` and `FreshDatabaseAdminBootstrap.gs`; establish actual Apps Script global-name resolution and owner/TEST-target protections before classifying any additional issue. Then close the remaining active `index.html` action-gate paths and reconcile the post-cleanup source inventory. Do not execute bootstrap/migration/reset functions, inspect live Script Properties or permission rows, alter deployment settings, or touch TEST/Production without explicit authorization.


## Duplicate Administrator bootstrap declaration — 2026-12-14

- Found two public top-level `initializeFirstAdministrator` declarations: one in `FreshDatabaseAdminBootstrap.gs` (explicit fresh database ID, configured-owner and target checks) and one in `InitialSetup.gs` (reads `PM_INITIAL_ADMIN_EMAILS`, initializes trusted-admin allowlist, deletes bootstrap property). Apps Script files share a global scope; the duplicate name creates a collision. Repository metadata does not establish which declaration currently resolves.
- The no-argument version ultimately relies on active/effective-user equality through `setPMSuperAdminEmails_()`, which is not a reliable owner proof in the documented execute-as-user WebApp mode. Added PMS-SEC-019 / DEP-108. Keep distinct from PMS-SEC-018 (permission-matrix initializer) and PMS-SEC-011 (database migration wrapper).
- Current register census: **95 unique nonblank audit findings** and **104 unique dependencies**. No bootstrap was invoked; no Script Property, deployment, account, permission row, TEST or Production resource was accessed or changed.
- Evidence: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 23.

### Exact next action

Continue classifying the remaining public non-allowlisted functions and editor/trigger entry points, then inspect the full API/helper call graph for mutation helpers that rely on caller-side authorization. Resolve the duplicate bootstrap names through a proposed source change only after the authorization boundary and single bootstrap sequence are documented; do not edit application source in this audit phase. Do not execute bootstrap, migration, reset, email or deck functions; do not inspect live Script Properties or change deployment settings; do not touch TEST or Production without explicit authorization.


## Public entry-point and mutation-helper inventory — 2026-12-14

- Completed the source-wide top-level function comparison against the 107-entry API allowlist. Public helper dispositions and indirect mutation-helper coverage are recorded in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 24.
- The active `index.html` has one direct `google.script.run` call, routed through `apiDispatchV2`; no direct UI call to unallowlisted bootstrap/diagnostic/trigger helpers was found. `ClientDeck.html` has no server RPC call.
- Editor/trigger/public exceptions were classified: public deck token reader (intentional; PMS-SEC-008/012), scheduled digest trigger handler (trigger UID checked; duplicate-send gap PMS-API-004 remains), configured TEST/first-admin initializers and read-only schema audit have internal owner/target safeguards, while the permission seeder and duplicate first-Administrator declaration are separately recorded as PMS-SEC-018/DEP-107 and PMS-SEC-019/DEP-108.
- Indirect gates confirmed: Change Set application uses Approvals.approve + active Project + verified actor and journal/baseline transaction controls; EVM mutations use Financials action + active Project + source ownership/ancestry helpers; Governance operations use dynamic per-action checks. Legacy Financials alias remains PMS-REP-001. Direct callable API wrappers' missing strict request-schema parity remains PMS-API-006.
- Current register census: **95 unique nonblank audit findings** and **104 unique dependencies**. No further finding/dependency added in this tranche.
- No Apps Script settings/file order/Script Properties/triggers/live data or permission rows were accessed. No API/helper, email, deck, backup, import, reset, migration, TEST or Production action was executed. No application source or data was changed.

### Exact next action

Continue the active `index.html` UI-to-endpoint action-gate matrix for Governance, Quality, EVM and remaining report/detail surfaces. Verify each rendered control's visibility condition, called API, backend resource/action, Project/record ownership and workflow-state guard; distinguish intentional role/Administrator safeguards from configurable actions under DEC-008/009/013. Reuse PMS-SEC-003, PMS-SEC-018/019, PMS-API-004/006 and existing WP-specific findings; add records only for genuinely new verified gaps. Keep this static/documentation-only and do not modify application source, deployment, grants, Script Properties, TEST or Production.


## Governance/Quality UI action-gate and drawer review — 2026-12-14

- Reviewed active `index.html` Governance/Quality renderer and form submission routing. `apiGetGovernanceData` applies Project assignment and resource View flags; submit calls route through `apiDispatchV2` with idempotency keys. Backend resource/action gates remain authoritative.
- Found a Meetings visibility mapping defect: UI computes its form visibility from Quality_Management instead of Meeting_Management. Added evidence to existing PMS-SEC-003. The single Create flag also gates Edit/Approve forms across Governance/Quality; this remains within PMS-SEC-003 / DEP-100.
- Governance/Quality forms are inline static panels rather than button-triggered drawers/popups, contrary to DEC-010. Added PMS-UI-001 / DEP-109. This is separate from authorization visibility.
- No dedicated EVM entry/approval forms or EVM API calls exist in active index.html; Project Controls currently shows a read-only EVM summary. Record this as remaining WP-07/WP-06 UI coverage, not a backend authorization bypass.
- Current register census: **96 unique nonblank audit findings** and **105 unique dependencies**. No form was submitted and no live data, EVM, governance, quality, Script Property, TEST or Production resource was accessed or changed.
- Evidence: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 25.

### Exact next action

Continue the active `index.html` action-gate census for Project Controls registry, Progress/Weekly Reports, Procurement/Financial, Team Workload, Gantt/WBS and database-transfer surfaces. For each control, map visibility to its backend endpoint, resource/action, Project assignment, record ownership, state and side effects. Keep DEC-010 drawer compliance as a separate UI refactor requirement. Preserve PMS-SEC-003, PMS-UI-001, PMS-SEC-016, PMS-REP-001, PMS-API-004/006 and existing data findings; add only genuinely new verified gaps. No source implementation, API invocation, TEST execution or Production action is authorized in this audit pass.


## Deliverables/Approvals generic-save authorization finding — 2026-12-14

- Found that `apiSaveProjectControlRecord()` checks only Create or Edit and persists full payloads for Deliverables and Approvals. Their UI forms expose final approval outcomes (Approved/Approved with Comments/Rejected; and Approved/Approved with Conditions/Rejected), but the generic writer does not require the corresponding Deliverables.approve or Approvals.approve grant. Create/Edit-only callers can therefore record approval outcomes without Approve authority.
- Added PMS-SEC-020 / DEP-110. This is separate from PMS-GOV-007 (field/enum validation) and PMS-SEC-003 (UI action visibility). Evidence is in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 26.
- Current register census: **97 unique nonblank audit findings** and **106 unique dependencies**. No endpoint or registry record was accessed or changed.

### Exact next action

Continue the active UI action-gate census for Progress/Weekly Reports, Team Workload, Procurement/Financial and Gantt/WBS controls. In particular, inspect whether any generic writer can set approval/decision fields without Approve, whether Create/Edit-only forms expose inappropriate actions, and whether each form follows DEC-010. Reuse PMS-SEC-003, PMS-UI-001, PMS-SEC-020, PMS-GOV-007, PMS-API-004/006 and existing data findings; add only new verified gaps. No API invocation, source implementation, TEST or Production action is authorized in this audit pass.


## Progress/Weekly, registry, workload and financial UI action-gate review — 2026-12-14

- Project Controls, Progress/Weekly, Team Workload and Procurement/Financial backend readers return distinct action flags and writer endpoints enforce Create/Edit/Delete/Approve as applicable. UI Edit/Delete and Progress Approve/Reject buttons are individually gated; combined Create-or-Edit form visibility still shows an Add form to Edit-only users, captured under PMS-SEC-003.
- Found Progress/Weekly CSV export always visible and implemented entirely in browser state; `exportPhase8Csv()` ignores returned `progressExport` / `weeklyExport` flags. Added evidence to existing PMS-SEC-003; require matching Export action and preferably a server-side export recheck.
- Expanded PMS-UI-001 / DEP-109 to include inline static forms in Project Controls registry, Progress, Weekly Reports, Team Workload and Procurement/Financial in addition to Governance/Quality. DEC-010 drawer compliance is separate from action authorization.
- No new finding/dependency added. Register census remains **97 unique findings / 106 unique dependencies**. No export/API/form/live row or TEST/Production resource was accessed or changed.
- Evidence: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 27.

### Exact next action

Complete the remaining active `index.html` Gantt/WBS and database-transfer action-gate census, especially module/activity/task/sub-task archive and restore controls, report/print/export actions, and import/reset UI confirmation parity. Reconcile each control to backend permission, Project/record ownership, hierarchy/ancestry and lifecycle state checks. Preserve DEC-013 separate Archive/Restore and existing PMS-SEC-003/PMS-UI-001/PMS-SEC-020/DEP-082/DEP-083 records. Static review only; do not invoke transfer, archive, restore, export, migration or TEST/Production endpoints.


## WBS/Gantt, report/export and database-transfer UI gate census — 2026-12-14

- Active WBS/Activity/Task/Sub-Task controls remain role-only and archive-only; no Restore UI/discovery exists. Backend guards remain in place; this is within PMS-SEC-003 / PMS-SEC-014 and DEC-013.
- Project Overview report, WBS/Gantt report and Progress/Weekly CSV/Print are client-side outputs from View-scoped data and do not check the corresponding Export grants. Other module report exports use `apiGetProjectModuleReportData()` and correctly require resource Export. Added these specific gaps to existing PMS-SEC-003.
- PMO Tools displays Database Import/Export (Admin) to all users; backend still enforces trusted Administrator. Hide the control for non-Administrators in the target UI. DEP-082/083 TEST isolation remains open.
- No export, print, lifecycle or transfer operation was executed. No new finding/dependency added. Register census remains 97 findings / 106 dependencies.
- Evidence: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 28.

### Exact next action

Complete the remaining active UI-to-backend census for WBS Activity/Module create/edit forms, progress sync controls, report/export permissions and project archive/restore, then reconcile all findings with DEC-008/009/010/013 and the dependency register. After the UI census, return to WP-02 canonical permission resolver/Role Permissions data contract and WP-03 typed FK/consumer reconciliation without reopening completed audits. Static review only; do not invoke APIs, execute transfers, change source/schema/grants, run TEST or touch Production.


## WBS action-gate and Progress-to-schedule authorization review — 2026-12-14

- WBS Module form/row controls use role-only `canManageWbs`; Add Task/Add Sub-Task controls are always shown; Activity Edit can be shown while the Activity form remains hidden for Edit-only users. No Restore UI exists. Added these UI action mismatches to PMS-SEC-003.
- Expanded PMS-UI-001 / DEP-109 to include inline Module, Activity, Task and Sub-Task forms, contrary to DEC-010.
- Found Progress approval can sync linked Activity progress without explicit WBS_Schedule.edit. `apiSaveProgressLog` uses a privileged-role helper; `apiReviewProgressLog` does not, and neither requires WBS_Schedule.edit. Added PMS-SEC-021 / DEP-111. Schedule sync should require Progress.approve plus WBS_Schedule.edit; approval-only behavior remains distinct.
- Current register census: **98 unique nonblank audit findings** and **107 unique dependencies**. Evidence: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 29. No endpoint/data/grant/source/TEST/Production resource was accessed or changed.

### Exact next action

Complete the remaining WBS/Gantt and database-transfer UI parity check, then resume WP-02 permission-contract reconciliation and WP-03 typed FK/consumer reconciliation. Specifically verify all WBS action controls and server gates after accounting for PMS-SEC-003/021, then reconcile any indirect schedule/progress writer that updates Activities or project roll-ups. Preserve DEC-008/009/010/013 and existing finding IDs; do not repeat completed API inventory. Static/documentation-only; no API execution, data change, grant change, TEST or Production action.


## WBS Archive/Restore backend permission finding — 2026-12-14

- Confirmed `apiSetWbsRecordArchived()` (Module/Activity) and `apiArchiveExecutionRecord()` (Task/Sub-Task) both authorize archive and restore through `assertPrivilegedWbsRole_(projectId, 'edit')`. The helper checks the hard-coded privileged role and WBS_Structure.edit; neither endpoint uses WBS_Structure.archive or WBS_Structure.restore based on the requested operation.
- Added PMS-SEC-022 / DEP-112. This is the backend action-gate gap under binding DEC-013, separate from PMS-SEC-003's role-only UI visibility/no-Restore controls and PMS-SEC-014's Project lifecycle finding. Keep all existing ownership, hierarchy, child/reference, active-Project, audit and rollback safeguards.
- Current register census: **99 unique nonblank audit findings** and **108 unique dependencies**. No lifecycle API or data row was accessed or changed.
- Evidence: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 30.

### Exact next action

Complete the remaining WBS UI/create/edit and database-transfer confirmation census. Then resume WP-02 canonical permission resolver and role/action data contract, explicitly mapping DEC-013 Archive/Restore without translating Edit grants, and WP-03 typed FK/consumer reconciliation from the recorded checkpoint. Do not execute archive/restore, migration, backup/import/reset, or any TEST/Production operation; do not modify source/schema/grants without authorization.


## WBS Structure role-ceiling cross-check — 2026-12-14

Confirmed `apiSaveMainWbs()`, `apiSaveSubActivity()` and `apiSaveTask()` use `assertPrivilegedWbsRole_()` for ordinary Create/Edit, so a trusted Administrator grant to a non-privileged role is still blocked by the hard-coded role list. Added this source evidence to existing PMS-SEC-001; no new finding/dependency. PMS-SEC-022 remains the separate Archive/Restore action mismatch. DEC-009 requires configurable actions; retain all Project/ownership/ancestry/reference safeguards.


## WP-02 canonical permission contract continuation — 2026-12-14

- Re-read the Role Permission Contract Audit and verified the current source/schema boundary: 27 resource keys, 7 required roles, 7 actions and 10 Role_Permissions columns. DEC-013 adds two required action fields (Can_Archive/Can_Restore); manifest, runtime header ensure, dictionary and resolver do not yet contain them.
- The resolver still caps configured grants by hard-coded role ceilings, lets the last duplicate role/resource row win, inherits the role ceiling for a missing row, and treats blank flags as false until the ceiling-based seed fills them. This remains PMS-SEC-001 / DEP-073 and the approved target is fail-closed explicit grants.
- The active `index.html` Role Permissions Matrix is read-only and slices the first eight columns, hiding Can_Import/Can_Export; no authenticated permission write API was found. `Presentation.html` has been removed; `ClientDeck.html` is not an admin template.
- Cross-resource action findings now linked to the contract: PMS-SEC-020/DEP-110 (approval decisions require Approve), PMS-SEC-021/DEP-111 (Progress sync requires WBS_Schedule.edit), PMS-SEC-022/DEP-112 (WBS Archive/Restore separate from Edit), PMS-SEC-018/019 (public/duplicate bootstrap entry points), plus PMS-SEC-001/003 and PMS-UI-001.
- Current register census: **99 unique nonblank findings / 108 unique dependencies**. Detailed current contract and addendum are in ROLE_PERMISSION_CONTRACT_AUDIT.md.
- No source, manifest, dictionary, Role_Permissions row, Script Property, deployment setting, TEST or Production resource was changed or accessed.

### Exact next action

Proceed to WP-03 typed foreign-key and consumer reconciliation from the established checkpoint: reconcile each relationship against actual writer, reader, validator, and UI/report consumer; continue table-specific field type/requiredness verification; preserve the five unclassified dictionary fields until source evidence supports classification; reconcile EVM source-array provenance under PMS-SCH-022. Do not repeat completed role resolver, permission storage, or authorization reviews. Keep the work static/documentation-only; no schema/source/grant changes, live row access, TEST execution or Production activity.


## WP-03 EVM source-array provenance consumer reconciliation — 2026-12-14

- Revalidated both immutable EVM snapshot arrays against current writer, validator, reader, Project Controls consumer, raw EVM reader/export and import path. The writer stores approved cumulative EV/Actual Cost source IDs; its uniqueness checks are scoped to Project/baseline slices. Latest reader validates only EV array shape, does not parse Actual Cost array and does not resolve either array member-by-member. Project Controls uses this reader and masks errors as unavailable; apiGetEvmProjectData and EVM CSV export return raw arrays; import has no row-level provenance preflight.
- Updated only the two EVM_Period_Snapshots relationship-register rows and matching dictionary evidence notes to name these consumers; classifications and schema remain unchanged. This sharpens existing PMS-SCH-022 / DEP-052 / XWP-010 / XWP-011 / TST-REF-012; no new finding/dependency.
- Five unclassified dictionary fields remain untouched. Current register census remains **99 findings / 108 dependencies**. No EVM endpoint, live row, snapshot, import/export, TEST or Production resource was accessed or changed.
- Evidence: EVM_AND_PMO_REPORTING_AUDIT.md section 19; updated relationship/dictionary evidence rows.

### Exact next action

Continue WP-03 typed FK/consumer reconciliation outside the already-reviewed EVM source arrays: prioritize Quality Acceptance/NCR/Inspection execution-node links and actor/user identity references, then Project Calendar/Calendar Assignment and Change Set provenance fields. For each relationship record writer, exact-one validator, reader and UI/report/export consumer; preserve historical actor snapshots and the five unclassified fields. Do not re-audit completed EVM provenance, alter dictionary classifications without evidence, access live rows or execute TEST/Production.


## WP-03 Quality relationship and field contract reconciliation — 2026-12-14

- Completed the Quality relationship consumer trace across writer, validator, reader, UI, report/export, progress engine, EVM and deletion guards. Updated Quality rows in RELATIONSHIP_REGISTER.csv and source-proven field types/requiredness/semantics in FIELD_DICTIONARY_BASELINE.csv.
- Confirmed existing integrity gaps remain PMS-GOV-001 (Inspection Activity/Module consistency), PMS-GOV-003 (NCR linked Inspection/Activity/Module consistency), PMS-GOV-002 (Acceptance WBS-to-derived Module consistency) and PMS-HIE-007 (legacy Sub_Activity_ID/Task_ID names versus Task/Sub-Task hierarchy). No new finding/dependency.
- Updated dictionary evidence for source-proven fields: NCR Description/Status, Quality Action NCR_ID/Owner_User_ID/Description/Status and Acceptance node type/ID, quantity, unit, acceptance type and actor/timestamp fields. The five UNCLASSIFIED fields were preserved unchanged; NCR Containment_Status, Root_Cause and Disposition remain unclassified.
- Current registers remain **99 unique findings / 108 unique dependencies**. No live data, endpoint, export, TEST or Production resource was accessed or changed.
- Evidence: QUALITY_AND_EXECUTION_RELATIONSHIP_AUDIT.md section 9; updated relationship and dictionary rows.

### Exact next action

Continue WP-03 with actor/user identity relationships and Project Calendar/Calendar Assignment. Reconcile Project_Assignments User_ID/Email, task/quality owner references, approval assignee/delegation and event actor snapshots against writers, auth-context resolvers, deactivation/deletion guards, readers and reports. Then reconcile Project_Calendar_Assignments Calendar_ID+Version and Supersedes_Assignment_ID against writers, schedule consumers and report/export. Preserve historical actor snapshots and the five unclassified fields. Do not access live user rows, calendar rows or TEST/Production.


## WP-03 pending approval assignee email-change finding — 2026-12-14

- Found `apiUpdateUser()` updates Users.Email and Project_Assignments.User_Email but leaves pending `Change_Approvals.Assigned_To` unchanged. Approval decisions later require Assigned_To to resolve to an active same-Project User and equal current ctx.email; the pending stage becomes unactionable until an Administrator manually reassigns it. Added PMS-GOV-011 / DEP-113.
- Target contract: add stable Assigned_To_User_ID; rebind pending assignments through an explicit audited delegation/reassignment or block email change until reassigned. Preserve completed Assigned_To, Decision_By and Delegated_From snapshots.
- Current register census: **100 unique nonblank findings / 109 unique dependencies**. No live User, assignment or approval row was accessed or changed.

### Exact next action

Continue WP-03 Project Calendar/Calendar Assignment relationship reconciliation. Trace Project_Calendar_Assignments Calendar_ID + Version, Project_ID, Supersedes_Assignment_ID, Assigned_By and source selection through writer, uniqueness/ownership validators, active calendar resolver, schedule engine, Gantt/Project Controls and report/export consumers. Preserve immutable assignment history and do not infer active calendar from stale or superseded rows. Then complete Change Set Journal/business-row provenance consumer mapping.


## WP-03 Project Calendar/Assignment consumer reconciliation — 2026-12-14

- Completed writer/validator/reader/consumer trace for Project_Calendars and Project_Calendar_Assignments. Catalog versions are immutable Calendar_ID+Version with normalized JSON/hash and Admin-only creation. Project assignment is append-only, WBS_Schedule.edit + active Project gated, compare-and-set versioned and linked by Supersedes_Assignment_ID. Full reader checks global assignment ID uniqueness and the chain, but writer precheck receives only same-Project rows; reader resolves only latest assignment's catalog version, not all historical references (PMS-SCH-026 / DEP-059).
- Consumers: apiGetProjectCalendar and apiGetProjectWbsAndSchedule; Gantt/CPM date mapping in active index.html; baseline Snapshot_JSON captures exact calendar id/version/assignment version/hash; schedule CSV exports assignment history but not global calendar definitions (no export requirement assumed). Calendar setup is Admin-only in active index.html and backend; assignment requires WBS_Schedule.edit.
- Updated calendar relationship-register rows and source-proven dictionary type/requiredness. Preserved partial-evidence composite/history fields and all five unclassified fields. No new finding/dependency. PMS-SCH-026/DEP-059/TST-REF-009 and PMS-SCH-029 remain.
- Current register census remains **100 findings / 109 dependencies**. No live calendar, assignment or baseline row was accessed or changed.
- Evidence: PROJECT_CALENDAR_FIELD_AND_CONSUMER_AUDIT.md current-source addendum; updated relationship/dictionary rows.

### Exact next action

Complete Change Set Journal and business-row provenance consumer mapping. Trace Change_Request_ID -> Change_Requests and journal identity/fingerprint/before-after payloads through ChangeSet.gs writers, reconcile/read endpoints, the five business-row Change_Set_ID/Change_Request_ID pointers, UI history/approval readers, audit log and report/export consumers. Verify actor identity semantics and preservation of immutable attempt history. Then resume the remaining WP-03 typed FK consumer groups; do not re-audit completed Quality/EVM/Calendar relationships. Preserve the five unclassified fields and do not access live rows or TEST/Production.


## WP-03 Change Set provenance consumer and schema reconciliation — 2026-12-14

- Traced Change Set apply/reconcile writer, preflight validators, journal adapter/readback, business row stamping, Administrator reconciliation, Audit_Logs, UI and export consumers. Active index.html has no apply/reconcile callsite and no Change Set Journal view; it shows Change Request/Approval Stage History. Journal is not in standard CSV exports; raw module exports include the five existing business pointer pairs.
- Verified five schema-backed pointer domains: Main_WBS, Activities_Schedule, Risks, Team_Workload, Financial_Monitoring. Updated their relationship-register and field-dictionary evidence; pointers are mutable latest-transaction links, not immutable history.
- Found ChangeSet.gs also enables Document_Register and Quality_Inspections metadata updates and stamps the same two provenance fields, but neither table has Change_Set_ID/Change_Request_ID in the canonical schema manifest or field dictionary. updateRecordById_ ignores absent header keys; adapter readback/compensation then cannot match expected after-image, potentially leaving metadata changed with Rollback_Failed journal. Added PMS-API-009 / DEP-114. Require schema fields or disable these domains before any writes; add header preflight.
- Existing caveats PMS-GOV-008/DEP-069 (reconciliation evidence note not persisted) and DEP-070 (retry overwrites prior journal attempt payload) remain. No new duplicate finding.
- Current register census: **101 unique nonblank findings / 110 unique dependencies**. No Change Set, live journal, business row, approval, baseline, export, TEST or Production resource was accessed or changed.
- Evidence: CHANGE_SET_AND_ACTOR_PROVENANCE_AUDIT.md section 8; updated relationship and field dictionary rows.

### Exact next action

Complete the remaining WP-03 identity/actor and Change Set provenance cross-checks, then resume table-specific typed FK/requiredness verification for the remaining relationship groups. Specifically inspect task assignee and actor snapshot readers/deletion guards, then reconcile any remaining Change_Set_Journal and Audit_Logs field consumers against the current dictionary. Preserve historical snapshots and the five unclassified fields; no live data access or TEST/Production activity.

## WP-03 task assignee and actor-snapshot consumer reconciliation — 2026-12-14

- Reconciled Task assignee writer, UI payload, reader/export and user-deletion guard. apiSaveTask accepts User_ID/email without validation; active index.html submits only email; omitted User_ID is materialized as an own undefined property and saved blank, clearing a previously populated stable ID. Deletion guard checks current User_ID/email only; after email change an old email-only assignment may no longer match. Existing PMS-GOV-004 and PMS-SCH-027 were expanded with this interaction; no duplicate finding.
- Reconciled actor semantics: Project_Assignments User_ID/Email is a live identity pair; Change_Approvals.Assigned_To is a live pending email reference (PMS-GOV-011); Delegated_From/Decision_By, Audit_Logs actor labels, Change_Set_Journal.Actor_ID, API_Request_Ledger.Actor_ID and task/quality/calendar event actor fields are historical snapshots or idempotency keys, not generic User FKs. Updated actor audit and dictionary evidence.
- Five unclassified fields remain untouched. Current register census remains 101 unique findings / 110 unique dependencies. No live user/task/assignment/approval/audit/ledger row was accessed or changed.
- Evidence: USER_IDENTITY_AND_PERMISSION_AUDIT.md section 9; ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md section 8; updated relationship and field dictionary rows.

### Exact next action

Complete the remaining Audit_Logs and API_Request_Ledger reader/consumer census: reconcile writer fields, current active index.html Audit Log renderer, Code.gs audit readers, API ledger retention/prune/reset/import paths, idempotency replay scope and historical actor semantics. Confirm PMS-REP-010 and PMS-SEC-013 are correctly cross-linked; do not change audit or ledger data. Then continue remaining typed FK/consumer groups and Change Set audit provenance. Preserve the five unclassified fields and all historical actor snapshots.

## WP-03 Audit Log and API_Request_Ledger consumer reconciliation — 2026-12-14

- Audit_Logs writer/reader/UI trace complete. writeAuditLog_ writes Module_Name/Reason_For_Change; active index.html expects Entity/Table_Name/Module and Summary/Details/Notes. PMS-REP-010 / TST-REP-009 corrected to active index.html only; Audit Logs are returned only to trusted Administrators. User_Email/User_Name are event-time identity labels, not User FKs.
- API_Request_Ledger lifecycle verified: 90-day retention, cleanup batch 20, only expired COMPLETED/RESET_INVALIDATED rows pruned; IN_PROGRESS/INDETERMINATE remain. Import/Start Fresh invalidates completed responses and preserves ledger. No admin reconcile/reset API or UI exists; added DEP-115 for audited recovery. Existing PMS-SEC-013/DEP-098, DEP-058 and PMS-API-008/DEP-105 remain.
- Current register census: **101 unique findings / 111 unique dependencies**. No audit/ledger row, endpoint, export, import, reset, TEST or Production resource was accessed or changed.
- Evidence: ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md section 9; ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 22; corrected test scenarios.

### Exact next action

Resume WP-03 typed FK and consumer reconciliation for the remaining relationship groups not yet traced. Prioritize Document_Register revision/evidence links and the Change_Request/Change_Approval/Change_Set relationships, then external issue/repository references and ancillary project records. Reconcile each writer, exact-one validator, reader, deletion guard and report/export consumer. Keep PMS-API-009 / DEP-114 open until the Document_Register/Quality_Inspections Change Set provenance schema mismatch is resolved. Preserve all historical actor snapshots and five unclassified fields; no live data, TEST or Production access.

## WP-03 Document Register and Change Request relationship consumer reconciliation — 2026-12-14

- Completed writer/validator/reader/UI/report/export/deletion-guard trace for Document_Register revisions, Change Request evidence/baseline pairs, Change_Approvals and Change_Set_Journal request links.
- Document revision chain gap remains PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002; import preflight remains PMS-MIG-002. Change Request evidence alias/UI/transition gap remains PMS-API-001 and PMS-GOV-010 / DEP-097. Document file identity and reviewer independence remain PMS-DOC-001 and PMS-GOV-005. Change Approval email assignment remains PMS-GOV-011 / DEP-113; Change Set document/quality pointer schema mismatch remains PMS-API-009 / DEP-114.
- Updated relationship-register and field-dictionary consumer evidence. No new finding/dependency. Five unclassified fields preserved.
- Current register census remains **101 unique findings / 111 unique dependencies**. No live Document, Change Request, Approval, EVM baseline, journal or Drive file was accessed or changed.
- Evidence: DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md section 10; JSON_REFERENCE_AUDIT.md addendum; updated relationship/dictionary rows.

### Exact next action

Continue WP-03 external issue/repository and ancillary Project reference reconciliation. Trace Issues, Repository_Links, Permits, Meetings, Unified_Actions, Milestones and Deliverables relationships through writers, exact-one validators, source/target Project ownership, deletion guards, active UI projections and report/export consumers. Reuse existing PMS-API/GOV/SCH findings; add no duplicate. Preserve five unclassified fields and all historical actor snapshots; do not access live rows or TEST/Production.

## WP-03 external/ancillary Project reference cross-check — 2026-12-14

- Reconciled Project Control Main_WBS references for Milestones, Deliverables, Issues, Permits and Repository_Links: supplied references are exact same-Project Main_WBS matches; Change Set validates supported domains independently; deletion guards preserve referenced rows. Registry requiredness/status/date gap remains PMS-GOV-007.
- Reconfirmed Milestones/Deliverables/Permits report projection mismatch PMS-REP-003 (active index.html + digest only after Presentation.html removal), and composite schedule export grant gap PMS-SEC-016. Unified Action source mapping/deletion guards remain aligned; Source_Record_ID UI/export gap PMS-GOV-009.
- Corrected Meetings.Chair_Email classification to validated event-time snapshot, not live User FK; Attendees_JSON is free text with max 100 labels and can include external participants. User deletion is independently protected by Project_Assignments history.
- Updated relationship-register/dictionary evidence and current-template references. No new finding/dependency. Five unclassified fields preserved. Current census remains 101 findings / 111 dependencies. No live ancillary rows or exports accessed.
 
### Exact next action

Continue WP-03 typed relationship closure for remaining ancillary Project records and polymorphic JSON references. Reconcile Change Requests/Approvals, Quality evidence, EVM sources, Project Calendar and Change Set pointers already covered; do not repeat them. Next inspect Issues/Risks source arrays, Repository_Links external URL/reference semantics, and Permit/Milestone/Deliverable lifecycle and deletion consumers for any remaining mismatches. Preserve five unclassified fields and all historical actor snapshots; static/documentation-only.

## WP-03 external locator and scalar Project Control reference classification — 2026-12-14

Confirmed Project Control WBS links are scalar optional IDs, validated against exact same-Project Main_WBS rows when supplied; no Issues/Risks JSON source arrays exist in the current schema. Repository_Links.Repository_URL is an external HTTP(S) locator normalized with https:// but not syntax/destination validated; Permit Required_Documents/Pending_Requirements are free text, not Document_Register references. Updated relationship/dictionary evidence. Existing PMS-GOV-007/PMS-REP-003 remain; no new finding/dependency. Five unclassified fields preserved. Census remains 101 findings / 111 dependencies. No live rows or URLs were opened.
 
### Exact next action

Continue remaining WP-03 relationship closure for ancillary Project records and cross-module source links. Prioritize the complete delete-safety matrix for Issues/Risks/Permits/Repository_Links/Milestones/Deliverables, then reconcile external URL handling and Project ownership on report/export consumers. Preserve all existing finding IDs; do not duplicate PMS-GOV-007/PMS-REP-003/PMS-SEC-016/PMS-GOV-009. Keep static/documentation-only; no live rows, external URLs, TEST or Production.

## WP-03 Project Control and WBS delete-safety matrix — 2026-12-14

Completed source-to-register comparison of Main_WBS and Activity deletion helpers against all current live scalar relationships. Main_WBS helper covers all 19 direct relationship fields in the register plus Tasks parent type/ID and Unified Action source. Activity helper covers dependencies (including inactive), Sub_Activities, Tasks, Progress, EVM evidence, Quality records and Unified Actions. Missing/inconsistent Project ownership blocks. Project Control child deletion is resource-permission/active-Project/record-ownership gated; Risks/Issues block linked Unified Actions; Document/Change Request/Quality history protections are documented. No uncovered live WBS relationship or new finding/dependency identified. Five unclassified fields preserved. Current census remains 101 findings / 111 dependencies. No live rows or deletes executed.

### Exact next action

Continue the remaining WP-03 typed FK and source/consumer reconciliation for non-WBS ancillary records: external integration IDs, repository/provider references, permit and meeting lifecycle fields, and any table relationships not yet assigned an explicit writer/reader/validator/delete-consumer status. Then consolidate open dependencies into a Gate 1 closure checklist and acceptance evidence map; do not begin implementation or migration until Gate 1 is formally closed.

## WP-03 Project Control person-label field semantics — 2026-12-14

Verified type/requiredness for Issues.Responsible_Person, Risks.Risk_Owner, Permits.Responsible_Person, Milestones.Responsible_Person and Deliverables.Responsible_Person: optional string display labels, not User FKs. Updated field dictionary and actor semantics audit. PMS-GOV-007 backend requiredness/enum/date validation remains open. Five unclassified fields were not changed. No new finding/dependency. Current census remains 101 findings / 111 dependencies.

### Exact next action

Continue WP-03 field dictionary source verification for remaining UNCONFIRMED types/requiredness and external identifiers, without changing the five UNCLASSIFIED fields. Prioritize Issues/Risks/Permit/Milestone/Deliverable status/date/remarks fields and repository link URL/owner semantics, then compare the completed field contracts against the acceptance scenario matrix. Preserve all historical actor snapshots; static/documentation-only.

## WP-03 Project Control free-text field type closure — 2026-12-14

Verified six remaining Project Control fields as optional string/free text: Issues.Remarks, Risks.Remarks, Permits.Remarks, Milestones.Description/Remarks and Deliverables.Remarks. Updated field dictionary type/requiredness and source evidence. PMS-GOV-007 remains open for required business fields, enums and dates. Preserved all five UNCLASSIFIED fields exactly. Current census remains 101 findings / 111 dependencies; no new finding/dependency. No live rows accessed.

### Exact next action

Continue field dictionary source verification across remaining non-UNCLASSIFIED tables. Prioritize the Project Control status/date/enum values and remaining optional text fields, then reconcile the resulting field contracts with the WP-03 acceptance scenarios. Do not infer numeric/date semantics from UI labels alone; preserve the five UNCLASSIFIED fields and all historical snapshots.

## WP-03 hierarchy/progress/idempotency field type verification — 2026-12-14

Verified remaining source-backed field types/requiredness for Main_WBS hierarchy constants and reserved Parent_WBS_ID; activity/subactivity/dependency actor snapshots and free-text responsible-person labels; Change Request and Unified Action actor snapshots; API_Request_Ledger UUID/digest/token fields; Progress_Updates submitter/approver attribution; and Risks.Updated_By. Extended PMS-SEC-007 to include caller-supplied Approved_By on non-Approved progress rows. No new finding/dependency. Five UNCLASSIFIED fields preserved. Current census remains 101 findings / 111 dependencies.

### Exact next action

Continue the remaining non-UNCLASSIFIED field dictionary type/requiredness review for tables outside this tranche. Prioritize Procurement/Financial/EVM numeric and date fields, quality workflow actor/status fields, and calendar/approval fields. Reconcile each field to manifest, writer, validator and reader; do not infer requiredness from a UI control alone. Preserve five UNCLASSIFIED fields and all historical actor snapshots.

## WP-03 field dictionary type/requiredness census closure — 2026-12-14

Verified Activities_Schedule.Updated_By as a system-generated string actor snapshot written by ChangeSet.gs. A fresh dictionary scan now finds **zero remaining UNCONFIRMED field types/requiredness outside the five intentionally UNCLASSIFIED fields**. The five fields remain System_Settings.Setting_Key/Setting_Value and Quality_NCR.Containment_Status/Root_Cause/Disposition; no classification was inferred for them. Current register census remains 101 unique findings / 111 unique dependencies. This is field metadata verification, not completion of WP-03 or Gate 1.
 
### Exact next action

Reconcile the 771-field dictionary against WP-03 acceptance scenarios and the 122 relationship entries; identify any fields whose type/requiredness is source-confirmed but whose acceptance evidence is not yet mapped. Then complete the remaining cross-WP dependency/acceptance traceability and Gate 1 closure checklist. Keep implementation, migration and TEST/Production execution blocked until explicit Gate 1 closure and authorization.


## WP-03 acceptance traceability crosswalk — 2026-12-14

- Repaired CSV formatting only in `TEST_AND_ACCEPTANCE_REGISTER.csv` (TST-SEC-001 missing closing quote/status, TST-REF-009 unquoted comma-bearing fields, trailing stray quote) and `RELATIONSHIP_REGISTER.csv` (three rows with 9/13 columns instead of the declared eight). Scenario wording, expected behavior, IDs, relationship semantics and field metadata were preserved. Both files now parse cleanly: 66 six-column scenarios and 122 eight-column relationship rows.
- Created `WP03_ACCEPTANCE_TRACEABILITY.csv` (893 rows: 771 dictionary fields + 122 relationships) and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`.
- Conservative literal matching: fields = **25 direct candidates / 189 field-name-only ambiguous / 557 no literal match**. Relationships = **2 direct candidates / 40 ambiguous / 80 no literal match**. These are candidate matches only, not proof of coverage. All **66** acceptance scenarios remain **NOT_STARTED**.
- Added **PMS-TEST-001 / DEP-116 / XWP-053**. Five UNCLASSIFIED dictionary fields remain unchanged. No test was executed and no application source/schema/data/grant/TEST/Production resource was changed or accessed.
- Current register census: **102 unique audit findings / 112 unique dependencies / 53 cross-WP dependencies / 122 relationships / 66 acceptance scenarios / 771 dictionary fields**.

### Exact next action

Complete test-owner confirmation of the 25 direct field and 2 direct relationship candidates using the semantic first-pass review recorded below; then adjudicate the 189 ambiguous field candidates and 40 ambiguous relationship candidates, account for the 557 fields and 80 relationships without literal matches, map all 53 XWP groups to acceptance scenarios or documented N/A, and reconcile the Gate 1 closure checklist. Keep all scenarios NOT_STARTED until evidence exists; no implementation, migration, TEST execution or Production action without explicit Gate 1 closure and authorization.


## WP-03 acceptance traceability — direct-candidate adjudication and next tranche — 2026-12-14

Read-back on `modernization/control-baseline` confirms the crosswalk's direct set is **25 fields + 2 relationships** (27 rows), grouped under TST-REF-007, TST-SEC-010, TST-REP-009, TST-REP-007, TST-WKR-001, TST-API-005 and TST-REP-008. The semantic first-pass dispositions and limitations are recorded in `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`.

Important limits:
- TST-REP-007 is contributor Project-population evidence, not a substitute for table-specific writer-side FK/ownership validation.
- TST-REF-007's API_Request_Ledger.Project_ID relationship candidate still needs explicit exact-one Project resolution/ownership evidence; preserve global-mutation optionality.
- TST-REP-009 and XWP-050 have been corrected to the active `index.html` renderer only. Reuse PMS-REP-010; do not restore or re-add `Presentation.html`.
- Broad field-name collisions in TST-REP-002, TST-REF-012, TST-REF-007, TST-REP-007/008 and TST-API-005 mean the 189 ambiguous candidates cannot be assigned mechanically.
- Current XWP register has 53 unique groups; XWP-051/052 explicitly cite scenario IDs, while the remaining groups still need scenario mapping or documented N/A.

Current source census: **102 unique findings / 112 unique dependencies / 53 unique XWP groups / 122 relationships / 66 scenarios / 771 dictionary fields**. Five fields remain UNCLASSIFIED. All 66 scenarios remain NOT_STARTED; no tests were executed. Gate 1 remains OPEN. No application code, schema, live rows, TEST, Production, Apps Script or spreadsheet resource was changed or accessed.

### Exact next action

Adjudicate the 189 ambiguous field candidates by named table and actual expected-result/evidence scope, starting with TST-REP-002, TST-REF-012, TST-REF-007, TST-REP-007, TST-REP-008 and TST-API-005. Then review the 40 ambiguous relationship candidates, account for the 557 fields and 80 relationships without literal matches, map all 53 XWP groups to acceptance scenarios or documented N/A, and reconcile the Gate 1 closure checklist. Keep all scenarios NOT_STARTED until evidence is produced and reviewed.


## WP-03 ambiguous field semantic review — tranche 2 — 2026-12-14

Reviewed the six priority scenarios against actual dictionary fields and their expected-result/evidence text. Detailed dispositions are recorded in `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`.

Key outcomes:
- **TST-REP-002:** eight field names are explicitly represented in its fixture/evidence list across Milestones, Deliverables and Permits. Its expected result also promises title/owner projection, but evidence omits Milestones.Milestone_Name, Permits.Permit_Name and explicit Responsible_Person checks. Add these to evidence before claiming complete parity.
- **TST-REF-012:** missing explicit links include EVM_Period_Snapshots.Earned_Value_Evidence_IDs_JSON / Actual_Cost_Record_IDs_JSON, the source EV_Evidence_ID / Actual_Cost_ID keys, source Approval_Status fields, and the baseline/snapshot context fields. Generic Project_ID candidates outside the EVM domain are false positives.
- **TST-REF-007:** relevant ambiguous actor fields include Auth_Credentials.User_ID, Auth_Sessions.User_ID, Project_Assignments.User_ID and Change_Set_Journal.Actor_ID; PMO_Snapshots.Snapshot_ID is relevant to after-image correlation. Unrelated Project_ID matches are false positives.
- **TST-REP-007:** the source Project set includes Financial_Monitoring.Project_ID, Team_Workload.Assigned_Project_ID, Milestones.Project_ID, Deliverables.Project_ID, Permits.Project_ID and Escalations.Project_ID. Team_Workload.Assigned_Project_ID is missing from the crosswalk mapping and must be added.
- **TST-REP-008:** Escalations.Status and PMO_Snapshots.Open_Escalations are valid semantic candidates; unrelated Project_ID matches are false positives.
- **TST-API-005:** only Procurement_Logistics.Delivery_Status, Financial_Monitoring.Financial_Status and Team_Workload.Assignment_Status are in scope. Project_Assignments.Assignment_Status and generic Status fields are not.

The generated crosswalk remains unchanged pending a controlled semantic-link update so raw literal-candidate counts are not confused with confirmed coverage. All 66 scenarios remain NOT_STARTED; no test was run. Gate 1 remains OPEN.

### Exact next action

Continue semantic adjudication of the remaining ambiguous field candidates outside the six reviewed scenarios, then make a controlled crosswalk update that adds the missing semantic links and removes confirmed false-positive scenario associations without changing source dictionary metadata. Next, review the 40 ambiguous relationship candidates and complete the 53-group XWP-to-acceptance mapping. Preserve all five UNCLASSIFIED fields.


## WP-03 relationship candidate review — 2026-12-14

First-pass semantic review of all 40 ambiguous relationship candidates is recorded in `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`. Key outcomes:
- EVM baseline/source links align with TST-REF-002/003 and TST-REF-012.
- Unified_Actions polymorphic source pair aligns with TST-GOV-006.
- Task assignee identity aligns with TST-REF-004 and also needs TST-REF-013 added.
- Calendar supersession aligns with TST-REF-009.
- Actor identity, Audit Log context and PMO after-image references align with TST-REF-007; Audit Log display fields also align with TST-REP-009.
- Project_Assignments.User_Email must map to TST-REF-008, not TST-REP-009.
- Progress_Updates submitter identity aligns with TST-REF-011; Weekly_Reports.Submitted_By and unrelated approval actor snapshots are false positives.
- PMO_Snapshots.Project_ID is conditional Project/portfolio scope, not an unconditional FK.
- TST-REF-003's promise to validate every typed FK is not consistently reflected in relationship crosswalk links; add applicable relationships in the controlled crosswalk revision without substituting import checks for writer-time checks.

The 40 relationship rows remain raw candidates until the crosswalk is revised. No relationship metadata or application code changed. All 66 scenarios remain NOT_STARTED; Gate 1 remains OPEN.

### Exact next action

Prepare one controlled crosswalk revision: add confirmed semantic field/relationship links (including EVM snapshot arrays, Team_Workload.Assigned_Project_ID, TST-REF-013 assignee relationship, Project_Assignments.User_Email to TST-REF-008 and applicable typed FKs to TST-REF-003); remove confirmed false-positive scenario associations; retain unresolved cases as ambiguous. Expand TST-REP-002 evidence for promised title/owner fields. Then map all 53 XWP groups to acceptance evidence or documented N/A and reconcile Gate 1.


## WP-03 controlled semantic crosswalk update — 2026-12-14

`WP03_ACCEPTANCE_TRACEABILITY.csv` has now been updated with four adjudication columns: `semantic_test_ids`, `false_positive_test_ids`, `semantic_review_status` and `semantic_review_note`. Original source rows, candidate_test_ids, literal match basis and traceability status are preserved. Read-back confirms 893 rows, 16 columns and unique row keys.

The semantic review records 108 rows with scenario links: 70 field rows and 38 relationship rows. The field links comprise 25 direct-literal candidates reviewed (pending test-owner confirmation), 27 confirmed ambiguous candidates, 7 added semantic links, 5 evidence-gap links and 6 partial-review rows with valid links; another 71 field rows have false-positive-only dispositions. The relationship links comprise 2 direct-literal candidates reviewed (pending test-owner confirmation), 11 TST-REF-003 import-preflight links, 23 scenario-specific links, 1 added link and 1 pending hierarchy confirmation; four relationship rows are false-positive-only and 17 retain both valid and false-positive associations. The semantic columns leave 630 field rows and 80 relationship rows unreviewed.

Corrections: EVM Period Controls baseline relation is TST-REF-003, not TST-REF-012; TST-REF-013 remains pending canonical Task/Sub-Task mapping for Tasks.Assigned_To_User_ID. The five unclassified dictionary fields are unchanged. All acceptance scenarios remain NOT_STARTED; Gate 1 remains OPEN.

### Exact next action

Continue semantic review of the remaining unreviewed field candidates and no-match fields/relationships, then extend the same adjudication discipline to all 53 XWP groups. Resolve the Task/Sub-Task identity mapping from authoritative source evidence before linking TST-REF-013. Expand TST-REP-002 evidence for title/owner promises and preserve scenario NOT_STARTED until actual evidence is produced.


## Latest WP-03 traceability checkpoint — 2026-12-14

The semantic adjudication columns are now present in `WP03_ACCEPTANCE_TRACEABILITY.csv`. The 893-row crosswalk retains its original source rows, raw candidate IDs, match basis and literal traceability status, with separate semantic links, false-positive IDs, review status and notes.

Current semantic review read-back:
- Field rows: 25 direct-literal candidates reviewed; 27 ambiguous candidates confirmed as scope candidates; 7 missing semantic links added; 5 evidence gaps recorded; 77 partial-review dispositions; 630 field rows remain unreviewed.
- Relationship rows: 2 direct-literal candidates reviewed; 23 scenario-specific semantic candidates; 11 general TST-REF-003 typed-FK import-preflight links; 1 added semantic link; 1 Task/Sub-Task hierarchy mapping pending; 4 false-positive-only dispositions; 80 relationship rows remain unreviewed.
- The 25 direct field and 2 direct relationship candidates remain subject to test-owner confirmation. All 66 acceptance scenarios remain NOT_STARTED. Gate 1 remains OPEN.
- The six priority scenarios reviewed were TST-REP-002, TST-REF-012, TST-REF-007, TST-REP-007, TST-REP-008 and TST-API-005. TST-REP-002 still needs evidence for title/owner fields; EVM provenance arrays and Team_Workload.Assigned_Project_ID now have explicit semantic links.
- No application code, schema, dictionary metadata, migration, TEST, spreadsheet, Apps Script or Production resource was changed or exercised. Five UNCLASSIFIED fields remain unchanged.

Next: continue reviewing the 82 ambiguous field candidates not yet semantically adjudicated, then the 80 relationships without literal matches and the full 53-group XWP acceptance mapping. Resolve the legacy Tasks table's canonical Task/Sub-Task meaning before linking TST-REF-013 to its assignee relationship.


## WP-03 ambiguous and unmatched candidate disposition — 2026-12-14

Completed semantic first-pass disposition of **all 189 ambiguous field candidates and all 40 ambiguous relationship candidates**. The crosswalk preserves raw candidate IDs/match basis/status and records separate semantic links, false-positive associations, review status and rationale.

TST-REF-003 was mapped to applicable primary-key, typed-FK, ancestry, polymorphic, calendar/version and active JSON-reference contracts:
- All 771 dictionary fields now link to TST-SCH-002 for structural header/runtime parity. Of 557 no-literal-match fields, 93 have additional semantic links; 464 are header-parity-only and still need a field-behavior scenario or documented N/A.
- 80 no-literal-match relationships: 74 now have semantic links (69 through TST-REF-003 plus scenario-specific identity/role/meeting links); 6 remain without a current scenario.
- 6 relationship records are marked NO_CURRENT_SCENARIO; 4 relationship rows are false-positive-only for their original candidate tags. PMO_Snapshots.Captured_By is an evidence gap under TST-REF-007; Meetings.Chair_Email and Meetings.Attendees_JSON are linked to TST-MTG-001.
- TST-SEC-010 user-role coverage remains pending scope confirmation; TST-REF-013 linkage to Tasks.Assigned_To_User_ID remains pending authoritative Task/Sub-Task table mapping.

The crosswalk now has 225 field rows and 110 relationship rows with semantic test links. This is documentation/traceability only. No tests executed; all 66 scenarios remain NOT_STARTED; Gate 1 remains OPEN; five unclassified fields remain unchanged.

### Exact next action

Review the 9 relationship records with no current scenario and the 464 fields with no semantic link, distinguishing true N/A from uncovered acceptance requirements. Then map all 53 XWP groups to explicit scenarios or documented N/A and complete Gate 1 closure traceability. Do not mark scenarios complete without evidence.


## WP-03 cross-work-package acceptance mapping — 2026-12-14

The cross-work-package register now has semantic acceptance mappings for **all 53 XWP groups**. XWP-053 maps all 66 scenario IDs as a meta-crosswalk control; this does not mark any scenario complete. XWP-009 remains a partial coverage gap requiring a dedicated writer-time Quality NCR ancestry scenario.

CSV structure repairs: XWP-015's missing originating WP is explicitly `UNRESOLVED` (not inferred); XWP-017's broken quoting was repaired; blank rows were removed. The register parses as 53 unique eight-column records with three semantic mapping columns. XWP-018/XWP-051 and TST-SEC-001 now refer to active `index.html` only; `Presentation.html` remains removed and `ClientDeck.html` remains a separate public viewer.

### Exact next action

Review the 464 fields with header-parity-only coverage and 6 relationships without a current scenario, distinguish genuine N/A from missing acceptance scenarios, resolve the role-registry and Task/Sub-Task identity questions from source evidence, expand TST-REP-002 and TST-REF-007 evidence, and add the XWP-009 NCR ancestry scenario. Then reconcile the final Gate 1 closure checklist. Keep all scenarios NOT_STARTED until evidence is produced.


## Repository branch snapshot — 2026-12-14

Immediately before this handoff/branch-reconciliation update, the live compare showed `modernization/control-baseline` **1,206 commits ahead / 421 behind** `audit/repository-review`. The branches remain diverged; `main`, `audit/repository-review` and `modernization/control-baseline` remain the only three branches. No merge, cherry-pick or audit-branch modification was performed. The branch-reconciliation update itself adds one control-branch commit, so refresh the live compare for the exact current head.


## Structural field-header coverage update — 2026-12-14

TST-SCH-002 is now mapped to all 771 dictionary field rows for structural header/runtime parity. This is not evidence of business validation. The 464 fields without literal matches that have no additional scenario link are explicitly header-parity-only and still require field-specific behavior review or documented N/A. The remaining relationship coverage gap is six rows with no current scenario; other 9 relationship rows have no semantic link overall when false-positive-only records are included.


## Latest acceptance scenario and relationship coverage checkpoint — 2026-12-14

Added **TST-REF-014** (event-time actor snapshot provenance/preservation) and **TST-SEC-011** (Project assignment role snapshot/compatibility alias parity). Extended TST-REF-007 for PMO_Snapshots.Captured_By and mapped TST-WKR-002 to Weekly_Reports.Submitted_By. TST-MTG-001 covers Meeting Chair_Email and Attendees_JSON.

The 122 relationship rows now have **121 scenario links and 1 documented N/A**:
- Escalations.Owner_Email is N/A for relational/FK enforcement because it is optional contact metadata with no Users FK target.
- TST-REF-014 covers Activities.Created_By_Email/Updated_By_Email, Change_Requests.Requested_By/Decision_By, Quality_Acceptance.Accepted_By, Project_Baselines.Approved_By and Progress_Updates.Approved_By.
- TST-SEC-011 covers Project_Assignments.Project_Role/Assigned_Role.
- PMO_Snapshots.Captured_By is covered by the expanded TST-REF-007.
- Weekly_Reports.Submitted_By is covered by TST-WKR-002.

The acceptance register now has **68 scenarios**, all NOT_STARTED. XWP-053 references all 68. All 53 XWP groups have planned scenario mappings. XWP-009 remains a partial coverage gap requiring a dedicated writer-time Quality NCR ancestry scenario; XWP-015's originating WP remains unresolved and explicitly un-inferred.

All 771 fields link to TST-SCH-002 for structural header/runtime parity. Of the 557 fields with no literal test-name match, 103 have additional semantic links; 454 are header-parity-only and still require field-specific behavior review or documented N/A. The five dictionary fields remain UNCLASSIFIED. Gate 1 remains OPEN; no test, migration or runtime operation was performed.


## Final branch comparison snapshot — 2026-12-14

Immediately before this handoff/reconciliation update, live comparisons showed:
- `modernization/control-baseline` versus `audit/repository-review`: **1,228 ahead / 421 behind**.
- `modernization/control-baseline` versus `main`: **1,228 ahead / 1 behind**.

The single main-only commit adds the initial 35-row relationship register, which is superseded by the control branch's 122-row relationship register and WP-03 crosswalk. All three branches remain intact; no merge, cherry-pick, force-update or audit-branch modification was performed. This documentation update adds one control-branch commit, so recheck exact counts after it.


## Latest WP-03 field behavior review checkpoint — 2026-12-14

The first tranche of the 454 fields previously linked only to TST-SCH-002 has been reviewed. **38 field rows now have behavior-specific planned acceptance links; 416 remain header-parity-only.**

- TST-SEC-012 (new): 22 Users profile/lifecycle, Auth_Credentials and Auth_Sessions fields.
- TST-SEC-010 (expanded): seven Role_Permissions Boolean action flags and Users.Role_ID; Users.Role_Name/Role_ID registry parity is now explicitly within scope, so this mapping question is resolved from source evidence.
- TST-REF-015 (new): five Project_Assignments lifecycle, actor and timestamp fields.
- TST-REP-009 (expanded): Audit_Logs.User_Name, Previous_Value and Updated_Value. Audit_ID remains outside uniqueness assertions pending key-contract evidence.

The two System_Settings fields remain UNCLASSIFIED and are not N/A. Five UNCLASSIFIED dictionary fields remain unchanged. Role snapshots Project_Assignments.Project_Role/Assigned_Role remain mapped to TST-SEC-011; assignment identity consistency remains TST-REF-008. XWP-012 now includes TST-SEC-012 and TST-REF-015; XWP-053 maps all 70 scenario IDs.

Acceptance register: **70 scenarios, all NOT_STARTED**. WP-03 remains AUDITING; Gate 1 remains OPEN. No test execution, application implementation, migration, spreadsheet/Apps Script operation, TEST or Production action occurred.

### Exact next action

Continue the 416 remaining fields by source-domain batches. Prioritize Project/Main_WBS/Activities/Sub_Activities/Tasks and schedule fields, preserving the open Task-versus-Sub-Task canonical mapping issue. Then reconcile baseline/calendar, Change Request/Approval, Quality, EVM/PMO, Project Controls, Weekly Reports, Procurement/Financial and Client Presentation fields. Keep schema parity distinct from behavior evidence and do not mark any field N/A without a source-backed reason. Reconcile XWP closure conditions only after field/relationship mappings are complete.


## Branch comparison refresh after field tranche — 2026-12-14

After the WP-03 identity/assignment/audit tranche and the branch reconciliation note, the live comparison immediately before this handoff update is:
- `modernization/control-baseline` versus `audit/repository-review`: **1238 ahead / 421 behind**.
- `modernization/control-baseline` versus `main`: **1238 ahead / 1 behind**.

The repository still has exactly three branches: `main`, `audit/repository-review` and `modernization/control-baseline`. The control branch remains authoritative; both other branches are retained unchanged. The single main-only commit remains superseded by the 122-row control-branch relationship register and acceptance crosswalk. No branch merge/cherry-pick/force update/deletion occurred. This handoff update adds one more control-branch commit; refresh exact ahead/behind counts before the next branch-level decision.


## Exact continuation checkpoint — hierarchy and typed schedule graph — 2026-12-14

### Completed in this documentation tranche

- Refreshed authoritative branch head before edits: modernization/control-baseline at 3d69b9d7c09568a60af55141413aec742de8b1d0. Confirmed repository branches remain exactly main, audit/repository-review and modernization/control-baseline; no other branch was modified.
- Reconfirmed the binding hierarchy table/ID mapping:
  - Main_WBS → Modules; Main_WBS_ID → Module_ID.
  - Activities_Schedule → Activities; Activity_ID remains Activity_ID.
  - Sub_Activities → Tasks; Sub_Activity_ID → Task_ID.
  - Current Tasks → Sub_Tasks; current Task_ID → Sub_Task_ID.
- Corrected HIERARCHY_FIELD_REFERENCE_MAP.csv so canonical target names are binding rather than candidates. Renamed fields, IDs, tabs, tags and strings are source-only during migration; they are not retained as target architecture. Parent_Type and redundant Parent_ID are retired from canonical Sub_Tasks. The immediate parent is a direct typed Task_ID FK.
- Reconciled source writers/validators/consumers across Code.gs, ExecutionHierarchyProgress.gs, Governance.gs, EVM.gs and active index.html. Activity and Task creation enforce canonical immediate parents, but the shared legacy resolver remains permissive in Quality/EVM/restore paths and the active UI still renders direct-parent legacy Sub-Tasks. Existing PMS-HIE-001–007 and PMS-SCH-011 remain OPEN; no duplicate finding was created.
- Distinguished mandatory hierarchy parents from optional Module associations on Progress, Milestones, Deliverables, Risks, Issues, Permits, Repository Links, Weekly Reports, Financial, Procurement and Team Workload. Preserve project-wide records; canonicalize names without manufacturing a Module parent.
- Revalidated unified schedule dependency graph: Activity CPM is Activity→Activity; execution scheduling allows Activity/Task/Sub-Task predecessors to Task/Sub-Task successors. Typed node identities, exact-one uniqueness, typed cycle checks, Remarks retirement, collision-safe backfill and typed consumers remain required. Existing PMS-SCH-015/018/019/020/021/023 and DEP-046/047/048/049/053 remain open. PMS-SCH-022 EVM source arrays remain a separate immutable-provenance issue.
- Updated MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv evidence descriptions/statuses for the existing records; no new finding/dependency was added and no finding was closed. Updated the Quality/Execution, Schedule Dependency Graph and Ancillary Module supporting audits and WP status.

### Current status and boundaries

- Register census: 102 findings; 112 dependencies; 122 relationship rows; 53 XWP groups; 70 acceptance scenarios; 771 dictionary fields.
- Five dictionary fields remain UNCLASSIFIED; 416 fields remain header-parity-only. All 70 acceptance scenarios remain NOT_STARTED.
- WP-01/WP-03 remain AUDITING. Gate 1 OPEN; Gates 2–6 NOT_STARTED. The programme remains audit/preparation and is not implementation-ready.
- No live database rows, Sheets, Apps Script properties, TEST or Production resources were accessed. No source code, tests, imports/exports, migration, deployment or runtime operation was performed.

### Unresolved issues

1. Classify historical direct Module/Activity-parent Sub-Tasks, duplicate/missing IDs, and inconsistent denormalized ancestry from actual data only after authorized read-only inventory; no live row counts are known.
2. Complete strict shared hierarchy validation across save/update/restore/progress/Quality/EVM/UI/archive/delete/import/export/report paths.
3. Complete remaining field-behavior review: 416 header-parity-only fields, with Project/Module/Activity/Task/Sub-Task and schedule fields prioritized. Preserve the five unclassified fields.
4. Complete typed schedule dependency contract, historical edge classification, backfill and all consumer migration. Keep schemaVersion 3 snapshots immutable.
5. Continue PMS-SCH-022 EVM source-array provenance separately; both arrays require member-level validation without recalculating historical snapshots.
6. Complete remaining Gate 1 acceptance traceability and cross-work-package closure. No tests have been run.

### Exact next action

Continue WP-03 field-behavior review on the remaining 416 header-parity-only fields, starting with the Project/Module/Activity/Task/Sub-Task and schedule-domain fields. For each field, trace writer, reader, validator, UI/report/export consumer, archive/delete guard and import/migration behavior; distinguish true hierarchy ownership from optional Module association. Update existing findings/dependencies only where evidence changes, add no duplicate IDs, and keep all tests NOT_STARTED until design closure and explicit TEST authorization.


## Exact continuation checkpoint — Module field behavior and quantity aggregation — 2026-12-14

### Session checkpoint
- Authoritative programme branch: `modernization/control-baseline`.
- Verified starting commit: `747b3cf7ab1e465bc96cefae09d67d95abecc072`.
- Live branch inventory: `main`, `audit/repository-review`, `modernization/control-baseline`; default branch is `main`, but it is not the programme-control authority.
- Previous handoff task: continue WP-03 field-behavior review on the remaining header-parity-only fields, beginning with Project/Module/Activity/Task/Sub-Task and schedule fields.

### Work actually performed
- Rechecked all three branch trees and all six mandatory programme control documents. Confirmed the previous handoff's hierarchy/typed-schedule audit tranche is recorded and did not repeat it.
- Reviewed all 31 Module (`MAIN_WBS`) dictionary fields against the current manifest, `apiSaveMainWbs`, `apiGetProjectWbsAndSchedule`, `apiGetProjectOverviewData`, `recalculateProjectProgressEngine_`, `calculateExecutionHierarchyProgress_`, active `index.html`, archive/restore and delete guards, and the documented whole-database import boundary.
- Updated 17 Module field metadata entries in `FIELD_DICTIONARY_BASELINE.csv`. `Record_Revision` and `Updated_At` remain PARTIAL_EVIDENCE; the five globally UNCLASSIFIED fields remain untouched.
- Identified source-confirmed missing Module quantity basis for Quantity-Based and Accepted Quantity-Based progress. Added PMS-SCH-033, DEP-117, TST-SCH-008 (NOT_STARTED), XWP-054 and 13 field / three relationship semantic links.
- Updated supporting audit, crosswalk audit, work-package status, programme-level XWP count and branch reconciliation checkpoint.

### Evidence reviewed
- `DatabaseSchemaManifest.gs` — `MAIN_WBS` headers (Module schema has no `Target_Quantity`).
- `Code.gs` — `apiSaveMainWbs` (around lines 3431–3515); `apiGetProjectWbsAndSchedule` (around lines 2825–2900); `apiSetWbsRecordArchived` (around lines 3011–3090); `apiDeleteWbsRecord` (around lines 3369–3420); `apiGetProjectOverviewData` (around lines 2110–2220).
- `Database.gs` — `recalculateProjectProgressEngine_` (around lines 1492–1865), including both the hierarchy-calculator and fallback quantity-weight paths.
- `ExecutionHierarchyProgress.gs` — `calculateExecutionHierarchyProgress_`, especially Module weight selection and Project aggregation.
- `index.html` — Module form, progress basis, Module list/edit and hierarchy export consumers.
- Programme records — `FIELD_DICTIONARY_BASELINE.csv`, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `TEST_AND_ACCEPTANCE_REGISTER.csv`, `WP03_ACCEPTANCE_TRACEABILITY.csv`, `CORE_EXECUTION_FIELD_AUDIT.md` and `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`.

### Findings and technical conclusions
- New **PMS-SCH-033** is OPEN / VERIFIED_CURRENT_SOURCE. The Module schema/writer has no Target_Quantity, but both backend quantity-based aggregation paths and the overview/UI projections read it from Module rows. Project-level quantity-based progress therefore lacks a declared Module basis. A child-quantity derivation cannot sum unlike units without an explicit compatibility/normalization rule.
- Existing sequence coercion, Module status/date validation and method-specific weight semantics remain within the existing core field-validation review; no duplicate finding was created.
- No binding architecture decision was reopened. No new user decision is required for the next read-only audit tranche.

### Incomplete work and outstanding matters
- The remaining Project/Activity/Task/Sub-Task/schedule field-behavior review is not complete.
- Module `Record_Revision` and `Updated_At` ownership/default behavior remains partial.
- All 71 acceptance scenarios remain NOT_STARTED; no tests or runtime endpoints were executed.
- The prior handoff's 416 header-parity-only figure did not match the crosswalk: 445 rows were labelled `SCHEMA_HEADER_PARITY_ONLY` at session start; after 13 new field links, 432 remain. The corrected count is recorded in the crosswalk audit and WP status.
- Existing historical rows in `MASTER_AUDIT_REGISTER.csv` and `DEPENDENCY_REGISTER.csv` include inconsistent CSV column counts and blank rows. New rows are validly quoted; historical rows require a separate controlled repair, not a blind rewrite.
- Five UNCLASSIFIED dictionary fields remain preserved.

### Documentation and register status
- Updated: `FIELD_DICTIONARY_BASELINE.csv`, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `TEST_AND_ACCEPTANCE_REGISTER.csv`, `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv`, `WP03_ACCEPTANCE_TRACEABILITY.csv`, `CORE_EXECUTION_FIELD_AUDIT.md`, `WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md`, `WORK_PACKAGE_STATUS.md`, `MASTER_CONTROL.md`, `AUDIT_BRANCH_RECONCILIATION.md` and this `SESSION_HANDOFF.md`.
- `DECISION_LOG.md` inspected; no binding decision changed.
- No source code, configuration, spreadsheets, Apps Script properties, live database rows, TEST or Production resources were changed or accessed. No import/export, migration, deployment, merge or runtime test was performed.

### Exact next action
Continue WP-03 field-behavior review with the **Projects** table before proceeding to Activity, Task, Sub-Task and remaining schedule fields. Trace each Project field through `apiCreateProject`, `apiUpdateProject`, project readers, validators, permission gates, UI/report/export consumers, archive/delete protections and import/migration behavior. Update the existing dictionary/findings/dependencies/crosswalk only where current source evidence changes; do not repeat completed audits, alter binding decisions, or change the five UNCLASSIFIED fields. Keep all tests NOT_STARTED. Also schedule a separate controlled repair of malformed historical CSV rows in the two control registers before relying on automated full-register parsing.

### Commit discipline
The primary documentation tranche was committed and verified as `108c30ca09759a9b8745f60eb008d2824c1ae92b`. The follow-on handoff verification commit was `cd5314f580d759ad6f9bcc0ef11cad55cc3bd81b`; GitHub confirmed it as the branch head. Immediately after that handoff commit, comparisons were 1,243 ahead / 421 behind `audit/repository-review` and 1,243 ahead / 1 behind `main`. A documentation-diff refinement was committed as `ca0e366a12652b3d4b423de91abeac2a01262695`; GitHub verified it as the branch head. Immediately after that commit, comparisons were 1,244 ahead / 421 behind `audit/repository-review` and 1,244 ahead / 1 behind `main`. A final register-count correction follows this checkpoint; its resulting head is reported in the session closure. The next session must verify the live branch head again.


### Final register read-back at session close
- Master audit findings: 103 unique IDs (including PMS-SCH-033).
- Component dependencies: 113 unique IDs (including DEP-117).
- Relationship register: 122 rows.
- Cross-work-package groups: 54 unique IDs.
- Acceptance scenarios: 71 unique IDs; all NOT_STARTED.
- Field dictionary: 771 fields; five UNCLASSIFIED fields preserved.
- WP-03 crosswalk: 432 fields remain labelled SCHEMA_HEADER_PARITY_ONLY.
- Last verified branch head before the final count-correction commit: `ca0e366a12652b3d4b423de91abeac2a01262695`.


## Exact continuation checkpoint — Projects table field behavior — 2026-12-14

### Verified branch and starting point
- Repository: `ruffledel20-blip/PMS-VRY`.
- Authoritative programme branch: `modernization/control-baseline`.
- Verified starting commit: `4e6770d384efd9aeda26313339aaafc8f95923e0`.
- Live branch inventory: `main`, `audit/repository-review`, `modernization/control-baseline`; no branch was switched, merged or rewritten.
- Starting comparison: control branch 1,245 commits ahead / 1 behind `main`; 1,245 ahead / 421 behind `audit/repository-review`.

### Work performed
- Read the six required programme control documents and the current handoff before continuing. Confirmed exact next task was WP-03 Projects table field-behavior review.
- Reviewed all 27 Projects manifest/dictionary fields against `apiCreateProject`, `apiUpdateProject`, `apiArchiveProject`, Security request-object schemas, Project Register UI, Project-scoped and portfolio readers, client-safe projection, Project controls, Project reference-name endpoint, progress recalculation and whole-spreadsheet import.
- Updated all 27 `PROJECTS / Projects` rows in `FIELD_DICTIONARY_BASELINE.csv` to VERIFIED_SOURCE_REVIEW, with explicit source-backed field type, requiredness, defaults, mutability and consumer notes.
- Added PMS-SCH-034 / DEP-118: Project_Name is mandatory on create but can be cleared through apiUpdateProject because the nested update schema allows empty string and the writer has no nonblank guard.
- Added PMS-SCH-035 / DEP-119: ordinary apiCreateProject/apiUpdateProject accept unsupported Progress_Method values although recalculateProjectProgressEngine_ recognizes only five supported methods and throws for other values.
- Added TST-SCH-009 (NOT_STARTED), linked all 27 Project field rows to it, and added XWP-055.
- Documented the Project Register static form-card UI as a DEC-010 WP-07 drawer-refactor item. Existing PMS-SCH-013, PMS-SEC-014, PMS-API-006, DEC-010 and DEC-013 were cross-referenced; no binding decision was reopened.

### Source evidence reviewed
- `DatabaseSchemaManifest.gs` — canonical `PROJECTS / Projects` 27-header list.
- `Code.gs` — `apiCreateProject` (around lines 2577–2714), `apiUpdateProject` (2717–2795), `apiArchiveProject` (2798 onward), `apiGetProjectOverviewData` (2110 onward), `apiGetPortfolioData` (2277 onward), `apiGetProjectReferenceNames` (6205 onward), `apiGetProjectControlsInputs` (10522 onward), `apiGetProjectRegisterData` (2536 onward).
- `Security.gs` — `API_V2_OBJECT_SCHEMAS_` Project create/update contracts (around lines 1590–1648), `assertPermission_` and Project assignment/page access checks (around lines 2377–2440).
- `Database.gs` — `recalculateProjectProgressEngine_` (1492 onward), including the five supported Progress_Method values and Project progress roll-up writes.
- `index.html` — Project Register form card (275–407), form payload and create/update/archive handlers (3120–3200), portfolio/register rendering.
- Whole-spreadsheet import — `apiImportDatabaseFromGoogleSheet` requires exact source/target header parity and stages complete sheet rows; Project-specific row-level preflight remains open in existing migration work.

### Project field findings and conclusions
- `Project_ID`: caller input optional; generated PRJ-prefixed ID when blank; explicit duplicate check; not editable through normal update.
- `Project_Name`: create requires trimmed nonblank name; update can clear it. PMS-SCH-034 is OPEN.
- `Client`: API optional while Project Register UI marks it required. No Client FK.
- Project_Manager and Project_Team are free-text labels, not Users FKs. Project_Assignments remains the separate access relationship.
- Contract_Value and Approved_Budget accept optional finite non-negative numbers. Currency defaults USD but is not ISO-validated; portfolio aggregation requires consistent nonblank currency.
- Date fields are optional trimmed strings without strict server date/chronology validation; Forecast_Completion_Date defaults from Contract_Completion_Date on create only.
- `Progress_Method`: ordinary create/update accept arbitrary strings; the progress engine supports exactly five methods. PMS-SCH-035 is OPEN. The dedicated progress-method recalculation path rolls back if recalculation fails, but this does not protect ordinary Project create/update.
- `WBS_Hierarchy_Depth`: create defaults to 2 and clamps to 1–3, but fractional values are not rejected; semantic meaning remains open under PMS-SCH-013. Update endpoint excludes the field.
- Project overall progress accepts blank or 0–100 at create/update and is subsequently written by hierarchy recalculation.
- Project_Status is server-enforced to Planning/Active/On Hold/Delayed/Completed; archive/restore writes Archived/prior status. Project_Health and Priority have UI lists/defaults but no matching server enum validation.
- Is_Archived is stored as string TRUE/FALSE. Existing PMS-SEC-014 / DEC-013 lifecycle authorization and PMS-API-006 strict Boolean boundary findings remain open.
- Created_At is generated as yyyy-MM-dd in script timezone; Updated_At is generated to seconds in spreadsheet timezone.

### Readers, UI and import boundary
- Project Register reader is page-gated, assignment-filtered and returns Project rows; archive visibility is role-restricted.
- Portfolio reader is assignment/global-scope filtered. Client role receives an explicit safe summary; other roles receive Project rows, with overall progress fields removed when schedule view is absent.
- Overview, controls and client projections use smaller allowlists; Project reference names require Projects.view.
- The Project Register entry/update form is a permanently visible card, not a drawer. Carry into WP-07 implementation under DEC-010; do not change it during WP-03 audit.
- Import checks exact headers and stages full sheet rows but lacks Project-specific row-level identity/requiredness/date/enum preflight. Existing migration work remains open.

### Control counts after this tranche
- 105 unique audit findings; 115 unique dependencies; 122 relationship rows; 55 XWP groups; 72 unique acceptance scenarios.
- 771 dictionary fields; 27 Project fields source-reviewed; five UNCLASSIFIED fields unchanged.
- 409 WP-03 crosswalk field rows remain SCHEMA_HEADER_PARITY_ONLY.
- TST-SCH-009 remains NOT_STARTED. All acceptance scenarios remain NOT_STARTED. Gate 1 remains OPEN; WP-03 remains AUDITING.
- Existing CSV register rows with malformed column counts/blank rows remain a separate controlled repair task; no historical malformed row was reconstructed here.

### Exact next action
Continue WP-03 field-behavior review with the **Activities** table (logical Activity, currently stored in `Activities_Schedule`) and its schedule consumers. Trace each Activity field through actual writer endpoints, API request schemas, readers, validators, typed Module parent ownership, archive/restore and deletion guards, progress/quantity/date calculations, dependency/baseline/quality/PMO/report/export consumers, UI forms/drawers, and whole-database import behavior. Reconcile each field with its dictionary row and crosswalk entry; add findings/dependencies/scenarios only where current source evidence warrants them. Preserve the Project audit findings and all existing binding decisions; do not repeat completed Project or Module audits. Keep all tests NOT_STARTED and do not access TEST or Production resources.

### Safety and persistence
No source code, configuration, spreadsheet, Apps Script property, live Project row, TEST or Production resource was modified or accessed. No endpoint, runtime test, import, migration, deployment, merge or production operation was executed. Documentation changes are to be committed only to `modernization/control-baseline`; verify resulting commit SHA, branch head and ahead/behind counts before reporting completion.


### GitHub persistence verification
The Projects field-behavior documentation tranche was committed as `751dfe323ed12144257d9e527b60da46b57ba1da`; GitHub confirmed this SHA as the `modernization/control-baseline` head. Immediately after that commit, GitHub comparisons were 1,246 commits ahead / 1 behind `main` and 1,246 ahead / 421 behind `audit/repository-review`. The handoff verification is recorded in a follow-on control-only commit. At the next session start, verify the live branch head and compare counts again before proceeding.


## Activity field-behavior continuation checkpoint — 2026-12-14

### Branch and scope
- Repository: `ruffledel20-blip/PMS-VRY`.
- Authoritative branch: `modernization/control-baseline`.
- Starting branch head verified: `6b41d091805954b2d6aee70b52458374339e3fc0`.
- Live branch inventory: `main`, `audit/repository-review`, `modernization/control-baseline`.
- Branch comparison before this tranche: 1,247 ahead / 1 behind `main`; 1,247 ahead / 421 behind `audit/repository-review`.

### Completed in this tranche
- Began the WP-03 Activity field-behavior review without repeating the Project or Module audits.
- Confirmed the 35-field current manifest table is `ACTIVITIES / Activities_Schedule`; canonical target remains `Activities / Activity_ID`, and legacy `Main_WBS_ID` is the current Module-parent reference to be migrated to canonical `Module_ID`.
- Traced `apiSaveActivity`, `apiQuickUpdateGanttActivity`, `apiGetProjectWbsAndSchedule`, Activity archive/delete guards, the API request wrapper, progress/variance helpers, execution progress calculator and active Activity form/edit/save behavior.
- Confirmed Project_ID, Activity_Name and Module parent are required at the writer; Module must be active and same-Project; archived Activity updates are rejected; weight/quantity inputs are non-negative; reported progress inputs are nullable 0–100; baseline duration can be derived; forecast dates default from baseline dates.
- Confirmed active Activity UI form is a static form panel and omits Actual_Quantity, actual dates, Forecast_Start_Date, explicit duration, progress inputs and Remarks. Update merge preserves unexposed fields. Carry drawer refactor into DEC-010 / WP-07; do not clear fields merely because the current form omits them.
- Added PMS-SCH-036 / DEP-120: both Activity save paths use truthiness for Is_Critical; string FALSE is truthy and is persisted as TRUE. Added TST-SCH-010 (NOT_STARTED), XWP-056 and updated the Is_Critical dictionary row to VERIFIED_SOURCE_REVIEW.
- Status values are not server-enforced to the four UI options; this is cross-referenced to existing DEP-044, not duplicated. Activity weight semantics remain under DEP-045; strict date behavior remains under PMS-SCH-016; schedule variance availability remains under PMS-SCH-032 / DEP-081 / TST-SCH-007.

### Evidence and limitations
Reviewed DatabaseSchemaManifest.gs, Code.gs Activity save/Gantt/read/archive/delete/dependency endpoints, Security.gs request wrapper, Database.gs progress and variance helpers, ExecutionHierarchyProgress.gs, index.html Activity form and handlers, FIELD_DICTIONARY_BASELINE.csv, MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv and existing ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md. This is a partial source-only field tranche. The remaining 34 Activity fields and their typed relationships, baseline/quality/EVM/PMO/report/export consumers and import preflight still require table-wide reconciliation. No live Activity rows or TEST/Production resources were accessed.

### Current control state
- Previous checkpoint: 105 findings / 115 dependencies / 55 XWP groups / 72 acceptance scenarios / 771 dictionary fields.
- This tranche adds one finding, one dependency, one XWP group and one acceptance scenario. Expected totals after commit: 106 findings / 116 dependencies / 56 XWP groups / 73 scenarios / 771 dictionary fields.
- TST-SCH-010 remains NOT_STARTED; all acceptance scenarios remain NOT_STARTED. Gate 1 remains OPEN; WP-03 remains AUDITING. Five UNCLASSIFIED dictionary fields remain unchanged.
- Historical malformed CSV rows in MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv were subsequently realigned to exact header widths. Remaining blank statuses/dependency types are explicitly unresolved and require source-backed disposition.

### Exact next action
Continue WP-03 Activity field-behavior review from the remaining fields, starting with Activity_ID, Project_ID, Main_WBS_ID typed Module ownership, Activity_Name, Activity_Weight, Target_Quantity, Actual_Quantity, Unit_Of_Measure, date/duration fields, reported/derived progress, Status, Remarks, actor snapshots and Change Set revision/provenance. Reconcile each against actual writers, readers, validators, UI/report/export consumers, dependency/baseline/quality/PMO/EVM consumers and whole-database import. Update dictionary and crosswalk field rows only with source evidence. Preserve all prior findings and decisions; do not repeat Project/Module audits; keep tests NOT_STARTED; do not access TEST or Production.

### Safety
Documentation-only changes under docs/modernization/ on modernization/control-baseline. No application source, runtime, live data, Google Sheets, Apps Script properties, import, migration, deployment, TEST or Production operations were performed. Verify the final commit SHA, changed-file list and branch comparisons before closure.


### Verified documentation persistence — Activity first tranche
The ten-file documentation tranche was persisted on `modernization/control-baseline`; the final tranche commit is `ec65059c64350fdd3b596b86bbd8e19e6b43d47a`. GitHub comparison at that head: 1,257 ahead / 1 behind `main`, and 1,257 ahead / 421 behind `audit/repository-review`. The exact changed-file set was limited to ten files under `docs/modernization/`: ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md, MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, FIELD_DICTIONARY_BASELINE.csv, CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv, WORK_PACKAGE_STATUS.md, MASTER_CONTROL.md, SESSION_HANDOFF.md and AUDIT_BRANCH_RECONCILIATION.md. Read-back confirms 106 findings, 116 dependencies, 56 cross-work-package groups, 73 acceptance scenarios and 771 dictionary fields; five fields remain UNCLASSIFIED. All 73 scenarios remain NOT_STARTED. The Is_Critical dictionary row is VERIFIED_SOURCE_REVIEW. The final AUDIT_BRANCH_RECONCILIATION update is a control-only follow-up; refresh the live head and comparisons at the next session start.



## Session resumption and Activity audit continuation — 2026-12-14

### Resumption verification
- Re-read the live `SESSION_HANDOFF.md`, `MASTER_CONTROL.md`, `DECISION_LOG.md` and `WORK_PACKAGE_STATUS.md` from `modernization/control-baseline`; rechecked the live audit/dependency registers and Activity supporting audit.
- Reconfirmed the live branch inventory: `main`, `audit/repository-review`, `modernization/control-baseline`. No branch switch, merge or rewrite was performed.
- Live comparison counts at resumption: `modernization/control-baseline` is 1,259 commits ahead / 1 behind `main`, and 1,259 ahead / 421 behind `audit/repository-review`. These are divergence counts, not a recommendation to merge.
- The connector returned file/blob identities and comparison metadata but did not expose the current control-branch tip commit SHA in the branch-search response. Do not infer a branch-head SHA from a file blob SHA. The successful documentation write below will provide a new commit SHA and be verified by read-back.
- Binding decisions DEC-001 through DEC-013 remain unchanged. In particular, canonical physical targets are mandatory; legacy storage names and identifiers are migration-source names only. Do not propose retaining legacy names in the canonical target schema.

### Additional Activity writer/UI source reconciliation
- Re-fetched the current `Code.gs`, `DatabaseSchemaManifest.gs`, `Security.gs`, `Database.gs`, `ExecutionHierarchyProgress.gs`, active `index.html`, Activity audit, field dictionary, acceptance crosswalk and acceptance register from the authoritative branch.
- Reconfirmed the Activity writer's complete persisted field set: identity/Project/legacy Module parent; predecessor and dependency type/lag; actor email snapshots; name/responsible-person; weight/quantity/unit; baseline/forecast/actual dates and duration; reported progress inputs and initialization marker; derived schedule variance; critical flag; status and remarks.
- Reconfirmed the ordinary Activity save path merges the existing row before applying submitted values. Fields omitted by the current UI form are therefore preserved on update; omission from the form is not evidence that a field is obsolete or may be dropped from the canonical contract.
- Reconfirmed the active form submits only a subset of the stored Activity contract. In particular, Actual_Quantity, Actual_Start_Date, Actual_Finish_Date, Forecast_Start_Date, explicit Baseline_Duration, progress inputs and Remarks are not submitted by that form. Gantt quick-update separately owns date/progress/status/critical-flag patches and recalculates Project progress with compensating rollback on failure.
- Reconfirmed Activity read consumers include the project schedule/WBS reader, progress aggregation, CPM projection, quality-accepted quantity projection, Gantt, execution hierarchy display, schedule export and baseline snapshots. Existing typed dependency, schedule-variance, status, weight, quality/EVM/PMO and archive/delete findings remain the controlling records; this pass did not create duplicates or close them.
- Reconfirmed `TST-SCH-010` covers strict Boolean behavior for both Activity writers and remains NOT_STARTED. No test execution is claimed.
- No additional finding was justified by this focused read-back. The prior Activity tranche remains partial; the 35-field table is not declared complete.

### Current control state
- WP-01 and WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- All acceptance scenarios remain NOT_STARTED. Five UNCLASSIFIED dictionary fields remain preserved. No source/runtime, spreadsheet, Apps Script property, live row, TEST or Production resource was changed or accessed.
- No implementation, import/export, migration, deployment, merge or runtime test was performed.

### Exact next action
Continue the existing WP-03 Activity field-behavior review from the remaining field-by-field evidence gaps. Reconcile all 35 Activity fields against table-specific type/requiredness, Change Set revision/provenance ownership, baseline snapshot schema and consumers, quality/EVM/PMO/report/export paths, typed Module ownership, dependency graph identity, archive/delete guards and whole-database import preflight. Update existing dictionary/crosswalk/audit records only when the source evidence supports it; add findings only for distinct defects not already covered. Do not repeat the completed Project or Module audits. Keep all tests NOT_STARTED and do not access TEST or Production. After Activity is complete, proceed to Task and then Sub-Task field behavior in hierarchy order.

### Persistence
This session's only repository write is this handoff update on `modernization/control-baseline`. Verify its returned commit SHA, fetch the updated handoff from the same branch, and compare the branch again before reporting closure.


## WP-03 Activity field-behavior review — second validation tranche — 2026-12-14

### Work completed
- Re-read the Activity ordinary writer and Gantt quick-update, API request wrapper, Change Set domain configuration/revision/payload handling, progress engines, active form, schema manifest, field dictionary and relationship register.
- Updated 17 additional Activity fields in `FIELD_DICTIONARY_BASELINE.csv` to VERIFIED_SOURCE_REVIEW. The Activity table now has 33/35 fields at VERIFIED_SOURCE_REVIEW; only `Record_Revision` and `Updated_At` remain PARTIAL_EVIDENCE because their ordinary-create/update defaults and complete writer ownership are not established.
- Synchronized declared type, requiredness and metadata status for 19 Activity rows in `WP03_ACCEPTANCE_TRACEABILITY.csv`. This updates metadata only: it does not upgrade semantic traceability or test status.
- Added the second tranche evidence and limitations to `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`.
- No new finding or test scenario was justified. Existing findings and test IDs remain controlling and open.

### Confirmed details and unresolved controls
- Activity identity is generated on create; Project and immediate Module ownership are required and same-Project/active Module checks are performed by the ordinary writer.
- Weight and quantity inputs are optional non-negative numbers. Weight-method semantics remain DEP-045; quantity aggregation and unit compatibility remain PMS-SCH-033/DEP-117.
- Date inputs are trimmed strings without strict calendar/chronology validation; PMS-SCH-016 remains open. Baseline duration is optional non-negative or derived from baseline dates. Forecast dates default to baseline dates when absent.
- Progress inputs are nullable 0–100 and are mirrored to Reported_* provenance fields; the progress engine may overwrite visible Planned_Progress / Actual_Progress with derived hierarchy values.
- Change Set schedule domain permits only Activity_Name, Responsible_Person and Remarks as generic metadata. Dedicated workflow fields remain blocked. `Record_Revision` and `Updated_At` remain partial metadata.
- Baseline schemaVersion 3 capture remains immutable and project-scoped; no historical snapshot rewriting or version change is authorized.
- Existing typed dependency/ancestry, quality/EVM/PMO, export, archive/delete and import-preflight findings remain open. No historical values are corrected.

### Current control state
WP-01 and WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. All acceptance scenarios remain NOT_STARTED. Five UNCLASSIFIED dictionary fields remain unchanged. No runtime tests, endpoint calls, live rows, baseline records, TEST or Production resources were accessed or changed. No implementation, migration, deployment or merge occurred.

### Exact next action
Continue the Activity audit rather than declaring the table complete. Resolve source evidence for the two partial metadata fields only if all ordinary and Change Set writers can be traced. Then complete Activity cross-module consumer and import-preflight reconciliation: typed Module ownership and Project consistency; immutable baseline snapshot field/provenance behavior; quality acceptance/inspection/NCR references; EVM evidence and earned-value provenance; PMO/progress/report/export consumers; CPM typed endpoint identity; archive/delete and historical-reference guards; and field/relationship acceptance traceability. Reconcile against existing findings first; add only distinct evidence-backed findings and tests. Do not rerun the completed Project/Module audits. Once Activity's field and consumer review is complete, proceed to Task and then Sub-Task. Keep all tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity cross-module consumer reconciliation — 2026-12-14

### Work completed
- Re-fetched current `Code.gs`, `Database.gs`, `Governance.gs`, `EVM.gs`, `ChangeSet.gs`, `DatabaseSchemaManifest.gs`, and the live relationship, dependency and master audit registers.
- Re-read the existing Quality relationship/evidence, EVM/PMO reporting, JSON reference and database import-preflight supporting audits before recording any new conclusion.
- Added an Activity consumer map to `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` covering schedule/CPM, immutable Project baseline, Quality Inspection/NCR/Acceptance, EVM evidence, progress roll-up, reporting/export, archive/delete and whole-database import.
- Confirmed that schemaVersion 3 Project baselines preserve Project-filtered Activity source rows verbatim; they are immutable historical payloads, not a mutable canonical-schema view.
- Confirmed Quality Acceptance is an execution-node source for accepted-quantity progress and EVM; EVM validates one execution node plus optional Activity ancestry and re-resolves linked Accepted Quality Acceptance.
- Confirmed the PMO snapshot is a project/portfolio aggregate and must not be represented as per-Activity lineage.
- Confirmed existing import safeguards (coverage, exact headers, staged plan, backup/rollback) do not provide full row-level primary-key, typed FK, hierarchy, JSON/snapshot and semantic read-back preflight.
- No new finding/dependency was justified. Existing records remain open; no finding was closed and no test status was advanced.
- Updated `WORK_PACKAGE_STATUS.md` to record this tranche.

### Canonical constraints retained
Canonical targets remain `Modules/Module_ID`, `Activities/Activity_ID`, `Tasks/Task_ID`, and `Sub_Tasks/Sub_Task_ID`. Legacy `Main_WBS`, `Activities_Schedule`, `Sub_Activities`, legacy `Tasks`, and their legacy IDs/parent fields are migration-source semantics only. The source-to-target map must be table-specific; never retain old names as target compatibility architecture.

### Current control state
WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. Activity field dictionary remains 33/35 VERIFIED_SOURCE_REVIEW and two PARTIAL_EVIDENCE (`Record_Revision`, `Updated_At`). Five UNCLASSIFIED dictionary fields remain unchanged. All acceptance tests remain NOT_STARTED. No endpoint, live row, baseline instance, export, TEST or Production resource was accessed. No runtime test, implementation, migration, deployment or production change occurred.

### Exact next action
Continue Activity's remaining source evidence gaps and traceability, not a repeat of completed field or consumer reviews. Specifically, finish ordinary-writer/Change Set ownership for `Record_Revision` and `Updated_At`; verify Activity field/relationship mapping and test semantic coverage against the crosswalk; inspect Activity-specific archive/delete guard branches and typed dependency graph endpoint handling for any gaps not already captured; reconcile all existing evidence with the relevant register rows. Only add a distinct finding where evidence proves it is not already covered. Once Activity is fully reconciled, proceed to Task, then Sub-Task, in canonical hierarchy order. Keep all tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity revision/timestamp ownership closure — 2026-12-14

### Work completed
- Traced all Activity-table write sites in `Code.gs`: ordinary `apiSaveActivity`, Gantt quick-update, Progress Log linked Activity patches, archive/restore and their rollback patches. Re-read the Activity Change Set adapter in `ChangeSet.gs`.
- Confirmed `Record_Revision` is not initialized by ordinary Activity create and is not changed by ordinary save/Gantt/Progress Log/lifecycle paths. Generic Change Set create is disabled. Change Set update requires a positive next revision equal to current stored revision + 1, reserves the field from caller-controlled payload, and writes the revision on commit.
- Confirmed `Updated_At` is not initialized/stamped by ordinary Activity create/save, Gantt, Progress Log or lifecycle writers. Change Set update stamps it; other Activity patches omit it and preserve any prior value rather than refreshing it.
- Updated both remaining Activity dictionary rows and the two matching crosswalk metadata rows to VERIFIED_SOURCE_REVIEW. The Activity field dictionary now reports 35/35 source-reviewed fields.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`. No new finding or test was added.

### Important distinction
35/35 means source field metadata and writer behavior have been classified. It does NOT mean the Activity audit is complete, the canonical schema is approved, or the programme is ready for implementation. Whether the canonical model retains these exact revision/timestamp fields or replaces them with a governed common mechanism remains a schema-design matter; do not silently carry forward legacy field names.

### Current control state
WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. Existing Activity relationship, dependency graph, Quality/EVM/PMO, baseline, import, lifecycle, reporting and acceptance findings remain open. All tests remain NOT_STARTED. Five UNCLASSIFIED dictionary fields remain unchanged. No endpoint, live row, baseline instance, export, TEST or Production resource was accessed. No runtime test, implementation, migration, deployment or production change occurred.

### Exact next action
Finish Activity relationship and acceptance traceability reconciliation, especially the typed dependency endpoint identity, Activity-specific archive/delete guard coverage, and field-to-scenario semantic coverage. Reconcile evidence against existing PMS-SCH/PMS-HIE/PMS-GOV/PMS-MIG findings and TST IDs before changing registers; add no duplicate finding. Once Activity is fully reconciled, proceed to Task and then Sub-Task in canonical hierarchy order. Keep tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity lifecycle and acceptance-traceability continuation — 2026-12-14

### Work completed
- Re-read Activity lifecycle source paths and existing hierarchy/dependency/test registers.
- Confirmed Activity archive/restore uses `apiSetWbsRecordArchived`: active child Task/Sub-Task checks; cross-module Progress Update, EVM and Quality reference checks; Unified Action protection; active dependency protection; Project ownership checks; and Module ancestry re-resolution on restore. Separate archive/restore permission enforcement remains open under DEC-013, PMS-SEC-001/003 and DEP-112.
- Confirmed Activity delete uses `apiDeleteWbsRecord` plus Change Set schedule-scope delete preflight. It blocks dependencies including inactive historical edges, Task/Sub-Task/progress/EVM/Quality/Unified Action references, treats missing/foreign Project ownership as ambiguous/blocking, and recalculates progress with compensation.
- Added semantic acceptance links for 29 of 35 Activity field rows in `WP03_ACCEPTANCE_TRACEABILITY.csv`, using existing TST-HIE-001, TST-SCH-003/004/007/008/010, TST-REF-003/006/014 and TST-API-002/004. These are planned links only; all tests remain NOT_STARTED.
- Six Activity fields remain without direct semantic test links: `Activity_Weight`, `Baseline_Duration`, `Forecast_Start_Date`, `Actual_Start_Date`, `Status`, and `Remarks`. Do not force unrelated test associations. Activity weight and status catalogue semantics remain open under DEP-045 and DEP-044.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`. No new finding, dependency or test was added.

### Current control state
Activity source field metadata: 35/35 VERIFIED_SOURCE_REVIEW. Activity crosswalk: 29/35 fields now have planned semantic test links; six remain unlinked pending a justified N/A or approved test contract. This does not close the Activity audit. Typed dependency, full ancestry, Quality/EVM/PMO, baseline, import, reporting, lifecycle authorization, migration and canonical-schema acceptance remain open. WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. All acceptance scenarios remain NOT_STARTED. No endpoint, live row, export, baseline instance, TEST or Production resource was accessed. No implementation, migration, deployment or production change occurred.

### Exact next action
Resolve the six unlinked Activity field scenarios with source-backed N/A or test requirements, and finish typed dependency endpoint identity reconciliation across Activity writers/readers/archive/delete/baseline/import/UI. Reconcile existing PMS-SCH-003 / DEP-046–049 and TST-SCH-003 before any register change; do not duplicate their findings. Complete Activity acceptance coverage and mark Activity audit complete only when all relationship, consumer and test-link gaps have an explicit disposition. Then proceed to Task and Sub-Task in canonical hierarchy order. Keep tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity semantic acceptance links and typed graph revalidation — 2026-12-14

### Work completed
- Re-read current binding `MASTER_CONTROL.md` and `DECISION_LOG.md`, plus current work status, audit/dependency registers, Activity audit, field dictionary, acceptance crosswalk and schedule graph audit on `modernization/control-baseline`.
- Resolved all six remaining Activity field-to-test gaps using source evidence from `Code.gs`, `ExecutionHierarchyProgress.gs`, `ChangeSet.gs` and active `index.html`. None was declared N/A:
  - `Activity_Weight` → `TST-SCH-011`; method-specific behavior remains gated by DEP-045.
  - `Baseline_Duration` → `TST-SCH-011` and `TST-SCH-012`.
  - `Forecast_Start_Date`, `Actual_Start_Date` → `TST-SCH-012`; strict date/chronology behavior remains PMS-SCH-016.
  - `Status` → `TST-SCH-013`; UI/backend catalogue parity remains DEP-044/PMS-SCH-016.
  - `Remarks` → `TST-API-007`; canonical text bounds and rendering remain to be specified.
- Added four scenarios to `TEST_AND_ACCEPTANCE_REGISTER.csv`: `TST-SCH-011`, `TST-SCH-012`, `TST-SCH-013`, `TST-API-007`. The register now contains 77 unique scenarios; all 77 remain NOT_STARTED.
- Updated all six Activity rows in `WP03_ACCEPTANCE_TRACEABILITY.csv`. All 35 Activity fields now have planned semantic acceptance links. This is traceability completeness only, not test completion or design closure.
- Revalidated the typed schedule graph from current source: Activity CPM owns Activity→Activity edges; execution dependency writer accepts Activity/Task/Sub-Task predecessors with Task/Sub-Task successors; unified Project graph remains the intended architecture. Current raw-ID cycle traversal, same-table duplicate resolver, raw-ID UI, legacy raw-pair backfill and schemaVersion 3 untyped snapshot issues are already covered by PMS-SCH-015/018/019/020/021/023 and DEP-046/047/048/049/053. No duplicate finding/dependency was added.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`.

### Current control state
Activity field metadata is 35/35 source-reviewed and Activity field semantic traceability is 35/35 linked to planned scenarios. The six previously unlinked fields are no longer traceability gaps, but the related design requirements remain open. Activity is NOT yet audit-complete: typed graph design/identity, complete relationship/consumer reconciliation, date/status/weight contracts, Quality/EVM/baseline/import, migration and canonical-schema acceptance remain open. WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. All 77 acceptance scenarios remain NOT_STARTED. No runtime test, endpoint, live row, export, baseline instance, TEST or Production resource was accessed. No code, implementation, migration, deployment or production change occurred.

### Exact next action
Continue the typed unified dependency graph contract and Activity closure evidence against existing PMS-SCH-015/018/019/020/021/023, DEP-046/047/048/049/053 and TST-SCH-003/004. Reconcile every consumer and lifecycle path using typed endpoint identity, including import preflight, UI projections, exports and immutable snapshot versioning. Then resolve the gated Activity contracts under DEP-044/045 and PMS-SCH-016/032/036 without inventing status, weight, date or numeric limits. Do not create duplicate findings or mark any test complete. Only after all Activity relationships, consumers and acceptance criteria have explicit dispositions may Activity be marked audit-complete and the next canonical entity (Task) begin. Keep all tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 typed graph and baseline acceptance refinement — 2026-12-14

### Work completed
- Strengthened existing `TST-SCH-003` and `TST-SCH-004` instead of creating duplicate graph scenarios.
- `TST-SCH-003` now covers the full source-backed edge matrix; explicit `ACTIVITY_CPM` versus `EXECUTION_SCHEDULE`; exact-one typed endpoint identity; same-table duplicate and cross-table-collision rejection; typed active-pair uniqueness; unified typed cycle detection; Activity predecessor mirror ownership; ambiguous historical classification; archive active-edge versus delete inactive-history protection; dependency UI/Gantt/CPM/export projections; and pre-write import validation.
- `TST-SCH-004` now explicitly protects immutable schemaVersion 3 snapshots and requires a future versioned canonical typed-snapshot reader/writer, including round-trip and immutability checks.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`. Both scenarios remain NOT_STARTED.
- Current register contains 77 unique acceptance scenarios; all remain NOT_STARTED. Activity has 35/35 source-reviewed dictionary fields and 35/35 planned semantic acceptance links.

### Design boundary
The source-backed edge matrix remains: Activity→Activity for Activity CPM; Activity/Task/Sub-Task predecessors to Task/Sub-Task successors for execution scheduling. Preserve one unified Project graph, but represent edge ownership and endpoints with typed canonical identities. No Project or Module schedule endpoints. This is a technical design proposal based on current source behavior, not a claim that the canonical schema has been implemented or tested. Historical schemaVersion 3 snapshots remain immutable.

### Exact next action
Continue final Activity relationship/consumer closure by reconciling typed edge fields and canonical migration mapping against `RELATIONSHIP_REGISTER.csv`, `SCHEMA_INVENTORY.csv`, `LEGACY_TO_CANONICAL_MAPPING.csv`, and every source writer/reader/export/import consumer. Reconcile the Activity CPM mirror and execution dependency ownership, all typed endpoint references and historical ambiguity handling. Resolve design gates DEP-044/045 and PMS-SCH-016/032/036 without inventing status, weight, date or numeric rules. Do not duplicate existing findings. Activity remains AUDITING; do not start Task until Activity has explicit disposition for every relationship, consumer and acceptance dependency. Keep tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity CPM mirror and typed relationship mapping — 2026-12-14

### Work completed
- Reconciled `Activities.Predecessor_ID` and `Schedule_Dependencies.Predecessor_ID/Successor_ID` against `RELATIONSHIP_REGISTER.csv`, `SCHEMA_INVENTORY.csv` and the canonical hierarchy mapping convention.
- Updated the Activity predecessor relationship: legacy `Predecessor_ID` is migration-only evidence for the Activity editor's one Activity→Activity CPM mirror. It maps to the canonical typed edge tuple in `Schedule_Dependencies`; retire it from canonical Activities after evidence-backed backfill and consumer cutover. It is not an execution-parent FK.
- Updated the two dependency endpoint relationships: raw source endpoint fields map to `Predecessor_Node_Type + Predecessor_Node_ID` and `Successor_Node_Type + Successor_Node_ID`. Added required `Relationship_Class` to distinguish `ACTIVITY_CPM` and `EXECUTION_SCHEDULE`. `Remarks` is descriptive/provenance only.
- Updated the Schedule_Dependencies inventory alignment note to distinguish the current 12-column source schema from the future typed canonical target. The table name remains `Schedule_Dependencies`; no physical table rename is inferred.
- Kept `LEGACY_TO_CANONICAL_MAPPING.csv` scoped to the four hierarchy entities; relationship field mapping belongs in `RELATIONSHIP_REGISTER.csv`.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`. No new finding/dependency was added.

### Current control state
Activity field metadata and semantic acceptance links are both 35/35. The 77 acceptance scenarios remain NOT_STARTED. Typed graph identity, canonical edge matrix approval, historical backfill, import preflight, all consumers and versioned snapshot design remain open. WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. No source code, runtime manifest, live row, TEST or Production resource was modified or accessed.

### Exact next action
Complete the remaining Activity relationship/consumer trace by comparing every Activity and Schedule_Dependencies relationship row with the full schema inventory and actual source paths. Specifically verify Activity predecessor synchronization/precedence, dependency writer/update/deactivation ownership, typed graph readers and Gantt/export projections, archive/delete protections, import preflight and schemaVersion 3 baseline consumers. Reconcile each item against existing PMS-SCH-015/018/019/020/021/023 and DEP-046/047/048/049/053; add only distinct evidence. Then produce a complete Activity closure matrix showing source field → canonical target field → writer → validator → reader/UI/report/export → lifecycle/import guard → acceptance scenario. Keep unresolved business rules explicitly open; do not start Task until the Activity closure matrix has no unclassified relationship or consumer. All tests remain NOT_STARTED; no TEST/Production access without explicit authorization.


## WP-03 Activity relationship closure matrix and canonical FK reconciliation — 2026-12-14

### Work completed
- Built the Activity relationship-to-consumer closure matrix in `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`, including source relationship, canonical target, writer, validator, reader/UI/report/export, lifecycle/import guard and acceptance scenario.
- Reconciled Activity Project ownership, Activity→Module parent, Activity CPM predecessor mirror, typed Schedule_Dependencies endpoints, canonical Task/Sub-Task ancestry, Quality Inspection/NCR/Acceptance, EVM evidence, Progress Logs and immutable Project baseline snapshots.
- Canonicalized target relationships in `RELATIONSHIP_REGISTER.csv` and relationship rows of `WP03_ACCEPTANCE_TRACEABILITY.csv`. Added the missing Activity `Project_ID → Projects.Project_ID` relationship and required `Schedule_Dependencies.Relationship_Class` discriminator.
- Corrected all hierarchy relationship targets to canonical entities/keys: `Modules.Module_ID`, `Activities.Activity_ID`, `Tasks.Task_ID`, `Sub_Tasks.Sub_Task_ID`. Legacy field/table names remain source labels only. The Activity source `Predecessor_ID` maps to a typed `Schedule_Dependencies` edge and is retired from the canonical Activity schema after evidence-backed cutover.
- Updated `LEGACY_TO_CANONICAL_MAPPING.csv` with the Activity parent/predecessor mapping note and `SCHEMA_INVENTORY.csv` to distinguish the current 12-column dependency source schema from the typed canonical target.
- Reconciled `RELATIONSHIP_REGISTER.csv` and the relationship crosswalk: 124 rows in each, exact match by source table, source field, canonical target entity and target key.
- Added `TST-GOV-008`, `TST-GOV-009`, `TST-GOV-010` for Quality Inspection, NCR and Quality Acceptance ancestry consistency. Linked them to PMS-GOV-001/002/003 and PMS-HIE-007; linked typed graph scenarios to existing PMS-SCH/DEP findings.
- Updated `MASTER_AUDIT_REGISTER.csv` and `DEPENDENCY_REGISTER.csv` only to add planned test references to existing records. No finding/dependency was added, closed or downgraded.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`.

### Verified control counts and status
- Activity dictionary: 35/35 fields VERIFIED_SOURCE_REVIEW.
- Activity semantic acceptance links: 35/35 fields linked to planned scenarios.
- Relationship register/crosswalk: 124/124 exact key matches.
- Acceptance register: 80 unique scenarios; all 80 NOT_STARTED.
- WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- No runtime tests, implementation, migration, deployment, live row, export, TEST or Production resource was accessed or changed.

### Exact next action
Finish the remaining Activity source-consumer proof by tracing the exact active schedule/Gantt/export projections and all schemaVersion 3 baseline readers/approval validators against the closure matrix. Then reconcile the Activity-specific open gates under PMS-SCH-016/029/032/036, DEP-044/045/081/120 and the already linked typed graph/Quality findings. Do not close Activity while any source consumer, relationship, historical mapping or acceptance dependency lacks an explicit disposition. After Activity is fully reconciled, proceed to Task, then Sub-Task. Keep all 80 tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity active consumers and method-contract revalidation — 2026-12-14

### Work completed
- Verified `apiGetProjectWbsAndSchedule` and `apiGetGanttAndBaselines` use the unified execution CPM adapter and return raw untyped dependency rows. Active `index.html` renders raw predecessor/successor IDs without relationship class or endpoint type.
- Verified `apiExportScopedDatasetCsv('schedule')` exports raw Project-scoped rows from the current source hierarchy/dependency/baseline/calendar/milestone/deliverable tabs with source record type; it does not produce canonical typed endpoint fields or remap legacy headers.
- Verified `ClientDeck.html` contains no direct Activity, Schedule_Dependencies, predecessor/successor or schedule-variance consumer. Corrected stale `Presentation.html` references in PMS-SCH-020, PMS-SCH-032, DEP-048, DEP-081 and TST-SCH-007. Do not treat ClientDeck as a second schedule UI.
- Verified schemaVersion 3 baseline capture is immutable and stores Project-filtered source arrays plus active untyped dependency rows. `buildAppsScriptBaselineSummary_` compares Activity/Task/Sub-Task IDs and dates but does not validate dependency endpoints. `assertChangeApprovalBaselineSnapshot_` checks schemaVersion 3 and only mainWbs/activities/dependencies array shape; it omits Task/Sub-Task arrays and embedded-row Project ownership checks (PMS-SCH-029). TST-SCH-004 remains NOT_STARTED.
- Verified database import checks Administrator authority, table coverage, exact headers, source stability and backup/rollback, but does not preflight row-level primary-key uniqueness, typed FK/ancestry, dependency graph or embedded JSON/snapshot integrity before target writes (TST-REF-003 remains NOT_STARTED).
- Revalidated method-specific progress semantics: Approved Activity Weights uses non-negative relative Activity_Weight coefficients in a weighted average; Manual WBS weights enforce 0–100 siblings totaling 100% ±0.01 with no auto-normalization; quantity methods use positive Target_Quantity; duration method uses positive Baseline_Duration. Current Baseline_Duration derivation counts inclusive calendar days and returns zero for invalid/reversed ranges; Gantt recalculates it without the assigned Project working calendar. Forecast dates default from baseline; UI status catalogue has four values while backend accepts arbitrary strings.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`, `WORK_PACKAGE_STATUS.md`, TST-SCH-011/012 and PMS-SCH-016. No new finding/dependency was added or closed.

### Current control state
- Activity dictionary 35/35 source-reviewed; Activity field semantic links 35/35.
- Relationship register and relationship crosswalk: 124/124 exact source/target key matches.
- Acceptance register: 80 unique scenarios; all 80 NOT_STARTED.
- WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- No runtime tests, implementation, migration, deployment, live rows, export operation, TEST or Production resource was accessed or changed.

### Pending design approvals (not silently decided)
Technical recommendations are recorded, but the following are not binding until approved: (1) the typed unified graph class/edge matrix and typed endpoint migration; (2) whether Duration-Based Weighting uses inclusive calendar days or the assigned Project working calendar; (3) the complete Activity status catalogue (current UI candidates: Not Started, In Progress, Completed, Delayed); (4) the canonical Activity_Weight rules and Remarks maximum length. Strict date/chronology rules also remain open under PMS-SCH-016. These are design approvals, not blockers to further read-only audit work.

### Exact next action
Complete Activity disposition for the remaining source-backed design gaps and baseline consumer acceptance: reconcile PMS-SCH-029 with all baseline readers/approval/change consumers; define a recommended date-only ISO/chronology rule, status catalogue, Activity weight contract, duration basis and Remarks length bound for approval; ensure TST-SCH-003/004/007/010/011/012/013 and TST-API-007 precisely test the approved contracts. Do not change DECISION_LOG or mark a finding closed until the user-approved rule exists and the acceptance evidence is complete. After Activity is audit-complete, proceed to Task then Sub-Task. Keep all 80 tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity baseline lifecycle and typed overlay closure — 2026-12-14

### Work completed
- Traced the complete baseline path: `apiCreateProjectBaseline` → `buildProjectBaselineSnapshotUnderLock_` → `getApprovedProjectBaselines_` / `assertChangeApprovalBaselineSnapshot_` → `apiSaveChangeRequest` / `apiTransitionChangeRequest` → Change Set execution/reconciliation → Gantt baseline overlay → Project Controls/portfolio summaries → schedule export.
- Confirmed schemaVersion 3 capture stores Project-filtered Module/Activity/Task/Sub-Task source rows and active untyped dependency rows with calendar provenance; no historical snapshot was rewritten.
- Confirmed approved baseline history is checked for consecutive revisions and Project ownership of the baseline row. The snapshot validator requires only `mainWbs`, `activities`, `dependencies` plus calendar state, omitting `subActivities`/`tasks` arrays and embedded-row Project ownership.
- Confirmed Change Request submission/approval and Change Set execution/reconciliation call the same baseline history/snapshot validation path, so the validator gap affects all these consumers.
- Confirmed active `index.html` Gantt baseline overlay uses one raw-ID map across Module/Activity/Task/Sub-Task arrays; same-value IDs across entity tables overwrite one another. Missing arrays default to empty and malformed JSON is silently ignored in the UI.
- Confirmed Project Controls and portfolio summaries use `buildAppsScriptBaselineSummary_`, require Activity snapshots but default missing Task/Sub-Task arrays to empty and do not validate schemaVersion, embedded Project ownership or dependency edges.
- Confirmed schedule export preserves raw `Snapshot_JSON` as source payload; future canonical export must not rewrite it.
- Updated PMS-SCH-029 with typed overlay collision evidence and expanded TST-SCH-004 to test complete schemaVersion 3 structure, embedded Project ownership, typed baseline lookup, historical immutability and future versioned typed snapshot round-trip. TST-SCH-004 remains NOT_STARTED.
- Updated `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` and `WORK_PACKAGE_STATUS.md`. No new finding/dependency was added or closed.

### Current control state
Activity field metadata and semantic links remain 35/35; relationship register/crosswalk remain 124/124 exact matches; acceptance register remains 80 unique scenarios, all NOT_STARTED. WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. No live baseline instance, runtime, endpoint, TEST or Production resource was accessed or changed.

### Exact next action
Complete Activity closure by reconciling the remaining open date, status, weight, duration, critical-flag, variance and dependency design contracts against their current findings and acceptance tests. Prepare a concise approval-ready recommendation with explicit current behavior, recommended canonical rule, alternatives/impacts and affected test IDs. Keep recommendations non-binding until user approval; do not change DECISION_LOG, implementation, migration or test statuses. Only after all Activity relationships, consumers and approved acceptance rules have explicit disposition may Activity be marked audit-complete and Task begin. Keep all 80 tests NOT_STARTED and do not access TEST or Production without explicit authorization.


## WP-03 Activity design approval package — 2026-12-14

### Work completed
- Prepared source-backed, non-binding recommendations in `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md` for all remaining Activity design gates:
  - Keep one unified Project graph with explicit `ACTIVITY_CPM` and `EXECUTION_SCHEDULE` classes and typed endpoints.
  - Use strict date-only ISO `YYYY-MM-DD` and explicit chronology rules.
  - Derive Baseline_Duration from baseline dates; recommendation is inclusive calendar days for Activity progress weighting, separate from CPM working days, unless the user selects Project working days with explicit calendar-version provenance.
  - Preserve method-specific weight semantics from the current progress engine.
  - Confirm current four-value Activity Status UI catalogue as canonical or provide additions.
  - Enforce strict Boolean Is_Critical; preserve signed whole-number dependency lag/lead; represent unavailable variance distinctly from zero.
  - Set a bounded Remarks length; proposed 2,000 Unicode code points.
- The recommendation package preserves all binding controls: Project→Module→Activity→Task→Sub-Task, complete canonical naming replacement, zero-cost policy, no silent historical correction, TEST before Production and no Production changes without explicit authorization.
- No DECISION_LOG entry was created because these recommendations are not yet user-approved. No findings were closed and no test was run.

### Current control state
Activity field metadata and semantic links: 35/35. Relationship register/crosswalk: 124/124 exact matches. Acceptance register: 80 unique scenarios, all NOT_STARTED. WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED. No code, runtime, live data, TEST or Production resource was changed or accessed.

### Exact next action / user input
Review the Activity design recommendation package and approve or amend the proposed rules before any implementation or test expectation is frozen. The main user choices are: confirm the typed edge matrix; confirm the four Activity statuses; choose calendar-day or Project working-day duration weighting; confirm method-specific weight limits; and confirm the Remarks length bound. Strict ISO date validation, strict Boolean handling and explicit unavailable variance are recommended technical controls. Record only approved outcomes in DECISION_LOG.md, then reconcile TST-SCH-003/004/007/010/011/012/013 and TST-API-007. Until then, keep the related findings OPEN and all 80 tests NOT_STARTED. Do not begin Task audit until Activity has approved contract dispositions and complete evidence. No TEST or Production access without explicit authorization.


### Register integrity follow-up
Repaired the column alignment of existing `PMS-HIE-007` and `PMS-SCH-032` rows in `MASTER_AUDIT_REGISTER.csv` so status and acceptance criteria occupy their correct columns. Finding status/scope did not change; all linked tests remain NOT_STARTED.


## Canonical hierarchy and legacy-elimination clarification — 2026-12-14

### Work completed
- Re-read the authoritative MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, this handoff and the Activity field/dependency audit on modernization/control-baseline.
- Confirmed DEC-001 and DEC-002 already bind the full hierarchy/naming refactor and canonical storage identities. No new decision number is needed and no binding decision was reopened.
- Recorded an explicit canonical-target rule in MASTER_CONTROL.md and the Activity audit: all legacy hierarchy names, IDs, tags, labels, strings, sheet/tab names, headers, API properties, code/permission/report/export identifiers and compatibility aliases are migration-source evidence only and must not survive as active target structures, fallbacks or dual-write paths.
- Clarified that historical source artifacts and audit/migration mappings may retain legacy labels solely for traceability; this is not permission to preserve legacy architecture. Ambiguous historical rows remain controlled exceptions under DEC-005.
- Updated WORK_PACKAGE_STATUS.md to preserve the same rule and maintain the existing audit gates.

### Verified control state
- Branch inventory at this checkpoint: main, audit/repository-review, modernization/control-baseline. The authoritative modernization baseline remains modernization/control-baseline; other branches remain subject to reconciliation and are not presumed audited.
- Activity source field metadata and semantic acceptance links: 35/35.
- Activity relationship register/crosswalk: 124/124 exact key matches.
- Acceptance scenarios: 80, all NOT_STARTED (subject to current register verification during the next reconciliation pass).
- WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- Activity design recommendations remain non-binding pending the specific user choices listed in ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md. Activity is not closed; Task/Sub-Task audit must not begin before Activity closure.
- No code, live data, runtime, TEST or Production resource was changed or accessed. No implementation, migration, deployment, merge or production action occurred.

### Exact next action
Continue the Activity closure work from the current source-backed approval package. First reconcile the complete current acceptance register and the exact pending Activity decisions against DEC-001/002 and the updated canonical-target rule. Then continue the read-only source audit of unresolved Activity dependencies and consumers; keep all unresolved recommendations non-binding, all tests NOT_STARTED, and the Activity audit OPEN until every relationship, consumer, migration disposition and approval dependency has an explicit outcome. In parallel, inventory and compare audit/repository-review and main against the authoritative branch so branch-specific work is not lost; do not merge or overwrite divergent work without a file-level reconciliation. No implementation, migration, TEST or Production operation without the required authorization.


## Branch reconciliation and two additional source findings — 2026-12-14

### Work completed
- Compared modernization/control-baseline with audit/repository-review and main. The repository has three branches. The audit branch is diverged by 421 commits ahead and 1,338 behind relative to the modernization branch; its 151 branch-only files are all under docs/audit/, with no branch-only application-source files in the compare result. main has one branch-only file: a 36-row relationship register using superseded Main_WBS/Main_WBS_ID target names. No merge or wholesale copy was performed.
- Reviewed the recent audit-branch WP-01 documents 110, 120 and 134–150, including its holistic closure checkpoint. Reconciled older findings already present in the current register (PMS-MTG-001, PMS-WKR-002, PMS-PROC-001) and the duplicate presentation revocation issue (PMS-DECK-001 is represented by PMS-SEC-008).
- Confirmed the billable Gemini path remains prohibited by binding DEC-007 and the explicit MASTER_CONTROL configuration rule; no paid service or runtime property was enabled or accessed.
- Added PMS-ACT-002 / DEP-121 / TST-GOV-011 / XWP-057 after verifying Governance.gs apiUpsertUnifiedAction: ordinary updates accept and write a replacement Source_Module + Source_Record_ID without comparing the existing source pair or requiring a dedicated reassignment action. This is distinct from PMS-GOV-009 source display/export traceability.
- Added PMS-ESC-001 / DEP-122 / TST-REP-010 / XWP-058 after verifying Code.gs apiUpsertEscalationItem/apiGetEscalationsData and the active index.html controls: backend catalogue enforcement and owner identity resolution are absent, while aggregate counts assume known statuses/severities.
- Appended the source-provenance evidence to UNIFIED_ACTION_SOURCE_RELATIONSHIP_AUDIT.md and created ESCALATION_DATA_CONTRACT_AUDIT.md. Updated the master audit, dependency, acceptance and cross-work-package registers.

### Current verified control state
- Master audit register: 108 findings.
- Dependency register: 118 component dependencies.
- Acceptance register: 82 unique scenarios, all NOT_STARTED.
- Cross-work-package dependency register: 58 groups.
- Activity field metadata and semantic links: 35/35; Activity relationship register/crosswalk: 124/124.
- WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- The branch-only Document Register rejection/recovery question from audit Document 140 is not yet adopted as a new finding; verify all delete/recovery paths and intended policy before disposition.
- No code, runtime, live data, TEST or Production resource was changed or accessed. No implementation, migration, deployment, merge or production action occurred.

### Exact next action
Continue the Activity audit from the approved checkpoint, while reconciling the two new cross-work-package findings into the detailed source-consumer and acceptance matrices. Separately verify the Document Register rejected-revision recovery/deletion path before deciding whether a new finding or policy choice is warranted. Keep all 82 tests NOT_STARTED; do not begin Task/Sub-Task audit until Activity closure; do not implement, migrate, deploy, merge or access TEST/Production without the required authorization.


## Document revision rejection recovery — 2026-12-14

### Work completed
- Verified the rejected-revision path against current Governance.gs, Code.gs and index.html. A rejected revision is terminal in the exposed workflow; the next sequential revision is blocked unless the latest revision is Approved; no edit/reopen/resubmit or Document_Register delete path is exposed.
- Added PMS-DOC-002 / DEP-123 / TST-DOC-002 / XWP-059 and extended DOCUMENT_REPORT_FINANCIAL_PROCUREMENT_AUDIT.md.
- Linked TST-DOC-002 to the Document_Register lifecycle fields in WP03_ACCEPTANCE_TRACEABILITY.csv. This is planned semantic coverage only.

### Current control state
- Master audit register: 109 findings.
- Dependency register: 119 component dependencies.
- Acceptance register: 83 unique scenarios, all NOT_STARTED.
- Cross-work-package dependency register: 59 groups.
- WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- Rejected-revision recovery policy is unresolved and requires user/business approval before the canonical lifecycle and acceptance expectation are frozen.
- No code, runtime, live data, TEST or Production resource was changed or accessed.

### Exact next action
Continue Activity relationship and consumer closure and reconcile the newly added Action provenance and Escalation contracts into their source-consumer/test crosswalks. Then return to the Activity approval package; do not begin Task/Sub-Task audit until Activity closure. Separately obtain the document-control recovery policy decision before implementation/test design closure. Keep all 83 scenarios NOT_STARTED and preserve all no-Production/no-migration constraints.


## Authoritative register CSV integrity — 2026-12-14

### Work completed
- Added `REGISTER_INTEGRITY_RECONCILIATION_AUDIT.md` after quote-aware parsing of the authoritative control registers.
- The initial scan found 19 malformed rows in each control register; all 38 were subsequently realigned. Current quote-aware validation confirms exact row-width parity for the master, dependency, acceptance, cross-work-package and field/relationship traceability registers.
- Added PMS-AUD-002 / DEP-124 / TST-AUD-002 / XWP-060. No affected row was automatically shifted, rewritten or assigned an inferred status.

### Current verified control state
- Master audit register: 110 findings.
- Dependency register: 120 component dependencies.
- Acceptance register: 84 unique scenarios, all NOT_STARTED.
- Cross-work-package dependency register: 60 groups.
- Activity field metadata and semantic links: 35/35; Activity relationship register/crosswalk: 124/124.
- WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- Register structural alignment is complete. Register integrity remains OPEN only for 15 blank master finding statuses, 10 blank dependency types, DEP-072 blank status and final semantic/reference validation.
- No code, runtime, live data, TEST or Production resource was changed or accessed.

### Exact next action
Resolve the 15 missing finding statuses, 10 missing dependency types and DEP-072 missing status from their original supporting evidence. Do not guess. Then complete semantic/reference validation for the repaired registers and update the row-level reconciliation log. After register integrity closure, resume Activity relationship/consumer closure and its remaining design approvals. Keep all 84 tests NOT_STARTED and do not begin Task/Sub-Task audit until Activity is closed. No implementation, migration, TEST or Production action without explicit authorization.


## Register alignment repair and exact continuation — 2026-12-14

### Completed this tranche
- Repaired all 38 malformed CSV records (19 master-audit + 19 dependency) on `modernization/control-baseline`. Original source wording was preserved; comma-containing fragments were recombined only where sentence continuity was unambiguous; all final rows now match their declared header widths.
- Corrected PMS-SCH-027 by restoring its full recommendation text and preserving the complete required-behavior field; the final record has 11 columns.
- Quote-aware validation of all 11 docs/modernization CSV files: CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER 60 × 11; DEPENDENCY_REGISTER 120 × 7; FIELD_DICTIONARY_BASELINE 771 × 11; HIERARCHY_FIELD_REFERENCE_MAP 49 × 9; LEGACY_TO_CANONICAL_MAPPING 5 × 9; MASTER_AUDIT_REGISTER 110 × 11; RELATIONSHIP_REGISTER 124 × 8; SCHEMA_INVENTORY 47 × 7; SOURCE_INVENTORY 16 × 12; TEST_AND_ACCEPTANCE_REGISTER 84 × 6; WP03_ACCEPTANCE_TRACEABILITY 895 × 16. All files have balanced quoting, exact widths and no empty quoted placeholders; no duplicate primary finding/dependency/test/XWP IDs.
- Remaining unresolved values, intentionally blank: master finding status for PMS-SCH-009, PMS-SCH-010, PMS-SCH-011, PMS-SCH-031, PMS-SEC-008, PMS-SEC-010, PMS-REP-004, PMS-REP-005, PMS-REP-006, PMS-REP-007, PMS-REP-008, PMS-REP-009, PMS-API-004, PMS-GOV-010 and PMS-SEC-013; dependency_type for DEP-065, DEP-069, DEP-070, DEP-071, DEP-072, DEP-074, DEP-075, DEP-076, DEP-077 and DEP-080; status for DEP-072. No unsupported value was inferred.
- Updated PMS-AUD-002, DEP-124, TST-AUD-002 and XWP-060 to distinguish completed structural alignment from remaining semantic classification work. The audit finding remains OPEN; test remains NOT_STARTED.

### Current control state
- Audit findings: 110; component dependencies: 120; acceptance scenarios: 84; cross-work-package groups: 60.
- All 84 acceptance scenarios remain NOT_STARTED.
- WP-01/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- Activity audit remains open; Task/Sub-Task audit must not begin until Activity closure.
- No application source, live data, TEST or Production resource was accessed or changed. No implementation, migration, deployment or merge occurred.

### Exact next action
Resolve the 15 missing finding statuses, 10 missing dependency types and DEP-072 missing status from their original supporting evidence. Do not guess. Then complete semantic/reference validation for the repaired registers and update the row-level reconciliation log. After register integrity closure, resume Activity relationship/consumer closure and its remaining design approvals. Keep all 84 tests NOT_STARTED and retain all TEST/Production safeguards.

- Removed four empty `""` placeholder records from each of MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv and TEST_AND_ACCEPTANCE_REGISTER.csv after confirming they contained no ID or field content; no non-empty finding, dependency or acceptance scenario was removed. Blank separator lines remain as formatting only.


## Canonical target-field audit — 2026-12-14

- Scanned canonical target columns across FIELD_DICTIONARY_BASELINE, HIERARCHY_FIELD_REFERENCE_MAP, LEGACY_TO_CANONICAL_MAPPING, RELATIONSHIP_REGISTER and WP03_ACCEPTANCE_TRACEABILITY.
- Corrected 15 legacy relationship_target values in FIELD_DICTIONARY and their 15 corresponding target_table_or_entity values in WP03 traceability. Corrected three candidate_canonical_field values (Permits, Repository, Approvals) from Related_Main_WBS_ID to Related_Module_ID. Mappings were verified against LEGACY_TO_CANONICAL_MAPPING.csv.
- Confirmed RELATIONSHIP_REGISTER, HIERARCHY_FIELD_REFERENCE_MAP and LEGACY_TO_CANONICAL_MAPPING canonical target columns were already canonical. Source labels and migration evidence remain unchanged. DEP-103.target_component now uses a canonical description; WBS_Schedule.view and MAIN_WBS remain only in its impact_of_refactor source-evidence text.
- No new application finding was added; relationship semantics remain under PMS-SCH-010/011/018 and existing dependencies. TST-AUD-002 now includes canonical-target purity checks.
- No code, runtime, live data, TEST or Production resource was changed or accessed.


## Latest continuation decision — 2026-12-14

- The source-evidence lookup for the 15 blank master statuses, 10 blank dependency types and DEP-072 status is complete. The reviewed supporting audits do not provide exact missing register values. Keep these cells blank and tracked under PMS-AUD-002 / DEP-124; do not infer them. This remains a documentation-control issue but does not prevent further read-only Activity audit work.
- The canonical-target scan found 15 legacy hierarchy labels in FIELD_DICTIONARY relationship_target and 15 matching WP03 target_table_or_entity entries, plus three candidate canonical field-name errors. All 33 cells were corrected using the approved legacy-to-canonical mapping. A new scan of all 11 modernization CSV files finds no legacy hierarchy labels in canonical target columns. DEP-103.target_component was canonicalized; WBS_Schedule.view / MAIN_WBS remain only in impact_of_refactor as current-source evidence.
- Continue Activity source-consumer and approval-gate closure from ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md. The remaining business/design choices remain non-binding until explicit user approval; do not freeze implementation or test expectations. Do not begin Task/Sub-Task audit until Activity is fully closed.


## Ancillary hierarchy-reference map completion — 2026-12-14

- Compared all 25 hierarchy-reference fields in FIELD_DICTIONARY_BASELINE.csv with HIERARCHY_FIELD_REFERENCE_MAP.csv and RELATIONSHIP_REGISTER.csv.
- Added missing mappings for Permits.Related_Main_WBS_ID, Repository.Related_Main_WBS_ID and Approvals.Related_Main_WBS_ID → canonical Related_Module_ID → Modules. Verified writer validation, active UI fields and existing relationship-register targets.
- HIERARCHY_FIELD_REFERENCE_MAP now has 49 rows and covers all 25 source hierarchy-reference fields identified in the dictionary. Canonical target columns remain free of legacy hierarchy labels.
- No application source or live data was changed. No tests were executed; all 84 acceptance scenarios remain NOT_STARTED.


## Exact next action — resume Activity closure

1. Continue the Activity source-consumer and design-approval closure from `ACTIVITY_FIELD_AND_DEPENDENCY_AUDIT.md`; do not repeat the completed 35/35 Activity field review or 124/124 relationship reconciliation.
2. Use the corrected canonical target metadata and the complete 25/25 hierarchy-reference map as the current documentation baseline.
3. Prepare the remaining Activity approval items (typed graph edge matrix, Activity status catalogue, duration basis, method-specific weight/limits and Remarks bound) as a concise approval package. Do not treat prior in-principle hierarchy approval as approval of these individual business rules.
4. Keep the 15 blank finding statuses, 10 blank dependency types and DEP-072 blank status explicitly unresolved under PMS-AUD-002; no values are to be inferred. This does not block further read-only Activity audit work.
5. Keep all 84 acceptance scenarios NOT_STARTED. Do not begin Task/Sub-Task audit until Activity is fully closed. No implementation, migration, TEST execution, deployment, merge or Production change without the applicable explicit authorization.


## Canonical permission resource namespace — 2026-12-14

### Work completed
- Scanned all 15 root source files for current permission resource names. `SYSTEM_MODULES` includes WBS_Structure, WBS_Schedule, Schedule_Activities and Dependencies; source occurrence counts are recorded in ROLE_PERMISSION_CONTRACT_AUDIT.md.
- Added PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061 and extended ROLE_PERMISSION_CONTRACT_AUDIT.md and ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md.
- Recommended target mapping: WBS_Structure→Modules/Activities/Tasks/Sub_Tasks; Schedule_Activities→Activities; WBS_Schedule→Project_Schedule; Dependencies→Schedule_Dependencies. Gantt_Chart separation is conditional on whether it needs an independent grant.
- DECISION_LOG was not changed. The mapping is non-binding pending user approval. DEC-013's separate Archive/Restore semantics remain binding; the legacy WBS_Structure resource label must be reconciled before target permission design is frozen.
- No code, permission rows, runtime, live data, TEST or Production resource was changed or accessed.

### Current control state
- Audit findings: 111; dependency records: 121; acceptance scenarios: 85; cross-work-package groups: 61.
- All 85 acceptance scenarios remain NOT_STARTED.
- WP-01/WP-02/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.

### Exact next action
Prepare the canonical permission resource namespace decision for user review, preserving DEC-013 action semantics and all independent Project/ownership/ancestry/reference safeguards. Then continue Activity source-consumer/design closure from the approved checkpoint. Do not implement, migrate permission rows, run tests, deploy, merge or touch Production before explicit authorization.


## Canonical permission namespace decision — 2026-12-14 (latest)

### Binding direction and decision
The user explicitly rejected legacy-oriented permission resources and directed that target names align with the modernized application. DEC-014 is now BINDING. The 28-resource base namespace is recorded in CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md. Its canonical hierarchy resources are Projects, Modules, Activities, Tasks and Sub_Tasks; schedule resources are Project_Schedule and Schedule_Dependencies. Gantt is included under Project_Schedule, not a separate base permission resource.

DEC-013 is clarified: Archive and Restore are independent actions for Projects, Modules, Activities, Tasks and Sub_Tasks, separate from Edit. Add Can_Archive and Can_Restore to the target permission contract. No Edit-to-lifecycle grant translation is allowed.

### Documentation updates
- DECISION_LOG.md: amended DEC-013 and added binding DEC-014.
- CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md: replaced the provisional mapping with the binding 28-resource base namespace and follow-through requirements.
- ROLE_PERMISSION_CONTRACT_AUDIT.md: updated lifecycle resource contract and added namespace decision.
- MASTER_AUDIT_REGISTER.csv / DEPENDENCY_REGISTER.csv / TEST_AND_ACCEPTANCE_REGISTER.csv / CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv: reconciled PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061 with the binding naming decision.
- WORK_PACKAGE_STATUS.md: recorded decision and remaining work.

### Current control state
The latest previously verified totals remain 111 audit findings, 121 dependencies, 85 acceptance scenarios and 61 cross-work-package groups. No scenario is complete; all 85 remain NOT_STARTED. WP-01/WP-02/WP-03 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.

### Exact next action
Continue the read-only canonical permission contract reconciliation across every backend endpoint and consumer. Map each endpoint to exactly one canonical resource/action (and any required second-resource action), Project scope, ownership/ancestry guard, UI control, audit event and report/export behavior. Reconcile all 27 current SYSTEM_MODULES entries against the 28-resource target registry and the additional PMO capability candidates; prove the target action applicability matrix and identify every source-era permission reference that must be replaced. Then define the reviewed role/resource/action grant migration and Administrator management contract. Do not modify application code, permission rows, runtime configuration, TEST or Production until the complete contract and applicable authorization are in place.


## Additional permission source-identity reconciliation — 2026-12-14

A fresh scan fetched all 15 root source files on the authoritative branch. It confirmed that source-era permission identities include more than the hierarchy/schedule keys: `Procurement` and `Financials` are used as non-registry permission aliases, and `resolvePhase10PermCtx_` iterates display aliases and includes a broad `Projects.view` fallback. Target checks must use only `Procurement_Logistics` and `Financial_Monitoring`; trusted Administrator authority must be handled as an explicit identity-derived path, not by a feature-permission fallback.

The census also found:
- Project Controls reference visibility reads `WBS_Schedule.view`, which must become `Project_Schedule.view`.
- Scoped schedule export uses `WBS_Schedule`; EVM export uses `Financials`.
- Procurement and Financial Monitoring delete/save/export paths contain noncanonical permission identities.
- WBS lifecycle/create/edit uses a shared source helper; target checks must be decomposed by canonical entity.
- Audit attribution and Change Set source identities contain source-era resource labels that require typed canonical mapping.

Updated ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md, ROLE_PERMISSION_CONTRACT_AUDIT.md, CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md, PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061, WORK_PACKAGE_STATUS.md and this handoff. The namespace decision remains binding; endpoint/action/grant mapping remains open. No application source, permission row, TEST or Production resource was changed or accessed.

### Exact next action
Build the endpoint-by-endpoint canonical authorization crosswalk from the source census. Include literal and dynamic permission calls, endpoint function, resource/action, second-resource requirements, Project scope, ownership/ancestry safeguards, UI action/page, audit attribution and export/report coverage. Prioritize the WBS entity decomposition, Procurement/Financial alias removal, schedule/calendar/export mapping, and PMO side-effect/source-module authorization. Keep PMO candidate resources and dispatch unapproved until their complete contracts are reconciled. No runtime or permission-row changes.


## First canonical endpoint crosswalk tranche — 2026-12-14

ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 32 now records the first source-backed endpoint mapping:
- Module CRUD → Modules; Activity CRUD → Activities; Task CRUD → Tasks; Sub-Task CRUD → Sub_Tasks.
- Each entity lifecycle endpoint selects its own Archive or Restore action.
- Activity dependency edge changes require Schedule_Dependencies in addition to the Activity action.
- Project Calendar assignment → Project_Schedule.edit.
- Project Controls Module reference lists → Modules.view, not schedule View.
- Procurement/Financial create/edit/delete/export → Procurement_Logistics / Financial_Monitoring.
- Schedule and EVM composite exports require per-source Export authorization.
- Gantt quick-update mutates Activity records and requires Activities.edit; whether Project_Schedule.edit is additionally required remains open.

Confirmed the current Security.assertPermission_ alias map, alias resolver and broad Projects.view fallback; the current role permission resolver also inherits role ceilings for missing rows and uses last-row-wins duplicate mapping. All conflict with the target contract and must not survive implementation. The full 28-resource endpoint/UI/report matrix, PMO candidate resources, action applicability and role-grant migration remain open. No code, permission rows or live/TEST/Production resources were changed.


## Session checkpoint — 2026-12-15

### Repository verification
- Repository: `ruffledel20-blip/PMS-VRY`.
- Default branch: `main`; authoritative programme branch verified as `modernization/control-baseline`.
- Starting branch head verified before this documentation tranche: `556749fda15b52c7b9066aac9816929440c60369` (2026-12-14T09:54:54Z).
- Remote branch inventory: `main`, `audit/repository-review`, `modernization/control-baseline`; branch API returned all three in the first page (no further page indicated).
- All three recursive branch trees were retrieved without truncation. Branch comparison confirms the control-baseline branch contains the authoritative control set. `main` is missing that set and has the separate legacy-oriented 36-row relationship register; it is not used as the control source. `audit/repository-review` contains the historical audit collection under `docs/audit/`. No merge or branch governance change occurred.
- The authoritative branch has no `Presentation.html`; the file is reported removed relative to the earlier branch state. This matches the user's explicit removal confirmation. No deletion was performed in this session.

### Control records and checkpoint
- Read `MASTER_CONTROL.md`, `DECISION_LOG.md`, `WORK_PACKAGE_STATUS.md`, this handoff, and the relevant audit/dependency entries, including PMS-SEC-021 / DEP-111.
- Binding DEC-001 through DEC-014 remain in force. DEC-014 controls the canonical permission resource namespace; the target uses `Project_Schedule`, not source-era schedule permission names.
- Current phase remains the canonical permission endpoint/action/page/report crosswalk. The latest prior handoff's exact next action is still controlling; this session continued that work rather than restarting Activity or repeating completed field/relationship audits.
- No new user decision was required in this tranche. The Gantt second-resource action remains explicitly unresolved in the audit matrix; it is not silently decided.

### Work actually performed
1. Retrieved repository metadata and the complete remote branch list; verified default branch, branch heads and latest commit dates.
2. Retrieved recursive directory trees for all three branches.
3. Compared branch histories and changed-file sets; confirmed the authoritative control branch and the branch-only documentation differences. No branch was merged.
4. Read the required programme control documents and checked the latest handoff against the actual branch head.
5. Re-read `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 32 and source-scanned `Code.gs`, `Security.gs` and `index.html` for the Progress synchronization and Gantt quick-update paths.
6. Revalidated PMS-SEC-021 / DEP-111. Confirmed both Progress Log save and review paths can update a linked Activity when synchronization is requested, but neither consistently enforces the schedule-edit permission. The save path uses a privileged-role helper; the review path does not.
7. Confirmed Gantt quick update changes an Activity record, is called by the active Gantt quick-edit UI, and currently checks the source schedule Edit permission.
8. Recorded the canonical target mapping and source evidence in section 33 of `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md`; recorded the tranche in `WORK_PACKAGE_STATUS.md`.
9. No application source, runtime configuration, permission grant, database, TEST or Production resource was changed or accessed. No endpoint or test was executed.

### Findings, status and unresolved matters
- Existing PMS-SEC-021 / DEP-111 remain OPEN; no duplicate finding/dependency was added.
- Canonical target for linked Progress-to-Activity synchronization: `Progress.approve` plus `Project_Schedule.edit`, with all existing Project/ownership/ancestry/leaf/active-state safeguards preserved.
- Gantt quick update's minimum target mutation gate is `Activities.edit`; whether `Project_Schedule.edit` is additionally required remains open pending the complete action-applicability matrix.
- Full 28-resource endpoint/page/report matrix, PMO candidate classification, role-grant migration, fail-closed permission preflight, and Administrator permission-management API/UI remain outstanding.
- Five explicitly unclassified dictionary fields remain preserved. Register missing-value exceptions tracked by PMS-AUD-002 / DEP-124 remain unresolved and must not be inferred.
- All acceptance scenarios remain NOT_STARTED. WP-01/WP-02/WP-03/WP-05/WP-06/WP-07 remain AUDITING; WP-04/WP-08 remain NOT_STARTED. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- No user/business approval was requested or assumed in this tranche.

### Documentation and change status
- Updated: `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md`, `WORK_PACKAGE_STATUS.md`, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, and `SESSION_HANDOFF.md`.
- No application source, schema, permission rows, spreadsheet, Script Property, deployment, migration, TEST or Production resource was changed.
- The handoff and audit updates are documentation-only. The resulting commit SHA is reported in the session response after GitHub read-back; no merge was made.

### Exact next action
Continue the canonical permission endpoint/action/page/report crosswalk from `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md`:
1. Complete the remaining UI/action and page-visibility reconciliation for Projects, Modules, Activities, Tasks, Sub_Tasks, Project_Schedule and Schedule_Dependencies, including all archive/restore, Gantt, Progress synchronization and composite export paths.
2. Reconcile every source-era permission call and audit attribution to the DEC-014 target resource/action; preserve source names only where needed to identify current implementation evidence.
3. Complete the 28-resource supported-action applicability matrix and classify PMO capability candidates without adding unapproved resources/actions.
4. Define the exact role-grant migration and trusted-Administrator management contract, including unique-row, strict-Boolean, deny-by-default preflight and auditable recovery.
5. Update the existing findings/dependencies/tests only where new source evidence materially changes them; do not duplicate PMS-SEC-021 / DEP-111 or repeat completed audits.
6. Keep implementation, permission-row migration and tests gated until the applicable audit/design gates are closed. No production change, migration, deployment or merge without explicit authorization.


### Final read-back verification — 2026-12-15

- Re-fetched the updated authoritative branch files after the documentation commits. The branch head matched the handoff commit returned by GitHub.
- Quote-aware CSV read-back: MASTER_AUDIT_REGISTER.csv contains 111 unique finding IDs across 11 columns; DEPENDENCY_REGISTER.csv contains 121 unique dependency IDs across 7 columns. No malformed-width data rows were found.
- PMS-SEC-021 and DEP-111 remain OPEN. Their target authorization wording now uses Project_Schedule.edit under DEC-014; source evidence still identifies the current source permission gate where necessary.
- The session's documentation commits are reflected in the authoritative branch. No application code or live/runtime resources were changed.
- Dependency register canonical-target follow-up commit: `5dee56eb05c88bbff6202b3d8febf7c368a4835c`.


## Continuation checkpoint — 2026-12-15 (permission page/source-export tranche)

### Source revision reviewed
- Authoritative branch: `modernization/control-baseline`.
- Starting head: `79151dd29fe840b804f626e8d857776e048e33e7`.
- `Code.gs`: `0531ce3706fa77fa894a5bec81caea1532874b84`.
- `Security.gs`: `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`.
- `index.html`: `99db8255043f6a05628e4c6732a2efb227a7a30f`.
- Re-read MASTER_CONTROL, DECISION_LOG, WORK_PACKAGE_STATUS, SESSION_HANDOFF, canonical resource namespace, role permission contract, PMO candidate matrix, master audit and dependency entries before continuing.

### Work completed
1. Reconciled `getRolePageAccess_()`, `buildAuthenticatedUserContext_()`, the index page-key map and navigation consumers. Page access is a fixed role map independent of effective permission grants.
2. Scanned all current `assertPermission_()` call sites in Code.gs and confirmed one direct `assertPageAccess_()` caller: `apiGetProjectRegisterData()`. Corrected the stale "no invocation" wording in PMS-SEC-004.
3. Mapped Project Register/Overview, Project Schedule/Gantt, feature pages, Users & Permissions, Import/Export and Audit Logs to the DEC-014 resource namespace. Target navigation must not use source-era hierarchy/schedule keys; Gantt remains within Project_Schedule.
4. Reconciled combined hierarchy/schedule read endpoints. Current schedule-wide View checks gate Module, Activity, Task, Sub-Task and dependency data together; target read responses must respect independent canonical entity and Schedule_Dependencies View grants, plus Project_Schedule presentation access and any included feature-resource grants.
5. Reconciled Project Calendar, baseline capture, weighted-progress recalculation and Project Archive/Restore. Weighted-progress recalculation remains a composite mutation requiring a writer-by-writer entity/action trace; it is not treated as closed by one broad schedule grant.
6. Reconciled Administrator permission reads. `apiGetRoleAccessAdminData()` currently checks Projects.view before returning rows only to Administrator context; target boundary is trusted Administrator plus Users_Admin.view.
7. Reconciled CSV/report export. Schedule export currently includes hierarchy, dependency, baseline/calendar, Milestone and Deliverable sources under one source schedule Export gate; EVM uses a source Financials alias. The target requires per-source Export coverage and canonical audit attribution. The module report backend already checks the mapped module Export grant; its UI visibility remains separately gated by the existing UI finding.
8. Recorded source locations, canonical target mappings, open composite-action requirements and verification limits in audit section 34 and WORK_PACKAGE_STATUS.

### Traceability and corrections
- PMS-SEC-004 / DEP-009 remain OPEN; the finding is corrected to state that `apiGetProjectRegisterData()` is the one direct `assertPageAccess_()` consumer, while the general page map remains role-derived.
- Existing PMS-SEC-003 / DEP-100, PMS-SEC-014, PMS-SEC-021 / DEP-111 and PMS-SEC-023 / DEP-125 remain the governing records. No duplicate finding/dependency was added.
- PMO resource candidates and `dispatch` remain proposals only. DEC-014's 28-resource base registry is unchanged.
- No user decision was required in this read-only tranche.

### Exact next action
Continue the endpoint/action crosswalk with the remaining non-page endpoints and composite effects:
1. Complete writer-by-writer mapping for weighted-progress recalculation and every hierarchy mutation, including Project-level fields and all affected entity rows.
2. Complete the Change Set / Unified Action source-type map and audit attribution so each referenced entity resolves to the canonical resource and Project ownership rule.
3. Reconcile all Project Controls registry and Governance module read/write/approve transitions to canonical entity resources and exact supported actions, including Meeting_Management versus Quality_Management UI mapping.
4. Finish the per-source export matrix for every composite dataset, including EVM provenance and any Project Overview / Gantt / Progress / Weekly client-side downloads; retain the rule that View never implies Export.
5. Reconcile remaining page/action visibility in the active UI against effective grants, without relying on role-name checks or combined Create/Edit flags.
6. Complete PMO candidate classification separately; do not promote proposed resources or `dispatch` without approval.
7. Update existing findings/dependencies/tests only where source evidence materially changes them; do not duplicate existing records. Keep all runtime implementation and TEST/Production work gated.


## Continuation checkpoint — 2026-12-15 (Change Set / derived progress / Governance tranche)

### Source evidence reviewed
- `ChangeSet.gs` blob `f27072f036c5f55b7709a8ed7081349796ca5c03`.
- `Database.gs` blob `c28b30830499fd75019b2d094eefc797baa9411d`.
- `ExecutionHierarchyProgress.gs` blob `bdbef2dcc8bc5851efb8b0e41fb3203598916a0b`.
- `Governance.gs` blob `08079a638eb55b398ee9de947de6360ba09b8cbf`.
- `index.html` blob `99db8255043f6a05628e4c6732a2efb227a7a30f`.

### Work completed
1. Traced Change Set domain configuration and operation validation. Seven domains map to Modules, Activities, Financial Monitoring, Team Workload, Risks, Document Control and Quality Management. Generic create operations remain disabled; update/delete are enabled.
2. Confirmed `apiApplyApprovedChangeSet()` checks `Approvals.approve`, then performs update/delete operations without an additional canonical resource/action check for each operation. Registered PMS-SEC-024 / DEP-126 / TST-SEC-014 / XWP-062. Required target contract is Approvals.approve plus per-operation resource Edit/Delete; all operations must be preauthorized before Prepared journal or business writes.
3. Traced the progress engine write-set. It initializes preserved input fields on Activity, Task and Sub-Task rows, writes derived Activity/Task/Module progress and writes Project aggregate progress. The explicit weighted-progress endpoint uses one source schedule Edit gate while changing Project and hierarchy-derived fields. Registered PMS-SEC-025 / DEP-127 / TST-SEC-015 / XWP-063 as DESIGN_REQUIRED; no policy was assumed about whether system-derived writes are intrinsic to the originating entity action or require separate resource grants.
4. Confirmed Governance backend endpoints generally distinguish Create/Edit/Approve and read resources separately. Existing UI defects remain under PMS-SEC-003: Meetings is mapped to Quality Management in the renderer and all Governance forms are gated by Create rather than their exact action.
5. Reconciled Unified Action source identity: target Module/Activity/Meeting source types are Modules/Activities/Meeting_Management; current writer/reference protection/UI still contain source-era labels and the current source map lacks a Module source type. Updated the supporting Unified Action relationship audit.
6. Updated role/resource crosswalk, supporting Unified Action audit, master finding/dependency/test/cross-work-package registers, work-package status and this handoff. No source or runtime changes were made.

### New traceability
- PMS-SEC-024 / DEP-126 / TST-SEC-014 / XWP-062: Change Set operation-level authorization — OPEN.
- PMS-SEC-025 / DEP-127 / TST-SEC-015 / XWP-063: derived progress write authorization boundary — DESIGN_REQUIRED / OPEN dependency.
- Existing PMS-SEC-003, PMS-SEC-023 / DEP-125 and the prior page/export findings remain governing; no duplicate finding was created for the Meetings renderer defect or source identity mapping.

### Exact next action
1. Complete the Change Set preauthorization contract and identify every domain's source resource/action, audit attribution and denial behavior before journal/business writes.
2. Resolve the derived-progress write policy from the actual engine write-set and every caller. Keep system-derived field writes narrowly constrained; do not authorize unrelated user-editable fields as a side effect. Record the decision in the action applicability matrix before implementation.
3. Finish the Unified Action source-type map across all supported source records, including Module, Activity and Meeting, and reconcile writer, validator, delete protection, UI selector, import and audit consumers.
4. Complete remaining Governance and Project Controls action controls by exact Create/Edit/Approve grants, then continue the remaining PMO candidate classification.
5. Update existing findings/dependencies/tests only where source evidence materially changes them. Keep all runtime implementation, permission migration and TEST/Production work gated.


## Continuation checkpoint — 2026-12-15 (derived progress policy and Project Controls/Governance tranche)

### Recommendation applied
- Adopted the constrained system-derived write policy in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 36.
- Only allowlisted derived progress outputs and narrowly required progress-input initialization metadata may be persisted by the trusted progress engine as an intrinsic consequence of an already-authorized initiating operation. This is not a grant of user Edit rights on Project/Module/Activity/Task/Sub-Task.
- Explicit Projects.Progress_Method changes require Projects.edit. Explicit recalculation requires Project_Schedule.edit; Quality_Management.view is additionally required when accepted-quantity evidence is read.
- Reported progress inputs must be preserved. Unrelated user-editable fields remain outside the engine's write allowlist.
- PMS-SEC-025 is now OPEN rather than DESIGN_REQUIRED because the target policy is selected; writer-by-writer caller verification remains outstanding. TST-SEC-015 remains NOT_STARTED. No runtime implementation is authorized.

### Work completed
1. Re-read current branch control docs and source evidence for Project Controls, Governance and the action applicability audit.
2. Verified generic Project Controls save/delete endpoints select Create/Edit/Delete from the configured registry resource. Complete registry-to-canonical resource mapping and UI action reconciliation remain outstanding.
3. Confirmed Project Controls combined input reads currently use one source-era schedule View grant for hierarchy rows while other feature sources have separate View checks. Target reads require independent canonical entity and feature-resource View grants.
4. Confirmed baseline creation uses a source-era schedule Approve gate while snapshot capture reads multiple source datasets; target requires Project_Schedule.approve plus source-specific View authorization for included snapshot data.
5. Reconfirmed Project archive and restore currently share Projects.edit; target requires separate Projects.archive and Projects.restore.
6. Confirmed Meeting creation uses Meeting_Management.create; Held/Cancelled transitions use Meeting_Management.edit; Closed uses Meeting_Management.approve. The UI Meetings mapping and shared Create form gate remain under PMS-SEC-003.
7. Confirmed Change Request approval/rejection uses Approvals.approve; canonical audit attribution must reflect the approval action/resource.

### Traceability and status
- Updated ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 36, MASTER_AUDIT_REGISTER.csv (PMS-SEC-025), TEST_AND_ACCEPTANCE_REGISTER.csv (TST-SEC-015), CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv (XWP-063), WORK_PACKAGE_STATUS.md and this handoff.
- DEP-127 remains OPEN. Existing Governance/UI, Project lifecycle and source-read findings remain the governing records; no duplicate finding was added.
- No application source, schema, permission data, live/runtime resource, TEST or Production resource was modified or accessed. No test was executed.
- WP-02 and dependent WP-03/WP-05/WP-07/WP-08 remain AUDITING; Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.

### Exact next action
1. Complete the call-site census for every recalculateProjectProgressEngine_ caller and verify the adopted derived-field allowlist against each initiating action.
2. Extract and reconcile every CONTROLS_REGISTRY_CONFIG entry to DEC-014 canonical resources; complete UI Create/Edit/Delete visibility and backend action checks for each registry.
3. Finish source-by-source Project Controls View/Approve/Export contracts for combined inputs, baseline snapshots, reports and downloads.
4. Complete Governance transition/action attribution, including approval-stage endpoints, and exact Create/Edit/Approve UI gating across all Governance modules.
5. Continue PMO candidate classification only after the fixed 28-resource registry is reconciled. Do not promote candidate resources/actions without approval.
6. Update only existing traceability records unless genuinely new, non-duplicate evidence is found. Keep implementation, permission migration, tests and TEST/Production work gated.


### Direct progress-engine caller census — 2026-12-15

- Completed the direct business-caller census across Code.gs and Governance.gs; rollback helpers are separately classified as trusted compensation paths. The exact caller-to-target-action table is in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 36.D.
- Current hierarchy archive/delete/save endpoints still use privileged-role helpers in several paths. Target implementation must replace these with canonical per-resource Create/Edit/Delete/Archive/Restore checks; privileged role identity is not a substitute for a configured resource grant.
- Progress Log linked Activity synchronization must require Progress.approve plus Project_Schedule.edit before the Activity write. Existing PMS-SEC-021 / DEP-111 govern this; no duplicate finding is added.
- The constrained derived-field policy remains adopted. PMS-SEC-025 stays OPEN until every caller and rollback path is shown to enforce it. No implementation or test is authorized.

### Updated exact next action
1. Reconcile all `CONTROLS_REGISTRY_CONFIG` entries to DEC-014 canonical resources, then complete UI Create/Edit/Delete visibility and backend action checks for each registry.
2. Finish source-by-source Project Controls View/Approve/Export contracts for combined inputs, baseline snapshots, reports and downloads.
3. Complete Governance transition/action attribution, including approval-stage endpoints, and exact Create/Edit/Approve UI gating across all Governance modules.
4. Close the direct caller authorization gaps identified in section 36.D as design requirements, then confirm the adopted derived-field allowlist against every caller before implementation.
5. Continue PMO candidate classification only after the fixed 28-resource registry is reconciled. Do not promote candidate resources/actions without approval.
6. Update only existing traceability records unless genuinely new, non-duplicate evidence is found. Keep implementation, permission migration, tests and TEST/Production work gated.


### Project Controls registry inventory — 2026-12-15

- Completed the exact backend/UI registry-key reconciliation: seven of seven match (Milestones, Deliverables, Permits, Risks, Issues, Repository, Approvals). All seven map to canonical feature resources; Repository's source tab is Repository_Links, while its permission identity remains Repository.
- Identified three action-boundary items for existing traceability: Edit-only users see an Add/Create form due to the Create OR Edit condition (PMS-SEC-003 / DEP-100); Module reference options use source-era schedule View instead of Modules.view (PMS-SEC-003 / DEP-100 / DEP-125); and final Deliverables/Approvals decision statuses are writable through generic Create/Edit without Approve (PMS-SEC-020).
- Generic backend registry save/delete checks, Project ownership, governed deletion/reference safety and audit/rollback protections remain mandatory.
- No new finding or permission resource was added. No code, permission row, runtime data, TEST or Production resource was changed.

### Updated exact next action
1. Continue the source-specific Project Controls read contract: reconcile Module reference lists, combined hierarchy inputs, baseline snapshots, reports and exports against independent canonical View/Approve/Export grants.
2. Complete Governance transition/action attribution and UI Create/Edit/Approve controls across Change Management, Approvals, Action Register, Meeting Management, Document Control and Quality Management.
3. Continue endpoint-level reconciliation for the DEC-014 28-resource namespace and DEC-013 Archive/Restore actions; verify no alias, fallback or role-only control remains in the target design.
4. Continue PMO candidate classification only after the fixed registry and endpoint crosswalk are reconciled. Do not promote unapproved resources/actions.
5. Update only existing traceability records unless materially new, non-duplicate evidence is found. Keep runtime implementation, permission migration, tests and TEST/Production work gated.


### Project Controls source-read and baseline snapshot contract — 2026-12-15

- Refined the source-level authorization contract for `apiGetProjectControlsInputs()`: split the current single schedule View boundary into Projects.view, Modules.view, Activities.view, Tasks.view, Sub_Tasks.view, Schedule_Dependencies.view and Project_Schedule.view as applicable. Feature datasets remain independently gated.
- Refined baseline creation: `Project_Schedule.approve` plus Project_Schedule.view and the corresponding entity/dependency View grants are required before any snapshot, baseline record or audit write. Missing source access must deny the operation; no partial baseline may be represented as complete.
- Confirmed `apiGetProjectModuleReportData()` already enforces the mapped resource Export action and Project scope. Composite exports still need source-by-source Export checks.
- Detailed source evidence and contract: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 38. No code or runtime data was changed.

### Updated exact next action
1. Complete the composite report/export source inventory, including all data arrays and derived fields emitted by Project Overview, Schedule/Gantt, Progress/Weekly and EVM exports; map each emitted source to its canonical Export grant.
2. Continue Governance transition/action attribution and UI Create/Edit/Approve controls across Change Management, Approvals, Action Register, Meeting Management, Document Control and Quality Management.
3. Continue endpoint-level reconciliation for DEC-014's 28-resource namespace and DEC-013 Archive/Restore actions; verify no alias, fallback or role-only control remains in the target design.
4. Continue PMO candidate classification only after the fixed registry and endpoint crosswalk are reconciled. Do not promote unapproved resources/actions.
5. Update existing traceability records only when source evidence materially changes them; keep implementation, permission migration, tests and TEST/Production work gated.


### Composite report/export provenance — 2026-12-15

- Mapped all server-side scoped CSV branches. The schedule bundle is composite and needs Project_Schedule plus Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Milestones and Deliverables Export grants for the data included. Missing any required grant must deny before reading/emitting a bundle; do not silently create a partial bundle.
- Mapped Progress, Weekly Reports, Quality, Team Workload, Procurement and Financial exports to their canonical feature resources.
- EVM source tables are identified, but their source-resource provenance remains open under PMS-SCH-022. Do not finalize EVM export gates until that provenance is reconciled.
- Confirmed client-side Project Overview, WBS/Gantt print and Progress/Weekly CSV/print actions lack consistent Export gating. Existing PMS-SEC-003 / DEP-100 govern this; ordinary feature-module report endpoint already enforces its mapped Export action.
- Details: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 39. No exports or runtime mutations were performed.

### Updated exact next action
1. Reconcile EVM export provenance against PMS-SCH-022 and identify each source's canonical resource before finalizing the EVM export grant contract.
2. Continue Governance transition/action attribution and exact Create/Edit/Approve UI controls across all Governance modules.
3. Complete the DEC-014 endpoint/action crosswalk, including per-resource Archive/Restore and all combined read/write paths.
4. Continue PMO candidate classification only after the fixed registry and endpoint crosswalk are reconciled. Do not promote unapproved resources/actions.
5. Update existing traceability records only when source evidence materially changes them; keep implementation, permission migration, tests and TEST/Production work gated.


### EVM export resource mapping resolved — 2026-12-15

- Resolved the EVM CSV target resource gate: `Financial_Monitoring.export` only. The source-era Financials key normalizes to Financial_Monitoring; the exported five tables and referenced EV/Actual Cost ledgers are within this EVM feature dataset. The CSV does not emit raw schedule hierarchy or calendar rows.
- PMS-SCH-022 remains OPEN for immutable source-array member provenance; export-gate resolution does not close that finding.
- Evidence: EVM_AND_PMO_REPORTING_AUDIT.md section 19.5 and ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 39.E.

### Updated exact next action
1. Continue Governance transition/action attribution and exact Create/Edit/Approve UI controls across Change Management, Approvals, Action Register, Meeting Management, Document Control and Quality Management.
2. Complete remaining DEC-014 endpoint/action crosswalk, including per-resource Archive/Restore and combined read/write paths; confirm no source-era alias, fallback or role-only control remains in the target design.
3. Continue PMO candidate classification only after the fixed registry and endpoint crosswalk are reconciled. Do not promote unapproved resources/actions.
4. Update existing traceability records only where source evidence materially changes them. Keep implementation, permission migration, tests and TEST/Production work gated.


### Governance action map and Change Approval stage lifecycle — 2026-12-15

- Completed the Governance backend action map across Change Management, Approvals, Action Register, Meeting Management, Document Control and Quality Management. The data reader already applies independent View grants.
- Registered PMS-SEC-026 / DEP-128 / TST-SEC-016 / XWP-064: a new Pending Change Approval stage currently uses Approvals.edit instead of Approvals.create; the endpoint can also create a new stage already Approved/Rejected/Skipped using Approvals.approve. Target requires Create for new Pending, Edit for an existing Pending stage update/delegation, Approve for a decision on an existing Pending stage, and denial of direct decision-stage creation.
- Refined PMS-SEC-003 / DEP-100: Governance UI gates all forms under one Create flag, and Meetings is mapped to Quality_Management rather than Meeting_Management. The endpoint-to-action matrix is in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 40.
- No code, data or permissions were modified; no tests were run.

### Updated exact next action
1. Continue DEC-014 endpoint/action reconciliation for remaining feature resources, including Archive/Restore lifecycle actions, approval attribution and composite source reads/writes.
2. Reconcile PMO candidate resource/action proposals against the fixed 28-resource registry; retain proposals as unapproved until explicitly decided.
3. Continue source-wide UI action-gate reconciliation across active application screens and supporting templates; preserve DEC-010 drawer requirements.
4. Update only existing records unless materially new, non-duplicate evidence is found. Keep runtime implementation, permission migration, tests and TEST/Production work gated.


## Session continuation checkpoint — 2026-12-15 (branch recovery and lifecycle action crosswalk)

### A. Repository and branch verification
- Repository: `ruffledel20-blip/PMS-VRY`; default branch: `main`.
- Complete remote branch listing returned three branches (one page, 100-per-page request; result contained all three):
  - `main` — `b66f6c3e8c7a65596de997957c2379d5fcba1172`, commit date 2026-12-12T01:57:01Z.
  - `audit/repository-review` — `280f04197e8967b16d51897aeeeeeab2e3944c8d`, commit date 2026-12-12T01:05:25Z.
  - `modernization/control-baseline` — `6d2168f37a882658bbc004d50e7347e0123c07c1`, commit date 2026-12-14T17:40:41Z.
- Recursive Git tree inventory completed for all three branches; all responses reported `truncated=false`.
- `main` has 19 tree entries and only `docs/modernization/RELATIONSHIP_REGISTER.csv`; it does not contain the coherent control set.
- `audit/repository-review` has 169 tree entries, including the earlier `docs/audit/` series (00–150) and application source; it does not contain the current `docs/modernization/` control set.
- `modernization/control-baseline` has 69 tree entries, the latest branch commit, the complete coherent control set and the current supporting audit artifacts. It remains the authoritative programme branch. No branch was created, merged or changed during discovery.
- Source tree discrepancy: `Presentation.html` exists on `main` and `audit/repository-review`, but is absent from the authoritative branch. The authoritative `SOURCE_INVENTORY.csv` records it as `REMOVED_UNUSED` after a runtime reference scan. Do not restore it or delete it elsewhere without a separate branch/source reconciliation and evidence review.
- The control branch's current commit metadata identifies parent `cfe0a3539d81eec664e5268c5d78b77eae51e0ab`. The handoff file blob read at this checkpoint was `614da8d5588c4de511bf73a3de6c695191c3239c`.

### B. Programme records and exact prior checkpoint
- Read `MASTER_CONTROL.md`, `DECISION_LOG.md`, `WORK_PACKAGE_STATUS.md`, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `SESSION_HANDOFF.md`, `SOURCE_INVENTORY.csv`, `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` and `CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md`.
- DEC-007 through DEC-014 remain binding, including zero-cost, trusted Administrator/global authority, configurable action grants, DEC-010 drawers, independent Archive/Restore, and the canonical 28-resource namespace.
- The prior handoff's latest task was to continue DEC-014 endpoint/action reconciliation for remaining feature resources, including per-resource Archive/Restore, approval attribution and composite read/write paths. Governance backend action mapping and PMS-SEC-026 / DEP-128 were already completed; do not repeat that audit.
- Current WP state remains WP-01/WP-02/WP-03/WP-05/WP-06 AUDITING; WP-04/WP-07/WP-08 NOT_STARTED. Gate 1 OPEN; Gates 2–6 NOT_STARTED. Acceptance scenarios remain NOT_STARTED.
- Control register structural checkpoint remains 110 audit findings, 120 dependencies, 84 acceptance scenarios, 60 cross-work-package groups, 771 dictionary fields, 124 relationships, 49 hierarchy-reference mappings, 47 schema inventory rows, 16 source inventory rows and 895 WP03 traceability rows. Fifteen audit finding statuses, ten dependency types and DEP-072 status remain blank pending source evidence; do not infer values.

### C. Work performed this session
- Re-verified all remote branches, default branch, latest commit SHAs/dates and complete recursive tree inventories.
- Compared programme-control artifact distribution and confirmed `modernization/control-baseline` remains authoritative.
- Re-read the current programme control documents and handoff; verified the handoff's latest exact action against the current source and registers.
- Completed a read-only Archive/Restore source crosswalk for all five canonical entities:
  - Project: `Code.gs:2798-2815`, `apiArchiveProject`, currently uses `Projects.edit` for both transitions.
  - Module and Activity: `Code.gs:2932-2938` and `3011-3068`, `assertPrivilegedWbsRole_` applies a fixed role allowlist then `WBS_Structure.edit`.
  - Task and Sub-Task: `Code.gs:4524-4661`, same fixed-role / `WBS_Structure.edit` gate; source discriminator `SUB_ACTIVITY` is logical Task and `TASK` is logical Sub-Task.
  - Central resolver: `Security.gs:2401-2437`, supports only seven actions and has no Archive/Restore action support.
  - Current audit attribution: Projects is canonical; Module/Activity use `WBS_Structure`; Task/Sub-Task use `WBS_Schedule`.
- Recorded the target per-entity action matrix and evidence in `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 41; refined existing PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061 and appended this checkpoint to the work-package status and handoff. No duplicate finding was created.

### D. Findings and target disposition
- PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061 remain the governing traceability chain and remain OPEN / NOT_STARTED as applicable.
- Target actions must be independent: `Projects.archive/restore`, `Modules.archive/restore`, `Activities.archive/restore`, `Tasks.archive/restore`, `Sub_Tasks.archive/restore`.
- Non-Administrator authorization must use the exact configured canonical grant plus independent Project assignment/ownership; fixed role-name allowlists must not substitute for DEC-009 configurable permissions. Trusted Administrator remains the only global authority.
- Preserve active-Project checks, ancestry/parent resolution, active-child checks, schedule dependency checks, historical Progress/Quality/EVM references, Unified Action references, mutation locks, audit before/after evidence, read-back and rollback/recalculation safeguards.
- Lifecycle audit resource attribution must be canonical for all five entities. Existing historical audit rows must not be rewritten.
- Static source review only; no endpoint was invoked and no runtime behavior was tested.

### E. Files/registers changed and verification
- Updated: `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md`, `MASTER_AUDIT_REGISTER.csv`, `DEPENDENCY_REGISTER.csv`, `TEST_AND_ACCEPTANCE_REGISTER.csv`, `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv`, `WORK_PACKAGE_STATUS.md`, and `SESSION_HANDOFF.md`.
- Inspected without modification: `MASTER_CONTROL.md`, `DECISION_LOG.md`, `SOURCE_INVENTORY.csv`, `CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md`, application source `Code.gs` and `Security.gs`.
- No application source, runtime configuration, permission row, database, Google Sheet, Apps Script project, TEST or Production resource was changed or accessed. No tests were executed.
- Starting verified branch HEAD: `6d2168f37a882658bbc004d50e7347e0123c07c1`. The session documentation commit must be verified from GitHub after persistence; report its resulting SHA separately rather than guessing it here.

### F. Exact next approved action
1. Continue the DEC-014 endpoint/action crosswalk for the remaining non-hierarchy feature resources and combined operations. Reconcile each endpoint's actual Create/Edit/Delete/Approve/Import/Export action, source reads/writes, Project scope, audit attribution and UI action gate against the fixed 28-resource namespace.
2. Specifically inspect remaining archive/restore-like lifecycle or state-transition operations outside the five hierarchy entities; do not create new Archive/Restore actions or resources unless DEC-013/DEC-014 and source evidence establish applicability.
3. Continue the source-wide UI action-gate reconciliation for active screens and supporting templates, preserving DEC-010 drawer behavior.
4. Reconcile PMO capability candidates against the fixed 28-resource registry only after the endpoint crosswalk; retain candidates as unapproved and do not promote new resources/actions without a formal decision.
5. Update only existing findings/dependencies/tests/XWP rows where evidence materially changes. Keep runtime implementation, permission migration, tests, TEST and Production work gated.


## Session continuation checkpoint — 2026-12-15 (canonical feature endpoint reconciliation)

### A. Repository recovery
- Verified remote branch list: `main` at `b66f6c3e8c7a65596de997957c2379d5fcba1172`; `audit/repository-review` at `280f04197e8967b16d51897aeeeeeab2e3944c8d`; `modernization/control-baseline` at `d078dd2e578e96175b223697f9db9bb674cab181`. Default branch remains `main`; the modernization branch remains the authoritative programme branch. The branch HEAD exactly matches the prior handoff commit; no post-handoff commit was present.
- Re-read the latest SESSION_HANDOFF, MASTER_CONTROL, WORK_PACKAGE_STATUS, DECISION_LOG, CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT, ROLE_RESOURCE_ACTION_COVERAGE_AUDIT and SOURCE_INVENTORY. Existing Governance action map, composite export map, EVM export-gate resolution and five-entity Archive/Restore crosswalk were already recorded; they were not repeated as new work.

### B. Work performed
- Performed source-wide endpoint declaration/authorization census across Code.gs, Security.gs, Governance.gs, ChangeSet.gs, EVM.gs and Database.gs.
- Reconciled Procurement and Financial Monitoring CRUD, combined reader, module-report export and scoped CSV paths:
  - Code.gs:6532-6554 `resolvePhase10PermCtx_` iterates source aliases and has a Projects.view fallback for global/Administrator role labels.
  - Code.gs:6559-6565 `apiGetProcurementFinancialData` correctly requires both canonical feature View grants.
  - Code.gs:6672 and 6741 `apiSaveProcurementItem` / `apiDeleteProcurementItem` use `Procurement` alias.
  - Code.gs:6763 and 6842 `apiSaveFinancialItem` / `apiDeleteFinancialItem` use `Financials` alias.
  - EVM.gs:10-14 `evmRequireProject_` uses `Financials` for every EVM action; action distinctions are passed through and must remain distinct when resource identity is canonicalized.
  - Code.gs:7179-7310 `apiExportScopedDatasetCsv` uses alias arrays and source-era Procurement/Financials audit labels.
  - Code.gs:10172 onward `apiGetProjectModuleReportData` already maps the two feature exports to canonical resources and requires Export.
- Inspected PMO source operations and compared them with the existing PMO permission/action matrix. Digest email dispatch remains a side effect under Projects.view; snapshot capture uses Projects.edit; escalation create/update share Projects.edit; PMO reads use broad Projects.view plus existing source-module checks. These are already governed by PMS-SEC-003 / DEP-100 and the PMO candidate matrix; no duplicate finding or unapproved resource/action was created.
- Inspected Users_Admin writer paths and database-transfer entry points. User creation/status use Users_Admin action gates; user update/password reset/permanent deletion and database backup/template/import/reset retain trusted Administrator-only guards. Preserve these independent high-risk system safeguards; do not replace them with ordinary role grants.
- Reviewed the central resolver Security.gs:2401-2437: aliases are normalized at runtime and only the existing seven action verbs are supported; no source code was changed.

### C. Findings and traceability
- Refined existing PMS-REP-001 and TST-REP-001 with exact canonical Procurement_Logistics / Financial_Monitoring endpoint and export requirements.
- PMS-SEC-023 / DEP-125 remain the governing namespace and alias-removal dependency. No duplicate record created.
- PMS-SEC-003 / DEP-100 continue to govern PMO broad Project gates and UI action parity. PMO_Digest dispatch, PMO_Snapshots, PMO_Escalations and other candidates remain unapproved pending the existing decision process.
- Existing PMS-API-004 continues to govern durable duplicate-send protection for manual and scheduled digest email.
- Canonical reader View and module report Export paths are source-confirmed; CRUD, EVM and CSV alias paths remain non-compliant with the target namespace.
- Static source review only. No API endpoint, email, export, live sheet, permission row, Script Property or trigger was accessed/executed. No automated or runtime test was performed.

### D. Documentation updated
- Updated `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` section 42.
- Refined existing `PMS-REP-001` in `MASTER_AUDIT_REGISTER.csv`.
- Expanded existing `TST-REP-001` in `TEST_AND_ACCEPTANCE_REGISTER.csv`.
- Updated `WORK_PACKAGE_STATUS.md` and this `SESSION_HANDOFF.md`.
- Inspected without modification: `MASTER_CONTROL.md`, `DECISION_LOG.md`, `DEPENDENCY_REGISTER.csv`, `CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv`, `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md`, `EVM_AND_PMO_REPORTING_AUDIT.md`, and source files `Code.gs`, `Security.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs`, `Database.gs`.
- No application source, runtime configuration, permissions, database, Google Sheet, Apps Script project, TEST or Production resource was changed or accessed. No tests were run.

### E. Current programme status and unresolved matters
- WP-01/WP-02/WP-03/WP-05/WP-06 remain AUDITING; WP-04/WP-07/WP-08 remain NOT_STARTED. Gate 1 OPEN; Gates 2–6 NOT_STARTED; acceptance scenarios remain NOT_STARTED.
- No implementation, migration, permission-row change, TEST validation, Production change, deployment or merge is authorized or claimed.
- Open: canonical permission namespace and alias removal; per-entity lifecycle gates and audit attribution; feature CRUD/EVM/CSV resource canonicalization; PMO candidate resource/action approval and PMO dispatch/snapshot/escalation action separation; source-by-source composite export enforcement; active UI action-gate parity; remaining endpoint coverage and role/resource/action migration mapping. Keep all unknown register classifications blank until evidence supports them.

### F. Exact next approved action
1. Continue active frontend action-gate reconciliation in `index.html`, starting with Procurement/Financial Monitoring, Project Schedule/Calendar, EVM, PMO Digest dispatch, Escalations and Snapshot controls. Compare each visible button/form/transition/export to the exact backend endpoint action and returned permission flags.
2. Trace remaining report/export and composite operations against the 28-resource registry, including any client-side download/print paths that use View-loaded data without an Export recheck. Reuse PMS-SEC-003 / PMS-REP-001 / DEP-100 and existing tests; do not duplicate.
3. Reconcile schedule calendar creation/assignment and baseline endpoints to Project_Schedule actions, retaining trusted Administrator-only definition controls where source contract requires them and exact Project-scoped assignment/baseline gates.
4. Revisit PMO capability candidates only after this source/UI matrix is complete; retain proposed PMO resource/action keys as unapproved until a formal decision.
5. Update existing finding/dependency/test/XWP rows only when source evidence materially changes them. Keep implementation, permission migration, tests, TEST and Production work gated.


### G. Persistence verification addendum — 2026-12-15
- Documentation tranche commit: `07e3a7905d5b01c0960e4c53bc1b1df202a85e76`.
- This commit follows the preceding documentation commit `3c7b955e46e9455fc613cedf3b7540422dd079fe`; the final net diff against the session starting checkpoint `d078dd2e578e96175b223697f9db9bb674cab181` is five intended files: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md, MASTER_AUDIT_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md. The two CSV registers retain their existing all-fields-quoted convention; the final net diff changes one existing row in each register, not every row.
- GitHub branch reference was advanced without force and the resulting commit/branch head was verified. No unrelated files or branches were changed.


## Session continuation checkpoint — 2026-12-15 (active UI action-gate reconciliation)

### A. Repository and exact starting checkpoint
- Repository: `ruffledel20-blip/PMS-VRY`; authoritative branch: `modernization/control-baseline`; default branch remains `main`.
- Compared branch ref with persistence commit `44a760b251342538831416a3751ab74682d57f4c`; status was identical. Branch HEAD at the start of this tranche was therefore verified at that SHA.
- Read latest SESSION_HANDOFF, MASTER_CONTROL, WORK_PACKAGE_STATUS, DECISION_LOG, ROLE_RESOURCE_ACTION_COVERAGE_AUDIT, MASTER_AUDIT_REGISTER, DEPENDENCY_REGISTER, TEST_AND_ACCEPTANCE_REGISTER and SOURCE_INVENTORY. The exact next task was active frontend action-gate reconciliation; no prior audit was repeated.

### B. Completed source/UI reconciliation
- Procurement and Financial Monitoring: `index.html:5145` and `5270` use Create OR Edit for shared forms. Row Edit/Delete controls use individual flags, while `apiSaveProcurementItem` (`Code.gs:6661`) and `apiSaveFinancialItem` (`Code.gs:6752`) select Create or Edit from whether an existing ID is supplied. Edit-only users therefore see a blank Add/Create path that the backend denies. Canonical target resources remain Procurement_Logistics and Financial_Monitoring; source aliases are recorded in section 42.
- Project Schedule/Gantt: `apiGetGanttAndBaselines` is gated by `Gantt_Chart.view` and returns canEdit/canApprove flags plus role-derived canManageControls. Active index.html hides recalculation and baseline capture using only canManageControls; `apiRecalculateWeightedProgress` requires current Schedule Edit (`Code.gs:4978`) and `apiCreateProjectBaseline` requires current Schedule Approve (`Code.gs:4871`). DEC-014 target is one Project_Schedule View/Edit/Approve boundary; no separate Gantt grant.
- Calendar: definition version creation is protected by trusted Administrator (`apiCreateProjectCalendarVersion`, `Code.gs:4798`; `createProjectCalendarVersion_`, `Database.gs:392`). Assignment helper `assignProjectCalendarToProject_` (`Database.gs:463`) separately checks current Schedule Edit and Project assignment, then active-Project and assignment-version safeguards. The only assignment UI is nested in the Administrator-only definition panel (`index.html:2120, 2153, 2290-2343`), so a non-Administrator with Project_Schedule Edit cannot assign an existing calendar version. Separate assignment UI from Administrator-only definition creation.
- PMO: Digest Send, Escalation Save/Edit/Resolve and Snapshot Capture controls are rendered without per-action permission flags. Backend dispatch and digest read use Projects.view plus a fixed privileged-role guard; Escalation create/update and snapshot capture both use Projects.edit plus the same class of guard. Do not create or approve new PMO resource/action keys; continue using the existing PMO matrix. Manual Send Digest calls `apiDispatchPmoDigestEmail` without an explicit idempotency key; PMS-API-004 / TST-API-003 govern durable duplicate-send protection.
- EVM: active index.html has no call to `apiGetEvmProjectData` or EVM create/submit/review/approve/calculation endpoints. It displays only a read-only EVM summary when schedule and Financial Monitoring access are present and provides an EVM CSV export control. EVM.gs labels its APIs source-only pending matching schema migration. Do not infer active EVM authoring UI or invent controls.
- Exact endpoint/UI matrix, source evidence and target dispositions are in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 43.

### C. Traceability and documentation
- Refined existing PMS-SEC-003 / DEP-100 / TST-SEC-001; no duplicate finding, dependency or test ID created.
- Corrected target-state lifecycle names in PMS-SEC-003 acceptance criteria, DEP-100 decision summary, TST-SEC-001 scenarios and WP-02 status wording to Projects, Modules, Activities, Tasks and Sub_Tasks. Source-era names remain only where needed to describe current source evidence.
- Updated ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 43, MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, WORK_PACKAGE_STATUS.md and this SESSION_HANDOFF.md.
- Inspected without modification: active `index.html`, `Code.gs`, `Database.gs`, `Security.gs`, `EVM.gs`, DECISION_LOG.md and SOURCE_INVENTORY.csv.
- No application source, runtime configuration, permission row, database, Google Sheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint was invoked, email sent, export generated or test executed.

### D. Programme status and next action
- WP-01/WP-02/WP-03/WP-05/WP-06/WP-07 remain AUDITING; WP-04/WP-08 remain NOT_STARTED. Gate 1 OPEN; Gates 2–6 NOT_STARTED; acceptance scenarios remain NOT_STARTED.
- Continue remaining report/export and composite-source action reconciliation across the fixed 28-resource registry, including client-side download/print paths and exact source-level Export rechecks. Reuse PMS-SEC-003 / PMS-REP-001 / DEP-100 and existing test IDs; do not duplicate findings.
- After the export/source matrix is complete, reconcile PMO candidate resources/actions against the fixed registry and existing PMO matrix. Keep all candidates unapproved until formal decision.
- Continue schedule calendar/baseline endpoint and action reconciliation where any endpoints remain unmapped. Preserve trusted Administrator-only definition/system controls and Project-scoped assignment.
- Update only existing audit/dependency/test/XWP rows when evidence materially changes. Keep implementation, permission migration, tests, TEST and Production work gated.



### E. Persistence verification addendum — 2026-12-15
- The active UI action-gate documentation update series ended at commit `798bd4f0fbd8104714ed31d6f9149e62173b8cd2`.
- Compare against the verified starting checkpoint `44a760b251342538831416a3751ab74682d57f4c` reports six commits ahead, zero behind, and exactly six modified files: ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md, MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md.
- Both CSV registers retain their existing all-fields-quoted convention and unchanged column widths. No unrelated files, application source, or other branches were changed.
- This handoff persistence addendum is committed separately; verify the resulting branch HEAD before the next continuation.


## Session continuation checkpoint — 2026-12-15 (source-by-source report/export authorization)

### A. Starting repository checkpoint
- Repository: `ruffledel20-blip/PMS-VRY`; authoritative branch: `modernization/control-baseline`; default branch remains `main`.
- Verified the branch was identical to the previous handoff HEAD `0ffe107023114cc4df1ad4ab9f3354f41a9bffff` before reading/writing this tranche.
- Re-read SESSION_HANDOFF, MASTER_CONTROL, WORK_PACKAGE_STATUS, DECISION_LOG, the current role/resource/action audit, audit/dependency/test registers, source inventory and existing EVM/PMO reporting audit. Continued the recorded report/export task; did not repeat the earlier UI gate or EVM CSV authorization work.

### B. Completed source trace
- `apiGetProjectOverviewData` (`Code.gs:2110`) is a Projects View reader with independent View gates for schedule hierarchy, Milestones, Risks, Issues, Deliverables and the combined Progress/Weekly Reports narrative source. The local Project Overview report builder (`index.html:5941`) prints selected report sections from this payload without a source Export preflight.
- `apiGetProjectWbsAndSchedule` (`Code.gs:2825`) returns Module, Activity, Task, Sub-Task, dependency and CPM data under the current schedule View gate. `exportHierarchicalWbsTree_` (`index.html:5972`) prints that loaded data without Export rechecks.
- `apiGetGanttAndBaselines` (`Code.gs:4672`) returns hierarchy, dependency, baseline, calendar and CPM data under current Gantt/Schedule View gates. `exportCurrentModuleReport_` (`index.html:5993-5998`) clones the rendered Gantt view and prints it without Export rechecks.
- `apiGetProgressAndWeeklyReports` (`Code.gs:5446`) returns distinct Progress and Weekly Reports Export flags, but `exportPhase8Csv` and `printPhase8View` (`index.html:4538-4576`) ignore both flags and operate directly on browser-loaded rows.
- `apiGetProjectModuleReportData` (`Code.gs:10172 onward`) remains a positive control: it maps a feature to its resource and checks that resource's Export grant and Project scope. However, the UI fixed tab allowlist includes Meetings while the endpoint has no Meetings mapping; the visible route fails as unsupported.
- `apiExportScopedDatasetCsv` (`Code.gs:7179-7310`) schedule configuration emits nine groups: Module, Activity, Task, Sub-Task, Schedule Dependency, Schedule Baseline, Project Calendar Assignment, Milestone and Deliverable. Current implementation checks only one schedule Export grant. Under DEC-014, those groups span eight canonical target resources: Modules, Activities, Tasks, Sub_Tasks, Schedule_Dependencies, Project_Schedule, Milestones and Deliverables. Every grant must be checked before any row read or CSV generation; denial is atomic.
- Scoped CSV single-resource gates for Workload, Progress, Weekly Reports and Quality are present. Procurement/Financial canonical identity is already tracked in section 42; EVM CSV authorization was resolved separately in EVM_AND_PMO_REPORTING_AUDIT.md section 19.5 as Financial_Monitoring.export. Do not reopen it. EVM immutable source-array integrity remains open under PMS-SCH-022 / TST-REF-012.
- `ClientDeck.html` contains print styling but no report/download action; `Presentation.html` is removed. Database backup/template transfer remains a separate trusted-Administrator system operation.

### C. Documentation and traceability
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 44 with exact report/print/export source matrix and target grants.
- Expanded existing PMS-SEC-016 / DEP-104 to all eight canonical schedule-export source resources and atomic preflight denial.
- Refined PMS-SEC-003 / DEP-100 / TST-SEC-001 for section-specific Overview grants and browser-side print/download action parity.
- Refined PMS-REP-001 / TST-REP-001 for module-report route support and complete source-specific export tests. No new finding, dependency or test ID created.
- Updated WORK_PACKAGE_STATUS.md; WP-02 and WP-06 remain AUDITING. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; acceptance scenarios remain NOT_STARTED.
- Inspected only: active `index.html`, `Code.gs`, `Security.gs`, `EVM.gs`, `ClientDeck.html`, DECISION_LOG.md, source inventory and relevant existing audit/PMO/EVM documents.
- No application source/runtime configuration, permissions, database, Google Sheets, Apps Script projects, Script Properties, triggers, TEST or Production resource was changed or accessed. No report, CSV, print/PDF or endpoint was generated/invoked. No tests were executed.

### D. Next action
1. Continue the remaining report/export census against the fixed 28-resource target registry, verifying every module selector and dataset route against its exact backend Export gate and audit attribution. Reuse PMS-SEC-003, PMS-SEC-016, PMS-REP-001, DEP-100, DEP-104 and existing test IDs.
2. Complete the source/action matrix for remaining composite report consumers and identify any print, download or clipboard action that emits record data rather than a simple link/token copy. Do not re-audit paths already mapped in sections 39 and 44 absent new evidence.
3. Once the source/UI matrix is complete, reconcile PMO capability candidates against the fixed registry and existing PMO matrix. Keep candidates unapproved until a formal decision.
4. Preserve zero-cost, target hierarchy, Project scope, trusted Administrator system safeguards and no-production-change gates. No implementation or test execution is authorized.


## Session continuation checkpoint — 2026-12-15 (clipboard report/export authorization)

### A. Additional source trace
- Inspected active index.html clipboard handlers: Executive Report Text (`copyExecutiveReportText_`, lines 5886-5894), Alerts Digest (6499-6509), Schedule Risk Digest (6678-6689), Unified PMO Digest (6811-6817), Snapshot report templates (7595-7601), Cutover Checklist (8005-8015) and Presentation URL (8275-8281).
- Executive report text comes from `apiGetExecutiveDashboardData` (Projects View plus source View for Team_Workload, Financial_Monitoring, Procurement_Logistics, Progress and Weekly_Reports).
- Alerts digest comes from `apiGetAlertThresholdsData` (privileged-role + Projects View; source View for Team_Workload, Financial_Monitoring and Procurement_Logistics).
- Schedule Risk digest comes from `apiGetScheduleRiskData` (privileged-role + Projects View; source View for Milestones, Deliverables and Permits).
- Unified PMO Digest composes Executive, Alert and Schedule Risk readers. Snapshot templates use `apiGetSnapshotsAndTemplatesData` and `computePhase19CurrentMetrics_`, which composes Executive, Alert, Schedule Risk and Escalation readers.
- The copy handlers themselves do not require a distinct Export preflight. Treat record-bearing clipboard text as Export and require the union of exact canonical source Export grants before returning/exposing clipboard-ready content. Escalation/Snapshot remain unapproved PMO candidates; do not add new keys or derive their authority from Projects.view.
- Cutover Checklist copies spreadsheet/system readiness metadata, not a normal feature dataset; retain separate system-metadata authorization review under DEP-100. Presentation URL copy is link-only and does not export report records.

### B. Documentation and status
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 45 and PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md section 7.
- Refined PMS-REP-001 / TST-REP-001 and PMS-SEC-003 / DEP-100 / TST-SEC-001. No new finding, dependency, test ID or PMO resource/action key.
- WP-02 and WP-06 remain AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; acceptance scenarios NOT_STARTED.
- No application source/runtime configuration, permissions, spreadsheet, database, Script Property, trigger, TEST or Production resource was changed or accessed. No clipboard operation, endpoint, email or snapshot was executed. No tests were run.

### C. Next action
Continue the final source/action coverage check for remaining composite report consumers and all supported module-report selectors against the fixed 28-resource target registry. Reuse the existing findings and matrices; do not duplicate sections 39, 44 or 45 absent new evidence. After the report/export source map is complete, reconcile PMO candidate capabilities against the existing PMO matrix and formal decision process. Keep all proposed PMO resources/actions unapproved, and do not start implementation or TEST/Production work.


## Session continuation checkpoint — 2026-12-15 (final report-selector/source-file census)

- Verified all nine active scoped CSV UI dataset keys match the backend branches.
- Compared active module-report selectors with the backend map: thirteen ordinary selectors are supported; WBS and Gantt use special local print paths; Meetings remains an unsupported visible selector and is already tracked under PMS-REP-001 / TST-REP-001.
- Scanned the remaining inventoried source files (Governance.gs, ChangeSet.gs, Database.gs, ExecutionHierarchyProgress.gs, DatabaseSchemaManifest.gs, ClientDeck.html, DatabaseSchemaAudit.gs, FreshDatabaseInitializer.gs, FreshDatabaseAdminBootstrap.gs and WbsDiagnostic.gs). No additional report/export/CSV/print/download producer was identified. ClientDeck contains print styling only; Presentation.html is removed; database backup/template transfer remains a separate trusted-Administrator system operation.
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 46 and updated WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md. No new finding/dependency/test ID.
- Current export census is complete for the inventoried source set. Remaining programme work includes formal PMO candidate classification/decision, canonical authorization implementation planning, acceptance-test design/execution gates, and separate EVM source-array provenance validation. WP-02/WP-06 remain AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED. No implementation, tests, migration, TEST or Production activity is authorized.
- Next action: reconcile PMO capability candidates and their exact source/action gates against the existing PMO matrix and DEC-008/009, keeping every proposed PMO key unapproved pending formal decision. Continue to preserve the fixed 28-resource target namespace and do not duplicate prior export/UI findings.


## Session continuation checkpoint — 2026-12-15 (PMO candidate source/action reconciliation)

### A. Verified source disposition
- PMO Alerts: current reads use Projects View plus source View for Team_Workload, Financial_Monitoring, Procurement_Logistics, Milestones, Deliverables and Permits. Derived projection; do not add a PMO_Alerts key without a distinct approved security boundary.
- Unified Digest: composes Executive, Alert and Schedule Risk readers. Read retains source View; copy/email requires exact union of source Export grants. No PMO_Digest key or dispatch action is approved.
- Cross-Module Work: derived from Projects plus source View for Milestones, Deliverables and Permits. Keep source View/Project checks; no independent key absent separate boundary evidence.
- Escalations and Snapshots: separate persisted ledgers, currently guarded by Projects View/Edit plus privileged-role checks. No direct one-to-one target resource exists in DEC-014's fixed 28-resource base; keep proposed PMO_Escalations/PMO_Snapshots unapproved until formal classification.
- Digest trigger configuration: isPhase17Admin_ relies on ctx.isGlobalViewer or Administrator identity; Security.gs binds global viewer only to trusted Administrator authentication. Preserve as trusted-Administrator system operation.
- System Readiness: current apiGetSystemReadinessStatus uses privileged-role plus Projects View and exposes spreadsheet name/ID, tab and trigger metadata. It does not use the trusted Administrator helper; target must restrict it to trusted Administrator.
- Client Presentation: apiGenerateClientPresentation uses Projects Edit plus privileged role and reads Project, Module/WBS, Activity, Permit, Milestone, Deliverable, Risk and Issue data without source Export gates before public deck publication. Require selected-source canonical Export grants before publication. apiGetPresentationScopeOptions returns Share_Token/shareUrl under Projects View; separate bearer-token disclosure from ordinary metadata.
- Digest email: apiDispatchPmoDigestEmail accepts client-supplied body and sends under Projects View plus privileged-role guard; it does not bind content to a server-generated source manifest. Require approved dispatch authority, source Export preflight and durable duplicate-send protection under PMS-API-004 / TST-API-003.

### B. Documentation and decisions
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 47 and PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md section 8.
- Refined PMS-SEC-003 / PMS-REP-001 / DEP-100 / TST-SEC-001 / TST-REP-001. No new finding, dependency or test ID.
- DEC-014's fixed 28-resource base remains unchanged. All PMO candidate keys and the proposed dispatch action remain unapproved; no schema, registry or permission changes were made.
- WP-02/WP-06 remain AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; acceptance scenarios NOT_STARTED.
- No source/runtime configuration, permissions, database, Google Sheets, Apps Script project, Script Property, trigger, token, TEST or Production resource was changed or accessed. No endpoint, email, snapshot, deck or clipboard operation was executed; no tests were run.

### C. Next action
Prepare the consolidated target role/resource/action matrix and implementation dependency map using the fixed 28-resource namespace and approved DEC-008/009/013/014 only. Keep unresolved Escalation/Snapshot and Client Presentation capabilities explicitly blocked for formal decision; do not add PMO keys or new action verbs. Identify the minimum formal decisions needed before any authorization implementation design can be baselined. Continue zero-cost, data-preservation and TEST-before-Production constraints; no implementation or TEST/Production activity is authorized.


## Session continuation checkpoint — 2026-12-15 (consolidated permission matrix and dependency map)

### A. Starting repository checkpoint and branch verification
- Repository: ruffledel20-blip/PMS-VRY; GitHub default branch: main; authoritative programme branch: modernization/control-baseline.
- Starting authoritative branch HEAD verified as 76cdf9c20d795e1be85ef30a01ea24bf95ff98e8 (commit date 2026-12-15T03:28:02Z).
- Complete remote branch inventory: audit/repository-review at 280f04197e8967b16d51897aeeeeeab2e3944c8d; main at b66f6c3e8c7a65596de997957c2379d5fcba1172; modernization/control-baseline at 76cdf9c20d795e1be85ef30a01ea24bf95ff98e8. The branches API returned no second-page entries.
- Tree inventory: audit branch 169 tree entries, with 151 files under docs/audit/ and no docs/modernization/; main 19 tree entries, with only the docs/modernization/ directory and no control files; authoritative branch 69 tree entries, with 52 files under docs/modernization/ and the complete control set. All three branches share the current application root source set except that the authoritative branch no longer contains Presentation.html.
- Verified the six required control documents on the authoritative branch: MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, SESSION_HANDOFF.md, MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv. Read the current handoff and supporting permission, namespace, PMO, acceptance and register records. The handoff's recorded next action was the consolidated target role/resource/action matrix and implementation dependency map; this session continued that task.

### B. Source evidence and analysis completed
- Read DEC-008/009/013/014 and confirmed the 28-resource namespace in CANONICAL_PERMISSION_RESOURCE_NAMESPACE_AUDIT.md.
- Reconciled the seven exact roles and current seven-action source vocabulary against ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md and ROLE_PERMISSION_CONTRACT_AUDIT.md.
- Verified source files at the recorded blobs: Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; DatabaseSchemaManifest.gs current fetched blob recorded during this session.
- Inspected the existing Role_Permissions ten-column source contract, current fixed role ceilings, missing-row inheritance, duplicate last-row-wins behavior, read-only Administrator matrix and absent authenticated permission write endpoint.
- Confirmed Audit_Logs currently has ten fields, including Action, Module_Name, Record_ID, Previous_Value, Updated_Value, Reason_For_Change, User_Email and User_Name. The existing generic audit writer serializes before/after values and records actor identity; reuse is recommended unless a concrete evidence gap is found.
- Reconciled current PMO candidate disposition: derived Alerts/Digest/Cross-Module Work retain source View/Export gates; Escalations and Snapshots remain unclassified separate ledgers; Client Presentation publication requires selected-source Export; bearer-token disclosure must be separated; digest dispatch is not an approved action; trigger configuration remains trusted-Administrator-only; System Readiness target must be trusted-Administrator-only.

### C. Work completed and documentation changes
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 48: exact 28-resource target list, nine-action vocabulary, source-evidenced action candidate crosswalk, six-role/168-pair grant status, implementation dependency map and minimum formal decision package.
- Updated WORK_PACKAGE_STATUS.md with the read-only permission matrix/dependency consolidation tranche.
- Updated this SESSION_HANDOFF.md with the exact session work, evidence, status, unresolved decisions and next action.
- No new finding, dependency, test or decision ID was created. MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, MASTER_CONTROL.md and DECISION_LOG.md were inspected and not changed because no finding, dependency, test, programme-level status or binding decision changed.

### D. Findings, decisions and remaining matters
- No existing finding was marked resolved. Existing PMS-SEC-003/PMS-SEC-009/PMS-SEC-020/PMS-SEC-023/PMS-SEC-026, DEP-073/DEP-100/DEP-125/DEP-128 and TST-SEC-001/TST-SEC-010/TST-SEC-013/TST-SEC-016/TST-REP-001 remain the relevant traceability records.
- The 28-resource namespace and trusted Administrator boundary remain binding. The action candidate table is not a frozen applicability registry and does not approve grants.
- Two formal decision packages remain before grant migration: (1) explicit initial TRUE/FALSE role grants for the six configurable roles across the 28-resource matrix, including Archive/Restore; (2) approve or explicitly defer the independent PMO Escalation/Snapshot/Client Presentation/token capabilities and any digest dispatch action. No PMO key or dispatch action is approved.
- The fail-closed missing/duplicate/unknown row behavior remains the recommended target. A trusted Administrator-created missing row should begin with all actions FALSE and require explicit reasoned grants. The existing Audit_Logs schema appears sufficient for permission change actor/resource/record/before-after/reason evidence; no schema expansion is proposed.
- WP-02 remains AUDITING. WP-03/WP-04/WP-05/WP-06/WP-07/WP-08 remain at their recorded statuses. Gate 1 OPEN; Gates 2–6 NOT_STARTED. All acceptance scenarios remain NOT_STARTED.
- No application source, manifest, dictionary, Role_Permissions row, live spreadsheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint, migration, deployment or test was executed.

### E. Exact next action
1. Continue the remaining endpoint-by-endpoint action applicability classification for the 28 canonical resources, using current Code.gs, Security.gs, Governance.gs, ChangeSet.gs, EVM.gs, index.html and existing audit sections. Explicitly classify each of the nine actions as applicable or unsupported per resource; do not infer from the current global seven-action source list.
2. Reconcile each cross-resource mutation and composite read/export against its complete required grant set, reusing existing finding/dependency/test IDs.
3. Prepare the explicit six-role grant proposal and PMO capability decision package for user review only after the action applicability matrix is evidence-complete. Until then, no permission schema, role grant, registry, source or runtime change is authorized.
4. Preserve the zero-cost policy, canonical hierarchy, fixed 28-resource namespace, trusted Administrator identity, Project scope, separate Archive/Restore, source-specific Export checks, TEST-before-Production and no-production-change constraints.


## Session continuation checkpoint — 2026-12-15 (backend permission-call census)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting branch HEAD verified: a761cdf4c45c46d86d6cd88d8928077b1117b051.
- Continued from the prior committed section 48 matrix consolidation; no completed audit was repeated.

### B. Work performed and evidence
- Re-scanned current Code.gs, Security.gs, Governance.gs, ChangeSet.gs, EVM.gs and ExecutionHierarchyProgress.gs using the authoritative branch source blobs.
- Enumerated static and dynamic assertPermission_ call sites, Project Controls registry configuration, EVM action arguments, report/export mappings, Change Set domain configuration and the API allowlist.
- Confirmed Project Controls generic registry View/Create/Edit/Delete paths for Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals.
- Confirmed Governance action paths for Meeting_Management, Change_Management, Approvals, Action_Register, Document_Control and Quality_Management.
- Confirmed EVM action paths pass View/Create/Approve through the Financial Monitoring authorization boundary, currently via the source-era Financials alias.
- Reconfirmed Change Set's missing per-operation resource Edit/Delete preauthorization; reused PMS-SEC-024 / DEP-126 / TST-SEC-014.
- Corrected section 48: portfolio CSV is Projects.export, not Portfolio.export; Project Controls Delete applicability was added; Financial_Monitoring includes EVM Approve; Audit_Logs read/export remains unclassified because no active reader was found in the inspected API allowlist.
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 49 and updated WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md.

### C. Findings and status
- No new finding, dependency, test or decision ID was created. Existing traceability records remain unchanged.
- No finding was marked resolved. The action applicability registry is still incomplete; no role grants or unsupported-action map has been approved.
- WP-02 remains AUDITING; WP-03/WP-04/WP-05/WP-06/WP-07/WP-08 remain at their recorded statuses. Gate 1 OPEN; Gates 2–6 NOT_STARTED; all acceptance scenarios NOT_STARTED.
- No application source, runtime configuration, manifest, dictionary, Role_Permissions row, spreadsheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint or test was executed.

### D. Exact next action
1. Continue the nine-action applicability review for the remaining canonical resource boundaries, prioritizing Project_Schedule baseline/calendar lifecycle, Schedule_Dependencies edge deactivation/deletion, Project and entity hard-delete versus Archive/Restore, Users_Admin and Audit_Logs read/write scope, and import behavior.
2. Reconcile every remaining composite reader/export source set against its exact per-Project source grants and preserve existing findings/tests.
3. Once the action applicability map is evidence-complete, prepare the six-role grant proposal and PMO capability decision package. Keep all PMO candidates blocked; do not add resource keys or action verbs.
4. No permission schema, role grant, registry, application source, runtime, TEST or Production change is authorized by this audit tranche.


## Session continuation checkpoint — 2026-12-15 (schedule lifecycle and system-action classification)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting branch HEAD verified: 46cccb8aff646172ecb5fbbcd835ac75def2aa7f.
- Continued from the backend permission-call census; no completed audit was repeated.

### B. Work performed and evidence
- Inspected Code.gs and Database.gs for Project Calendar, Project Baseline, Gantt update, weighted-progress recalculation and schedule dependency endpoints.
- Confirmed apiGetProjectCalendar uses WBS_Schedule.view; apiCreateProjectBaseline uses WBS_Schedule.approve; assignProjectCalendarToProject_ uses WBS_Schedule.edit plus Project assignment and compare-and-set history; apiCreateProjectCalendarVersion is trusted-Administrator-only.
- Confirmed apiQuickUpdateGanttActivity uses WBS_Schedule.edit but mutates an Activity row. Activities.edit is mandatory in the target; whether Project_Schedule.edit is additionally required remains open.
- Confirmed apiRecalculateWeightedProgress uses WBS_Schedule.edit and additionally Quality_Management.view for Accepted Quantity-Based Accomplishment.
- Confirmed apiSaveExecutionDependency checks Create OR Edit, then uses soft deactivation (Is_Active=FALSE) with ARCHIVE_EXECUTION_DEPENDENCY audit when an edge is cleared/replaced. Recommended target action is Schedule_Dependencies.delete for logical removal while retaining the historical row.
- Confirmed Users_Admin View/Create/Edit paths; apiAdminDeleteUser is separately trusted-Administrator-only. No apiGetAuditLogs reader appears in the inspected active API allowlist.
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 50 and refined section 48 action candidates. Updated WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md.

### C. Findings and status
- No new finding, dependency, test or decision ID was created; no existing finding was marked resolved.
- Four action-boundary questions remain: baseline Create versus Approve, Gantt Activity Edit versus additional Project_Schedule Edit, Schedule_Dependencies Delete for soft deactivation, and Audit_Logs reader/audience/action scope.
- WP-02 remains AUDITING; WP-03/WP-04/WP-05/WP-06/WP-07/WP-08 remain at their recorded statuses. Gate 1 OPEN; Gates 2–6 NOT_STARTED; all acceptance scenarios NOT_STARTED.
- No application source, runtime configuration, manifest, dictionary, permission row, spreadsheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint or test was executed.

### D. Exact next action
1. Inspect remaining Project and hierarchy delete/lifecycle paths and classify whether each destructive operation is hard delete, soft archive or immutable-history transition; preserve the five entity Archive/Restore requirements.
2. Finish the nine-action applicability map for Project_Schedule, Schedule_Dependencies, Users_Admin, Audit_Logs and Excel_Import_Export using source evidence and existing acceptance scenarios.
3. Resolve only the action-boundary questions that cannot be determined from source/approved decisions, then prepare the explicit six-role grant proposal and PMO capability decision package.
4. Keep all PMO candidates blocked and make no permission schema, role grant, registry, application source, runtime, TEST or Production changes.


## Session continuation checkpoint — 2026-12-15 (Project and hierarchy delete/lifecycle classification)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 56d31a1aca6a5972cb0d223e4ca1a593f2107576.
- Continued from the exact next action in the preceding handoff; no completed permission-call census or schedule lifecycle review was repeated.

### B. Work performed and source evidence
- Inspected Code.gs, ChangeSet.gs and Governance.gs active delete/archive/restore functions and the generic registry deletion safety helper.
- Confirmed apiArchiveProject is soft Archive/Restore; no Project hard-delete endpoint was found.
- Confirmed apiSetWbsRecordArchived handles Module/Activity soft Archive/Restore, while apiDeleteWbsRecord handles guarded hard Delete for Module/Activity only.
- Confirmed apiArchiveExecutionRecord handles Task/Sub-Task soft Archive/Restore; generic registry deletion explicitly rejects all hierarchy tables; no Task/Sub-Task hard-delete endpoint was found.
- Confirmed generic registry hard Delete is guarded for Milestones, Deliverables, Permits, Risks, Issues and Repository. Approval stages and Quality Acceptance are explicitly non-deletable. Approved Document revisions and accepted Quality Inspections are immutable. Draft Change Requests may be deleted subject to references; submitted/decided Change Requests are blocked.
- Refined ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md sections 48 and 51 and updated WORK_PACKAGE_STATUS.md and this handoff.

### C. Findings and status
- Removed unsupported action candidates Projects.delete, Tasks.delete, Sub_Tasks.delete and Approvals.delete from the target applicability rows.
- Modules.delete and Activities.delete remain distinct from Archive/Restore.
- Document_Control, Quality_Management and Change_Management Delete remain conditional by record state and subject to exact per-operation authorization; DEP-126 / PMS-SEC-024 / TST-SEC-014 remain open and unchanged.
- No new finding, dependency, test or decision ID was created; no existing finding was marked resolved.
- WP-02 remains AUDITING. Other work-package statuses and gates remain as previously recorded. No source/runtime/schema/permission data, spreadsheets, Apps Script projects, Script Properties, triggers, TEST or Production resources were changed or accessed. No endpoint or test was executed.

### D. Exact next action
1. Continue the nine-action applicability matrix for the remaining canonical resources and cross-resource mutation/read/export paths, with particular attention to all direct and Change Set operations for Document_Control, Quality_Management, Change_Management, Deliverables and Approvals.
2. Confirm every Delete candidate against the actual configured registry table and every record-state/reference guard; do not generalize generic endpoint existence into unrestricted Delete.
3. Complete composite reader/export source grant reconciliation, including Progress/Weekly Reports, Team Workload, schedule composite CSV and Project Overview.
4. Once the applicability map is evidence-complete, prepare the explicit six-role grant proposal and PMO capability decision package. Keep PMO candidates blocked and make no permission schema, role grant, registry, source, runtime, TEST or Production changes.


## Session continuation checkpoint — 2026-12-15 (composite reader and export source-grant reconciliation)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 711b88a2dca9923c7685af38ebe84f6e233bec53.
- Continued from the exact prior next action; no delete/lifecycle review was repeated.

### B. Work performed and evidence
- Re-read active Code.gs reader/export endpoints and existing audit/dependency records.
- Reconciled Project Overview, Project WBS/Schedule, Gantt/Baselines, Progress/Weekly Reports, Team Workload, Procurement/Financial Monitoring, Executive Dashboard, Portfolio Controls Summary, Governance and feature report exports.
- Identified WBS_Schedule source-era gates that combine Module, Activity, Task, Sub-Task, Schedule Dependency and Project Schedule datasets; target must use independent canonical View grants.
- Identified Project Overview's current Progress.view + Weekly_Reports.view gate even though its weekly narrative source is Weekly Reports and Module context; target should use Weekly_Reports.view and Modules.view, with Progress.view only if Progress records are actually included.
- Reconfirmed DEP-103/DEP-106: Team Workload and Procurement/Financial readers return Module labels without Modules.view; Team Workload also returns Project_Name without Projects.view. Target may return stable IDs where the related name View grant is absent.
- Reconfirmed DEP-104: schedule CSV emits nine table groups spanning eight canonical resources behind one WBS_Schedule.export gate. Target must preflight all eight source Export grants before any read/output and deny atomically.
- Confirmed Executive Dashboard, Portfolio and Governance readers already have source-specific conditional View gates that should be preserved.
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 52 and updated WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md.

### C. Findings and status
- Reused PMS-SEC-003 / PMS-SEC-004 / PMS-SEC-016 / PMS-REP-001, DEP-100 / DEP-103 / DEP-104 / DEP-106 and TST-SEC-001 / TST-REP-001. No duplicate IDs were created and no finding was marked resolved.
- WP-02 remains AUDITING; other work-package statuses and gates remain as previously recorded.
- No application source, manifest, dictionary, permission row, spreadsheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint or test was executed.

### D. Exact next action
1. Complete the remaining nine-action applicability classification for Document_Control, Quality_Management, Change_Management, Deliverables and Approvals, including record-state constraints and cross-resource transitions.
2. Verify all configured registry keys against the active registry map and UI action controls; retain the distinction between endpoint existence and supported target action.
3. Close the remaining source-specific reader/export crosswalk for Project Overview, PMO clipboard/presentation outputs and client publication without creating PMO resource/action keys.
4. Once the applicability map is evidence-complete, prepare the explicit six-role grant proposal and PMO capability decision package. Keep PMO candidates blocked and make no permission schema, role grant, registry, source, runtime, TEST or Production changes.


## Session continuation checkpoint — 2026-12-15 (governance and quality action applicability)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 5f5a1ecbbe967143749c41254c2e8daca0caae0d.
- Continued from the remaining action applicability review; no composite-reader/export work was repeated.

### B. Work performed and evidence
- Inspected CONTROLS_REGISTRY_CONFIG, apiSaveProjectControlRecord, apiDeleteProjectControlRecord, assertGovernedRegistryRecordDeleteSafe_, Governance.gs action endpoints, ChangeSet domain configuration and active index.html renderGovernanceModule_.
- Confirmed the Project Controls Approvals registry maps to DB_CONFIG.TABS.APPROVALS, while Governance Change Approval stages map to DB_CONFIG.TABS.CHANGE_APPROVALS. The former has eligible generic Delete and a module-report Export route; the latter is immutable and cannot be deleted.
- Confirmed Deliverables generic Create/Edit can write Approval_Status without Approve; retain DEP-110 / PMS-SEC-020 and require a dedicated approval transition.
- Confirmed Change_Management Create/Edit/Approve transition boundaries; no active Change_Management Delete or Export endpoint was found.
- Confirmed Document_Control Create/Edit/Approve paths and conditional Change Set Delete for eligible non-approved revisions. No active Document_Control Export route was found.
- Confirmed Quality_Management Create/Edit/Approve paths, conditional non-accepted inspection deletion through the Change Set quality domain, and immutable accepted inspection/Quality Acceptance records. Quality composite Export is source-evidenced.
- Confirmed active Governance UI groups multiple Create/Edit/Approve forms behind one canCreate flag; action-specific UI gates remain open under existing security findings.
- Corrected Approvals/Document_Control/Change_Management applicability in section 48, corrected section 51's Approval Delete wording and added section 53.

### C. Findings and status
- Reused PMS-SEC-003 / PMS-SEC-020 / PMS-SEC-026, DEP-110 / DEP-126 / DEP-128 and TST-SEC-001 / TST-SEC-014 / TST-SEC-016. No duplicate IDs were created and no finding was marked resolved.
- WP-02 remains AUDITING. WP-05/WP-07 remain at recorded statuses; all gates and acceptance scenarios remain unchanged.
- No application source, manifest, dictionary, permission row, spreadsheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint or test was executed.

### D. Exact next action
1. Continue verifying all seven Project Controls registry keys against their configured table, reader, writer, delete-safety and UI action controls, including Deliverables approval and Project Approvals decision handling.
2. Complete the remaining nine-action applicability classification for the other canonical resources, including Project_Schedule, Schedule_Dependencies, Financial_Monitoring, Procurement_Logistics, Team_Workload, Users_Admin, Audit_Logs and Excel_Import_Export.
3. Reconcile PMO clipboard and Client Presentation publication against exact source Export grants and trusted-Administrator/system boundaries without creating PMO keys or actions.
4. Once evidence coverage is complete, prepare the six-role initial grant proposal and PMO capability decision package. Do not implement grants, schema, registry, source or runtime changes; keep TEST and Production untouched.


## Session continuation checkpoint — 2026-12-15 (Project Controls registry endpoint/UI parity)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 62bf215de6fe43109310c301f0c4e0f18cc45edf.
- Continued from the exact handoff next action; no Governance workflow audit was repeated.

### B. Work performed and evidence
- Compared Code.gs CONTROLS_REGISTRY_CONFIG with index.html REGISTRY_SCHEMAS and renderControlsRegistryShell/renderControlsRegistryTable.
- Confirmed the same seven configured keys on backend and UI: Milestones, Deliverables, Permits, Risks, Issues, Repository and Approvals, each with matching table/identity mapping.
- Verified apiGetProjectControlRegistry (View), apiSaveProjectControlRecord (Create/Edit), apiDeleteProjectControlRecord (Delete) and apiGetProjectModuleReportData (selected-resource Export).
- Confirmed Approvals registry table is DB_CONFIG.TABS.APPROVALS; Change Approval workflow stages are a separate DB_CONFIG.TABS.CHANGE_APPROVALS store and remain immutable.
- Reconfirmed DEP-110/PMS-SEC-020: Deliverables and Project Approvals generic Create/Edit forms can write approval decision statuses without Approve; returned Approve flags are not used as dedicated UI actions.
- Reconfirmed the registry form's Create OR Edit visibility, and Module reference choices gated by WBS_Schedule.view instead of Modules.view (DEP-103/PMS-SEC-003).
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 54 and updated WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md.

### C. Findings and status
- Reused PMS-SEC-003 / PMS-SEC-020, DEP-103 / DEP-110 and existing TST-SEC-001 / TST-REP-001. No duplicate IDs were created and no finding was marked resolved.
- WP-02 remains AUDITING; WP-05/WP-07 remain at their recorded statuses. No gates or acceptance scenarios changed.
- No application source, manifest, dictionary, permission row, spreadsheet, Apps Script project, Script Property, trigger, TEST or Production resource was changed or accessed. No endpoint or test was executed.

### D. Exact next action
1. Continue the remaining canonical resource/action applicability review for Project_Schedule, Schedule_Dependencies, Financial_Monitoring, Procurement_Logistics, Team_Workload, Users_Admin, Audit_Logs and Excel_Import_Export.
2. Reconcile PMO clipboard and Client Presentation publication against exact source Export grants and trusted-Administrator/system boundaries without creating PMO resource/action keys.
3. Complete the 28-resource × nine-action applicability matrix with explicit supported, conditional and unsupported classifications.
4. Only after evidence completion, prepare the six-role initial grant proposal and PMO capability decision package. No permission schema, grant, registry, application source, runtime, TEST or Production change is authorized.


## Session continuation checkpoint — 2026-12-15 (remaining canonical resource action applicability)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: d8f6fa4a33fa88625864a24b0af7ad4093b35a6b.
- Continued from the exact handoff next action; no registry or governance action review was repeated.

### B. Work performed and evidence
- Re-inspected Code.gs, Security.gs, EVM.gs and index.html action call sites for Project Schedule, dependencies, Procurement, Financial Monitoring, Team Workload, Users_Admin and database transfer.
- Confirmed EVM uses the Financials alias for View/Create/Approve; financial CRUD also uses Financials, procurement CRUD uses Procurement, and scoped CSV uses alias lists plus Projects.view/global-role fallback. Target must use only Financial_Monitoring and Procurement_Logistics.
- Confirmed Team_Workload View/Create/Edit/Delete/Export; reference Project names and Module names require Projects.view and Modules.view respectively (DEP-106 / DEP-103).
- Confirmed Users_Admin View/Create/Edit status-toggle paths; full profile/role update and hard account deletion are trusted-Administrator-only.
- Confirmed Audit_Logs has append-only system writes but no active reader or Export endpoint in the inspected API allowlist/function inventory.
- Confirmed database import, fresh reset, backup and template copy use assertDatabaseTransferAdmin_ requiring ctx.isAdmin===true.
- Refined section 50's action-boundary recommendations and added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 55.

### C. Findings and status
- Recommended target classification: baseline capture uses Project_Schedule.approve only; Gantt quick update uses Activities.edit only; dependency edge removal uses Schedule_Dependencies.delete with soft deactivation; Audit_Logs View/Export remain unsupported until a reader/audience contract is approved.
- Reused PMS-SEC-003 / PMS-SEC-016 / PMS-REP-001, DEP-091 / DEP-100 / DEP-103 / DEP-104 / DEP-106 / DEP-125 and existing acceptance coverage. No duplicate IDs created; no finding marked resolved.
- WP-02 remains AUDITING; other work-package statuses/gates remain unchanged.
- No application source, runtime, manifest, dictionary, permission row, spreadsheet, Apps Script project, Script Property, trigger, audit/user record, TEST or Production resource was changed or accessed. No endpoint or test was run.

### D. Exact next action
1. Reconcile PMO clipboard and Client Presentation publication against exact source Export grants, selected dataset provenance and trusted-Administrator/system boundaries; keep all PMO keys/actions blocked unless already approved by DEC-008/009/013/014.
2. Validate the complete 28-resource × nine-action applicability matrix for contradictions, unsupported action leakage, conditional record-state rules and the five Archive/Restore resources.
3. Prepare the six-role initial TRUE/FALSE grant proposal and PMO capability decision package, including the four action-boundary recommendations in section 55.
4. Do not implement permission schema, grants, registry, source or runtime changes. TEST and Production remain untouched.


## Session continuation checkpoint — 2026-12-15 (PMO clipboard and Client Presentation source authorization)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 310b39d2c5c628f48e789fd46a9e039d01c3647d.
- Continued from the exact prior handoff; no registry or generic permission work was repeated.

### B. Work performed and evidence
- Re-inspected Code.gs and index.html clipboard, PMO digest, snapshot, system-readiness and Client Presentation paths; cross-checked PMO matrix and existing findings.
- Mapped exact source Export sets for Executive Report Text, Alerts Digest, Schedule Risk Digest and Unified PMO Digest. Unified digest composes Executive/Alert/Schedule Risk readers and does not include the persisted Escalations ledger.
- Confirmed Snapshot templates include open-escalation metrics via computePhase19CurrentMetrics_; Escalations and PMO_Snapshots remain unapproved capabilities, so the template-copy path must remain blocked pending scope decision.
- Confirmed Cutover Checklist copies system-readiness metadata. apiGetSystemReadinessStatus currently uses privileged-role plus Projects.view and exposes spreadsheet identity, tab checks and trigger count; target must require trusted Administrator.
- Confirmed apiGenerateClientPresentation uses Projects.edit plus privileged-role checks, reads Project/Module/Activity/Permit/Milestone/Deliverable/Risk/Issue source arrays before applying focus scope, and publishes a bearer-token deck without selected-source Export preflight.
- Recorded exact focus-scope Export sets in section 56.C. Client_Presentations and Client_Presentation_Tokens remain unapproved and outside DEC-014's fixed 28-resource base.
- Confirmed apiGetPresentationScopeOptions returns Share_Token/shareUrl under Projects.view; token disclosure must be separated from ordinary deck metadata. Public token reader returns presentation-ready slides only, excluding rawMetrics and presenter-only notes.
- Confirmed external Gemini API use occurs only when both PMS_ENABLE_GEMINI_PRESENTATION_GENERATION and PMS_ALLOW_BILLABLE_GEMINI_USAGE are true; DEC-007 prohibits billable use. Deterministic local generation is the zero-cost path.
- Corrected Audit_Logs reader classification: apiGetExecutiveDashboardData returns scoped audit rows only when ctx.isAdmin === true; no standard CSV Export route exists.
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 56 and PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md section 9; updated WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md.

### C. Findings and status
- Reused PMS-SEC-003 / PMS-SEC-010 / PMS-REP-001 / PMS-REP-006 / PMS-REP-007, DEP-075 / DEP-078 / DEP-079, XWP-028 / XWP-029 and TST-REP-005 / TST-REP-006. No duplicate IDs were created and no finding was marked resolved.
- PMO Escalations, PMO_Snapshots, Client_Presentations, Client_Presentation_Tokens and digest dispatch remain unapproved. No PMO key/action was added.
- WP-02 remains AUDITING; other work-package statuses/gates remain unchanged.
- No code, Script Property, token, trigger, spreadsheet, permission row, TEST or Production resource was changed or accessed. No endpoint, email, publication or test was executed.

### D. Exact next action
1. Perform a consistency audit of the full 28-resource × nine-action applicability matrix, including every supported, conditional, trusted-Administrator-only and unsupported combination; reconcile the corrections in sections 48–56.
2. Check that every resource row has source evidence, reader/writer/validator/consumer mapping, exact Export source sets, lifecycle constraints and a fail-closed disposition for unsupported actions.
3. Prepare the six-role initial TRUE/FALSE grant proposal and the PMO capability decision package, including only decisions genuinely requiring user approval.
4. Do not implement schema, role grants, UI/backend changes, PMO keys/actions, or runtime changes. TEST and Production remain untouched.


## Session continuation checkpoint — 2026-12-15 (28-resource × nine-action matrix)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 974e83666f11269227f8e214207c52c20c469231.
- Continued from the exact prior next action; PMO and Client Presentation source/export work was not repeated.

### B. Work performed and evidence
- Revalidated the 28-resource target registry and all nine action dimensions: View, Create, Edit, Delete, Approve, Import, Export, Archive and Restore.
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 57 with explicit S/C/A/SYS/N status for all 252 resource/action combinations.
- Corrected Action_Register applicability: no active Delete or Export endpoint was found; removed unsupported Action_Register.delete.
- Explicitly classified trusted-Administrator-only database Import/Export and account Delete; system-only Audit_Logs append; Administrator-only Audit_Logs View; conditional Delete boundaries for Schedule_Dependencies, Approvals, Document_Control and Quality_Management.
- Confirmed DEC-013 Archive/Restore applies only to Projects, Modules, Activities, Tasks and Sub_Tasks.
- No source or permission implementation changes were made.

### C. Findings and status
- Matrix completeness: 28 resources × 9 actions = 252 explicit dispositions.
- Existing findings/dependencies/tests remain open and unchanged; no duplicate IDs or resolutions.
- WP-02 remains AUDITING; gates and acceptance scenarios remain unchanged.
- No source, runtime, manifest, dictionary, permission row, spreadsheet, Apps Script project, Script Property, trigger, token, TEST or Production resource was changed or accessed. No endpoint or test was executed.

### D. Exact next action
1. Validate the 252 matrix cells against the current source and binding DEC-008/009/013/014, checking every S/C/A/SYS/N cell against its source evidence and the supporting sections 48–56.
2. Check that the role/resource/action TRUE/FALSE proposal cannot accidentally grant N, C, A or SYS cells to configurable non-Administrator roles; conditional actions require explicit state and operation safeguards.
3. Prepare the six-role initial grant proposal with all unsupported/system-only/Administrator-only combinations denied or structurally excluded, plus the PMO capability decision package.
4. Stop before permission schema or Role_Permissions changes. No application code, UI, TEST or Production implementation is authorized.


## Session continuation checkpoint — 2026-12-15 (Project Assignment-scoped grant model)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: ee0ee0b19e8cc0847510cff7f26acf475defbcba.
- Continued from the completed 28×9 applicability matrix. The earlier planned six-role grant proposal was paused because it did not preserve the previously approved Project Assignment-scoped grant requirement.

### B. Binding scope preserved
- Each non-Administrator grant belongs to a specific Assignment_ID and canonical resource/action.
- Project_Role and Assigned_Role are descriptive snapshots only; role changes do not change permissions.
- New Project Assignments start with all actions denied.
- Grants are evaluated independently for each Project Assignment; no cross-Project or same-role inheritance.
- Trusted Administrator global authority remains identity-derived.
- The current Role_Permissions table keyed by Role_Name + Module_Name is migration-source evidence only, not the target grant store.

### C. Documentation changes
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 58; corrected section 48 so 168 role/resource pairs are no longer represented as the target grant model.
- Added ROLE_PERMISSION_CONTRACT_AUDIT.md section 11 and ROLE_PERMISSION_PREFLIGHT_SPEC.md section 9.
- Added a DEC-008/009 implementation clarification without creating a new decision ID.
- The 28-resource × nine-action matrix remains valid as action applicability, independent of assignment-specific grant values.
- No source, schema, manifest, dictionary, permission row, Project Assignment, grant, TEST or Production resource was changed. No endpoint or test was run.

### D. Exact next action
1. Design the assignment-scoped permission storage and Administrator management contract: unique Assignment_ID + canonical Resource_Key identity, nine explicit actions, default-deny initialization, audit reason/actor/before-after, assignment deactivation and role-change behavior.
2. Define the read-only source migration map from Role_Permissions to specific Project Assignments without role-based fan-out; ambiguous legacy rows require explicit review.
3. Validate the 28×9 action applicability matrix against DEC-008/009/013/014 and the source evidence; conditional, Administrator-only, system-only and unsupported cells cannot become ordinary assignment grants.
4. Prepare a Project Assignment-level grant proposal only after the storage identity and source migration rules are approved. Do not prepare a six-role global grant matrix.
5. No permission schema, Role_Permissions row, assignment grant, application source, UI, runtime, TEST or Production changes are authorized.


## Session continuation checkpoint — 2026-12-15 (trusted-Administrator-only grant management)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: fabb40178b5395a50c13d6d7e9ecf8f433297c4f.
- Continued from the assignment-scoped grant model; no role-wide grant matrix was prepared.

### B. Binding safeguards preserved
- User/admin, Project Assignment management, permission matrix/grant management, audit access, system settings/readiness, triggers, Script Properties and backup/import/reset remain trusted-Administrator-only.
- Users_Admin is not an ordinary non-Administrator assignment grant; all its user-management actions are Administrator-only or unsupported.
- The grant editor itself is trusted-Administrator-only and cannot use the grant rows it manages as its own authorization.
- Assignment grant identity uses exact source field Assignment_ID plus canonical Resource_Key; Project_Role/Assigned_Role are display-only snapshots.

### C. Documentation
- Updated ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 57 Users_Admin row and added section 59.
- Added ROLE_PERMISSION_CONTRACT_AUDIT.md section 12 and ROLE_PERMISSION_PREFLIGHT_SPEC.md section 10.
- Added a DEC-008/009 system-administration safeguard clarification without creating a new decision ID.
- No implementation, schema, user, assignment, permission, TEST or Production changes were made; no endpoint or test was run.

### D. Exact next action
1. Complete the assignment-scoped permission storage and Admin UI/API contract, including Assignment_ID identity validation, default-deny, no role fan-out, audit, locking, read-back and rollback.
2. Reconcile all Project_Assignment lifecycle paths and identity-integrity rules so inactive/deactivated assignments immediately deny grant use while preserving history.
3. Define the read-only migration preflight from Role_Permissions to specific Assignment_ID/resource grants. Never fan role grants out to every assignment with that role.
4. Revalidate the 28×9 applicability matrix with Users_Admin and all system capabilities structurally excluded from non-Administrator assignment grants.
5. No schema, source, UI, permission row, assignment grant, TEST or Production change is authorized.


## Session continuation checkpoint — 2026-12-15 (Assignment_ID lifecycle and identity preflight)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 4de1f66a5534fb74f1bf70c1e5cd358b22a67642.
- Continued from the assignment grant administration contract; no global role matrix or permission writer was implemented.

### B. Source evidence
- Project_Assignments primary key is Assignment_ID (ASG-####); User_ID is the canonical principal; Project_ID is the scope; Project_Role/Assigned_Role are snapshots.
- syncUserProjectAssignments_ preserves Assignment_ID on role change and updates role snapshots; target grant rows must remain unchanged.
- Removing a Project deactivates its assignment. Re-adding creates a new Assignment_ID; old grants must not transfer.
- User deactivation deactivates active assignments and revokes sessions. Reactivation does not restore historical assignments; explicit reassignment is required.
- Current isProjectAssignmentActive_ treats blank Assignment_Status and missing/blank Is_Active as active; Security.gs identity resolution OR-matches User_ID/User_Email. Target must require stable User_ID, explicit Active/TRUE and exact Project Assignment identity; legacy email-only rows require controlled unique resolution.
- Refined PMS-SEC-005 and added audit sections 60 / 13 / 11 / 17 in the respective documents.

### C. Findings and status
- Reused PMS-SEC-005 / TST-SEC-001; no duplicate finding/dependency/test/decision ID created and no finding resolved.
- No live user, assignment, session, permission or grant rows were read or changed. No schema, source, TEST or Production changes. No endpoint or test was run.
- WP-02 remains AUDITING; WP-03 remains at its recorded status; gates and acceptance scenarios unchanged.

### D. Exact next action
1. Finish the assignment-scoped permission schema and Administrator management contract, including grant record identity, action field names/types, audit event shape, version/concurrency behavior, and grant history retention.
2. Define source migration preflight from Role_Permissions into assignment-specific grants without role fan-out; legacy email-only assignments and malformed lifecycle rows remain review-only/deny.
3. Validate the 28×9 action applicability matrix against assignment-level grant eligibility; Users_Admin, audit, assignment administration, system and transfer capabilities remain trusted-Administrator-only.
4. Only after schema and migration approval, design the offline preflight and TEST validation plan. No schema, grant, endpoint, UI, runtime, TEST or Production change is authorized.


## Session continuation checkpoint — 2026-12-15 (assignment grant schema and Admin API/UI contract)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: d3270232b637875eea4e014ef1807be5610662d7.
- Continued from Assignment_ID lifecycle and identity preflight; no source Role_Permissions rows were migrated.

### B. Design proposal completed
- Candidate relation: Project_Assignment_Permissions (not an approved physical table name).
- Key: Assignment_ID + canonical Resource_Key; exactly 28 rows per assignment.
- Nine explicit Boolean action fields, all FALSE on new assignments.
- Project_ID/User_ID derived through Assignment_ID; role snapshots are descriptive.
- Grant_Version, actor/timestamp/reason metadata, trusted-Administrator-only read/write, ScriptLock, expected-version check, before/after audit, read-back and rollback.
- N/A/SYS cells cannot be assignment-granted; C cells require exact record-state checks.
- Deactivation makes grants ineffective but preserves rows; role changes do not mutate grants; new Assignment_ID receives all-FALSE grants and never inherits old assignment values.
- Source Role_Permissions is migration evidence only; no role fan-out.

### C. Documentation
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 61.
- Added ROLE_PERMISSION_CONTRACT_AUDIT.md section 14.
- Added ROLE_PERMISSION_PREFLIGHT_SPEC.md section 12.
- No new finding/dependency/test/decision ID created. No schema, manifest, dictionary, source, UI, permission row, assignment, grant, TEST or Production resource was changed. No endpoint or test was run.

### D. Exact next action
1. Conduct a read-only source-to-target field reconciliation for the candidate assignment grant table, including exact header names/types/order, ID generation, audit event schema, concurrency version and FK validation.
2. Reconcile Role_Permissions historical source rows to active/inactive Project_Assignments without applying role fan-out; classify any ambiguous mapping as deny/review.
3. Define the offline target preflight report and acceptance tests for assignment identity, 28-row coverage, all nine flags, default-deny, role changes, deactivation/reactivation and no cross-Project grant inheritance.
4. Submit the proposed table name/schema and Admin grant editor contract for user approval before any manifest, dictionary, spreadsheet or source change.


## Session continuation checkpoint — 2026-12-15 (assignment grant field and audit schema reconciliation)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 7ac73e862b8791c6c09961793b9b1db6504d79de.
- Continued from the assignment grant storage/Admin API proposal; no schema or migration was applied.

### B. Work performed
- Reconciled the current Role_Permissions ten-column schema, Project_Assignments.Assignment_ID identity, Audit_Logs ten-column schema, insertRecordWithGeneratedId_ and writeAuditLog_.
- Proposed Assignment_Permission_ID + Assignment_ID + Resource_Key, nine strict Boolean fields, Grant_Version, actor/timestamp/reason metadata and unique Assignment_ID + Resource_Key.
- Proposed target Audit_Logs fields for Actor_User_ID, Project_ID, Assignment_ID, Resource_Key, Event_Type, Record_ID, before/after values and mandatory reason; source Module_Name is not retained as target authorization attribution.
- Defined ScriptLock, expected-version, read-back, audit append and rollback requirements.
- Added sections 62 / 15 / 13 in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md, ROLE_PERMISSION_CONTRACT_AUDIT.md and ROLE_PERMISSION_PREFLIGHT_SPEC.md.

### C. Status
- No new finding, dependency, test or decision ID created.
- No manifest, dictionary, sheet header, ID prefix, Audit_Logs schema, source, permission, assignment, TEST or Production resource was changed. No endpoint or test was run.

### D. Exact next action
1. Prepare the read-only Role_Permissions-to-Assignment_ID migration inventory: classify every source row, role/resource alias, action flag and every active/inactive Project_Assignments identity without fan-out.
2. Build a deterministic offline target preflight design showing expected 28 grant rows per assignment, all nine action flags, unsupported/conditional/system-only restrictions, parent identity and audit coverage.
3. Present the candidate physical table name, field order/types, ID prefix and Audit_Logs target schema for approval before any manifest/dictionary change.
4. No source, manifest, dictionary, sheet, permission, assignment, UI, TEST or Production implementation is authorized.


## Session continuation checkpoint — 2026-12-15 (read-only Role_Permissions migration inventory design)

### A. Starting checkpoint
- Authoritative branch: modernization/control-baseline.
- Starting HEAD verified: 7bcc9461735c88dc897b33582aaa8ec74aa2b0d2.
- Continued from the assignment grant field/audit schema proposal; no migration was performed.

### B. Work performed
- Defined source snapshot requirements for Role_Permissions, Project_Assignments, Users and Projects in TEST, DEVELOP and PRODUCTION.
- Defined row-level inventory fields, raw value/type preservation, fingerprints, alias mapping, duplicate/malformed/unknown classification and Assignment_ID-specific review.
- Explicitly prohibited role/resource fan-out to every assignment with the same role.
- Defined cross-environment comparison without synchronization or Production writes.
- Added ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 63 and ROLE_PERMISSION_PREFLIGHT_SPEC.md section 14.

### C. Access limitation
- The Google Drive connector is unavailable in this workspace, so the live Google Sheets rows could not be read.
- No actual Role_Permissions row count, grant value, duplicate count or environment difference is claimed.
- To populate the inventory, obtain read-only CSV exports of Role_Permissions, Project_Assignments, Users and Projects from each environment, or restore authorized connector access. Do not make any edits to the sheets.

### D. Exact next action
1. Populate the read-only source inventory when the four required tab exports are available for each environment.
2. In parallel, validate the candidate 28-row-per-Assignment_ID grant structure and target preflight using synthetic fixtures only; do not infer or write real grants.
3. Reconcile every source row and identity exception; unresolved/ambiguous records remain deny/review.
4. Present the physical schema and migration mapping for user approval before any manifest, dictionary, sheet or source change.



## Session continuation checkpoint — 2026-12-15 (source-code-driven target database design)

### A. Authoritative repository state
- Programme control branch: modernization/control-baseline.
- Repository branches enumerated: main, audit/repository-review, modernization/control-baseline. Core schema/runtime files are present across the three branches. The branch trees differ materially; audit/repository-review contains extensive historical audit artifacts, main is a smaller branch, and modernization/control-baseline contains the active programme control records. Branch-specific source diffs still need semantic reconciliation before selecting final source evidence.
- The current control-branch HEAD observed during this session was 90f15dd063384acb1289d43a57dd0fdd92e85125. This supersedes the older HEAD recorded in earlier handoff entries for continuation purposes.

### B. Recommendation now governing the next WP-03 tranche
- Design the target database from the approved modernized architecture and verified source-code/business-consumer contracts, not from current Production tabs, headers or source-era physical schema.
- The five hierarchy storage targets remain binding under DEC-001/002: Projects/Project_ID, Modules/Module_ID, Activities/Activity_ID, Tasks/Task_ID, Sub_Tasks/Sub_Task_ID.
- No complete target tab/header list is approved yet for the remaining domains. Do not infer it from the current manifest or Production snapshot.

### C. Initial source evidence completed
- DatabaseSchemaManifest.gs declares 47 table definitions, authoritativeForFreshInitialization=false, manifestVersion 2026-12-10-hierarchy-storage-alignment-pending, and hierarchy storageAlignmentStatus=PENDING. Its internal hierarchy mapping still points to source-era physical structures.
- FreshDatabaseInitializer.gs validates the manifest against DB_CONFIG.TABS and expects/seeds the current role-permission structure. Manifest-only changes would not update the generator contract.
- DatabaseSchemaAudit.gs performs owner-controlled read-only tab/header and selected hierarchy checks against the same manifest; retain its safety properties but regenerate its expected contract from the approved target schema later.
- Database.gs contains header-driven generic access and specialized helper header declarations; all callers and consumers must be reconciled, not just DB_CONFIG or the manifest.
- Added TARGET_DATABASE_SCHEMA_SOURCE_RECONCILIATION.md, PMS-SCH-037 and DEP-129. No existing audit was repeated and no finding was resolved.

### D. Next exact action
1. Complete Pass A in TARGET_DATABASE_SCHEMA_SOURCE_RECONCILIATION.md: inventory every schema authority and generator path, including DB_CONFIG.TABS, manifest JSON/runtime projection, initializer, auxiliary table creation, schema migration helpers, read-only diagnostics, import/template/backup generation and specialized header declarations.
2. Compare the relevant schema/runtime source files across all three branches and record branch-specific divergences before relying on a source implementation as current.
3. Begin Pass B: reconcile every logical entity/table against actual writers, readers, validators, typed FK relationships, UI forms, reports, exports, snapshots and lifecycle behavior. Preserve existing source findings; add IDs only for genuinely new gaps.
4. Keep the five unclassified dictionary fields unclassified.
5. Do not change application source, manifests, sheets, schema, permissions, assignments, TEST or Production. No Production mutation or migration is authorized.

### E. Status
- WP-03: AUDITING; target schema authority/generator census in progress.
- WP-04: supporting migration-readiness only; Production snapshots remain source evidence, not target schema.
- No implementation, endpoint execution, runtime test, TEST mutation or Production activity occurred.


### F. Additional Pass A evidence — 2026-12-15
- Ten selected core source files were compared by blob SHA across all three branches and are identical at the observed tips. This is selected-file parity, not a complete semantic diff of every branch file.
- FreshDatabaseInitializer hard-codes 47 required manifest tables, 44 DB_CONFIG.TABS entries and three auxiliary tabs; it also blocks initialization unless the manifest is authoritative and hierarchy storage is ALIGNED. The present manifest fails those authority/alignment gates, so fresh initialization is currently fail-closed.
- Code.gs contains independent auxiliary-tab creation and database-template generation. Template generation copies current source header rows where available and therefore is not yet an independent target-schema generator.
- Database.gs contains additional specialized header creation/migration logic. Schema authority must be consolidated across all these paths after target contracts are reconciled.
- Continue with complete Pass A inventory of all schema-mutating helpers and then Pass B writer/reader/validator/UI/report/export/FK consumer reconciliation. No source changes or initializer/test execution.


### G. Pass B continuation — core Task/Sub-Task field contract
- Reviewed current writers apiSaveSubActivity/apiSaveTask, normalizeExecutionChildPayload_, calculateExecutionHierarchyProgress_, archive/reference guards and active execution-child form.
- Canonical target mapping: source logical Task → Tasks/Task_ID with immediate Activities.Activity_ID parent; source logical Sub-Task → Sub_Tasks/Sub_Task_ID with immediate Tasks.Task_ID parent.
- Source Parent_Type/Parent_ID and duplicate Main_WBS_ID/Activity_ID ancestry are migration evidence, not approved target fields. Project_ID persistence remains unresolved pending full consumer and security/query reconciliation.
- Current dictionary still has 21/30 Task fields and 26/34 Sub-Task fields at PARTIAL_EVIDENCE. No field status was promoted; five UNCLASSIFIED fields remain untouched.
- Next: finish field-by-field types/requiredness and writer/reader/validator/UI/report/export mapping for these two entities, then reconcile their FK and historical-reference consumers. Reuse existing actor, assignee, schedule, quality and relationship audits rather than repeating them.
- No source/runtime/schema/data/TEST/Production change and no endpoint/test execution.


### H. Verified control totals at handoff — 2026-12-15
- MASTER_AUDIT_REGISTER: 115 rows, 11 columns.
- DEPENDENCY_REGISTER: 125 rows, 7 columns.
- RELATIONSHIP_REGISTER: 124 rows, 8 columns.
- CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER: 64 rows, 11 columns.
- FIELD_DICTIONARY_BASELINE: 771 rows, 11 columns; five UNCLASSIFIED fields remain unchanged.
- TEST_AND_ACCEPTANCE_REGISTER: 88 scenarios, all NOT_STARTED.
- WP03_ACCEPTANCE_TRACEABILITY: 385 FIELD rows remain SCHEMA_HEADER_PARITY_ONLY. This verified count supersedes older narrative counts, including 409.
- Register rows are audit/control evidence, not resolved findings or completed implementation. Gate 1 remains OPEN; programme is not ready for implementation or deployment.


### I. New source-confirmed blocker — Task/Sub-Task partial-update field loss
- Confirmed in apiSaveSubActivity and apiSaveTask: each passes a complete object literal to normalizeExecutionChildPayload_, including keys whose payload values are undefined. The normalizer copies own-properties, so preserveExecutionFields_ does not recognize those fields as omitted and does not restore the stored values.
- Active UI omits Actual_Start_Date, Actual_Finish_Date, Actual_Duration and Planned_Progress, and always sends Sequence as blank. Ordinary edits can silently clear existing values. Assigned_To_User_ID loss remains separately registered as PMS-SCH-027/PMS-GOV-004.
- Added PMS-SCH-038, DEP-130 and TST-SCH-014. Linked TST-SCH-014 to Task/Sub-Task field rows in WP03_ACCEPTANCE_TRACEABILITY.csv. Supporting source audit and schema reconciliation documents updated.
- Required next: complete the rest of the Task/Sub-Task consumer trace, then define one explicit omitted-versus-empty contract before any implementation. Do not patch this during audit. TST-SCH-014 remains NOT_STARTED; no test execution or data mutation.


### J. Control totals after PMS-SCH-038 update — 2026-12-15
- MASTER_AUDIT_REGISTER: 116 rows × 11 columns.
- DEPENDENCY_REGISTER: 126 rows × 7 columns.
- RELATIONSHIP_REGISTER: 124 rows.
- CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER: 64 rows.
- FIELD_DICTIONARY_BASELINE: 771 fields; five UNCLASSIFIED.
- TEST_AND_ACCEPTANCE_REGISTER: 89 scenarios, all NOT_STARTED.
- WP03_ACCEPTANCE_TRACEABILITY: 895 rows total (771 FIELD + 124 relationship rows); 385 FIELD rows at SCHEMA_HEADER_PARITY_ONLY.
- PMS-SCH-038 / DEP-130 / TST-SCH-014 are newly added. No source changes, test execution, TEST mutation or Production activity.


### K. Task/Sub-Task downstream consumer census
- Traced Project overview and WBS/Gantt readers, execution CPM, baseline snapshot capture/restore, progress recalculation/rollback, Quality Acceptance, EVM evidence, archive/delete guards, schedule CSV/print exports and active index.html tree rendering.
- Required target contracts: canonical immediate parent FKs, unique typed IDs, same-Project scope, validated ancestry, constrained derived-progress writes, typed historical references, and fail-closed archive/delete reference checks.
- Existing findings PMS-HIE-003/005/006/007, PMS-SCH-018/019/020/022/024 and PMS-SEC-025 govern these topics; do not duplicate them. Source-era direct-child UI compatibility paths and old physical tab names must not be retained in target state.
- Next: finish field-by-field reader/consumer/export mapping and decide, from evidence, target persistence of Project_ID, ancestry and progress input/output fields. Keep PMS-SCH-038 open and do not patch source during audit.


### L. Task/Sub-Task persistence and consumer reconciliation — 2026-12-15
- Added `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md` with source-backed writer, reader, UI, progress, CPM, historical-reference and archive/delete consumer findings.
- Recommended retaining required typed `Project_ID` ownership FKs on Task and Sub-Task because project WBS/overview reads, ownership checks and progress rollback scope records by Project. Enforce agreement with the parent chain.
- Recommended removing duplicated Module/Activity ancestry columns from target execution rows and deriving ancestry through immediate-parent FKs. Do not carry source-only direct-child UI compatibility branches into target UI.
- Progress input/provenance and calculated outputs must be separately specified; preserve method-specific quantity/accepted-quantity/weight/duration semantics. Actual dates/duration and sequence require explicit target rules rather than omission based on current UI gaps.
- Exact Task/Sub-Task export and print projections remain not fully evidenced and open. No field dictionary classification was promoted; five UNCLASSIFIED fields remain unchanged.
- Next: finish the exact export/print mapping and the 64-field Task/Sub-Task field contract, then close FK, validation, provenance and UI/API semantics before publishing ordered target headers.
- No source/schema/database/TEST/Production change; no endpoint/test execution. PMS-SCH-038 remains OPEN and TST-SCH-014 remains NOT_STARTED.


## Session continuation checkpoint — 2026-12-15 (Task/Sub-Task export and print consumer reconciliation)

### A. Starting and ending repository checkpoint
- Authoritative programme branch: `modernization/control-baseline`.
- Starting HEAD verified: `e7eaec931b4e6f1641e97c8ab61b2c83575d684a`.
- Repository default branch remains `main`; it is not the programme control branch.
- Branch inventory verified: `main`, `audit/repository-review`, `modernization/control-baseline`; branch-search pagination returned no additional branches.
- The previously recorded `90f15dd063384acb1289d43a57dd0fdd92e85125` is an ancestor of the starting HEAD; GitHub comparison reports 36 commits ahead and 0 behind.

### B. Work actually performed
- Re-verified repository metadata, all three remote branch names, latest branch commit SHAs/dates and recursive tree inventories.
- Confirmed the control branch contains all six required programme control documents and the active modernization supporting artifacts. main contains only a limited documentation set; audit/repository-review contains the extensive historical audit collection.
- Read MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, SESSION_HANDOFF.md, MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv, and inspected the Task/Sub-Task persistence and target-schema reconciliation audits.
- Continued WP-03 by inspecting Code.gs apiExportScopedDatasetCsv and index.html Project Overview / WBS-Schedule print projections and Task/Sub-Task edit/save UI.
- Parsed the Task/Sub-Task dictionary rows: 64 total (30 Task, 34 Sub-Task), 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE. Five UNCLASSIFIED dictionary fields remain unchanged.
- Confirmed CSV and print/report outputs are distinct source contracts: CSV serializes Project-filtered full source rows with a source-era record-type discriminator; print paths use narrower selected-field projections.

### C. Findings and conclusions
- Canonical Task and Sub-Task export/report contracts must use target entity/field names and typed identity. Current source physical names and record labels are migration evidence only.
- Define complete data export separately from human-readable report/print projections; absence from a print projection does not establish that a persisted field is unnecessary.
- Preserve Project scoping, resource-specific Export authorization, audit attribution and explicit incomplete-source behavior in the target design.
- No new finding, dependency, test or decision ID was created; no existing finding was marked resolved.

### D. Documentation changes in this session
- TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md: append export/print source evidence and target implications.
- WORK_PACKAGE_STATUS.md: append the WP-03 export/print reconciliation checkpoint.
- SESSION_HANDOFF.md: append this exact continuation record.
- MASTER_CONTROL.md and DECISION_LOG.md: no programme-level status or binding decision changed; no update required.
- MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, relationship register, field dictionary and acceptance register: no new row/status change was justified by this tranche; existing findings and test IDs remain in force.

### E. Incomplete work and outstanding matters
- Complete field-by-field type, requiredness, validation and persistence review for all 64 Task/Sub-Task fields.
- Complete API response, UI edit, report, CSV, print, lifecycle and historical-reference mapping.
- Close typed immediate-parent FKs, required Project ownership FK, ancestry derivation, progress input/provenance versus calculated outputs, actual date/duration rules, sequence ownership and assignee identity.
- Reconcile applicable acceptance scenarios and dependencies before publishing ordered canonical headers.
- WP-03 remains AUDITING; Gate 1 remains OPEN. The programme is not ready for implementation or deployment.

### F. Safety and execution status
- No application source, runtime, schema, dictionary, spreadsheet, permission, assignment, TEST or Production resource was changed.
- No endpoint, automated test, migration, deployment or production operation was executed.
- No branches were created, merged or otherwise changed.

### G. Exact next action
Continue WP-03 Pass B in `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`, `CORE_EXECUTION_FIELD_AUDIT.md`, `TARGET_DATABASE_SCHEMA_SOURCE_RECONCILIATION.md`, `FIELD_DICTIONARY_BASELINE.csv` and `WP03_ACCEPTANCE_TRACEABILITY.csv`: finish the 64-field Task/Sub-Task contract against actual writers, readers, validators, typed FK relationships, UI forms, API projections, exports, print reports and lifecycle consumers. Reuse existing findings; add IDs only for genuinely new gaps. Keep all five UNCLASSIFIED fields unchanged. Do not publish ordered target headers or implement until the audit and architecture gates are closed. No TEST mutation or Production action is authorized.

### H. Commit and persistence
Verified persisted on the existing authoritative branch. Commit: `c00f64f06e760a157bf4a20d1d963e6166038fb3`. GitHub read-back confirms this handoff section and the supporting audit/status updates are present. No branch was created or merged.


## Session continuation checkpoint — 2026-12-15 (Task/Sub-Task request-schema and writer validation pass)

### A. Repository starting checkpoint
- Branch: `modernization/control-baseline`.
- Starting HEAD: `cf3db7fea57a093bc269cf562b44cdaaf4334a0f`.
- Re-read the current SESSION_HANDOFF, WORK_PACKAGE_STATUS, Task/Sub-Task audit, CORE_EXECUTION_FIELD_AUDIT, TARGET_DATABASE_SCHEMA_SOURCE_RECONCILIATION, FIELD_DICTIONARY_BASELINE, RELATIONSHIP_REGISTER and WP03 acceptance crosswalk before continuing.

### B. Work performed
- Inspected full Code.gs Task and Sub-Task writer functions, shared normalizer/preservation helper, parent resolver and re-parent safety guard.
- Inspected Security.gs API V2 nested request schemas and nested field validator for both save endpoints.
- Inspected active index.html Task/Sub-Task edit form population and save payload construction.
- Re-parsed FIELD_DICTIONARY_BASELINE.csv using its table-key mapping. Logical Task corresponds to 30 source SUB_ACTIVITIES fields (9 VERIFIED_SOURCE_REVIEW, 21 PARTIAL_EVIDENCE). Logical Sub-Task corresponds to 34 source TASKS fields (8 VERIFIED_SOURCE_REVIEW, 26 PARTIAL_EVIDENCE). Total 64 fields; 17 verified and 47 partial. This corrects the prior checkpoint's per-entity split (7/23 and 10/24); the aggregate count was correct. Five UNCLASSIFIED fields remain unchanged.

### C. Source-backed findings
- Security.gs nested request schemas type-check only enumerated fields and are not complete persisted-field contracts; some persisted/UI fields are outside the enumerated field lists.
- Shared normalizer checks nonblank name, finite non-negative Sequence/quantity/Weight/duration values and progress within 0–100. The inspected child-writer path does not establish strict calendar-date parsing, status enum membership, weight ceilings or child business-code uniqueness.
- Both writers require active Project context, resolve parent and same-Project ancestry, reject archived parents, stamp audit metadata, recalculate project progress and attempt rollback on recalculation failure. Target design must not copy source-era ancestor/discriminator columns.
- Baseline duration is derived from baseline dates only when no explicit nonempty duration is supplied. Target rules for date chronology, inclusive/exclusive duration, manual override and actual-duration derivation remain open.
- Existing PMS-SCH-014 governs core field validation; PMS-SCH-038 governs omitted-versus-explicit-empty updates; PMS-SCH-027/PMS-GOV-004 govern stable assignee identity. No duplicate finding/dependency/test IDs were created.

### D. Documentation updates
- TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md: added source-backed request schema, writer validation and corrected dictionary status breakdown.
- WORK_PACKAGE_STATUS.md: recorded WP-03 pass and correction.
- SESSION_HANDOFF.md: appended this checkpoint.
- No update to MASTER_CONTROL.md or DECISION_LOG.md: programme-level status and binding decisions did not change.
- No register or dictionary row/status changes were justified; existing IDs remain authoritative.

### E. Remaining work
- Complete field-by-field type, requiredness, validation, default, persistence, lifecycle and consumer review for all 64 fields.
- Close Project ownership, canonical immediate-parent FK, generated ID uniqueness, business-code uniqueness, text constraints, numeric precision/units/bounds, date/duration, status, progress provenance and assignee identity semantics.
- Reconcile every field against imports, reports, export, print, historical references and archive/delete guards.
- Reconcile acceptance scenarios and dependencies before ordered canonical target headers.
- WP-03 remains AUDITING; Gate 1 OPEN; no implementation readiness.

### F. Safety
- No application source, schema, database, spreadsheet, permissions, TEST or Production resource changed or was accessed.
- No endpoint, automated test, migration or deployment executed.
- No branch creation, merge or rebase.

### G. Exact next action
Continue the 64-field Task/Sub-Task review from the dictionary rows, starting with identifier/Project/parent/code fields and their actual generation, uniqueness, import and read consumers. Reconcile source facts against existing PMS-SCH-014, PMS-SCH-038, PMS-SCH-027/PMS-GOV-004 and hierarchy findings. Do not promote partial classifications, create duplicate findings, publish target headers, or begin implementation before the applicable audit and architecture gates close. Keep all five UNCLASSIFIED fields unchanged. No TEST mutation or Production action is authorized.

### H. Starting checkpoint verification
This session's documentation writes and resulting commit must be read back from GitHub before claiming persistence.


## Session continuation checkpoint — 2026-12-15 (Task/Sub-Task identity and ownership reconciliation)

### A. Starting repository checkpoint
- Authoritative branch: `modernization/control-baseline`.
- Starting HEAD verified from the branch-specific commits endpoint: `2f5c28cf76ccab52b59f44174709267c19910f36`.
- Programme default branch remains `main`; it is not the authoritative control branch.

### B. Work performed
- Re-read the current Task/Sub-Task audit, WP-03 status, handoff and applicable audit/dependency/relationship/acceptance records.
- Inspected current `Code.gs`, `Database.gs`, `Security.gs` and `index.html` source. Source blobs reviewed: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Database.gs c28b30830499fd75019b2d094eefc797baa9411d; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.
- Traced both child save writers through `saveRecordAndAuditUnderLock_` and `insertRecordWithGeneratedId_`.
- Verified current source ID prefixes/padding, ScriptLock behavior, max-suffix selection, exact candidate collision loop, row read-back, audit append and compensation behavior.
- Reconciled writer-time Project and parent checks against the canonical Task → Activity and Sub-Task → Task target relationships.
- Confirmed source business-code fields are optional and no uniqueness scope/case rule is established by the inspected writer/schema path.

### C. Conclusions
- Target IDs remain typed immutable Task_ID and Sub_Task_ID; do not adopt source-era prefixes or physical field names as target policy. Target prefix/format and historical malformed/duplicate ID handling remain open.
- Keep required typed Project_ID ownership FKs on both target entities and validate/derive ownership from the immediate-parent chain.
- Use only the canonical immediate-parent FK for each execution entity. Do not retain polymorphic parent discriminators or duplicated ancestor columns in the target execution tables.
- Keep business codes optional unless a separately approved workflow requires them. If uniqueness is adopted, define Project/entity scope, normalization and historical collision handling first.
- Reused PMS-SCH-023 / DEP-053, TST-REF-003, PMS-HIE-002/003/005, PMS-SCH-014 and DEP-006/007; no duplicate finding, dependency, test or decision ID was created.

### D. Documentation changes
- Appended section 13 to `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`.
- Appended the WP-03 checkpoint to `WORK_PACKAGE_STATUS.md`.
- Appended this exact checkpoint to `SESSION_HANDOFF.md`.
- No change to MASTER_CONTROL.md or DECISION_LOG.md: no programme-level status or binding architecture decision changed.
- No changes to MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, RELATIONSHIP_REGISTER.csv, FIELD_DICTIONARY_BASELINE.csv or TEST_AND_ACCEPTANCE_REGISTER.csv; existing IDs and classifications remain authoritative.

### E. Remaining work
- Continue the 64-field Task/Sub-Task field contract: table-specific type, requiredness, defaults, text bounds, numeric units/precision/ranges, date/status semantics, progress provenance and actor/lifecycle fields.
- Complete API response, import, UI, report, CSV, print, historical-reference and archive/delete consumer mapping.
- Resolve target ID format, business-code uniqueness policy (if required), Project ownership enforcement and all FK/provenance semantics before publishing ordered canonical headers.
- Reconcile the remaining dependencies and acceptance crosswalk; do not close WP-03 while Gate 1 is open.

### F. Safety and execution status
- No application source, runtime, schema, database, spreadsheet, permission, assignment, TEST or Production resource was changed or accessed.
- No endpoint, test, import, migration, deployment or production operation was executed.
- No branch was created, merged, rebased or force-updated.

### G. Exact next action
Continue WP-03 Pass B with the remaining Task/Sub-Task field-level contract and consumer reconciliation. Prioritize text constraints, numeric unit/precision/bounds, date and status rules, progress inputs/outputs, lifecycle actor semantics, and the remaining read/import/report/export/print consumers. Reuse existing findings; do not create duplicate IDs or promote dictionary statuses without complete evidence. Keep the five UNCLASSIFIED fields unchanged. Do not publish ordered target headers or begin implementation before the applicable audit and architecture gates close. No TEST mutation or Production action is authorized.

### H. Starting checkpoint and source evidence
- Source files reviewed at the starting checkpoint: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Database.gs c28b30830499fd75019b2d094eefc797baa9411d; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.
- Current field status: 64 Task/Sub-Task fields; 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE (Task 9/21; Sub-Task 8/26).
- TST-SCH-014 remains NOT_STARTED; TST-REF-003 remains NOT_STARTED.
- No finding was resolved and no test evidence was created.


## WP-03 continuation checkpoint — Task/Sub-Task text contract and editor parity — 2026-12-15

### A. Starting checkpoint
- Authoritative branch: `modernization/control-baseline`.
- Starting HEAD: `572f8ddd109a29884d0bbbb17c21d257402b90b6`.

### B. Work performed
- Inspected the Task/Sub-Task writer payload normalization and record projections, nested API V2 object schemas, and active execution-child editor markup. Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.
- Compared Name, Code, Description, Unit, Task.Responsible_Person and Sub-Task assignee fields across writer, request schema and UI.
- Confirmed Name is required/string/trimmed; Code is optional/string/trimmed; Description, Unit and Task.Responsible_Person are not enumerated in the nested schemas and have no explicit writer type/length checks.
- Confirmed the active editor has no maxlength constraints, uses a single-line Description input, and overloads one Owner input across two distinct entity identity models.

### C. Conclusions
- Field-specific bounded text and normalization rules remain design requirements; do not invent maximum lengths before the target field contract is approved.
- Keep Code optional unless required by a defined workflow; code pattern/uniqueness remains undecided.
- Keep Unit descriptive unless a controlled catalogue is justified.
- Separate Task descriptive responsibility from Sub-Task typed internal/external assignee identity.
- Reuse PMS-SCH-014 / DEP-042, PMS-SCH-038 / DEP-130 and PMS-GOV-004 / PMS-SCH-027 / DEP-057 / DEP-060. No duplicate finding/dependency/test/decision ID was created.

### D. Documentation changes
- Appended section 14 to `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`.
- Appended the WP-03 checkpoint to `WORK_PACKAGE_STATUS.md`.
- Appended this continuation checkpoint to `SESSION_HANDOFF.md`.
- Corrected the duplicated “Source blobs reviewed” phrase in the previous handoff checkpoint.
- No update to programme-level control/decision records or audit/dependency/relationship/dictionary/acceptance registers was justified.

### E. Remaining work
Continue the remaining 64-field contract with numeric units/precision/ranges, date and status domains, progress input/output provenance, actor/audit semantics, archive lifecycle, and the remaining import/read/API/report/export/print/historical consumers. Reconcile each with existing findings and acceptance scenarios. Keep five UNCLASSIFIED fields unchanged; do not publish ordered canonical headers or begin implementation before audit and architecture gates close.

### F. Safety
No source/runtime/schema/data/spreadsheet/permission/TEST/Production resource changed or was accessed. No endpoint, test, import, migration or deployment was executed.

### G. Exact next action
Continue Task/Sub-Task numeric and date/status field review. Reconcile target units, precision, bounds, optionality, calendar/duration semantics and status catalogues against all writers, progress methods, UI, imports, reports and historical consumers. Reuse PMS-SCH-014 and related existing findings; do not duplicate them.


## WP-03 continuation checkpoint — Task/Sub-Task numeric, progress, date and status review — 2026-12-15

### A. Starting checkpoint
- Authoritative branch: `modernization/control-baseline`.
- Starting HEAD: `191c6a5b27d2f6c5e3908b384997f0a661aae299`.
- Source evidence: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Database.gs c28b30830499fd75019b2d094eefc797baa9411d; ExecutionHierarchyProgress.gs bdbef2dcc8bc5851efb8b0e41fb3203598916a0b; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.

### B. Work performed
- Inspected `normalizeExecutionChildPayload_`, both Task/Sub-Task writers, `resolveExecutionBaselineDuration_`, `calculateDurationDays_`, and the pure `calculateExecutionHierarchyProgress_` engine.
- Reconciled Project Progress_Method behavior, numeric bases, leaf progress, parent roll-ups, baseline/actual duration and status handling against the active editor and nested API request schemas.
- Re-read PMS-SCH-014/016/032, DEP-042/045/081/130 and TST-SCH-011/012/013/014.

### C. Findings / decisions
- Weight semantics are method-specific: relative non-negative coefficients under Approved Activity Weights; 0–100 sibling allocation totaling 100% under Manually Approved WBS Weights; positive Target_Quantity for quantity methods; positive Baseline_Duration for Duration-Based Weighting.
- Quantity-derived actual progress is capped at 100%; missing/invalid calculation bases yield unavailable values. Parent progress is derived from children, while leaf inputs use Reported_* provenance where applicable.
- Current baseline duration derivation is inclusive calendar days and not Project-calendar based; explicit zero is retained. Actual duration is not derived by this child writer. Strict date validation, chronology, precision/range and calendar basis remain unresolved.
- Status defaults to Not Started but unknown non-empty values are not rejected by the child writer. The target must preserve workflow-specific catalogues under DEC-011.
- Null numeric inputs can become zero while empty strings remain blank. The target must explicitly distinguish omitted, null, blank and zero; PMS-SCH-038 governs update omission behavior.
- No new finding, dependency, test or decision ID was created. Existing controls remain open.

### D. Documentation changes
- Appended section 15 to `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`.
- Appended the WP-03 checkpoint to `WORK_PACKAGE_STATUS.md`.
- Appended this continuation checkpoint to `SESSION_HANDOFF.md`.
- No register/dictionary/acceptance status change was justified.

### E. Remaining work
Continue field-level review of progress provenance and actor/audit semantics, numeric precision/magnitude and quantity-unit compatibility, strict date handling, status transition/lifecycle rules, and remaining import/API/report/export/print/historical consumers. Reconcile all results against existing findings and tests; keep five UNCLASSIFIED fields unchanged. Do not publish ordered target headers or implement before the applicable gates close.

### F. Safety
No source/runtime/schema/database/spreadsheet/permission/TEST/Production resource changed or was accessed. No endpoint, test, import, migration or deployment was executed.

### G. Exact next action
Continue Task/Sub-Task progress provenance, actor/audit and lifecycle consumer reconciliation, then complete remaining read/import/report/export/print mappings. Keep WP-03 AUDITING and Gate 1 OPEN.


## WP-03/WP-05 continuation checkpoint — Task/Sub-Task lifecycle audit reason — 2026-12-15

### A. Starting checkpoint
- Authoritative branch: `modernization/control-baseline`.
- Starting HEAD: `6894f778dfb21fc7a77cf45f662ace7cf1044d45`.
- Source evidence: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f.

### B. Work performed
- Reused the existing actor semantics audit and Task/Sub-Task relationship/lifecycle audit rather than repeating their completed source census.
- Re-read `apiArchiveExecutionRecord`, `archiveExecutionChild_`, `saveRecordAndAuditUnderLock_` and `writeAuditLog_`.
- Confirmed the UI sends a prompted reason but the endpoint ignores it; only the generic Archived/Restored description reaches `Audit_Logs.Reason_For_Change`.
- Confirmed existing TST-SEC-013 already covers lifecycle audit actor/reason/before-after evidence and can be strengthened without a duplicate test ID.

### C. Control updates
- Added **PMS-AUD-003** and **DEP-131** for discarded Task/Sub-Task lifecycle reasons.
- Refined **TST-SEC-013** to test required reason validation and exact audit persistence for Archive and Restore.
- Updated **XWP-061** and mapped TST-SEC-013 to Task/Sub-Task Is_Archived, Updated_By and Updated_At rows in `WP03_ACCEPTANCE_TRACEABILITY.csv`.
- Appended section 16 to `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`.
- Updated `WORK_PACKAGE_STATUS.md` and this handoff.
- Existing **PMS-SEC-022 / DEP-112** remain the separate Archive/Restore authorization defect. No duplicate authorization finding or test was created.

### D. Current control totals after this update
- MASTER_AUDIT_REGISTER: 117 findings (11 columns).
- DEPENDENCY_REGISTER: 127 dependencies (7 columns).
- CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER: 64 groups (11 columns).
- TEST_AND_ACCEPTANCE_REGISTER: 89 scenarios; TST-SEC-013 remains NOT_STARTED.
- WP03_ACCEPTANCE_TRACEABILITY: 895 rows; no field classification promoted.
- Five UNCLASSIFIED dictionary fields remain unchanged.

### E. Safety
No application source, schema, dictionary, database, spreadsheet, permission, assignment, TEST or Production resource was changed or accessed. No endpoint, test, import, migration or deployment was executed.

### F. Exact next action
Continue WP-03 Task/Sub-Task actor/provenance and remaining lifecycle/read/import/report/export/print consumer reconciliation. Reuse existing actor, assignee, hierarchy and lifecycle findings. Keep Gate 1 OPEN and do not implement before the audit and architecture gates close.


## WP-03 continuation checkpoint — Task/Sub-Task read API and import boundary — 2026-12-15

### A. Starting checkpoint
- Authoritative branch: `modernization/control-baseline`.
- Starting HEAD: `a28df025ea81e536bbd31441e0be526f5a1da8f1`.
- Source blobs reviewed: Code.gs 0531ce3706fa77fa894a5bec81caea1532874b84; index.html 99db8255043f6a05628e4c6732a2efb227a7a30f; Database.gs c28b30830499fd75019b2d094eefc797baa9411d; Security.gs f84b6c4c27f0cd1170181066627b4fd3a8723eb2.

### B. Work performed
- Re-read `apiGetProjectWbsAndSchedule`, `apiGetGanttAndBaselines` and `apiGetProjectOverviewData`, including child collection filters and response construction.
- Re-read `apiImportDatabaseFromGoogleSheet`, `assertDatabaseImportCoverage_`, `addImportPlanForTab_` and `sanitizeImportedSheetRows_`.
- Confirmed the three read APIs Project-filter active Task/Sub-Task rows but return raw source row objects; they do not provide one canonical typed DTO or derive higher ancestry through the immediate-parent chain.
- Confirmed generic import is Administrator-only, checks matching tab/header coverage, sanitizes formula-like text, snapshots/backs up/replaces rows and attempts rollback, but lacks row-level Task/Sub-Task identity, FK, field-domain and successful-write semantic preflight/read-back.
- Reconciled generic import gaps to existing PMS-MIG-002/DEP-050/XWP-008/TST-REF-003; no duplicate finding/dependency was created.
- Refined TST-SCH-014 for canonical API/read DTO, Project/active scope, immediate-parent integrity and data-export versus print-projection separation.

### C. Documentation changes
- Appended section 17 to `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`.
- Updated `WORK_PACKAGE_STATUS.md` and this handoff.
- Updated `TST-SCH-014` in `TEST_AND_ACCEPTANCE_REGISTER.csv`.
- Appended current authoritative control totals to `MASTER_CONTROL.md` after parsing quoted CSV rows. Totals: 117 audit findings, 127 dependencies, 64 cross-work-package groups, 89 acceptance scenarios; 771 dictionary fields with five UNCLASSIFIED; 895 WP03 traceability rows.
- No dictionary/relationship classification or new finding/dependency/test/decision ID was added.

### D. Remaining work
Continue Task/Sub-Task field provenance and consumer checks: actor and audit snapshot fields, history retention, deletion/reference safeguards, UI/report/export field parity and import mapping. Reconcile each against existing controls. Keep five UNCLASSIFIED dictionary fields unchanged and do not publish ordered target headers before the applicable audit and architecture gates close.

### E. Safety
No application source, schema, database, spreadsheet, permission, assignment, TEST or Production resource was changed or accessed. No endpoint, import, export, print, test, migration or deployment was executed.

### F. Exact next action
Continue actor/audit provenance and historical-reference consumer reconciliation for Task/Sub-Task, then close remaining UI/report/export/print mapping against the field dictionary and acceptance crosswalk. Keep WP-03 AUDITING and Gate 1 OPEN.


## WP-03 continuation checkpoint — Task/Sub-Task actor provenance and lifecycle safeguards — 2026-12-15

### A. Starting checkpoint
- Authoritative branch: `modernization/control-baseline`.
- Starting HEAD: `9baa4c5f1dbcbbe91fed3995fdc95ca4c865f9e8`.

### B. Work performed
- Reused `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md`, the Task/Sub-Task dictionary rows and existing PMS-SCH-028/PMS-GOV-004/PMS-SCH-027 controls.
- Verified Task/Sub-Task writers stamp Created_By/Updated_By from authenticated ctx.email; values can be username-style labels, not necessarily email addresses or User_IDs. Created_By/Created_At are creation-only; Updated_By/Updated_At refresh on save and Archive/Restore. Timestamp strings use spreadsheet timezone.
- Re-read `apiArchiveExecutionRecord` and `apiDeleteWbsRecord`. Confirmed active-child, progress, quality, unified-action, EVM and dependency safeguards; restore validates parent ancestry. Child lifecycle has Archive/Restore but no hard-delete branch.
- Reused PMS-AUD-003/DEP-131 for discarded reason and PMS-SEC-022/DEP-112 for lifecycle authorization; no duplicate issue created.

### C. Documentation changes
- Appended section 14 to `ACTOR_AND_AUDIT_FIELD_SEMANTICS_AUDIT.md`.
- Appended section 18 to `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`.
- Updated `WORK_PACKAGE_STATUS.md` and this handoff.
- No register, test, dictionary or relationship status changed.

### D. Remaining work
Continue remaining Task/Sub-Task historical-reference and consumer parity checks, especially UI edit payloads, lifecycle reason/authorization, API response DTOs, export/print projections and import mapping. Reconcile existing findings; do not duplicate them. Keep five UNCLASSIFIED dictionary fields unchanged.

### E. Safety
No source, schema, database, spreadsheet, permission, assignment, TEST or Production resource was changed or accessed. No endpoint, lifecycle event, test, import, export, migration or deployment was executed.

### F. Exact next action
Perform the final Task/Sub-Task consumer matrix reconciliation: enumerate each of the 64 fields against writer, validator, reader, UI, report/print, export, import and historical-reference consumers; identify remaining PARTIAL_EVIDENCE rows and blockers without promoting classifications prematurely. Keep WP-03 AUDITING and Gate 1 OPEN.


## WP-03 continuation correction — Task/Sub-Task archive reference map — 2026-12-15

Reconciled the archive endpoint's generic child-reference scan against the registered field dictionary and relationship register. Progress_Updates, Quality_Inspections and Quality_NCR contain Activity_ID but no direct Sub_Activity_ID/Task_ID columns; they are not current Task/Sub-Task archive protections. Direct child references are present in Quality_Acceptance and EVM_Earned_Value_Evidence. Schedule dependency archive matching currently uses raw endpoint IDs without typed endpoint discrimination; target validation must use the registered endpoint type+ID. Unified_Actions currently allows WBS_Schedule source references to Activities only, not Task/Sub-Task. Updated Task/Sub-Task audit section 18.2 and added section 19. No new finding/dependency/test ID; existing PMS-HIE/PMS-SCH/PMS-ACT controls remain governing.


## Session checkpoint — 2026-12-15 (branch/control reconciliation and Task/Sub-Task matrix continuation)

### A. Repository checkpoint
- Repository: `ruffledel20-blip/PMS-VRY`.
- Default branch: `main`; this is not the authoritative modernization control branch.
- Complete remote branch inventory verified (one API page; page 2 empty):
  - `audit/repository-review` — `280f04197e8967b16d51897aeeeeeab2e3944c8d`, 2026-12-12T01:05:25Z.
  - `main` — `b66f6c3e8c7a65596de997957c2379d5fcba1172`, 2026-12-12T01:57:01Z.
  - `modernization/control-baseline` — starting HEAD `c15811c8ca348babe0b374a6047ba7db4a696659`, 2026-12-15T08:15:58Z.
- All three recursive Git trees were retrieved without truncation. `audit/repository-review` contains the earlier `docs/audit/` series and source files but not the current control set; `main` contains source files and only `docs/modernization/RELATIONSHIP_REGISTER.csv`; `modernization/control-baseline` contains the complete current `docs/modernization/` control set and supporting audits. No branch governance or branch refs were changed.
- After the WP status correction below, the authoritative branch HEAD became `a7732914c9811a870a0efb90244aba11baf6fdff`. The handoff update is the next sequential commit and must be read back to verify its resulting SHA.

### B. Work performed
- Re-read MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, SESSION_HANDOFF.md and the current master/dependency registers on `modernization/control-baseline`.
- Verified all required control files exist on that branch and inspected supporting field dictionary, relationship register, acceptance register, cross-work-package register, Task/Sub-Task consumer audit and source inventory.
- Reconciled current register counts from the actual CSV files: 117 master findings, 127 component dependencies, 124 relationships, 64 cross-work-package groups, 771 dictionary fields, 89 acceptance scenarios and 895 WP-03 acceptance-traceability rows.
- Confirmed five dictionary fields remain UNCLASSIFIED: System_Settings.Setting_Key, System_Settings.Setting_Value, Quality_NCR.Containment_Status, Quality_NCR.Root_Cause and Quality_NCR.Disposition.
- Re-read the latest Task/Sub-Task audit sections 11–19 and the 64 field dictionary rows. Logical Task maps to the 30-field SUB_ACTIVITIES source evidence set (9 VERIFIED_SOURCE_REVIEW / 21 PARTIAL_EVIDENCE); logical Sub-Task maps to the 34-field TASKS source evidence set (8 VERIFIED_SOURCE_REVIEW / 26 PARTIAL_EVIDENCE). Combined: 17 verified / 47 partial. No dictionary classification was promoted.
- Performed a read-only exact-name occurrence census across Code.gs, Database.gs, Security.gs, ExecutionHierarchyProgress.gs, DatabaseSchemaManifest.gs, Governance.gs, EVM.gs and index.html. This is a lexical locator only; it does not establish writer/reader semantics or complete the required per-field consumer matrix.
- Source blobs inspected:
  - Code.gs: `0531ce3706fa77fa894a5bec81caea1532874b84`
  - Database.gs: `c28b30830499fd75019b2d094eefc797baa9411d`
  - Security.gs: `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`
  - ExecutionHierarchyProgress.gs: `bdbef2dcc8bc5851efb8b0e41fb3203598916a0b`
  - DatabaseSchemaManifest.gs: `39c38170a057ff4df22b498095b140a82f4f58dd`
  - Governance.gs: `08079a638eb55b398ee9de947de6360ba09b8cbf`
  - EVM.gs: `ec161fd25af732afbcd511bc71765d3e142ca431`
  - index.html: `99db8255043f6a05628e4c6732a2efb227a7a30f`

### C. Reconciliation and documentation changes
- Identified stale WP-03 control totals in WORK_PACKAGE_STATUS.md: it stated 116 findings and 126 dependencies while the current registers contain 117 and 127.
- Updated only that current-total statement in WORK_PACKAGE_STATUS.md. The update was committed on the authoritative branch as `a7732914c9811a870a0efb90244aba11baf6fdff`.
- No update to MASTER_CONTROL.md or DECISION_LOG.md was warranted: programme architecture and binding decisions did not change.
- MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, RELATIONSHIP_REGISTER.csv, FIELD_DICTIONARY_BASELINE.csv, TEST_AND_ACCEPTANCE_REGISTER.csv, CROSS_WORK_PACKAGE_DEPENDENCY_REGISTER.csv and WP03_ACCEPTANCE_TRACEABILITY.csv were inspected without modification.
- No new finding, dependency, relationship, acceptance scenario or decision ID was created. Existing findings remain OPEN; all 89 acceptance scenarios remain NOT_STARTED.

### D. Current programme and audit position
- WP-01, WP-02, WP-03, WP-05 and WP-06 remain AUDITING; WP-04 and WP-08 remain NOT_STARTED. WP-07 remains in the state recorded in the current WP table; no work-package closure or gate transition occurred.
- Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED.
- The 64-field Task/Sub-Task contract is not closed. The 47 PARTIAL_EVIDENCE fields still require table-specific evidence and semantic reconciliation across writer, validator, reader, UI, report/print, export, import and historical-reference consumers.
- Five UNCLASSIFIED dictionary fields remain unchanged. Do not infer their types or semantics.
- Existing Task/Sub-Task controls remain governing, including PMS-SCH-014, PMS-SCH-023, PMS-SCH-038, PMS-GOV-004, PMS-SCH-027/028, PMS-AUD-003, PMS-SEC-022, PMS-HIE/PMS-SCH relationship controls and TST-SCH-014 / TST-SEC-013.

### E. Safety and execution status
- Read-only GitHub repository inspection and documentation reconciliation only.
- No application source code, schema, database, spreadsheet, permission rows, assignments, TEST or Production resources were changed or accessed.
- No endpoint, runtime test, automated test, import, export, migration, deployment, production operation, branch creation, merge or rebase was performed.
- No implementation readiness or runtime verification is claimed.

### F. Exact next action
- Continue WP-03 Pass B: complete the semantic 64-field Task/Sub-Task consumer matrix, not another broad source census.
- For each of the 30 Task and 34 Sub-Task fields, reconcile exact table-specific writer, request validator, persistence/read-back, read API, active UI, report/print, CSV export, import/preflight and historical-reference/lifecycle consumers. Record exact source functions and field-specific evidence; distinguish no consumer, derived-only, system-generated and unverified cases.
- Prioritize the 47 PARTIAL_EVIDENCE fields. Start with typed identity/Project ownership/immediate-parent references, then name/code/text, sequence/quantity/weight/unit, date/duration/status, reported-versus-derived progress and assignee identity. Do not use mere token occurrence as proof of behavior.
- Reuse existing findings and acceptance scenarios; create no duplicate IDs. Keep the five UNCLASSIFIED fields unchanged and do not publish ordered target headers or begin implementation until audit and architecture gates close.
- Reconcile each tranche against RELATIONSHIP_REGISTER.csv, WP03_ACCEPTANCE_TRACEABILITY.csv, TEST_AND_ACCEPTANCE_REGISTER.csv and existing PMS-SCH/PMS-HIE/PMS-GOV/PMS-MIG controls. No TEST mutation or Production action is authorized.



### Addendum — WP-03 crosswalk count reconciliation (2026-12-15)
- During final control consistency checks, identified that the current WP-03 status paragraph and XWP-053 repeated a superseded 409 header-only field count, while the latest WP03_ACCEPTANCE_TRACEABILITY_AUDIT.md read-back and the actual crosswalk show 385.
- Reparsed the current 895-row WP03_ACCEPTANCE_TRACEABILITY.csv using quoted-field handling. Confirmed 771 FIELD rows and 124 RELATIONSHIP rows; 385 FIELD rows have semantic_review_status `SCHEMA_HEADER_PARITY_ONLY`.
- Reconciled the current WP-03 status narrative to state that earlier 445/432/409 counts are historical and superseded by 385. Reconciled XWP-053 current evidence from 122 to 124 relationship rows, 893 to 895 crosswalk rows and 409 to 385 header-only field rows. Updated its relationship closure count to 124.
- Recounted relationship semantic links: 123 of 124 have scenario links; Escalations.Owner_Email is the single documented N/A. Of 63 `NO_LITERAL_MATCH` relationships, 62 have semantic scenario links and the same Owner_Email row is N/A.
- The corrected WP-03 status and XWP-053 were read back from GitHub and agree with the crosswalk. No finding/test status or semantic field classification was changed.
- Latest authoritative branch HEAD before this handoff append: `efe4ad62b124e0502d69afc9d4606e2e7606503a`.


## Session continuation — WP-03 Pass B identity and immediate-parent source tranche (2026-12-15)

### A. Checkpoint verification
- Re-verified authoritative branch `modernization/control-baseline` at starting HEAD `ee8c849061de11ade0ca6d7d78e8e276a2425750`.
- Re-read current SESSION_HANDOFF.md, WORK_PACKAGE_STATUS.md, TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md, FIELD_DICTIONARY_BASELINE.csv and RELATIONSHIP_REGISTER.csv before continuing.
- Re-read source blobs on the same branch:
  - Code.gs `0531ce3706fa77fa894a5bec81caea1532874b84`
  - Security.gs `f84b6c4c27f0cd1170181066627b4fd3a8723eb2`
  - Database.gs `c28b30830499fd75019b2d094eefc797baa9411d`
  - DatabaseSchemaManifest.gs `39c38170a057ff4df22b498095b140a82f4f58dd`
  - index.html `99db8255043f6a05628e4c6732a2efb227a7a30f`
  - ExecutionHierarchyProgress.gs `bdbef2dcc8bc5851efb8b0e41fb3203598916a0b`
  - Governance.gs `08079a638eb55b398ee9de947de6360ba09b8cbf`
  - EVM.gs `ec161fd25af732afbcd511bc71765d3e142ca431`
- The field dictionary has 771 data rows and 11 columns. The Task/Sub-Task matrix still has 64 rows: 30 logical Task fields (SUB_ACTIVITIES) and 34 logical Sub-Task fields (TASKS).

### B. Source-level conclusions for the identity tranche
- Reconciled 11 identity/ownership/parent fields: SUB_ACTIVITIES.Sub_Activity_ID, Project_ID, Main_WBS_ID, Activity_ID; TASKS.Task_ID, Project_ID, Parent_Type, Parent_ID, Main_WBS_ID, Activity_ID and Sub_Activity_ID.
- Logical Task ID is currently generated with prefix `SAC` and four-digit padding; logical Sub-Task ID with prefix `TSK` and four-digit padding. Both are generated through `saveRecordAndAuditUnderLock_` → `insertRecordWithGeneratedId_`; updates locate the record by its ID.
- Both writers require Project_ID in the nested request schema and enforce active Project/role context. Updates also verify immutable Project ownership through `assertRecordProjectOwnership_`.
- Task parent is Activity_ID; Module ancestry is derived through `resolveExecutionParent_('ACTIVITY', ...)`.
- Sub-Task writer uses Parent_Type/Parent_ID, requires the resolved type to be `SUB_ACTIVITY` and derives Module/Activity/Task ancestry through `resolveExecutionParent_`. The resolver itself can resolve Module, Activity or Task types, but `apiSaveTask` rejects direct Module/Activity parents.
- The WBS read API returns active child rows filtered by Project_ID/archive flag without validating every returned parent chain. The active UI's tree matching has fallbacks that can display historical direct-parent Sub-Task rows; the editor/save path does not normalize them and cannot safely edit them as current immediate-Task relationships.
- Security nested schemas do not declare the two generated child ID fields as validated fields even though the save endpoints consume them as optional update keys. The Task/Sub-Task request-schema and response-contract details are recorded in audit section 20.
- Database create/update helper verifies identity and intended after-image read-back. This does not establish downstream report/export/import correctness.
- Target remains Project → Module → Activity → Task → Sub-Task. Existing physical table names, source prefixes and discriminator labels are migration evidence only, not target naming or data-model recommendations.

### C. Documentation changes committed
- Updated 11 evidence cells in `FIELD_DICTIONARY_BASELINE.csv` with source-backed writer, validator, generated identity, Project ownership and ancestry evidence. No metadata status was promoted; relevant partial rows remain PARTIAL_EVIDENCE.
- Added section 20 to `TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md`, recording source functions, the 11-field matrix, read API/UI behavior, immediate-parent enforcement and remaining consumers.
- Updated the WP-03 row in `WORK_PACKAGE_STATUS.md` with the identity tranche summary. WP-03 remains AUDITING; Gate 1 remains OPEN.
- No change to MASTER_CONTROL.md or DECISION_LOG.md was warranted. No new finding/dependency/relationship/acceptance ID was created.

### D. Scope and execution safety
- Documentation and read-only source review only.
- No application source was changed. No Apps Script deployment, database, Google Sheet, TEST or Production resource was accessed or mutated.
- No runtime or automated tests, imports, exports, migrations or deployments were run. No data correction or parent reparenting was performed.
- No field status was promoted because report/print, export, import/preflight and all cross-module historical-reference consumers are not yet fully reconciled.

### E. Exact next action
- Continue WP-03 Pass B with the remaining non-identity Task/Sub-Task fields, beginning with business code/name/description and sequence, then unit/quantity/weight. Trace exact writer normalization, requiredness, update omission/preservation behavior, UI fields, read/report/print/export/import consumers and any derived calculations.
- Keep logical Task (SUB_ACTIVITIES) and logical Sub-Task (TASKS) distinct in the audit crosswalk.
- Reconcile field-specific consumers against the dictionary, manifest, relationship register, dependency register and existing acceptance scenarios. Do not use field-name occurrence alone as evidence.
- Do not change the target hierarchy, carry source naming into target design, invent types for the five UNCLASSIFIED fields, promote PARTIAL_EVIDENCE statuses prematurely, or begin implementation before Gate 1 and architecture gates close.
- No TEST mutation or Production action is authorized.



## Session continuation — WP-03 Pass B field behavior tranche (2026-12-15)

### A. Source verification
- Re-read current branch source files Code.gs, Security.gs, ExecutionHierarchyProgress.gs, index.html and DatabaseSchemaManifest.gs.
- Completed source-level review of 16 logical Task/Sub-Task fields: Code, Name, Description, Sequence, Unit, Target_Quantity, Actual_Quantity and Activity_Weight/Task_Weight for each entity.
- Reconciled `normalizeExecutionChildPayload_`, `apiSaveSubActivity`, `apiSaveTask`, nested API request schemas, `calculateExecutionHierarchyProgress_`, active execution-child editor, WBS tree, Project Overview WBS report and `exportHierarchicalWbsTree_`.

### B. Key findings and existing control alignment
- Code is converted to String and trimmed before persistence. Name is checked for non-empty after trimming, but the original untrimmed value is persisted.
- Description and Unit pass through the normalizer without type validation in the reviewed nested endpoint schemas or shared normalizer.
- Sequence, quantity, duration and weight inputs use Number coercion and non-negative finite checks in the shared normalizer; Weight is not capped there. PMS-SCH-014 remains governing for numeric/weight semantics.
- Confirmed the exact PMS-SCH-038 mechanism: both writers construct object literals containing every mapped field even when payload properties are undefined; the normalizer copies own-properties; preserveExecutionFields_ therefore does not preserve omitted fields. Ordinary updates may blank values that were not supplied. The active UI hardcodes Sequence to an empty string. No duplicate finding was created.
- The progress engine uses Target_Quantity as a weighting basis for quantity-based methods; Quantity-Based Accomplishment derives actual progress from Actual_Quantity / Target_Quantity, while Accepted Quantity-Based Accomplishment uses accepted evidence as the actual numerator. Task/ Sub-Task weighting uses Activity_Weight / Task_Weight except in quantity/duration methods.
- The progress engine does not inspect Unit for quantity compatibility. Mixed-unit quantity aggregation requires an explicit business rule and must not be assumed safe.
- WBS tree and print reports show selected name/weight/progress/date/duration/status fields but omit Code, Description, Sequence, Unit and quantities. The editor supplies several of these fields but hardcodes Sequence blank. The full CSV export/import and all report consumers remain open.

### C. Documentation changes
- Updated 16 evidence cells in FIELD_DICTIONARY_BASELINE.csv. All original metadata statuses remain unchanged.
- Added section 21 to TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md.
- Updated the WP-03 row in WORK_PACKAGE_STATUS.md.
- PMS-SCH-014 and PMS-SCH-038 remain the governing findings. No finding/dependency/relationship/acceptance ID was added or resolved.
- No MASTER_CONTROL.md or DECISION_LOG.md change was warranted.

### D. Safety
- Read-only source inspection and documentation updates only.
- No application source, runtime data, database, Google Sheet, TEST or Production resource was changed or accessed.
- No runtime/automated test, import, export, migration or deployment was run.

### E. Exact next action
- Continue WP-03 Pass B with date, duration, status and reported-versus-derived progress fields for both Task and Sub-Task.
- Trace exact request schemas, writer normalization, baseline-duration derivation, field preservation/clearing, progress initialization/provenance, progress engine writes, active UI, read APIs and lifecycle transitions.
- Reuse PMS-SCH-014 and PMS-SCH-038 where applicable; do not duplicate them. Keep all PARTIAL_EVIDENCE statuses unchanged until full consumer coverage is complete.
- After that, finish field-specific CSV export, import/preflight, report/print and historical-reference consumers. Preserve the approved Project → Module → Activity → Task → Sub-Task target hierarchy. No TEST mutation or Production action is authorized.



## Session continuation — WP-03 Pass B date/duration/status/progress provenance tranche (2026-12-15)

### A. Source evidence re-read
- Re-read Code.gs child writers, `normalizeExecutionChildPayload_` and `resolveExecutionBaselineDuration_`; Security.gs nested request schemas and `validateApiV2Request_`; Database.gs `calculateDurationDays_` and `recalculateProjectProgressEngine_`; ExecutionHierarchyProgress.gs `calculateExecutionHierarchyProgress_`; and the active index.html execution-child editor.
- Reviewed 24 dictionary rows across Task and Sub-Task: Baseline_Start_Date, Baseline_Finish_Date, Baseline_Duration, Actual_Start_Date, Actual_Finish_Date, Actual_Duration, Planned_Progress, Actual_Progress, Status, Reported_Planned_Progress, Reported_Actual_Progress and Progress_Input_Initialized.

### B. Verified source behavior
- Date request fields are optional/empty-allowed strings without strict real-date or chronology validation in the child schema/normalizer.
- Explicit Baseline_Duration is accepted without comparison to baseline dates. If absent and both dates exist, duration is derived as inclusive calendar days. Database.gs calculateDurationDays_ returns zero for invalid or reversed date pairs rather than rejecting them.
- Actual_Duration is a separate finite non-negative numeric input; the reviewed child writer does not derive it from actual dates.
- Status is an optional string with no backend enum validation; the active editor's options are Not Started, In Progress, Completed and Delayed. The writer falls back to existing status or Not Started for empty input.
- Planned/Actual progress inputs are finite 0–100 values and are copied into Reported_* fields. Each save sets Progress_Input_Initialized=true. ExecutionHierarchyProgress uses Reported_* when initialized, falling back to the older progress fields only for uninitialized historical rows.
- The active editor sends Actual_Progress but omits Planned_Progress, actual dates and Actual_Duration. Due to the already-recorded PMS-SCH-038 object-literal/own-property issue, an omitted Planned_Progress can be persisted as blank Reported_Planned_Progress while setting Progress_Input_Initialized=true; the engine then sees initialized-but-empty input and returns null rather than falling back. Do not create a duplicate finding.
- WBS tree/print/report consumers display only selected date/progress fields; the full CSV export/import and historical-reference consumer map remains open.

### C. Documentation changes
- Updated 24 evidence cells in FIELD_DICTIONARY_BASELINE.csv; no metadata status was promoted.
- Refined existing PMS-SCH-014 in MASTER_AUDIT_REGISTER.csv with the verified date parsing, duration and status-domain behavior. It remains OPEN / VERIFIED_CURRENT_SOURCE.
- Added section 22 to TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md.
- Updated the WP-03 row in WORK_PACKAGE_STATUS.md. No change to MASTER_CONTROL.md or DECISION_LOG.md was warranted.
- No new finding, dependency, relationship or acceptance ID was created; PMS-SCH-014 and PMS-SCH-038 remain governing.

### D. Safety
- Read-only source inspection and documentation changes only.
- No source code, live data, Google Sheet, TEST or Production resource was changed or accessed. No runtime/automated tests, imports, exports, migrations or deployments were run.

### E. Exact next action
- Continue WP-03 Pass B by tracing the complete consumer surface for the 64 Task/Sub-Task fields: active WBS and Gantt readers, Project Overview report, hierarchical print, module reports, scoped CSV export and whole-database import/preflight.
- Reconcile each field to the exact source function and behavior, including whether it is displayed, omitted, transformed, derived, exported/imported, validated or used as a historical reference. Reuse existing findings and acceptance IDs; no lexical-only evidence.
- After consumer reconciliation, finish the cross-module reference/lifecycle matrix. Keep all PARTIAL_EVIDENCE and UNCLASSIFIED statuses unchanged until their required evidence is complete. No TEST mutation or Production action is authorized.



## Session continuation — WP-03 Pass B read/import, lifecycle-reference and baseline-snapshot reconciliation (2026-12-15)

### A. Checkpoint and documentation reconciliation
- Verified authoritative branch `modernization/control-baseline` at starting HEAD `ee3cb837dd2b04d211ad648720df371303ed1f15`.
- Re-read MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, MASTER_AUDIT_REGISTER.csv, DEPENDENCY_REGISTER.csv, RELATIONSHIP_REGISTER.csv, TEST_AND_ACCEPTANCE_REGISTER.csv and TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md. WORK_PACKAGE_STATUS.md already contained the read-DTO/import and actor/lifecycle-reference tranches and the correction to archive-reference evidence; the prior handoff's section 22 still described these as future work. This append reconciles the handoff to the later authoritative work-package/audit records without repeating those reviews.
- The read-API/import pass is recorded in audit section 17: WBS, Gantt and Project Overview return raw Project-filtered active child rows rather than a canonical typed DTO. The Administrator-only whole-database import checks populated-tab coverage and exact header/order parity, sanitizes formula-like strings, snapshots, backs up and replaces rows with rollback; it does not perform Task/Sub-Task row-level PK/FK/ancestry/type/domain/assignee preflight or semantic read-back. PMS-MIG-002 / DEP-050 / XWP-008 / TST-REF-003 govern this gap.
- Actor/lifecycle evidence is recorded in audit sections 18–19: Created_By/Updated_By are actor snapshots, not Users FKs; direct Task/Sub-Task cross-module references are in Quality_Acceptance and EVM_Earned_Value_Evidence; Progress_Updates, Quality_Inspections and Quality_NCR have Activity references but no direct Task/Sub-Task child columns. Active Sub-Tasks, nonterminal acceptance, non-rejected EVM evidence and active dependency matches block relevant child archive. Restore validates parent ancestry. Existing PMS-AUD-003 / DEP-131 and PMS-SEC-022 / DEP-112 remain separate.

### B. Baseline snapshot source pass completed
- Re-read Code.gs `buildProjectBaselineSnapshotUnderLock_`, `apiGetGanttAndBaselines`, `apiGetProjectControlsInputs`, `buildAppsScriptBaselineSummary_`, `apiGetPortfolioControlsSummary`; Governance.gs `assertChangeApprovalBaselineSnapshot_` and `getApprovedProjectBaselines_`; and index.html `renderInteractiveGantt`.
- Confirmed schemaVersion 3 snapshots contain five Project-filtered schedule arrays plus explicit calendar provenance. Module/Activity/Task/Sub-Task arrays include archived Project-owned rows at capture time; dependency rows are filtered to active dependencies.
- Approval/history validation requires only mainWbs, activities and dependencies and does not validate embedded row Project_ID or require Task/Sub-Task arrays. Project Controls/portfolio baseline diagnostics require only activities, default missing Task/Sub-Task arrays to empty and do not validate schemaVersion or embedded Project ownership.
- Gantt overlay uses one raw-ID-keyed lookup across Module, Activity, Task and Sub-Task snapshots; same-value IDs across entity tables overwrite earlier date entries. The target lookup must use typed (Node_Type, Node_ID) identity.
- Scoped schedule CSV retains raw Snapshot_JSON; the generic import path does not validate snapshot JSON structure or embedded ownership. Existing PMS-SCH-029 / DEP-066 / TST-SCH-004 govern these issues. Audit section 23 and the existing finding/dependency/relationship rows were refined; no new ID or status promotion.

### C. Repository updates and safety
- Updated TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md section 23, WORK_PACKAGE_STATUS.md and this SESSION_HANDOFF.md; refined PMS-SCH-029, DEP-066 and the Project_Baselines.Snapshot_JSON relationship evidence. MASTER_CONTROL.md and DECISION_LOG.md did not require changes; no programme-level status or binding decision changed.
- No application source, runtime data, database, Google Sheet, TEST or Production resource was accessed or changed. No tests, imports, exports, migrations or deployments were run.
- WP-03 remains AUDITING; Gate 1 remains OPEN. The 64 Task/Sub-Task dictionary statuses and five UNCLASSIFIED fields remain unchanged.

### D. Exact next action
- Continue WP-03 Pass B with the typed Schedule_Dependencies cross-module matrix: save writers, typed endpoint resolution, cycle detection, Gantt and dependency-table projections, archive/delete checks, baseline snapshot and scoped export. Reconcile against PMS-SCH-018/019/020/021/023, DEP-048 and TST-SCH-003. Preserve inactive historical edges; do not infer endpoint type from raw IDs or Remarks; keep source-era names as migration evidence only.
- Reuse existing finding, dependency, relationship and acceptance IDs. Do not reopen binding architecture or begin implementation before Gate 1 and architecture closure. No TEST mutation or Production action is authorized.


## Session continuation — WP-03 Pass B typed Schedule_Dependencies source tranche (2026-12-15)

### A. Source files and exact contracts re-read
- Verified starting authoritative branch HEAD `59ad0f18a7c849f979451c6605ae4a5f52f8c92c` on `modernization/control-baseline`.
- Re-read DatabaseSchemaManifest.gs DEPENDENCIES; Code.gs `apiSaveActivity`, `apiSaveExecutionDependency`, `findExecutionScheduleNode_`, `normalizeScheduleDependencyInput_`, `wouldCreateDependencyCycle_`, `buildAppsScriptExecutionCpmSummary_`, `buildAppsScriptCpmSummary_`, `apiSetWbsRecordArchived`, `apiArchiveExecutionRecord` and `apiDeleteWbsRecord`; and index.html Activity/Task/Sub-Task save forms, `renderDependenciesTable` and Gantt dependency projection.
- Current dependency storage has raw predecessor/successor IDs only. Activity and execution-child writers distinguish their rows using Remarks markers, not stored relationship class or typed endpoint fields. The execution writer resolves node type at save time but does not persist it. Activity links are managed by the Activity writer; Task/Sub-Task links are managed through the execution dependency endpoint.
- `findExecutionScheduleNode_` detects cross-table collisions but uses Array.find per table and does not detect same-table duplicate IDs. Cycle detection and CPM edges use raw IDs. The CPM node builder adds Node_Type metadata but its graph map remains keyed by raw ID.
- The active WBS dependency table and Gantt labels omit endpoint node types. Archive blocks matching active edges; hard delete also blocks inactive dependency history. Schedule baseline and CSV consumers preserve raw untyped endpoint rows.

### B. Existing control alignment
- Refined existing **PMS-SCH-018/019/020/023**, **DEP-048** and the Schedule_Dependencies predecessor/successor relationship evidence. **TST-SCH-003** remains NOT_STARTED. No new finding, dependency, relationship or acceptance ID was created; no test status changed.
- Target contract remains one approved Project schedule graph with explicit Relationship_Class and typed endpoint identity. Use typed `(Node_Type, Node_ID)` for resolution, cycle detection, archive/delete, CPM/Gantt, baseline, export and import. Preserve inactive history and the Activity predecessor mirror. Do not infer endpoint type from raw IDs or free-text Remarks.

### C. Repository updates and safety
- Updated TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md section 24, WORK_PACKAGE_STATUS.md and this SESSION_HANDOFF.md; refined the four existing audit findings, DEP-048 and two relationship evidence rows. MASTER_CONTROL.md and DECISION_LOG.md did not require changes; no programme-level status or binding decision changed.
- No source code, runtime data, database, Google Sheet, TEST or Production resource was changed or accessed. No tests, imports, exports, migrations or deployments were run.
- WP-03 remains AUDITING; Gate 1 remains OPEN. No field dictionary status or unclassified field changed.

### D. Exact next action
- Continue WP-03 Pass B by reconciling the Activity predecessor mirror and dependency initialization/backfill lifecycle against all current Activity and execution-graph consumers. Verify the source backfill/deduplication function, how inactive/legacy rows are preserved, and whether the mirror can diverge from Schedule_Dependencies. Reuse PMS-SCH-018/019/020/021/023, DEP-046/047/048/053 and TST-SCH-003; do not create duplicates.
- Then complete remaining relationship-register rows for historical baseline, Quality Acceptance and EVM evidence with typed identity and lifecycle semantics. No implementation before Gate 1 and architecture closure. No TEST mutation or Production action is authorized.


## Session continuation — WP-03 Pass B Activity predecessor mirror and backfill (2026-12-15)

### A. Source evidence
- Verified starting branch HEAD `06fd3ef8bc1a16b6a9da8a38d526e0299db1461b` on `modernization/control-baseline`.
- Re-read Code.gs `apiSaveActivity`, `buildAppsScriptCpmSummary_` and Database.gs `runPMSecurityMigration_` / public wrapper `runPMSecurityMigration`.
- Activity writer persists Activity predecessor mirror fields and synchronizes the Activity-owned Schedule_Dependencies edge; removed owned edges become inactive. CPM reader treats any dependency row for the successor—including inactive rows—as normalized and suppresses fallback to Activity.Predecessor_ID.
- Backfill builds Activity lookup by object assignment (duplicate IDs overwrite), reads dependencyRows once before the loop and does not refresh it after inserts, and deduplicates by Project_ID + raw endpoint pair only. It does not validate relationship marker/typed identity, exclude archived endpoints or strictly validate Dependency_Type/lag; malformed lag can become zero through Number(value) || 0. Duplicate Activity rows may produce repeated backfill inserts.
- `runPMSecurityMigration` is a mutating migration wrapper that creates a backup and applies schema/permission migration work. It was inspected only and not executed.

### B. Documentation and control alignment
- Refined PMS-SCH-015 and PMS-SCH-021, DEP-049, the Activity predecessor relationship entry, SCHEDULE_DEPENDENCY_GRAPH_CONTRACT_AUDIT.md and TST-SCH-003 migration test detail. Added audit section 25 and updated WORK_PACKAGE_STATUS.md and SESSION_HANDOFF.md. No new finding/dependency/relationship/acceptance ID was created; no status changed.
- No code, spreadsheet, runtime data, TEST or Production resource was changed or accessed. No migration, import, export or test was run.
- WP-03 remains AUDITING; Gate 1 remains OPEN.

### C. Exact next action
- Continue WP-03 Pass B with EVM source-array provenance under PMS-SCH-022 / TST-REF-012. Trace each EVM source array from writer through validator, persisted JSON, baseline/period readers, approval and report/export consumers; distinguish source IDs from display labels and historical snapshots. Do not infer array membership or identity from labels, and preserve invalid/ambiguous historical evidence for review.
- Reuse existing IDs and do not repeat completed dependency or baseline audits. No implementation before Gate 1 and architecture closure. No TEST mutation or Production action is authorized.


## Session continuation — checkpoint correction and next WP-03 action (2026-12-15)

### EVM provenance status correction
- The EVM source-array audit is already complete as a static source review in `EVM_AND_PMO_REPORTING_AUDIT.md` section 19 (2026-12-14), with section 19.5 clarifying EVM CSV export resource scope (2026-12-15). It traces both immutable arrays from `apiCalculateEvmPeriod` through scoped source validation, persisted JSON, `buildLatestApprovedEvmPeriodForProject_`, Project Controls, `apiGetEvmProjectData`, EVM CSV export and generic import. Do not repeat this census without contradictory source evidence.
- The source audit does **not** mean provenance validation is implemented: the latest reader still validates only the EV array container, ignores the Actual Cost array, and resolves neither array member-by-member. This remains PMS-SCH-022 / DEP-052 / XWP-010/XWP-011. TST-REF-012 remains NOT_STARTED; no live EVM rows were inspected and no historical snapshot was regenerated or changed.

### Current Task/Sub-Task field contract checkpoint
- Current 64-field dictionary status is unchanged: 17 VERIFIED_SOURCE_REVIEW and 47 PARTIAL_EVIDENCE (Task 9 verified / 21 partial; Sub-Task 8 verified / 26 partial). The recent source tranches cover identity/parent, text, numeric, quantity, date/duration, status/progress, read DTO/import, actor/lifecycle, baseline snapshot, typed dependency, Activity mirror and backfill behavior. No metadata status was promoted.
- The next exact action is to close the 47 partial field contracts against the canonical hierarchy. For every field, distinguish typed FK, derived ancestry, actor/time snapshot, scalar input, derived output or lifecycle state; establish proposed target type, requiredness, nullability, default, validation, persistence, reader, UI, report/export and import behavior. Do not carry source-era physical names, hierarchy aliases, duplicate ancestor fields or Remarks-based relationship semantics into the target. Keep the five UNCLASSIFIED dictionary fields unchanged pending evidence.

### Safety and gates
- Latest verified branch HEAD before this checkpoint correction: `7121b48d67b6cc40694126f51ced8edc42800d59`.
- WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED. All 89 acceptance scenarios remain NOT_STARTED. No application source, schema, database, Google Sheet, TEST or Production resource was changed or accessed. No tests, imports, exports, migrations or deployments were run.
- MASTER_CONTROL.md and DECISION_LOG.md do not require changes: no programme-level status or binding decision changed. No new finding, dependency, relationship or acceptance ID was created.


## Session continuation — WP-03 Pass B identity and parent-field target classification (2026-12-15)

### A. Verified starting checkpoint
- Authoritative branch: `modernization/control-baseline`; starting HEAD: `9db277d8d43ff022c417f860cdf65883af0c2025`.
- Reverified the full remote branch list (three branches), default branch (`main`), commit dates and recursive tree inventories. The authoritative six-document control set and supporting modernization artifacts are present on this branch; neither `main` nor `audit/repository-review` contains that control set.
- Read MASTER_CONTROL.md, DECISION_LOG.md, WORK_PACKAGE_STATUS.md, SESSION_HANDOFF.md, MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv. Rechecked the Task/Sub-Task field dictionary and consumer audit required by the current handoff.
- Latest recorded next action was closure of 47 PARTIAL_EVIDENCE Task/Sub-Task field contracts. The EVM source-array census is already complete; do not repeat it. The member-level validator remains open under PMS-SCH-022 / DEP-052 / XWP-010/XWP-011 / TST-REF-012.

### B. Work performed
- Converted the already source-recorded identity/parent evidence into a proposed canonical target classification in TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md section 27.
- Mapped source Sub_Activities identity to canonical Tasks.Task_ID and source Tasks identity to canonical Sub_Tasks.Sub_Task_ID, retaining distinct typed identity spaces and leaving target ID format/collision policy unresolved.
- Recommended required Project_ID scope FKs, Tasks.Activity_ID and Sub_Tasks.Task_ID as the sole typed immediate-parent FKs, and derivation of higher ancestry by traversal. Recommended removing source Parent_Type/Parent_ID and duplicated ancestor fields from the target contract, with explicit migration exceptions for ambiguous historical rows.
- This is design classification only; no schema decision, implementation, migration or test was performed.

### C. Documentation updates
- Updated TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md (section 27), WORK_PACKAGE_STATUS.md and this SESSION_HANDOFF.md.
- MASTER_CONTROL.md and DECISION_LOG.md were inspected; no programme-level status or binding decision changed, so neither required modification.
- MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv were inspected; no new finding/dependency was justified. Existing IDs remain in force. No relationship or acceptance IDs were added. The 47 PARTIAL_EVIDENCE statuses and five UNCLASSIFIED fields remain unchanged.

### D. Safety and verification
- Read-only GitHub repository inspection followed by documentation-only commits on the existing authoritative branch.
- No application source, runtime database, Google Sheet, TEST or Production resource was changed or accessed. No tests, imports, exports, migrations or deployments were run. No branch was created, merged or deleted.
- Before commit, the proposed changes were limited to the three named documentation files; unrelated files and branches were not targeted.

### E. Current status and exact next action
- WP-03 remains AUDITING; Gate 1 remains OPEN. WP-01/02/05/06 remain AUDITING; WP-04/08 NOT_STARTED; WP-07 AUDITING. All acceptance scenarios remain NOT_STARTED.
- Continue WP-03 Pass B by classifying the remaining Task/Sub-Task scalar and operational fields in coherent groups: business/display text and sequence; assignee identity; quantities/weights; date/duration; progress/status; generated actor/time and lifecycle fields. For each, specify canonical field name, type, requiredness/nullability/default, validation, persistence, consumer and import/export contract. Reuse PMS-SCH-014/016/027/028/032/038, PMS-GOV-004/011 and existing dependency/test IDs. Do not infer business rules or promote dictionary status without complete evidence. Keep the five UNCLASSIFIED fields unchanged.
- After field groups, complete cross-module reference/lifecycle and acceptance traceability. Do not repeat the completed typed schedule graph, Activity mirror/backfill or EVM source-array census absent contradictory source changes. No implementation before Gate 1 and architecture/design closure; no TEST mutation or Production action is authorized.


## Session continuation — WP-03 Pass B scalar/operational field contract (2026-12-15)

### A. Work completed after section 27
- Re-read current Code.gs Task/ Sub-Task writers, normalizer, preservation helper, baseline-duration resolver, WBS/Gantt read endpoints and archive/restore endpoint; Security.gs nested request schemas; index.html active execution-child editor and save payload; ExecutionHierarchyProgress.gs pure progress calculator; and the complete Task/Sub-Task field dictionary.
- Added section 28 to TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md with proposed target contracts for scalar and operational field groups: code/name/description, sequence/unit, assignee identity, quantities/weights, baseline/actual dates and durations, reported/calculated progress, progress provenance selector, status, generated actor/time and archive lifecycle.
- Confirmed both write endpoints still materialize undefined mapped values as own-properties before preserveExecutionFields_ runs. This is the already-registered PMS-SCH-038 / DEP-130 defect, not a new finding. Confirmed UI omissions for planned progress, actual dates/duration and Sequence blank submission; assignee User_ID omission remains separately governed by PMS-SCH-027/PMS-GOV-004/PMS-GOV-011.
- Confirmed Security nested schemas type-check many optional values but do not enforce real dates/chronology or a backend status domain. The progress engine distinguishes reported input from derived hierarchy progress and applies quantity/weighting rules by selected Project Progress_Method.

### B. Important design boundaries
- Do not treat free-text assignee labels/emails as User foreign keys. Internal Users and explicitly typed external contacts must be distinguished; historical free text is not auto-converted.
- Do not assume code uniqueness, integer-only Sequence, default units, a fixed status domain, date chronology policy, duration unit, maximum precision/length or automatic actual-date derivation without approved evidence.
- Keep reported progress, accepted-quantity evidence and derived hierarchy outputs separate. Replace the source boolean progress selector with an explicit target provenance contract rather than carrying an unexplained implementation flag.
- Full report/export/import consumer mapping is still open. No field dictionary status has been promoted; 47 PARTIAL_EVIDENCE and five UNCLASSIFIED remain unchanged.

### C. Documentation and control records
- Updated TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md section 28, WORK_PACKAGE_STATUS.md and this SESSION_HANDOFF.md.
- MASTER_AUDIT_REGISTER.csv and DEPENDENCY_REGISTER.csv were rechecked. Existing PMS-SCH-027/PMS-SCH-038/PMS-GOV-004/PMS-GOV-011/PMS-AUD-003, DEP-130 and TST-SCH-014 already govern the identified issues; no duplicate finding/dependency/test ID was created and no register row needed a status change.
- MASTER_CONTROL.md and DECISION_LOG.md remain unchanged: no programme-level status or binding decision changed.

### D. Safety
- Static source and documentation review only. No source code, runtime database, Google Sheet, TEST or Production resource changed or was accessed. No tests, imports, exports, migrations or deployments were run. No branch or merge action was performed.

### E. Exact next action
- Continue WP-03 Pass B with field-by-field report/export/import consumer closure for the 64 Task/Sub-Task fields. Reconcile every field to all scoped readers, reports, snapshots, CSV exports, generic import mappings, validation and lifecycle/reference protections. Prioritize whether source-only and duplicated fields can be derived or removed from the target without losing provenance or downstream contract behavior.
- Then close remaining target schema type/nullability/default/validation and historical migration exception rules; update the dictionary only when each field has complete evidence. Preserve five UNCLASSIFIED fields until evidence supports classification.
- WP-03 remains AUDITING; Gate 1 OPEN; all 89 acceptance scenarios NOT_STARTED. Do not start implementation, tests, TEST mutation or Production action without the required gate closure and authorization. Do not repeat the completed typed dependency graph, Activity mirror/backfill or EVM source-array census absent contradictory evidence.


## Session continuation — WP-03 Pass B reporting/export/import boundary (2026-12-15)

### A. Additional source work
- Performed a lexical field-reference inventory across all 15 application source files and inspected the relevant read, report, export and import endpoint bodies.
- Confirmed `apiGetProjectWbsAndSchedule` and `apiGetGanttAndBaselines` return active Project-filtered hierarchy row objects, not a separately versioned canonical Task/Sub-Task DTO.
- Confirmed schedule CSV export reads all configured schedule tables, filters rows by Project_ID, copies full source row properties and serializes a union of keys. It does not map to the target schema or type entity references.
- Confirmed generic database import enforces exact source/destination headers and order, sanitizes cell rows, snapshots and backs up the target, then replaces whole matching tabs with rollback on exception. It does not provide semantic typed-FK, parent-chain or canonical migration validation.
- Reconfirmed the active execution-child editor omits fields needed for complete updates and hardcodes Sequence blank. This is governed by existing PMS-SCH-027/PMS-SCH-038 and related controls.

### B. Documentation updates
- Added section 29 to TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md and updated WORK_PACKAGE_STATUS.md and this SESSION_HANDOFF.md.
- Reused existing schema-authority, export/import, field-preservation and assignee findings/dependencies. No duplicate finding, dependency, relationship or acceptance ID was created. No register status was changed.
- MASTER_CONTROL.md and DECISION_LOG.md remain unchanged because no programme-level status or binding decision changed.

### C. Exact next action
- Continue the remaining cross-module field-consumer reconciliation, focusing on baseline snapshot capture/overlay, PMO and Project Controls summaries, quality acceptance/EVM evidence, governance/change-set references, print output and all import/export paths. Existing completed EVM source-array census is not to be repeated; inspect only the specific Task/Sub-Task field consumption and typed-reference impact not already covered.
- Then reconcile each field to its final target persisted/input/output/snapshot/lifecycle classification and update the field dictionary only when evidence is complete. Preserve all 47 PARTIAL_EVIDENCE and five UNCLASSIFIED statuses until closure.
- WP-03 remains AUDITING; Gate 1 OPEN; all 89 acceptance scenarios NOT_STARTED. No implementation, test execution, TEST mutation or Production action is authorized.


## Session continuation — WP-03 Pass B quality/EVM/lifecycle consumer reconciliation (2026-12-15)

### A. Work completed
- Inspected Governance.gs Quality Acceptance writer, EVM.gs execution-reference validators and submit/review paths, Code.gs reparent/archive reference guards, Database.gs acceptance-to-progress integration and index.html WBS/progress/hierarchical schedule print projections.
- Confirmed Quality Acceptance targets one Activity, Task or Sub-Task and checks Project ownership, ancestry, active lifecycle and leaf eligibility in accepted-quantity mode. Current source stores redundant multi-column/typed-node identity fields; target should use one typed execution reference and derive ancestry.
- Confirmed EVM evidence validates entity-specific Task/Sub-Task references, same-Project ancestry and active state at submission and revalidates at review; accepted source links must match the same typed execution reference. This does not reopen the completed EVM source-array audit.
- Reconfirmed Progress_Updates, Quality_Inspections and Quality_NCR do not have direct Task/Sub-Task ID columns; scans against absent fields do not prove reference protection. Direct child references exist in Quality_Acceptance and EVM_Earned_Value_Evidence. Archive/reparent/delete protection needs an exhaustive typed-reference registry.
- Reviewed UI report projections: hierarchy/progress print and schedule tree are partial DTOs, not full persistence/export contracts.

### B. Documentation
- Added section 30 to TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md and updated WORK_PACKAGE_STATUS.md and this SESSION_HANDOFF.md.
- Reused existing typed schedule, quality/EVM reference, lifecycle, archive/reparent and acceptance controls; no new IDs or status promotions.

### C. Exact next action
- Finish the remaining field-level consumer closure for Project Controls/PMO, baseline snapshots, governance references, and print/export DTOs, while preserving completed source audits. Produce the consolidated field-to-consumer matrix and identify every target typed reference, derived projection and lifecycle blocker.
- Then close the remaining 47 partial dictionary field contracts and five unclassified items only where evidence supports it. No dictionary status promotion from this tranche.
- WP-03 remains AUDITING; Gate 1 OPEN; all 89 acceptance scenarios NOT_STARTED. No implementation, tests, TEST mutation or Production action authorized.


## Session continuation — WP-03 Pass B Project Controls/portfolio and baseline target projection (2026-12-15)

### A. Work completed
- Inspected Project Controls and portfolio summary endpoint bodies. Neither directly projects Task/Sub-Task scalar fields; Project Controls consumes the hierarchy indirectly through the execution CPM summary.
- Reviewed execution CPM node projection: target CPM DTO requires entity-type + ID composite identity, typed immediate-parent references, stable node name and consistent duration/calendar semantics. Do not assume raw IDs are globally unique across entity tables.
- Reconciled baseline comparison target projection only. The baseline source-array census is already complete and was not repeated. Target snapshot DTO still requires versioned typed identity and collision-safe entity matching.
- Inspected ChangeSet.gs; no direct Task/Sub-Task field identifiers were found. Compatibility with the eventual target schema and typed reference registry remains a pre-implementation check.
- Added consolidated consumer matrix in section 31 of TASK_SUB_TASK_CONSUMER_AND_PERSISTENCE_AUDIT.md.

### B. Exact next action
- Consolidate all 64 Task/Sub-Task dictionary rows into a field-to-consumer matrix with explicit evidence status per reader, writer, UI, CPM, baseline, quality, EVM, print, export and import path. Identify remaining fields for which source evidence is incomplete; do not mark them complete merely because they appear in a broad record object or lexical scan.
- Resolve remaining target nullability/default/date/calendar/sequence/status/assignment rules from approved decisions or explicit business-owner approval. Do not invent them. Preserve 47 PARTIAL_EVIDENCE and five UNCLASSIFIED fields until complete.
- Update relevant supporting audits and existing register rows only where new source evidence changes a finding; do not create duplicates. WP-03 remains AUDITING; Gate 1 OPEN; all acceptance scenarios NOT_STARTED. No implementation or TEST/Production action is authorized.


---

## LATEST CONTINUATION CHECKPOINT — physical contract and synthetic persistence adapter — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this handoff refresh:** `77c7626d81939fb7ab0b997b99f755af19aed34f`  
**Prior verified code checkpoint:** `8f934dd88ee60a2b491216e316cbb73eed2c1ac6`

### Live checkpoint
- Re-read the latest target-first continuation override, core domain contract, decision log, work-package status and source consumers.
- Confirmed the branch still contains the prior pure-domain kernel and 17-test suite. The current branch head before this tranche was `ff235c67664839e7b3a88be6cefb35dc417a27b1`; the new commits below are the only changes made in this tranche.
- The continuation prompt contains older historical checkpoint instructions below its top target-first override. Follow the top override and this latest handoff; do not revive the superseded TEST/DEVELOP prerequisite for design work.

### New design and code
- `ab80d4b0ba1880704cf548297359a56c218048f8` — added `CORE_EXECUTION_PHYSICAL_CONTRACT.md`.
- `0336606340e56c8b1f14081dd1c53dd3a234f5d8` — added `CORE_EXECUTION_PERSISTENCE_ADAPTER.md`.
- `cb6c083a65b945079a00cb4787989173fb0b7fb3` — added `CoreExecutionRepository.gs`, a pure in-memory reference adapter.
- `9ca65b0b2b78cf447d32f1311c7711c2a85794ac` — added `tests/core_execution_repository.test.js`.
- `8f934dd88ee60a2b491216e316cbb73eed2c1ac6` — corrected staged duplicate checking to inspect the staged entity collection.
- `9c938c473d0432fd14a70828679ae04e7f8a4728` — expanded the adapter document with exact server/UI consumer locations.
- `77c7626d81939fb7ab0b997b99f755af19aed34f` — updated this status checkpoint in `WORK_PACKAGE_STATUS.md`.

### Physical and relationship contract
- Defined typed opaque string identities for the five hierarchy entities, immutable IDs, same-Project ancestry, immediate-parent references, lifecycle candidate and proposed optimistic concurrency token.
- Defined the proposed natural grant key `(Assignment_ID, Resource_Key, Action_Key)`, strict boolean `Is_Allowed`, exact Assignment → User/Project scope and fail-closed duplicate/missing grant behavior.
- Explicitly left physical storage types, lifecycle representation, Assignment lifecycle field, persisted Project_ID decision, Record_Version field approval, ID generator, physical table names, exact applicability and migration mapping OPEN. No canonical schema manifest or live sheet headers were created.

### Adapter and source integration findings
- The in-memory reference adapter implements typed get/list/create/update/archive/restore, whole-hierarchy validation, immutable identity/parent/scope, version compare, completed-request replay, request-key mismatch rejection and staged commit with deterministic failure injection.
- Exact current source consumers are recorded in `CORE_EXECUTION_PERSISTENCE_ADAPTER.md`: `apiCreateProject` and `apiUpdateProject`; role-derived context construction and permission helpers; Sheets insert/update helpers; and the Project Register form/RPC handler.
- Project creation's existing automatic creator Assignment insert and compensating delete are specifically identified for replacement by two explicit operations. The target Project create must not create an Assignment or grant as a side effect.
- The future Sheets adapter must use a lock, re-read/revalidate after lock, journal before multi-range writes, compare after-images before compensation and verify restored before-images. LockService is not a transaction. Existing DEC-012 request/journal infrastructure must be integrated rather than duplicated.

### Test evidence
- Executed the committed `tests/core_execution_repository.test.js` source in an isolated V8 harness with test/assert shims: **10/10 passed**.
- Re-executed the committed `tests/core_execution_domain.test.js` source in the same harness: **17/17 passed**.
- These were isolated V8 harness runs, not native Node.js, Apps Script runtime, Sheets concurrency, UI, migration or registered acceptance tests. The test double's staged commit is not proof of Google Sheets transaction behavior.

### Programme status and non-actions
- WP-03 remains AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.
- No physical schema or grant set is approved. No production Sheets adapter or service facade is integrated. No application source endpoint, Security resolver, UI, spreadsheet, Script Property, trigger, TEST, DEVELOP or Production resource was changed or accessed.
- No migration, import/export, grant seeding, deployment or live operation occurred. Zero additional operating cost, historical ID preservation, no silent corrections, TEST-before-Production and explicit Production authorization remain binding.

### Exact next action
Implement a pure service facade over the repository interface and domain kernel. Actor identity must come from an injected server-only resolver; every request must resolve active Assignment_ID and explicit Resource_Key/Action_Key grant at operation time; Project creation must be trusted-Administrator-only; role labels must not grant access. Add synthetic tests for authorized/denied create/read/update/archive/restore, cross-Project denial and idempotent retries. Keep this facade disconnected from current Apps Script endpoints until physical field decisions and DEC-012 request/journal integration are approved.


### Continuation prompt refresh
- `f8cf6873970ace6ab0bb0999ca46742bda8b8039` — updated the top target-first override in `NEXT_SESSION_CONTINUATION_PROMPT.md` to record the physical-contract/adapter evidence and make the pure service facade the next action. The older historical instructions remain below as historical context and are superseded by the top override and this handoff.
- **Branch HEAD before this handoff refresh:** `f8cf6873970ace6ab0bb0999ca46742bda8b8039`.


---

## LATEST CONTINUATION CHECKPOINT — Assignment-scoped pure service facade — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this handoff refresh:** `0652e74dd2ddfe1e11a750e22b4f578980fbbae9`

### New work since the physical adapter checkpoint
- `d53c051929068efee1ee68df3a6eadd185d6115d` — added `CoreExecutionService.gs`, a pure service facade over the domain kernel and repository interface.
- `1d2e05c473ee15f595f24b5bf67fcc45164f8ed5` — added 11 initial service tests.
- `3509874936d68b626125136ce495d47d64a58784` and `5b26bbe5581a87120fc8f716c48a14ad67fd29c0` — hardened service fail-closed action applicability/authentication ordering and expanded the synthetic test suite.
- `ca3b355f614c31c138c56d4fa6a2c813f9b03d7d` and `73a3855c1a6ef6640bbd2ed53b8b6cc84990432f` — corrected the service test fixtures and source after the first harness run.
- `2faaf50208d7db809eea931ebc1508e6ed86c01a` — enforced resource/action applicability for all service operations.
- `d7f4192ec12e13c155ee3f499b8692ea3f7b5637` — added `CORE_EXECUTION_SERVICE_CONTRACT.md`.
- `9cdb7067222b26e96e991544b807c4e576d2aeb1` — linked the service facade into the persistence adapter design.
- `0652e74dd2ddfe1e11a750e22b4f578980fbbae9` — recorded the service-facade evidence in `WORK_PACKAGE_STATUS.md`.

### Service boundary
- Server-only dependencies are mandatory: authenticated actor resolver, assignment provider, grant provider, governed resource/action applicability provider and repository.
- The facade resolves actor identity for every operation, requires authenticated User_ID, derives the audit actor from that server context and ignores any browser-supplied actor ID.
- Non-Administrator operations require exactly one matching active Assignment_ID and one explicit true grant for canonical resource/action. Duplicate/ambiguous evidence denies. The applicability provider is mandatory and fails closed.
- Project creation is trusted-Administrator-only and does not create a Project Assignment or grant. Read/list, create, update, archive and restore have distinct authorization actions. Archive and Restore are not aliases for Edit.
- The service remains disconnected from current Apps Script endpoints and does not itself read Sheets, authentication sessions, Script Properties or live grants.

### Test evidence
- `tests/core_execution_service.test.js`: **13/13 passed** in an isolated V8 harness with test/assert shims.
- `tests/core_execution_repository.test.js`: **10/10 passed** in an isolated V8 harness.
- `tests/core_execution_domain.test.js`: **17/17 passed** in an isolated V8 harness.
- These are not native Node, Apps Script, Sheets concurrency, UI, migration or registered programme acceptance tests. The in-memory repository is not proof of Sheets atomicity.

### Programme status and non-actions
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependency groups OPEN.
- No canonical physical schema, runtime Sheets adapter or grant seed is approved. No current API endpoint, Security.gs resolver, UI, live spreadsheet, permission data, TEST/DEVELOP/Production resource, Script Property or trigger was changed or accessed.
- No migration, import/export, deployment or live operation occurred.

### Exact next action
Close the DEC-012 request/idempotency/write-journal mapping against the existing API Request Ledger and Change Set Journal, then design and test a Google Sheets adapter against an injected fake Sheets port. Keep the adapter disconnected from any configured spreadsheet and do not create physical headers until the schema contract is approved.


### Continuation prompt and final verification refresh
- `f0165ea74c1d426d800783153e8451ed86dc3353` — updated the top target-first continuation override to record the completed pure service facade and set the next action to DEC-012 request/journal mapping plus a fake-port Sheets adapter.
- Re-executed all three committed test files from the current branch in one isolated V8 harness: domain **17/17**, repository **10/10**, service **13/13**. No failures. This remains a shimmed V8 run, not native Node or Apps Script.
- **Branch HEAD before this handoff refresh:** `f0165ea74c1d426d800783153e8451ed86dc3353`.


---

## LATEST CONTINUATION CHECKPOINT — DEC-012 mapping and injected-port recovery prototype — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this handoff refresh:** `aa40dc8445eeb80f709df3a79993e9f6f28f79d4`

### Live repository verification
- Re-read the top user-directed target-first override, current handoff/status, decision log, target blueprint, physical contract and adapter design.
- Verified the complete remote branch list: `modernization/control-baseline`, `main`, `audit/repository-review`. Current non-authoritative heads remain `main` `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9` and `audit/repository-review` `280f04197e8967b16d51897aeeeeeab2e3944c8d`.
- Authoritative branch head at start was `42c459c66df90b1975ec877c13564ee1fd8aeb08`; all changes in this tranche were committed only to the authoritative branch.

### DEC-012 mapping
- `0b7471a6f07bf45ab2434d5d07b420baf9efd5a3` — added `CORE_EXECUTION_REQUEST_AND_JOURNAL_CONTRACT.md`.
- Mapped API Request Ledger (13 fields; endpoint idempotency/replay) separately from Change Set Journal (17 fields; approved Change Request transaction journal).
- Verified the current API request state machine: IN_PROGRESS reservation, COMPLETED replay, INDETERMINATE uncertain outcome, RESET_INVALIDATED after reset; same actor/endpoint/Project/key scope; canonical payload fingerprint; current 90-day retention, cleanup and expired-row reuse behavior.
- Verified Change Set Prepared journal, same-Project approved Change Request binding, read-back, reverse-order guarded compensation and Administrator reconciliation.
- Confirmed `apiApplyApprovedChangeSet` is not in the current durable idempotency endpoint allowlist and uses its own Change Set journal.
- The generic Core Execution single-record operation evidence has no existing exact ledger. A separate logical operation-journal candidate is documented but is not a physical schema approval and must not reuse Change_Set_Journal.

### Injected-port adapter prototype
- `ce2eec5f11fb3222f2c0c5307d8d7cefe7463a4f` — added `CoreExecutionSheetsAdapter.gs`, an injected-port mutation coordinator with no Apps Script globals.
- `abd7f8aeb2a242f82e2991ef43468cd4c7902388` — added `tests/core_execution_sheets_adapter.test.js`.
- `5e18444def3ddac3cdae3815bdd9be9b64045499` / `6d9118341ff29e0003f0a9a5c1eb3e60dce248b4` — corrected ambiguous write-response handling and test scenarios.
- `b7be4cf8cba315f0256809ebe8218ee85d26c13b` / `99d3826331aa47dfd8cc798f378e2fa7ba66ebda` — added full hierarchy pre-write validation and corresponding test.
- `d23bf420887f24f13f466f8e574b136e68abeade` — added exact read-back handling for ambiguous request/journal state transitions and passed canonical resource key to the locked authorization provider.
- `4968aafddcee4ee7b05ae429c2647bbc72287aa2` — added post-write full-hierarchy validation.
- `3c155cfa2274c6a5f3a61a76326a4790802900fe` — added `CORE_EXECUTION_SHEETS_PORT_ADAPTER.md`.
- `aa40dc8445eeb80f709df3a79993e9f6f28f79d4` — recorded the tranche in `WORK_PACKAGE_STATUS.md`.

### Adapter behavior and test evidence
- The port prototype acquires/releases an injected lock, reauthorizes under lock, enforces request fingerprint/replay state, writes and verifies a request reservation, writes and verifies a PREPARED operation record, checks full hierarchy integrity and exact before-image/version, validates staged and persisted hierarchy, performs compare-and-set, verifies after-image, appends/read-backs audit, commits operation evidence, then completes the request.
- On uncertain failure it compensates only if the current row exactly matches the attempted after-image, verifies the restored before-image, attempts rollback audit, records ROLLED_BACK/ROLLBACK_FAILED and keeps the request INDETERMINATE.
- The fake port is in-memory. The adapter is not yet the complete CoreExecutionRepository interface and is not composed with the service facade. It is not a real Sheets adapter.
- All committed synthetic suites passed in an isolated V8 harness with test/assert shims: domain 17/17, memory repository 10/10, service 13/13, port coordinator 11/11 = **51/51**.
- This is not native Node, Apps Script, actual Sheets locking/concurrency, backup/restore, migration, browser/UI or registered programme acceptance evidence.

### Open issues and programme status
- DEP-115 remains OPEN: no Administrator reconciliation path for IN_PROGRESS/INDETERMINATE API reservations.
- DEP-070 remains OPEN: Change Set retry overwrites prior attempt details.
- DEP-069 remains OPEN: Change Set reconciliation note content is discarded; only hash persists.
- DEP-114 remains OPEN: Change Set document/quality provenance fields do not match manifest headers.
- Physical operation-journal schema and actor snapshot fields remain OPEN under DEC-003. No physical headers were created.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 dependency groups OPEN.
- No endpoint, Security resolver, UI, live spreadsheet, schema, permission grant, TEST/DEVELOP/Production resource, Script Property or trigger was changed or accessed. No migration, deployment or live operation occurred.

### Exact next action
Make `CoreExecutionSheetsAdapter.gs` implement the same repository interface as `CoreExecutionRepository.gs`, then compose it with `CoreExecutionService.gs` using synthetic server-side actor/assignment/grant providers. Test the full service-to-port flow, especially under-lock reauthorization and request/operation/audit evidence. Keep the operation journal logical and fake-port-only until the schema closure and physical contract are approved.


### Continuation prompt cleanup and current checkpoint
- `8b82b68e7dae64def19f36df5486998051c2e079` — refreshed the top target-first override with the 51-test evidence and exact next action; explicitly marked the older workbook inventory checkpoint as historical and superseded; corrected an escaped newline that had joined two prompt bullets.
- **Branch HEAD before this handoff refresh:** `8b82b68e7dae64def19f36df5486998051c2e079`.


---

## LATEST CONTINUATION CHECKPOINT — service-to-port repository composition — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this handoff refresh:** `f57d86485a3eab4a1627d250f409ae4260bb557c`

### New implementation
- `9d726547fb20ac137cf36656ed6d7544d094b0db` — added `CoreExecutionPortRepository.gs`, exposing the same repository interface as the in-memory adapter.
- `1ad2ee574d6634266d5880c8d01c098d2f4afb87` — enforced the source idempotency-key format in the injected-port coordinator.
- `d68f7a4f374500eaac17b300d025f96433d07305` — added typed identity and Project-scope checks for operation before/after images.
- `83b7b4829996f21ebc1f2c1d792ff67eab0c1cee` — made the port repository validate complete hierarchy integrity on reads.
- `fc9305e7d8be892155293d0bed90ba2ec0561fcc` — added `tests/core_execution_service_port_integration.test.js`.
- `89e1226b99768f673ae7f7205db777d6871f1664` — corrected the integration fixture to inject the domain hierarchy validator.
- `acef24500af7503687b08586eda33659e4ef2f2f` — updated the injected-port adapter contract with composition/test evidence.
- `4a43fbaecb8df4a1215fe16139c5130c2ca12973` — updated the DEC-012 request/journal contract with service-to-port evidence.
- `f57d86485a3eab4a1627d250f409ae4260bb557c` — recorded the tranche in `WORK_PACKAGE_STATUS.md`.

### Integration behavior
- `CoreExecutionService.gs` can now use `CoreExecutionPortRepository.gs` without changing its repository interface.
- The service performs Assignment_ID-scoped authorization before repository calls. The injected mutation coordinator re-resolves canonical resource/action authorization under the lock.
- The port repository supports get/listByProject/create/update/archive/restore; validates hierarchy integrity on reads; preserves immutable identity/parent/Project fields and Record_Version; archive and restore remain separate actions.
- No actual SpreadsheetApp/LockService port exists. The current port remains a fake test dependency. No runtime endpoint or UI is connected.

### Test evidence
- Domain 17/17; in-memory repository 10/10; service 13/13; injected-port coordinator 11/11; service/port integration 5/5 = **56/56** passed in isolated V8 harnesses with test/assert shims.
- The integration suite specifically verifies locked canonical resource/action reauthorization, lock-boundary revocation before request reservation, completed replay without duplicate writes/audit, distinct Edit/Archive/Restore, and non-Administrator Project-create denial.
- This is not native Node, Apps Script, Google Sheets concurrency, migration, backup/restore, browser/UI or registered acceptance evidence.

### Programme status / non-actions
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 dependency groups OPEN.
- DEP-115, DEP-070, DEP-069 and DEP-114 remain OPEN. Physical operation-journal and actor/request correlation schema remain proposed/open.
- No physical schema/header, current endpoint, Security resolver, UI, live spreadsheet, grant, TEST/DEVELOP/Production resource, Script Property or trigger was changed or accessed. No migration or deployment occurred.

### Exact next action
Reconcile the proposed hierarchy, Assignment_ID grant, API request-correlation and operation-evidence fields/relationships against `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`, `FIELD_DICTIONARY_BASELINE.csv`, `RELATIONSHIP_REGISTER.csv` and the acceptance registers. Separate source-verified existing fields from genuinely new target candidates. Do not create physical headers or promote acceptance statuses without evidence/approval.


### Continuation prompt refresh
- `62b46016a52ce298183de8e9011f0e4349482074` — updated the top override to record the service/port repository composition, 56/56 synthetic tests and the next schema-closure reconciliation action.
- **Branch HEAD before this handoff refresh:** `62b46016a52ce298183de8e9011f0e4349482074`.


---

## LATEST CONTINUATION CHECKPOINT — schema closure reconciliation — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this handoff refresh:** `dd1c2af8c7cd28bc20c29a6ce37c7403dbabcf0b`

### Additional adapter hardening
- `8df2d000a0be6903916c9861f699823c2ea15258` — made a request-expiry provider mandatory so API Request Ledger reservations cannot silently omit Expires_At.
- `b213fc425c1b8aefeb75e01ec57b23274749254c` and `31a84c13566e70c0ef92b2acfc889633e69ecc3b` — updated fake port fixtures to supply deterministic synthetic expiry timestamps.
- Re-executed all five suites after this code change: 17/17 domain, 10/10 memory repository, 13/13 service, 11/11 port coordinator, 5/5 service/port integration = **56/56** passed in isolated V8 harnesses.

### Schema closure reconciliation
- `390b17eddd1b39c10071486f56f96da7b427a6e5` — added `CORE_EXECUTION_SCHEMA_CLOSURE_RECONCILIATION.md`.
- `fba6aa0b22a4ee50a10da415e8f0b56a70250a4a` — linked the reconciliation from `CORE_EXECUTION_PHYSICAL_CONTRACT.md`.
- `a7e1e55bef79d1ecbcbbb7c18c702dd67477e000` — updated the port adapter contract to require request Expires_At provider and link the current schema closure gap list.
- `dd1c2af8c7cd28bc20c29a6ce37c7403dbabcf0b` — recorded this review in `WORK_PACKAGE_STATUS.md`.

### Register findings
- Verified current register sizes: schema closure 755 rows; field dictionary 771; relationship register 124; WP-03 crosswalk 895; acceptance register 89.
- The canonical immediate-parent chain is already reflected in proposed target dispositions and aligns with the domain kernel: Project → Module → Activity → Task → Sub-Task. Module_ID on Activity, Activity_ID on Task and Task_ID on Sub-Task are immediate parent references; higher ancestors are derived, not duplicate target FKs.
- The prototype's `Record_Version` is a new target concurrency candidate; existing `Record_Revision` source evidence is a Change Set revision token and must not be assumed equivalent.
- Lifecycle mapping is inconsistent/open across source entities: Module has a Boolean Is_Archived candidate, Task/Sub-Task map Is_Archived to Lifecycle_State, Activity closure remains incomplete, and Project_Status is business workflow status—not archive lifecycle.
- Project_ID persisted-versus-derived decision remains to be closed for each descendant.
- Project_Assignments currently contains Assignment_ID, User_ID, User_Email, Project_ID, role snapshots, Assignment_Status, Is_Active and actor/time snapshots. Target needs one authoritative assignment lifecycle contract; roles remain descriptive only.
- Permission_Grants and the generic Core Execution operation journal are new target entity candidates, absent from the approved physical inventory. No grant fan-out or physical table is approved.
- API Request Ledger Actor_ID is polymorphic (User_ID or email fallback); target actor identity/snapshot representation remains open. The fake adapter now requires an expiry provider; it does not decide target retention policy.
- Existing registered scenarios TST-HIE-001, TST-AUD-001, TST-SEC-008/009/013, TST-REF-015, TST-SCH-005 and TST-GOV-005 remain NOT_STARTED. The 56 synthetic tests do not promote them.

### Programme status / non-actions
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 dependency groups OPEN.
- No existing schema closure, field dictionary, relationship, traceability, acceptance or dependency register rows were changed or promoted.
- No physical schema/manifest/header, endpoint, Security resolver, UI, spreadsheet, grant, TEST/DEVELOP/Production resource, Script Property or trigger was changed or accessed. No migration or deployment occurred.

### Exact next action
Resolve the physical-contract gaps in `CORE_EXECUTION_SCHEMA_CLOSURE_RECONCILIATION.md`: lifecycle field; Record_Version versus Record_Revision; Project_ID persistence; Project Assignment lifecycle; Permission_Grants schema; API Request Ledger actor/scope plus operation-journal evidence. Then update existing closure/dictionary/relationship/acceptance registers only for approved target decisions and prepare a reviewed physical schema proposal. Do not create headers or bind a spreadsheet.


### Continuation prompt refresh
- `9f0526d59383a6625ea9281195a90d86dabfa7f1` — updated the top target-first override with the register reconciliation findings and exact next field-contract decisions.
- **Branch HEAD before this handoff refresh:** `9f0526d59383a6625ea9281195a90d86dabfa7f1`.


---

## LATEST CONTINUATION CHECKPOINT — target field contract proposal prepared — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Branch HEAD before this handoff refresh:** `0cf292009d99df11d1bbedfacd25e7ddebc4b648`

### Source verification added to the field proposal
- Rechecked authenticated actor construction in `Security.gs:getCurrentUserContextUncached_` and `buildAuthenticatedUserContext_`: authenticated sessions resolve a Users.User_ID; password accounts can carry a `username:` identity snapshot when no email exists. Target audit identity should therefore use Actor_User_ID plus Actor_Identity_Snapshot, not an email-only snapshot.
- Rechecked `isProjectAssignmentActive_`: source treats an assignment as active only when Assignment_Status is blank or Active AND Is_Active is blank or truthy. Inactive/unknown status or false/unrecognized flag is fail-closed inactive. Target should use one authoritative Assignment_Status and derive the Boolean capability.
- Rechecked Project/Module/Activity/Task/Sub-Task archive paths: Is_Archived is the source lifecycle indicator; Project_Status is also changed on Project archive but remains a separate business workflow status.
- Rechecked ChangeSet Record_Revision use: it is a per-record optimistic revision precondition in supported Change Set domains. Target Record_Version can replace it only where per-domain semantics are verified; do not persist two target counters.

### New recommendation artifact
- `bcc7644d1f16157e5fba240f0fa60a35d8259777` — added `CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md`.
- `b473536e71e2b8d203b74d1f2f42a71e13e0a9a0` and `e5f8da4bf1d959ae926a27cc4d672553162e452b` — refined source assignment semantics and Actor_Identity_Snapshot naming.
- `580ed54e617c7af94a0f06043785f5521b24e03c`, `0ba3082e9c01b87a2c37bb20dbe96e291736c40b`, `2fc5306e936eb30afaae3083641f8bb08ddb5fd0` — aligned physical, request/journal and reconciliation docs with Actor_Identity_Snapshot.
- `9fd52a4dd78f07ee500eb22bdec67939b89f8ea1` — documented that the fake port still uses source-shaped Actor_ID and must not be treated as the target physical request schema.
- `59818f9d9954f656b3fb1023c395407911871b98` and `16be23cf3c316d8c467fbf25977ba0e6679552e3` — linked the recommendation from the reconciliation and physical contract docs.
- `0cf292009d99df11d1bbedfacd25e7ddebc4b648` — recorded the proposal in `WORK_PACKAGE_STATUS.md`.

### Recommended decisions (all pending approval)
- Uniform Lifecycle_State ACTIVE/ARCHIVED across five hierarchy entities, separate from workflow Status.
- Uniform Record_Version optimistic concurrency token; transform Record_Revision only where source semantics are proven equivalent.
- Persist Project_ID on descendants and validate it against immediate-parent ancestry.
- Assignment_Status ACTIVE/INACTIVE as authoritative; derive active Boolean from it using verified source migration semantics.
- New Permission_Grants with unique (Assignment_ID, Resource_Key, Action_Key), strict Is_Allowed Boolean, no role-derived grants.
- API/operation evidence uses Actor_User_ID plus Actor_Identity_Snapshot; request Project_ID remains optional for global operations.
- New generic Core Execution operation journal is separate from API Request Ledger and Change Set Journal.

### Approval boundary and programme status
- These are recommendations, not new binding decisions. No DECISION_LOG entry or existing schema closure/dictionary/relationship/acceptance register row was changed or marked approved.
- WP-03 AUDITING; Gate 1 OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 dependency groups OPEN.
- No physical schema/header, live spreadsheet, endpoint, Security resolver, UI, grant, TEST/DEVELOP/Production resource, migration or deployment was changed or accessed.

### Exact next action
Obtain user approval of `CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md`. Once approved, update the existing schema closure, field dictionary, relationship and acceptance registers with evidence and run register-integrity reconciliation. Then prepare the canonical physical schema proposal. Do not initialize headers or connect live storage.


### Continuation prompt refresh
- `7c3558da7d6a4efde96b12b673eb226400081112` — updated the top override to make approval of the target field proposal the next decision boundary and preserve all non-production constraints.
- **Branch HEAD before this handoff refresh:** `7c3558da7d6a4efde96b12b673eb226400081112`.


## DEC-016 — logical target contract approval and next execution tranche — 2026-12-16

### Approval recorded
The user approved the seven logical target-contract decision groups in `CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md`. `DECISION_LOG.md` records binding DEC-016. The proposal status is now APPROVED LOGICAL TARGET CONTRACT — PHYSICAL SCHEMA NOT APPROVED.

### Binding logical contract now available for schema closure
- Five typed hierarchy entities with one immediate-parent FK; Project_ID persisted on each descendant and validated against the complete parent chain.
- Lifecycle_State ACTIVE/ARCHIVED on all five hierarchy entities, separate from workflow Status.
- Record_Version as the target optimistic-concurrency token; source Record_Revision is not presumed equivalent.
- Project Assignment uses Assignment_Status ACTIVE/INACTIVE as its sole target lifecycle authority; User_ID and Project_ID are typed references; role snapshots are non-authorizing.
- Permission_Grants uses unique (Assignment_ID, Resource_Key, Action_Key), strict Is_Allowed Boolean and canonical applicability; no role fan-out.
- API Request Ledger and operation evidence use Actor_User_ID plus Actor_Identity_Snapshot; global request Project_ID remains nullable.
- Core_Execution_Operation_Journal remains separate from API Request Ledger and Change Set Journal.

### Approval boundary
Physical types/formatting, exact column order, request-attempt retention/reuse, immutable operation-attempt history, before/after evidence storage, grant-change history, detailed migration transforms/exceptions and rollback remain open. No physical header, manifest, live spreadsheet, endpoint, Security resolver, UI, grant, TEST/DEVELOP/Production resource, migration or deployment was changed or accessed. No registered test or gate status is promoted.

### Exact next action
Extend the existing canonical schema closure matrix, target field dictionary/traceability and relationship register with DEC-016 logical fields and links to existing acceptance scenarios. Run CSV/register integrity reconciliation and document residual physical/migration gaps. Then produce the canonical physical schema specification and first bounded implementation package. Do not initialize live headers or connect live storage.


## LATEST CHECKPOINT — DEC-016 approved logical schema closure — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD before this handoff refresh:** `65344270a3e444d3e431186f7cd9171051342b22` (the acceptance-contract update; subsequent documentation commits will advance HEAD).

### Completed this tranche
- User approval of the seven logical target-contract decision groups is recorded as binding DEC-016. `CORE_EXECUTION_TARGET_FIELD_CONTRACT_PROPOSAL.md` is now titled and marked APPROVED LOGICAL TARGET FIELD CONTRACT — PHYSICAL SCHEMA NOT APPROVED.
- Added 48 approved logical target-field records to the existing `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`; it now contains 803 records and retains all 755 prior records.
- Created `CANONICAL_TARGET_FIELD_DICTIONARY.csv` with 48 logical target fields. Kept the 771-row `FIELD_DICTIONARY_BASELINE.csv` unchanged as source-evidence baseline; no source evidence classifications were promoted.
- Added eight typed target relationships to `RELATIONSHIP_REGISTER.csv`; it now contains 132 records and retains all 124 prior rows.
- Added 48 target field-to-acceptance links to `WP03_ACCEPTANCE_TRACEABILITY.csv`; it now contains 943 records.
- Updated `TST-REF-015`: target Assignment_Status is the sole authoritative lifecycle field; source Is_Active is migration evidence, not a target authorization field or dual-write.
- Updated `TST-REF-007`: target actor contract is Actor_User_ID plus Actor_Identity_Snapshot; email-only or ambiguous historical Actor_ID values are preserved as snapshots/exceptions and never guessed into User FKs.

### Register integrity checks
- Schema closure matrix: 20 columns, 803 records, zero row-width errors, zero duplicate matrix IDs.
- Target field dictionary: 11 columns, 48 records, zero row-width errors.
- Relationship register: eight columns, 132 records, zero row-width errors.
- WP-03 acceptance traceability: 16 columns, 943 records, zero row-width errors.
- Test register: six columns, 89 records, zero row-width errors; all ten linked scenario IDs exist; all 89 remain NOT_STARTED.
- Existing source dictionary remains 771 records and was not modified. Master audit and dependency registers were not modified because no new finding/dependency was evidenced and no existing issue was closed by this logical-contract tranche.

### Residual design gaps — do not treat as physical approval
Physical types/formatting and column order; Record_Version initialization and source Record_Revision relationship; exact lifecycle source parsing; Assignment_Status/Is_Active migration exceptions; grant applicability and explicit source grant mapping; grant change/revocation history; API request retention/attempt immutability; operation attempt/event history and before/after evidence storage; Audit_ID exact key; migration staging/collision/reconciliation/rollback remain open.

### Programme status and safety
WP-03 remains in design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 registered acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN. The 56 isolated synthetic tests are supplemental only. No runtime schema, spreadsheet header, live storage, endpoint, Security resolver, UI, permission grant, TEST/DEVELOP/Production resource, migration or deployment was changed or accessed.

### Exact next action
Close the canonical permission/action applicability and legacy grant migration design against DEC-008/009/013/014 and the approved resource/action matrix. Then prepare the canonical physical schema specification with explicit proposed storage, column-order, retention and operation-evidence choices for review. Keep it a proposal until separately approved; do not initialize or connect live storage.


## LATEST CHECKPOINT — Permission applicability and grant migration design baseline — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**HEAD before this handoff refresh:** latest commit in this tranche will be verified after the updates below.

### Completed
- Extracted the existing ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md §57 recommendation into `CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv`: 28 resources × nine actions = 252 explicit cells, preserving S/C/A/SYS/N status semantics. This is an evidence-backed proposal, not a grant seed or separately approved physical schema.
- Added `PERMISSION_GRANT_MIGRATION_CONTRACT.md` for Assignment_ID-scoped grants, exact Project/User scope, default deny, strict action applicability, no role fan-out, no aliases, no missing-row inheritance, no Edit-to-Archive/Restore inference and explicit source exception handling.
- Updated DEP-125 and PMS-SEC-023 with the new evidence; both remain OPEN. Updated TST-SEC-013 with applicability and migration acceptance expectations; it remains NOT_STARTED.
- Source evidence remains: 189 Role_Permissions rows (seven roles × 27 resources); one active Administrator assignment in the sample workbook; 22 exact-name source resources produce 324 S, 147 N, six A and 12 C candidate cells across six non-Administrator roles; five source-only resource keys account for 35 role/resource rows. The 35 source-only rows remain unresolved at endpoint/action level. No exact non-Administrator Assignment_ID mapping is evidenced.

### Controls and open issues
No permission grants were created, copied, seeded or migrated. No application source, physical schema, spreadsheet, live storage, TEST/DEVELOP/Production resource, Script Property or deployment was changed or accessed. No role-based fan-out or broad source-resource decomposition was performed. All 89 registered acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN. DEP-125, DEP-126, DEP-127 and DEP-128 remain OPEN. The applicability matrix remains a proposal pending endpoint/action and consumer closure.

### Exact next action
Prepare the canonical physical schema specification for review. Resolve the physical Permission_Grants layout and unique enforcement, grant version/revocation/event history, actor/audit identity, operation journal attempt model and before/after evidence storage, API request replay/retention, typed key representations, timestamps/indexes/column order, migration staging/collision/reconciliation/rollback. Keep it a proposal pending separate approval; do not initialize headers or connect live storage.


## LATEST CHECKPOINT — Canonical physical schema proposal prepared — 2026-12-16

**Authoritative branch:** `modernization/control-baseline`  
**Latest commit before handoff refresh:** `0cf143f1c3c416677373461705d3eef39a55362a` (physical schema proposal creation; subsequent commits update control docs).

### Completed this tranche
- Created `CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv`: 28 canonical resources × nine actions = 252 cells with S/C/A/SYS/N applicability semantics. It remains a proposal; no grants are seeded.
- Created `PERMISSION_GRANT_MIGRATION_CONTRACT.md`: Assignment_ID-scoped, fail-closed grants; no role fan-out; explicit source row preservation and exception handling.
- Updated DEP-125 and PMS-SEC-023 evidence; both remain OPEN. Updated TST-SEC-013 coverage; it remains NOT_STARTED.
- Created `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md` with ordered headers and storage/recovery proposals for the five hierarchy entities, Project_Assignments, Permission_Grants, grant events, API request ledger/events, operation journal/events and evidence chunks. Updated DEP-129; it remains OPEN.

### Important source and migration limits
The sample workbook has 189 Role_Permissions rows (seven roles × 27 resources) and one active Administrator assignment only. Twenty-two exact-name resources have action candidates (324 S, 147 N, six A, 12 C cells across six non-Administrator roles); five source-only resource keys account for 35 unresolved role/resource rows. No exact non-Administrator Assignment_ID mapping is available. No grants were created or inferred.

### Validation / status boundary
The applicability matrix was generated from the existing 28×9 Section 57 table; expected 252 cells. All changes are documentation/control artifacts only. No runtime source, physical manifest, header, spreadsheet, Script Property, trigger, endpoint, UI, TEST/DEVELOP/Production resource, migration or deployment was changed or accessed. All 89 registered acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependencies remain OPEN. WP-03 remains in design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED. DEP-125/126/127/128/129 remain OPEN.

### Exact next action
Review the physical proposal against the existing Audit_Logs identity contract and actual Apps Script/Sheets constraints. Close only evidence-supported issues, then present the exact physical decisions requiring user approval. Do not initialize headers, connect live storage, mutate TEST/DEVELOP/Production or deploy.


### Audit identity and platform constraints checked
- Read-only source review found the current ten-column Audit_Logs table. Audit_ID is classified POTENTIAL_PRIMARY_KEY; the source helper creates AUD-prefixed IDs under ScriptLock and checks candidate collisions, but historical uniqueness is not proven and no native unique constraint exists. Current Module_Name/User_Email fields remain source evidence, not target fields. The canonical target Audit_Logs schema and physical Audit_ID FK remain open.
- Official Google docs checked: Apps Script six-minute per-execution runtime (quotas may change); Sheets 20-million-cell/100MB spreadsheet ceiling and 50,000-character Excel-conversion warning; ScriptLock cross-user serialization and SpreadsheetApp.flush() before lock release. Proposal keeps a conservative 40,000-character inline threshold and requires real integration/performance tests.


## User approval — physical design baseline — 2026-12-16

The user approved `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md` as the physical design baseline for implementation planning. DEC-017 records the approval boundary: the 13-table proposal is the planning baseline; no initialization, manifest/header change, live storage access, environment mutation, migration, deployment or Production modification is authorized.

### Follow-on design gap closure
Read-only review of the current source confirmed the ten-column Audit_Logs source contract and `writeAuditLog_` writer. `Audit_ID` remains only a potential key: the AUD-prefixed generator scans for candidate collisions under ScriptLock, but historical uniqueness is unproven. Historical actor labels are not stable User FKs; source resource labels/Record_ID cannot safely become target resource/entity keys. The parent proposal also lacked a general evidence owner for oversized API response payloads.

Created `CORE_EXECUTION_AUDIT_AND_EVIDENCE_PHYSICAL_ADDENDUM.md` proposing the target Audit_Logs ordered headers and append-only key/actor/resource/entity semantics, historical ID preflight, generalized evidence owner (`OPERATION`/`REQUEST`) and `API_Request_Ledger.Response_Evidence_ID`. This addendum is FOR REVIEW and is not binding. The 28×9 resource/action matrix remains a separate proposal and is not approved by DEC-017. Platform suitability is still conditional on isolated Apps Script/Sheets integration and capacity tests.

No source code, runtime manifest, spreadsheet, headers, audit rows, TEST/DEVELOP/Production resource, migration or deployment was changed. All 89 registered acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN; WP-03 remains in design closure and existing gates remain unchanged.

**Next exact action:** request/record review of the audit/evidence addendum; then close the applicability matrix and prepare isolated platform integration tests. Do not initialize or connect live storage or change any environment.


## LATEST REVIEW CHECKPOINT — audit/evidence addendum and authorization matrix — 2026-12-16

**Review baseline:** `modernization/control-baseline` at `db8f83d54fc7774333fcc77839c4ba3fe63a1014`. Documentation-only review; no runtime or environment changes.

### Verified existing closure (do not rebuild)
- `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`: 803 data rows / 20 columns, including the 48 DEC-016 approved logical target fields; retain all prior 755 records.
- `CANONICAL_TARGET_FIELD_DICTIONARY.csv`: 48 logical target fields. `FIELD_DICTIONARY_BASELINE.csv` remains the unchanged 771-row source-evidence baseline.
- `RELATIONSHIP_REGISTER.csv`: 132 rows, including eight DEC-016 logical target relationships.
- `CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv`: 252 cells (28 resources × nine actions); all 252 remain `EVIDENCE_BACKED_PROPOSAL_NOT_SEPARATELY_APPROVED`. Applicability counts: S=121, N=118, C=5, A=7, SYS=1; assignment-grant eligible YES=126 / NO=126.

### Audit/evidence addendum review findings — approval still required
1. The parent DEC-017 baseline is explicitly a 13-table planning design. The addendum's canonical `Audit_Logs` contract is an additional target physical table, taking the combined design to 14 tables. This is a deliberate design extension, not merely a header clarification, and must be expressly approved as such.
2. The generalized evidence-owner design changes the proposed evidence-chunk contract from operation-only ownership to `Owner_Type + Owner_ID + Payload_Kind`, and adds `Response_Evidence_ID` to `API_Request_Ledger`. If approved, the existing schema closure, target dictionary, relationship and acceptance traceability must be updated with these physical additions before implementation readiness is assessed.
3. The addendum correctly keeps historical `Audit_ID` uniqueness as a pre-migration preflight; source generator collision checks do not prove historical uniqueness. Historical IDs must not be regenerated to conceal duplicate/blank-key exceptions.
4. The addendum remains a proposal. No audit header, evidence header, manifest, initializer or runtime writer is authorized by DEC-017 or this review.

### Permission/action matrix review findings — not closed
- The existing 28-resource matrix contains only the nine DEC-014 actions and no PMO-specific resources.
- The existing PMO endpoint audit separately proposes dedicated resources for PMO alerts, digest/dispatch, escalations, snapshots, cross-module work, system readiness, client presentations and presentation tokens. It also proposes a `dispatch` action for manual digest email, outside the nine-action matrix.
- Therefore, the 28×9 matrix cannot be declared a complete endpoint/action contract until each PMO candidate is explicitly included, mapped to an existing canonical resource/action with evidence, or formally deferred/rejected. Do not silently add keys or grant them. Retain source-module View checks, Project scope, trusted-Administrator system safeguards and token redaction requirements.

### Programme status and non-actions
- WP-03 remains AUDITING / design closure; Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 registered acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN.
- The 56 synthetic V8 tests remain supplemental only; no Apps Script/Sheets integration, concurrency, failure, quota, backup/restore or capacity tests are claimed.
- No source code, physical schema, manifest, spreadsheet, Script Property, trigger, TEST/DEVELOP/Production resource, migration or deployment was changed or accessed. No decision, test or gate status was promoted.

### Exact next action
Obtain explicit user review/approval of the addendum as a 14-table design extension. Then close the resource/action applicability contract, including an explicit disposition for the PMO resource candidates and the proposed `dispatch` action, before preparing the isolated Apps Script/Sheets integration test plan. Do not initialize headers, connect live storage or mutate any environment.


## Latest verified checkpoint — evidence integrity and ambiguous append tests — 2026-12-16

The user downloaded the latest branch ZIP and verified all three offline Node suites in PowerShell:
- Physical contract: 10/10 passed.
- Sheets adapter: 11/11 passed.
- Physical port adapter: 20/20 passed, run twice.
- **41 distinct tests passed; 61 total test executions; zero failures, skips or cancellations.**

This is local synthetic/offline evidence only. It does not prove Apps Script/Google Sheets integration, concurrency safety, TEST acceptance, production readiness or gate closure.

### Evidence-integrity tranche completed
- Tests cover both evidence owner types (`OPERATION`, `REQUEST`) and all six payload kinds.
- Tests cover reordered chunks, missing/duplicate chunks, corrupt chunk/full hashes, mixed metadata/ownership and non-contiguous indexes.
- Fixed ambiguous evidence append handling to require exact `Evidence_ID` in addition to exact payload and owner metadata.
- User verified the above test tranche with 41/41 distinct passing tests.

### Next tranche committed — pending user execution
Commit `2d10cbe925e2fddb1455c1b86cb5b7186c6af5af` adds four tests for ambiguous persisted appends:
- Request ledger row.
- Operation journal row.
- Request event.
- Operation event.

These four tests have not yet been executed by the user. Ask for the focused physical-port suite result, then the full three-suite regression output. Do not claim a pass until received.

### Scope and status boundaries
- No live Apps Script/Sheets integration or storage adapter was created.
- No spreadsheet, Script Property, trigger, TEST/DEVELOP/Production resource, migration or deployment was accessed or changed.
- Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN.
- Do not promote work-package completion or programme gate status based on synthetic tests alone.

**Exact next action:** validate commit `2d10cbe925e2fddb1455c1b86cb5b7186c6af5af` with the focused `tests/core_execution_physical_port_adapter.test.js` suite, followed by all three offline suites if it passes.


## RPC completed-replay security mitigation — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`  
**Source correction:** `f8c6be0a22599c98d1c75c29a9661b8d1a41de65`  
**Test correction / pre-documentation HEAD:** `d870538df8b0f3a8526918f0921dedb6a98c8302`  
**Validation:** [GitHub Actions run 49945697692](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49945697692) — 144 passed, 0 failed, 0 skipped on Node.js 24.

### Completed
- Added `PMS_IDEMPOTENCY_REPLAY_POLICIES_` as the explicit endpoint-policy registry; it remains empty because all 60 idempotent endpoint crosswalk rows are still `DRAFT_NOT_APPROVED`.
- Added `authorizeCompletedIdempotencyReplay_` and placed it before cached `Response_JSON` parsing. Missing/unapproved policy denies replay disclosure.
- For any future approved policy, the helper refreshes session, user, role-permission and Project-assignment caches, reconstructs the current authenticated context, verifies the original actor and requires the policy's read-only authorization/disclosure callback to return true.
- Added regression coverage proving the replay policy check precedes cached response parsing and no mutation dispatcher is invoked in the completed replay branch.
- The full offline regression passed 144/144.

### Limitation and next action
This is a fail-closed interim mitigation, not the completed endpoint-specific reauthorization design. Because no endpoint policy has yet been approved, all completed idempotency replays are currently denied; the original mutation is not re-executed. The client-facing error instructs reconciliation and explicitly says not to resubmit. Next: review all 60 endpoint bodies and response shapes, implement only evidence-backed endpoint policies with exact ownership/disclosure checks, and add behavioral tests for revocation, reassignment, ownership change, archived records, actor mismatch and no duplicate writes/audits.

### Scope controls
No permission grants, role rows, live Apps Script/Sheets data, Script Properties, triggers, emails, snapshots, TEST/DEVELOP resources, Production data, migration or deployment were touched. No new paid service was introduced. Programme gates, 89 acceptance scenarios and 64 cross-work-package dependencies retain their existing statuses.


## RPC replay policy tranche — 2026-12-17

- Added nine read-only endpoint-specific policies for document review/transmittal and selected Quality, Unified Action and Meeting transitions. They recheck current permission, Project assignment, exact record ownership and response/current-record status or transmittal equality.
- The policy callback receives raw stored response JSON after current authentication is reconstructed. The dispatcher only parses/returns the cached response after policy success.
- The generic record policy rejects missing, archived, cross-Project or stale-status records. NCR and Meeting close replays require current approve permission.
- Added behavioral offline harness tests for current record success, assignment revocation, changed Project ownership, archived records and stale response status.
- Full Node.js 24 offline regression: [run 49946813954](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49946813954), **148 passed, 0 failed, 0 skipped**.
- Crosswalk now records replay readiness separately from draft target authorization status: 9 `IMPLEMENTED_SOURCE_RULE_REAUTHORIZATION`, 51 `FAIL_CLOSED_NOT_IMPLEMENTED`.
- Remaining endpoints include deletion/dynamic registries, hierarchy archive/restore, complex writes/secondary effects, EVM segregation, trusted global admin and DEC-019 blocks. Keep them fail-closed pending endpoint-specific policy and tests.
- Cache note: only Role_Permissions and System_Settings are CacheService-backed; session, user and assignment reads are direct. Replay invalidates Role_Permissions before context rebuild.
- No live app, TEST or Production resources changed; no deployment or paid service.


## Additional RPC replay policies — 2026-12-17

- Expanded the registry from 13 to 14 endpoint policies by adding `apiRecordQualityInspectionResult`. It rechecks Quality_Management.approve, current Project assignment, exact Quality_Inspections.Inspection_ID ownership, Completed status and response result value against the current row.
- The registry now has 14 implemented source-rule policies; 46 of the 60 idempotent endpoints remain fail-closed/not implemented. Create replay policies resolve record IDs from the stored response and verify current Project ownership/state.
- Full Node.js 24 offline regression [run 49947242786](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49947242786): **150 passed, 0 failed, 0 skipped**.
- No live app, TEST or Production resources were changed; no deployment or paid service.


## Completed replay actor/cache behavioral regression — 2026-12-17

Added behavioral tests for the completed replay authorization dispatcher: current token context is rebuilt after invalidation calls, the original ledger actor is verified before endpoint policy invocation, raw stored response JSON is passed to the policy, and actor mismatch/policy denial fail closed. The full Node.js 24 offline regression [run 49947637847](https://github.com/ruffledel20-blip/PMS-VRY/actions/runs/49947637847) passed **153 tests, 0 failures, 0 skips**. Endpoint policy coverage remains 14 implemented / 46 fail-closed. No live app, TEST or Production resources changed.
