# 90 — Project Controls, Reports, Finance and PMO Operations Caller Matrix — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — field-level writer/reader/caller matrix  
**Review type:** Read-only source, API and UI caller census  
**Status:** First-pass static matrix; live records and runtime behavior NOT VERIFIED.

## 1. Scope

Reviewed Code.gs, Governance.gs, Security.gs, Database.gs, DatabaseSchemaManifest.gs, index.html and Presentation.html. Focused on Milestones, Deliverables, Permits, Risks, Issues, Repository_Links, Procurement_Logistics, Financial_Monitoring, Weekly_Reports, Meetings, Document_Register, PMO_Snapshots, Client_Presentations and Escalations.

No live operational/financial records, Drive files, share tokens, emails, triggers, Script Properties or deployment were accessed. No source or data changed.

## 2. Shared Project Controls registry

Principal functions:
- Code.gs apiGetProjectControlRegistry(projectId, registryKey)
- Code.gs apiSaveProjectControlRecord(projectId, registryKey, payload)
- Code.gs apiDeleteProjectControlRecord(projectId, registryKey, recordId)
- Code.gs assertGovernedRegistryRecordDeleteSafe_
- Code.gs computeRiskRatingLabel_

The shared registry provides table-specific CRUD for Milestones, Deliverables, Permits, Risks, Issues and Repository_Links. It applies a registry key to a physical tab, ID field, permission module and configured fields. It validates Project ownership and optional legacy Module references, uses lock/audit/rollback helpers, and checks governed references before delete.

| Table | Primary ID | Legacy Module field | Key contract |
|---|---|---|---|
| Milestones | Milestone_ID | Main_WBS_ID | Milestone-specific status; Baseline/Forecast/Actual date-only fields; responsible-person identity unresolved. |
| Deliverables | Deliverable_ID | Main_WBS_ID | Revision_Number, Internal/Client/Actual submission dates, Approval_Status distinct from General_Status. |
| Permits | Permit_ID | Related_Main_WBS_ID | Permit status, agency/category, submission/approval/validity/expiry date fields; Required_Documents structure unresolved. |
| Risks | Risk_ID | Related_Main_WBS_ID | Probability, Impact_Level and derived Risk_Rating require a documented scale/formula; Change Set Record_Revision/provenance fields. |
| Issues | Issue_ID | Related_Main_WBS_ID | Issue-specific status, priority, due/resolution dates and action text; separate from Risks/Escalations. |
| Repository_Links | Repository_ID | Related_Main_WBS_ID | HTTP(S) URL, provider and Access_Classification; classification is not enforced as row-level access in current reader. |

**Contract cautions:**
- UI values and placeholders are not server-side enums. Do not infer controlled vocabularies where the source accepts text.
- Related_Main_WBS_ID is a Module FK, not an Activity or generic WBS ID.
- Risk Rating is computed from Probability/Impact in one helper; confirm the full scale and every reader before making it authoritative.
- Repository URL server validation should use one strict URL parser; a label does not enforce destination-provider access.

## 3. Weekly Reports

- Read: Code.gs apiGetProgressAndWeeklyReports.
- Write: Code.gs apiSaveWeeklyReport.
- Delete: Code.gs apiDeleteWeeklyReport; blocks governed references.
- UI: index.html and Presentation.html weekly report form/list; shared idempotency wrapper.
- Fields: Report_ID, Project_ID, Reporting_Week/Period, optional Main_WBS_ID, narrative fields, progress percentages, submitter, Submission_Date, Remarks.
- Permission: project-scoped Weekly_Reports create/edit/delete, active Project, optional same-Project Module.
- Validation: server accepts one of Reporting_Week or Reporting_Period nonblank; does not reconcile week label with date range, reject overlap or duplicate period.
- Updates replace Submitted_By and Submission_Date; no formal review/status/revision state was found in the traced save path.

**PMS-WKR-001 remains:** period identity, uniqueness/overlap and original submitter attribution policy. Do not impose one report per Project-week without confirming Module-scoped business practice.

## 4. Meetings

- Create/update: Governance.gs apiSaveMeetingRecord.
- Transition: Governance.gs apiTransitionMeetingRecord.
- UI: index.html meeting form and status controls.
- Fields: Meeting_ID, Project_ID, Meeting_Type, Title, Meeting_Date, Chair_Email, Attendees_JSON, Agenda_JSON, Minutes, Decisions_JSON, Status, Cancellation_Reason, actor fields and event timestamps.
- Controls: active Project and assignment; chair resolves to active Project user; attendees may be names or emails; agenda/decisions JSON shape validated; Held/Closed requires minutes; Cancelled requires reason; Closed requires approve permission.
- State graph: Scheduled → Held → Closed or Scheduled → Cancelled.
- Keep Meeting status distinct from Project, Change Request, Document, Quality and EVM states.

## 5. Document Register and transmittals

- Create revision: Governance.gs apiCreateDocumentRevision.
- Submit for review: apiSubmitDocumentRevisionForReview.
- Reject: apiRejectDocumentRevision.
- Approve: apiApproveDocumentRevision.
- Acknowledge transmittal: apiAcknowledgeDocumentTransmittal.
- Read: Governance document evidence resolver assertGovernanceDocumentEvidence_; Quality/EVM/Change Request/Unified Action evidence readers.
- Fields: Document_Record_ID, Project_ID, Document_Number, Title, Document_Type, Revision, Status, Transmittal_Number, issuer/recipient identities and timestamps, receipt/reviewer comments, Submitted/Reviewed/Approved actors and timestamps, Expiry_Date, Drive_File_ID, Supersedes_Document_Record_ID, Created_By/At, Updated_At.
- Evidence consumers require approved same-Project documents and revalidate at later review/closure.

**PMS-DOC-002 remains:** rejected latest revision has no visible correction/resubmission path and blocks the next revision until latest is Approved. Drive_File_ID is not proof of Drive file existence or user access.

## 6. Procurement and Financial Monitoring

| Table | Principal writer/reader | Key fields and contracts |
|---|---|---|
| Procurement_Logistics | Code.gs apiGetProcurementFinancialData, apiSaveProcurementItem, apiDeleteProcurementItem; index.html and Presentation.html | Procurement_ID, Project_ID, Main_WBS_ID, PO_Or_Reference, item/vendor, Quantity, Unit_Cost, Total_Cost, Expected_Delivery_Date, Delivery_Status, Remarks. |
| Financial_Monitoring | Code.gs apiGetProcurementFinancialData, apiSaveFinancialItem, apiDeleteFinancialItem; index.html and Presentation.html | Financial_ID, Project_ID, Main_WBS_ID, Cost_Category, Line_Item_Description, Budget_Amount, Committed_Amount, Actual_Spend, Financial_Status, Record_Revision, Change_Set_ID, Change_Request_ID, Updated_By/At. |

Controls:
- Project-scoped module permission, active Project, same-Project Module reference, lock/audit and delete-reference protection.
- Financial records have Record_Revision and Change Set provenance; EVM Actual Cost can reference Financial_ID and validates Project and Cost_Category.
- Procurement Quantity and Unit_Cost/Total_Cost require explicit unit/currency semantics.
- Financial money rows have no Currency field; Project currency inheritance must be explicit and checked. Never sum across unlike currencies.
- Preserve financial role ceilings and separation from schedule baseline revisions.

## 7. PMO snapshots

- Read: Code.gs apiGetSnapshotsAndTemplatesData.
- Capture: Code.gs apiCapturePmoSnapshot.
- Fields: Snapshot_ID, Project_ID/PORTFOLIO scope, Label, Captured_By/At, Total_Budget, Total_Committed, Total_Actual, Budget_Variance, Open_Escalations, Overdue_Items, High_Alerts, Notes.
- Capture requires privileged management role, Project scope, lock, audit and compensation.
- Saved snapshots are historical point-in-time aggregates by convention; no edit endpoint found.
- Counts are non-negative integers; money totals need explicit common-currency basis.

**PMS-SEC-001 remains:** portfolio/blank Project_ID snapshots are included for privileged non-global viewers. Require global viewer for PORTFOLIO; blank rows fail closed/reconcile. No live snapshot was read.

## 8. Escalations

- Read: Code.gs apiGetEscalationsData.
- Upsert: Code.gs apiUpsertEscalationItem.
- Fields: Escalation_ID, Project_ID/PORTFOLIO, Source_Type, Severity, Title, Owner_Email, Status, Notes, Created_By/At, Updated_At.
- Read is privileged and Project-scoped; portfolio rows only for global viewer.
- Upsert locks, prevents Project reassignment of existing ID, audits and attempts rollback.

**PMS-ESC-001 remains:** Source_Type, Severity and Status are normalized but not server-allowlisted. Unknown Status is treated as open and unknown severity may be omitted from counts. Keep escalation severity distinct from NCR Severity and Risk Rating.

## 9. Client Presentations

- Ensure table: Code.gs ensureClientPresentationsSheet_.
- Generate/create: Code.gs apiGenerateClientPresentation.
- Read/scope: presentation APIs and index.html presentation UI.
- Fields: Deck_ID, Project_ID, Deck_Title, Focus_Scope, Selected_WBS_JSON, Audience_Tone, Custom_Prompt, Deck_JSON, Share_Token, Created_By/At, Updated_At, Status.
- Keep presentation content JSON versioned, Project/node references validated and public projection allowlisted.
- Share_Token is a bearer secret; never expose through broad list/scope endpoints or ordinary audit/log.
- Gemini billable generation remains disabled unless both explicit flags are true; do not enable or add a key without separate approval.

**PMS-SEC-002 remains:** presentation scope options may expose shareToken/shareUrl to privileged non-global managers with Projects:view. Define and enforce explicit bearer-link disclosure/rotation/revocation.

## 10. Export, backup, import and report consumers

- CSV export: Code.gs apiExportScopedDatasetCsv; index.html and Presentation.html report/export buttons.
- Project module report: Code.gs apiGetProjectModuleReportData; index.html report window.
- Schedule risk report: Code.gs apiGetScheduleRiskData; field expectations do not fully match manifest (PMS-REPORT-001).
- Backup: Code.gs apiCreateDatabaseBackupCopy.
- Import: Code.gs apiImportDatabaseFromGoogleSheet and helpers.
- Rollback helper: Database snapshot restore helper and import transaction compensation.
- Trigger/digest: scheduled handler and configuration functions; see Document 77.

Preserve findings:
- PMS-DATA-001/002: reset/import lack independent TEST-only environment/script/spreadsheet guards.
- PMS-OPS-001: scheduled digest dispatch lacks visible durable audit event.
- PMS-DATA-010: trigger config permissive coercion.
- PMS-REPORT-001: report source fields mismatch manifest.
- Export field order/schema version and import semantic validation remain incomplete.

## 11. API schemas, permission and UI parity

- All endpoints must remain in Security.gs private API allowlist with endpoint-specific request and response schemas.
- Both HTML templates have overlapping but not identical UI callers; parity cannot be assumed.
- Generic Project Controls registry endpoints must preserve per-registry module permission and field allowlists.
- Public presentation output, CSV export, report payload and dashboard payload need separate sensitivity allowlists.
- UI visibility is never an authorization boundary; every endpoint must enforce server-side permission and Project scope.

## 12. Findings reaffirmed; no new finding

- PMS-SEC-001/002: portfolio snapshot visibility and share-token disclosure.
- PMS-ESC-001: escalation enums.
- PMS-REPORT-001: report field mismatch.
- PMS-DATA-001/002/010: TEST guards and trigger config.
- PMS-OPS-001: scheduled digest audit.
- PMS-WKR-001: weekly period/attribution.
- PMS-DOC-002: rejected document revision.
- No new finding added by this matrix pass.

## 13. Remaining caller-matrix work

1. Complete exact per-field source references for each registry table, including imports, exports, formulas and generic CRUD field configs.
2. Map every report/dashboard/export field to canonical table/field, sensitivity, scope and schema version.
3. Complete import/backup/restore dependencies and TEST-only guards for every writer/maintenance entrypoint.
4. Inventory all trigger/menu/editor-only functions and Script Properties readers/writers.
5. Add offline tests for permission scope, status enums, currency/quantity, period uniqueness, share-token redaction, report parity, import semantic validation and rollback.
6. Only then mark fields Ready for TEST contract.

## 14. Safety

Read-only static source/API/UI caller census. No live records, Drive files, email, Script Properties, triggers, deployments, source code or data were accessed/changed. No source/data changed.
