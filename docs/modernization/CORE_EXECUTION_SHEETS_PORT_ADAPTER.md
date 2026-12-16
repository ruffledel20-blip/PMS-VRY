# Core Execution — Injected Sheets-Port Adapter Prototype

**Status:** SYNTHETIC PORT PROTOTYPE ONLY — NOT A LIVE GOOGLE SHEETS ADAPTER  
**Date:** 2026-12-16  
**Code:** `CoreExecutionSheetsAdapter.gs`  
**Tests:** `tests/core_execution_sheets_adapter.test.js`

## 1. Scope and deliberate boundary

The prototype implements a fail-closed mutation coordinator against an injected port. It contains no `SpreadsheetApp`, `LockService`, `PropertiesService`, active spreadsheet lookup, network, trigger, script property or live-data access. It is not connected to `CoreExecutionService.gs` or the application RPC endpoints. The port contract is a seam for a future Google Sheets implementation; the current test port is an in-memory fake.

No physical operation-journal table is approved. The operation row written by the fake port represents the logical candidate in `CORE_EXECUTION_REQUEST_AND_JOURNAL_CONTRACT.md`, not an instruction to create a sheet/header.

## 2. Required port contract

The factory requires these injected methods:
- `acquireLock()` / `releaseLock(token)`
- `authorize(actorId, projectId, canonicalResourceKey, actionKey)`: re-resolve authenticated actor, trusted Administrator, active Assignment_ID, explicit grant and active Project state under the same lock.
- `readEntity(entityKey, entityId)` and `readHierarchy()`
- `writeEntity(entityKey, entityId, expectedBeforeImage, afterImage)`: compare-and-set; reject if current row differs from the exact expected before-image.
- `deleteEntity(entityKey, entityId, expectedBeforeImage)`: guarded create compensation only.
- request-ledger lookup/insert/update methods keyed by Scope_Key;
- operation-journal lookup/insert/update methods keyed by Operation_ID;
- append/read audit methods;
- `newId`, `now`, `fingerprint` and `makeScopeKey`.

A production port must use cryptographic SHA-256 with a versioned canonical serialization for fingerprints, preserve the existing API Request Ledger 13-column contract, and implement exact read-back for every append/update. The fake port's stable JSON fingerprint is only a deterministic test fixture, not a cryptographic implementation.

## 3. Mutation sequence implemented

1. Validate required input and canonical entity/action.
2. Acquire the injected mutation lock.
3. Reauthorize the actor against the canonical resource/action while locked.
4. Resolve the actor/endpoint/Project/key scope and canonical payload fingerprint.
5. Replay only a matching COMPLETED request. Reject key/payload conflict and every non-completed prior state.
6. Insert and read back an IN_PROGRESS API request reservation.
7. Insert and read back a PREPARED operation record with exact before/after images and hashes.
8. Read the complete hierarchy under lock, validate existing integrity, re-read the target row and compare the supplied before-image/version.
9. Stage the intended mutation in memory and validate the full target hierarchy before write.
10. Perform a compare-and-set entity write; if the call throws, fresh read-back determines whether the intended after-image persisted.
11. Re-read the entity and full hierarchy; verify exact after-image and hierarchy integrity.
12. Append/read back the audit event, mark/read back the operation COMMITTED, then mark/read back the request COMPLETED with a replayable response.
13. On uncertain failure, re-read and compensate only if the current row exactly equals the attempted after-image. Restore the exact before-image or remove the created row, verify the result, append rollback audit evidence where possible, and record ROLLED_BACK or ROLLBACK_FAILED. The API request remains INDETERMINATE and cannot auto-replay.
14. Release the lock in `finally`.

The port must also ensure the full hierarchy snapshot is read consistently enough for the chosen runtime. A script lock cannot prevent direct sheet edits or writers that do not use the same lock. Pre/post full-hierarchy validation and compare-and-set detect some such conflicts; they cannot create database-grade serializable transactions.

## 4. Synthetic test evidence

`tests/core_execution_sheets_adapter.test.js` covers:
- successful reservation → PREPARED → entity write → verified audit → COMMITTED → COMPLETED;
- completed replay without another entity write or audit append;
- same-scope different-payload conflict;
- INDETERMINATE reservation blocking replay;
- stale before-image rejection;
- write-persisted-but-response-threw resolved by exact read-back;
- audit failure and verified compensation;
- external after-image change blocking destructive compensation and retaining ROLLBACK_FAILED;
- under-lock authorization revalidation before reservation;
- lock release on failures;
- invalid parent/Project hierarchy rejected before entity mutation.

**Evidence:** 11/11 adapter tests passed in an isolated V8 harness with test/assert shims. Combined current test evidence: domain 17/17, in-memory repository 10/10, service 13/13, injected-port adapter 11/11 = 51/51 synthetic tests.

This is not native Node.js, Apps Script, Google Sheets, browser, multi-user concurrency, quota/performance, backup/restore, migration or registered programme acceptance evidence.

## 5. Known prototype limitations — not concealed

- The port adapter exposes a generic `executeMutation` operation, not the full `CoreExecutionRepository` interface; it is not yet composable with the service facade.
- No physical operation journal exists. Its logical row shape and retention policy remain subject to schema closure/approval.
- The API Request Ledger currently has 90-day replay retention and expired-row reuse/pruning behavior; target immutable request-attempt retention is not approved. The prototype deliberately blocks any existing non-COMPLETED row and does not implement retention/pruning.
- The Change Set Journal remains separate and is not used for generic hierarchy CRUD. Its retry-history and reconciliation-note gaps remain open.
- The prototype does not implement a privileged reconciliation API for INDETERMINATE/ROLLBACK_FAILED states. DEP-115 remains open.
- The prototype's audit/operation/request stores are fake-port methods, not physical schema decisions.
- No live RPC, security resolver, entity endpoint, UI or database source was modified.

## 6. Next engineering action

Make the injected-port coordinator satisfy the same repository interface as the in-memory adapter, then compose it with the pure service facade using synthetic fake-port assignment/grant resolvers. Add end-to-end tests proving the service authorization decision is repeated under the mutation lock and all repository mutations produce verified request, operation and audit evidence. Only after that should the physical schema closure register the request/operation evidence entities and the real Sheets port be designed. Do not bind a spreadsheet or deploy.
