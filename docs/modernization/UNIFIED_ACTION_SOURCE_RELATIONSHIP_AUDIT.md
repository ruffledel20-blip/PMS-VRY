# Unified Action Source Relationship Audit

**Date:** 2026-12-13  
**Branch:** `modernization/control-baseline`  
**Scope:** Unified_Actions.Source_Module + Source_Record_ID writer, validator, readers, UI projection, deletion guards, export and import boundary.  
**Status:** Static source reconciliation; no application execution or data mutation.

## 1. Relationship contract

The manifest stores `Source_Module` and `Source_Record_ID` as a required polymorphic source reference. The source table/key is selected by an allowlisted module key:

| Source_Module | Source table/key |
|---|---|
| Risks | Risks.Risk_ID |
| Issues | Issues.Issue_ID |
| Change_Management | Change_Requests.Change_Request_ID |
| Approvals | Change_Approvals.Change_Approval_ID |
| Document_Control | Document_Register.Document_Record_ID |
| Quality_Management | Quality_Inspections.Inspection_ID; Quality_NCR.NCR_ID; Quality_Actions.Quality_Action_ID; Quality_Acceptance.Acceptance_ID |
| WBS_Schedule | Activities.Activity_ID |
| Weekly_Reports | Weekly_Reports.Report_ID |
| Meetings | Meetings.Meeting_ID |

The same mapping is present in Governance.gs `assertUnifiedActionSource_` and Code.gs `unifiedActionSourceModuleForRecord_`. The Action Register UI source-module options match the allowlist.

## 2. Writer and validation

`apiUpsertUnifiedAction` validates the source on create and update. `assertUnifiedActionSource_`:
- requires nonblank module and record ID;
- rejects unsupported source modules;
- searches the selected module's mapped source table(s);
- requires exactly one match, rejecting missing and ambiguous IDs;
- verifies source Project ownership matches the action's Project;
- rejects source rows marked archived;
- for WBS_Schedule, additionally verifies the Activity's active execution reference/ancestry.

The writer also validates the action owner as exactly one active same-Project User and stores the source pair unchanged. `apiTransitionUnifiedAction` updates lifecycle status only; it does not rewrite the source pair.

## 3. Reader and UI consumer

`apiGetGovernanceData` reads Unified_Actions only when Action_Register view permission is granted, filters rows to the requested Project_ID, checks Action_ID uniqueness and returns the raw source fields. It does not re-resolve Source_Module/Source_Record_ID on read. This is acceptable for normal writer-created rows but means import or historical corruption must be caught by row-level import preflight; that gap is already covered by PMS-MIG-002.

The Action Register table projection in `index.html` displays Title, Source_Module, Owner_Email, Priority, Due_Date and Status, but omits the required `Source_Record_ID`. Users can enter the ID during creation, but cannot see which source record the saved action references in the current list. The UI therefore loses the principal record-level trace key after save.

No Unified_Actions dataset is exposed by `apiExportScopedDatasetCsv`; supported exports include workload, procurement, financials, schedule, progress, weekly reports, quality, EVM and portfolio Projects. No current Action Register CSV/report projection was found.

## 4. Delete and archive protection

- `apiDeleteProjectControlRecord` maps source table/key back to Source_Module and blocks deletion while a Unified Action references the record. Risks and Issues use the dedicated Change Set delete-safety path; the remaining mapped registry sources use the shared Unified Action reference check.
- `apiDeleteWeeklyReport` explicitly blocks deletion when a Weekly_Reports Unified Action reference exists.
- Activity deletion uses `changeSetValidateDeleteSafety_('schedule')`, which blocks while a WBS_Schedule Unified Action reference exists.
- Change Approval and Quality Acceptance rows are non-deletable through generic registry deletion; approved Document Revisions are immutable. Existing controlled workflow protections remain in force.
- `changeSetHasUnifiedActionReference_` checks Source_Module + Source_Record_ID and blocks on any match; a nonblank inconsistent action Project_ID is reported as an ownership error.
- The reviewed paths preserve source rows while referenced. Source archival does not delete the row; the action remains a historical link. New actions against archived sources are blocked by the writer.

The source-module mapping and delete-protection mapping are currently aligned. Keep both mappings under one canonical contract during future refactoring.

## 5. Findings and disposition

- Writer-side polymorphic resolution, uniqueness, Project ownership, archive checks and source deletion guards are present in the reviewed paths. No new FK-integrity finding is added for those controls.
- **PMS-GOV-009** is added for the UI/reporting traceability gap: the Action Register list omits Source_Record_ID and there is no scoped Action Register export. This is a consumer visibility issue, not evidence that the writer accepts invalid source references.
- Existing **PMS-MIG-002** remains responsible for row-level FK validation missing from the full database import path. The reader does not repair or silently normalize imported/historical rows.

## 6. Acceptance

TST-GOV-006 remains NOT_STARTED. It covers every allowlisted Source_Module, missing/duplicate/foreign-Project/archived source IDs, same-Project valid references, source deletion blocks, permission-filtered Project reads, UI display of both Source_Module and Source_Record_ID, and preservation of raw source IDs in any approved Action Register export. Tests must use offline fixtures/isolated zero-cost TEST only after the environment and authorization gates are met.

No source code, runtime schema, spreadsheet, database, historical row or production resource was changed or accessed.


## 7. Source-pair immutability and reassignment audit — 2026-12-14

The current Governance.gs source was re-read at the active modernization branch. In apiUpsertUnifiedAction, Source_Module and Source_Record_ID are parsed from the incoming payload and passed through assertUnifiedActionSource_ on both create and update. On update, the endpoint retrieves the existing Action_ID, checks same-Project ownership and validates the status transition, but it does not compare the incoming source pair with the existing pair or require a dedicated reassignment operation, reason, approval or separate capability. The record object is then written with the payload's source pair through saveRecordAndAuditUnderLock_.

The existing validator remains useful: it enforces an allowlisted source module, exact source resolution, same-Project ownership and source archival restrictions. The newly confirmed issue is different: a valid source can be substituted through ordinary Action_Register.edit, changing the origin/provenance of an existing Action without a controlled reassignment workflow.

**Finding PMS-ACT-002 (HIGH / OPEN):** Unified Action source provenance can be reassigned through ordinary upsert. Source_Module and Source_Record_ID should be immutable after creation by default. If reassignment is a genuine business requirement, it must use a dedicated operation with explicit reason, old/new typed source identities, authorization, actor/time and before/after audit evidence; approval may be required where the change is material. Ordinary title, description, owner, priority, due-date, status and evidence updates must not change the source pair.

Added DEP-121, TST-GOV-011 and XWP-057. The existing PMS-GOV-009 / TST-GOV-006 traceability issue remains separate: it concerns displaying and exporting the source record ID, not mutability of the source relationship. No duplicate finding was created for the display/export issue. All tests remain NOT_STARTED. Static source review only; no endpoint, Action row, application code, TEST or Production resource was accessed or changed.


## 8. Canonical Unified Action source-type reconciliation — 2026-12-15

The current Governance source allowlist and the Change Set reference-protection code still identify hierarchy records using source-era permission/source labels:
- `Governance.gs:664–706` maps `WBS_Schedule` to Activity records and `Meetings` to Meeting records, but does not expose a Module source type.
- `ChangeSet.gs:275, 310` checks historical Unified Action references using `WBS_Structure` for Module records and `WBS_Schedule` for Activity records.
- The active `index.html:1012–1018` source selector still offers the source-era schedule key and the noncanonical Meetings label.

Target source identity map:
- Module record → `Modules`.
- Activity record → `Activities`.
- Meeting record → `Meeting_Management`.
- Other feature records → their exact canonical feature resource names already established in the 28-resource registry.

The target source-type map must be shared by the writer, source validator, Change Set delete/reference protection, UI selector, reports, audit attribution and import validation. Add the Module source type. Historical source labels may remain only as migration evidence and immutable historical values; they are not valid target source identities. Keep same-Project ownership, unique typed source resolution, archived-record rejection and source-pair immutability.

This is a source-to-target mapping requirement under DEC-014 and existing PMS-SEC-023 / DEP-125. No duplicate finding was created; no source or data was changed.
