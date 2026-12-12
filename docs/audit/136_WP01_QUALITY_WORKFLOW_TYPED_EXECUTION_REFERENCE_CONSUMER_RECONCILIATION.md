# 136 — WP-01 Quality Workflow and Typed Execution Reference Consumer Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Source files:** `Governance.gs`, `DatabaseSchemaManifest.gs`, `index.html`, `Presentation.html`  
**Related documents:** 103, 108, 114–121, 129–135  
**Status:** Static source-consumer reconciliation  
**Safety:** Read-only source inspection. No application code, spreadsheet, Script Property, Apps Script project or deployment was changed or executed.

## 1. Purpose

This pass follows Quality Inspection, NCR, Quality Action and Quality Acceptance references through server writers, readers and the two UI templates. It reconciles the current implementation with the typed execution-node contract already documented in the WP-01 field dictionary, without reopening or duplicating existing findings.

## 2. Quality Acceptance — typed node behavior confirmed

Reviewed `apiRecordQualityAcceptance` in `Governance.gs`.

Confirmed current behavior:

- The writer requires exactly one of Activity, Task or Sub-Task identifiers. The current physical fields are table-aware: `Sub_Activity_ID` resolves a Task in `Sub_Activities`; `Task_ID` resolves a Sub Task in `Tasks`.
- It resolves the target's Project ownership and ancestry, rejects archived execution records, and checks that supplied Activity ancestry agrees with the resolved child ancestry.
- Accepted Quantity-Based Accomplishment rejects acceptance at a non-leaf Activity or Task when active child execution records exist.
- Accepted quantity must be finite and positive. At least one approved same-Project Document Register evidence reference is required.
- The writer records `Execution_Node_Type` and `Execution_Node_ID`, retains legacy ancestry fields, records actor email/time, and immediately recalculates Project progress.
- If downstream progress recalculation fails, the acceptance transaction compensates the newly created record and its audit entry.

### Existing gap to preserve in the remediation map

The writer validates a supplied `WBS_ID` as an active same-Project Module, but this inspected path does not compare it with the Module resolved from the selected execution node before persisting it. This is the already-recorded **PMS-REL-005** ancestry consistency issue, not a new finding. The canonical resolver must derive Module ancestry from the typed node and reject a conflicting supplied legacy alias. Do not allow client-provided `WBS_ID` to override resolved ancestry.

### UI caller

Both `index.html` and `Presentation.html` expose an acceptance form with an explicit node-type selector (Activity, Task, Sub-Task) and ID field. The caller maps the selected type into the correct current legacy payload field and invokes `apiRecordQualityAcceptance`. This is consistent with the current backend contract, but the free-text ID field does not provide a discoverable canonical selector or prevent a mistyped ID before submission. Future drawers should use canonical typed-node options and submit the canonical `Execution_Node_Type` + `Execution_Node_ID` contract; server resolution remains authoritative.

## 3. Quality Inspections — current Activity-only source contract

Reviewed `apiSaveQualityInspection` and `apiRecordQualityInspectionResult`.

- Inspection creation accepts optional `Activity_ID` and optional `WBS_ID`; it validates each supplied reference independently.
- The helper `assertGovernanceActiveExecutionReference_` validates Activity ownership, active state, and its Module parent. It does not resolve Task or Sub-Task references.
- Inspection request captures requester email/time and optional approved document evidence. Result recording requires a privileged Quality approval action, an allowed result (Pass/Fail/Conditional), a real date, inspector text, and at least one approved same-Project evidence document.
- Inspection status/result are written through dedicated operations rather than generic client-controlled updates.

The existing approved H-DEC-12 target in Document 115 already requires exactly one typed execution-node reference plus full resolved ancestry for Inspection, while retaining Activity/WBS fields only as compatibility aliases. The current Activity-only writer is therefore a known implementation-to-target gap already represented in the approved target contract. Do not create a duplicate finding. During implementation, make the typed node authoritative, derive ancestry server-side, and preserve the dedicated result workflow and evidence checks.

## 4. NCR and Quality Action reference chain

Reviewed `apiCreateQualityNcr`, `apiTransitionQualityNcr`, `apiCreateQualityAction`, `apiTransitionQualityAction`, and `apiVerifyQualityAction`.

- NCR creation optionally links an Inspection and independently accepts optional Activity and Module references. The linked Inspection is checked for Project ownership, but the inspected creation path does not require its typed execution reference/ancestry to agree with the NCR's optional Activity/Module values.
- NCR transitions use a defined state machine. Closure requires passed verification and approved same-Project closure evidence; verifier identity/time are stamped by the server.
- Quality Action creation requires a same-Project NCR, resolves its owner email to exactly one active user and active Project Assignment, checks any supplied Owner_User_ID against the resolved user, and stores both stable User_ID and email snapshot.
- Quality Action verification is a dedicated approve operation; it requires ReadyForVerification, passed verification and approved same-Project evidence.

The canonical target contract in Document 115 already requires NCR and linked Inspection to share the same typed execution node and resolved ancestry. It also requires canonical stable actor identity for verification. These are migration/implementation acceptance requirements, not newly raised findings in this pass. Keep NCR and Action lifecycle state machines and evidence requirements intact when changing the reference model.

## 5. Quality data readers and UI parity

`apiGetGovernanceData` reads Quality Inspections, NCRs, Quality Actions and Quality Acceptance under the Quality Management view permission, filters by Project_ID, checks duplicate primary IDs, and returns clean records without internal row indices. The UI quality view aggregates those four result sets.

The two UI templates use the same governance forms and caller patterns for the reviewed quality operations. Future shared drawer conversion should:
1. Use typed execution-node selectors backed by canonical API view models.
2. Display resolved Module → Activity → Task → Sub Task ancestry before submission.
3. Avoid exposing legacy physical table/ID field names as the user-facing data model.
4. Preserve dedicated create/result/transition/verification/acceptance server operations.
5. Keep document evidence selection constrained to approved same-Project records.
6. Retain UI parity checks across `index.html` and `Presentation.html`.

## 6. Canonical storage migration requirements

Quality is a cross-module hierarchy consumer. Its migration must update, in one coordinated release:
- Inspection, NCR and Acceptance typed execution references and ancestry snapshots.
- Legacy Activity_ID, WBS_ID, Sub_Activity_ID and Task_ID compatibility mappings.
- NCR-to-Inspection and Quality Action-to-NCR reference validation.
- Progress recalculation inputs sourced from accepted quantities.
- Governance data readers, dashboards, reports, exports and delete/reference guards.
- Audit event entity typing and stable actor User_ID fields.

Historical quality rows must be classified by their actual table and field semantics. Do not globally rename `Task`, `Sub_Activity_ID`, or `Task_ID`; preserve the current table-aware mapping and explicit legacy-to-canonical ID map. Ambiguous or conflicting legacy ancestry must be quarantined rather than guessed.

## 7. Finding disposition and WP-01 status

No new WBS-R or PMS-REL finding is raised in this pass. Existing PMS-REL-005 and the approved H-DEC-12 typed-node target already cover the material ancestry and typed-reference requirements identified here. The quality writer/reader/UI paths are now explicitly included in the WP-01 consumer reconciliation.

WP-01 remains open. Outstanding closure work still includes complete 771-field semantic closure, the complete reader/writer/caller matrix, canonical JSON schema and deterministic generator, all approved decision-register resolutions, TEST environment isolation verification, offline contract/migration tests, and controlled TEST migration/rollback rehearsal.

No source code or runtime manifest was modified. No Apps Script function was executed. No spreadsheet rows, TEST resource or Production resource were accessed or modified.
