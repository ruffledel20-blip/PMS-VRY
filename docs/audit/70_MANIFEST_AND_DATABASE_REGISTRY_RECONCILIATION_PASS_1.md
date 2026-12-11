# 70 — Manifest and Database Registry Reconciliation — Pass 1

**Branch:** `audit/repository-review`  
**Review type:** Read-only source reconciliation  
**Status:** Completed for manifest structure and central database registry; semantic dictionary remains in progress.

## 1. Scope and method

Compared the complete `DatabaseSchemaManifest.gs` table definitions with `DB_CONFIG.TABS` in `Database.gs` using source-level parsing. Independently counted table definitions and declared headers, and checked table keys, physical sheet names, and per-table header uniqueness. Also inspected the configured database accessor, generic record readers/writers, additive header helper, fresh-initialization validator, and read-only schema audit entry point.

This is source inspection only. It does not inspect a live spreadsheet, Apps Script Script Properties, deployed runtime, or historical records.

## 2. Verified structural totals

| Check | Result |
|---|---:|
| Manifest table definitions | 47 |
| Manifest declared headers | 771 |
| Central `DB_CONFIG.TABS` entries | 44 |
| Dedicated auxiliary manifest tables | 3 |
| Configured key/name pairs missing or mismatched | 0 |
| Duplicate manifest table keys | 0 |
| Duplicate physical sheet names | 0 |
| Blank or duplicate headers inside manifest table definitions | 0 |

The three manifest tables not represented in `DB_CONFIG.TABS` are:

| Manifest key | Physical sheet | Headers |
|---|---|---:|
| `PMO_SNAPSHOTS` | `PMO_Snapshots` | 13 |
| `CLIENT_PRESENTATIONS` | `Client_Presentations` | 13 |
| `ESCALATIONS` | `Escalations` | 11 |

These are deliberate dedicated-resolver exceptions in the current source, not missing central-registry entries. Do not add them to `DB_CONFIG.TABS` or remove them from the manifest without tracing every dedicated resolver and proving behavior-equivalence.

## 3. Structural reconciliation result

All 44 configured `DB_CONFIG.TABS` keys have exactly one matching manifest table key and physical sheet name. The manifest contains exactly the three additional auxiliary tables listed above. There are no structural key/name/header-uniqueness discrepancies in the two source files inspected.

This is a positive source-consistency result only. It does not prove:
- that all 47 tabs exist in a live spreadsheet;
- that actual sheet headers match the manifest;
- that any record conforms to the declared fields;
- that all writer/reader/report/export paths use the manifest consistently;
- that storage names match the intended canonical Project → Module → Activity → Task → Sub-Task target hierarchy.

## 4. Current storage hierarchy — explicitly retain legacy mapping

| Canonical entity | Current physical sheet | Current primary ID | DB registry key |
|---|---|---|---|
| Project | `Projects` | `Project_ID` | `PROJECTS` |
| Module | `Main_WBS` | `Main_WBS_ID` | `MAIN_WBS` |
| Activity | `Activities_Schedule` | `Activity_ID` | `ACTIVITIES` |
| Task | `Sub_Activities` | `Sub_Activity_ID` | `SUB_ACTIVITIES` |
| Sub-Task | `Tasks` | `Task_ID` | `TASKS` |

This mapping is table- and meaning-specific. It must not be replaced by global string substitution. The future target names remain a separate proposed storage contract and are not live schema.

## 5. Source behavior and implications

### 5.1 Explicit database binding

`getMasterSpreadsheet_()` reads `PM_DATABASE_SPREADSHEET_ID` from Script Properties and opens that exact ID. When configured, an invalid/unopenable ID fails closed rather than silently selecting another spreadsheet. This is the intended database accessor for application data paths that require a configured database.

The existence of this accessor does not prove that every application reader uses it. Existing PMS-APP-001 remains open for presentation paths that call `SpreadsheetApp.getActiveSpreadsheet()`.

### 5.2 Generic record reader and duplicate physical headers

`getTableRecords_()` reads the physical header row and assigns each cell into a record object by header name. If a real spreadsheet has duplicate header labels, a later duplicate column overwrites the earlier property in the object. This can hide data ambiguity.

Update paths use `headers.indexOf(idColumn)` in relevant helpers, which selects the first occurrence of a duplicated ID header. Therefore duplicate physical headers can create inconsistent read-versus-update interpretation.

No duplicate header in a live spreadsheet has been observed. This remains a diagnostic/control gap, not a claim of existing data corruption. Preserve PMS-LEDGER-001 and extend its scope to generic table helpers where appropriate.

### 5.3 Additive schema helper

The inspected `ensureSheetAndHeaders` helper appends missing headers to existing sheets. It does not reorder existing columns and does not reject duplicate existing headers. This is a compatibility-preserving additive operation, not an exact-order schema migration.

Do not convert all legacy sheets to strict header-order checks without first designing a compatibility and migration plan. The API Request Ledger is a deliberate exception with a strict exact ordered header check; Change_Set_Journal uses additive schema behavior.

### 5.4 Fresh initializer

`validateFreshDatabaseManifest_()` checks the manifest authority flag, strict five-level hierarchy, storage alignment, exactly 47 tables, no optional compatibility tabs, unique table keys and sheet names, nonblank/unique/trimmed headers, exact 44-key `DB_CONFIG.TABS` parity, and the exact three auxiliary-table set.

The current manifest remains explicitly non-authoritative and storage alignment remains PENDING, so fresh initialization is correctly blocked. Do not relax this guard to make the diagnostics run.

### 5.5 Read-only schema audit

`auditPmsDatabaseSchemaReadOnly_()` currently calls `validateFreshDatabaseManifest_()` before inspecting a spreadsheet. That couples a read-only diagnostic to the fresh-initialization authorization gate and keeps PMS-DB-001 open. The future correction should use a non-authorizing structural parser for diagnostics, report draft manifest state clearly, and never call initialization or migration from the diagnostic path.

## 6. Required next reconciliation work

The structural source check is complete. Continue the semantic and dependency census in this order:

1. **Identity and security:** Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs, System_Settings. Complete per-field sensitivity, actor identity, uniqueness, retention, lifecycle, and API response exposure.
2. **Project and hierarchy:** Projects, Main_WBS, Activities_Schedule, Sub_Activities, Tasks. Map every field to canonical entity meaning, exact writers/readers, parent FK, API aliases, progress method, status, sequence, dates, quantities, weights and assignment identity.
3. **Schedule and baseline:** Schedule_Dependencies, Project_Baselines, Project_Calendars, Project_Calendar_Assignments. Complete date/timezone, calendar-version, dependency, duration and baseline immutability contracts.
4. **Governance and actions:** Change_Requests, Change_Approvals, Unified_Actions, Meetings, Document_Register, Approvals. Complete workflow-specific status and attribution contracts.
5. **Quality and EVM:** Quality_Inspections, Quality_NCR, Quality_Actions, Quality_Acceptance, EVM_Cost_Baselines, EVM_Earned_Value_Evidence, EVM_Actual_Costs, EVM_Period_Snapshots, EVM_Period_Controls. Apply approved H-DEC-12 and maintain ancestry/currency/revision/evidence integrity.
6. **Operations and reporting:** Progress_Updates, Milestones, Deliverables, Permits, Risks, Issues, Repository_Links, Weekly_Reports, Team_Workload.
7. **Procurement, finance and PMO:** Procurement_Logistics, Financial_Monitoring, PMO_Snapshots, Client_Presentations, Escalations.
8. **Technical controls:** Change_Set_Journal and API_Request_Ledger; finish exact transition, retry, retention and recovery contracts.

For each field, trace manifest definition → storage writer → validation/normalization → reader → API/UI caller → report/export/backup/import → permission and sensitivity → legacy alias → test.

## 7. Decision and approval impact

No new user decision is needed for the structural result. The delegated technical approach in Document 69 remains selected: one canonical versioned JSON source with a deterministic generated Apps Script projection, implemented only after field coverage is sufficiently complete.

Business semantics that cannot safely be inferred remain explicitly unresolved in Document 43. The assistant should continue making routine technical contract recommendations under Document 68 and escalate only material business-policy choices or mandatory approval gates.

## 8. Safety

No application source code was changed. No spreadsheet, Script Property, trigger, deployment, production setting, or production record was accessed or modified. No initializer, migration, import, reset, or write-capable diagnostic was run. No paid service, dependency, CI workflow, or external AI was enabled.

`main` remains untouched.