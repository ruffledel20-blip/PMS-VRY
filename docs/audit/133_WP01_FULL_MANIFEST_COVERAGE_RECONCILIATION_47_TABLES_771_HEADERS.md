# 133 — WP-01 Full Manifest Coverage Reconciliation — 47 Tables / 771 Headers

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Manifest reviewed:** `DatabaseSchemaManifest.gs` at branch head  
**Related documents:** 108, 113–132  
**Status:** Header inventory mapped across all current manifest tables; semantic dictionary remains a draft and is not schema-ready  
**Safety:** Static repository review only. No Apps Script runtime, spreadsheet rows, TEST or Production resources were accessed.

## 1. Verified manifest totals

The current runtime manifest contains:
- **47 tables**
- **771 declared headers**
- Five core hierarchy tables with 157 current headers.
- One additional target table, Project_Assignment_Permissions, required by owner-approved P0-D-04 but not present in the current 47-table manifest.

The current manifest still declares `authoritativeForFreshInitialization: false` and `storageAlignmentStatus: PENDING`. The canonical JSON source remains absent. These counts describe the repository manifest only, not verified live spreadsheet shape.

## 2. Table-to-dictionary coverage matrix

| # | Current manifest table | Headers | Working dictionary / reconciliation |
|---:|---|---:|---|
| 1 | Users | 11 | Document 131 |
| 2 | Auth_Credentials | 10 | Document 131 |
| 3 | Auth_Sessions | 9 | Document 131 |
| 4 | Role_Permissions | 10 | Document 131 |
| 5 | Project_Assignments | 12 | Document 131 |
| 6 | Audit_Logs | 10 | Document 115 |
| 7 | System_Settings | 2 | Document 131 |
| 8 | Projects | 27 | Document 114 |
| 9 | Main_WBS | 31 | Document 114 |
| 10 | Activities_Schedule | 35 | Document 114 |
| 11 | Sub_Activities | 30 | Document 114 |
| 12 | Tasks | 34 | Document 114 |
| 13 | Schedule_Dependencies | 12 | Document 115 |
| 14 | Project_Baselines | 8 | Document 115 |
| 15 | Project_Calendars | 8 | Document 129 |
| 16 | Project_Calendar_Assignments | 11 | Document 129 |
| 17 | Change_Requests | 19 | Document 129 |
| 18 | Change_Approvals | 15 | Document 129 |
| 19 | Unified_Actions | 20 | Documents 115 and 129 |
| 20 | Meetings | 20 | Document 129 |
| 21 | Document_Register | 26 | Document 129 |
| 22 | Quality_Inspections | 14 | Document 115 |
| 23 | Quality_NCR | 16 | Document 115 |
| 24 | Quality_Actions | 13 | Document 129 |
| 25 | Quality_Acceptance | 15 | Document 115 |
| 26 | EVM_Cost_Baselines | 16 | Document 132 |
| 27 | EVM_Earned_Value_Evidence | 21 | Document 115 |
| 28 | EVM_Actual_Costs | 18 | Documents 129 and 132 |
| 29 | EVM_Period_Snapshots | 28 | Document 132 |
| 30 | EVM_Period_Controls | 22 | Document 132 |
| 31 | Change_Set_Journal | 17 | Documents 115 and 132 |
| 32 | API_Request_Ledger | 13 | Documents 115 and 132 |
| 33 | Progress_Updates | 12 | Document 115 |
| 34 | Milestones | 11 | Document 130 |
| 35 | Deliverables | 13 | Document 130 |
| 36 | Permits | 16 | Document 130 |
| 37 | Risks | 20 | Document 130 |
| 38 | Issues | 14 | Document 130 |
| 39 | Repository_Links | 10 | Document 130 |
| 40 | Weekly_Reports | 25 | Documents 115 and 129 |
| 41 | Team_Workload | 19 | Document 130 |
| 42 | Approvals | 14 | Documents 115 and 130 |
| 43 | Procurement_Logistics | 12 | Document 130 |
| 44 | Financial_Monitoring | 15 | Document 130 |
| 45 | PMO_Snapshots | 13 | Documents 129 and 132 |
| 46 | Client_Presentations | 13 | Document 129 |
| 47 | Escalations | 11 | Documents 129 and 132 |

This matrix establishes that every current manifest table has at least one table-specific working contract reference. It does **not** mean all 771 fields have a fully resolved semantic definition or that every source reader/writer has been proven against every field.

## 3. Additional target schema elements not in the current 47 tables

The following canonical target additions are already required by the approved/recommended architecture and must be reconciled explicitly before schema generation:

- `Modules`, `Activities`, `Tasks`, `Sub_Tasks` as canonical physical hierarchy tables, staged around the current legacy naming collision.
- `Project_Assignment_Permissions` with the exact owner-approved fields and unique business key from Document 131.
- Typed `Execution_Node_Type` + `Execution_Node_ID` and resolved ancestry fields in Progress, Quality Inspection/NCR, EVM evidence and other approved execution-node workflows.
- `Predecessor_Type` and `Successor_Type` in Schedule_Dependencies.
- Canonical `Sequence` in Activities.
- Stable actor User_ID fields alongside historical email snapshots where the field is a true account actor.
- `Currency_Code` and UOM snapshots for Procurement/Financial records where monetary/quantity values currently lack sufficient interpretation.
- Typed source-entity fields only where the target workflow explicitly requires them; no blanket conversion of Project/Module/narrative references.

These additions are target recommendations and must not be inserted into the runtime manifest before the canonical JSON schema is approved and the complete migration map is ready.

## 4. Semantic closure still required for all fields

For every current and target field, the authoritative dictionary must contain:
1. Canonical name and exact legacy table-aware aliases.
2. Logical/storage/API type and precision.
3. Requiredness, nullability and create/update/clear semantics.
4. Default and allowed values, including stable enum keys and legacy mappings.
5. Primary/foreign key, uniqueness and referential-integrity rules.
6. Project ownership, immediate parent and ancestry constraints.
7. Server/client ownership and mutability rules.
8. Revision, immutability and optimistic-concurrency rules.
9. Sensitivity, public/share-token visibility and export restrictions.
10. Retention, archival, legal/audit history and hard-delete policy.
11. Reader/writer/API/trigger/report/export/JSON consumer mapping.
12. Migration staging mapping, quarantine condition and rollback treatment.

Fields whose semantics are not known must remain explicitly unresolved. A header name alone is not enough to infer meaning.

## 5. Corrections and naming consistency

- Document 129 corrects Document 114's erroneous logical type for `Projects.Progress_Method`: it is a controlled enum/key, not a decimal percentage.
- Table-aware aliases must be maintained: current `Sub_Activities.Sub_Activity_ID` is a Task ID; current `Tasks.Task_ID` is a Sub Task ID. Never global-replace the word Task or rename the current Tasks tab directly.
- `Team_Workload.Assignment_ID` is distinct from `Project_Assignments.Assignment_ID`; canonical target naming should distinguish Workload_Assignment_ID while preserving the legacy ID.
- `Project_Role` is descriptive; `Assigned_Role` and Role_Permissions do not grant target access.
- Module-level `Main_WBS_ID` references remain Module references; they do not become generic execution-node links.

## 6. WP-01 status after Documents 129–132

### Completed in documentation
- All 47 current manifest table names and their header counts are mapped to a table-specific working contract.
- Core hierarchy (157 fields) has a field-by-field draft.
- Principal cross-module typed execution references have a field-by-field draft.
- Project Controls/Module-level registries have a field-by-field draft.
- Identity, assignment and P0-D-04 permission target fields have a field-by-field draft.
- EVM, transaction ledger and snapshot tables have a field-by-field draft.
- Sequence operational mechanics have been clarified.
- The Progress_Method type error in the earlier draft has been corrected.

### Still open
- Complete all 771 field semantics to the 12-point standard above, including unresolved enums, field lengths, sensitivity, retention and nullability.
- Verify every field against every actual reader/writer and nested JSON contract, not just manifest presence.
- Complete the canonical JSON schema and deterministic generator.
- Implement WBS-R-010 and WBS-R-011 and shared resolver adoption for WBS-R-026.
- Implement request/response schema validation and full offline regression suite.
- Verify TEST isolation and environment guards, including WBS-R-024/025/027/028.
- Complete disposable migration dry-run, quarantine report, readback reconciliation and rollback rehearsal.

## 7. Readiness decision

<badge color="danger">WP-01 remains open — not ready for implementation or migration</badge>

The table inventory is now reconciled across all 47 current manifest tables, but the semantic dictionary is not yet complete enough to become the canonical JSON source. The next work remains inside WP-01: finish unresolved field semantics and source reader/writer parity, then consolidate the canonical schema and test acceptance. Do not move to another major product workstream.

No application source edit, manifest edit, schema generation, spreadsheet access, Script Properties change, Apps Script execution, migration, deployment, merge or Production action was performed or authorized.