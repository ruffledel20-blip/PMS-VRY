# Core Project Execution — Apps Script / Google Sheets Integration and Recovery Test Plan

**Status:** PROPOSED TEST PLAN — NOT EXECUTED  
**Date:** 2026-12-16  
**Design authority:** DEC-016, DEC-017 and DEC-018; DEC-008/009/012/013/014/015  
**Scope:** First Core Project Execution vertical slice; isolated Apps Script V8 + Google Sheets candidate only  
**Safety boundary:** No live spreadsheet, TEST/DEVELOP/Production resource, manifest, trigger, Script Property, endpoint, migration or deployment is accessed or changed by this plan.

## 1. Purpose and decision to be supported

Determine whether the zero-additional-cost Apps Script + Google Sheets candidate can safely host the approved 14-table Core Project Execution planning design under realistic authorization, concurrency, partial-write, recovery, backup/restore and capacity conditions.

The existing 56/56 synthetic V8 tests are useful domain/service/port evidence only. They do not test the Apps Script runtime, SpreadsheetApp, LockService, actual cell typing, read-after-write behavior, multi-user concurrency, quota consumption or spreadsheet recovery. No registered acceptance scenario is complete because of those synthetic tests.

The outcome is one of:
1. **PASS WITH BOUNDED CAPACITY:** proceed to a separately authorized TEST implementation increment.
2. **PASS WITH RESTRICTIONS:** document supported volume/operation limits and required operational controls.
3. **FAIL / PLATFORM NOT SUITABLE:** stop the Sheets integration and prepare a separate zero-cost platform-capability assessment. Do not introduce a paid service or silently weaken retention/integrity requirements.

## 2. Approved planning schema under test

The design baseline is 14 physical tables:
- Projects
- Modules
- Activities
- Tasks
- Sub_Tasks
- Project_Assignments
- Permission_Grants
- Permission_Grant_Events
- API_Request_Ledger
- API_Request_Events
- Core_Execution_Operation_Journal
- Core_Execution_Operation_Events
- Core_Execution_Evidence_Chunks
- Audit_Logs

Use the exact ordered headers in `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md` plus the approved DEC-018 audit/evidence addendum. The Evidence Chunks table uses `Owner_Type + Owner_ID + Payload_Kind`; API Request Ledger includes `Response_Evidence_ID`. Do not create additional tables or alter the approved order during a test run without a reviewed design change.

## 3. Critical pre-integration contract gaps

The current `CoreExecutionSheetsAdapter.gs` is an injected-port mutation coordinator, **not** a SpreadsheetApp implementation. The current port repository is synthetic and does not open a Sheet. Do not label it a Sheets adapter or connect it directly to a spreadsheet.

Before a real Sheets port is written, resolve these source-to-physical mismatches explicitly:
1. The prototype request and operation rows use `Actor_ID`; DEC-016/018 target rows require `Actor_User_ID` and `Actor_Identity_Snapshot`.
2. The prototype operation stores `Before_Image_JSON` / `After_Image_JSON`; the approved physical journal stores Evidence_ID references and hashes, with immutable chunks in `Core_Execution_Evidence_Chunks`.
3. The prototype audit event is a generic nested object containing `Actor_ID`, `Before_Image`, `After_Image` and `Outcome`; DEC-018 requires a canonical flat `Audit_Logs` row with stable actor/snapshot, Resource_Key, typed Entity_Key/Entity_ID, Action_Key, Reason, Request_ID, Operation_ID and optional before/after evidence references.
4. The prototype returns/stores request responses inline; large responses must use REQUEST-owned `RESPONSE_JSON` evidence chunks and `Response_Evidence_ID`, without truncation.
5. The prototype does not yet demonstrate append-only request/operation event rows or complete chunk ownership/hash validation. Add these physical port operations before integration.
6. DEC-018 requires a unique nonblank `Operation_ID` in Audit_Logs. The prototype currently attempts to append both a committed audit and a rollback audit for the same Operation_ID in some failure paths. This would violate the approved uniqueness rule. Redesign the audit outcome/append sequence so one operation cannot create duplicate Audit_Logs rows; retain every attempt and state transition in the operation event ledger.
7. The prototype calls `deleteEntity` to compensate a failed create. Reconcile this with the no-business-physical-delete rule: allow only guarded rollback of the exact uncommitted create under the same lock, with before/after verification and retained operation/audit evidence; ordinary user delete remains unavailable in the Core slice.
8. The adapter must bind the exact 14-table physical names, ordered headers, native Boolean/number/text cell types and typed references. No source-era field aliases or dual-write.

These are implementation-readiness blockers, not grounds to weaken DEC-016/017/018.

## 4. Test environment isolation

Create a dedicated disposable Google Spreadsheet and a dedicated standalone Apps Script V8 project only after explicit authorization to provision that isolated test environment.

Required isolation:
- Synthetic IDs and fixtures only; no copied Production or personal data.
- No existing connected application spreadsheet IDs, production Script Properties, deployed web app, installable/time-driven triggers or production credentials.
- Disable outbound email, public presentation, billable AI, external API calls and any integration side effect; stub them at the port boundary.
- One controlled script project owns all test writes and the shared ScriptLock. Manual edits and unrelated writers are disabled during tests.
- Store no secrets in the workbook; test Administrator identity is a synthetic fixture resolved by the server-side test harness.
- Keep a pristine schema-only snapshot and a separate disposable data fixture copy. Reset only the disposable test spreadsheet between test groups.
- Record spreadsheet/project identifiers in the private test evidence only; do not include credentials or tokens in repository documentation.

## 5. Real Sheets port requirements

Implement a concrete port over SpreadsheetApp and LockService that satisfies the coordinator's required operations and the approved physical schema. It must:
- Acquire one script-wide lock before rechecking actor, Assignment_ID, Project scope, current grant, resource/action applicability and entity state; release it in a `finally` path.
- Read/write in batches where safe; use explicit header-to-column mapping and reject missing, extra, reordered or duplicate headers.
- Validate row width, native Boolean values, positive integer versions/sequences, exact enum tokens, UTC timestamp representation, nonblank typed IDs and uniqueness before mutation.
- Verify every write by read-back; call SpreadsheetApp.flush() before releasing the lock when pending writes must be committed.
- Never infer FK values, Project ancestry, actor IDs, resource/action keys or migration mappings.
- Preserve append-only audit/event/evidence records and immutable prior attempts.
- Detect ambiguous write outcomes by read-back; never blindly repeat a non-idempotent append.
- Fail closed on duplicate keys, missing parents, unknown enum/action/resource, mismatched Project ancestry, stale Record_Version, missing/duplicate grants, orphan evidence or invalid hashes.
- Keep a read-only consistency diagnostic separate from mutating recovery operations.

## 6. Test groups and pass criteria

| ID | Test group | Required scenarios | Pass criteria |
|---|---|---|---|
| SIT-01 | Schema and cell representation | All 14 tabs, exact ordered headers, duplicate/missing/extra headers, text IDs with leading zeroes, native Boolean, positive integer version/index, UTC timestamps | Exact schema parity; invalid types/headers fail before any write |
| SIT-02 | Hierarchy and FK integrity | Create/read/update across five entity types; immediate parent; persisted Project_ID; cross-Project parent; duplicate/missing typed ID; archived parent/child constraints | Every accepted descendant has exactly one valid immediate parent and matching Project ancestry; all invalid cases deny without partial writes |
| SIT-03 | Assignment and authorization | Exact User_ID/Assignment_ID/Project_ID; active/inactive assignment; explicit grant; missing/duplicate/false/malformed grant; unknown resource/action; role label changes; trusted Administrator | Reauthorization under lock; assignment isolation; default deny; role labels never confer grants; system-only actions remain outside assignment grants |
| SIT-04 | Optimistic concurrency | Two callers edit same Record_Version; stale expected version; no-op; archive/restore; parent state changes during mutation | At most one competing mutation commits; version increments exactly once on successful state change; stale caller receives conflict; ancestry/lifecycle stays valid |
| SIT-05 | Request idempotency | Same key/same fingerprint replay; same key/different fingerprint conflict; simultaneous same-key calls; IN_PROGRESS/INDETERMINATE replay; expired replay metadata | One business mutation and one completed response per idempotency scope; no blind retry or key reuse; authorization rechecked before replay |
| SIT-06 | Operation journal and audit | Prepared/applied/terminal transitions; append-only event order; one unique Audit_ID; unique Operation_ID; operation Audit_ID read-back; actor snapshot; typed resource/entity/action; reason | Business success is returned only after verified entity, operation, audit and request records; no duplicate Audit_Logs row per Operation_ID |
| SIT-07 | Evidence chunk integrity | OPERATION and REQUEST owners; before/after/response/failure payloads; Unicode boundaries; exact chunk order/count; missing/duplicate/orphan chunk; altered chunk/full hash | Reconstructed payload exactly matches source bytes and full hash; invalid/incomplete evidence blocks terminal commit; no truncation |
| SIT-08 | Injected failure and compensation | Failure before/after request insert; operation insert; entity write; audit append; audit read-back; operation commit; request completion; ambiguous write result; lock release | Each outcome is either verified committed or explicitly recoverable/indeterminate; compensation only reverses the exact attempted after-image; no foreign concurrent write is overwritten; all prior attempt evidence remains |
| SIT-09 | Lock and multi-user concurrency | Concurrent creates with distinct IDs; duplicate IDs; same request key; same entity/version; lock timeout/contention; writer failure while holding lock | No duplicate identity, lost update, interleaved partial commit or lock leak; measured contention stays within declared execution budget |
| SIT-10 | External mutation detection | Direct/manual cell change during controlled test; wrong writer bypassing lock; row deletion/reordering; duplicate keys injected | Consistency diagnostics detect out-of-band changes; the coordinator refuses unsafe compensation and blocks affected entity for reconciliation |
| SIT-11 | Backup and restore | Full snapshot; restore to a fresh disposable spreadsheet; header/type/order/count/hash/unique/FK verification; interrupted restore | Restored copy is not made available until all integrity checks pass; IDs, append-only order, evidence and hashes are preserved exactly |
| SIT-12 | Quota, capacity and performance | Representative synthetic row counts and payload sizes; batched read/write; worst-case hierarchy and evidence chunks; lock contention; execution time; spreadsheet size; backup/restore duration | All measurements remain inside documented platform limits and agreed workload budgets with operational headroom; no pruning, truncation or paid service is needed |
| SIT-13 | Recovery and reconciliation | ROLLBACK_FAILED, INDETERMINATE, RECONCILIATION_REQUIRED; trusted-Administrator reconciliation; repeated recovery; audit/event evidence | Recovery is idempotent, actor-attributed and evidence-preserving; no automatic cleanup of unresolved rows |
| SIT-14 | Read-only diagnostics | Duplicate keys, missing parents, ancestry mismatch, bad enum/Boolean/version, dangling request/operation/audit/evidence refs, chunk/hash mismatch | Diagnostic reports every injected defect with table/key/reason and performs zero writes |

## 7. Failure-injection checkpoints

Inject a deterministic failure immediately before and after each physical write/read-back boundary:
1. Request Ledger row append and read-back.
2. Operation Journal row append and read-back.
3. Operation Event append and read-back.
4. Entity row write and read-back.
5. Evidence chunk append/read-back and reconstructed hash verification.
6. Audit_Logs append/read-back.
7. Operation terminal state and event append/read-back.
8. Request terminal response or Response_Evidence_ID write/read-back.
9. Spreadsheet flush and lock release.

Also simulate a write that persisted but whose API call reported an error. The adapter must read back the exact intended row before deciding whether to continue, compensate or mark the operation indeterminate. Never append a second Audit_Logs row just because the first append response was ambiguous.

## 8. Capacity and performance measurement

Do not invent a production workload. Before execution, record a target workload envelope with the user: expected active Projects, descendants per Project, active assignments, grants, daily mutations, request replay horizon, audit/event growth and evidence payload distribution.

Measure:
- cold/warm execution duration per read/write path;
- rows/cells transferred per call and batch size;
- lock wait/hold duration and concurrent throughput;
- evidence chunk count and hashing/reconstruction cost;
- spreadsheet cell count/size and growth per month;
- quota consumption and failure behavior near limits;
- full backup, restore and post-restore validation duration.

Use a documented safety margin below platform ceilings. The 40,000-character inline limit is an application threshold, not a guaranteed Sheets-safe payload size. If measured evidence/audit retention cannot be sustained at zero additional cost, report the capacity failure; do not prune immutable records or enable paid services.

## 9. Registered acceptance traceability

Reuse existing scenarios; do not create duplicate acceptance IDs. Candidate links include:
- TST-HIE-001 and TST-REF-003 — hierarchy, typed references, Project ancestry and import/preflight integrity.
- TST-AUD-001 — request ledger, replay and audit behavior.
- TST-GOV-005 and TST-SCH-005 — immutable evidence, attempt history and recovery.
- TST-REF-007 — stable actor identity and typed references.
- TST-SEC-008 / TST-SEC-009 / TST-SEC-013 — current authorization on replay, Archive/Restore separation and canonical resource/action applicability.
- TST-SCH-002 — schema/header parity, only after the target physical manifest is formally authorized.

Every linked registered scenario remains NOT_STARTED until its approved test environment, preconditions, expected results, evidence and test-owner sign-off are recorded. A local synthetic or disposable integration run does not silently close unrelated programme acceptance scenarios.

## 10. Entry, exit and authorization gates

### Entry prerequisites
- DEC-018 addendum and register materialization verified at the live authoritative branch head.
- PMO/resource-action contract separately reviewed; no PMO feature is integrated on an unapproved resource/action.
- Prototype-to-physical contract mismatches in Section 3 are resolved in code/design review.
- Real Sheets port is implemented only in an isolated branch/test harness with no live application binding.
- A disposable test spreadsheet and standalone Apps Script project are explicitly authorized and created from scratch.

### Exit criteria
- All SIT-01–SIT-14 cases executed with reproducible evidence.
- No unresolved integrity, authorization, duplicate-write, ambiguous-outcome, lock-leak, evidence-loss or restore defect.
- Capacity/performance envelope and safety margin documented.
- All failures and residual risks linked to existing or newly approved dependency/acceptance records.
- Platform recommendation is explicitly recorded; passing this plan does not authorize Production.

### Authorization exclusions
This plan is not permission to connect to any existing user spreadsheet, initialize target headers in an existing file, alter manifests, create triggers, inspect production Script Properties, migrate data, send email, publish presentations, seed grants, deploy a web app or modify Production. Those actions require their own explicit authorization and gates.

## 11. Current readiness conclusion

**Not ready to execute integration tests yet.** The repository currently has a synthetic injected-port coordinator and repository wrapper, but no concrete SpreadsheetApp/LockService port. The physical DTO mismatches and audit uniqueness/failure-path conflict in Section 3 must be resolved first. This plan is ready for review; it is not test evidence and does not promote WP-03, Gate 1, any acceptance scenario or platform suitability status.


## DEC-019 authorization baseline — 2026-12-16

The complete 28×9 matrix and 14-row PMO endpoint disposition are approved as binding target authorization design. The test plan must use these registers as its authorization oracle. No grant seeding or runtime change is authorized by DEC-019. Entry criteria should treat the authorization design decision as closed; integration execution remains blocked by the prototype-to-physical DTO/event/evidence/audit uniqueness gaps and requires a separately authorized disposable Apps Script/Sheets environment.


## 12. Physical adapter contract superseding earlier blocker wording — 2026-12-16

`CORE_EXECUTION_PHYSICAL_ADAPTER_AND_RECOVERY_CONTRACT.md` now defines the exact DTO-to-header mapping, append-only event contract, generalized evidence ownership, audit uniqueness/ambiguous-write resolution and guarded compensation semantics. This closes the design-specification gap only; it does not mean the prototype code has been aligned or the integration entry prerequisites have passed.

**Revised sequence:** (1) implement and test the physical contract in the offline injected-port coordinator and synthetic port; (2) demonstrate all offline failure-injection and evidence-integrity exit criteria; (3) only then propose a concrete SpreadsheetApp/LockService adapter and request separate explicit authorization to provision a disposable Apps Script project and spreadsheet. The current repository still has no concrete Sheets adapter. No registered acceptance status or gate is promoted by this documentation update.


## 13. Offline physical-contract module added — 2026-12-16

A standalone offline module (`CoreExecutionPhysicalContract.gs`) and focused Node tests (`tests/core_execution_physical_contract.test.js`) now encode exact physical row shapes, append-only event row builders, operation transition checks, Unicode-safe evidence chunking/hash reconstruction, and unique Audit_Logs append/read-back. These are authored artifacts only; the Node tests have not yet been executed. The existing coordinator is not yet integrated with the module, so the integration readiness blockers remain open. No integration scenario, acceptance status or gate is promoted.
