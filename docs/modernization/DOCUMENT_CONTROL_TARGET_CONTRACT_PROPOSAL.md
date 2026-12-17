# Document Control Target Contract Proposal

**Status:** PROPOSAL FOR REVIEW — not a binding physical schema and not implementation authorization  
**Decision authority:** DEC-020 and DEC-021 are binding policy decisions. This document proposes the target contracts needed to implement those decisions safely.

## 1. Governing constraints

- Canonical application hierarchy remains **Project → Module → Activity → Task → Sub-Task**. Document Control is a Project-scoped feature and must not introduce source-era hierarchy names into target resources, fields, APIs or UI.
- Preserve historical document records, revision numbers, IDs, rejection evidence, transmittal numbers and receipt snapshots wherever possible.
- Do not guess revision predecessors, intended recipients or external identities.
- Keep authorization, Project assignment, active-Project, actor identity, audit and locking controls independent.
- Zero additional operating cost; isolated offline validation before TEST; TEST validation before Production; no Production change without separate explicit authorization.
- DEC-020/021 do not authorize runtime code, schema initialization, live storage, migration, TEST/DEVELOP mutation, email dispatch or deployment.

## 2. Source-backed current-state contract

The current `Document_Register` schema has 26 fields. It stores revision identity/status, transmittal number/issuer/issue time, receipt actor/time/comments, review/approval snapshots, Drive file reference and `Supersedes_Document_Record_ID`. It has no persisted intended-recipient assignment, external-recipient identity or revision-attempt event relation.

Current revision behavior:
- `apiCreateDocumentRevision` computes max revision + 1, selects the highest-numbered Approved revision, and blocks creation whenever the latest numbered revision is not Approved.
- `apiSubmitDocumentRevisionForReview` accepts Draft only.
- `apiApproveDocumentRevision` and `apiRejectDocumentRevision` accept UnderReview only.
- Rejection writes the current status/reviewer fields; no reopen/resubmit endpoint or append-only review-attempt table exists.
- The full historical supersession chain is not validated before extension (PMS-SCH-024 / DEP-055).

Current transmittal behavior:
- Submission issues a transmittal number and stores issuer/time on the revision row.
- The receipt endpoint accepts a caller-supplied email, verifies it equals the authenticated user's email and that the user is active in the Project, but does not compare the caller with a persisted intended-recipient assignment.
- The current schema has no recipient assignment relationship. Historical receipt snapshots do not prove intended-recipient assignment.

These are source observations, not target naming or schema conventions.

## 3. DEC-020 — rejected revision recovery

### 3.1 Binding policy

Both recovery paths are supported:

1. **Reopen/resubmit the same revision:** a rejected revision may be reopened through a controlled transition. Resubmission is a new review attempt. The original rejection event, reason/comments, reviewer identity and timestamp remain permanently inspectable.
2. **Create a new sequential revision:** a new revision may be created after a rejection when an Approved predecessor exists. It links to the latest Approved predecessor, not to the rejected revision.

Neither path deletes or overwrites the rejected record or its review history.

### 3.2 Proposed invariants

- Revision identity is unique within `Project_ID + Document_Number + Revision`; `Document_Record_ID` remains stable.
- The next new revision number is one greater than the maximum revision number already recorded, including rejected revisions. Rejected revision numbers are never reused.
- `Supersedes_Document_Record_ID` on a new revision identifies the latest Approved predecessor for the same Project and Document_Number. A rejected revision is never a predecessor.
- A revision with no Approved predecessor may use the same-revision reopen/resubmit path. A new revision without an Approved predecessor is not permitted until the first revision is approved. This is a recommended safe default for review, not an additional user-approved policy.
- Only the latest numbered revision may be reopened. An older rejected revision cannot be reopened after a later revision exists; this prevents parallel branches. The new-revision path remains available from the latest Approved predecessor.
- Under the Project-scoped lock, the writer validates uniqueness, maximum sequence, predecessor cardinality/scope/status and the full existing chain before any write.
- Submitter/reviewer segregation remains mandatory under the existing governance finding. A submitter cannot approve or reject their own revision.
- The exact action required for reopen/resubmit must be reconciled with DEC-019's canonical resource/action applicability. Existing Create/Edit/Approve boundaries must not be bypassed.

### 3.3 Proposed append-only event model

Introduce a logical `Document_Revision_Events` relation (physical table and ordered fields remain for schema review). Each event records:
- immutable event ID and Project/document-revision identity;
- event type (created, submitted, rejected, approved, reopened, resubmitted);
- prior and resulting workflow state;
- actor User identity plus identity snapshot;
- event timestamp, reason/reviewer comments and request/audit correlation;
- monotonically ordered attempt/event sequence.

The current revision row may expose the current workflow state for efficient reads, but it is not the sole evidence of review history. Reopen/resubmit appends events; it never erases the original rejection. Event append and current-state update must be atomic or have explicit fail-closed reconciliation.

## 4. DEC-021 — internal and external transmittal recipients

### 4.1 Binding policy

A transmittal may be assigned to a registered internal PMS-VRY user or a formally registered external recipient. The two classes use distinct identity, authorization and verification rules. A caller-supplied email address alone never proves assignment or identity.

### 4.2 Proposed logical entities and relationships

The following are conceptual target entities for review; they are not approved physical headers:

- **External_Recipients:** stable `External_Recipient_ID`, registered identity/display information, verified contact-point metadata, lifecycle state and actor/time provenance. External identities are not inserted into the internal Users namespace and are not inferred from free-text names or email snapshots.
- **Document_Transmittals:** stable transmittal identity, Project_ID, Document_Record_ID, transmittal number, issue state and immutable issuer/time evidence. This separates the communication/receipt lifecycle from the revision record.
- **Transmittal_Recipient_Assignments:** explicit assignment from one transmittal to exactly one recipient identity per assignment. `Recipient_Type` distinguishes internal User from external recipient; exactly one of `User_ID` or `External_Recipient_ID` is populated. Assignment history is append-only; reassignment closes/supersedes the prior assignment and records the authorized actor, time and reason.
- **Transmittal_Receipts:** append-only receipt evidence tied to the exact assignment and transmittal, with recipient identity, verification evidence reference, receipt timestamp, comments and request/audit correlation. A receipt cannot be reassigned or overwritten.

Relationship invariants:
- Every assignment resolves to exactly one registered recipient of the declared type.
- The transmittal, document revision, recipient assignment and receipt share the same Project scope.
- Internal recipients resolve to one active `User_ID` and must satisfy the applicable Project authorization at receipt time.
- External recipients resolve to one active `External_Recipient_ID` and must pass a separate verified-recipient challenge before receipt is accepted.
- A recipient cannot acknowledge a transmittal merely by supplying their own email. The authenticated/proven identity must match the active persisted assignment.
- Recipient reassignment is a separate authorized operation and does not rewrite prior assignments or receipts.
- Duplicate receipts are rejected without modifying the first receipt.

### 4.3 External identity verification — open technical design

The external verification mechanism must be compatible with zero additional operating cost and must not assume a paid identity provider. Candidate approaches must be assessed against the actual Apps Script deployment/access model, email quotas, token confidentiality, replay protection, expiry, rate limits, auditability and external-user usability before selection.

At minimum:
- register and verify the external recipient before assignment;
- use an assignment-bound, short-lived, single-use proof;
- store only a protected verifier/hash, not a reusable plaintext bearer secret;
- bind proof to the exact transmittal and recipient assignment;
- enforce expiry, attempt limits, revocation and one-time consumption under lock;
- never expose proof material in ordinary read APIs, logs, reports or exports;
- record successful and denied receipt attempts safely without logging secret values.

No specific delivery channel or authentication mechanism is selected by this proposal. No email is sent as part of this design review.

## 5. Historical migration and reconciliation

- Preserve existing Document_Record_ID, revision numbers, status, supersession references, issuer/receipt snapshots, Drive_File_ID and timestamps.
- Validate duplicate revision identities, missing or multiple predecessors, cross-Project/document links, gaps and cycles before migrating a revision chain. Do not repair automatically.
- Existing `Transmittal_Received_By` is historical receipt attribution only; it does not prove who was intended to receive the transmittal.
- Historical transmittals with no contemporaneous assignment evidence remain unassigned/unverified. Do not infer an internal user or create an external recipient from an email snapshot.
- Keep historical source fields as migration evidence only; target fields and API contracts use canonical names and typed identity references.
- Any ambiguous row is quarantined/classified for review, with source IDs and evidence preserved.

## 6. Acceptance coverage

- **TST-DOC-002:** both DEC-020 paths, immutable rejection events, revision numbering, latest Approved predecessor, no-predecessor behavior, authorization, segregation, event ordering, concurrency and rollback/reconciliation.
- **TST-DOC-003:** internal and external identity paths, exact assignment, Project/revision/transmittal scope, inactive/unverified/unassigned denial, token expiry/replay/attempt limits, reassignment history, duplicate receipt, no secret disclosure and historical unassigned records.
- Isolated TEST execution remains subject to explicit authorization. These tests remain NOT_STARTED.

## 7. Open design questions before schema freeze

1. **Recipient cardinality:** Should one transmittal support exactly one assigned recipient, or multiple independently assigned recipients with separate receipt records? Recommendation: support multiple recipients through one assignment/receipt per recipient, while allowing a single recipient as the common case. This is not yet approved.
2. **External verification channel:** Select only after a zero-cost Apps Script/platform feasibility and security review.
3. **Physical schema:** Confirm ordered headers, keys, unique constraints, indexes, retention and append-only enforcement after logical relationships and acceptance cases are reconciled.

## 8. Status boundary

DEC-020 and DEC-021 are binding policy decisions. This document is a target-contract proposal only. PMS-DOC-002 / DEP-123 / XWP-059 and PMS-DOC-003 / DEP-132 / XWP-065 remain OPEN; TST-DOC-002 and TST-DOC-003 remain NOT_STARTED. No application source, physical schema, live data, TEST/DEVELOP/Production resource, migration, email dispatch or deployment has been changed or authorized.
