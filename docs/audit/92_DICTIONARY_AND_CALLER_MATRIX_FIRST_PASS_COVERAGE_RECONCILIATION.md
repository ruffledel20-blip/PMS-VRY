# 92 — Canonical Dictionary and Caller Matrix First-Pass Coverage Reconciliation

**Branch:** audit/repository-review  
**Work package:** WP-01 — field-level dictionary and caller matrix  
**Status:** First-pass profile and principal caller coverage reconciled; exhaustive dependency mapping and semantic completion remain pending.

## 1. Executive result

The first-pass dictionary profiles (Documents 54 and 79–84) and caller matrices (Documents 86–91) now account for all **47 manifest tables** and **771 declared headers**.

This confirms table/field inventory coverage and principal writer/reader/API/UI paths. It does not mean every field's complete semantics or every indirect caller has been proven. The canonical JSON source must not yet be generated.

## 2. Exact table coverage

| Domain | Tables | Fields | Profile | Caller matrix |
|---|---:|---:|---|---|
| Identity/security | 7 | 64 | 79 (technical ledgers in 54) | 86 |
| Technical ledgers | 2 | 30 | 54, 56–57 | 88, 91 |
| Project and execution hierarchy | 5 | 157 | 80 | 87 |
| Schedule and governance | 8 | 107 | 81 | 88 |
| Quality and EVM | 9 | 163 | 82 | 89 |
| Progress, workload, reports, meetings and documents | 5 | 102 | 83 | 89–91 |
| Project Controls, finance, procurement and PMO | 11 | 148 | 84 | 90 |
| **Total** | **47** | **771** | **All tables profiled** | **All tables principal callers mapped** |

The progress/workload/reporting group spans multiple caller documents: Progress_Updates in Document 89; Team_Workload in Document 91; Weekly_Reports, Meetings and Document_Register in Document 90.

## 3. Principal caller coverage

- Document 86: Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs and System_Settings.
- Document 87: Projects, Modules, Activities, Tasks and Sub-Tasks.
- Document 88: Schedule_Dependencies, Project_Baselines, Project_Calendars, Project_Calendar_Assignments, Change_Requests, Change_Approvals, Unified_Actions and general Approvals.
- Document 89: Progress_Updates, Quality_Inspections, Quality_NCR, Quality_Actions, Quality_Acceptance and all five EVM tables.
- Document 90: Milestones, Deliverables, Permits, Risks, Issues, Repository_Links, Weekly_Reports, Meetings, Document_Register, Procurement_Logistics, Financial_Monitoring, PMO_Snapshots, Client_Presentations and Escalations.
- Document 91: Team_Workload, API_Request_Ledger, Change_Set_Journal, setup/bootstrap, Script Properties, System_Settings configuration exposure, digest triggers and maintenance/transfer entrypoints.

## 4. Remaining work before canonical JSON drafting

### 4.1 Exhaustive dependency mapping
For every field, identify:
- Exact source file, function and source-line range for every writer.
- Exact source file, function and source-line range for every reader.
- All HTML form/control/payload/rendering references in both templates.
- API allowlist, request schema, response schema and client caller.
- Reports, dashboards, formulas, exports, imports, backups, restore, triggers, menus, editor functions and integrations.
- Permission, Project ownership, sensitivity, audit, retention and redaction.
- Compatibility adapters and migration dependencies.

### 4.2 Semantic completion
For every field, finalize or explicitly defer:
- Stable key versus display label.
- Primitive and semantic type, nullability and requiredness.
- Blank/omitted/null/zero/false/default behavior.
- Numeric range, integer/decimal precision, units, currency and rounding.
- Date-only/timestamp and timezone.
- Enum/state machine and transition rules.
- Relationship type, foreign key, polymorphic target and Project ancestry.
- Immutable/derived/user-editable status.
- Field sensitivity and export/public visibility.

### 4.3 Offline test contracts
Define positive and negative fixtures for:
- Duplicate/missing IDs, foreign keys, polymorphic references and cross-Project ancestry.
- Boolean/numeric/date/currency/enum parsing.
- Role ceilings, Project-scoped Assigned_Role, self-approval and identity conflicts.
- Progress leaf-node reporting and no-double-counting roll-up.
- CPM leaf/summary hierarchy and dependency behavior.
- Quality evidence, independent verification and acceptance ancestry.
- EVM baseline/source-ledger/period reconciliation.
- Change Set fingerprint, stale revision, rollback/replay/reconciliation.
- Import/export sanitization, stable field order and semantic validation.
- Backup/restore and TEST-only entrypoint guards.

## 5. Important implementation findings that must influence the dictionary

- PMS-SEC-008: owner-approved Assigned_Role is not used by current authorization resolver.
- PMS-SEC-003: User_ID/email identity matching inconsistent across readers/writers.
- PMS-DATA-021: Project_Role overwritten by application role.
- PMS-GOV-001 and PMS-QUAL-001: approval/quality verification independence gaps.
- PMS-REL-004/005/006: child-level Quality, acceptance ancestry and progress gaps.
- PMS-SCH-001: CPM parent/descendant scheduling.
- PMS-DB-001/002/003, PMS-NAME-001/002 and PMS-LEDGER-001: schema/storage/ID/diagnostic ambiguity.
- PMS-DATA-001/002 and setup findings: TEST-only environment guards remain prerequisites.
- Existing EVM, API response, report/export, weekly-report, document and PMO findings remain open as recorded.

## 6. Current decisions and gates

Approved:
- H-DEC-11 and H-DEC-12 (Document 67).
- P0-D-03 Assigned_Role / Project_Role distinction (Document 72).
- JSON authority plus deterministic generated Apps Script projection (Document 69).
- Delegated routine technical/project-management authority (Document 68).

Still open:
- Material business semantics listed in Documents 55, 69, 74, 79–84.
- TEST Apps Script project/spreadsheet identity, Script Properties and deployment separation.
- Backup/restore proof and offline regression suite.

No source edit, schema/data mutation, import/reset, Script Properties change, production deployment, branch merge or paid service is authorized by this coverage reconciliation.

## 7. Disposition

WP-01 has reached first-pass inventory/profile/principal-caller coverage for all 47 tables/771 headers. It has **not** reached complete semantic contract or exhaustive caller coverage. Continue WP-01; do not proceed to canonical JSON generation or runtime migration until the remaining evidence and acceptance criteria are complete.
