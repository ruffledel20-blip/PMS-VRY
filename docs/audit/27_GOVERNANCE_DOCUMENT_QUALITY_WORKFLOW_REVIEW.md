# Governance, Change Control, Document Control, and Quality Workflow Review

**Review branch:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Application changes:** None  
**Runtime verification:** Not performed.

## 1. Cross-cutting controls

The governance service consistently uses project-scoped permissions, active project assignment checks, ScriptLock, and a shared audited persistence helper for the inspected mutations. It also includes explicit identity and relationship checks:

- A named project user must resolve to exactly one active Users record with a User_ID and exactly one active assignment to the Project.
- Legacy email-only assignment matching is used only where the assignment row has no User_ID.
- Duplicate active user identities and duplicate active project assignments are rejected.
- Module references resolve against the current legacy Module table and reject cross-project or archived records.
- Activity references resolve against the Activity table, reject cross-project or archived records, and verify their Module ancestry.
- Document evidence arrays reject non-arrays, duplicate IDs, missing/duplicate records, cross-project references, and non-Approved revisions.
- Governance dates use strict real YYYY-MM-DD date-only validation.

Preserve these checks when introducing canonical entity names or shared validation libraries.

## 2. Change Management and approval workflow

### Change Request lifecycle

The server transition graph is:

- Draft → Submitted or Withdrawn
- Submitted → InReview or Withdrawn
- InReview → Approved, Rejected, or Withdrawn
- Approved, Rejected, Withdrawn are terminal.

Submission requires a title, rationale, a complete impact assessment covering scope, schedule, cost, resources, risk, documents, and quality, and the latest approved source baseline. The baseline revision is captured when the request is created and revalidated at submission.

Approval requires every ordered approval stage to be Approved or validly Skipped. The requester cannot approve or reject their own request. Rejection requires a reason and an approval stage that recorded Rejected. Approval must reference the next consecutive immutable baseline revision. Earlier approved change requests must have a single committed change-set journal entry with a valid fingerprint before another baseline transition can proceed.

### Approval stage identity and authority

Change approval stages use `Change_Approval_ID`, parent `Change_Request_ID`, and `Project_ID`; each stage has a unique `Stage_Key` and positive `Stage_Order`. The assigned approver must be an active project user and their normalized role must match `Required_Role`. Decisions must be recorded by the assigned approver; only an Administrator may skip a stage and must provide a reason. Delegation is recorded, and recorded Approved/Rejected/Skipped decisions are immutable.

Keep the distinct identity model for change approval stages and general Project Controls approval records. The previously documented Unified Action source-key ambiguity remains relevant: the source key `Approvals` currently resolves to `Change_Approvals / Change_Approval_ID`, not the general `Approvals / Approval_ID` table.

## 3. Document Control lifecycle

Document identity is deliberately multi-layered:

- `Document_Record_ID`: unique database record ID for one revision.
- `Document_Number`: business document number shared by revisions.
- `Revision`: sequential positive integer.
- `Supersedes_Document_Record_ID`: link to the previous approved revision.
- `Drive_File_ID`: Google Drive file identity, not a PMS record ID.
- `Transmittal_Number`: issued transmittal identity.

A new revision must be the next sequential revision. If an earlier revision exists, the latest revision must be Approved before another revision can be created. New revisions start Draft and supersede the latest approved record. Draft → UnderReview → Approved or Rejected is enforced by separate server endpoints.

Submission issues a unique per-project transmittal number and records issuer/time. Acknowledgement requires the recipient to be the authenticated user and an active project user; receipt is immutable once recorded. Rejection and approval require Document_Control approve permission and only operate on UnderReview records. Approved documents are the only revisions accepted by the shared governance evidence validator.

### Design decision to resolve before implementation

The inspected create-revision rule blocks a new revision when the latest revision is Rejected, because the latest revision must be Approved before another can be created. The inspected lifecycle endpoints do not show a way to revise or resubmit that same rejected revision. The main UI exposes creation of a new revision and submit/approve/reject actions, but no edit/resubmit action for an existing rejected revision. This may be intentional document-control policy, or it may leave a rejected document number unable to progress through the normal UI without an Administrator intervention or direct data repair. Record this as **PMS-DOC-002** pending a business decision.

**Recommendation:** Confirm the intended rejected-revision procedure with the business owner. Options include editing/resubmitting the same rejected revision under a controlled workflow, or allowing the next revision to supersede a rejected revision while linking to the latest approved revision. Do not change this rule without approval; preserve audit history and the approved-revision chain.

## 4. Quality workflow and hierarchy relationships

### Inspections

Quality Inspection records may optionally link to an Activity and a Module. Each reference is checked for Project ownership and archive state, but the inspected save path validates them independently; it does not compare the Activity's actual Module ancestry to the separately supplied Module ID. This is included in the previously recorded **PMS-REL-004** relationship finding.

Inspection result recording requires evidence from approved Document Register revisions and records the result, date, inspector, and evidence.

### Non-Conformance Reports (NCR)

An NCR may optionally link to an Inspection, Activity, and Module. The inspected create path verifies that the Inspection belongs to the Project and that Activity/Module references are independently valid and active. It does not visibly enforce that the linked Inspection, Activity, and Module all refer to the same source hierarchy node. This is also within the scope of **PMS-REL-004**; verify with negative tests in TEST before changing it.

NCR status transitions are Open → Containment → CorrectiveAction → Verification → Closed, with Verification allowed to return to CorrectiveAction. Closure requires passed verification and approved document evidence.

### Quality Actions

A Quality Action must reference an NCR in the same Project. Its owner is resolved as an active project user; supplied Owner_User_ID must match the resolved user. Due_Date is a strict date-only value. The workflow is Open → InProgress → ReadyForVerification → Verified, with ReadyForVerification allowed to return to InProgress. Verification requires approve permission, passed verification, and approved document evidence.

### Quality Acceptance

Quality Acceptance must target exactly one Activity, Task, or Sub-Task. The server resolves the target's execution ancestry and checks project ownership, parent consistency, and archive state. In Accepted Quantity-Based Accomplishment mode, acceptance must be at an active leaf execution node. Accepted quantity must be finite and positive, unit is required, and at least one approved document evidence record is required. The accepted record triggers immediate progress recalculation; if recalculation fails, the save path attempts to roll back the new acceptance and its audit record.

The stored fields retain legacy hierarchy aliases (`Activity_ID`, `Sub_Activity_ID`, `Task_ID`, `WBS_ID`) plus explicit `Execution_Node_Type` and `Execution_Node_ID`. Preserve this legacy mapping and the exactly-one-target rule in any canonical adapter.

One numeric validation detail: accepted quantity is converted with JavaScript `Number()`. A boolean true therefore coerces to 1, and numeric strings are accepted. This is consistent with the broader numeric coercion issue already documented as **PMS-DATA-008**. Define the intended API boundary type and reject booleans without breaking any supported form serialization.

## 5. Canonical vocabulary and relationship mapping

| Workflow | Current stored status vocabulary | Canonical handling |
|---|---|---|
| Change Request | Draft, Submitted, InReview, Approved, Rejected, Withdrawn | Dedicated state machine |
| Change Approval Stage | Pending, Approved, Rejected, Skipped | Separate approval-stage state machine |
| Meeting | Scheduled, Held, Cancelled, Closed | Dedicated meeting state machine |
| Document Register | Draft, UnderReview, Rejected, Approved | Dedicated revision lifecycle |
| Quality Inspection | Requested, Completed | Inspection lifecycle |
| Quality NCR | Open, Containment, CorrectiveAction, Verification, Closed | NCR state machine |
| Quality Action | Open, InProgress, ReadyForVerification, Verified | Corrective/preventive action state machine |
| Quality Acceptance | Accepted | Acceptance record state |

Do not merge these into a single global Status enum. Store stable enum keys and map display labels separately. Preserve exact legacy values during compatibility migration.

## 6. TEST verification plan

- Verify requester self-approval is rejected and assigned approver/role/delegation rules work as intended.
- Verify stage ordering, duplicate stage keys/orders, immutable decisions, Administrator skip with reason, and role changes.
- Verify change requests cannot submit against a stale baseline and cannot approve against non-consecutive revisions.
- Verify a committed journal entry is required before a later baseline transition.
- Confirm the intended handling of rejected document revisions with the document-control owner; test whether a rejected revision can be corrected/resubmitted or superseded through supported UI actions.
- Test duplicate transmittal numbers, wrong recipient acknowledgement, repeated acknowledgement, and cross-project evidence.
- Test Inspection and NCR links with Activity/Module ancestry mismatch, wrong-project references, archived references, and inconsistent linked Inspection hierarchy.
- Test NCR and Quality Action transition graphs and evidence requirements.
- Test Quality Acceptance with each node type, multiple targets, parent ancestry mismatch, non-leaf targets in quantity mode, boolean/numeric-string/decimal/zero/negative quantities, and progress-recalculation rollback.
- Confirm historical approvals, document revisions, transmittals, quality evidence, and accepted quantities remain traceable after any adapter or migration.

## Conclusion

Governance and Quality workflows contain substantial authorization, identity, ordered-approval, document-evidence, lifecycle, ancestry, locking, audit, and compensation controls. These are architectural safeguards, not cleanup targets. The key unresolved design point is the path for a rejected document revision; the hierarchy mismatch in Inspection/NCR references is already tracked under PMS-REL-004, and accepted-quantity numeric coercion is covered by PMS-DATA-008. No application source code, spreadsheet data, or deployment was changed during this review.
