# Document, Reporting, Financial, Procurement and Workload Ledger Audit

**Work package:** WP-03 with WP-02/WP-05/WP-08 dependencies  
**Review date:** 2026-12-12  
**Evidence status:** Current-source review; no live ledger rows inspected  
**Status:** Source-backed field semantics classified; unresolved domains remain open

## 1. Document Register

- Document_Register is Project-scoped; the manifest has no Module_ID field.
- Document_Record_ID is generated with the DOC prefix. Project_ID is required. Document_Number groups revisions within Project; Revision is generated as the next integer. A new revision is blocked until the latest revision is Approved. Supersedes_Document_Record_ID points to the latest approved same-Project/same-number revision.
- Document_Type is required trimmed text with no fixed enum. Status values written by dedicated endpoints are Draft, UnderReview, Approved and Rejected. Expiry_Date uses governanceDate_ canonical date parsing.
- Transmittal_Number defaults to TR-<Document_Record_ID> and must be unique within Project. Receipt can only be acknowledged by the authenticated recipient, who must be an active same-Project user; acknowledgement is immutable.
- Submitted_By, Reviewed_By, Approved_By, Created_By and transmittal actor fields are historical authenticated email snapshots, not User_ID foreign keys.
- Drive_File_ID is required nonblank text only. apiCreateDocumentRevision does not verify that the Drive file exists or is accessible. assertGovernanceDocumentEvidence_ validates Document_Record_ID uniqueness, same-Project ownership and Approved status, but not the underlying file. This is PMS-DOC-001 / DEP-063.
- apiSubmitDocumentRevisionForReview stamps Submitted_By. apiApproveDocumentRevision and apiRejectDocumentRevision require Document_Control.Approve, Project assignment and UnderReview status, but do not compare ctx.email with Submitted_By. A submitter who also has Approve can decide their own revision. This is PMS-GOV-005 / DEP-064.
- Document deletion is blocked by Change Request, Unified Action, Quality Inspection/NCR/Action/Acceptance, EVM evidence/period-control JSON and document supersession references. Malformed evidence JSON also blocks deletion.

## 2. Weekly Reports

- Report_ID is generated (WKR prefix); Project_ID is required.
- Reporting_Week or Reporting_Period must be supplied; both are trimmed strings with no strict week/date format validation.
- Main_WBS_ID is optional. When present, it must resolve to an active Module in the same Project; blank means Project-wide report.
- Overall_Planned_Progress and Overall_Actual_Progress are blank or 0–100 and default from Project progress on create; omitted update fields preserve current values.
- Project_Status is copied from the Project. Responsible_Team_Lead is a free-text person label, defaulted from Project Manager or authenticated user's Full_Name. Submitted_By is a Full_Name+email display snapshot; Submission_Date is system-generated.
- Narrative fields remain free text; do not impose global enum/status normalization.

## 3. Financial Monitoring

- Financial_ID is generated (FIN prefix); Project_ID is required.
- Main_WBS_ID is optional; if supplied, the Module must be active and belong to the same Project. Blank means Project-level cost.
- Cost_Category is required trimmed text, not a fixed enum. EVM Actual Cost links must match Financial_ID, Project and Cost_Category. A non-Rejected EVM link prevents category changes.
- Budget_Amount, Committed_Amount and Actual_Spend are optional nonnegative numeric amounts. There is no row-level currency field in Financial_Monitoring.
- Financial_Status defaults to On Track but is not constrained to a fixed enum. Line_Item_Description and Remarks are free text.
- Generic apiSaveFinancialItem does not stamp row-level Updated_By/Updated_At or Record_Revision; ChangeSet clean-payload writes Record_Revision, Change_Set_ID, Change_Request_ID, Updated_By and Updated_At.
- apiDeleteFinancialItem invokes changeSetValidateDeleteSafety_('cost'). Deletion is blocked while any EVM_Actual_Costs row references Source_Financial_ID; missing or inconsistent Project ownership is treated as ambiguous and blocks. This is stricter than category-change protection, which applies to non-Rejected EVM actual-cost rows.

## 4. Procurement and Logistics

- Procurement_ID is generated (PRC prefix); Project_ID is required.
- Main_WBS_ID is optional; if supplied, the Module must be active and belong to the same Project. Blank means Project-level procurement.
- Item_Description is required. PO_Or_Reference and Vendor_Or_Carrier are free-text values; no vendor entity FK is present.
- Quantity, Unit_Cost and Total_Cost are optional nonnegative numeric values. If Total_Cost is omitted and Quantity plus Unit_Cost exist, the writer derives the product to two decimals. A supplied Total_Cost is accepted without reconciling it to Quantity×Unit_Cost.
- Expected_Delivery_Date is trimmed text without strict date parsing. Delivery_Status defaults to Pending but is not a fixed enum. Remarks is free text.
- apiDeleteProcurementItem checks delete permission, active Project and same-Project ownership, then performs audited deletion with rollback. No direct Procurement_ID FK consumer was found in the current manifest/source census; do not invent one. If a future ledger adds a reference, its delete guard must be added with it.

## 5. Team Workload

- Assignment_ID is generated (WASG prefix). Assigned_Project_ID is required and is the project owner for report/export scope.
- Main_WBS_ID is optional; if supplied, the Module must be active and belong to Assigned_Project_ID.
- Employee_ID is a workload employee identifier, distinct from Users.User_ID. Employee_Name is required; no User identity crosswalk is enforced.
- Workload_Allocation_Pct is nonnegative but has no individual 100% cap. Do not add a cap without an approved business rule; aggregate over-allocation is calculated separately.
- Assignment_Start_Date and Assignment_End_Date are trimmed strings without strict date parsing. Assignment_Status defaults to Active but is not a fixed enum.
- Generic apiSaveTeamWorkloadAssignment does not stamp row-level Updated_By/Updated_At or Record_Revision; ChangeSet clean-payload stamps transaction revision/provenance fields.
- apiDeleteTeamWorkloadAssignment checks Team_Workload.Delete, active Project and Assigned_Project_ID ownership, then performs audited deletion with rollback. No downstream table FK to Assignment_ID was identified in the current relationship census.

## 6. Project Baselines and report/export scope

- Project_Baselines are Project-scoped immutable snapshots with no Module_ID field. Baseline_ID is generated; Revision_Number is sequential per Project; Approved_By is a Full_Name+email display snapshot; Snapshot_JSON uses schemaVersion 3.
- apiGetProjectModuleReportData filters by Project_ID (or Assigned_Project_ID for Team Workload); its moduleKey selects an application report dataset, not a WBS Module_ID.
- apiExportScopedDatasetCsv is Project-scoped and has no Module_ID filter. Optional Module allocation in Weekly Reports, Financial, Procurement and Workload is stored metadata for current report/export endpoints, not a Module-level reporting filter.
- Module deletion preflight checks Financial, Procurement and Team Workload Module references. These optional Module allocations are integrity references even though the rows are Project-scoped when the Module field is blank.

## 7. Related controls

- PMS-DOC-001 / DEP-063 / TST-DOC-001 — Drive file identity/access validation.
- PMS-GOV-005 / DEP-064 / TST-GOV-002 — Document submitter/reviewer independence.
- XWP-015 — Document Control file identity and approval independence across permission, schema, governance and test work packages.

## 8. Evidence boundary

All classifications derive from current source writers, validators, delete guards, reporting/export endpoints and manifest fields. No live Document_Register, Weekly_Reports, Financial_Monitoring, Procurement_Logistics, Team_Workload or Project_Baselines rows were inspected. No code, schema, spreadsheet, database binding or production data was modified.

## 9. Document evidence lifecycle and immutable revision-chain validation — 2026-12-13

### Change Request supporting evidence

assertGovernanceDocumentEvidence_ provides useful creation-time checks: array container, trimmed/coerced IDs, duplicate rejection, exactly one Document_Register match, same-Project ownership and Approved status. However, the effective v2 schema accepts both Supporting_Document_IDs_JSON and supportingDocumentIds while apiSaveChangeRequest consumes only the lower-camel property. A canonical-only payload can pass request validation and still be persisted as an empty list (PMS-API-001).

The normal Change Management form does not collect or send supporting document IDs. The list projection does not display the field. apiTransitionChangeRequest does not parse/revalidate stored evidence before Submitted/Approved transitions. The shared validator does not define member-type, count, ID-length or serialized-size bounds. apiGetGovernanceData returns raw Project-scoped records, but the scoped CSV exporter has no Change Request or Document Control dataset. These UI/transition/traceability gaps are recorded under PMS-GOV-010 / DEP-097 / XWP-048 / TST-GOV-007; import preflight coverage remains under PMS-MIG-002 / TST-REF-003.

The document deletion guard scans Change Request and other registered evidence JSON fields; malformed JSON fails closed, and matching references block deletion. Preserve this safeguard.

### Document revision supersession chain

apiCreateDocumentRevision requires the current maximum revision to be Approved and creates the next integer revision, pointing it at the selected highest-Revision Approved document in the same Project and Document_Number. This protects the normal sequential path but does not validate the full pre-existing chain for duplicate revision numbers, gaps, exact predecessor cardinality, same-Project/same-number predecessor identity or broken historical supersession links. A new revision can therefore extend an already inconsistent legacy/imported chain.

The delete guard blocks deletion of any document referenced by Supersedes_Document_Record_ID, and the generic governed delete path blocks permanent deletion of Approved revisions. ChangeSet also blocks generic mutation of the revision/status/supersession fields. These safeguards preserve immutability but do not prove chain completeness. The Document Register UI does not display Supersedes_Document_Record_ID and there is no dedicated Document Control CSV export.

Disposition: extend PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002 for full chain validation; extend PMS-MIG-002 / TST-REF-003 for import preflight. Preserve historical rows and file IDs; classify legacy exceptions rather than repairing them silently.

## 10. Document and Change Request relationship consumer reconciliation — 2026-12-14

- Document Register reader: Governance.gs apiGetGovernanceData returns raw same-Project document rows when Document_Control.view is allowed. Active index.html shows Document_Record_ID, Document_Number, Title, Revision, Status, Transmittal_Number and Expiry_Date; it omits Supersedes_Document_Record_ID. The create form sends Document_Number/Title/Document_Type/Revision/Drive_File_ID; submit/review/approve/reject and transmittal receipt use dedicated endpoints. No dedicated Document Control CSV export exists.
- Revision writer: apiCreateDocumentRevision requires the latest maximum revision to be Approved and creates max+1, pointing to that selected row. It does not validate the complete prior chain for duplicate/gapped revisions, exact predecessor cardinality, wrong Project/Document_Number links or broken historical links before extending it. assertDocumentRecordDeleteSafe_ protects supersession and evidence references; generic deletion blocks Approved revisions. Existing PMS-SCH-024 / DEP-055 / XWP-011 / TST-REF-002 and PMS-MIG-002 remain.
- Change Request evidence: apiSaveChangeRequest passes input.supportingDocumentIds to assertGovernanceDocumentEvidence_; the effective API v2 schema also accepts canonical Supporting_Document_IDs_JSON, which the writer ignores (PMS-API-001). The active form does not collect evidence, the list omits it, apiTransitionChangeRequest does not revalidate stored JSON before Submitted/Approved, and no Change Request/Document Control CSV export exists (PMS-GOV-010 / DEP-097). The shared document delete guard scans this JSON and fails closed on malformed data or a matching ID.
- Change Request baseline pair: creation captures latest same-Project source Baseline_ID + Revision; submission requires it still be latest approved; approval records the next consecutive target baseline pair. The active UI table displays revision numbers but not baseline IDs. ChangeSet execution and Admin reconciliation revalidate request/baseline linkage.
- Change_Approvals: each row references one same-Project Change Request in InReview and uses unique Stage_Key/Stage_Order; active index.html renders Approval Stage History with Assigned_To, Status, Decision_By and Delegated_From. Change Request deletion is blocked by Change_Approvals, EVM_Cost_Baselines.Source_Change_Request_ID and Change_Set_Journal references. The pending assignee remains email-only; email-change gap PMS-GOV-011 / DEP-113 is tracked separately.
- Change_Set_Journal: one same-Project journal transaction per Change Request; ChangeSet execute/reconcile verifies request status, approval stages and consecutive baseline chain. The journal has no UI reader or standard export; audit events are the visible trail. Its schema mismatch for Document_Register/Quality_Inspections pointers remains PMS-API-009 / DEP-114.
- Updated the relevant relationship-register and field-dictionary consumer notes. No new finding/dependency was added; existing PMS-DOC-001, PMS-GOV-005, PMS-GOV-010, PMS-API-001, PMS-SCH-024, PMS-MIG-002, PMS-GOV-011 and PMS-API-009 remain.
- Static source/documentation review only. No Document_Register, Change_Request, Change_Approval, EVM baseline or Change Set row was accessed or changed; no file was opened, uploaded, deleted or modified; no endpoint, export, TEST or Production resource was used.


## 11. Rejected revision recovery and document-number progression — 2026-12-14

Re-read Governance.gs apiCreateDocumentRevision, apiSubmitDocumentRevisionForReview, apiRejectDocumentRevision and apiApproveDocumentRevision; Code.gs CONTROLS_REGISTRY_CONFIG and apiDeleteProjectControlRecord; and the active index.html Document Control transition caller.

Confirmed current behavior:
- apiRejectDocumentRevision changes an UnderReview revision to Rejected and records reviewer identity, timestamp and comments.
- apiCreateDocumentRevision calculates maxRevision for the same Project and Document_Number and refuses to create another revision whenever the latest revision is not Approved. A rejected latest revision therefore blocks the next sequential revision.
- The Document Control API exposes create, submit, approve, reject and transmittal receipt operations, but no edit, reopen or resubmit operation for a Rejected revision.
- Document_Register is not included in CONTROLS_REGISTRY_CONFIG, and no dedicated Document revision delete endpoint was found. The active UI exposes no rejected-revision recovery action.

**Finding PMS-DOC-002 (MEDIUM / OPEN):** Rejected Document Revision blocks the document-number revision workflow. This is distinct from PMS-DOC-001 (Drive file identity) and PMS-GOV-005 (submitter/reviewer separation of duties).

A document-control policy decision is required. Recommended direction: preserve the rejected revision as immutable history and allow a new sequential revision to proceed under a governed recovery rule, with the new revision linked to the latest approved predecessor; alternatively, define a dedicated reopen/resubmit operation that retains append-only review-attempt history. Do not delete or overwrite rejected evidence. The exact revision/supersession rule must be approved before implementation or test expectations are frozen.

Added DEP-123, TST-DOC-002 and XWP-059. All tests remain NOT_STARTED. Static source review only; no endpoint, Document_Register row, Drive file, TEST or Production resource was accessed or changed.


## 8. Document Register target-field and migration disposition — 2026-12-15

Reconciled all 26 Document_Register field crosswalks against the existing Document Register source audit and field dictionary. The 15 formerly parity-only fields now have explicit target semantics: Document_Number is the Project-scoped revision-group key; Title and Document_Type are required nonblank text (Document_Type is not a fixed enum); Transmittal_Number is generated on submission and unique within Project; issue/receipt actor and timestamp fields are event snapshots; receipt is acknowledged only by an active same-Project recipient; comments are optional text; Expiry_Date is strict optional date-only; Created/Updated fields are system event timestamps. Transmittal_Received_By requires a target stable User_ID plus email snapshot, not an email-only identity.

Already-reviewed fields retain their source-backed contracts: Document_Record_ID/Project_ID/Revision/Status, Drive_File_ID external file reference, Submitted/Reviewed/Approved actor snapshots and Supersedes_Document_Record_ID. PMS-DOC-001 remains open because Drive_File_ID is not checked for existence/access. PMS-GOV-005 remains open because submitter/approver separation is not enforced. PMS-SCH-024 remains open for full historical revision-chain validation. Existing TST-DOC-001, TST-DOC-002, TST-GOV-002, TST-REF-002 and TST-REF-014 remain NOT_STARTED; no dedicated transmittal lifecycle scenario exists, and no test ID was invented.


## 8. Document Register target-field and migration disposition — 2026-12-15

Reconciled all 26 Document_Register field crosswalks against the existing Document Register source audit and field dictionary. The 15 formerly parity-only fields now have explicit target semantics: Document_Number is the Project-scoped revision-group key; Title and Document_Type are required nonblank text (Document_Type is not a fixed enum); Transmittal_Number is generated on submission and unique within Project; issue/receipt actor and timestamp fields are event snapshots; receipt is acknowledged only by an active same-Project recipient; comments are optional text; Expiry_Date is strict optional date-only; Created/Updated fields are system event timestamps. Transmittal_Received_By requires a target stable User_ID plus email snapshot, not an email-only identity.

The other 11 Document_Register fields retain explicit target mappings: Document_Record_ID, Project_ID, Revision, Status, Submitted_By/At, Reviewed_By/At, Approved_By/At, Drive_File_ID and Supersedes_Document_Record_ID. Drive_File_ID remains an external file reference; source does not verify file existence/access. PMS-DOC-001 remains open for file existence/access, PMS-GOV-005 remains open for submitter/approver separation, and PMS-SCH-024 remains open for full historical revision-chain validation. Existing TST-DOC-001, TST-DOC-002, TST-GOV-002, TST-REF-002 and TST-REF-014 remain NOT_STARTED; no dedicated transmittal lifecycle scenario exists, and no test ID was invented.

## 12. User-approved rejected-revision recovery policy — 2026-12-17

The user selected Option C, recorded as binding design decision DEC-020. The target supports both controlled reopening/resubmission of the same rejected revision and creation of a new sequential revision from the latest Approved predecessor.

- Reopening/resubmission creates a new append-only review attempt; the prior Rejected event, reason/comments, actor and timestamp remain preserved and visible.
- A new revision receives the next valid sequence and links through `Supersedes_Document_Record_ID` to the latest Approved predecessor, never to a rejected revision.
- The design must define the first-revision/no-approved-predecessor case, sequence/chain validation and authorization for each transition.
- No rejected/approved record is deleted, overwritten or silently rewritten. Historical lineage is not guessed.
- PMS-DOC-002 / DEP-123 / XWP-059 remain OPEN pending source/target contract completion, implementation and acceptance. TST-DOC-002 remains NOT_STARTED.

## 13. User-approved internal and external transmittal recipient policy — 2026-12-17

The user selected Option C, recorded as binding design decision DEC-021. A transmittal may be assigned to a registered internal PMS-VRY user or a formally registered external recipient, with distinct identity, authorization and verification paths.

- Every transmittal must persist an explicit recipient assignment bound to its Project, document revision and transmittal identity.
- Internal recipients resolve to a stable active User identity and must satisfy the applicable Project authorization.
- External recipients require a durable registered external identity and a separately designed verification/authorization path compatible with the zero-additional-cost policy. Do not assume an external identity provider or paid service.
- Receipt is accepted only from the exact assigned recipient after the appropriate identity proof. Preserve immutable recipient/actor, time and comments; reassignment, if supported, is explicit and audited.
- Historical transmittals without reliable recipient evidence remain unassigned/unverified; do not infer or backfill recipients.
- PMS-DOC-003 / DEP-132 / XWP-065 remain OPEN pending target identity/schema/API design and acceptance. TST-DOC-003 remains NOT_STARTED.

No application source, live document rows, Drive files, TEST/DEVELOP/Production resources or deployment were changed by recording these decisions.

A detailed target-contract proposal is now available at `DOCUMENT_CONTROL_TARGET_CONTRACT_PROPOSAL.md`. It translates DEC-020/021 into proposed revision-event, supersession, recipient-registration, transmittal-assignment and receipt-evidence models. It is not a physical schema approval or implementation authorization. It identifies three remaining design items: recipient cardinality (one vs multiple), zero-cost external verification channel, and final physical schema/constraints.

## 14. Document Control source-contract review — 2026-12-17

A further read-only review of `Governance.gs`, `Security.gs`, `DatabaseSchemaManifest.gs`, `index.html`, the authorization crosswalk and affected registers refined the existing target contract without creating duplicate findings.

- Current action map: create revision = Document_Control.create; submit review = Document_Control.edit; approve/reject = Document_Control.approve; acknowledge receipt = Document_Control.edit. Each operation rechecks permission and Project assignment under the script lock. Central `assertPermission_` rejects writes to archived Projects before the administrator shortcut.
- Existing PMS-GOV-005 / DEP-064 is confirmed: approval/rejection do not compare the authenticated reviewer with `Submitted_By`; a user with both Edit and Approve can decide their own submission. The target and TST-DOC-002 must enforce independence on initial and reopened attempts.
- Existing PMS-DOC-001 / DEP-063 remains: a nonblank Drive_File_ID is required but existence/access is not verified.
- Transmittal issue is currently coupled to `apiSubmitDocumentRevisionForReview`; it records number, issuer and time at the same transition as Draft → UnderReview. The target must persist a distinct issue/recipient-assignment lifecycle.
- The current UI exposes a seven-column Document Register, Draft creation, submit/approve/reject and a receipt form that accepts a caller-entered email. It has no revision-event history, reopen/resubmit, external recipient registration, explicit assignment/reassignment or receipt-history view.
- Current read API returns Project-scoped document rows only. Target read APIs must expose filtered revision events, assignments and receipts while never exposing verification secrets.

No duplicate audit finding was created. PMS-GOV-005 / PMS-DOC-001 / PMS-DOC-003 and their dependencies remain OPEN; TST-DOC-002/003 remain NOT_STARTED. Recipient cardinality remains unresolved. No source code, schema, live data or environment was modified.

## 15. Zero-cost external recipient verification feasibility — 2026-12-17

Google's current Apps Script documentation confirms web-app access modes include ANYONE (logged-in users) and ANYONE_ANONYMOUS (including users not logged in), with execution as deploying user or accessing user. MailApp is built in but quota-limited: currently 100 recipients/day for consumer accounts and 1,500/day for Workspace, per user and subject to change. A no-additional-paid-provider candidate is a short-lived, single-use, assignment-bound email challenge delivered by MailApp and verified through a narrowly scoped anonymous web-app route.

This is conditional only. The repository has no `appsscript.json` deployment manifest and no evidence of actual deployed `access` / `executeAs`, account type, domain policy or MailApp authorization/quota. If anonymous access is unavailable for external recipients or MailApp cannot be used within existing free quotas, external receipt remains fail-closed; no paid provider or caller-entered-email fallback is permitted. Challenge state must be persisted as a protected business ledger (not PropertiesService), bound to the exact assignment, single-use, expiring, attempt-limited and never exposed in logs/read APIs. See target proposal §12.
