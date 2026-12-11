# 106 — Project and Execution Hierarchy API Contract and Template Parity Reconciliation — Pass 5

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — canonical field dictionary and exhaustive caller reconciliation  
**Related documents:** 30, 31, 69, 80, 87, 88, 92, 95, 102, 103, 104, 105  
**Review type:** Read-only API allowlist, request/response schema and index.html / Presentation.html caller parity review  
**Status:** API contract gaps mapped; hierarchy work package remains OPEN  
**Safety:** No source code, live rows, Apps Script runtime, browser workflow, Script Properties, triggers, deployments, TEST or production settings were changed or executed.

## 1. Purpose

This pass verifies the API gateway contracts and both HTML template payloads for the canonical hierarchy. It checks that the server-side API allowlist, nested request schemas, response validators and actual browser payloads agree.

The review is static. No API endpoint or UI action was executed.

## 2. API allowlist and endpoint coverage

**Verified source:** `Security.gs:1100-1203`.

The API allowlist includes the current hierarchy writers/readers and lifecycle endpoints:
- `apiSaveMainWbs`
- `apiSaveActivity`
- `apiSaveSubActivity`
- `apiSaveTask`
- `apiSaveExecutionDependency`
- `apiGetProjectWbsAndSchedule`
- `apiGetGanttAndBaselines`
- `apiSetWbsRecordArchived`
- `apiDeleteWbsRecord`
- `apiArchiveExecutionRecord`
- `apiSaveProjectWbsDepth`
- `apiGetProjectOverviewData`
- `apiGetProjectControlsInputs`
- `apiGetProgressAndWeeklyReports`
- relevant export, report, Quality, EVM and Change Set endpoints.

**Disposition**
Keep the explicit endpoint allowlist. The legacy WBS-depth endpoint remains a compatibility/deprecation item under WBS-R-018; do not remove or repurpose it without tracing every caller and applying a versioned compatibility plan.

## 3. Request schema versus actual payload

### 3.1 Current nested request schemas

**Verified source:** `Security.gs:1227-1320`.

| Endpoint | Current declared request fields | Source/UI observation |
|---|---|---|
| `apiSaveMainWbs` | Project_ID, Module_Name, WBS_Code, Sequence, weight, dates, durations, progress, Status, Remarks | UI also sends optional Main_WBS_ID for updates; request schema does not declare/type-check it |
| `apiSaveActivity` | Project_ID, Main_WBS_ID, Activity_Name, weights/quantity/dates/progress, legacy predecessor fields, Status | UI also sends optional Activity_ID; request schema does not declare/type-check it |
| `apiSaveSubActivity` | Project_ID, Activity_ID, Sub_Activity_Name, code, Sequence, quantity/weight/dates/progress, Status | UI also sends optional Sub_Activity_ID; request schema does not declare/type-check it |
| `apiSaveTask` | Project_ID, Parent_Type, Parent_ID, Task_Name, code, Sequence, assignee User_ID/email, quantity/weight/dates/progress, Status | UI also sends optional Task_ID; request schema does not declare/type-check it |
| `apiSaveExecutionDependency` | Predecessor_ID, Successor_ID, Dependency_Type, Lag_Or_Lead_Days | No predecessor/successor node-type fields; existing resolver infers type from a unique ID match |
| `apiSaveProgressLog` | Activity_ID, Main_WBS_ID, date, quantity and reported progress | H-DEC-11 execution-node type/ID and ancestry fields are absent |
| `apiSaveQualityInspection` | Inspection_Type, Activity_ID, WBS_ID, evidence IDs | H-DEC-12 Task/Sub Task and typed execution-node fields are absent |
| `apiCreateQualityNcr` | Description, Severity, Inspection_ID, Activity_ID, WBS_ID | H-DEC-12 Task/Sub Task and linked-node parity fields are absent |
| `apiRecordQualityAcceptance` | Activity_ID, Sub_Activity_ID, Task_ID, WBS_ID, acceptance fields | Existing exactly-one execution-node check is present |
| `apiCreateEvmEarnedValueEvidence` | Activity_ID, Sub_Activity_ID, Task_ID, WBS_ID, Source_Acceptance_ID and evidence fields | Existing execution-node references are present |

### 3.2 Request validator behavior

**Verified source:** `Security.gs:1648-1725`.

The nested validator checks the declared fields and types, required fields and several endpoint-specific conditions. It does not reject undeclared payload keys. Consequently, fields omitted from the nested schema (including optional update IDs in the four hierarchy save endpoints) are not type-checked by this layer. Server functions currently trim/coerce those values themselves.

**Disposition — WBS-R-022, P2**
Complete the request contracts before implementation:
- declare optional `Main_WBS_ID`, `Activity_ID`, `Sub_Activity_ID` and `Task_ID` update identifiers as strings;
- declare all accepted canonical and legacy adapter fields explicitly;
- reject unknown keys on versioned canonical endpoints, while keeping any legacy compatibility adapter separately scoped;
- use strict enum validation for `Parent_Type`, execution-node type and record type;
- validate sequence as an integer under the approved H-DEC-01 contract;
- preserve the server's own authoritative Project ownership, parent ancestry, status and lifecycle validation.

This is a request-contract completeness finding, not evidence that a client can bypass the backend's ownership checks. The backend remains responsible for authoritative validation.

## 4. Response schema coverage

**Verified source:** `Security.gs:1735-1815`.

Response schemas exist for the four hierarchy save endpoints, archive endpoint, Progress Log save/review, Weekly Report save, Workload, Financial, dependency save, Gantt quick update, WBS archive/delete and selected exports.

The following important hierarchy readers do not have an explicit response schema in `API_V2_RESPONSE_SCHEMAS_`:
- `apiGetProjectWbsAndSchedule`
- `apiGetGanttAndBaselines`
- `apiGetProjectOverviewData`
- `apiGetProjectControlsInputs`
- `apiGetProgressAndWeeklyReports`

The response validator therefore does not assert their required hierarchy containers, typed IDs, ancestry fields, calendar metadata or permission projections.

**Disposition — WBS-R-023, P2**
Add offline contract tests (and response validators where practical) for all canonical hierarchy readers. Tests must verify:
- required arrays and nullable containers;
- canonical entity type and stable ID fields;
- immediate parent and complete ancestry;
- selected Project scope and archived-row filtering;
- summary versus executable leaf distinction;
- progress provenance;
- schedule calendar-applied status and baseline/calendar version provenance;
- capability projections derived from the selected Project permission resolver;
- stable error/unavailable behavior when optional tables or module permissions are absent.

Do not simply freeze the legacy response shape. Define a versioned canonical response and retain explicit adapters for current UI callers.

## 5. Both HTML templates — hierarchy payload parity

**Verified source locations**
- `index.html:1885-1938`, `2059-2116`
- `Presentation.html:1388-1441`, `1562-1619`

The inspected Module and Activity forms in both templates submit equivalent field sets. The execution-child form also has equivalent payload construction and endpoint calls:
- Task form uses `Parent_Type` and `Parent_ID`;
- legacy Task form (canonical Task) sends `Sub_Activity_ID` and `Activity_ID`;
- Sub Task form sends `Task_ID`, `Parent_Type`, `Parent_ID` and its description/quantity/weight/date/status fields;
- both templates send only `Assigned_To_Email` for a Sub Task, not `Assigned_To_User_ID`;
- both templates save the child record first and then save its predecessor relationship in a separate endpoint call.

**Disposition**
Keep payload and behavior parity across both templates for all shared hierarchy workflows. Implement stable User_ID selection and the coordinated child/dependency transaction in both templates together. Do not infer parity from matching markup alone; add automated payload-contract tests for create, update, archive, restore and dependency changes.

The governance/Quality tab difference between the templates remains as recorded in Document 102. Do not introduce new Quality controls into Presentation.html until its actual use and intended feature parity are confirmed.

## 6. Dependency type inference — existing issue reaffirmed

**Verified source:** `Code.gs:4171-4190`, `4193-4335`; `DatabaseSchemaManifest.gs:315-330`.

`findExecutionScheduleNode_` searches Activity, Task and Sub Task tables by the supplied text ID and requires exactly one match. This correctly fails closed if the same ID appears in more than one entity table. The dependency record itself stores predecessor and successor IDs without explicit entity-type columns.

**Disposition**
This is already recorded in Document 88. Do not create a duplicate finding. The canonical dependency model should store typed predecessor and successor references. Preserve the current ambiguity rejection until a staged migration has populated and reconciled those type fields.

## 7. Existing lifecycle request/response behavior

The archive and delete endpoints are in the API allowlist and have top-level response validation. Server-side type checks remain authoritative:
- `apiSetWbsRecordArchived` accepts Module/Activity record types only;
- `apiArchiveExecutionRecord` accepts Task/Sub Task physical types only;
- `apiDeleteWbsRecord` accepts Module/Activity physical types only;
- Task/Sub Task hard-delete is not exposed through the same WBS delete endpoint.

The canonical API should use business entity names and explicit archive/restore/delete action capabilities while preserving these separate backend paths and their reference guards.

## 8. Finding control

New findings:
- **WBS-R-022 (P2):** nested request schemas omit optional hierarchy update ID fields and do not reject undeclared keys; complete the canonical request contract and strict validation.
- **WBS-R-023 (P2):** core hierarchy readers have no explicit response schema validation; add canonical response contract tests and validators where practical.

Existing findings remain unchanged:
- WBS-R-010 through WBS-R-021.
- WBS-R-018 legacy depth endpoint disposition.
- WBS-R-019 calendar metadata mismatch.
- PMS-REL-004, PMS-REL-005, PMS-REL-006 and PMS-SCH-001.
- Dependency typed-reference gap already recorded in Document 88.

No new P0 finding was created in this pass. The existing P0 hierarchy permission and Sub Task assignee identity findings remain open.

## 9. Work-package status and next pass

The Project and Execution Hierarchy work package remains **OPEN**.

Next:
1. complete the source mapping of every archive/delete helper and every cross-module reference field, including historical and inactive references;
2. trace all API calls from both HTML templates, including nested secondary calls and response consumption;
3. inspect menu and scheduled-handler call graphs without executing them;
4. consolidate the canonical field dictionary, API contract and consumer matrix into one authoritative work-package artifact;
5. reconcile H-DEC-01 through H-DEC-10 and fully specify H-DEC-11/H-DEC-12 acceptance criteria;
6. prepare the complete positive/negative regression matrix and migration dry-run/rollback checklist;
7. keep the work package open until all P0 findings are addressed in the approved plan and TEST isolation is verified.

**No application code edit, schema generation, migration, live-data repair, TEST write, deployment, merge or production change is authorized by this document.**
