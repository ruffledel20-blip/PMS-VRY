# Change Set Journal Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Read-only source review of Change_Set_Journal field semantics, write/retry lifecycle, reconciliation and audit evidence retention.  
**Result:** Two confirmed auditability findings; no runtime or data changes.

## 1. Journal field contract

The current 17-column journal is a transaction record, not a generated business entity:

- `Change_Set_ID` is caller-supplied, constrained to a safe 1–80 character identifier, and unique across the journal. The adapter rejects duplicate rows and cross-Project reuse.
- `Project_ID` is the authenticated active Project owner. `Change_Request_ID` must identify one approved same-Project Change Request; the adapter permits at most one journal transaction per Project/Change Request.
- `Actor_ID` is the normalized authenticated actor email snapshot, not a Users.User_ID FK.
- `Status` values are Prepared, Committed, Rolled_Back and Rollback_Failed. A fully rolled-back transaction can be retried; Prepared/Rollback_Failed can be resolved by trusted Administrator reconciliation.
- `Operations_JSON` stores the normalized operations and before-images for the current/last attempt. It is not append-only across retries.
- `Request_Fingerprint` is SHA-256 over the canonical Change Set request. `Before_Images_Hash` is SHA-256 over the prepared operations and captured before-images.
- `Failure_Message` and `Rollback_Errors_JSON` preserve the current/last failure and compensation outcome. `Created_At` is retained from the first attempt; `Updated_At` changes on journal transitions.
- `Reconciliation_Outcome` is CONFIRM_COMMITTED or CONFIRM_ROLLED_BACK. `Reconciliation_Evidence_Hash` is a SHA-256 hash of reconciliation metadata and the supplied evidence note. `Reconciliation_Previous_Status`, `Reconciled_By` and `Reconciled_At` record the prior state, trusted Administrator email snapshot and event timestamp.

The field dictionary now records all 17 fields and their current source semantics.

## 2. Reconciliation evidence content is discarded — PMS-GOV-008

`apiReconcileChangeSetJournal` requires a 20–2,000 character evidence note. It computes a fingerprint over schema, Project_ID, Change_Set_ID, disposition and the note. The journal update stores only `Reconciliation_Evidence_Hash`; the reconciliation audit event also stores only the hash, actor, prior status, disposition and affected operation count. No raw evidence note or durable document reference is persisted.

Impact: a later reviewer can verify a hash only if the original note is available from an external source, but the current API does not capture that source. The content of the Administrator's rationale cannot be independently reviewed from the PMS-VRY audit trail.

Required design: persist the evidence note in a restricted audit field or require a durable same-Project Document_Register evidence reference, while retaining the hash. Access should remain limited to authorized audit reviewers/Administrators.

## 3. Rolled-back retry overwrites previous attempt evidence — PMS-SCH-030

`executeApprovedChangeSetAppsScript_` permits retry when a prior journal row is Rolled_Back, its rollback error array is empty and a failure message is present. The new Prepared journal image is written to the same row keyed by Change_Set_ID. This replaces the prior `Operations_JSON`, `Before_Images_Hash`, `Failure_Message` and rollback details; prior reconciliation metadata is explicitly cleared.

The Prepared audit event records the before-image hash and affected-record summary, not the full operation/before-image payload. The apply-attempt audit event similarly records affected records, while the journal is described as the authoritative outcome. Therefore, after a same-ID retry, the prior attempt's detailed before-image and failure evidence is no longer retrievable from the journal or audit event.

Required design: preserve a stable parent Change_Set_ID and append a distinct immutable attempt record for every execution/retry, with attempt sequence/ID, Operations_JSON, before-images, hashes, failure/rollback details and attempt-specific reconciliation. Never overwrite an earlier attempt's evidence.

## 4. Lifecycle and deletion

The source exposes journal insert/update through the Change Set adapter and Administrator reconciliation; no normal journal delete/archive API was found. The adapter validates the 17-column schema, same-Project ownership, one journal row per Change_Set_ID and one transaction per Change Request. Reconciliation requires independent verification of business after-images or before-images and corresponding audit evidence. The journal must remain historical transaction evidence; future schema/migration work must preserve every attempt and reconciliation record.

## 5. Control status

PMS-GOV-008 / DEP-069 / XWP-020 / TST-GOV-005 and PMS-SCH-030 / DEP-070 / XWP-021 / TST-SCH-005 are audit/design items only. No application source, runtime manifest, database, spreadsheet, binding, TEST data or production data was modified. No migration, deployment or paid service was used.


## 6. Canonical target and migration disposition — 2026-12-15

The current source journal is one mutable row per Change_Set_ID and cannot preserve retry history: Operations_JSON, request/before-image hashes, failure/rollback details and reconciliation state are overwritten on retry. The target candidate is a stable Change_Set_Journal parent (Change_Set_ID, Project_ID, Change_Request_ID and first Created_At) plus a proposed immutable Change_Set_Attempts child with Change_Set_Attempt_ID, Attempt_Sequence, parent FK, per-attempt actor snapshot, Status, Operations_JSON/before-images, fingerprints/hashes, failure/rollback details and attempt-specific reconciliation. Parent current status/Updated_At may be derived from the latest attempt. This child entity is a design candidate only and is not in the approved schema inventory.

The 17 source fields are mapped accordingly in WP03 crosswalk. Historical source values describe only the current/last attempt for mutable fields. Earlier attempts may be reconstructed only from exact Audit_Logs evidence; where full Operations_JSON/before-images are absent, record a history gap rather than fabricating an attempt. The source Reconciliation_Evidence_Hash does not preserve the original Administrator note; target must persist the note or a durable same-Project Approved Document_Record_ID reference alongside the hash. Historical missing notes cannot be recreated from hashes.

The target remains subject to PMS-SCH-030/DEP-070 and PMS-GOV-008/DEP-069. Existing TST-SCH-005 and TST-GOV-005 remain NOT_STARTED. No journal row, Change Set, runtime source, TEST or Production resource was accessed or changed.


## 6. Canonical target and migration disposition — 2026-12-15

The current source journal is one mutable row per Change_Set_ID and cannot preserve retry history: Operations_JSON, request/before-image hashes, failure/rollback details and reconciliation state are overwritten on retry. The target candidate is a stable Change_Set_Journal parent (Change_Set_ID, Project_ID, Change_Request_ID and first Created_At) plus a proposed immutable Change_Set_Attempts child with Change_Set_Attempt_ID, Attempt_Sequence, parent FK, per-attempt actor snapshot, Status, Operations_JSON/before-images, fingerprints/hashes, failure/rollback details and attempt-specific reconciliation. Parent current status/Updated_At may be derived from the latest attempt. This child entity is a design candidate only and is not in the approved schema inventory.

The 17 source fields are mapped accordingly in WP03 crosswalk. Historical source values describe only the current/last attempt for mutable fields. Earlier attempts may be reconstructed only from exact Audit_Logs evidence; where full Operations_JSON/before-images are absent, record a history gap rather than fabricating an attempt. The source Reconciliation_Evidence_Hash does not preserve the original Administrator note; target must persist the note or a durable same-Project Approved Document_Record_ID reference alongside the hash. Historical missing notes cannot be recreated from hashes.

The target remains subject to PMS-SCH-030/DEP-070 and PMS-GOV-008/DEP-069. Existing TST-SCH-005 and TST-GOV-005 remain NOT_STARTED. No journal row, Change Set, runtime source, TEST or Production resource was accessed or changed.
