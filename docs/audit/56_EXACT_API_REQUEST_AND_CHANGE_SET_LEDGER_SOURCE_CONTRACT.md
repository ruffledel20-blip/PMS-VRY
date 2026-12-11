# 56 — Exact API Request Ledger and Change Set Journal Source Contract

**Branch:** `audit/repository-review`  
**Source files:** `Security.gs`, `ChangeSet.gs`, `DatabaseSchemaManifest.gs`  
**Related documents:** 30, 33–35, 43, 46, 48, 54, 55  
**Review type:** Read-only exact source mapping  
**Status:** Observed implementation profile; not an approval to change schema, state names, or recovery behavior.

## 1. Executive result

The two technical ledgers are separate systems with different purposes and state machines.

- `API_Request_Ledger` provides request idempotency for API mutations. It reserves a request before business mutation, verifies durable writes by read-back, and blocks automatic replay when the outcome is uncertain.
- `Change_Set_Journal` coordinates an approved multi-record change against approved baseline/change-request provenance. It stores prepared before-images and fingerprints, compensates writes in reverse order, and requires independent trusted-Administrator reconciliation for uncertain outcomes.

Do not merge their statuses, fingerprints, ID scopes, or reconciliation rules.

## 2. API_Request_Ledger — exact ordered schema

Source: `DatabaseSchemaManifest.gs` and `Security.gs` (ledger schema, reservation, dispatch, completion, recovery, pruning, and reset invalidation).

| # | Field | Observed semantic contract | Write / transition evidence |
|---:|---|---|---|
| 1 | `Request_ID` | Opaque request-record ID generated with `Utilities.getUuid()`; required and unique across rows. | Created at reservation. Missing/duplicate IDs block dispatch and reset/import invalidation. |
| 2 | `Scope_Key` | SHA digest of normalized actor + endpoint + project scope + idempotency key, joined with `|`. Required and unique. | Used to find an existing request and prevent a key collision across actors/endpoints/projects. |
| 3 | `Endpoint` | Exact API endpoint/function name. | Stored at reservation and included in reservation read-back identity. |
| 4 | `Actor_ID` | Authenticated principal identifier: User_ID when available, otherwise authenticated email; lowercased. | Required for scope construction. |
| 5 | `Project_ID` | Resolved project scope; empty string is possible for endpoints without project scope. | Included in scope digest and reservation identity. Endpoint-specific extraction rules determine value. |
| 6 | `Idempotency_Key` | Trimmed caller key matching `^[A-Za-z0-9._:-]{16,128}$`. | Stored as supplied normalized key; exact same key in another scope is a different request. |
| 7 | `Payload_Fingerprint` | Digest of canonical JSON serialization of API args. | Same scope/key with changed payload is rejected as IDEMPOTENCY_CONFLICT. |
| 8 | `Status` | Technical state key; exact observed values below. | IN_PROGRESS at reservation; COMPLETED after durable response; INDETERMINATE when mutation outcome cannot be safely proven; RESET_INVALIDATED after reset/import invalidates old replay response. |
| 9 | `Response_JSON` | Serialized API response for replay; maximum 40,000 characters. | Populated only when COMPLETED. Oversize after mutation becomes INDETERMINATE; reset invalidation clears response. |
| 10 | `Created_At` | UTC ISO timestamp for current reservation. | New value on new reservation; expired reusable row is overwritten with new reservation identity/time. |
| 11 | `Updated_At` | UTC ISO timestamp of latest ledger transition. | Set on reservation and completion/recovery/reset invalidation. |
| 12 | `Expires_At` | UTC ISO timestamp 90 days after reservation. | Completed/reset-invalidated rows can be reused/pruned after expiry. |
| 13 | `Failure_Message` | Diagnostic text, truncated to 500 characters on dispatch error handling; no secret-safe allowlist is evident in this path. | Written for indeterminate outcomes and reset invalidation. Keep secrets and request payloads out of error text. |

### 2.1 Exact state machine

| State | Meaning | Same-key retry behavior | Pruning |
|---|---|---|---|
| `IN_PROGRESS` | Reservation persisted; execution is underway or outcome has not been finalized. | Blocked. Caller is told to inspect/reconcile; mutation is not automatically re-executed. | Never pruned by the expiry cleanup path. |
| `COMPLETED` | Response JSON durably persisted and read back. | Same payload returns stored response; changed payload conflicts. | Eligible only after Expires_At is valid and elapsed. |
| `RESET_INVALIDATED` | Prior successful replay response invalidated during database reset/import. | Blocked until expired; caller must submit a new intent with a new key. | Eligible only after Expires_At is valid and elapsed. |
| `INDETERMINATE` | Mutation may have run but a safe durable replay result cannot be proven. | Blocked; never automatically replayed. | Not pruned by expiry cleanup. |

No explicit FAILED state was found in the reviewed dispatch implementation. Do not invent one or map ordinary errors to a retryable failure state without a separate design.

### 2.2 Scope, retention, and write boundaries

- Actor is derived from authenticated User_ID when available, otherwise email; it is lowercased.
- Scope digest binds actor, endpoint, project ID, and normalized idempotency key.
- Payload fingerprint binds canonicalized args. A changed payload under the same unexpired scope/key is a conflict.
- Script lock is acquired with a 30-second wait before ledger inspection/reservation and held through dispatch/finalization.
- The IN_PROGRESS reservation is written and independently read back before `apiDispatch` is called. If reservation cannot be verified, no business mutation is executed.
- Completion is written and independently read back. If the sheet write throws after persisting, exact after-image read-back can still confirm success.
- If mutation outcome cannot be proven, the ledger is marked INDETERMINATE and automatic replay is blocked.
- Maximum replay response is 40,000 characters; 90-day retention; cleanup batch size is 20 rows per call.
- Cleanup deletes only expired COMPLETED and RESET_INVALIDATED rows. IN_PROGRESS and INDETERMINATE are retained.
- Reset/import first validates exact 13-column header order and row Request_ID/Scope_Key uniqueness, then marks COMPLETED entries RESET_INVALIDATED and clears Response_JSON. It does not convert IN_PROGRESS/INDETERMINATE to reusable states.

### 2.3 Important boundaries and unresolved questions

1. `Project_ID` may be blank for a global endpoint. Do not impose universal nonblank validation without endpoint inventory.
2. The scope key is a digest, not a foreign key; its source components are represented separately for traceability.
3. The cleanup path checks expiry parseability and status; malformed/blank expiry does not qualify for pruning.
4. Error text is stored as Failure_Message; complete secret-redaction review across upstream thrown errors remains open.
5. The script lock is global to this Apps Script project, not per project or ledger key. Preserve this until concurrency design is deliberately reviewed.
6. A 40,000-character response cap is an implementation boundary, not a business-data size target.
7. No live ledger rows were read; duplicate/malformed data behavior is based on static source only.

## 3. Change_Set_Journal — exact ordered schema

Source: `DatabaseSchemaManifest.gs` and `ChangeSet.gs` (schema assertion, adapter, apply coordinator, compensation, audit, and Administrator reconciliation).

| # | Field | Observed semantic contract | Write / transition evidence |
|---:|---|---|---|
| 1 | `Change_Set_ID` | Opaque transaction identity and journal lookup key. | Duplicate matches block; journal insert/update uses this ID. |
| 2 | `Project_ID` | Project FK and transaction scope. | Must match locked project context, active Project, Change Request, baseline and target records. |
| 3 | `Change_Request_ID` | Approved Change Request FK and one-transaction binding. | Journal lookup rejects multiple/conflicting Change Set rows for the same Project + Change Request. |
| 4 | `Actor_ID` | Lowercased authenticated actor email in the Apps Script adapter. | Actor is revalidated inside lock; reconciliation actor is trusted Administrator email. |
| 5 | `Status` | Change Set execution state. | Prepared → Committed, or Prepared → Rolled_Back / Rollback_Failed. Reconciliation can resolve Prepared or Rollback_Failed to Committed/Rolled_Back. |
| 6 | `Operations_JSON` | JSON array of prepared operation entries. Each entry contains the validated operation and captured before-image (`before`); the initial journal is written before business writes. | Re-read and parsed for reconciliation; operation payload and before-image are validated against fingerprints and current records. |
| 7 | `Request_Fingerprint` | Fingerprint of the complete validated Change Set request, including project/change request/baseline provenance/operations. | Immutable across attempts for one Change_Set_ID; missing or mismatched fingerprint blocks replay/reconciliation. |
| 8 | `Failure_Message` | Failure/recovery explanation. | Empty on Prepared; populated on Rolled_Back/Rollback_Failed; Administrator-confirmed rollback writes a disposition note plus evidence hash. No field-specific maximum was confirmed in reviewed writer. |
| 9 | `Rollback_Errors_JSON` | JSON array of compensation failures. | Initialized as `[]`; contains rollback error messages when compensation fails; must parse to an empty array before a Rolled_Back retry is accepted. |
| 10 | `Created_At` | Journal creation timestamp. | Preserved when a safely retried Rolled_Back transaction is prepared again; otherwise initialized on first attempt. |
| 11 | `Updated_At` | Latest journal transition timestamp. | Written on prepare, commit, rollback, and reconciliation. |
| 12 | `Before_Images_Hash` | Fingerprint of the prepared operation entries and captured before-images. | Audited before business writes; re-computed and compared during Administrator reconciliation. |
| 13 | `Reconciliation_Outcome` | Administrator disposition key, blank until reconciliation. | `CONFIRM_COMMITTED` or `CONFIRM_ROLLED_BACK`. |
| 14 | `Reconciliation_Evidence_Hash` | Fingerprint over schema marker, project, Change_Set_ID, disposition, and supplied evidence note. | Written only after independent record verification and matching audit event. |
| 15 | `Reconciliation_Previous_Status` | Status from which Administrator reconciliation was performed. | Captured before the final status update; supports idempotent retry verification. |
| 16 | `Reconciled_By` | Lowercased trusted Administrator email. | Written with final disposition; idempotent retry must match actor. |
| 17 | `Reconciled_At` | Reconciliation timestamp. | Written with final disposition. |

### 3.1 Exact execution and reconciliation states

| Stored Status | Meaning | Apply retry behavior |
|---|---|---|
| `Prepared` | Before-image journal persisted; apply attempt not durably finalized. | Blocked; Administrator reconciliation required. |
| `Committed` | Operations and audit completed; committed journal state read back. | Exact same request fingerprint returns replay success; changed request is rejected. |
| `Rolled_Back` | All attempted operations were compensated; rollback evidence must be complete. | May be retried only when Rollback_Errors_JSON is valid empty array and Failure_Message is nonblank; new Prepared attempt clears old reconciliation metadata. |
| `Rollback_Failed` | One or more compensation operations or rollback journal persistence failed. | Blocked; trusted Administrator reconciliation required. |

Administrator reconciliation is separately constrained to:
- Only `CONFIRM_COMMITTED` or `CONFIRM_ROLLED_BACK`.
- Evidence note length 20–2,000 characters.
- Trusted Administrator identity and project approval permission.
- Current journal exactly one row; Change Request bound to exactly one journal transaction.
- Matching project/request/actor/fingerprint, still-approved Change Request, completed approvals, and verified approved baseline provenance.
- Valid Operations_JSON, matching Before_Images_Hash, and exact Prepared audit evidence.
- Independent verification of each affected business record against the selected disposition.
- Audit decision append and read-back before journal advancement.
- Journal after-image read-back after update.

**Critical invariant:** reconciliation never applies, restores, or deletes business records. It only records an Administrator disposition after independently verifying the actual records.

### 3.2 Journal write and compensation boundaries

- Schema assertion requires all 17 fields to exist but does not require exact ordered header parity or reject extra columns in the reviewed ChangeSet.gs assertion. The runtime manifest lists the exact 17 ordered fields. This differs from API_Request_Ledger, whose runtime validator requires exact ordered 13-column parity.
- Journal writes reject duplicate Change_Set_ID, foreign Project_ID/Change_Request_ID, stale before-image, or missing expected before-image for updates.
- Every journal transition is independently read back and compared.
- The initial Prepared journal write is inside the compensation failure boundary.
- Each attempted business write is added to the compensation list before execution, because a sheet write can partially persist and then throw.
- Compensation runs in reverse order.
- If commit-journal write has started but cannot be confirmed, automatic rollback is deliberately not attempted; Administrator reconciliation is required.
- Audit append is checked by matching the exact Audit_ID or exact event evidence before the journal advances.
- A prior Rolled_Back retry preserves Created_At and clears stale reconciliation metadata on the new Prepared state.

## 4. Static findings and test requirements

### 4.1 Confirmed implementation parity points

- API ledger exact header order: 13 fields in manifest and Security.gs.
- Change Set journal exact manifest order: 17 fields; ChangeSet.gs checks presence of all 17 but not exact order/extra columns.
- API ledger retention constants: 90 days, 40,000 response characters, 20-row cleanup batch.
- API status vocabulary: IN_PROGRESS, COMPLETED, RESET_INVALIDATED, INDETERMINATE.
- Change Set execution status vocabulary: Prepared, Committed, Rolled_Back, Rollback_Failed.
- Reconciliation disposition vocabulary: CONFIRM_COMMITTED, CONFIRM_ROLLED_BACK.
- The two systems have different scope keys, fingerprints, locking boundaries, and retry rules.

### 4.2 Refined finding — PMS-LEDGER-001

**Title:** Generic table access does not reject duplicate physical header names.

**Evidence:** Document 57 traces `ensureSheetAndHeaders`, `getTableRecords_`, `updateRecordById_`, and `insertRecordWithProvidedId_`. The additive migration appends missing fields without reordering existing headers; the Change Set Journal presence-based schema assertion is consistent with that legacy compatibility strategy. However, the additive helper does not reject duplicate existing headers. The generic reader maps headers into object properties, so a later duplicate overwrites an earlier value, while ID lookup uses the first occurrence.

**Risk:** A duplicated identity or state header can cause ambiguous record lookup, before-image checks, or journal after-image verification. No live duplicate header or runtime corruption was observed.

**Disposition:** Confirmed source-level validation gap; no runtime defect reproduced. Do not force exact order on the Change Set Journal. Add a shared duplicate/blank-header guard after compatibility inventory and test valid reordered legacy headers separately from duplicate headers.

### 4.3 Required offline tests

1. Exact ordered 13-field API ledger header and exact 17-field Change Set journal header.
2. API ledger rejects duplicate/missing Request_ID and Scope_Key.
3. Scope digest input includes actor, endpoint, project, normalized key.
4. Same scope/key/same payload replays COMPLETED response; changed payload conflicts.
5. IN_PROGRESS, INDETERMINATE, RESET_INVALIDATED pre-expiry block automatic mutation execution.
6. Only expired COMPLETED/RESET_INVALIDATED rows are prunable; cleanup cap is 20.
7. Reservation read-back occurs before API mutation dispatch.
8. Completion/read-back uncertainty is converted to INDETERMINATE; no blind retry.
9. Change Set status transition tests for Prepared, Committed, Rolled_Back, Rollback_Failed.
10. Committed replay requires exact Request_Fingerprint.
11. Rolled_Back retry requires valid empty Rollback_Errors_JSON and nonblank Failure_Message.
12. Prepared and Rollback_Failed cannot be automatically retried.
13. Reconciliation accepts only the two explicit outcomes and requires verified evidence/audit.
14. Reconciliation source must not call create/update/delete/restore business-record adapters.
15. Change Set lock, before-image hash, request fingerprint, and persisted journal after-image checks remain present.
16. Schema assertion behavior is tested only after owner/architecture decision on exact-order parity.

## 5. Next source-trace sequence

1. Inspect generic table record mapping and all schema initializer/migration/import/backup paths for Change_Set_Journal.
2. Complete Project → Module → Activity → Task → Sub-Task field writer/reader tracing, starting with save APIs and dynamic form payloads.
3. Include both HTML templates, reports, exports, archive/restore/delete, and progress synchronization.
4. Reconcile the missing canonical JSON manifest source and decide a single versioned schema authority before parity tests.
5. Implement dependency-free Node tests after contract coverage is sufficient.

No user action is required. No application source, spreadsheet data, Script Properties, triggers, deployment, or production configuration was changed. No runtime mutation or paid service was used.


## 6. Migration and generic record-mapping refinement — Document 57

Document 57 explains why the Change Set Journal schema validator is presence-based: the existing security migration uses an additive helper that appends missing headers while preserving the physical order of legacy columns. This is compatibility behavior and must not be replaced with exact-order enforcement without an approved migration. The actual source-level gap is that the additive helper and generic table reader do not reject duplicate physical header names. The reader's later duplicate overwrites an earlier object property, while ID lookup uses the first occurrence. PMS-LEDGER-001 is therefore refined to a duplicate-header integrity gap; no live duplicate or runtime corruption was observed.

Document 57 also records that reset snapshots/clears/restores Change Set Journal rows, while the API Request Ledger is separately preserved and completed replay responses are invalidated. Import excludes the API ledger but currently includes Change Set Journal through the ordinary configured-table loop. Whether importing a Change Set Journal with all associated records is the desired policy remains open.
