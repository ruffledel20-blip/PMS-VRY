# 137 — WP-01 Portfolio, Executive Reporting, Export and Snapshot Consumer Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Sources:** `Code.gs`, `index.html`, `Presentation.html`, and existing caller/contract documents 90, 110, 119, 129–136  
**Review type:** Read-only static source-consumer reconciliation  
**Status:** Working audit evidence; no implementation performed

## 1. Purpose and scope

This pass follows the canonical Project → Module → Activity → Task → Sub Task hierarchy through portfolio reporting, executive dashboards, Project Controls summaries, CSV exports, Project Module Reports and PMO snapshots. It reconciles current physical table dependencies with the target storage/API contract and existing report/security findings.

## 2. Portfolio reader — hierarchy is currently indirect

Reviewed `apiGetPortfolioData`.

- The reader scopes Projects using the permission context and assigned Project IDs (or global-viewer scope), rejects duplicate Project IDs, and applies archived/Project filters.
- It reads Module-linked and Project-level control tables according to module visibility.
- Portfolio progress KPIs consume `Projects.Overall_Planned_Progress` and `Projects.Overall_Actual_Progress`; this endpoint does not independently rebuild Module/Activity/Task/Sub Task progress.
- Milestone, risk, issue, deliverable, permit/approval, workload, procurement and financial KPIs are separate cross-module aggregates.
- Client output sanitizes Project summaries; schedule progress fields are removed when schedule visibility is unavailable.

**Migration contract:** preserve the approved hierarchy roll-up as the single source of Project progress. Portfolio must consume the canonical Project progress projection, not independently sum parent and descendant rows. Project-level scope and per-module visibility must be preserved. The current Module references in cross-module tables remain covered by Document 110 and the canonical alias map.

## 3. Executive Dashboard reader

Reviewed `apiGetExecutiveDashboardData`.

- It filters Projects by assignment/global scope and excludes archived Projects.
- It reads Progress Logs, Weekly Reports, workload, financial and procurement records only when the relevant module view permission is available.
- Latest Progress Log selection uses business Log_Date and deterministic Log_ID ordering, not physical row order.
- Financial totals remain unavailable when source values are missing/invalid; portfolio currency totals are suppressed unless a consistent currency exists.
- Workload over-allocation conclusions are suppressed when coverage is incomplete.
- Audit visibility is scoped to global viewers, visible Project records, or the current actor as implemented.
- The response is a Project-level summary. It does not independently aggregate hierarchy parent/descendant progress.

**Migration contract:** preserve null/unavailable semantics, deterministic latest-record selection, currency completeness, workload completeness and audit scope. Stable User_ID attribution and the approved Project permission resolver must replace legacy email/role assumptions in the relevant consumers. Do not broaden dashboard visibility while changing hierarchy storage.

## 4. Project Controls / portfolio summary

Reviewed `apiGetPortfolioControlsSummary`.

- It reads current physical Activities, Sub Activities and Tasks tables, then passes these arrays to baseline comparison.
- Baseline comparison already reports execution-node drift/coverage counters in addition to legacy Activity counters.
- The separate `delayedActivities` KPI is deliberately calculated from active Activity rows and Activity Forecast_Finish_Date. It is an Activity metric, not a complete Task/Sub Task delay count.
- It returns availability flags and null values where a source module is unavailable, rather than treating unavailable data as zero.

**Migration contract:** remap the three physical execution tables and their IDs together. Preserve the distinction between an Activity-only KPI and execution-node baseline coverage. If product requirements later call for an all-execution-node delay metric, define it as a separately named KPI with typed node counts; do not silently change the meaning of `delayedActivities`. Existing schedule/CPM summary-node versus executable-leaf rules remain governed by PMS-SCH-001 and Document 110.

## 5. CSV export — exact current physical table map

Reviewed `apiExportScopedDatasetCsv`.

The schedule export currently emits rows from these configured physical tables:

| Current manifest table key | Current physical table | Export record type |
|---|---|---|
| `MAIN_WBS` | `Main_WBS` | Module |
| `ACTIVITIES` | `Activities_Schedule` | Activity |
| `SUB_ACTIVITIES` | `Sub_Activities` | Task |
| `TASKS` | `Tasks` | Sub-Task |
| `DEPENDENCIES` | current dependency table | Dependency |
| `BASELINES` | current baseline table | Schedule_Baseline |
| `PROJECT_CALENDAR_ASSIGNMENTS` | current assignment table | Project_Calendar_Assignment |
| `MILESTONES` | current milestone table | Milestone |
| `DELIVERABLES` | current deliverable table | Deliverable |

The schedule, Progress, Weekly Reports, Quality and EVM export routes are permission-gated and filter selected records by Project_ID. Quality and EVM use separate configured table lists. The CSV builder unions encountered object keys to produce headers and applies spreadsheet-formula injection protection to string values.

Important constraints:
- The export still serializes the physical record fields rather than a versioned canonical export DTO.
- Header order is derived from encountered record object keys, not a declared schema version.
- Missing source tables are reported in `missingTabs`; the caller can receive a partial dataset unless it treats that list as a failure condition.
- The Project Module Report endpoint exports its configured module's raw records after Project filtering and permission checks; it is not a hierarchy-specific canonical report adapter.
- Existing `PMS-REPORT-001` and Document 90 already record report/manifest mismatch, field allowlist/schema version and import/export semantic-validation work. This pass does not create a duplicate report finding.

**Required migration behavior:** introduce a versioned canonical export projection with stable entity discriminator and canonical IDs; retain an explicitly versioned legacy export option only if required for compatibility. A schedule export must never confuse current `Tasks` (Sub Tasks) with target `Tasks`. Map every legacy field by physical table and entity type, not by field name alone. Make partial export explicit in response metadata and test it. Preserve Project scoping, module export permission, audit events and formula-injection defense. Sensitive-field allowlists must be applied before serialization.

## 6. Project Module Report

Reviewed `apiGetProjectModuleReportData`.

- It uses a fixed module-key map to select table, permission module and Project reference field.
- It requires Export permission, scopes rows by the configured Project field, applies uniqueness checks to Workload, Procurement and Financial records, and strips internal row indexes.
- For Project Progress, Team Member rows are filtered using email attribution and a legacy text fallback.
- It does not provide a typed hierarchy export model for the hierarchy itself.

**Migration contract:** retain module-specific export authorization and Project scoping. Replace email-only progress attribution with stable submitter User_ID, and use canonical report DTOs rather than exposing storage headers. Preserve compatibility aliases only in a versioned adapter.

## 7. PMO snapshots

Reviewed `apiCapturePmoSnapshot` and the snapshot reader contract already inventoried in Document 90.

- Snapshot capture is privileged, locked, computes current metrics, writes a historical snapshot and audit event, and compensates the snapshot/audit if the response read fails.
- The snapshot is a point-in-time aggregate, not a live hierarchy record.
- Existing PMS-SEC-001 covers portfolio/blank Project_ID snapshot visibility and must remain a security gate.
- Snapshot schema and historical values must not be rewritten in place during hierarchy migration.

**Migration contract:** retain historical snapshots byte-for-byte/semantically unchanged. New snapshots may include a schema version and canonical hierarchy metric provenance. Do not backfill or recalculate old snapshot totals from migrated live rows. Preserve the Project-vs-PORTFOLIO scope distinction, actor attribution and audit rollback behavior.

## 8. UI caller parity and target architecture

The two HTML templates have corresponding portfolio, dashboard, report and export entry points, but their parity must be verified at the exact caller level during the UI regression phase; do not infer parity solely from shared endpoint names.

The target reporting architecture should consume canonical server-side read models:
- Project overview and portfolio: canonical Project progress projection and scoped cross-module metrics.
- Project Controls: canonical execution-node schedule/baseline projection with explicit summary/leaf semantics.
- CSV/report: versioned canonical export DTOs, stable entity discriminators, explicit sensitivity allowlists and schema versions.
- PMO snapshot: immutable historical aggregate with source schema/provenance version.
- Client-facing outputs: separate disclosure projection, never the internal full record object.

## 9. Finding disposition

No new WBS-R, PMS-SCH, PMS-SEC or PMS-REPORT finding is raised in this pass. The principal gaps are already represented by:
- PMS-REPORT-001 and Document 90 — report/export schema and manifest parity.
- PMS-SEC-001 — PMO portfolio snapshot scope.
- PMS-SCH-001 and Document 110 — executable leaf vs summary-node schedule semantics.
- Documents 110 and 119 — canonical hierarchy consumers and API/report response contracts.
- Documents 131–136 — stable identity, permissions, Progress, Change Set and Quality source parity.

This pass adds explicit source-level evidence and migration acceptance requirements to the WP-01 consumer map.

## 10. WP-01 status and safety

WP-01 remains open. Remaining closure requirements include complete field-level semantic contracts for all manifest headers, the complete reader/writer/caller matrix (including dynamic registry and external/live trigger consumers), canonical JSON schema/generator, decision-register closure, TEST environment identity/target verification, offline contract and migration tests, and controlled TEST migration/rollback rehearsal.

Static source inspection only. No application source, runtime manifest, Apps Script project, Script Property, trigger, deployment, spreadsheet row, TEST data or Production resource was changed or executed.
