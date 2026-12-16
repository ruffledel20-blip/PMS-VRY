# CURRENT SCHEMA CLOSURE AND FIRST IMPLEMENTATION PACKAGE CHECKPOINT — 2026-12-17

**Authoritative branch:** `modernization/control-baseline`
**Source HEAD before this control-record update:** `5ff2c3a741ad54cc1e5ee8234dff902a1b7fbe4f`
**Package:** `WP03-PKG-001` — Core Project Execution Schema Contract
**Status:** design closure tranche completed; offline validator and 11 new deterministic tests committed; user execution pending.

## Confirmed design and traceability progress

- `CANONICAL_SCHEMA_CLOSURE_MATRIX.csv`: **1,206 data rows**, 20 columns and unique matrix IDs. It covers all **771/771 source fields** in the current acceptance crosswalk, all **108/108 target fields**, all **72 PARTIAL_EVIDENCE/UNCLASSIFIED** dictionary fields, 124 source relationship records, 28 canonical target relationship records (27 corresponding to the current target relationship rows plus one separately reviewed Quality Acceptance typed relationship), and 40 status-reconciliation records.
- Source evidence inputs: 771-row field dictionary (699 verified, 67 partial, 5 unclassified); 47-table schema inventory; five-row `Project → Module → Activity → Task → Sub-Task` entity map; 151-row relationship register; 124-row typed-reference register; 1,003-row acceptance traceability crosswalk (879 field records and 124 relationship records).
- `CANONICAL_TARGET_FIELD_DICTIONARY.csv` contains 108 target fields: 48 logical and 60 physical planning fields.
- `CORE_EXECUTION_CANONICAL_SCHEMA_V1.json` defines the bounded first slice: **14 tables and 133 ordered columns**. It explicitly declares the external `Users.User_ID` identity reference, typed entity ID mapping, typed evidence owners, evidence group key, six payload kinds, grant/audit uniqueness and the 28×9 authorization contract.
- The four event-field gaps are closed from the offline row builder, physical adapter and existing test definitions: `Prior_Status` is non-null with an empty-string initial sentinel; `Event_Details` is non-null canonical compact JSON or an owner-scoped `EVENT_DETAILS` Evidence_ID reference; request and operation event payload keys are enumerated in the JSON and physical adapter contract.
- DEC-019 remains binding design: 28 resources × nine actions (252 cells) and 14 PMO endpoint dispositions. This does not create grants or authorize runtime changes.
- The physical proposal, DEC-018 addendum, permission grant migration contract and migration plan have been reconciled with DEC-017/018/019. The collision-safe recommendation is to keep legacy source tabs unchanged and rehearse canonical targets in a separate disposable target workbook; provisioning is not authorized.

## Offline validator and test status

- Added `tests/core_execution_schema_spec_validator.js` (Node.js-only, under `tests/`; it reads and reports and never repairs or mutates source/schema files).
- Added `tests/core_execution_schema_spec.test.js` with **11 deterministic tests** for the 14-table schema, ordered headers, keys/FKs, external identity reference, typed entity/evidence ownership, event-field contracts, DEC-019 applicability, PMO dispositions and closure-matrix coverage.
- Latest validator hardening commits: `78773a2c13ffe82a702b9590415f463172ab1eec` (exact source/target field and relationship traceability) and `c650c7184dc461b41fec11c22b345d4ed7620227` (exact event-column physical representation checks).
- Static cross-check and validator coverage verify the exact 20-column matrix header/row widths, all 771 source-field keys, all 108 target-field keys, all 72 partial/unclassified dictionary fields, all 124 typed-reference source pairs, all 27 canonical target relationships, all 14 schema tables/FKs, all 252 DEC-019 cells and all 14 PMO dispositions.
- **The new 11 tests have NOT yet been executed by the user.** The previously supplied 109/109 full-suite result applies to the earlier downloaded source snapshot only; it does not verify these new tests.

**Exact next action:** from the extracted authoritative branch's `tests` directory run:

```powershell
node.exe --test core_execution_schema_spec.test.js
node.exe --test
```

Expected results, pending actual execution: **11/11 focused** and **120/120 full suite**. Paste both complete outputs. Fix only evidenced failures.

## Remaining blockers and boundaries

- The 14-table JSON is the first Core Project Execution slice, not the complete physical schema for all PMS-VRY domains or all 47 source inventory tables. Four event-field gaps are closed; other full-application field/FK and consumer contracts remain open.
- Assignment_ID-specific permission migration remains blocked on independently identified source snapshots and exact User_ID/Project_ID/Assignment_ID mapping. DEC-019 applicability does not map legacy permission rows; no role-based fan-out or email-only binding.
- The five-row entity map is not a row-level migration map. Historical Audit_ID blank/duplicate preflight and source-to-target field/FK reconciliation remain prerequisites.
- No runtime schema initialization, DatabaseSchemaManifest/DB_CONFIG mutation, SpreadsheetApp/LockService adapter execution, live spreadsheet access, environment provisioning, TEST/DEVELOP/Production mutation, migration, deployment, trigger, email or publication occurred.
- Zero additional operating cost remains binding. No paid services or subscriptions are introduced.
- Programme gates unchanged: Gate 1 OPEN; Gates 2–6 NOT_STARTED; all 89 acceptance scenarios NOT_STARTED; all 64 cross-work-package dependency groups OPEN. No gate closure is inferred from static validation or synthetic Node tests.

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

# Latest user-verified offline validation — 51/51 passed — 2026-12-16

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

## User-verified offline validation — 34/34 passed — 2026-12-16

The user executed the current three Node.js suites from a fresh extracted repository ZIP and supplied full output: physical contract 10/10, Sheets prototype 11/11, and physical-port coordinator 13/13 — **34/34 passed, 0 failed**. This includes the two recovery edge-case tests added after the previous 32/32 run. The verified current test-file blobs are recorded in `NEXT_SESSION_CONTINUATION_PROMPT.md` and `SESSION_HANDOFF.md`.

This evidence is limited to deterministic offline tests. It does not promote any acceptance scenario, programme gate, TEST validation, integration readiness or production readiness. The coordinator remains an injected-port draft; the older Sheets adapter remains a prototype. No live storage or environment action occurred.

**Next:** continue bounded offline failure-recovery coverage: evidence integrity/ownership and orphan detection where supported by the port contract; ambiguous append and projection failures; update compensation; interrupted transitions; and operation/attempt sequencing. Preserve Gate 1 OPEN, Gates 2–6 NOT_STARTED, all 89 acceptance scenarios NOT_STARTED and all 64 cross-work-package dependency groups OPEN.

---

## User-verified offline test baseline and recovery edge-case correction — 2026-12-16

The user ran the three suites on branch snapshot `80904545e6d68e86cd56099876d22471d29fcfca`: physical contract 10/10, existing Sheets prototype 11/11, physical-port coordinator 11/11 — **32/32 passed**.

Subsequent review found and corrected a recovery classification defect for ambiguous entity writes whose read-back is neither the exact before-image nor exact attempted after-image. Such outcomes now fail closed and cannot be marked `ROLLED_BACK` without proof. Added two synthetic tests: exact before-image restoration after failed edit audit; and ambiguous persisted write with foreign after-image is not labelled rolled back.

Current physical-port test suite has 13 authored tests, but the latest two tests and recovery fix are **not yet executed**. Do not report 34/34. The 32/32 result applies to the earlier branch snapshot only.

Current branch HEAD: `b9edc5b560c471eeffbcebda4c17a1ac813b2e78`. Next action: user downloads fresh ZIP and reruns all three Node suites; expected new adapter suite count is 13.

No gate/acceptance status promotion. No SpreadsheetApp/LockService adapter, storage initialization, live binding, environment mutation, migration or deployment. Gate 1 remains OPEN; Gates 2–6 NOT_STARTED; 89 acceptance scenarios NOT_STARTED; 64 cross-work-package dependency groups OPEN.

## Offline physical-port coordinator draft — 2026-12-16

Added `CoreExecutionPhysicalPortAdapter.gs` and `tests/core_execution_physical_port_adapter.test.js` as a new, offline injected-port implementation draft. It uses the approved physical DTO builders, canonical physical entity keys, trusted actor/project scope, append-only request/operation events, generalized evidence chunks, unique audit append/read-back and guarded create compensation. The older `CoreExecutionSheetsAdapter.gs` remains a prototype and is not replaced or promoted.

The new adapter test suite has 11 authored synthetic cases and has NOT been executed. The earlier 10/10 physical-contract and 11/11 legacy-adapter local results are separate and do not validate this new coordinator. No gate, acceptance, migration or environment status is promoted. No SpreadsheetApp/LockService adapter, storage initialization, spreadsheet or environment mutation occurred.

**Next:** run all three Node suites from a fresh ZIP of the current authoritative branch; correct failures and continue offline failure-recovery coverage. Gate 1 remains OPEN; Gates 2–6 remain NOT_STARTED; all 89 acceptance scenarios remain NOT_STARTED; all 64 cross-work-package dependency groups remain OPEN.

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

## Authorization design update — PMO endpoint disposition prepared — 2026-12-16

A 14-row `PMO_ENDPOINT_AUTHORIZATION_DISPOSITION.csv` and §10 of `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` now reconcile PMO endpoints against DEC-014's fixed 28-resource × nine-action namespace. Derived PMO reads map to source-module View grants; unified digest clipboard output requires the exact nine-source Export union; all Project/source checks remain mandatory. No PMO key is added. Digest dispatch is blocked because `dispatch` is not an approved action. Escalations, PMO Snapshots, Client Presentation publication and bearer-token management are deferred; trigger configuration, System Readiness and Audit history remain trusted-Administrator-only.

This is a recommendation pending user approval. The 252-cell matrix remains unapproved; no grants, endpoints or runtime behavior changed. All 89 acceptance scenarios and all programme gates retain their prior statuses.

**Next:** obtain approval/amendments to the complete authorization proposal and prepare the isolated Apps Script/Sheets integration/failure-recovery plan.

## Isolated Apps Script/Sheets integration plan prepared — 2026-12-16

Created `CORE_EXECUTION_APPS_SCRIPT_SHEETS_INTEGRATION_TEST_PLAN.md` with 14 test groups covering schema parity, hierarchy/FKs, Assignment_ID authorization, concurrency, idempotency, operation/audit uniqueness, evidence chunks, injected failures, lock behavior, out-of-band writes, backup/restore, quotas/capacity, reconciliation and diagnostics.

**Readiness blockers:** the current port coordinator is synthetic, not a SpreadsheetApp adapter; request/operation/audit DTOs still use `Actor_ID` and inline before/after JSON rather than the approved DEC-016/018 actor snapshots and evidence references; append-only event/chunk operations are not implemented; and the current rollback path may attempt multiple Audit_Logs rows with one Operation_ID, conflicting with DEC-018 uniqueness. Resolve these before integration execution.

No isolated Apps Script project or disposable spreadsheet has been provisioned. The plan requires explicit authorization before that setup. No registered scenario or gate is promoted.


## DEC-019 update — authorization design approved — 2026-12-16

The full 28-resource × 9-action applicability matrix (252 cells) and 14-row PMO endpoint disposition are now binding target authorization design under DEC-019. All rows in both registers are marked binding. This is design approval only: no permission grants were seeded, no source permission rows changed, and no runtime endpoints, tests or environments were changed. Gate and acceptance statuses remain unchanged.

Next: resolve the documented Core Execution adapter-to-physical-contract blockers and prepare the bounded implementation increment. Integration testing still requires an explicitly authorized isolated Apps Script/Sheets test environment; TEST validation remains mandatory before Production.


## Latest Core Execution offline validation — 2026-12-16

User-verified local Node test evidence on the latest downloaded branch:
- `core_execution_physical_contract.test.js`: 10/10 passed.
- `core_execution_sheets_adapter.test.js`: 11/11 passed.
- `core_execution_physical_port_adapter.test.js`: 20/20 passed, run twice.
- 41 distinct tests passed; 61 total executions; zero failures, skips or cancellations.

The evidence-integrity tranche now covers both supported evidence owner types and all six payload kinds, including malformed/missing/duplicate/reordered/corrupt chunks, metadata ownership mismatch, hash mismatch, and ambiguous append with wrong Evidence_ID. User execution confirms the offline suites pass; this does not establish Apps Script/Sheets integration or TEST/Production readiness.

A further four-test tranche was committed in `2d10cbe925e2fddb1455c1b86cb5b7186c6af5af` for ambiguous persisted request-row, operation-row, request-event and operation-event appends. Those tests are authored but await user execution.

**Next:** run the focused physical-port test file from the latest branch ZIP, then all three offline suites if it passes. Keep all gate, acceptance and dependency statuses unchanged. No live environment or storage was accessed or changed.
