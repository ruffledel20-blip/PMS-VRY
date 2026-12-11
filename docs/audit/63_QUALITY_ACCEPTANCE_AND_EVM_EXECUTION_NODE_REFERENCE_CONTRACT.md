# 63 — Quality Acceptance and EVM Execution-Node Reference Contract

**Branch:** `audit/repository-review`  
**Source files:** `Governance.gs`, `EVM.gs`, `Code.gs`, `index.html`, `Presentation.html`, `DatabaseSchemaManifest.gs`  
**Related documents:** 18, 20, 22, 39, 43, 47–48, 55, 58–62  
**Review type:** Read-only cross-module source trace  
**Status:** Static contract mapping; no runtime data or approvals inspected.

## 1. Executive result

Cross-module hierarchy support is not uniform:
- Quality Inspection and Quality NCR are Activity/Module-scoped; they do not accept Task or Sub-Task foreign keys in their reviewed save APIs.
- Quality Acceptance explicitly supports exactly one execution target: Activity, Task (`Sub_Activity_ID`), or Sub-Task (`Task_ID`), with optional matching Activity ancestry and optional Module/WBS reference.
- In Accepted Quantity-Based Accomplishment mode, Quality Acceptance must target a leaf execution node.
- EVM Earned Value Evidence supports Activity, Task, Sub-Task, Module/WBS and accepted-quality source links. Server validators recheck Project ownership, active state, parent ancestry and matching accepted-quality references.
- UI Quality Acceptance has a node type selector and maps legacy keys to the correct current ID fields. Inspection/NCR UI forms remain Activity/Module level.

## 2. Quality Inspection

`apiSaveQualityInspection(projectId, payload)`:
- Requires Quality_Management:create and Project assignment; Project must be active.
- Accepts optional Activity_ID and optional WBS_ID.
- Activity is checked by `assertGovernanceActiveExecutionReference_`; WBS by `assertGovernanceWbsReference_`.
- Stores ITP reference, checklist revision, inspection type, requester/at timestamp, optional date, inspector, evidence and Requested status.
- No Sub_Activity_ID or Task_ID is accepted in the reviewed writer.
- When both Activity_ID and WBS_ID are supplied, they are independently validated; the reviewed writer does not visibly compare that the WBS is the Activity's actual Module ancestry. This is the existing PMS-REL-004 concern.

Result recording:
- Requires Quality_Management:approve.
- Only Requested or Scheduled inspections can receive a result.
- Result allowlist: Pass, Fail, Conditional.
- Inspection date uses governanceDate_; inspector and required evidence are validated.
- Status becomes Completed.

## 3. Quality NCR and Quality Action

`apiCreateQualityNcr`:
- Requires Quality_Management:create, assignment and active Project.
- Optional Inspection_ID is checked for same-Project ownership.
- Optional Activity_ID and WBS_ID are independently validated.
- Stores Description, Severity, containment status, root cause, disposition, Open status, raiser and timestamp.
- No Task/Sub-Task target IDs are accepted.
- The linked Inspection_ID is not visibly checked for same Activity/WBS ancestry against separately supplied Activity_ID/WBS_ID; this remains PMS-REL-004.

Quality Actions:
- Are created from a same-Project NCR.
- Owner email must resolve to a Project user; optional Owner_User_ID must match resolved user.
- Status transitions are controlled: Open → InProgress → ReadyForVerification; ReadyForVerification may return to InProgress; Verified is terminal.
- Verification requires ReadyForVerification, approved evidence and explicit passed result.
- This is a separate Quality Action state machine; do not merge with hierarchy Status.

## 4. Quality Acceptance — execution-node target

`apiRecordQualityAcceptance(projectId, payload)`:
- Requires Quality_Management:approve, Project assignment and active Project.
- Accepts exactly one of Activity_ID, Sub_Activity_ID (canonical Task), or Task_ID (canonical Sub-Task). Activity_ID may also be supplied as parent ancestry for a child target.
- Child target is resolved to its parent Activity and Module; same-Project ownership, active state and denormalized ancestry are checked.
- If Activity_ID is supplied with a child target, it must match the resolved Activity ancestry.
- Optional WBS_ID is validated as a Module reference. The reviewed code validates it independently but does not compare it to the target node's resolved Module ancestry. This is recorded as PMS-REL-005; EVM later enforces WBS/node parity when the acceptance is used as evidence.
- Accepted_Quantity must be finite and positive.
- Evidence documents are required and project-scoped.
- Stores Project_ID, Activity_ID, Sub_Activity_ID, Task_ID, Execution_Node_Type, Execution_Node_ID, WBS_ID, Acceptance_Type, Accepted_Quantity, Unit, Accepted_By/At, evidence and Accepted status.
- After writing and auditing, the progress engine is recalculated immediately. If recalculation fails, the acceptance record and new audit entry are compensated.

Accepted Quantity-Based Accomplishment leaf policy:
- Activity cannot be accepted while it has active Tasks or direct Sub-Tasks.
- Task cannot be accepted while it has active Sub-Tasks.
- Sub-Task is a leaf target.
- The progress engine aggregates accepted quantities by node key `ACTIVITY:<id>`, `SUB_ACTIVITY:<id>`, or `TASK:<id>`; positive target is required and calculated progress is capped at 100%.

UI mapping:
- `SUB_ACTIVITY` → `{ Sub_Activity_ID }` (canonical Task)
- `TASK` → `{ Task_ID }` (canonical Sub-Task)
- otherwise → `{ Activity_ID }`
The UI key names are legacy storage/API tokens; retain explicit adapters.

## 5. EVM Earned Value Evidence — execution references

`apiCreateEvmEarnedValueEvidence`:
- Requires project-scoped EVM create permission, actor identity and current approved cost baseline.
- Evidence date must fall within the approved baseline control period; evidence documents must be approved.
- Period must not already be approved/closed.
- Stores Activity_ID, Sub_Activity_ID, Task_ID, WBS_ID and Source_Acceptance_ID as optional source references.
- At least one of execution node, WBS, or accepted deliverable reference is required.
- Currency must match baseline; amount uses EVM money validator.
- Source acceptance must be Accepted, same Project, and its Activity/WBS/Task/Sub-Task references must match supplied EVM fields.
- Duplicate active use of the same Source_Acceptance_ID within current baseline revision is rejected.
- Evidence is Submitted and separately reviewed; submitter cannot approve own evidence.

`evmValidateEvidenceReferences_`:
- Requires a single execution node plus optional Activity ancestry; disallows unrelated multiple targets.
- Resolves each referenced Activity, Task, Sub-Task and Module uniquely within Project.
- Rejects archived execution nodes/parents.
- Checks Task → Activity → Module ancestry and Sub-Task → Task → Activity → Module ancestry through the shared resolver.
- If WBS_ID is supplied alongside an execution node, it must equal the node's Module ancestry.
- Review re-runs reference validation; submission-time checks are not treated as permanent.

EVM actual cost records are baseline/financial source records rather than execution-node work items; no new Task/Sub-Task relationship is introduced here.

## 6. Cross-module consistency and open policy

| Area | Current node scope | Contract disposition |
|---|---|---|
| Inspection | Activity + Module/WBS | Existing Activity-level design; confirm whether inspections should target Task/Sub-Task. |
| NCR | Activity + Module/WBS | Existing Activity-level design; linked Inspection ancestry should be cross-checked (PMS-REL-004). |
| Quality Action | NCR + assigned Project user | Separate quality workflow; no direct execution-node FK. |
| Quality Acceptance | Activity, Task, Sub-Task + optional Module | Leaf-only in Accepted Quantity mode; ancestry validated. |
| EVM Evidence | Activity, Task, Sub-Task, Module, accepted deliverable | Strict ancestry, Project, baseline and acceptance parity checks. |
| Daily Progress Log | Activity + Module | Leaf Activity only for schedule synchronization; see H-DEC-11. |

**Owner decision H-DEC-12:** Should Quality Inspection and NCR be allowed to reference Task/Sub-Task directly, or is Activity-level quality ownership intentional? If child-level quality is required, define exact node identity and parent ancestry before adding fields.

**Existing finding PMS-REL-004:** Quality Inspection/NCR independently validate Activity and WBS references and do not consistently compare ancestry; NCR linked Inspection does not visibly inherit/match the Inspection's hierarchy.

**New finding PMS-REL-005:** Quality Acceptance validates optional WBS_ID as a same-Project Module, but does not compare it with the resolved execution node's Module ancestry. EVM's acceptance validator later checks this equality, so an acceptance can be stored and used by progress rollup but be rejected when linked to EVM. This is a source-level inconsistency; no live mismatched record was observed.

## 7. Static acceptance tests

1. Inspection/NCR reject foreign/archived Project, Activity and Module.
2. If both Activity and WBS are supplied, enforce approved ancestry parity.
3. Quality Acceptance WBS_ID, when supplied with Activity/Task/Sub-Task, must match the execution node's resolved Module ancestry (PMS-REL-005).
4. NCR Inspection_ID must match same Project and, if required by policy, same Activity/WBS ancestry.
5. Quality Acceptance requires exactly one execution node target.
5. Task/Sub-Task targets must resolve immediate parent and full ancestry.
6. WBS_ID, if supplied, matches resolved Module ancestry under approved rule.
7. Accepted Quantity mode rejects non-leaf Activity and non-leaf Task.
8. Accepted quantities are positive, evidence-backed and same-Project.
9. Acceptance write triggers progress rollup; failure compensation removes only the new acceptance/audit evidence.
10. EVM Evidence validates execution node, Module, Activity ancestry, accepted source and baseline period at create and review.
11. UI maps legacy node tokens to correct current ID fields.
12. Inspection/NCR child-node scope remains unchanged until H-DEC-12 is approved.
13. No live data, Google service, or runtime test in the offline suite.

## 8. Next work

1. Trace Project_Assignments lifecycle writers/readers, identity precedence and audit attribution.
2. Trace import/backup/restore and hierarchy archive/delete coverage.
3. Finish canonical manifest authority and missing JSON artifact review.
4. Finalize owner decisions H-DEC-11/H-DEC-12 and the existing PMS-REL-004 remediation design.
5. Implement free offline static tests after contract stabilization; no runtime mutation before TEST verification and explicit approval.

No user action is required. No source, spreadsheet, Script Properties, triggers, deployment or production settings changed.


## Owner decision status update — H-DEC-12 (Document 67)

H-DEC-12 is APPROVED. Quality Inspection and NCR may target exactly one Activity, Task or Sub-Task, with full ancestry and same-Project validation. Linked NCR/Inspection ancestry must agree. Existing Activity-level records remain supported; Quality Action remains NCR-linked with its existing workflow. This converts PMS-REL-004 ancestry parity into an approved remediation requirement. Exact schema/API and migration design remain pending; no source changes authorized. See Document 67.
