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
