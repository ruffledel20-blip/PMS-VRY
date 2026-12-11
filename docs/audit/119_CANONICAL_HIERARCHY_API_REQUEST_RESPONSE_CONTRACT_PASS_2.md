# 119 — Canonical Hierarchy API Request and Response Contract — Pass 2

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Findings addressed:** WBS-R-010, WBS-R-011, WBS-R-017, WBS-R-022, WBS-R-023, WBS-R-026, WBS-R-012  
**Related documents:** 67-69, 95, 106, 108, 110-118  
**Status:** Target API contract; not implemented or runtime-tested  
**Safety:** Design only. No application source, API endpoint, spreadsheet, live data, TEST or production setting was accessed or changed.

## 1. Purpose

Define a consistent request/response contract for hierarchy CRUD, readers, dependencies, Progress, Quality, EVM and lifecycle operations. The existing API V2 allowlist remains the gateway; current endpoint names may be retained as compatibility adapters while canonical fields are introduced.

This document resolves the design gaps in WBS-R-022 and WBS-R-023. It does not authorize API implementation.

## 2. Contract principles

1. Project scope is explicit on every request and revalidated by the server.
2. Node identity is a typed pair: `nodeType + nodeId`; never infer type from ID prefix or global uniqueness.
3. Parent relationships are explicit and canonical:
   - Module parent = Project
   - Activity parent = Module
   - Task parent = Activity
   - Sub Task parent = Task
4. The shared strict resolver in Document 117 is authoritative for all execution-node reads and writes.
5. The permission resolver in Document 118 is authoritative for all Project module/action grants.
6. Unknown request keys are rejected by canonical endpoints. Legacy aliases are accepted only by explicit adapters.
7. No generic type coercion. Strings remain strings, Booleans remain Booleans, and numeric fields reject arrays, objects, Booleans, NaN and Infinity.
8. Client-supplied ancestor fields are consistency assertions only; server-resolved ancestry is authoritative.
9. Server-owned fields are never accepted from ordinary client payloads.
10. Every reader has a declared response schema and every mutation has a declared response/error schema.
11. Idempotency and optimistic concurrency are explicit for mutation workflows.
12. Existing legacy response fields remain available only during a controlled compatibility window.

## 3. Common request contract

Every canonical hierarchy request has:
- `projectId`: required opaque Project_ID string.
- `requestId` or `idempotencyKey`: required for retryable mutation endpoints.
- `expectedRevision`: required for updates where Record_Revision exists.
- `actor`: never accepted from client; derived from authenticated session.
- `reason`: required for archive, restore, reopen, override, correction and other governed actions.

A canonical node reference is:
- `nodeType`: ACTIVITY, TASK or SUB_TASK.
- `nodeId`: opaque string ID.

A canonical parent reference is:
- `parentType`: MODULE, ACTIVITY or TASK, depending on child entity.
- `parentId`: opaque string ID.

No client may supply a parent type outside the entity's allowed parent type.

## 4. Server-owned fields

Ordinary create/update payloads must not set:
- Primary IDs for new Module/Activity/Task/Sub Task records.
- `Project_ID` to a different Project than the request scope.
- `Is_Archived`.
- `Created_By`, `Created_At`, `Updated_By`, `Updated_At`.
- `Record_Revision`.
- `Change_Set_ID`, `Change_Request_ID` except through the governed Change Set adapter.
- `WBS_Level`, `WBS_Type`, `Parent_WBS_ID`, `WBS_Hierarchy_Depth`.
- `Is_Critical` (derived CPM output).
- `Progress_Input_Initialized`.
- Parent/ancestor IDs that conflict with the resolved parent.
- Parent progress when the node has child execution records.

The server generates or derives these fields. Update IDs are supplied in the endpoint's typed ID parameter, not as arbitrary body fields.

## 5. Core hierarchy mutation contracts

### 5.1 Module

**Current adapter:** `apiSaveMainWbs(projectId, payload)`

Canonical payload:
- `moduleId`: optional string; required only for update.
- `moduleName`: required nonblank text.
- `moduleCode`: optional code, unique within active Project Modules when populated.
- `description`, `moduleDescription`, `responsibleTeamLead`: optional descriptive text.
- `moduleWeight`: optional decimal 0-100, subject to H-DEC-02.
- `sequence`: server-managed; client cannot choose arbitrary sequence.
- `baselineStartDate`, `baselineFinishDate`, `actualStartDate`, `actualFinishDate`: strict date-only.
- `baselineDurationWorkingDays`, `actualDurationWorkingDays`: server-derived/verified integers.
- `status`: canonical execution status key.
- `expectedRevision`: required on update.

Response:
- canonical Module record;
- resolved Project parent;
- derived progress and schedule summaries;
- action capabilities from Document 118;
- new Record_Revision.

### 5.2 Activity

**Current adapter:** `apiSaveActivity(projectId, payload)`

Canonical payload:
- `activityId`: optional string; required only for update.
- `parent: { type: MODULE, id: moduleId }`: required.
- `activityName`: required.
- `responsiblePerson`: descriptive text, not an account grant.
- `activityWeight`: decimal 0-100.
- `targetQuantity`, `actualQuantity`, `unitOfMeasure`: quantity contract under H-DEC-03.
- baseline, forecast and actual dates: strict date-only.
- `reportedPlannedProgressPct`, `reportedActualProgressPct`: leaf-reported values only; preserve provenance.
- `status`: canonical execution status key.
- `expectedRevision`: required on update.

Response:
- canonical Activity record;
- resolved Module ancestry;
- typed dependency summary;
- derived progress/CPM state;
- capabilities and revision.

Legacy `Predecessor_ID`, `Dependency_Type` and `Lag_Or_Lead_Days` are accepted only through a compatibility adapter. Normalized Schedule_Dependencies is authoritative.

### 5.3 Task

**Current adapter:** `apiSaveSubActivity(projectId, payload)`

Canonical payload:
- `taskId`: optional string; required only for update.
- `parent: { type: ACTIVITY, id: activityId }`: required.
- `taskCode`, `taskName`, `description`.
- `sequence`: server-managed sibling order.
- `responsiblePerson`: descriptive text.
- `unitOfMeasure`, `targetQuantity`, `actualQuantity`.
- `taskWeight`.
- baseline and actual date/duration fields under H-DEC-04/H-DEC-07.
- reported progress fields only when Task is the lowest applicable execution node.
- `status`, `expectedRevision`.

Response:
- canonical Task record;
- resolved Activity and Module ancestry;
- derived progress and dependency summaries;
- capabilities and revision.

### 5.4 Sub Task

**Current adapter:** `apiSaveTask(projectId, payload)`

Canonical payload:
- `subTaskId`: optional string; required only for update.
- `parent: { type: TASK, id: taskId }`: required; no other parent type accepted.
- `subTaskCode`, `subTaskName`, `description`.
- `sequence`: server-managed sibling order.
- `assignedToUserId`: optional User_ID; authoritative if assigned.
- `assignedToEmail`: optional display/legacy snapshot only.
- `unitOfMeasure`, `targetQuantity`, `actualQuantity`.
- `subTaskWeight`.
- baseline and actual dates/duration under H-DEC-04/H-DEC-07.
- reported progress fields when Sub Task is the lowest applicable execution node.
- `status`, `expectedRevision`.

Response:
- canonical Sub Task record;
- resolved Task, Activity and Module ancestry;
- resolved assignee display profile only if the viewer has permission;
- derived progress/dependency summaries;
- capabilities and revision.

The server resolves Assigned_To_User_ID to exactly one active user and active Project Assignment. Email-only submission must be upgraded in both HTML templates; do not trust email as identity.

## 6. Dependency contract

**Current adapter:** `apiSaveExecutionDependency(projectId, payload)`

Canonical payload:
- `predecessor: { type, id }`
- `successor: { type, id }`
- `dependencyType`: FS, SS, FF or SF.
- `lagOrLeadWorkingDays`: signed whole integer.
- `expectedRevision` or relationship revision where applicable.

Server:
- resolves both typed endpoints through Document 117;
- requires same Project and active nodes;
- rejects self-link, cycle, duplicate active relationship and invalid parent/summary nodes;
- stores predecessor and successor type plus ID;
- uses lock, audit, readback and compensation.

Response:
- typed dependency record;
- predecessor/successor names and ancestry;
- CPM invalidation/recalculation status.

## 7. Read response contract

### 7.1 WBS and schedule reader

**Current endpoint:** `apiGetProjectWbsAndSchedule(projectId)`

Canonical response shape:
- `schemaVersion`
- `success`
- `project: { projectId, status, progressMethod, calendarAssignment }`
- `hierarchy: { modules[], activities[], tasks[], subTasks[] }`
- `dependencies[]` with typed endpoints
- `progress: { project, modules, activities, tasks, subTasks }`
- `schedule: { nodes[], criticalPath[], warnings[] }`
- `calendar: { applied, calendarId, version, assignmentVersion, definitionHash }`
- `baselines[]`
- `capabilities`
- `meta: { generatedAt, archivedRowsExcluded, diagnosticsAvailable }`

Each node includes:
- `type`, `id`, `name`
- `parent: { type, id }`
- `ancestry: { projectId, moduleId, activityId, taskId, subTaskId }`
- `sequence`, `status`, `isArchived`
- `weight`, `quantity`, `unitOfMeasure`
- `reportedProgress`, `calculatedProgress`
- baseline/forecast/actual dates and working-day durations
- revision and allowed capability projection.

Invalid legacy rows appear only in a separate `reconciliationIssues[]` section with a safe issue code and ID; they are not returned as valid canonical nodes.

### 7.2 Gantt and baseline reader

**Current endpoint:** `apiGetGanttAndBaselines(projectId)`

Must use the same hierarchy and dependency nodes as the WBS reader. It returns:
- `calendar.applied` explicitly true/false;
- calendar ID/version/assignment/hash used;
- CPM summary nodes separately from executable leaf nodes;
- baseline snapshots and revisions;
- critical path and float only where calculation is valid;
- warnings for missing calendar, invalid hierarchy, missing durations or invalid dependencies.

No reader may report calendar-applied dates when `calendar.applied=false`.

### 7.3 Composite Project Overview / Project Controls readers

- `apiGetProjectOverviewData` and `apiGetProjectControlsInputs` use versioned section contracts.
- Each section is independently authorized; unavailable sections return a stable denied/unavailable state, not unfiltered data.
- Module-level registry records remain Module-level unless they have an explicit typed execution-node reference.
- UI capability flags are derived from Document 118 and are not authoritative.

## 8. Progress, Quality and EVM mutation contracts

### 8.1 Progress submission — H-DEC-11
Canonical payload:
- `executionNode: { type, id }`
- `logDate` strict date-only.
- `reportedProgressPct` 0-100.
- optional `quantityAccomplished` + `unitOfMeasure`.
- `notes`, evidence references, idempotency key.

Server resolves lowest applicable node, active assignment, Project permission, parent ancestry and duplicate submission. Approval is a separate action. Legacy Activity logs remain readable.

### 8.2 Quality Inspection/NCR — H-DEC-12
Canonical payload:
- exactly one `executionNode: { type, id }`;
- optional linked `inspectionId` for NCR;
- ITP/checklist revision, inspection date, result/severity/status, evidence IDs.

Server resolves node and ancestry. NCR must match the linked Inspection's typed node and ancestry. Existing Activity_ID/WBS_ID fields are compatibility aliases only.

### 8.3 Quality Acceptance
Canonical payload:
- `executionNode: { type, id }`;
- `acceptedQuantity`, `unitOfMeasure`;
- acceptance type/status and evidence IDs.

Server enforces leaf-only accepted quantity, exact typed node, Module ancestry and approval state. No direct-parent Sub Task is accepted.

### 8.4 EVM earned-value evidence
Canonical payload:
- `executionNode: { type, id }`;
- approved Cost Baseline ID/revision;
- Control Period, Evidence Date, Measurement Method;
- Earned Value amount/currency;
- optional Source Acceptance ID;
- evidence IDs and submitter.

Server validates baseline, period, node ancestry, source Acceptance and independent approval.

## 9. Lifecycle API contracts

### Archive and restore
Current adapters:
- `apiSetWbsRecordArchived` for Module/Activity.
- `apiArchiveExecutionRecord` for Task/Sub Task.
- `apiArchiveProject` for Project.

Canonical request:
- `projectId`, `entityType`, `entityId`;
- `action`: ARCHIVE or RESTORE;
- `reason`;
- `expectedRevision`.

Authorization:
- Project: Projects.Can_Delete.
- Module/Activity/Task/Sub Task: WBS_Schedule.Can_Delete.
- Archive and restore are separate API actions but use the same owner-approved Can_Delete Boolean.
- Ordinary Edit is insufficient.

### Hard delete
- Trusted global Administrator only.
- Request includes typed entity, Project, entity ID, reason and expected revision.
- Server resolves all current/historical references and refuses deletion if any reference remains.
- Can_Delete does not grant hard delete.
- Administrator status does not bypass data-integrity guards.

## 10. Common response and error contract

Mutation response:
- `success`
- `schemaVersion`
- `data` canonical record/result
- `revision`
- `capabilities`
- `warnings[]`
- `requestId`

Error response:
- `success: false`
- `schemaVersion`
- `error: { code, message, field?, retryable? }`
- `requestId`

Required stable error families:
- VALIDATION_ERROR
- UNKNOWN_FIELD
- INVALID_ID_TYPE
- PROJECT_NOT_FOUND
- PERMISSION_DENIED
- ASSIGNMENT_INACTIVE
- PERMISSION_ROW_MISSING
- PERMISSION_ROW_DUPLICATE
- NODE_NOT_FOUND
- NODE_AMBIGUOUS
- INVALID_PARENT_TYPE
- ANCESTRY_MISMATCH
- NODE_ARCHIVED
- DUPLICATE_SEQUENCE
- INVALID_STATUS
- INVALID_DATE
- INVALID_DURATION
- INVALID_WEIGHT
- INVALID_QUANTITY
- INCOMPATIBLE_UOM
- DEPENDENCY_CYCLE
- STALE_REVISION
- REFERENCE_EXISTS
- TRANSACTION_ROLLED_BACK
- RECONCILIATION_REQUIRED

No error may disclose another Project's row content, user details or permission matrix.

## 11. Legacy compatibility strategy

- Keep existing endpoint names as adapters while both templates are migrated.
- Explicitly map physical names to canonical names; never global string-replace.
- Accept current `Main_WBS_ID`, `Sub_Activity_ID`, `Task_ID`, `Parent_Type=SUB_ACTIVITY` only through table-aware adapters.
- Response adapters may continue to provide `mainWbs`, `subActivities` and `tasks` during transition, but canonical `modules`, `activities`, `tasks` and `subTasks` are authoritative.
- Preserve old audit, baseline, Change Set, API ledger and Client Deck JSON snapshots unchanged.
- Version any response shape that removes legacy keys or changes entity semantics.
- Do not create a Task/Sub Task Change Set domain until its approval, permission, baseline, revision and rollback contracts are explicitly designed.

## 12. Required implementation and test sequence

1. Update nested request schemas to declare optional update IDs and reject unknown keys on canonical endpoints.
2. Add response schemas/contract tests for all hierarchy readers.
3. Implement Documents 117 and 118 resolvers.
4. Add canonical adapters for core entity writers/readers.
5. Migrate both HTML templates to canonical payloads and typed dependency references.
6. Add H-DEC-11/H-DEC-12 typed Progress/Quality/EVM requests.
7. Add archive/restore Can_Delete mapping and Administrator-only hard delete.
8. Run all Document 111 tests, including WBS-R-026, WBS-R-010 and WBS-R-011 cases.
9. Execute only in independently verified TEST after explicit approval.

## 13. Readiness

This is the target API contract, not an implementation. WBS-R-022 and WBS-R-023 remain open until schemas and tests are implemented. P0 WBS-R-010 and WBS-R-011 remain open until source paths are changed and verified. WBS-R-026 remains open until every consumer uses the shared strict resolver.

No source edit, schema generation, API execution, TEST write, migration, deployment, merge or production action was performed or authorized by this document.
