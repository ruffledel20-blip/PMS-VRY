# Change Set and Actor Provenance Audit

**Work package:** WP-03, with WP-02/WP-04/WP-05/WP-08 dependencies  
**Review date:** 2026-12-12  
**Evidence status:** Current-source review; no runtime or database execution  
**Status:** Design required — not implementation approval

## 1. Scope

This review traces Change Set transaction identifiers, Change Request provenance, actor attribution and API idempotency ledger identity semantics. It covers ChangeSet.gs, Security.gs, the relevant Change Request lifecycle in Governance.gs, the schema manifest and the five Change Set-managed business tables.

## 2. Change Set journal contract

The Change_Set_Journal table has these transaction identity fields:

- Change_Set_ID: unique transaction identifier and journal key. Duplicate transaction rows are rejected by journal reads/writes.
- Project_ID: required transaction owner. The authenticated Project must exist and be active.
- Change_Request_ID: required approved same-Project Change Request. The request must have complete, non-rejected approval stages and match the source/target approved baseline IDs and revisions.
- Actor_ID: normalized authenticated email address, not Users.User_ID.
- Reconciled_By: normalized trusted Administrator email, populated only when an eligible journal is reconciled.

The transaction coordinator permits no more than one journal transaction for a Change Request. Journal state, request fingerprint, before-image hash, operation evidence and read-after-write checks protect retries and reconciliation. These safeguards are binding preservation requirements.

## 3. Affected business-record provenance

Five current business tables expose both Change_Set_ID and Change_Request_ID:

| Current table | Logical record | Provenance behavior |
|---|---|---|
| Main_WBS | Module | Current Change Set and Change Request stamped by the transaction envelope |
| Activities_Schedule | Activity | Current Change Set and Change Request stamped by the transaction envelope |
| Risks | Risk | Current Change Set and Change Request stamped by the transaction envelope |
| Team_Workload | Workload assignment | Current Change Set and Change Request stamped by the transaction envelope |
| Financial_Monitoring | Financial record | Current Change Set and Change Request stamped by the transaction envelope |

The fields are optional for ordinary records. When a record is changed through the approved Change Set workflow, the transaction envelope writes the current Change_Set_ID and Change_Request_ID. A later Change Set update replaces these current-row pointers.

Therefore, these two business-row fields are **latest transaction provenance**, not a complete immutable transaction history. The journal Operations_JSON, before-image attestation and audit events are the durable transaction history and must be preserved.

## 4. API idempotency ledger identity contract

API_Request_Ledger has a different actor contract:

- Request_ID is generated as a UUID for each ledger row. Missing or duplicate request IDs block dispatch and integrity-sensitive reset/import handling.
- Scope_Key is a SHA-256 digest of actor key, endpoint, Project scope and client idempotency key; uniqueness is enforced across retained ledger rows.
- Idempotency_Key is a client-supplied key subject to a 16–128 character validation. Global uniqueness is not required; the derived Scope_Key is the uniqueness boundary.
- Actor_ID stores ctx.user.userId / ctx.user.User_ID when available, otherwise normalized email. The authenticated user context maps userId from Users.User_ID.
- Project_ID is an operation-scope value extracted from endpoint arguments; it is not the same thing as the Change Set journal's required transaction-owner field.

The same field name Actor_ID therefore stores different representations in the two ledgers: a polymorphic User_ID/email value in the API idempotency ledger and normalized email in the Change Set journal.

## 5. Canonical design requirements

1. Separate stable actor identity from display/contact snapshot. Recommended canonical fields are Actor_User_ID (nullable where the trusted actor has no Users row) and Actor_Email (normalized immutable snapshot), with an explicit actor-kind/provenance rule where needed.
2. Preserve legacy Actor_ID values as source evidence. Classify an API ledger value only when it matches exactly one Users.User_ID or a normalized email under a deterministic rule. If zero or multiple matches exist, classify for manual review; do not guess.
3. Change Set journal rows must retain required Project and approved Change Request references, one transaction per request, unique Change_Set_ID, request fingerprint and before-image evidence.
4. The five business-row provenance pairs remain optional latest-transaction pointers. They must resolve to a journal and approved Change Request in the same Project when populated.
5. Do not attempt to reconstruct full historical transaction chains from the mutable business-row pointers. Use the journal and audit records as historical evidence.
6. Import preflight must validate journal primary-key uniqueness, request/project ownership, one-journal-per-request cardinality and all populated business-row provenance pointers before any destination rows are replaced.
7. Preserve idempotency scope semantics and uniqueness when migrating the API ledger; do not treat Idempotency_Key as globally unique.

## 6. Confirmed findings and controls

- PMS-SCH-028: same-named Actor_ID fields have incompatible identity semantics; canonical actor identity and provenance contract remains open.
- DEP-058: cross-component dependency for actor and transaction provenance.
- XWP-013: links WP-03 to permissions, migration, backend and testing.
- TST-REF-006: Change Set journal/request and affected-record provenance.
- TST-REF-007: canonical actor identity and legacy Actor_ID reconciliation.

## 7. Evidence boundary

The findings are based on current repository source and manifest definitions. No live spreadsheet values, historical Actor_ID values, TEST data or production data were inspected. No code, schema, database, binding or deployment changes were made.

## API_Request_Ledger field semantics — 2026-12-13

A targeted review of `Security.gs` `dispatchIdempotentMutationV2_`, `getIdempotencyLedgerSheet_`, `pruneExpiredIdempotencyLedgerRows_` and `invalidateCompletedIdempotencyReplays_` supports seven additional field classifications in `FIELD_DICTIONARY_BASELINE.csv`:

- `Endpoint`: required endpoint/function name.
- `Payload_Fingerprint`: generated SHA-256 digest of canonicalized request arguments; same-key/different-payload reuse is rejected.
- `Response_JSON`: serialized response retained for COMPLETED replay; empty during reservation and cleared for reset-invalidated/indeterminate states; malformed JSON blocks replay.
- `Created_At`, `Updated_At`, `Expires_At`: ISO-8601 UTC timestamps generated by the idempotency reservation/state machine; expiry is reservation time plus configured retention days.
- `Failure_Message`: optional diagnostic text, truncated by the writer; not a closed error-code vocabulary.

The ledger uses exact header parity before mutation, verifies reservation and state-transition after-images by read-back, and refuses duplicate/missing Request_ID or Scope_Key values. This field pass does not inspect actual ledger rows or establish live-data uniqueness. No runtime or database changes were made.


## 8. Change Set journal and business-row provenance consumer reconciliation — 2026-12-14

### 8.1 Writer, validator and reader

- `apiApplyApprovedChangeSet()` requires `Approvals.approve`, an active assigned Project, and a validated change-set envelope. `executeApprovedChangeSetAppsScript_()` verifies one transaction per approved Change Request, exact request fingerprint, approved same-Project Change Request, complete approval stages, source/target baseline identity/revisions and latest consecutive approved baseline history before writing.
- The adapter acquires ScriptLock, checks the 17-column Change_Set_Journal schema, validates Project/actor identity and writes a Prepared journal with before-image/fingerprint before business operations. `changeSetCleanPayload_()` stamps reserved `Change_Set_ID` and `Change_Request_ID` fields on supported business rows; callers cannot supply or override them. The adapter performs exact read-back after each row write and compensates in reverse order on failure.
- `apiReconcileChangeSetJournal()` is trusted-Administrator-only. It verifies one journal row, one same-Project request transaction, current approved Change Request/stages, approved baseline provenance, request fingerprint, before-image hash and Prepared audit evidence, then independently verifies business after-images/before-images. It never applies, restores or deletes business rows itself.
- The Journal has no dedicated UI reader or standard CSV export. The active `index.html` Change Management view displays Change Requests and Approval Stage History only; no callsite for `apiApplyApprovedChangeSet` or `apiReconcileChangeSetJournal` was found. Audit_Logs carries Prepared/apply/reconciliation events keyed by Change_Set_ID. Business row pointers are present in raw module exports but are not displayed in ordinary UI tables.

### 8.2 Existing pointer-bearing business domains

The current manifest contains both pointer columns on five domains: Main_WBS, Activities_Schedule, Risks, Team_Workload and Financial_Monitoring. Their pointers are optional on ordinary records and stamped by the Change Set envelope. They are mutable latest-transaction pointers, not full history; the journal and Audit_Logs preserve attempt evidence. Updated their relationship-register and dictionary evidence with the writer, read-back validator, Admin reconciliation reader, UI/report/export consumers and snapshot semantics.

### 8.3 Schema mismatch on Document_Register and Quality_Inspections

- `changeSetDomainConfig_()` and `changeSetDomainEditableFields_()` explicitly support Document_Register metadata updates and Quality_Inspections metadata updates. `changeSetCleanPayload_()` unconditionally stamps Change_Set_ID/Change_Request_ID for these domains too.
- The authoritative `DatabaseSchemaManifest.gs` headers and `FIELD_DICTIONARY_BASELINE.csv` contain neither pointer field on Document_Register or Quality_Inspections. The current relationship register consequently contains only five pointer-bearing domains.
- `Database.gs updateRecordById_()` iterates the physical header list and silently ignores update keys that are not columns. The Change Set adapter nevertheless includes both pointer values in its expected after-image. Exact read-back therefore fails; the adapter's immediate compensation comparison also cannot match the expected after-image, and the coordinator can mark the journal Rollback_Failed after the descriptive metadata write has persisted.
- Added **PMS-API-009 / DEP-114**. Before any business write, either add both provenance columns to the two tables' manifest/runtime header ensure/dictionary/relationship contract, or remove those domains from the Change Set allowlist. A preflight header assertion is required before Prepared/business writes. No assumption was made about live spreadsheet columns; this is a mismatch in the repository's canonical schema/source contract.

### 8.4 Existing journal history caveats

- The journal is one mutable row per Change_Set_ID. A fully Rolled_Back retry overwrites the same row's Operations_JSON, Request_Fingerprint and Before_Images_Hash; prior attempt payload is not retained in the journal. Existing DEP-070 remains; Audit_Logs preserve event hashes and affected-record envelopes.
- Administrator reconciliation stores only a hash of the submitted evidence note, not the original note. Existing PMS-GOV-008 / DEP-069 remains.
- Actor_ID and Reconciled_By are normalized email snapshots, not Users foreign keys. Preserve them as historical attribution. The five business pointers are not a substitute for immutable attempt history.

### 8.5 Disposition and boundary

Updated the five existing pointer relationship rows and field dictionary semantics. No missing fields were added to the live schema or dictionary; Document_Register/Quality_Inspections mismatch is tracked in PMS-API-009 / DEP-114. No other finding was added. No Change Set apply/reconcile endpoint, live journal/business row, baseline, approval row, export, TEST or Production resource was accessed or changed.


## 9. API Request Ledger source metadata and state-transition reconciliation — 2026-12-16

A targeted continuation of the existing API idempotency source audit reconciled the remaining Actor_ID, Project_ID and Status field behavior against Security.gs. Their three dictionary metadata classifications and matching WP-03 FIELD rows are now VERIFIED_SOURCE_REVIEW; the three corresponding dictionary/crosswalk matrix records were synchronized. Project_ID source requiredness is conditional by endpoint scope, and Status is system-generated on reservation.

- Actor_ID is populated from the authenticated Users.User_ID when the context resolves a user; otherwise the source stores normalized authenticated email. The token participates in Scope_Key derivation and is not a single-type User FK. This remains distinct from Change_Set_Journal.Actor_ID, which is an email snapshot.
- Project_ID is extracted by idempotencyProjectScope_ from endpoint arguments. Project-first operations carry the Project scope; explicitly allowlisted global mutations may carry blank. This field is operation-scope evidence, not an authorization decision.
- Status starts as IN_PROGRESS before business dispatch. A verified successful response becomes COMPLETED with Response_JSON. An uncertain mutation outcome or oversized response becomes INDETERMINATE and blocks automatic replay. Database reset changes COMPLETED to RESET_INVALIDATED and clears Response_JSON.
- Replay returns only a matching, unexpired COMPLETED response. RESET_INVALIDATED, IN_PROGRESS and INDETERMINATE block automatic re-execution. Cleanup removes only expired COMPLETED/RESET_INVALIDATED rows, while IN_PROGRESS and INDETERMINATE are not pruned. An expired matching COMPLETED/RESET_INVALIDATED row can be reused by replacing its reservation record.

The source state behavior is now classified; the target contract is not closed. In particular, the inspected source has no automated INDETERMINATE reconciliation/expiry path, expired reservation reuse can replace prior row history, and target authorization/replay, actor typing, scope allowlisting, immutable history and canonical fingerprint-version rules still require approval. Keep the dedicated idempotency state domain separate from business workflow statuses.

The Change_Set_Journal's 17 source fields remain source-verified. Its target gaps remain the immutable Change_Set_Attempts design candidate, preservation of earlier retry payloads, durable reconciliation evidence content and the five mutable latest-transaction business pointers. The Document_Register/Quality_Inspections Change Set pointer/header mismatch remains PMS-API-009 / DEP-114.

No new finding, dependency, relationship or test ID was created. Semantic review and acceptance/test statuses were not promoted; all related tests remain NOT_STARTED. No live ledger/journal row, source code, runtime schema, database, spreadsheet, TEST or Production resource was modified or accessed.
