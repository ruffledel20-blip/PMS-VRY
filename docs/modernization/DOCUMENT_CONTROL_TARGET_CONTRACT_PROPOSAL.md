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

The current source `Document_Register` schema has 26 fields. It stores revision identity/status, transmittal number/issuer/issue time, one receipt actor/time/comments snapshot, review/approval snapshots, Drive file reference and a source supersession reference. It has no persisted intended-recipient assignment, external-recipient identity or revision-attempt event relation. `Document_Register` and `Document_Record_ID` are source/migration references, not approved target entity or field names.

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
- **Transmittal_Recipient_Assignments:** explicit assignment from one transmittal to exactly one recipient identity per assignment. One transmittal may have multiple assignments; `Recipient_Type` distinguishes internal User from external recipient; exactly one of `User_ID` or `External_Recipient_ID` is populated. Assignment history is append-only; reassignment before issue closes/supersedes the prior assignment and records the authorized actor, time and reason. The complete recipient set is frozen at issue; after issue, corrections require cancellation/supersession and a newly issued transmittal.
- **Transmittal_Receipts:** append-only receipt evidence tied to the exact assignment and transmittal, with recipient identity, verification evidence reference, receipt timestamp, comments and request/audit correlation. Each assignment can have at most one accepted receipt; one recipient's receipt never acknowledges another recipient. A receipt cannot be reassigned or overwritten.

Relationship invariants:
- Every assignment resolves to exactly one registered recipient of the declared type; one transmittal may have one or many assignments.
- The complete recipient assignment set must be validated and frozen before transmittal issue. After issue, no recipient may be silently added, removed or replaced; correction requires an audited cancellation/supersession and a new transmittal.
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

1. **Recipient cardinality:** Resolved by DEC-022: one transmittal supports multiple independently assigned recipients, each with its own receipt; one recipient is the one-assignment case.
2. **External verification channel:** Select only after a zero-cost Apps Script/platform feasibility and security review.
3. **Physical schema:** Confirm ordered headers, keys, unique constraints, indexes, retention and append-only enforcement after logical relationships and acceptance cases are reconciled.

## 8. Status boundary

DEC-020 and DEC-021 are binding policy decisions. This document is a target-contract proposal only. PMS-DOC-002 / DEP-123 / XWP-059 and PMS-DOC-003 / DEP-132 / XWP-065 remain OPEN; TST-DOC-002 and TST-DOC-003 remain NOT_STARTED. No application source, physical schema, live data, TEST/DEVELOP/Production resource, migration, email dispatch or deployment has been changed or authorized.

## 9. Source-backed endpoint authorization, UI and read contract

### 9.1 Current endpoint action map

The current source maps the five reviewed workflow operations as follows. This is a description of the existing source, not approval of target resource/action names or future action applicability.

| Current endpoint | Current permission/action | Source checks and state transition |
|---|---|---|
| `apiCreateDocumentRevision` | `Document_Control.create` | Project assignment; rechecks permission under lock; rejects archived Project; creates Draft and selects the latest Approved predecessor; requires next sequential revision. |
| `apiSubmitDocumentRevisionForReview` | `Document_Control.edit` | Project assignment; rechecks under lock; rejects archived Project; Draft → UnderReview; also creates/records transmittal number, issuer and issue time. |
| `apiApproveDocumentRevision` | `Document_Control.approve` | Project assignment; rechecks under lock; UnderReview → Approved; stamps reviewer/approver. |
| `apiRejectDocumentRevision` | `Document_Control.approve` | Project assignment; rechecks under lock; UnderReview → Rejected; stamps reviewer and reason/comments. |
| `apiAcknowledgeDocumentTransmittal` | `Document_Control.edit` | Project assignment; rechecks under lock; caller email must equal authenticated email and active Project user; issued transmittal required; duplicate receipt denied; receipt snapshot written once. |

The central `assertPermission_` rejects writes to archived Projects before the administrator shortcut; `assertProjectAssignment_` is also enforced. The target must preserve those checks and the under-lock reauthorization/ownership checks. Target endpoint names and exact resource/action applicability must be resolved against the binding authorization matrix; do not create a bypass or infer a new privileged action.

### 9.2 Source-backed workflow gaps and UI/read contract

- **Reviewer independence (PMS-GOV-005 / DEP-064):** approval and rejection do not compare the authenticated reviewer with `Submitted_By`. A user with both Edit and Approve can decide their own submission. Both target review decisions and any reopened review attempt must enforce reviewer != submitter and preserve reviewer identity/time.
- **Drive file integrity (PMS-DOC-001 / DEP-063):** Draft creation requires a nonblank `Drive_File_ID`, but does not verify that the file exists or is accessible. The target must validate file identity/access at a controlled write boundary and during migration preflight; never replace or repair a file reference silently.
- **Transmittal lifecycle coupling:** current `apiSubmitDocumentRevisionForReview` issues the transmittal as part of submission. Target design must distinguish review submission from transmittal preparation/issue and recipient assignment so that an issued communication has a complete, immutable recipient set and provenance. Whether the final UI exposes one combined guided workflow or separate steps is a usability choice; persisted lifecycle events must remain distinct.
- **Current UI:** Document Control shows a seven-column Document Register list and forms for Draft creation, submit/approve/reject, and receipt. The receipt form asks the caller to type “Your registered recipient email”; that field is not server-side assignment evidence. There is no UI for revision-attempt history, controlled reopen/resubmit, external recipient registration, explicit recipient assignment/reassignment or per-recipient receipts.
- **Current read model:** `apiGetGovernanceData` returns Project-scoped document rows under Document_Control view access. Target read APIs must expose appropriately filtered revision-event history, recipient assignments and receipts without leaking external verification secrets or unauthorized Project data. The read model must preserve historical source snapshots separately from verified target identity links. A transmittal may have multiple recipients, and each assignment/receipt is independently visible only to authorized Project-scoped readers.
- **Current source transmittal semantics:** the source revision row stores one historical receipt snapshot. It is migration evidence only. The target follows DEC-022: multiple assignments per transmittal, one recipient per assignment and at most one independent accepted receipt per assignment. A single-recipient transmittal is the one-assignment case.

### 9.3 Required target endpoint/use-case inventory (proposed)

The target contract must cover, at minimum: create revision; submit review attempt; approve/reject review attempt; reopen a rejected revision; resubmit a reopened revision; register/verify an external recipient; assign/reassign recipient(s); issue transmittal; acknowledge receipt; and read revision/recipient/receipt history.

For each use case specify: exact Project and record ownership; active Project state; stable actor and recipient identity; exact authorization resource/action from the approved matrix; independent submitter/reviewer rule; state transition; concurrency/lock behavior; append-only event and audit writes; idempotency/replay eligibility; exact read-back; failure/compensation behavior; UI; import/export; and migration exception handling. A missing, ambiguous or non-applicable permission mapping must fail closed.

## 10. Session source-review result and design boundary

This continuation rechecked `Governance.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`, `index.html`, the endpoint authorization crosswalk, relationship register and affected audit/dependency/test rows. It confirms the already registered PMS-GOV-005 / DEP-064 reviewer-segregation gap and PMS-DOC-001 / DEP-063 Drive file verification gap; it does not create duplicate findings.

Recipient cardinality is binding under DEC-022: multiple assignments per transmittal, one recipient per assignment and independent receipt per assignment. The logical/physical schema remains a proposal; external verification and runtime implementation remain unapproved.

## 11. Proposed endpoint-to-authorization mapping under DEC-019

DEC-019 binds the canonical 28-resource × 9-action matrix. For `Document_Control`, the applicable actions are `view`, `create`, `edit` and `approve`; `delete` is conditional only for eligible non-approved revisions through the controlled Change Set documents domain; `import`, `export`, `archive` and `restore` are not applicable. The target must not add a new resource key or action to support DEC-020/021.

The following is the proposed endpoint mapping for target design review. It uses only DEC-019-applicable actions and is not yet an endpoint implementation authorization:

| Target use case | Proposed authorization | Boundary |
|---|---|---|
| Create a new document revision | `Document_Control.create` | Project-scoped; next sequence; latest Approved predecessor; immutable history. |
| Submit a Draft or reopened revision for review | `Document_Control.edit` | Project-scoped; appends a review-attempt event; submitter identity fixed for that attempt. |
| Approve or reject a review attempt | `Document_Control.approve` | Project-scoped; reviewer must differ from that attempt's submitter; decision event append-only. |
| Reopen a Rejected revision | `Document_Control.approve` (proposed) | Controlled workflow transition, not ordinary record edit; reason required; prior rejection retained; new attempt ID created. |
| Register an external recipient | `Document_Control.create` | Internal authorized actor creates a durable external identity; duplicate/ambiguous identities fail closed. |
| Update or deactivate an external recipient | `Document_Control.edit` | Explicit actor/reason/time audit; cannot rewrite past assignments or receipts. |
| Assign or reassign a transmittal recipient | `Document_Control.edit` | Exact Project/document revision/transmittal; explicit assignment history; reassignment never overwrites prior assignment. |
| Issue a transmittal | `Document_Control.edit` | Separate issue event after required recipient assignment(s) are persisted; immutable issuer/time and issued content reference. |
| Acknowledge receipt — internal recipient | `Document_Control.edit` | Authenticated active User_ID must equal exact assigned recipient and have Project authorization. |
| Acknowledge receipt — external recipient | Scoped single-use recipient proof, not a new permission action | Proof is bound to exact registered external identity + assignment + transmittal; no general-purpose bearer-token administration or new permission resource/action. |
| Read revision, recipient and receipt history | `Document_Control.view` | Project-scoped; secrets/verifiers excluded; historical snapshots distinguished from verified identity links. |

The `approve` mapping for reopening is a proposal because the action governs a controlled workflow transition; it must be checked against the detailed role/grant model and target endpoint contract before the authorization matrix is frozen. The other mappings are also subject to endpoint-specific preflight, ownership, active-state, segregation, lock, audit, replay and read-back tests.

**Explicit exclusions:** Do not use `Document_Control.delete` to reopen, replace or repair a rejected revision. DEC-019 makes Delete conditional only through the approved Change Set documents domain for eligible non-approved revisions; it is not a general recovery action. Do not add `dispatch`, a new recipient resource key, or Document_Control import/export/archive/restore actions. A verified external receipt proof is a narrowly scoped authentication challenge, not a general dispatch or token-management permission.

## 12. Zero-additional-cost external recipient verification feasibility

### 12.1 Platform facts verified from current Google documentation

Google documents the Apps Script web-app access settings as `MYSELF`, `DOMAIN`, `ANYONE` (any logged-in user) and `ANYONE_ANONYMOUS` (any user, including users not logged in). A web app can execute as the deploying user or as the accessing user. These are deployment-level settings, not application code defaults. See:
- [Apps Script web app deployment and permissions](https://developers.google.com/apps-script/guides/web)
- [Web app manifest access and executeAs values](https://developers.google.com/apps-script/manifest/web-app-api-executable)

Google documents MailApp as a built-in send-only service with `getRemainingDailyQuota()`. Published daily recipient quotas currently list 100 recipients/day for consumer accounts and 1,500/day for Workspace accounts; quota is per user, resets 24 hours after first request and can change without notice. The current documented maximum is 50 recipients per message. See:
- [Apps Script service quotas](https://developers.google.com/apps-script/guides/services/quotas)
- [MailApp reference](https://developers.google.com/apps-script/reference/mail/mail-app)

Apps Script PropertiesService is a simple string key/value store shared by the script, with current documented total storage of 500 KB per property store and 9 KB per value. It is suitable for small configuration, not the authoritative append-only recipient/receipt ledger. See [Properties Service](https://developers.google.com/apps-script/guides/properties).

### 12.2 Feasible candidate — conditional, not yet approved

A candidate with no additional paid provider is:
1. An internal authorized user registers an external recipient and verifies control of the contact email.
2. An internal authorized user assigns that registered identity to a specific Project + document revision + transmittal.
3. The application issues a short-lived, single-use challenge bound to that exact assignment and sends it using the built-in MailApp service.
4. The external recipient opens a narrowly scoped web-app verification route and submits the challenge. The server validates the protected challenge verifier, expiry, attempt count, assignment state and one-time use under lock.
5. The server records an immutable receipt against the exact assignment. The challenge secret is never returned by ordinary read APIs, written to audit logs or stored in plaintext as the authoritative verifier.

This candidate must use an authenticated/authorized internal registration and assignment flow. The external challenge route must expose no general Project data or ordinary authenticated RPC surface. A successful challenge proves control of the registered email channel at that time; it does not establish legal identity or non-repudiation beyond that channel.

### 12.3 Feasibility limits and unresolved deployment facts

- If the deployed app permits only `DOMAIN` or `ANYONE`, recipients without an eligible Google login may not be able to use the challenge route. The no-login path requires `ANYONE_ANONYMOUS`, if allowed by the actual account/domain administrator and deployment policy.
- If the app executes as the accessing user, external recipients may be required to authorize Google scopes and may not have the required app/data permissions. A deployment executing as the deploying user is the more plausible model for a narrowly scoped challenge route, but increases the need for strict server-side scoping, secret handling and abuse controls.
- The repository does not contain an `appsscript.json` deployment manifest or evidence of the current deployed web-app `access` / `executeAs` settings. The actual owner account type, domain restrictions, MailApp authorization, quota availability and deployment policy have not been verified. Therefore the candidate is **conditionally feasible**, not confirmed.
- MailApp quotas are finite and can change. Before sending, inspect remaining quota; if unavailable, do not bypass the limit or switch to a paid sender. Keep the assignment in a clear delivery-pending state and allow an authorized retry after quota availability. No delivery or receipt may be falsely marked complete.
- Use a dedicated persisted challenge/attempt ledger with hashed verifier, exact assignment ID, expiry, attempt counter, consumed/revoked state and timestamps. Do not use PropertiesService as the business record or store reusable plaintext secrets. Enforce rate limits and lock-protected one-time consumption.
- If anonymous deployment is disallowed, or MailApp cannot be authorized within the existing zero-cost account, the external receipt path is not yet feasible under current constraints. Keep external receipt fail-closed; do not silently fall back to caller-entered email or an unapproved paid service.

### 12.4 Decision and evidence boundary

No external verification channel is selected or approved by this section. It is a feasibility assessment only. The next required evidence is the actual Apps Script deployment access/executeAs setting, account type and administrator policy, plus MailApp authorization/quota confirmation in an authorized non-Production environment. Do not inspect or change live deployment settings without separate authorization.


## 13. DEC-022 — transmittal recipient cardinality and issue boundary

DEC-022 makes multiple recipients with independent receipts binding policy. The target relationship is:

- One Document Transmittal belongs to one Project and one document revision.
- One transmittal has one or more recipient assignments; each assignment belongs to exactly one transmittal and resolves to exactly one registered internal User or external recipient.
- One assignment has zero or one accepted receipt; each accepted receipt references exactly one assignment and cannot satisfy another assignment.
- The transmittal's complete recipient set is validated and frozen at issue. After issue, no recipient may be silently added, removed or replaced; correction requires an audited cancellation/supersession and a new transmittal with a newly validated recipient set.
- Before issue, assignment corrections are authorized, versioned and audited. Reassignment never mutates a prior assignment or receipt.
- Duplicate accepted receipts are denied. Denied/failed verification attempts belong in protected security/audit evidence, not as accepted receipt rows.
- A transmittal with one recipient remains valid; no special single-recipient schema or alternate workflow is required.

The logical cardinalities are now decided; physical headers, keys, uniqueness constraints, indexes, event retention, API contracts and acceptance implementation remain subject to schema reconciliation. This decision does not authorize source/runtime changes, schema initialization, live data access, TEST/DEVELOP/Production mutation, migration, email dispatch or deployment.


## 14. DEC-022 logical relationship contract — reconciled proposal

The following entity names and keys are canonical target candidates for design review, not approved physical table names, ordered headers, types, indexes or schema initialization instructions. The source table name `Document_Register` and its identifiers remain migration evidence only.

| Candidate target entity | Candidate identity | Purpose |
|---|---|---|
| `Document_Revisions` | `Document_Revision_ID` | One immutable revision identity; source IDs preserved only through explicit collision-safe mapping. |
| `Document_Revision_Review_Attempts` | `Review_Attempt_ID` | Append-only submission/reopened resubmission attempt; unique monotonic sequence per revision and immutable submitter/time. |
| `Document_Revision_Events` | `Revision_Event_ID` | Append-only create/submit/reject/approve/reopen/resubmit events, linked to exact attempt where applicable. |
| `External_Recipients` | `External_Recipient_ID` | Project-scoped registered external identity and verified contact metadata. |
| `Document_Transmittals` | `Transmittal_ID` | One Project and one document revision per transmittal; separate preparation/issue/cancel/supersede lifecycle. |
| `Transmittal_Recipient_Assignments` | `Recipient_Assignment_ID` | One assignment to exactly one registered internal User or external recipient; multiple assignments per transmittal. |
| `Transmittal_Recipient_Assignment_Events` | `Assignment_Event_ID` | Append-only assignment/reassignment/supersession evidence. |
| `Transmittal_Receipts` | `Receipt_ID` | Zero or one accepted immutable receipt per assignment. |
| `Transmittal_Recipient_Verification_Attempts` | `Verification_Attempt_ID` | Persisted external challenge/attempt ledger; protected verifier only, exact assignment binding and one-time consumption. |
| `Document_Transmittal_Events` | `Transmittal_Event_ID` | Append-only issue/cancel/supersede lifecycle events and recipient-set freeze evidence. |

### 14.1 Relationship and cardinality invariants

1. Each revision belongs to exactly one Project. Revision identity/sequence is scoped to Project + document-number series; validate all predecessors, uniqueness, sequence, scope and cycles before extension.
2. Each review attempt belongs to exactly one revision; a revision may have many attempts. Each attempt has one immutable submitter identity/time. Reopening creates a new attempt and never resets the rejected attempt.
3. Each revision event belongs to exactly one revision. Review events reference exactly one attempt; revision creation may have no attempt. Event sequence is unique/monotonic within the revision. Decision actor differs from that attempt's submitter.
4. Each transmittal belongs to exactly one Project and one revision; a revision may have multiple transmittals. Project on transmittal must equal Project of revision.
5. External recipient registration is Project-scoped. Internal recipients resolve to an active `User_ID`; external recipients resolve to an active, verified `External_Recipient_ID`. Identity namespaces remain distinct.
6. Each assignment belongs to one transmittal and resolves to exactly one recipient: exactly one of `User_ID` or `External_Recipient_ID` is populated, consistent with `Recipient_Type`. A transmittal has one or more assignments at issue; duplicate active recipient assignments are rejected.
7. Each assignment has zero or one accepted receipt. A receipt references exactly one assignment and cannot satisfy another; duplicate receipt is denied without overwriting the first.
8. External verification attempts are separate from accepted receipts. They bind to the exact assignment and persist protected verifier/hash, expiry, attempt count and consumed/revoked state. Failed/denied attempts are security events, not receipts.
9. Assignment/transmittal lifecycle events are append-only. Pre-issue changes create new history; post-issue recipient correction requires cancellation/supersession and a newly issued transmittal.
10. All revision, transmittal, assignment, recipient and receipt references resolve within the same Project. Missing, duplicate, ambiguous, inactive, unverified or cross-Project references fail closed.

### 14.2 Transmittal lifecycle

| Current state | Permitted transition | Required evidence |
|---|---|---|
| Draft / Prepared | Issue | At least one valid unique assignment; recipient set and issued content frozen; exact Project/revision; authorized issuer; append-only issue event. |
| Draft / Prepared | Change recipient set | Authorized actor, reason and append-only assignment event; prior assignment remains historical and is superseded, not overwritten. |
| Issued | Accept receipt | Exact assigned-recipient proof; one receipt for that assignment; immutable receipt and audit evidence. |
| Issued | Cancel | Authorized actor, reason and immutable cancellation event; prior receipts remain preserved. |
| Issued | Supersede | Authorized actor, reason, explicit replacement transmittal and immutable supersession event; replacement receives a new validated recipient set. |
| Cancelled / Superseded | Assignment edit or new receipt | Deny; create a new transmittal for corrected distribution. |

Acknowledgement progress is derived, not manually set: Pending (zero assignments receipted), Partially received (some but not all receipted), Fully received (every issued assignment has one accepted receipt). Cancellation/supersession remains the lifecycle state and never erases receipts.

### 14.3 Revision attempt invariants

- Every submission creates a new review attempt and append-only event; reopened resubmission increments attempt sequence.
- Approve/reject decisions are bound to the exact attempt and enforce reviewer != that attempt's submitter.
- A new sequential revision links to the latest Approved predecessor, never a rejected revision; validate the full chain before mutation.
- The no-approved-predecessor rule and latest-rejected-revision reopen restriction remain recommendations pending explicit policy reconciliation; they are not silently promoted to binding decisions.

### 14.4 Physical schema boundary

The relationship register and canonical schema closure matrix carry these logical candidates, explicitly marked `PROPOSED_LOGICAL_CONTRACT_NOT_PHYSICAL_SCHEMA_APPROVAL`. Physical headers, keys, indexes, retention, runtime manifest, implementation, TEST, migration and deployment remain unapproved. External verification remains conditional on zero-cost platform/security evidence.


## 15. Controlled reopen authorization and assignment-grant review

The binding DEC-019 applicability matrix marks `Document_Control.approve` as supported and `Document_Control.edit` as a separate supported action. DEC-008/009 make effective grants Project-Assignment-scoped: the authorization identity is the active `Assignment_ID` plus canonical resource/action; role labels are descriptive only. Missing grant rows/actions deny. No role-based grant, role ceiling or grant fan-out is inferred.

**Recommended controlled-reopen mapping:** require the active Project Assignment's explicit `Document_Control.approve` grant. Do not use `edit`, `delete`, a new resource key or a new action as a fallback. This keeps reopen as a controlled workflow transition rather than an ordinary content edit, while staying inside DEC-019's binding action vocabulary. This is a proposed use-case mapping, not a grant seed or a new role decision.

The reopen endpoint must, under the Project-scoped lock:
- verify authenticated active User, exact active Project Assignment, active Project, exact revision ownership and current `Rejected` state;
- recheck `Document_Control.approve` immediately before mutation;
- require a bounded nonblank reason and append an immutable `REOPENED` event linked to the rejected revision and prior review attempt;
- create a new review-attempt identity only when the revision is resubmitted; resubmission itself uses `Document_Control.edit`;
- preserve all prior submitter, reviewer, rejection, reason/comment, actor and timestamp evidence;
- enforce reviewer != submitter for the new attempt's approve/reject decision, independently of who reopened it;
- provide exact read-back, idempotency and rollback/reconciliation evidence; fail closed on duplicate or ambiguous attempt/event history.

No particular role name is granted this action by design. An Administrator-managed grant must be explicit for the exact Assignment_ID + Document_Control.approve cell; trusted Administrator global identity remains a separate system safeguard. The recommendation does not authorize grant creation, runtime changes or migration.


## 16. Source-field to logical target disposition — 26-field reconciliation

The source field dictionary contains 26 fields for the current source Document_Register. The closure matrix retains those source field rows but now records the proposed canonical target field/entity disposition. This is a logical contract proposal only; it does not approve physical headers, field types, defaults, indexes or migration execution.

| Source field (migration reference only) | Proposed target disposition | Required migration treatment |
|---|---|---|
| Document_Record_ID | Document_Revisions.Document_Revision_ID | Preserve the value where unique and collision-safe; otherwise quarantine for explicit ID mapping. |
| Project_ID | Document_Revisions.Project_ID | Required typed FK to Projects; all related records must share the Project. |
| Document_Number | Document_Revisions.Document_Number | Preserve exact document series key within Project. |
| Title | Document_Revisions.Title | Preserve historical text; new writes require nonblank value. |
| Document_Type | Document_Revisions.Document_Type | Preserve source value; do not invent an enum. |
| Revision | Document_Revisions.Revision_Number | Preserve integer; validate uniqueness, gaps, ordering and full predecessor chain. |
| Status | Document_Revisions.Revision_Status | Current-state projection from append-only revision events; only known states accepted, no normalization. |
| Transmittal_Number | Document_Transmittals.Transmittal_Number | Move to separate transmittal entity; preserve exact number and Project uniqueness. |
| Transmittal_Issued_By / Transmittal_Issued_At | Document_Transmittal_Events actor snapshot / Event_At | Create issue event only where the source transmittal identity is unambiguous; email is not a User FK. |
| Transmittal_Received_By / Transmittal_Received_At / Transmittal_Receipt_Comments | Migration evidence only | Preserve as unverified historical receipt snapshots. Do not create a recipient assignment or accepted receipt without contemporaneous exact assignment/identity evidence. |
| Reviewer_Comments | Document_Revision_Events.Review_Comments | Attach to the exact decision event only when status, actor and timestamp agree; otherwise retain as exception evidence. |
| Submitted_By / Submitted_At | Document_Revision_Review_Attempts submitter snapshot / Submitted_At | Preserve only the attempt supported by the source snapshot. Do not fabricate earlier attempts hidden by the current-row model. |
| Reviewed_By / Reviewed_At | Document_Revision_Events actor snapshot / Event_At | Preserve exact actor/time snapshot; link User_ID only when uniquely proven. |
| Approved_By / Approved_At | Document_Revision_Events actor snapshot / Event_At for Approved event | Preserve independently from Reviewed_By/At; conflicting snapshots become exceptions, not a chosen value. |
| Expiry_Date | Document_Revisions.Expiry_Date | Optional date; preserve exact date semantics. |
| Drive_File_ID | Document_Revisions.Drive_File_ID | Preserve exact external file ID; verify existence/access in authorized preflight; never substitute silently. |
| Supersedes_Document_Record_ID | Document_Revisions.Supersedes_Document_Revision_ID | Typed self-reference through explicit ID map; same Project/document series, latest Approved predecessor, sequence and cycle checks. |
| Created_By / Created_At | Document_Revision_Events actor snapshot / Event_At for Created event | Preserve source snapshots; stable User_ID only on exact identity evidence. |
| Updated_At | Source_Last_Updated_At_Snapshot in migration evidence | Preserve exact source timestamp. Source has no Updated_By; do not invent actor or event type. |

### 16.1 Historical attempt and receipt limits

The source revision row contains only its current submitter/reviewer/approval snapshots. It does not prove a complete historical series of review attempts. Migration may create only the attempt/event records supported by exact source evidence; earlier attempts not present in source records remain an evidence gap, not synthetic history.

The source receipt fields are a single historical snapshot without a persisted intended-recipient assignment. Preserve the recipient email, timestamp and comments as unverified migration evidence. Do not create `Transmittal_Recipient_Assignments` or `Transmittal_Receipts`, and do not mark a historical transmittal fully or partially received, unless contemporaneous independent evidence proves each exact assignment and receipt. Caller-supplied email and matching current User email are not sufficient.

### 16.2 Identity and revision-chain controls

Email actor fields remain immutable identity snapshots, not User foreign keys. A target `User_ID` link may be populated only where the historical actor maps uniquely and with evidence; otherwise preserve the snapshot and leave the stable identity link unresolved. New target events use stable authenticated `User_ID` plus the required identity snapshot.

The source self-reference `Supersedes_Document_Record_ID` maps to `Document_Revisions.Supersedes_Document_Revision_ID`. Before migration or new revision creation, validate exact-one predecessor, Project/document-number equality, sequence, uniqueness, gaps, cycles and Approved predecessor status. Ambiguous chains remain quarantined.

No physical schema or migration status is promoted by this reconciliation. All 26 source fields remain subject to complete type/nullability/default/consumer/acceptance closure and explicit schema approval.


## 17. Cross-feature document-evidence consumers and read/write boundaries

The source review confirms that document revision IDs are consumed outside Document Control. The target identity is `Document_Revisions.Document_Revision_ID`; every consumer must use the explicit source-to-target ID map and same-Project ownership. The physical representation of each evidence collection (normalized association rows versus a validated typed-ID collection) remains open for whole-application schema review; do not preserve a polymorphic or unvalidated source JSON structure merely for compatibility.

| Source consumer | Current source evidence rule | Target contract to reconcile |
|---|---|---|
| Change Requests — Supporting_Document_IDs_JSON | Optional unique IDs; each must resolve exactly once to an Approved same-Project document at creation. Current transition does not revalidate. | Typed Document_Revision_ID references; revalidate at creation and every transition; preserve optionality and fail closed on missing/duplicate/cross-Project/unapproved references. |
| Unified Actions — Evidence_Document_IDs_JSON | Optional unique IDs; each resolves exactly once to an Approved same-Project document. | Typed Document_Revision_ID references; preserve optionality; validate on create/update/transition and read-back. |
| Quality Inspections — Evidence_Document_IDs_JSON | Optional on create; result recording requires at least one unique Approved same-Project document. | Typed Document_Revision_ID references; preserve conditional requiredness at result recording; never accept an ID snapshot as proof without resolving the revision. |
| Quality NCR — Closure_Evidence_JSON | Closing requires at least one unique Approved same-Project document and verified result. | Typed Document_Revision_ID references; require/revalidate at close; preserve evidence immutably after closure. |
| Quality Actions — Evidence_Document_IDs_JSON | Verification requires at least one unique Approved same-Project document and passed verification. | Typed Document_Revision_ID references; require/revalidate at verification; retain the exact approved revision identity. |
| Quality Acceptance — Evidence_Document_IDs_JSON | At least one unique Approved same-Project document; acceptance is immutable. | Typed Document_Revision_ID references; validate at acceptance creation and preserve immutable links. |
| EVM Earned Value Evidence — Evidence_Document_IDs_JSON | At least one Approved same-Project document; evidence is revalidated at review. | Typed Document_Revision_ID references; preserve requiredness and reviewer-time revalidation. |
| EVM Actual Costs — Evidence_Document_IDs_JSON | At least one Approved same-Project document; evidence is revalidated at review. | Typed Document_Revision_ID references; preserve requiredness and reviewer-time revalidation. |
| EVM Period Controls — Evidence_Document_IDs_JSON | Required when EV or AC declaration is non-zero; empty allowed only when both are zero; revalidated at approval. | Typed Document_Revision_ID references; preserve conditional requiredness and approval-time revalidation. |

### 17.1 Source consumer findings that constrain the target

- `assertGovernanceDocumentEvidence_` resolves every supplied source ID exactly once, verifies same-Project ownership and Approved status, and rejects duplicate IDs. These rules remain independent of the target storage shape.
- The generic delete guard scans Change Request, Unified Action, Quality Inspection, Quality NCR, Quality Action, Quality Acceptance and EVM evidence references, plus the source revision supersession field. The target must preserve referential protection across every typed link; approved revisions remain immutable.
- The generic Change Set documents domain allows only Title, Document_Type and Expiry_Date updates. Status, revision numbering, supersession, transmittal, receipt and review fields remain blocked from generic update; dedicated lifecycle endpoints own them.
- The active UI exposes a seven-column Document Register list and a Draft creation form. It does not expose revision-attempt history, controlled reopen/resubmit, recipient registration/assignment/reassignment or independent per-recipient receipt history.
- The active governance read model is Project-scoped. Target read APIs must return only authorized Project data and must not disclose external challenge secrets/verifiers. No dedicated Document Control CSV export was found in the reviewed active source/UI path; any future export/import must have its own exact source/target contract and authorization checks.
- The source has no Module_ID for a document revision. Documents remain Project-scoped; do not infer a Module relationship or reparent them into the execution hierarchy.

### 17.2 Migration and identity safeguards

Preserve every source document ID and every reference value in its source record. Resolve references through the explicit revision ID map; validate uniqueness, exact-one resolution, same Project, Approved state at the consuming event, and current revision status where required. If a source ID is missing, duplicated, ambiguous, or maps to a revision whose approval/ownership cannot be proven, quarantine the reference and block the dependent transition. Never silently drop, rewrite, approve, reparent or replace evidence links.

The nine evidence consumers above are cross-work-package dependencies, not permission to add new Document Control resource/action keys. Their source-module authorization, approval-time checks, audit and read/export scopes remain independently enforced.


## 18. Stable actor identity and event-field contract — bounded design recommendation — 2026-12-17

This section closes the logical actor-identity semantics for the four event/attempt entities identified in the latest programme checkpoint. It is a target-contract recommendation aligned with binding DEC-016's `Actor_User_ID` plus immutable `Actor_Identity_Snapshot` pattern. It does not approve physical headers, data types, indexes, retention, runtime implementation, schema initialization, migration or environment changes.

### 18.1 Actor identity rules by entity

| Entity | Required actor identity for new records | Conditional/system exception |
|---|---|---|
| `Document_Revision_Review_Attempts` | `Submitted_By_User_ID` must reference the authenticated active internal `Users.User_ID`; `Submitter_Identity_Snapshot` and `Submitted_At` are required and immutable. | No SYSTEM or external-recipient submitter. A service/API executing the write records the initiating authenticated User, not the service. |
| `Document_Revision_Events` | User-originated create, submit, reject, approve, reopen and resubmit events require `Actor_Type=USER`, `Actor_User_ID` and `Actor_Identity_Snapshot`. | `Actor_Type=SYSTEM` is permitted only for a specifically defined autonomous system event, with a controlled `System_Actor_Code` and immutable system identity snapshot. It is never a fallback for missing authentication. |
| `Document_Transmittal_Events` | User-originated prepare/issue/cancel/supersede actions require `Actor_Type=USER`, `Actor_User_ID` and `Actor_Identity_Snapshot`. | SYSTEM only for a separately specified autonomous lifecycle event; no system actor is inferred merely because the application performed the write. |
| `Transmittal_Recipient_Assignment_Events` | User-originated assign/reassign/supersede actions require `Actor_Type=USER`, `Actor_User_ID` and `Actor_Identity_Snapshot`. | SYSTEM only for an explicitly specified autonomous event with a controlled system identity. |

The three event entities use the same mutually exclusive actor discriminator:

- `USER`: `Actor_User_ID` is required; `System_Actor_Code` is null; the immutable identity snapshot is required.
- `SYSTEM`: `Actor_User_ID` is null; `System_Actor_Code` is required from a controlled allowlist; the immutable system identity snapshot is required.
- `LEGACY_UNRESOLVED`: migration-only exception; both typed actor references are null, the original source identity snapshot and source-row lineage are preserved, and the record is explicitly marked unresolved. This value is prohibited for all new runtime writes.

No `EXTERNAL_RECIPIENT` actor is introduced into these four entities. External receipt proof remains tied to the exact `Recipient_Assignment_ID` and the assignment's `External_Recipient_ID`; an unverified challenge attempt is not proof that the human actor has been authenticated. Internal receipts must resolve to the exact assigned `User_ID`. The internal and external identity namespaces remain distinct.

### 18.2 Event-field contract and requiredness

For each append-only event entity, the logical event envelope comprises:

- its entity-specific immutable event ID;
- the required typed parent ID (`Document_Revision_ID`, `Transmittal_ID` or `Recipient_Assignment_ID`);
- a positive, monotonically increasing `Event_Sequence`, unique within that parent;
- a controlled `Event_Type`;
- `Actor_Type` and exactly the conditional actor reference described above;
- immutable `Actor_Identity_Snapshot`;
- required `Event_At`;
- prior/resulting state where the event represents a state transition;
- a bounded reason where the transition policy requires one (reopen, reassignment, cancellation or supersession);
- request/operation and audit correlation for request-originated writes, with explicit system-event handling where no user request exists.

For `Document_Revision_Review_Attempts`, the immutable attempt envelope comprises `Review_Attempt_ID`, required `Document_Revision_ID`, unique per-revision `Attempt_Sequence`, required `Submitted_By_User_ID`, required `Submitter_Identity_Snapshot`, and required `Submitted_At`. Attempt outcome is derived from the linked revision events; prior attempts are never overwritten.

Event-to-attempt linkage is event-specific: revision creation has no `Review_Attempt_ID`; submit/reject/approve events reference the exact attempt; reopen references the rejected attempt being reopened; resubmit references the newly created attempt. The decision actor is recorded on the event and must remain distinct from the attempt submitter for approve/reject decisions.

Sequence allocation and append must occur under the same Project-scoped lock/transaction boundary as the corresponding state transition. A duplicate sequence, missing actor, invalid actor-type/reference combination, absent required snapshot, missing parent, or incomplete audit correlation fails closed. State projection and event append must be atomic or leave a detectable reconciliation-required outcome; never silently repair the event chain.

### 18.3 Historical migration and identity preservation

Historical email/name values remain immutable source identity snapshots, not User foreign keys. Populate a historical `Actor_User_ID` only when contemporaneous evidence uniquely proves the exact stable User identity. A matching current email alone, a guessed name match, or an inferred role is insufficient. Otherwise preserve the source snapshot and lineage as `LEGACY_UNRESOLVED`; do not fabricate an actor, event, attempt or missing timestamp.

A source row that cannot support a complete event envelope remains migration exception evidence rather than a fabricated canonical event. Existing source fields for Created/Submitted/Reviewed/Approved/Transmittal-Issued actors must be reconciled independently; conflicting snapshots are not collapsed into one chosen actor. The source receipt snapshot remains unassigned unless contemporaneous exact assignment and identity proof exists.

### 18.4 Closure boundary and next reconciliation

This actor contract is a logical design recommendation, not a physical-schema approval or new binding decision. Before physical schema approval, reconcile these conditional actor relationships and event fields into the canonical schema closure matrix, relationship register, field dictionary, API/read-model contracts, audit contract, migration exception register and TST-DOC-002/003. Exact snapshot structure, field types, nullability, defaults, indexes, retention, system-event allowlist and event-specific reason/correlation requiredness remain to be closed against whole-application standards.

External verification remains conditional on actual zero-cost deployment/access/executeAs/account/quota feasibility. No external challenge route, email dispatch or deployment is authorized by this section.

## 19. Current application source-consumer boundary — verified inventory — 2026-12-17

This section records the existing application as a migration/source implementation boundary only. It does not make the existing row structure, labels or actor strings part of the target architecture.

| Source surface | Current behavior verified | Required target reconciliation |
|---|---|---|
| `Governance.gs` | Document revision create/submit/reject/approve and transmittal receipt writers operate on the current document row; governance read model reads the document table. | Replace row overwrite semantics with append-only attempt/event/assignment writes and authorized history reads; preserve exact source evidence during migration. |
| `Security.gs` | Document RPC allowlist/request schemas, permission checks, Project assignment and receipt identity checks; replay guards inspect current row state. | Extend endpoint contracts, authenticated actor derivation, per-event authorization, segregation, idempotency/replay and conditional actor validation for every writer/reader. |
| `Database.gs`, `DatabaseSchemaManifest.gs` | Current manifest declares one document table/header set; no runtime declarations for the four proposed entities. | Add canonical physical contracts only after full design approval, with safe initialization/migration and zero-cost platform feasibility. |
| `index.html` | Document grid and action forms consume `data.documents`; receipt form accepts an email value which backend compares with authenticated identity. | Add attempt/event and recipient-assignment history views; derive actor identity from session, never caller-entered identity; model multiple independently receipted assignments. |
| `ChangeSet.gs` | Document domain participates in generic Change Set policy and document deletion/reference guards. | Ensure generic edits cannot rewrite append-only events; define allowed document aggregate mutations and explicit event ownership. |
| `Code.gs` and shared infrastructure | Document references are checked in shared delete/reference paths; shared export/import/backup surfaces can carry table data. | Include all new event/attempt entities in scoped read, export/import, backup/restore, audit, migration lineage and deletion protection, or document a verified N/A. |

No runtime writer currently persists `Document_Revision_Review_Attempts`, `Document_Revision_Events`, `Document_Transmittal_Events` or `Transmittal_Recipient_Assignment_Events`. No event sequence allocator, append-only read-back/rollback path, immutable actor-snapshot writer or controlled system actor allowlist was found in the reviewed Document Control source paths. The current UI/read model does not expose per-attempt/per-event history or per-assignment independent receipts. These are open implementation requirements, not a claim that every shared export/import/report path has already been exhaustively closed.

The full consumer census remains open for reporting/search, backup/restore, imports/exports, Drive/document-reference lifecycle, audit projections, all API wrappers, and integration tests. The next design pass must enumerate each consumer and either specify its canonical contract or record an evidence-backed N/A before physical schema approval. No source implementation, physical schema, manifest, live data or environment was changed.

### 19.1 Detailed shared-consumer census — 2026-12-17

The following read-only checks close part of the previously open shared-consumer inventory. These are source facts, not target design approval:

| Surface | Verified source behavior | Target requirement / disposition |
|---|---|---|
| Scoped CSV export (Code.gs apiExportScopedDatasetCsv) | Explicit dataset allowlist covers workload, procurement, financials, schedule, progress, weekly reports, quality, EVM and portfolio summary. It has no Document Control dataset or export mapping for document revisions, transmittals, recipient assignments, receipts, review attempts or lifecycle events. Export rows are Project-filtered where applicable and the export is audit logged. | Add a separately authorized Project-scoped Document Control export contract. Export the canonical aggregate and immutable event/attempt/assignment/receipt history with stable IDs and explicit lineage; do not export verification secrets. Do not treat absence from the current allowlist as N/A. |
| Full database backup (apiCreateDatabaseBackupCopy) | Uses Drive makeCopy on the complete live spreadsheet and writes a database export audit entry. It is workbook-level preservation, not a schema-aware or event-aware backup serializer. | Ensure approved canonical event tables are included in the physical workbook backup and verify backup/restore completeness, permissions and retention. Workbook copy is the current backup mechanism; no separate table-level backup is evidenced. |
| Header-only template (apiCreateDatabaseTemplateCopy) | Creates tabs from DB_CONFIG.TABS and phase-specific header sets. Proposed attempt/event/assignment tables are absent because they are not in runtime configuration. | Include only approved canonical headers after physical schema approval; do not introduce proposed tables into runtime/template early. |
| Start-fresh (apiStartFreshDatabase) | Creates a full workbook backup before clearing configured operational tabs. The current reset list includes the document source table and other operational tables; it does not include the proposed append-only event entities because they do not exist in runtime configuration. Audit and selected security/identity data are preserved. | Generic reset must not silently erase immutable attempt/event/receipt history. Define an explicit, separately authorized archival/retention/reset policy for every event entity; keep audit evidence and migration lineage intact. No reset was run. |
| Spreadsheet import (apiImportDatabaseFromGoogleSheet, assertDatabaseImportCoverage_) | Requires matching populated-tab coverage and exact ordered header equality, captures a pre-import backup, reads all configured tables, sanitizes formula-leading text, then replaces target rows. It does not perform row-level typed-FK, Project ancestry, event-sequence, actor-snapshot, append-only or unresolved-actor migration validation as part of the inspected import loop. | Import/migration preflight must validate every canonical FK, same-Project ownership, event parent/sequence/actor conditionality, attempt/event linkage, immutable history and source-row lineage before any target write. Import must stage/compare/verify; it must never overwrite or fabricate append-only history. Classify incomplete source events as migration exceptions. |
| Document deletion/reference guard (apiDeleteProjectControlRecord / assertDocumentRecordDeleteSafe_) | Checks current document references from Change Requests, Unified Actions, Quality Inspections/NCR/Actions/Acceptance, EVM earned-value evidence/actual costs/period controls and document supersession. The generic Document Control delete route invokes this guard. It does not yet reference the four proposed event/attempt entities, transmittals, assignments or receipts. | Target revisions referenced by any business evidence, transmittal, assignment, receipt, attempt or event must be protected by typed referential integrity and immutable-history policy. Prefer archive/supersede lifecycle over physical deletion; event rows are append-only and never generic-delete eligible. |
| Change Set | Document Change Set editable fields are limited to metadata (Title, Document_Type, Expiry_Date); lifecycle/status, revision, supersession and receipt fields are excluded. Generic Document Control delete is denied. | Preserve this separation. No Change Set operation may create, update, delete, reorder or rewrite event/attempt/assignment/receipt history. Dedicated domain services own aggregate transitions; append-only event storage is not a Change Set domain. |
| UI/read/report | The active Document Control grid projects seven current-row columns; create/submit/approve/reject/receipt forms are present. No attempt history, transmittal issue/recipient assignment, per-recipient receipt list or event timeline is projected. The receipt form asks for a client-entered email. | Add Project-scoped authorized aggregate/detail projections and independent recipient receipt status. Remove caller-entered identity as an authority source; render authenticated actor and recipient assignment from server-resolved IDs. No evidence-backed N/A for these projections. |
| Runtime schema and audit | Database.gs and DatabaseSchemaManifest.gs define only the current document table. Shared audit writes exist, but no current writer was found for the four proposed event/attempt entities, their sequence allocation, or immutable actor snapshots. | Physical table/field definitions and event/audit correlation remain blocked on schema closure. Each transition must atomically append its domain event and auditable operation evidence, with reconciliation-safe handling. |

**Census boundary:** this tranche verified the named source functions and active UI sections. It does not claim exhaustive review of every search/dashboard/report function or every Drive file permission/folder policy. Those remain explicit open checks. No live backup, import, reset, export, Drive mutation or TEST/Production operation was performed.
### 19.2 Report/search, Drive, API-wrapper, replay and audit projection census — 2026-12-17

Further source checks across the complete current Document Control implementation paths establish:

- **Report/search/dashboard:** across the inspected 10,911-line Code.gs, the current document table appears only in shared deletion/reference checks and the start-fresh reset list; no Document Control branch was found in the scoped dataset CSV export, executive dashboard, executive report text, PMO digest or project-module report functions. The only dedicated document read projection is apiGetGovernanceData, which returns Project-filtered current document rows when the Document_Control View grant is present. No document revision/event/recipient history projection is available. Treat this as a verified current-source N/A for existing dashboard/report consumers, not a target-state N/A: target requirements for authorized document detail/history views and export remain.
- **Drive lifecycle:** apiCreateDocumentRevision validates Drive_File_ID as nonblank text only. No Drive file existence/access, MIME/content, ownership, Project folder membership, or link reachability check is performed in the Document Control write/read path. The DriveApp uses found in Code.gs are for whole-spreadsheet backup/import/reset operations, not the referenced document file. PMS-DOC-001 / DEP-063 remain OPEN. Target must verify file existence and access before submit/approval; any Project-folder ownership rule must be explicitly decided and tested. Preserve invalid historical IDs as exceptions; do not replace/copy/delete source files automatically.
- **API allowlist and request schemas:** Security.gs exposes only the existing create revision, submit for review, acknowledge receipt, reject and approve endpoints for this workflow. Their positional request schemas and payload/response validation are present. No endpoint exists for review-attempt history, reopen/resubmit, explicit transmittal issue, recipient registration, recipient assignment/reassignment, assignment history, per-recipient receipt list, or event timeline. These are target API requirements, not existing capabilities.
- **Idempotent replay:** current replay policies for create/submit/approve/reject resolve the existing document row by ID, Project, status and selected response fields. Receipt replay rechecks current Document_Control edit permission, Project assignment, authenticated email equality and the current row's transmittal/receipt fields. It does not resolve a persisted recipient assignment because none exists. Target replay must verify exact event/attempt/assignment IDs, actor identity, recipient binding, current authorization and immutable prior receipt/event evidence.
- **Audit projection:** current lifecycle writes use the shared save-and-audit path and create audit evidence, but there is no separate append-only Document Control event writer, per-parent event sequence, event-to-attempt linkage or immutable User_ID/system actor snapshot. Audit_Logs are not a substitute for the proposed domain event entities. Target event and audit records need explicit shared operation/request correlation without collapsing their distinct purposes.

**Closure status:** current Document Control read/write, RPC allowlist/schema, replay, UI, Change Set, database manifest, delete/reference, CSV export, import, backup/template, reset and named report/dashboard paths have now been source-reviewed. Remaining open items are the physical specification, migration exception model, backup/restore proof for future canonical event tables, zero-cost external verification feasibility, and any separate Project-folder ownership policy. No runtime source or environment was changed.
## 20. Proposed physical encoding and event-envelope closure — recommendation for review — 2026-12-17

This section proposes a consistent physical representation for the four append-only attempt/event entities. It is a design recommendation, not a physical-schema approval. The existing canonical target field dictionary currently contains the 14 proposed actor fields but does not yet enumerate the complete event envelopes; the complete field set must be added to the canonical dictionary, closure matrix and relationship register only after this proposal is reconciled with the whole-application operation/audit contracts.

### 20.1 Storage and identity encoding

| Data concept | Recommended representation | Required invariant |
|---|---|---|
| Primary IDs and FK IDs | Immutable text strings; new IDs are server-generated opaque UUIDv4 values. | Preserve source IDs only when unique and collision-safe; otherwise explicit mapping/quarantine. No row-number IDs or ID reuse. |
| Attempt/Event sequences | Positive integer values starting at 1, stored as numeric integers. | Unique composite `(Parent_ID, Sequence)`; strictly increasing and contiguous. Allocate under the same Project-scoped lock as the state change. Never repair a gap or duplicate silently. |
| Timestamps | ISO-8601 UTC text with explicit `Z` offset. | Required event/submit time; parse strictly; no local-time ambiguity or invented migration timestamp. |
| Controlled state/type values | Canonical uppercase text codes. | Validate against entity-specific allowlists; no free-text status or source-label passthrough. |
| Actor identity snapshot | Nonblank immutable text using the existing DEC-016/018 event-time identity-snapshot convention. | USER snapshot comes only from server-resolved authenticated identity (email or username); SYSTEM snapshot identifies the allowlisted component; LEGACY_UNRESOLVED preserves the exact source snapshot. Never use it as an authorization key. |
| Event details | Optional canonical JSON text (`Event_Details`) with an event-type-specific allowlist. | Reject malformed/unknown fields; no bearer challenge secrets, passwords or unrelated payloads. Keep reason and state fields explicit rather than hiding them in JSON. |
| Nullable conditional references | Empty cell for not-applicable references; never sentinel IDs. | USER/SYSTEM/LEGACY_UNRESOLVED combinations are mutually exclusive and validated before write. |

These encodings align with the existing Core Execution physical planning pattern: opaque text IDs, stable User_ID references, immutable Actor_Identity_Snapshot text, append-only event rows and canonical JSON event details. Google Sheets has no declarative secondary indexes; do not invent SQL indexes. Use bounded batch reads and request-scoped in-memory maps for parent/sequence/ID lookups, with ScriptLock-protected sequence allocation and verified read-back. Do not add a paid database or external service.

### 20.2 Candidate ordered fields — review attempts

Recommended candidate ordered fields for `Document_Revision_Review_Attempts`:

`Review_Attempt_ID, Document_Revision_ID, Attempt_Sequence, Submitted_By_User_ID, Submitter_Identity_Snapshot, Submitted_At, Request_ID`

- `Review_Attempt_ID`: immutable UUIDv4 text primary key.
- `Document_Revision_ID`: required text FK to exactly one revision; same Project.
- `Attempt_Sequence`: positive integer; unique and contiguous within the revision.
- `Submitted_By_User_ID`: required stable authenticated User FK for every new attempt.
- `Submitter_Identity_Snapshot`: required immutable event-time identity text; not an authorization key.
- `Submitted_At`: required UTC timestamp.
- `Request_ID`: required typed correlation to the originating RPC request. No attempt row is created without a verified request outcome and append-only audit evidence.

Attempt outcome is derived from the immutable revision-event chain. Do not add a second mutable attempt status. The attempt row is never updated or deleted.

### 20.3 Candidate ordered fields — revision, transmittal and assignment events

Recommended common event envelope fields are the entity-specific event ID, typed parent ID, parent-local sequence, controlled event type, actor discriminator, conditional actor references, immutable actor snapshot, prior/resulting state, reason, event details, event time and request correlation.

- `Document_Revision_Events`: `Revision_Event_ID, Document_Revision_ID, Review_Attempt_ID, Event_Sequence, Event_Type, Actor_Type, Actor_User_ID, System_Actor_Code, Actor_Identity_Snapshot, Prior_State, Resulting_State, Reason, Event_Details, Event_At, Request_ID`.
- `Document_Transmittal_Events`: `Transmittal_Event_ID, Transmittal_ID, Event_Sequence, Event_Type, Actor_Type, Actor_User_ID, System_Actor_Code, Actor_Identity_Snapshot, Prior_State, Resulting_State, Reason, Event_Details, Event_At, Request_ID`.
- `Transmittal_Recipient_Assignment_Events`: `Assignment_Event_ID, Recipient_Assignment_ID, Event_Sequence, Event_Type, Actor_Type, Actor_User_ID, System_Actor_Code, Actor_Identity_Snapshot, Prior_State, Resulting_State, Reason, Event_Details, Event_At, Request_ID`.

`Review_Attempt_ID` is nullable only for the revision-created event; every submit/reject/approve/reopen/resubmit event references the exact attempt required by §18. All other parent IDs are required. Event IDs are immutable UUIDv4 text; `(Parent_ID, Event_Sequence)` is unique. `Request_ID` is required for current RPC-originated user events and may be null only for a separately approved autonomous system event. The current system-actor allowlist should start EMPTY because no autonomous Document Control event is presently required; add a code only after an exact event, owner, trigger and failure policy are separately approved. SYSTEM must never be used to bypass missing authentication.

### 20.4 Actor assignment provenance — additional recommended closure

DEC-016/018 establish stable `Actor_User_ID` and immutable identity snapshots. Because effective authorization is granted to an exact Project Assignment, I additionally recommend recording the exact authorizing assignment on every USER-originated attempt/event: `Submitted_By_Assignment_ID` on review attempts and `Actor_Assignment_ID` on the three event entities. Each is a required text FK to `Project_Assignments.Assignment_ID` for USER actors and null for SYSTEM/LEGACY_UNRESOLVED. The referenced assignment must match the event's User_ID and parent Project_ID and must have been active when the event occurred. This preserves the exact grant-bearing assignment after a user's assignment is later revoked or replaced. This is a new proposal requiring reconciliation into the canonical dictionary and relationship register; it is not yet a binding decision or approved field.

### 20.5 Event-type and state-transition rules

| Entity | Event type | Prior state | Resulting state | Reason required |
|---|---|---|---|---|
| Revision | `REVISION_CREATED` | blank | `DRAFT` | No |
| Revision | `REVIEW_SUBMITTED` | `DRAFT` | `UNDER_REVIEW` | No |
| Revision | `REVIEW_REJECTED` | `UNDER_REVIEW` | `REJECTED` | Yes; rejection reason/comments |
| Revision | `REVIEW_APPROVED` | `UNDER_REVIEW` | `APPROVED` | No; comments optional |
| Revision | `REVIEW_REOPENED` | `REJECTED` | `DRAFT` | Yes; controlled reopen reason |
| Revision | `REVIEW_RESUBMITTED` | `DRAFT` | `UNDER_REVIEW` | No; must reference the new attempt |
| Transmittal | `TRANSMITTAL_PREPARED` | blank | `PREPARED` | No |
| Transmittal | `TRANSMITTAL_ISSUED` | `PREPARED` | `ISSUED` | No; freezes the validated recipient set |
| Transmittal | `TRANSMITTAL_CANCELLED` | `ISSUED` | `CANCELLED` | Yes |
| Transmittal | `TRANSMITTAL_SUPERSEDED` | `ISSUED` | `SUPERSEDED` | Yes; replacement transmittal required |
| Assignment | `ASSIGNMENT_CREATED` | blank | `ASSIGNED` | No |
| Assignment | `ASSIGNMENT_SUPERSEDED` | `ASSIGNED` | `SUPERSEDED` | Yes; replacement assignment or transmittal reference in details |

Prior/resulting state must be populated exactly for state transitions and blank only for a documented non-state event. Event-specific details may carry a replacement transmittal/assignment ID, issue-content hash or other controlled evidence reference. The assignment event is appended to the old assignment; a replacement is a new assignment ID. No in-place recipient mutation after issue.

### 20.6 Correlation, atomicity, retention and migration

- Every event/attempt append and its parent-state projection occur under the same Project-scoped ScriptLock and operation boundary. Read back by immutable event ID and `(Parent_ID, Sequence)` before reporting success.
- The event/attempt append, state projection, request/operation journal and audit outcome must either commit consistently or leave a detectable `RECONCILIATION_REQUIRED` state. Never compensate or append a guessed inverse event after an ambiguous write; resolve by exact read-back and trusted reconciliation.
- `Request_ID` is a required typed FK to `API_Request_Ledger.Request_ID` for current RPC-originated attempts, events and receipts. The approved DEC-018 addendum extends `Audit_Logs.Entity_Key` to the ten proposed Document Control entities listed in §21.10; each shared audit row identifies the exact aggregate/event ID through `Entity_Key` + `Entity_ID` and retains the originating `Request_ID`. The Core Execution operation journal remains restricted to the five hierarchy entities, and Document Control field contracts do not contain `Operation_ID`. `Audit_Logs.Operation_ID` remains blank for these non-Core Execution events. The shared audit row remains distinct from the domain event; do not duplicate or mutate an event to add an Audit_ID after append.
- No event/attempt/accepted receipt is physically deleted, overwritten, reordered or automatically pruned. Retention/archival requires a separate approved policy and verified backup/restore parity. Generic import, Change Set and start-fresh paths must exclude immutable event history from replacement/clearing.
- Migration creates an event only when parent, event type, event time, actor snapshot and required lineage are evidenced. If a required envelope element is missing, preserve the source row as a migration exception instead of fabricating a canonical event. `LEGACY_UNRESOLVED` is permitted only for otherwise complete historical events with unresolved actor identity; it is not a general missing-data bucket.
- External accepted receipts remain separate immutable `Transmittal_Receipts` bound to exactly one `Recipient_Assignment_ID`; internal/external recipient identity stays on the receipt/assignment model, not in the event actor discriminator. External verification attempts never become receipts unless the exact challenge is validly consumed.

**Closure boundary:** this proposal provides recommended encodings and candidate ordered fields for the four attempt/event entities. It does not yet close the complete transmittal, recipient-assignment, receipt or verification-attempt physical field sets, nor does it authorize physical initialization or runtime code. Reconcile the new actor-assignment provenance recommendation, correlation FKs, exact field dictionary rows, acceptance coverage, quota/retention and full migration exception register before schema freeze.

## 21. Complete Document Control aggregate field-set proposal — review draft — 2026-12-17

**Status:** logical field-set proposal only. None of the following proposed ordered headers is approved as a physical sheet schema, runtime manifest, migration mapping or implementation authorization. IDs are opaque immutable text (UUIDv4 for new rows); references are typed text FKs; timestamps are strict UTC ISO-8601 text; controlled values are uppercase codes. Empty cells represent not-applicable conditional references. No sentinel IDs, inferred actors, recipient identities or historical timestamps are permitted.

### 21.1 Document revisions

Candidate entity: `Document_Revisions`. One row represents one immutable document revision identity plus its current workflow projection. Review attempts and state history remain separate append-only entities.

Candidate ordered fields:

`Document_Revision_ID, Project_ID, Document_Number, Revision_Number, Title, Document_Type, Description, Drive_File_ID, Revision_State, Supersedes_Document_Revision_ID, Created_By_User_ID, Created_By_Assignment_ID, Created_At, Updated_By_User_ID, Updated_By_Assignment_ID, Updated_At, Record_Version`

- Primary identity: `Document_Revision_ID`; unique business key: `(Project_ID, Document_Number, Revision_Number)`.
- `Project_ID` is required and immutable. All linked entities must resolve to the same Project.
- `Revision_Number` is a positive integer and never reused. New revisions use max historical number + 1, including rejected revisions.
- `Revision_State` is a controlled projection (candidate values: `DRAFT`, `UNDER_REVIEW`, `REJECTED`, `APPROVED`, `SUPERSEDED`). The event chain is authoritative for transition history.
- `Supersedes_Document_Revision_ID` is nullable only for the first revision; otherwise it must identify the latest Approved predecessor for the same Project and Document_Number. A rejected revision is never selected as predecessor.
- `Drive_File_ID` is a required nonblank reference candidate. Existence and access must be verified at controlled write boundaries. Project-folder ownership remains an explicit open policy decision; do not infer it.
- Created/updated actor IDs and their exact Project Assignment provenance are server-derived. Updated fields are a current projection, not a replacement for append-only events.
- `Record_Version` is the optimistic concurrency token; increment only on a verified aggregate mutation.

The field list intentionally excludes mutable reviewer/approver/receipt snapshots and a mutable attempt status. Those facts belong to immutable attempts/events/receipts.

### 21.2 Review attempts and revision events

Candidate ordered fields, including the additional actor-assignment provenance proposals:

- `Document_Revision_Review_Attempts`: `Review_Attempt_ID, Document_Revision_ID, Attempt_Sequence, Submitted_By_User_ID, Submitted_By_Assignment_ID, Submitter_Identity_Snapshot, Submitted_At, Request_ID`.
- `Document_Revision_Events`: `Revision_Event_ID, Document_Revision_ID, Review_Attempt_ID, Event_Sequence, Event_Type, Actor_Type, Actor_User_ID, Actor_Assignment_ID, System_Actor_Code, Actor_Identity_Snapshot, Prior_State, Resulting_State, Reason, Event_Details, Event_At, Request_ID`.

These remain proposed logical fields. Their recommended provenance rule is reconciled with DEC-016's Assignment_ID-scoped Project authorization: a USER write records the exact Project_Assignments.Assignment_ID that authorized the corresponding User_ID in the same Project, and the assignment must be ACTIVE at the event time. This is design closure for the candidate relationship only; it does not approve these Document Control fields physically or authorize runtime changes.

The event actor tuple is conditional and mutually exclusive:
- `USER`: required `Actor_User_ID`, required `Actor_Assignment_ID`, blank `System_Actor_Code`, nonblank immutable authenticated identity snapshot.
- `SYSTEM`: blank user/assignment IDs, required allowlisted `System_Actor_Code`, nonblank component identity snapshot. Initial allowlist is empty.
- `LEGACY_UNRESOLVED`: blank user/assignment/system-code fields, exact preserved source identity snapshot; migration only, never a new runtime actor.

Approve/reject events must identify the exact active review attempt and must be authored by a user different from that attempt's submitter. Reopen references the rejected attempt; resubmit creates a new attempt. A revision-created event has no attempt reference. Event and attempt rows are append-only.

### 21.3 Document transmittals

Candidate entity: `Document_Transmittals`.

Candidate ordered fields:

`Transmittal_ID, Project_ID, Document_Revision_ID, Transmittal_Number, Transmittal_State, Prepared_By_User_ID, Prepared_By_Assignment_ID, Prepared_At, Issued_By_User_ID, Issued_By_Assignment_ID, Issued_At, Supersedes_Transmittal_ID, Cancellation_Reason, Content_Manifest_JSON, Content_Manifest_SHA256, Record_Version`

- `Transmittal_ID` is the immutable primary key. `(Project_ID, Transmittal_Number)` is unique; number allocation is locked and never reused.
- `Project_ID` and `Document_Revision_ID` are required; the revision must belong to the same Project.
- `Transmittal_State` candidate values: `PREPARED`, `ISSUED`, `CANCELLED`, `SUPERSEDED`. State transitions are also recorded in `Document_Transmittal_Events`.
- Prepared/issued actor and assignment IDs are server-derived. Issue requires an active Project Assignment and a validated, nonempty, frozen recipient-assignment set.
- `Supersedes_Transmittal_ID` is blank unless this transmittal replaces a prior cancelled/superseded transmittal within the same Project and document context.
- `Cancellation_Reason` is required when the state becomes cancelled; event reason remains the immutable transition evidence.
- `Content_Manifest_JSON` is canonical allowlisted JSON describing exactly what was issued; `Content_Manifest_SHA256` is its integrity digest. No bearer verification secret is included.
- `Record_Version` is a concurrency token. No recipient set mutation is permitted after issue; correction requires cancellation/supersession and a new transmittal.

A transmittal is a distinct communication lifecycle and is not created implicitly by submitting a revision for review. Whether one revision may have multiple separately numbered transmittals remains a design cardinality to verify against source business evidence; no one-to-one assumption is made here.

### 21.4 Registered external recipients

Candidate entity: `External_Recipients`.

Candidate ordered fields:

`External_Recipient_ID, Project_ID, Display_Name, Organization_Name, Contact_Email, Contact_Verification_State, Contact_Verified_At, Recipient_State, Created_By_User_ID, Created_By_Assignment_ID, Created_At, Updated_By_User_ID, Updated_By_Assignment_ID, Updated_At, Record_Version`

- `External_Recipient_ID` is a stable opaque identity; do not use email as the primary key.
- `Project_ID` is required and scopes the registered external recipient to exactly one Project, consistent with the existing canonical target relationship. Reuse across Projects requires a separately approved identity model; do not infer or silently share an external identity.
- `Display_Name` is required; `Organization_Name` and `Contact_Email` are optional unless a selected zero-cost verification channel requires email.
- Candidate verification values: `UNVERIFIED`, `VERIFIED`, `REVOKED`. Candidate lifecycle values: `ACTIVE`, `INACTIVE`.
- Email uniqueness, normalization and change/reverification policy require a separate privacy and identity review. Email alone never establishes assignment or identity.
- All registration and maintenance actions require an authenticated internal USER actor and exact Project Assignment provenance; external recipients do not receive internal User IDs or application grants.
- Do not migrate an external identity from a historical receipt email unless contemporaneous evidence establishes that identity. Preserve the source snapshot as unresolved migration evidence.

### 21.5 Recipient assignments and assignment events

Candidate entity: `Transmittal_Recipient_Assignments`.

Candidate ordered fields:

`Recipient_Assignment_ID, Transmittal_ID, Project_ID, Recipient_Type, User_ID, External_Recipient_ID, Assignment_State, Assignment_Sequence, Assigned_By_User_ID, Assigned_By_Assignment_ID, Assigned_At, Supersedes_Recipient_Assignment_ID, Assignment_Reason, Record_Version`

- Exactly one of `User_ID` or `External_Recipient_ID` is populated and must match `Recipient_Type` (`INTERNAL_USER` or `EXTERNAL_RECIPIENT`).
- The transmittal, assignment, recipient and document revision must share one Project scope. Internal recipients must be active users with the required Project relationship; external recipients must be active and verified before issue.
- `Assignment_Sequence` is a positive integer unique within the transmittal. A recipient may have more than one assignment only where an explicitly authorized pre-issue reassignment creates a new assignment and supersedes the prior one.
- Candidate states: `ASSIGNED`, `SUPERSEDED`, `CANCELLED`. Only `ASSIGNED` rows are included in the frozen issue set.
- `Supersedes_Recipient_Assignment_ID` is populated only for an evidenced replacement within the same transmittal. Prior assignment rows are not edited to rewrite recipient identity.
- After issue, the recipient set is immutable. Post-issue correction cancels/supersedes the transmittal and creates a replacement; no in-place assignment edit.
- `Record_Version` supports pre-issue concurrency checks; event history remains authoritative.

Candidate ordered fields for `Transmittal_Recipient_Assignment_Events`: `Assignment_Event_ID, Recipient_Assignment_ID, Event_Sequence, Event_Type, Actor_Type, Actor_User_ID, Actor_Assignment_ID, System_Actor_Code, Actor_Identity_Snapshot, Prior_State, Resulting_State, Reason, Event_Details, Event_At, Request_ID`. `Actor_Assignment_ID` remains a proposed logical field required for USER events under the same provenance rule.

Candidate ordered fields for `Document_Transmittal_Events`: `Transmittal_Event_ID, Transmittal_ID, Event_Sequence, Event_Type, Actor_Type, Actor_User_ID, Actor_Assignment_ID, System_Actor_Code, Actor_Identity_Snapshot, Prior_State, Resulting_State, Reason, Event_Details, Event_At, Request_ID`.

### 21.6 Accepted receipts

Candidate entity: `Transmittal_Receipts`.

Candidate ordered fields:

`Transmittal_Receipt_ID, Transmittal_ID, Recipient_Assignment_ID, Project_ID, Recipient_Type, Recipient_User_ID, External_Recipient_ID, Recipient_Identity_Snapshot, Receipt_Channel, Verification_Attempt_ID, Received_At, Receipt_Comments, Request_ID`

- One immutable receipt can exist for each `Recipient_Assignment_ID`; enforce uniqueness under the Project lock and by read-back.
- Exactly one recipient identity reference is populated according to `Recipient_Type`. The receipt is never transferable to another assignment.
- `Transmittal_ID`, `Recipient_Assignment_ID` and `Project_ID` must agree with the exact issued transmittal and frozen assignment.
- `Recipient_Identity_Snapshot` is an immutable server-derived or proof-verified snapshot, never a caller-supplied authorization key.
- Internal receipts require the authenticated User to match the assigned active User and applicable Project access at receipt time.
- External receipts require a valid, unexpired, single-use challenge bound to the exact assignment and transmittal. The successful `Verification_Attempt_ID` is required.
- `Receipt_Channel` is a controlled code; exact values remain subject to the zero-cost verification feasibility decision.
- Receipt comments are optional and bounded. No mutable receipt status, delete, replacement or reassignment is allowed. A duplicate acknowledgement returns the original receipt only when exact idempotent replay evidence matches; otherwise it is rejected.

### 21.7 External receipt verification attempts

Candidate entity: `Transmittal_Recipient_Verification_Attempts`.

Candidate ordered fields:

`Verification_Attempt_ID, Recipient_Assignment_ID, Transmittal_ID, External_Recipient_ID, Challenge_Digest, Attempt_Sequence, Attempt_Result, Failure_Code, Challenge_Expires_At, Attempted_At, Request_ID`

- Every row is an immutable issuance or verification attempt record; `Attempt_Sequence` is positive and unique within the assignment.
- `Challenge_Digest` stores only a cryptographic digest of a high-entropy challenge, never the bearer secret. It is required for challenge issuance and the subsequent attempts tied to that challenge.
- Candidate results: `CHALLENGE_ISSUED`, `ACCEPTED`, `INVALID`, `EXPIRED`, `REVOKED`, `RATE_LIMITED`. A failure code is required for non-accepted verification outcomes other than issuance.
- Every row is bound to the same external recipient, assignment, transmittal and Project. Internal-user assignments cannot use this table.
- Only one `ACCEPTED` attempt may exist for a challenge digest and only one receipt may exist for the assignment. A consumed challenge cannot be accepted again. Enforce with a locked read-before-write and exact read-back; fail closed on ambiguity.
- Challenge expiry is UTC and checked at consumption time. Rate/attempt limits are bounded and do not reveal whether an email or recipient identity exists.
- No plaintext challenge, token, password or secret is persisted in any field, event detail, audit log, ordinary API response, report or export.
- This model is conditional on verifying the actual free Apps Script deployment/access, account policy, MailApp authorization and quotas. If any prerequisite fails, external receipt verification remains disabled and fails closed; do not substitute a paid service or email-only acknowledgement.

### 21.8 Cross-entity relationship and lifecycle rules

| Source entity.field | Target entity.key | Cardinality / invariant |
|---|---|---|
| Document_Revisions.Project_ID | Projects.Project_ID | Many revisions to one Project; required. |
| Document_Revisions.Supersedes_Document_Revision_ID | Document_Revisions.Document_Revision_ID | Optional self-reference; same Project/document; latest Approved predecessor only. |
| Document_Revision_Review_Attempts.Document_Revision_ID | Document_Revisions.Document_Revision_ID | One revision to zero or many immutable attempts. |
| Document_Revision_Events.Document_Revision_ID | Document_Revisions.Document_Revision_ID | One revision to one or many ordered immutable events. |
| Document_Revision_Events.Review_Attempt_ID | Document_Revision_Review_Attempts.Review_Attempt_ID | Optional only for revision creation; otherwise exact event-specific attempt. |
| Document_Transmittals.Document_Revision_ID | Document_Revisions.Document_Revision_ID | One revision to zero or many transmittals; separate lifecycle. |
| Transmittal_Recipient_Assignments.Transmittal_ID | Document_Transmittals.Transmittal_ID | One transmittal to one or many assignments; recipient set frozen at issue. |
| Transmittal_Recipient_Assignments.User_ID | Users.User_ID | Conditional internal recipient FK. |
| Transmittal_Recipient_Assignments.External_Recipient_ID | External_Recipients.External_Recipient_ID | Conditional external recipient FK. |
| Transmittal_Recipient_Assignment_Events.Recipient_Assignment_ID | Transmittal_Recipient_Assignments.Recipient_Assignment_ID | One assignment to ordered immutable events. |
| Transmittal_Receipts.Recipient_Assignment_ID | Transmittal_Recipient_Assignments.Recipient_Assignment_ID | Zero or one immutable accepted receipt per assignment. |
| Transmittal_Recipient_Verification_Attempts.Recipient_Assignment_ID | Transmittal_Recipient_Assignments.Recipient_Assignment_ID | One external assignment to zero or many immutable attempts. |
| USER actor and author assignment fields | Project_Assignments.Assignment_ID | Exact grant-bearing assignment; its User_ID and Project_ID must match the recorded actor and entity scope, and it must have been ACTIVE at write time. Later deactivation does not change historical provenance. |

### 21.9 Decisions intentionally not inferred

The following remain open and must not be silently decided by schema implementation:
1. Whether a document revision may have multiple independently issued transmittals, beyond the confirmed multiple-recipient cardinality within one transmittal.
2. Whether `Transmittal_Number` is Project-wide, document-specific or generated from another approved numbering scope.
3. Whether Project-folder ownership is required in addition to Drive file existence/access.
4. External recipient email uniqueness, change/reverification, privacy and retention policy.
5. Actual free Apps Script anonymous deployment feasibility, execute-as behavior, owner account/domain restrictions, MailApp quotas and rate-limit values.
6. Whether the reconciled actor Project Assignment provenance fields are adopted as part of the binding logical contract. They remain proposed until separately approved; no DEC-018 approval is inferred.
7. Exact JSON allowlists, maximum payload sizes, comment limits, sequence concurrency behavior, backup/restore verification and event retention/archival policy.

No open item permits a guessed mapping or paid dependency. Each remains fail-closed until evidenced and approved. These proposals do not create new binding decisions, close findings/dependencies, mark tests passed, authorize physical headers, or authorize runtime/TEST/Production changes.

### 21.10 Approved cross-domain audit and correlation contract — DEC-018 addendum

The user approved the minimal cross-domain audit resolution on 2026-12-17 as a design-only DEC-018 extension. `Core_Execution_Operation_Journal.Entity_Key` remains restricted to `Projects`, `Modules`, `Activities`, `Tasks` and `Sub_Tasks`. The shared `Audit_Logs.Entity_Key` allowlist additionally covers these proposed Document Control entities, with `Entity_ID` mapped to the exact immutable key:

| `Audit_Logs.Entity_Key` | `Audit_Logs.Entity_ID` |
|---|---|
| `Document_Revisions` | `Document_Revision_ID` |
| `Document_Revision_Review_Attempts` | `Review_Attempt_ID` |
| `Document_Revision_Events` | `Revision_Event_ID` |
| `Document_Transmittals` | `Transmittal_ID` |
| `Document_Transmittal_Events` | `Transmittal_Event_ID` |
| `External_Recipients` | `External_Recipient_ID` |
| `Transmittal_Recipient_Assignments` | `Recipient_Assignment_ID` |
| `Transmittal_Recipient_Assignment_Events` | `Assignment_Event_ID` |
| `Transmittal_Receipts` | `Transmittal_Receipt_ID` |
| `Transmittal_Recipient_Verification_Attempts` | `Verification_Attempt_ID` |

Current RPC-originated Document Control attempts, events and receipts use a required typed `Request_ID` FK to `API_Request_Ledger.Request_ID`. Their candidate field contracts omit `Operation_ID`. The shared `Audit_Logs` row uses the exact Document Control `Entity_Key` + `Entity_ID` and the originating `Request_ID`; `Audit_Logs.Operation_ID` remains blank for non-Core Execution operations. Its existing typed Core Execution FK and conditional uniqueness rule remain unchanged. Shared audit rows and domain events are distinct append-only records.

The ten names are approved for Audit_Logs discriminator interpretation only. The associated Document Control entity schemas remain proposed logical contracts; no physical headers, runtime manifest, implementation, migration or environment access is authorized by this addendum. Any non-RPC autonomous Document Control event remains disallowed until its actor, request-correlation exception and event policy are separately approved. Historical identities and links remain unresolved unless exact evidence supports them.

### 21.11 Actor Project Assignment provenance — reconciled proposal

The candidate fields that identify a creator, submitter, preparer, issuer, recipient-assignment author, updater or USER event actor now share one rule: persist the exact `Project_Assignments.Assignment_ID` used for the authorized write. At write time, that assignment must resolve to the same `User_ID` as the authenticated actor, the same `Project_ID` as the Document Control entity, and `Assignment_Status = ACTIVE`. The caller cannot choose or override the assignment ID. Persisted provenance is immutable; making the assignment inactive later does not invalidate historical events.

For migration, populate an actor assignment field only when source evidence identifies the exact assignment and proves it was active at the source event time. A current active assignment with matching User and Project is insufficient proof of historical authority. If that evidence is missing or ambiguous, preserve the source actor snapshot and lineage as an unresolved migration exception; do not infer an Assignment_ID.

This recommendation aligns with DEC-016's Assignment_ID-scoped authorization and is reflected in the candidate field dictionary, relationship register, schema closure matrix, WP-03 traceability and TST-DOC-002/003 acceptance evidence. These fields remain proposed logical additions; no binding logical-contract amendment, physical schema, migration or runtime authorization is created by this reconciliation.

### 21.12 Drive file reference validation — reconciled proposal

`Drive_File_ID` remains an exact opaque reference. The target write path should resolve it server-side at revision creation and revalidate it before review submission, approval and transmittal issue. A validation failure, ambiguous access result, trashed file or unavailable Drive service must reject the transition without rewriting the ID, copying/deleting the file, or treating a caller-supplied URL/name as proof. Preserve the exact source ID and evidence for migration exceptions.

Apps Script `DriveApp.getFileById` throws when the file does not exist or the executing identity cannot access it. Therefore successful lookup proves only existence/access for that executing identity. Web apps can execute as the deployer or as the accessing user; the effective identity changes what that check proves. A deployer-owned execution cannot treat its own Drive access as proof that the authenticated Project actor can access the file. The implementation must document and test the effective identity and fail closed if it cannot establish the intended actor's required access without a paid service or broader-than-approved sharing. Current Google Apps Script service quotas and account policies can change; platform feasibility remains conditional on zero-additional-cost evidence.

Existence/access validation does not prove that file content is immutable. A Drive file can remain accessible while its content changes. Before physical schema closure, determine how a Document_Revision binds to the exact reviewed/issued content using supported metadata/version evidence or another approved zero-cost control; if exact content identity cannot be proven, do not represent the Drive reference alone as an immutable revision. No file-copy or locking behavior is inferred.

Google's current Drive revision API is not by itself a sufficient identity contract for native Docs/Sheets/Slides: Google documents that Workspace revisions may be merged and `revisions.list` can omit older revisions. Google Workspace document export can provide a fixed-format rendition, but the documented `files.export` response is limited to 10 MB. A candidate content digest or immutable rendition must therefore be proven repeatable, size-bounded, zero-cost and recoverable in authorized TEST. A revision ID, Last_Updated timestamp or successful Drive lookup alone is insufficient. If no such control passes, keep affected review/approval/issue transitions blocked rather than claim immutable content identity.

**Approved Project-folder rule — DEC-023/024:** every Project must resolve through required, unique, immutable `Projects.Drive_Folder_ID` to its designated Drive folder. Every referenced Document Control file must exist, be accessible to the authorized actor/application contexts, and have verified membership in that exact Project folder. Missing mappings, access or membership failures fail closed. Never infer a folder from its name or the Project name, and never move/copy files or change sharing as a side effect. A file qualifies when its exact parent-ID chain reaches the designated folder, including nested descendants; every ancestor lookup must succeed, be unambiguous and cycle-free. Drive shortcuts and third-party shortcuts are rejected as document content because they identify links rather than the underlying content. A shortcut target does not inherit membership from the shortcut's location. Preserve historical references without provable mapping as unresolved exceptions.

### 21.13 Zero-cost external receipt verification — feasibility remains unverified

The only candidate channel remains the existing Google Apps Script web application plus `MailApp`, with no paid email provider or third-party identity service. This is a candidate only; no deployment setting, OAuth consent, MailApp permission or live send has been inspected or exercised. External verification stays disabled until the actual account/domain permits unauthenticated web-app access, the deployment identity and recipient-binding controls pass isolated TEST, and current no-additional-cost quota capacity is evidenced.

Google documents `ANYONE_ANONYMOUS` as a possible web-app access setting, and separately allows the app to execute as the deployer or the accessing user. Those settings do not establish that this repository's account or Workspace policy permits anonymous use. `MailApp` sends email but cannot read the sender's inbox; sending a challenge is not evidence of delivery, opening or receipt. Only successful one-time challenge consumption bound to the exact external recipient assignment/transmittal may create a receipt.

Google's quota page, checked 2026-12-17, lists MailApp recipients/day as 100 for consumer accounts and 1,500 for Workspace accounts; quota is per user and may change. The design must check remaining quota, handle service exceptions without reporting a challenge as delivered or a receipt as accepted, and avoid paid fallback. Account type, domain restrictions, anonymous deployment availability, quotas at the deploying identity, email deliverability, rate limits and cost impact remain unverified; they require authorized TEST evidence before the channel can be enabled. These current documentation values are planning references only, not guaranteed capacity.

### 21.14 External-recipient privacy and retention — minimum controls; schedule open

- Keep external recipient identity Project-scoped. Do not globally deduplicate recipients by email, use email as the primary key, or disclose whether an email is registered through anonymous endpoints.
- Collect only fields needed for the approved transmission/verification use. Limit contact email and identity snapshots to authorized internal Project users with the applicable Document_Control access; honor the existing trusted-Administrator-only controls for audit/security administration.
- Never return challenge secrets, challenge digests, verification tokens or internal verification diagnostics in APIs, logs, ordinary audit details, reports, UI, CSV export or backup manifests. Public challenge responses must not reveal registration, assignment, delivery or receipt state.
- Do not place recipient email or challenge material in general-purpose request/operation logs. Store only the minimum immutable evidence needed to prove the event and reference the exact assignment; redact or exclude contact details from general exports unless separately authorized.
- No retention period, deletion schedule, anonymization process, legal-hold rule or external-recipient data-subject workflow is inferred here. Those require the organization’s privacy/records owner to approve. Until then, do not auto-prune append-only audit, receipt, event or migration evidence, and do not retain verification secrets.

### 21.15 Migration exception and quarantine contract

Migration is staged and read-only until an explicitly approved migration run. For each source row, retain a stable source locator, exact source ID/value evidence and a content-integrity reference. Preflight classifies rows by explicit exception codes, including duplicate/blank identity, missing or ambiguous parent, cross-Project link, unresolved actor/Assignment_ID, unprovable Drive file/folder membership, incomplete event envelope, invalid timestamp/state and ambiguous recipient/receipt. Do not trim, normalize, deduplicate, regenerate IDs, infer users/assignments/recipients/folders, or fabricate missing events.

Rows with unresolved identity, Project scope, Drive membership or required event lineage do not enter the canonical operational set. Preserve them in a restricted migration exception register linked to the exact source row and evidence. Each register entry contains: Migration_Batch_ID; Exception_ID; Source_System; Source_Table; stable Source_Row_Locator; Source_Record_ID (exact original value, nullable only when absent in source); Exception_Code; exact Source_Value_Evidence reference and SHA-256 integrity digest; Proposed_Target_Entity/ID (nullable); evidence reference; disposition (`UNRESOLVED`, `MAPPED_WITH_EVIDENCE`, `EXCLUDED_WITH_AUTHORIZATION`); reviewer User_ID and immutable identity snapshot; reviewed timestamp; authorization/reference; and resolution note. Do not put recipient challenge secrets in this register. `LEGACY_UNRESOLVED` remains limited to otherwise complete historical events whose actor alone cannot be resolved. An unresolved entry causes no canonical mutation. The register is restricted migration evidence and follows the eventual approved retention schedule; until approved, do not auto-delete it.

### 21.16 Backup, restore, import and export parity

- A full workbook copy backs up the spreadsheet data but does not establish a backup of externally referenced Drive document contents or sharing. Record that boundary; do not copy, move or change Drive files as a backup side effect.
- Before an authorized canonical migration/import/restore, create a recoverable backup and a manifest containing Backup_ID, captured-at UTC timestamp, source environment and workbook/file ID, source commit/schema version, table names and ordered-header digests, per-table row counts, key uniqueness and typed-reference/same-Project check results, content integrity digests, excluded external Drive-content/sharing boundary, and backup object ID/access/readability evidence. Verify backup readability and restored row/header/hash parity in isolated TEST. A successful copy call alone is not restore evidence. Keep manifest output free of challenge secrets and minimize personal data.
- Generic spreadsheet import and start-fresh must not overwrite or clear immutable attempt/event/audit/receipt history, migration exception evidence or Project-folder mappings. Canonical migration/import requires staging, full typed-reference/same-Project/sequence/actor/folder/receipt preflight, stable-ID preservation, conflict report, explicit go/no-go and read-back reconciliation before any target write. Partial failure or ambiguous write fails closed and preserves the backup and source evidence.
- Project-scoped exports require the approved Export authorization and all-or-nothing source preflight. Exclude challenge secrets/digests and verification diagnostics. Contact email, actor snapshots and historical comments are restricted data and require an explicit export purpose/scope; do not include them in broad/general exports by default.
- Retention/archival duration and whether immutable history can ever be removed remain open. Do not solve storage growth by silent pruning or by deleting parents with dependent history.

### 21.17 Project-to-Drive-folder mapping storage — DEC-024

The user delegated the storage direction to the Project Manager/technical lead. The selected logical design is `Projects.Drive_Folder_ID`, required for every Project, unique across Projects and immutable after assignment. This is a binding logical amendment under DEC-024; physical header/type/init remain unapproved.

Resolve the field only by exact `Project_ID`; never by Project/folder name. New Projects cannot become active without an exact designated folder ID assigned and verified. Historical Projects without evidence-backed mappings remain unresolved and unavailable for Document Control until reviewed; no folder is guessed or created automatically. Once assigned, the mapping is immutable; after any Document Revision exists, replacement requires a separately approved, auditable migration/rebinding plan. Do not move files or silently point existing revisions elsewhere. Use the existing Projects entity in audit correlation; no separate mapping-entity ID or Audit_Logs discriminator is introduced.

Alternative considered and rejected for this bounded design: a separate one-to-one `Project_Drive_Folder_Registry` logical entity. It preserves the Project field set but adds a table, relationship and independent lifecycle for a value with a single Project owner. Reopen only if future evidence requires independent folder assignment lifecycle/history.

DEC-024 adds the field to the logical Project contract and the target dictionary/closure/traceability registers. The approved physical 14-table package remains unchanged until separate physical-schema review. DEC-025 closes membership semantics: nested descendants qualify only by a verified parent-ID chain to the exact designated folder; Drive shortcuts and third-party shortcuts never qualify as content. This rule is logical design only and does not authorize Drive API configuration or access.

### 21.18 Exact content identity gate — candidate contract

Drive file ID, revision ID, modified timestamp and successful lookup are not sufficient proof that the reviewed content is unchanged. Candidate zero-cost contract: at each review submission, approval decision and transmittal issue, produce a SHA-256 digest over the exact bytes of one fixed, explicitly selected export representation; persist the digest with the revision/event evidence and recompute it before each later transition. The representation and MIME type must be fixed per supported source format, and a mismatch, unsupported format, unavailable export, export over the documented 10 MB Workspace export limit, or digest failure blocks the transition. Do not copy or lock source files as a side effect.

This is a candidate logical control, not a schema or implementation approval. Authorized isolated TEST must demonstrate repeatable export bytes for unchanged content, detection of content edits, digest preservation through backup/restore, and zero additional operating cost. If exports are not repeatable or recoverable, an approved immutable rendition or other zero-cost evidence is required; absent that proof, affected review/approval/issue transitions remain blocked. Do not claim Drive revision IDs alone provide immutable content identity.
