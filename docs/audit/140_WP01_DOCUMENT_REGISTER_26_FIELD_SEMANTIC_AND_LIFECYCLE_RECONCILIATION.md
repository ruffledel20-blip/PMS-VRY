# 140 — WP-01 Document Register 26-Field Semantic and Lifecycle Source Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Table:** `Document_Register` (26 declared headers)  
**Sources:** `DatabaseSchemaManifest.gs`, `Governance.gs`, `Code.gs`, `index.html`  
**Related documents:** 01, 65, 90, 115, 129, 133, 139  
**Review type:** Field-by-field static source reconciliation  
**Status:** Working dictionary entry; unresolved semantics remain explicit

## 1. Scope and verified inventory

The current runtime manifest declares 26 ordered fields in `Document_Register`. This review traces the dedicated document creation, submission, receipt, rejection, approval, read, evidence-reference and deletion-protection paths. It does not access a live spreadsheet or external Drive files.

The table is not in the generic `CONTROLS_REGISTRY_CONFIG`. Its lifecycle is handled by dedicated Governance endpoints. The ordinary governance reader exposes it only when the caller has Document Control view permission, filters by Project_ID, checks unique Document_Record_ID values and strips the internal row index.

## 2. Field-by-field working contract

| # | Current field | Working type / contract | Requiredness and mutability | Source evidence / unresolved items |
|---:|---|---|---|---|
| 1 | `Document_Record_ID` | Opaque immutable primary ID | Server-generated on create; never client-selected or changed | `saveRecordAndAuditUnderLock_` creates DOC-prefixed ID. Exact global uniqueness and collision policy must be formalized in canonical schema. |
| 2 | `Project_ID` | Project foreign key | Required; server derives from endpoint argument; immutable | All dedicated operations scope record to supplied Project and verify ownership. |
| 3 | `Document_Number` | Project-scoped logical document number | Required on create; immutable for a revision | Revision chain groups rows by same Project_ID + Document_Number. Canonical normalization, case sensitivity, whitespace and uniqueness policy need explicit definition. |
| 4 | `Title` | Bounded descriptive text | Required on create; correction requires governed revision policy | `governanceText_` validates presence; maximum length and markup policy are not established in reviewed path. |
| 5 | `Document_Type` | Controlled catalogue key or bounded type label | Required on create | Current path only applies `governanceText_`; no server allowlist/catalogue found in reviewed writer. Allowed values and legacy mappings remain unresolved. |
| 6 | `Revision` | Positive integer, sequential within Project + Document_Number | Required on create; server validates integer equals max existing + 1 | Creation is lock-protected. Existing data with nonnumeric/fractional revisions needs diagnostic/quarantine rules; numeric coercion in max calculation must not legitimize malformed history. |
| 7 | `Status` | Controlled lifecycle enum | Server-owned; transitions only through dedicated endpoints | Observed values: Draft, UnderReview, Approved, Rejected. No generic Document Register update route is configured. Exact allowed transitions and rejected-revision recovery are recorded in PMS-DOC-002. |
| 8 | `Transmittal_Number` | Bounded identifier, unique within Project when issued | Optional at draft creation; server fills fallback at submission if blank | Duplicate check is same-Project and excludes current record. Character set, length and case normalization need definition. |
| 9 | `Transmittal_Issued_By` | Actor identity snapshot | Server-set at submission; immutable after issuance | Current value is authenticated email, not stable User_ID. New target should add issuer User_ID and preserve email snapshot. |
| 10 | `Transmittal_Issued_At` | Server timestamp instant | Server-set once on submission; immutable | Uses existing value or current timestamp. Timestamp timezone/serialization standard must be canonicalized. |
| 11 | `Transmittal_Received_By` | Recipient identity snapshot | Server-set on acknowledgement; immutable | Caller-supplied email must equal authenticated ctx.email and resolve to a Project user. It is not independently proven to be an intended recipient because the current schema has no Transmittal_Issued_To field. |
| 12 | `Transmittal_Received_At` | Server timestamp instant | Server-set once; receipt is immutable after first acknowledgement | Duplicate acknowledgement is rejected. |
| 13 | `Transmittal_Receipt_Comments` | Bounded receipt narrative | Optional at acknowledgement; immutable with receipt event | Current path trims text; maximum length and redaction rules remain unresolved. |
| 14 | `Reviewer_Comments` | Bounded review/decision narrative | Set on reject/approve; can be replaced by later permitted lifecycle action only if explicitly defined | Current rejection/approval operations overwrite this field; durable prior review comments rely on Audit_Logs. Canonical target should preserve append-only review history or an immutable decision event. |
| 15 | `Submitted_By` | Submitter identity snapshot | Server-set on submission; immutable | Currently authenticated email only; target stable Submitted_By_User_ID plus email snapshot. |
| 16 | `Submitted_At` | Server timestamp instant | Server-set on submission; immutable | Server timestamp; canonical instant format and timezone standard required. |
| 17 | `Reviewed_By` | Reviewer identity snapshot | Server-set on approve/reject; immutable per decision event | Currently authenticated email only; target stable Reviewed_By_User_ID plus email snapshot. |
| 18 | `Reviewed_At` | Server timestamp instant | Server-set on approve/reject | Current row stores latest review event only; audit/history must preserve prior decisions. |
| 19 | `Approved_By` | Approver identity snapshot | Server-set only on approval; immutable per approval event | Currently authenticated email only; target stable Approved_By_User_ID plus email snapshot. Separation-of-duties policy relative to creator/submitter/reviewer needs explicit contract. |
| 20 | `Approved_At` | Server timestamp instant | Server-set only on approval | Approval is a dedicated operation requiring Document_Control approve permission. |
| 21 | `Expiry_Date` | Strict date-only value | Optional at create; immutable within revision; correction through a new revision | Creation uses `governanceDate_`. Evidence validator currently checks Approved status but does not check Expiry_Date; policy must say which evidence workflows require unexpired documents. |
| 22 | `Drive_File_ID` | External Drive file identifier | Required at create; immutable within revision | Presence is validated as text; reviewed path does not verify file existence, MIME/type, Project folder location, ownership, access scope or immutable file version. Those checks need an explicit Drive integration contract before being assumed. |
| 23 | `Supersedes_Document_Record_ID` | Optional self-referential FK to exact prior revision | Server-derived from latest Approved revision; immutable | Create endpoint sets prior approved record ID. Delete guard blocks deletion when any evidence/lineage reference exists. Validate same Project, no cycles and exact revision chain in migration. |
| 24 | `Created_By` | Creator identity snapshot | Server-set on create; immutable | Currently authenticated email only; target stable Created_By_User_ID plus email snapshot. |
| 25 | `Created_At` | Server timestamp instant | Server-set on create; immutable | Canonical timestamp serialization required. |
| 26 | `Updated_At` | Server timestamp instant | Server-set on each governed mutation | Current dedicated operations stamp server time. Exact update/version semantics should be aligned with Record_Revision or an explicit optimistic-concurrency token if one is introduced. |

Fields without source-confirmed validation or business semantics are deliberately marked unresolved; their names alone are not treated as proof of a contract.

## 3. Observed lifecycle and transaction controls

### Create revision

`apiCreateDocumentRevision`:
- Requires Document_Control create permission and active Project assignment.
- Acquires ScriptLock and rechecks permission/assignment and active Project state.
- Requires Document_Number, Title, Document_Type, Drive_File_ID and a caller-supplied next Revision integer.
- Computes the maximum revision for the same Project/document number.
- Requires the latest existing revision to be Approved before creating another revision.
- Sets Status=Draft, derives Supersedes_Document_Record_ID from the latest Approved revision, and writes audit through the shared save helper.

### Submit and transmittal

`apiSubmitDocumentRevisionForReview`:
- Requires Document_Control edit permission.
- Accepts only Draft.
- Generates a fallback transmittal number when blank and rejects a duplicate number within the Project.
- Sets UnderReview, issued/submitted actor snapshots and server timestamps.

`apiAcknowledgeDocumentTransmittal`:
- Requires Document_Control edit permission.
- Requires supplied recipient email to equal the authenticated actor and to resolve to a Project user.
- Requires a previously issued transmittal and rejects a second receipt acknowledgement.
- Stamps recipient, time and comments.

### Review decision

`apiRejectDocumentRevision` and `apiApproveDocumentRevision`:
- Require Document_Control approve permission.
- Accept only UnderReview.
- Stamp reviewer and timestamp; approval also stamps approver and timestamp.
- Write audit through the shared save helper.

The approved revision is protected from permanent deletion by the generic Project Controls deletion guard. Document deletion also scans evidence arrays and supersession references across Change Requests, Unified Actions, Quality, EVM and Document Register. Malformed JSON evidence metadata blocks deletion rather than being ignored.

## 4. Confirmed lifecycle defect — existing PMS-DOC-002

The source confirms the already-recorded **PMS-DOC-002** issue:

- A new revision can be created only when the latest existing revision is Approved.
- Rejection leaves the latest revision in Rejected.
- Submission accepts only Draft; there is no visible edit/reopen/resubmit endpoint for Rejected.
- There is no path in the inspected UI/server flow to create the next revision after a rejected latest revision.

Therefore the normal revision chain can become stuck after rejection. This pass does not create a duplicate finding. The document-control owner must choose the policy already identified in the findings register: controlled correction/resubmission of the same revision, or a next sequential revision that supersedes the latest approved predecessor while retaining the rejected record in history. The implementation must not silently choose either policy.

## 5. Evidence-reference contract and gaps to resolve

The shared `assertGovernanceDocumentEvidence_` helper:
- Requires an array of Document_Record_ID values.
- Rejects duplicate IDs.
- Requires exactly one matching row per ID.
- Enforces same-Project ownership.
- Requires Status exactly `Approved`.

It does not currently check Expiry_Date, Drive file availability/access, document type eligibility, or a document revision's current supersession state. The approved-revision ID remains the correct immutable evidence target; a later revision must not silently rewrite existing evidence references.

Before implementation, the canonical evidence policy must explicitly define:
1. Whether expiry invalidates evidence for each consumer (Quality Inspection, NCR closure, Quality Action, Quality Acceptance, Change Request, EVM and others).
2. Whether superseded-but-approved revisions remain valid historical evidence or are disallowed for new evidence submissions.
3. Whether Drive file existence/access is checked at upload, approval, evidence use or all three.
4. Whether Document_Type is a controlled catalogue and which types are eligible for each evidence workflow.
5. Whether review/approval requires independent actors or separation of duties.

Until those policies are defined, do not introduce a blanket expiry or supersession rejection that could invalidate legitimate historical evidence.

## 6. Hierarchy migration implications

Document Register is not itself an execution node and must not receive a fabricated Activity/Task/Sub-Task FK. It participates in hierarchy migration through its evidence consumers and immutable document lineage.

Migration must:
- Preserve Document_Record_ID values where safe and map every evidence reference by exact source table + field + JSON contract.
- Preserve Document_Number + Revision chains and supersession edges.
- Validate Project ownership and exactly-one ID resolution for every evidence list.
- Quarantine duplicate IDs, broken supersession links, cross-Project references, malformed evidence JSON and invalid revision sequences.
- Preserve original file IDs and external Drive provenance; do not copy or rewrite Drive files as part of hierarchy table renaming.
- Preserve Audit_Logs and historical email snapshots while adding stable actor IDs in new versioned fields.
- Keep approved revisions immutable and preserve deletion blockers.
- Maintain explicit API/read-model/export projections; never expose Drive file IDs or share credentials in a client response unless an authorized file-access workflow requires it.

## 7. Finding disposition and remaining field semantics

No new finding is raised in this pass. PMS-DOC-002 remains open and requires the document-control policy decision already identified in `docs/audit/01_FINDINGS_REGISTER.md`. PMS-DOC-001 remains a separate canonical-schema source-authority issue.

This is a working field contract, not a complete 12-dimension semantic closure for all 26 fields. In particular, exact field lengths, allowed Document_Type values, document-number normalization, actor separation, expiry policy, Drive file validation, retention, legal hold, and export/share visibility still require explicit contracts. Do not mark Document_Register semantically closed until these are resolved and mapped to all source consumers.

## 8. WP-01 status and safety

WP-01 remains OPEN. This pass advances the Document_Register field dictionary and confirms its evidence and lifecycle consumers, but it does not complete the remaining manifest tables or the full consumer census.

Static source inspection only. No source code, manifest, Drive file, spreadsheet, Apps Script project, Script Property, trigger, deployment, TEST resource or Production resource was modified or accessed.
