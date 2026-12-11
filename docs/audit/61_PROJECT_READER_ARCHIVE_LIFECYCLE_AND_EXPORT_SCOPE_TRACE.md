# 61 — Project Reader, Archive Lifecycle, and Export Scope Trace

**Branch:** `audit/repository-review`  
**Source files:** `Code.gs`, `index.html`, `Presentation.html`, `Database.gs`  
**Related documents:** 13, 30, 43, 51, 60  
**Review type:** Read-only static source trace  
**Status:** Partial Project lifecycle/read/export map; no live records or permissions inspected.

## 1. Project reader map

| Reader | Access boundary | Project data shape |
|---|---|---|
| `apiGetProjectRegisterData` | Project_Register page access; filters to assigned projects unless global admin; archived rows only for privileged roles when requested | Returns full Project rows for Project Register editing/filtering. |
| `apiGetPortfolioData` | Portfolio:view; assignment/global-viewer scoping; archived inclusion restricted to privileged roles | Returns portfolio metrics and Project records for visible scope; field exposure depends on response construction. |
| `apiGetProjectOverviewData` | Projects:view plus per-module permissions | Returns a deliberate Project allowlist plus scoped module summaries/records. |
| `apiGetProjectWbsAndSchedule` | WBS_Schedule:view and active Project | Returns hierarchy, dependencies, CPM summary, progress method and capability flags. |
| `sanitizeClientProjectSummary_` | Client deck/public presentation route uses explicit allowlist | Project_ID, name, Client, Project_Status, Project_Health, dates, progress and Progress_Method; not the full Projects row. |
| `apiExportScopedDatasetCsv` portfolio branch | Projects:view plus export policy; filters by assigned/global viewer | Exports all fields from visible Project rows to CSV, with audit event. |
| `apiGetProjectModuleReportData` | Requires module Export permission | Returns project-scoped module rows; Project metadata is minimized to id/name when permitted. |

**Data minimization note:** The overview and client-deck summary use explicit Project allowlists. Project Register and CSV export intentionally carry broader Project row fields for authorized users. Preserve the distinct access and exposure contracts.

## 2. Portfolio and Project Register scope

- Portfolio reader filters rows to assignedProjectIds unless the context is a global viewer.
- It rejects ambiguous visible Project_IDs before portfolio aggregation.
- Archived rows are hidden by default; includeArchived is restricted to privileged roles.
- Project Register similarly filters to assigned scope and exposes archived records only to privileged roles when includeArchived is requested.
- Project filters include manager, client, status, health, priority and text search.
- Project Manager is used as a filter/display value; this does not make it the authorization principal.
- The portfolio export filters to assigned/global-visible Project IDs and asserts unique Project IDs before CSV generation.

## 3. Overview and client-deck minimization

`apiGetProjectOverviewData` checks Projects:view and then gates module data by individual module permissions. It returns a restricted Project object containing IDs/name/status/health/progress method, selected contract dates, description and remarks; schedule progress is null when WBS_Schedule:view is absent.

`sanitizeClientProjectSummary_` is an explicit allowlist. Do not replace it with a full Project row serialization. Its fields are suitable only for the client-facing deck summary contract; internal manager/team, financial and admin-only attributes remain excluded.

## 4. Archive and restore lifecycle

`apiArchiveProject`:
- Requires Projects:edit and ScriptLock.
- Updates Is_Archived and sets Project_Status to `Archived` when archiving.
- Updates Updated_At timestamp.
- Uses saveRecordAndAuditUnderLock_ with ARCHIVE_PROJECT / RESTORE_PROJECT audit actions.
- On restore, reads the most recent ARCHIVE_PROJECT audit Previous_Value and restores the prior allowed Project_Status.
- If no usable archive audit exists, legacy behavior restores to Active.

Project_Status normalizer allows Planning, Active, On Hold, Delayed and Completed; Archived is an archive lifecycle overlay written only by the dedicated archive action. Keep the overlay distinct from the normal operational status enum.

## 5. Archived Project edit policy — owner decision required

The Project Register UI renders an Edit action for visible rows, including archived rows returned under includeArchived. `apiUpdateProject` requires Projects:edit and verifies the Project exists, but the reviewed function does not explicitly reject `Is_Archived` before updating fields. The UI's archived row is only visible to privileged roles, but the server endpoint's own archived-state policy is not explicit.

This may be intentional (privileged metadata correction while archived) or may violate a desired read-only archive lifecycle. Do not label as a defect or change it without an owner decision. Define:
- Whether archived Project metadata may be edited.
- If yes, which fields/roles and whether a special audited override is required.
- If no, enforce the rule server-side and remove/disable UI Edit only after TEST regression coverage.

## 6. Export coverage and compatibility

`apiExportScopedDatasetCsv` supports schedule, progress, weekly reports, quality, EVM, workload, procurement, financials, and portfolio exports. Schedule export includes the legacy table labels:
- Main_WBS as Module
- Activities as Activity
- Sub_Activities as Sub_Activity
- Tasks as Sub-Task
- Dependencies, baselines, calendar assignments, milestones, deliverables

Rows are filtered by Project_ID and export audit is written. Keep legacy storage/table names distinct from canonical display labels until an approved export schema version and compatibility mapping exists.

Portfolio CSV export includes complete Project row objects for the visible authorized scope. Client deck summary uses a separate allowlist; do not conflate the two exposure contracts.

## 7. Findings and decisions

1. PMS-DATA-019 remains the Project creation timestamp precision inconsistency from Document 60.
2. Project archive status is a lifecycle overlay, not part of the normal Project_Status allowlist.
3. Archived Project edit behavior is an unresolved owner policy, not a confirmed defect.
4. Project_Manager remains descriptive; authorization uses Project_Assignments User_ID/email and role.
5. Portfolio export has a broader data exposure contract than the client-deck summary; preserve explicit permission gates and audit.

No additional confirmed defect is opened by this reader trace.

## 8. Offline test requirements

1. Portfolio and Project Register scope filters respect assignment/global viewer boundaries.
2. includeArchived requires privileged role.
3. Project_ID uniqueness is enforced before aggregation/export.
4. Overview Project payload excludes fields outside its allowlist and module visibility is permission-gated.
5. Client deck summary remains allowlist-only.
6. Archive writes Is_Archived and Archived overlay plus audit; restore recovers prior status or legacy Active fallback.
7. Project_Status normalizer excludes Archived.
8. Archived Project update behavior matches the explicit owner decision.
9. Schedule export preserves legacy table-to-canonical label mapping.
10. CSV export scopes by Project and audits; no unintended project rows.
11. Tests are offline/static; do not inspect live permissions or spreadsheet data.

## 9. Next work

1. Trace Gantt quick-update and Progress Log readers/writers for Activity and child hierarchy.
2. Trace Quality and EVM cross-module references and accepted quantity scope.
3. Complete Project_Assignments lifecycle readers/writers and audit attribution review.
4. Trace import/backup/restore behavior for Projects and hierarchy tables.
5. Reconcile canonical schema authority and then implement dependency-free static tests.

No user action is required now. No application source, spreadsheet, Script Properties, triggers, deployments or production settings changed.
