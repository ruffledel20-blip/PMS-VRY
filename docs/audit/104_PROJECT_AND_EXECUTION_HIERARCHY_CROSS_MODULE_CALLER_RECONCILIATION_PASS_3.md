# 104 — Project and Execution Hierarchy Cross-Module Caller Reconciliation — Pass 3

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — canonical field dictionary and exhaustive caller reconciliation  
**Related documents:** 30, 31, 69, 80, 87, 88, 92, 95, 97, 102, 103  
**Review type:** Read-only source reconciliation across Progress, Quality, EVM, Governance, Change Sets, reports, exports and database transfer paths  
**Status:** Additional caller mapping recorded; hierarchy work package remains OPEN  
**Safety:** No source code, live rows, spreadsheets, Script Properties, triggers, deployments, TEST or production settings were changed or executed.

## 1. Purpose and reconciliation approach

This pass completes part of the cross-module caller work left open by Documents 87, 88 and 103. It does not create duplicate findings where the gap is already tracked. It verifies the actual source behavior against the approved hierarchy and the H-DEC-11/H-DEC-12 decisions.

The review confirms that the canonical hierarchy remains:

**Project → Module → Activity → Task → Sub Task**

Current physical storage remains:

| Canonical entity | Physical table | Physical ID |
|---|---|---|
| Project | Projects | Project_ID |
| Module | Main_WBS | Main_WBS_ID |
| Activity | Activities_Schedule | Activity_ID |
| Task | Sub_Activities | Sub_Activity_ID |
| Sub Task | Tasks | Task_ID |

The physical table names and field names are compatibility identifiers, not the target business vocabulary. Existing IDs must be preserved through the controlled migration.

## 2. Cross-module source reconciliation

### 2.1 Progress and Weekly Reports

**Verified source locations**
- `Code.gs:5446-5535` — `apiGetProgressAndWeeklyReports` returns Progress logs, Weekly Reports, Module choices and Activity choices. The Activity choices are filtered by Activity status/progress. No Task/Sub Task choices are returned.
- `Code.gs:5708 onward` — `apiSaveProgressLog` accepts and stores `Main_WBS_ID` and `Activity_ID`; its scope immutability helper locks those two fields after creation.
- `Code.gs:5935 onward` — `apiReviewProgressLog` validates the Module/Activity link and optionally applies approved progress to the linked Activity.
- `index.html:4280-4315` and `Presentation.html:3545-3580` — both Daily Progress Log forms submit only Module and Activity identifiers.
- `Code.gs:2110-2245` — Project Overview aggregates the Module, Activity, Task and Sub Task hierarchy arrays, but its weekly narrative and latest-report association are keyed to Module IDs.
- `Code.gs:6884 onward` — Executive Dashboard progress summary selects the latest Progress Log by Project; it is not an execution-node-level progress ledger.

**Disposition — existing PMS-REL-006 / H-DEC-11, not a new finding**
The approved policy is to report against the lowest applicable execution node: Sub Task when present, otherwise Task, otherwise Activity. The present writer, reader and both UI templates remain Activity/Module-only. Retain legacy Activity logs, but implement the approved versioned execution-node contract with:
- `Execution_Node_Type` and `Execution_Node_ID`;
- complete and validated ancestry snapshot (Module, Activity, Task and Sub Task IDs as applicable);
- stable submitter User_ID and active Project Assignment;
- immutable source scope after submission, with controlled correction;
- evidence and independent approval;
- explicit distinction between reported, approved/applied and calculated progress;
- no parent/descendant double counting.

Progress approval currently synchronizes an Activity when requested and permitted. The future workflow must synchronize the selected execution leaf and recalculate ancestors using the Project's approved progress method, without turning parent summaries into additional reported work.

### 2.2 Quality Inspection, NCR, Quality Action and Acceptance

**Verified source locations**
- `Governance.gs:1000-1037` — `apiSaveQualityInspection` accepts `Activity_ID` and `WBS_ID`; validates their Project ownership and active state. It does not accept Task or Sub Task IDs.
- `Governance.gs:1071-1105` — `apiCreateQualityNcr` accepts `Inspection_ID`, `Activity_ID` and `WBS_ID`. It checks that the Inspection belongs to the Project and that the Activity/Module are active, but does not compare the NCR execution-node ancestry to the linked Inspection.
- `index.html:1220-1231` — the Inspection UI sends an Activity ID; the NCR UI sends only description and severity. The NCR form does not send an Inspection or execution-node reference.
- `Governance.gs:1215-1355` — `apiRecordQualityAcceptance` already supports exactly one Activity, Task or Sub Task, stores `Execution_Node_Type` / `Execution_Node_ID`, checks Project ownership and ancestry, rejects non-leaf targets in accepted-quantity mode, and recalculates progress with compensation on failure.
- `Database.gs:2111-2134` — Quality Acceptance has Activity, Sub Activity, Task and execution-node fields; Quality Inspection and NCR headers remain Activity/Module-oriented.
- `EVM.gs:187-266` — EVM evidence validation supports Activity, Task, Sub Task and Module references, checks Project ownership, archived state and hierarchy ancestry, and verifies the supplied Module against execution ancestry.

**Disposition — existing PMS-REL-004 / H-DEC-12, not a new finding**
H-DEC-12 is approved: each Quality Inspection and each NCR may reference exactly one Activity, Task or Sub Task; the server must validate complete ancestry and linked Inspection/NCR parity.

The current Inspection and NCR schema, API and UI do not yet satisfy that decision. Required implementation:
1. Add canonical execution-node type/ID fields and compatible ancestry fields to both Quality Inspection and NCR records.
2. Accept exactly one valid execution node (Activity, Task or Sub Task); derive and persist its complete ancestry rather than trusting caller-supplied ancestor IDs.
3. Reject ambiguous, archived, missing, duplicate or cross-Project nodes and inconsistent ancestry.
4. When an NCR links to an Inspection, require the same execution node and ancestry; reject a mismatch.
5. Update Quality UI forms and both HTML templates where the feature is exposed; preserve the existing Quality Acceptance behavior and its evidence/rollback safeguards.
6. Keep Quality Actions linked to NCRs; they do not need a duplicate execution-node identity if the NCR relationship is authoritative.

Quality Acceptance has a separate existing issue, PMS-REL-005: its `WBS_ID` must match the execution node's Module ancestry. Preserve the existing check and test the blank, matching and mismatching cases.

### 2.3 EVM earned-value evidence

**Verified source locations**
- `EVM.gs:187-266` — `evmValidateEvidenceReferences_` resolves Activity, Task and Sub Task against the selected Project, validates ancestry and archived state, and checks the Module ID.
- `EVM.gs:581-625` — evidence creation stores `Activity_ID`, `Sub_Activity_ID` (legacy Task), `Task_ID` (legacy Sub Task), `WBS_ID` and optional `Source_Acceptance_ID`.
- `EVM.gs:627 onward` — evidence review repeats source-reference validation before review.
- `Governance.gs:1215-1355` — Quality Acceptance supplies a controlled source for accepted-quantity progress; EVM can cross-check the acceptance source and matching hierarchy fields.

**Disposition**
Retain the current ancestry and ownership checks. Canonical schema/API adapters must map the physical legacy IDs without swapping Task and Sub Task semantics. The target API must use canonical entity names and an unambiguous execution-node type/ID contract. Test all supported node types, optional Activity ancestry, Module mismatch, duplicate IDs, archived nodes, foreign Project references and source Acceptance mismatch.

### 2.4 Risks, Issues, Permits, Repository, Approvals and Project Controls registries

**Verified source locations**
- `Code.gs:5153-5179` — `apiGetProjectControlRegistry` returns the selected registry records and, where permitted, Module choices.
- `Code.gs:5220-5280` — `apiSaveProjectControlRecord` validates supplied `Main_WBS_ID` / `Related_Main_WBS_ID` references through the shared Project-reference validator.
- `ChangeSet.gs:194-202` — generic Change Set reference validation checks the Module ID for schedule, cost, resources and risk domains; Risk additionally checks `Related_Main_WBS_ID`.
- `ChangeSet.gs:65-105` — generic Change Set updates are intentionally restricted to descriptive/administrative allowlisted fields; hierarchy, progress, dependencies, financial and workflow-controlled fields are blocked.
- `Governance.gs:679-708` — Unified Action source registry accepts Activities as the WBS_Schedule source type, not Module, Task or Sub Task.

**Disposition**
- Existing Project/Module reference validation is useful and must remain.
- The generic Change Set must remain metadata-only unless a future, separately governed domain transaction is designed. Do not use it to reparent hierarchy records or edit execution progress/dependencies.
- The current general Project Controls registry linkage is Module-level. If an individual Risk, Issue, Permit, Repository item or Approval is intended to attach to a specific execution node, its target schema and UI must add the canonical execution-node type/ID and ancestry contract; do not overload `Related_Main_WBS_ID`.
- Unified Actions currently accept Activity as the schedule source. The canonical target should support any execution node only if the action is genuinely about that node; use a typed source key and exact source-table ID to avoid ambiguous IDs. Keep the current Activity adapter for legacy records.
- Existing cross-module reference guards in archive/delete flows must be expanded for the new typed references before any hierarchy migration or hard delete.

This pass does not assume every Project Controls record must have an execution-node link. The business meaning of each module's linkage must be explicit in the field dictionary; optional references remain optional and must not be fabricated.

### 2.5 Project Overview, Project Controls, Portfolio and Gantt readers

**Verified source locations**
- `Code.gs:2110-2245` — Project Overview reads Modules, Activities, Tasks and Sub Tasks, but retains legacy response keys such as `mainWbs`, `subActivities` and `tasks`.
- `Code.gs:2825 onward` and `4672-4765` — WBS and Gantt readers expose different calendar-applied metadata; already recorded as WBS-R-019.
- `Code.gs:10522-10645` — Project Controls inputs load all four physical hierarchy tables, dependencies and baselines; the response still uses legacy keys and explicitly reports `calendarApplied: false`.
- `Code.gs:10648 onward` — Portfolio Controls summary reads Activity, Task and Sub Task rows and builds baseline drift summaries.
- `Code.gs:10342-10418` — execution CPM summary currently treats Activity, Task and Sub Task rows as independent CPM nodes; this is the existing PMS-SCH-001, not a new finding.

**Disposition**
Create one canonical response contract and keep legacy response aliases only in explicit versioned adapters. Dashboard, Gantt, Project Overview, Project Controls, Portfolio, reports and EVM must agree on:
- canonical entity type and stable ID;
- immediate parent type/ID and full ancestry;
- summary versus executable leaf semantics;
- active/archive visibility;
- progress source (reported, approved, calculated);
- baseline revision and calendar provenance;
- unavailable/partial data semantics and module permissions.

The CPM summary/leaf issue remains PMS-SCH-001. Do not duplicate it under a new finding number.

### 2.6 Reports and exports

**Verified source locations**
- `Code.gs:7179-7350` — `apiExportScopedDatasetCsv` has dedicated Schedule, Progress, Weekly Reports, Quality and EVM exports with Project scoping and module Export permission.
- Schedule export includes the physical records for Module, Activity, Task, Sub Task, Dependencies, Baselines, Calendar Assignments, Milestones and Deliverables. Its record labels remain `Main_WBS`, `Activity`, `Sub_Activity` and `Sub-Task`.
- Quality export includes Inspections, NCRs, Quality Actions and Acceptance; EVM export includes cost baselines, earned-value evidence, actual costs and period records.
- `Code.gs:10172-10260` — `apiGetProjectModuleReportData` returns Project-scoped module records under the relevant Export permission; it does not transform legacy hierarchy IDs into canonical execution-node references.
- `docs/audit/87...` and `docs/audit/102...` already record the need for report/export caller parity and canonical export metadata.

**Disposition**
Retain exact Project and module Export authorization and CSV formula-injection protection. Before the canonical migration, define a versioned export contract with canonical record types, ID fields, parent/ancestry mapping, schema version, baseline/calendar provenance and legacy-to-canonical mapping. Round-trip tests must prove that an exported legacy row can be interpreted without swapping Task/Sub Task identities or losing dependency and evidence links.

### 2.7 Backup, template and database import/restore

**Verified source locations**
- `Code.gs:9881 onward` — `apiCreateDatabaseBackupCopy` creates a full spreadsheet copy and records an audit entry.
- `Code.gs:9910 onward` — database template creation copies the current header rows (or fallback headers) into a header-only spreadsheet.
- `Code.gs:9970-10040` — import coverage checks populated required tabs in both source and target.
- `Code.gs:10053-10170` — `apiImportDatabaseFromGoogleSheet` requires Administrator authorization, rejects importing the live spreadsheet into itself, locks the target, verifies exact header equality, captures target before-images, makes a pre-import backup, replaces tab contents and attempts rollback on failure.
- The import preserves physical table names and exact column order. It does not translate the legacy hierarchy, validate cross-table parent/child references, reconcile duplicate IDs or enforce the canonical hierarchy semantics before applying rows.

**Disposition**
These are whole-database transfer and backup utilities, not a hierarchy migration engine. Keep them out of the canonical table rename/ID migration path. A separate staged migration must:
1. snapshot source tables and counts;
2. map old physical tables/IDs to canonical entities;
3. validate uniqueness, Project ownership, parent ancestry, dependencies and all cross-module references;
4. produce a conflict/quarantine report without writing;
5. apply only after TEST rehearsal and explicit approval;
6. read back and reconcile every row/reference;
7. retain source backup, before-images, audit and a rehearsed rollback path.

### 2.8 WBS diagnostic utility

**Verified source:** `WbsDiagnostic.gs:1-49`.

The file contains two manually callable diagnostic functions. One hard-codes a Project identifier, reads three tables and logs a complete sample record (including any personal or commercially sensitive fields present in that row). The other invokes the WBS dashboard API and logs aggregate counts and capability flags.

**Disposition — WBS-R-020, P2**
This is not a normal API caller and was not executed. Before retaining it for operational use:
- remove the hard-coded Project identifier and require an explicit TEST-only target;
- log only allowlisted, redacted fields and aggregate counts;
- never serialize a full database record to Apps Script logs;
- make the diagnostic explicitly read-only and fail closed when the target is not the verified TEST database;
- document the permitted operator and intended use.

## 3. Consolidated cross-module mapping

| Module / process | Current hierarchy linkage | Current status | Canonical requirement |
|---|---|---|---|
| Progress Logs | Module + Activity only | H-DEC-11 approved; implementation pending (PMS-REL-006) | Lowest applicable execution node + full ancestry |
| Quality Inspection | Activity + Module only | H-DEC-12 approved; implementation pending (PMS-REL-004) | Exactly one Activity/Task/Sub Task |
| Quality NCR | Inspection + Activity + Module; no node parity check | H-DEC-12 approved; implementation pending (PMS-REL-004) | Same node as linked Inspection, exact ancestry |
| Quality Acceptance | Activity / Task / Sub Task + typed node | Existing implementation; PMS-REL-005 remains | Preserve leaf/ancestry/quantity controls; fix/retain Module match |
| EVM Evidence | Activity / Task / Sub Task + Module + optional Acceptance | Existing ancestry validation | Canonical typed node and legacy adapter |
| Risks / Issues / Permits / Repository / Approvals | Primarily optional Module reference | Module-level contract | Add typed execution reference only where business use requires it |
| Unified Actions | Activity source for WBS_Schedule | Activity-only source adapter | Typed source key; support execution nodes where relevant |
| Change Sets | Module and Activity domains; metadata-only update fields | Intentionally restricted | Keep out of hierarchy mutation; preserve reference/delete guards |
| Project Overview | All four hierarchy levels | Reads legacy physical mappings | Canonical response keys and IDs |
| Project Controls / Portfolio | All four hierarchy levels | Reads hierarchy; CPM issue remains | One summary/leaf, progress and baseline contract |
| Schedule CSV | All four levels plus dependencies/baselines | Legacy record labels | Versioned canonical export mapping |
| Quality / EVM CSV | Existing source records | Project-scoped Export checks | Preserve typed execution references |
| Database backup/import | Whole spreadsheet and physical tables | Transfer utility, not migration | Separate staged hierarchy migration and reconciliation |
| WBS diagnostics | Hard-coded Project, raw sample logging | Manual utility only | TEST-only, parameterized, redacted and read-only |

## 4. Required tests added to the hierarchy closure checklist

### Progress
- Submit and read progress against Activity, Task and Sub Task according to the lowest-applicable-node rule.
- Reject a parent when active child execution exists, where the selected reporting policy requires a leaf.
- Reject missing, duplicate, archived, ambiguous and cross-Project execution IDs.
- Preserve legacy Activity logs and prevent their reinterpretation as Task/Sub Task logs.
- Verify approval, correction, evidence, stable submitter identity, active assignment and parent roll-up.
- Verify index.html and Presentation.html payload parity.

### Quality
- Create Inspection against each supported execution node.
- Create NCR against each supported execution node.
- Reject more than one execution node, missing node, invalid type, foreign Project, archived node and inconsistent ancestry.
- Reject an NCR whose linked Inspection references a different execution node or ancestry.
- Verify Quality Acceptance remains leaf-only for accepted-quantity mode and WBS_ID matches Module ancestry.
- Verify EVM evidence linked to Acceptance matches the same node and ancestry.

### Change Sets and references
- Verify generic Change Sets cannot mutate hierarchy IDs, parent fields, sequence, status, progress, weights, dependencies or archive state.
- Verify all reference guards block deletion/archive where a current or historical cross-module reference exists.
- Verify malformed or ownerless references block destructive actions rather than being ignored.
- Verify Risk/Issue/Repository/Approval typed execution links only where their approved field contracts require them.

### Reports, exports and transfer
- Verify Project Overview, Project Controls, Portfolio, Gantt, EVM and report readers agree on the same node identity and ancestry.
- Verify Schedule/Quality/EVM exports retain all legacy IDs and include canonical type/ancestry mapping and schema version.
- Verify backup is recoverable and database import cannot be mistaken for a canonical migration.
- Verify staged migration dry-run reports duplicate, missing, cross-Project and inconsistent parent/reference cases without writing.

### Diagnostics
- Confirm no diagnostic logs full records or personal data.
- Confirm diagnostic refuses production or unverified database targets.
- Confirm no diagnostic writes, repairs, migrates or changes configuration.

## 5. Findings and duplicate control

This pass confirms the following existing findings and does not create duplicate IDs:
- **PMS-REL-004 / H-DEC-12:** Quality Inspection/NCR execution-node support and linked ancestry parity are missing.
- **PMS-REL-005:** Quality Acceptance WBS/Module ancestry must match the execution node.
- **PMS-REL-006 / H-DEC-11:** Progress Logs remain Activity-only despite approved lowest-node reporting.
- **PMS-SCH-001:** CPM currently treats parent and descendant execution rows as independent nodes.
- **WBS-R-019:** WBS and Gantt readers expose inconsistent calendar application metadata.
- **WBS-R-020 (new, P2):** WBS diagnostic utility hard-codes a Project identifier and logs a complete sample record.

No new P0 authorization finding is assigned in this pass. The previously recorded P0 hierarchy permission and Sub Task assignee findings remain open.

## 6. Work-package status and next required pass

The Project and Execution Hierarchy work package remains **OPEN**. This pass materially expands the cross-module map but does not satisfy exhaustive caller closure.

The next pass must:
1. reconcile all remaining registry schemas and form payloads for Risks, Issues, Permits, Repository, Approvals, Deliverables, Milestones, Procurement, Financial Monitoring and Team Workload;
2. map exact archive/delete/reference checks for each hierarchy entity across every table, including historical and inactive references;
3. inspect every API allowlist/request/response schema and both HTML templates for legacy hierarchy tokens and payload parity;
4. map all scheduled handlers, menus and indirect report/export consumers; do not execute triggers or live handlers;
5. reconcile Documents 80, 87, 88, 92, 102 and 103 with the new field/caller matrix, correcting stale statements without changing owner-approved decisions;
6. complete H-DEC-01 through H-DEC-10 and the detailed acceptance criteria for H-DEC-11/H-DEC-12;
7. produce one consolidated hierarchy field/API/consumer matrix and positive/negative regression matrix before declaring the topic ready for TEST implementation.

**No application code edit, schema generation, migration, live-data repair, TEST write, deployment, merge or production change is authorized by this document.**
