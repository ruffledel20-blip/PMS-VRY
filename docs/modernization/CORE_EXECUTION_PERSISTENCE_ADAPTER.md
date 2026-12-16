# Core Execution Vertical Slice — Persistence Adapter and Integration Design

**Status:** REFERENCE IMPLEMENTATION / SYNTHETIC TEST DOUBLE ONLY — NOT CONNECTED TO APPS SCRIPT OR LIVE STORAGE  
**Date:** 2026-12-16

## 1. Purpose

Define a narrow persistence seam for the pure domain kernel and prove its behavior offline before building a Google Sheets adapter. The committed `CoreExecutionRepository.gs` is an in-memory reference adapter. It is not a production persistence implementation and does not access Apps Script services.

## 2. Repository interface

The first service layer may depend only on these domain-facing operations:

| Method | Contract |
|---|---|
| `get(entityType, id)` | Return exactly one typed record; missing and duplicate identities are distinct errors. |
| `listByProject(entityType, projectId)` | Return records whose persisted Project_ID equals the requested Project. |
| `create(entityType, record, request)` | Caller supplies immutable ID and request key; reject duplicates; validate parent and full hierarchy before commit. |
| `update(entityType, id, patch, expectedVersion, request)` | Immutable ID, Project_ID and immediate-parent FK cannot be changed through generic update; reject stale version. |
| `archive(entityType, id, expectedVersion, request)` | Require archive preconditions and expected version; do not physically delete. |
| `restore(entityType, id, expectedVersion, request)` | Require active immediate parent and expected version. |
| `getAuditLog()` | Return append-only synthetic audit evidence for verification. |

Every mutation request contains:
- `actorId`: server-resolved stable actor identity;
- `requestKey`: caller-generated unique retry key;
- `reason`: optional operation reason where required by policy.

The adapter must not accept a browser-provided trusted-Administrator flag, actor identity, grant collection or authorization result. The service layer resolves identity and authorization before calling it; the adapter rechecks data integrity under the mutation lock.

## 3. Atomicity and Google Sheets implementation requirements

The in-memory adapter stages a complete copy and swaps it only after all validation, audit and idempotency work succeeds. This demonstrates expected semantics, not the transaction behavior of Google Sheets.

A future Sheets adapter must:
1. Acquire the script mutation lock; a lock is mutual exclusion, not a transaction.
2. Re-read the current entity, parent chain, assignment and grant rows after acquiring the lock. Do not trust pre-lock cached reads.
3. Verify exact typed identity uniqueness, Project ancestry, lifecycle, expected Record_Version and idempotency key.
4. Persist a write-ahead operation journal before the first multi-range/multi-sheet mutation. Journal states and physical journal fields are still to be designed against the existing API Request Ledger / Change Set Journal (DEC-012); do not create a duplicate ledger.
5. Capture exact before-images and intended after-images, including typed entity identity and row locator evidence. Row numbers are transient locators, not identity.
6. Apply writes in a deterministic order and mark each attempted write before calling the Sheets API because a write can persist and still throw.
7. Re-read every affected range and verify exact after-images before declaring success.
8. On failure, compensate in reverse order only if the current stored values still exactly match the attempted after-image. If they differ, refuse destructive rollback and mark the operation for Administrator reconciliation.
9. Verify the restored before-images after compensation. If any compensation is incomplete, preserve the journal and return a recoverable transaction failure; never report success.
10. Invalidate affected caches only after verified writes/compensation. Sensitive identity, assignment and grant reads must not use stale caches.
11. Persist the final idempotency outcome and append audit evidence within the same governed operation protocol.

A script lock does not protect against edits made directly in the spreadsheet UI, other scripts using a different lock, or external integrations that ignore the lock. The design must detect conflicts by re-reading and comparing expected values.

## 4. Idempotency contract

The request key is unique within the authenticated actor and operation. The adapter stores a deterministic fingerprint of the canonical request payload.

- Same actor + same operation + same key + same fingerprint + completed request: return the prior result without another write or audit entry.
- Same actor + same operation + same key + different fingerprint: reject as key reuse conflict.
- In-progress or incomplete request: do not silently restart; return a recoverable conflict requiring journal reconciliation.
- A retry must not create another entity or duplicate audit record.

The reference adapter implements completed-request replay and payload-mismatch rejection. It has no persistent in-progress state because its in-memory commit is atomic. The future Sheets adapter must use the existing DEC-012 request/journal infrastructure after confirming its exact physical contract.

## 5. Audit contract

Each successful mutation appends one immutable synthetic audit entry containing actor, request key, operation, entity type, typed entity ID, Project scope, timestamp placeholder and before/after snapshots. The production adapter must use the existing governed audit service and avoid duplicating or mutating historical actor snapshots.

## 6. Exact source integration map

Read-only source evidence on `modernization/control-baseline`:

| Existing consumer | Current behavior | Target replacement |
|---|---|---|
| `Code.gs:apiCreateProject` | Calls `assertPermission_('Projects','create',null)`; inserts Project; then automatically inserts a Project Assignment for the creator using role labels; writes audit; attempts compensating deletes on failure. | Replace with trusted-Administrator-only Project service operation; do not auto-create Assignment or grant. Project Assignment creation becomes a separate explicit Administrator-governed command with its own audit/idempotency. |
| `Code.gs:apiUpdateProject` | Uses `assertPermission_('Projects','edit',projectId)` and a source-specific editable-field whitelist. | Replace with canonical service update using immutable ID, version check, canonical validation and server-resolved authorization. |
| `Security.gs:buildAuthenticatedUserContext_` and `getCurrentUserContextUncached_` | Resolves authenticated User and trusted-Administrator state, but also materializes role-derived permissions and a deduplicated `assignedProjectIds` list from assignment rows. | Retain the authenticated User_ID and trusted identity resolution; stop constructing role-derived effective permissions as an authorization source. Resolve exact Assignment_ID and explicit grants at each request. |\n| `Security.gs:assertPermission_` | Resolves effective role/resource permissions, checks page/action and Project assignment. | Replace authorization decision with server-resolved trusted Administrator OR one active Assignment + exactly one explicit grant for canonical resource/action. Retain authentication and independent business/record checks. |
| `Security.gs:getEffectiveRolePermissions_` / `getRolePermissionCeiling_` | Computes action grants from role ceilings and configured role/resource rows. | Remove from the target authorization path. Do not translate role labels into grants or retain as a fallback. |
| `Security.gs:assertProjectAssignment_` | Checks Project_ID membership in a derived assignedProjectIds list. | Replace with exact Assignment_ID resolution tied to authenticated User_ID and Project_ID at request time. |
| `Database.gs:insertRecord_` / `insertRecords_` | Appends rows using current headers; bulk insert has exact-row compensation. | Wrap behind adapter methods with lock/re-read/validation/journal/postcondition verification; do not expose sheet names or row numbers to domain services. |
| `Database.gs:updateRecordById_` | Resolves one row by ID, prevents PK change and attempts before-image restoration after failed writes. | Add expected-version compare and immutable Project/parent references; verify compensation and mark unresolved journal state. |
| `index.html:project-form` submit handler (lines 3169–3220) | Builds a Project payload from the Project Register form and calls `apiCreateProject` or `apiUpdateProject` with a client idempotency key. | Replace with canonical Project service DTOs and explicit request correlation. Project creation remains trusted-Administrator-only; no automatic Assignment creation. Browser visibility is never authorization. |\n| `index.html` role/page visibility helpers | Uses role/page capability hints to show or hide navigation and controls. | Replace with server-calculated capability hints for presentation only; every operation is reauthorized server-side. Do not expose source-era hierarchy labels/aliases in target UI. |

The source files remain unchanged. This is a replacement map, not an implementation authorization.

## 7. Synthetic proof boundary

`tests/core_execution_repository.test.js` exercises the in-memory adapter with synthetic records only. It must cover:
- create and typed read;
- Project-scoped list;
- duplicate typed identity;
- missing/cross-Project parent;
- update with immutable identity/parent/scope;
- stale expected version;
- archive and restore preconditions;
- idempotent retry and mismatched request-key reuse;
- failed staged commit leaves records, audit and idempotency unchanged.

This suite is not an Apps Script test, Sheets concurrency test, registered acceptance scenario or migration rehearsal. The Google Sheets adapter remains unimplemented until physical schema, API Request Ledger/Change Set Journal integration and recovery protocol are approved.


## 8. Verified source locations and limits

The source mapping above was checked against the authoritative branch at the recorded checkpoint:
- `Code.gs:2577–2713` — `apiCreateProject`, including the automatic creator Assignment insert and compensating delete path.
- `Code.gs:2717 onward` — `apiUpdateProject`.
- `Security.gs:120–267` — role-ceiling and effective role-permission computation.
- `Security.gs:543–610` — authenticated context construction; `buildAuthenticatedUserContext_` adds role-derived permissions and Project_ID-only assignment scope.
- `Security.gs:2377–2428` — Project assignment and permission assertions.
- `Database.gs:548–631` — row append and bulk append with compensation.
- `Database.gs:632 onward` — update-by-ID, immutable primary-key check and before-image restoration.
- `index.html:281 onward` — Project Register form; `index.html:3169–3220` — create/update RPC submission.

Line numbers are evidence locators for this inspected source revision and may move as code changes. No source files were edited in this tranche.


## 9. Service facade now present

`CoreExecutionService.gs` composes the domain kernel and repository interface without connecting to Apps Script RPCs. Its server-only dependency contract and operation sequence are specified in `CORE_EXECUTION_SERVICE_CONTRACT.md`.

The facade re-resolves authenticated actor identity on every operation, ignores caller-supplied actor IDs, checks the governed resource/action applicability provider, resolves exact Assignment_ID and explicit grants, and only then invokes the repository. It separates Project creation (trusted Administrator only) from Assignment administration. The applicability provider is mandatory and fails closed; the service does not infer resource/action applicability from role labels or the action namespace.

The facade remains an isolated service seam. Its dependency providers are synthetic in tests and must be replaced by authenticated server-side providers before runtime use.
