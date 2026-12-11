# 75 — Governance, Change Approval, Unified Action and Change-Set Application Review

**Branch:** `audit/repository-review`  
**Review type:** Read-only lifecycle, authorization, baseline provenance and transaction review  
**Status:** Static source review completed; no runtime workflow, live record, spreadsheet, Script Property or deployment inspected.

## 1. Scope

Reviewed:
- `Governance.gs`: Change Request creation/transitions, approval-stage assignment/decision/delegation, Unified Action source and lifecycle.
- `ChangeSet.gs`: change-set schema, allowlisted domains/fields, project references, journal adapter, execution, compensation and administrator reconciliation.
- `Code.gs`: schedule baseline creation and governed record-delete/reference protections.
- `EVM.gs`: EVM cost-baseline creation and approval against approved Change Requests.
- `Database.gs` and `DatabaseSchemaManifest.gs`: Change_Requests, Change_Approvals, Unified_Actions and Change_Set_Journal contracts.
- Prior findings PMS-REL-003, PMS-DB-002, PMS-LEDGER-001 and Documents 67–74.

No Apps Script function was executed. No live spreadsheet or production configuration was accessed or changed. No source code was changed.

## 2. Positive controls to preserve

### 2.1 Change Request lifecycle
- Creation is project-permission and project-assignment scoped, requires an active Project, and captures title, rationale, impact assessment, supporting approved-document references, requester and source schedule baseline provenance.
- Submission requires title/rationale, a complete impact assessment covering scope, schedule, cost, resources, risk, documents and quality, and the latest approved schedule baseline.
- Change Request transitions are explicit: Draft → Submitted → InReview → Approved/Rejected, with controlled Withdrawn transitions. Terminal states do not transition further.
- Rejection requires a reason and a rejected assigned approval stage.
- Final approval requires all approval stages Approved or administratively Skipped, plus a new immutable schedule baseline exactly one revision after the source.
- The requester is prevented from personally performing the final Approved/Rejected Change Request transition.

### 2.2 Approval stages
- Approval decisions are project-scoped and require Approvals permission.
- Assignees must resolve to one active PMS user with one active Project assignment.
- The assignee's application role must match Required_Role; the current actor must be authorized for that role.
- Only the assigned approver can approve/reject a stage. Only a trusted Administrator can skip a stage, and a skip reason is required.
- Approval stages are ordered; duplicate stage keys/orders are rejected, and earlier stages must be complete before later decisions.
- Recorded Approved/Rejected/Skipped decisions are immutable. Pending-stage delegation is limited to the current assignee or Administrator and preserves Delegated_From.
- Change Request approval summary validates unique keys/orders, decision attribution, stage order and complete approval.

### 2.3 Schedule baseline and Change Set provenance
- Schedule baseline creation is project-scoped, locked, snapshots the Project hierarchy/dependencies/calendar basis, reads back the generated record and audits it.
- Schedule baseline creation blocks while an earlier approved Change Request remains unapplied.
- Change Set schema is versioned, fingerprinted and bounded (1–100 operations); operation IDs and target records are unique.
- Supported domains and editable fields are explicitly allowlisted. Generic create is disabled; workflow-controlled, financial, dependency, status and derived fields are blocked from generic update.
- Project references and record ownership are validated. Duplicate target IDs fail closed.
- Change Set application rechecks actor permission and Project assignment inside the lock; validates approved Change Request, complete approvals, source/target baseline IDs and revisions, and latest consecutive approved baseline history.
- Existing record updates/deletes require the expected Record_Revision. Writes carry Change_Set_ID, Change_Request_ID, actor and incremented Record_Revision.
- Change_Set_Journal stores immutable request fingerprint, before-images and hash. Audit append and journal writes are read back.
- Failed operations are compensated in reverse order. A failed/uncertain final commit-journal write is not automatically rolled back; the transaction is blocked for Administrator reconciliation.
- Replay of a Committed Change Set is idempotent. Prepared, Rollback_Failed, unknown or unverifiable journal states block retry.
- Administrator reconciliation requires trusted Administrator identity, exact project/request/journal uniqueness, fingerprint and before-image verification, approval evidence, baseline provenance and operation after-image verification. Decision audit is checked before journal finalization.

### 2.4 EVM cost baseline remains separate
- EVM cost-baseline revision requires an approved Change Request with explicit cost impact and a non-empty cost-impact summary.
- EVM cost-baseline approval independently checks BAC/time-phased period integrity, self-approval, supersession and sequential EVM revision.
- Schedule baseline and EVM cost baseline are separate revision families. Preserve their independent approvals, revision numbers and explicit Change Request links; do not force one revision counter or silently couple their approval events.

### 2.5 Unified Actions and reference integrity
- Unified Actions are project-scoped, require a valid source record and active Project user owner, validate owner email/User_ID agreement, and require approved-document evidence when references are supplied.
- Action status transitions are explicitly constrained; terminal Completed/Cancelled states cannot be reopened through the current transition map.
- Source record deletion is blocked when a Unified Action references it.
- Change Approval stages are treated as controlled governance history and cannot be permanently deleted through the generic Project Controls delete path.
- Existing PMS-REL-003 remains: the legacy Unified Action source token `Approvals` resolves to `Change_Approvals.Change_Approval_ID`, not a general `Approvals.Approval_ID`. Future canonical source keys must distinguish `PROJECT_APPROVAL_RECORD` from `CHANGE_APPROVAL_STAGE` while retaining an explicit legacy adapter.

## 3. New finding — requester may approve their own approval stage

### PMS-GOV-001 — Change Request requester can be assigned as a stage approver

**Severity:** High (governance independence / segregation of duties).  
**Area:** Change Management / Approvals / authorization.

**Evidence:**
- `Governance.gs`, `apiRecordChangeApproval()`: resolves and validates the named stage assignee, application role, Project assignment and authenticated decision actor. It does not compare the proposed `Assigned_To` with the parent Change Request's `Requested_By`.
- The same endpoint permits the assigned user to record Approved/Rejected for that stage.
- `governanceApprovalSummary_()` verifies stage completion and decision attribution but has no requester-versus-approver independence check.
- `apiTransitionChangeRequest()` blocks the requester from personally performing the final Approved/Rejected Change Request transition. That is a useful control but does not prevent the requester from approving a required stage and having a different authorized user perform the final transition.

**Potential impact:** A Change Request requester could approve their own change at the approval-stage level. The final transition may be performed by another person, but the approval evidence has already been self-approved. This weakens segregation of duties and the reliability of the approval record.

**Required remediation:**
1. Resolve the Change Request's immutable requester identity and the assigned approver to stable User_ID values.
2. Reject assignment of the requester as any required approval-stage approver.
3. Recheck requester/approver separation when a stage is decided, not only when it is configured, so later assignment changes cannot bypass the control.
4. Preserve administrator skip-with-reason behavior; an Administrator skip must not be represented as an approval by the requester.
5. Add negative and positive tests for requester assignment, requester decision, delegated stage, administrator skip, duplicate email/User_ID, and ordinary independent approver.
6. Keep Project_Role separate from application authorization. Approval eligibility must use the approved application-role/permission model, not descriptive Project_Role.

**Classification:** Confirmed static source-level control gap. No live Change Request or approval-stage records were inspected; actual use and runtime impact are NOT VERIFIED.

## 4. Additional contract observations (not separate defects at this stage)

### 4.1 Approver identity contract
Change_Approvals stores Assigned_To and Decision_By as email strings, while active-user resolution obtains User_ID. For future canonical schema alignment, prefer stable approver User_ID references with email retained as a display/audit snapshot or compatibility field. Define how delegation preserves both original and current assignee identity. Do not migrate existing rows without an inventory and mapping.

### 4.2 Change Request impact assessment versus applied operations
The impact assessment is required and captured before submission. The generic Change Set adapter restricts writable domains and fields, and currently does not permit generic edits to monetary amounts, baseline dates, dependency relationships, progress or workflow state. A future versioned change-set contract should explicitly state which impact categories each operation domain can affect and validate consistency where the relationship is deterministic. Do not infer that a descriptive metadata edit changes a financial baseline.

### 4.3 Baseline revision families
Schedule Project_Baselines and EVM_Cost_Baselines must remain distinct. An approved Change Request may authorize both kinds of change, but each baseline retains its own source, revision, approval, supersession and evidence. Define whether a particular Change Request requires one or both baseline families; do not assume every schedule change is cost-impacting or every cost change revises the schedule baseline.

### 4.4 Change Set transaction boundary
The journal/compensation design is intentionally conservative. A Committed journal is the replay authority. A Prepared or uncertain final journal state must not be retried as if it were a clean failure. Keep administrator reconciliation separate from ordinary approval and application permissions. Never simplify by removing before-images, fingerprint checks, exact read-back, reverse-order compensation or reconciliation evidence.

### 4.5 Unified Action source vocabulary
Preserve PMS-REL-003 and its explicit legacy mapping. The word `Approvals` is overloaded between a general approval concept and Change Approval stages. Canonical source keys must encode the actual entity and primary key, not just a module label.

## 5. Required TEST acceptance cases

1. Change Request creation against the latest approved schedule baseline; incomplete impact assessment and missing/foreign/duplicate evidence are rejected.
2. Submission against stale, missing, foreign or non-latest baseline is rejected.
3. Each allowed/forbidden Change Request transition, including rejection reason and withdrawal.
4. Requester cannot be configured as a required stage approver; requester cannot approve a stage or final decision.
5. Independent approver with matching application role and active Project assignment can decide; wrong role, inactive user, duplicate identity and foreign assignment fail closed.
6. Ordered multi-stage approvals; duplicate Stage_Key/Stage_Order; pending-stage delegation; immutable decisions; Administrator skip with reason.
7. Approval summary refuses missing, rejected, misordered, duplicated or foreign-owned stage evidence.
8. Approved Change Set must match the approved request, stage evidence, exact source/target schedule baseline IDs/revisions and latest consecutive history.
9. Generic Change Set rejects create, disallowed domain/field, monetary amount, currency, progress, dependency, status, workflow and reserved metadata writes.
10. Stale Record_Revision, duplicate target ID, duplicate journal ID, foreign Project reference and stale before-image are rejected.
11. Inject failures at Prepared journal write, audit append, each operation write, final audit, Committed journal write, rollback and rollback-journal write. Verify read-back and no blind retry.
12. Confirm Committed replay is idempotent; Prepared/Rollback_Failed/unknown states require Administrator reconciliation.
13. Reconciliation rejects incomplete evidence, mismatched fingerprint, wrong before/after image, duplicate journal, missing audit, wrong Project, wrong requester/approver and non-Administrator.
14. EVM cost baseline revisions remain independently approved and tied to approved cost-impacting Change Requests; no accidental coupling to schedule revision numbers.
15. Unified Action sources retain legacy `Approvals` compatibility while canonical source keys distinguish general approval records from Change Approval stages.
16. Deletion of source records remains blocked while referenced by Unified Actions or governed approval history.

## 6. Findings and evidence limitations

- **New PMS-GOV-001:** requester may be assigned as a Change Approval stage approver and approve that stage; final-transition self-approval protection does not close this gap.
- **PMS-REL-003** remains open for Unified Action source-key semantics.
- Preserve existing positive controls in approval ordering, role checks, Project assignment, journal fingerprinting, rollback and reconciliation.
- No live data, Apps Script runtime, UI behavior, deployment access, Script Properties or TEST environment was inspected.
- No application source, spreadsheet, deployment, production setting or branch protection was changed.
- No paid service, external AI or new dependency was introduced.

## 7. Holistic roadmap reconciliation — Documents 71–75

### Completed static review workstreams
- Identity, authorization, assignment and audit contract: Document 71.
- Assigned_Role versus Project_Role owner clarification: Document 72 (P0-D-03 resolved).
- Project Register and five-level execution hierarchy: Document 73.
- Schedule dependency, calendar, CPM and baseline reconciliation: Document 74.
- Governance, Change Requests, approvals, Unified Actions and Change Set application: Document 75.

### Open implementation/design gates
- Canonical field-level dictionary and deterministic generated runtime projection.
- Full storage/table/ID alignment and table-aware legacy compatibility mappings.
- TEST Apps Script project and TEST spreadsheet identity, Script ID, properties and deployment separation.
- Backup/restore evidence and offline regression suite.
- Approved remediation design for PMS-GOV-001, PMS-SCH-001, PMS-REL-006, PMS-DATA-021 and existing P0/high findings.
- Schedule executable-leaf/summary roll-up semantics and calendar/date policy.
- Complete runtime checks for identity, role assignment, workflow permissions, journal recovery and live schema.

### Governance disposition
Routine technical decisions remain delegated to the project manager. No additional owner decision is required to record PMS-GOV-001. Implementation still requires the established TEST and explicit source-change approval gates. Production deployment, destructive changes, live schema/data mutation and paid services remain unauthorized.

## 8. Next workstream

Continue with Quality Management and EVM end-to-end reconciliation, focusing on the approved H-DEC-12 execution-node scope, quality evidence/acceptance ancestry, NCR/action closure, and EVM source-ledger consistency. Then reconcile import/export, reports and remaining cross-module references before implementation planning.
