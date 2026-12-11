# 76 — Quality Management and EVM Cross-Module Integrity Review

**Branch:** `audit/repository-review`  
**Review type:** Read-only quality workflow, execution-node references, evidence and EVM ledger reconciliation  
**Status:** Static source review completed; no runtime workflow, live records, spreadsheet, Script Property or deployment inspected.

## 1. Scope

Reviewed:
- `Governance.gs`: Quality Inspection, NCR, Quality Action, Quality Acceptance and transition/verification paths.
- `EVM.gs`: execution-node and Quality Acceptance references, cost baseline, EV evidence, Actual Cost, period controls and EVM calculation.
- `DatabaseSchemaManifest.gs` and `Database.gs`: Quality and EVM table contracts.
- Prior findings PMS-REL-004, PMS-REL-005, PMS-EVM-001/002, PMS-DATA-012/013/014 and approved H-DEC-12.
- Documents 63, 67 and 75.

No Apps Script function was executed. No live quality, financial or project record was inspected. No application source or data was changed.

## 2. Quality workflow controls confirmed

### 2.1 Quality Inspections
- Creation requires Quality_Management create permission, Project assignment, active Project and ScriptLock.
- Optional Activity and Module references are checked for Project ownership and archive state.
- Inspection result recording requires Quality_Management approve permission, an existing Project-owned Inspection in Requested/Scheduled status, controlled Pass/Fail/Conditional result, valid date, inspector text and at least one approved evidence document.
- Result recording transitions the Inspection to Completed and audits the change.

**Approved H-DEC-12 gap:** The current Inspection record/save contract exposes Activity_ID and WBS_ID only. It does not accept an execution-node type and Task/Sub-Task ID, nor enforce the complete five-level ancestry for direct child-node references. H-DEC-12 therefore remains unimplemented in this path. This is covered by existing PMS-REL-004; do not create a duplicate finding.

### 2.2 Non-Conformance Reports (NCRs)
- Creation requires Quality_Management create permission, Project assignment, active Project and ScriptLock.
- Optional linked Inspection is checked for Project ownership.
- Optional Activity and Module references are separately checked for Project ownership and archive state.
- NCR lifecycle is constrained: Open → Containment → CorrectiveAction → Verification → Closed; Verification may return to CorrectiveAction.
- Closure requires Quality_Management approve permission, an explicit passed verification result and at least one approved closure-evidence document.
- The close transition records Verified_By and Verified_At.

**Approved H-DEC-12 gap:** NCR currently stores Activity_ID and WBS_ID only and does not support a direct Task/Sub-Task execution-node reference or full five-level ancestry contract. This is covered by PMS-REL-004.

**Linked Inspection parity:** When Inspection_ID is supplied, the NCR writer verifies the Inspection's Project ownership but does not visibly compare the Inspection's Activity/Module/execution-node ancestry with the NCR's separately supplied Activity_ID/WBS_ID. This is part of the existing PMS-REL-004 cross-record ancestry concern.

### 2.3 Quality Actions
- Creation requires an existing same-Project NCR and an owner who resolves to one active PMS user with one active Project assignment.
- Owner_User_ID is derived from the validated owner email; a conflicting supplied Owner_User_ID is rejected.
- Action lifecycle is controlled: Open → InProgress → ReadyForVerification; a failed verification may return to InProgress.
- Verification requires Quality_Management approve permission, ReadyForVerification status, at least one approved evidence document and an explicit passed verification result.
- Verified_By, Verified_At and evidence references are stored and audited.

## 3. New finding — quality work can be self-verified

### PMS-QUAL-001 — Quality Action owner or NCR raiser is not excluded from verification/closure

**Severity:** High (quality assurance independence / segregation of duties).  
**Area:** Quality Management / corrective action / NCR closure.

**Evidence:**
- `Governance.gs`, `apiVerifyQualityAction()`: checks Quality_Management approve permission, Project assignment, Project ownership, ReadyForVerification state, approved evidence and `verificationPassed === true`. It records the current actor as Verified_By but does not compare that actor with the Quality Action's Owner_User_ID/Owner_Email.
- `Governance.gs`, `apiTransitionQualityNcr()`: checks Quality_Management approve permission for closure, Project assignment, valid transition, passed verification and approved closure evidence. It records the current actor as Verified_By but does not compare that actor with the NCR's Raised_By.
- In contrast, EVM review endpoints explicitly block the evidence/actual-cost submitter from approving their own submission. The quality verification paths do not show an equivalent independence check.

**Potential impact:** A person responsible for completing a corrective action may verify their own action, or the NCR raiser may close their own NCR. This weakens independent verification and the reliability of the quality closure evidence.

**Required remediation:**
1. Resolve the Quality Action owner and NCR raiser to stable User_ID identities, not email-string-only comparisons.
2. Block the action owner from verifying their own Quality Action.
3. Block the NCR raiser from performing final NCR closure verification.
4. Preserve an Administrator override only if the business owner explicitly defines a controlled exception; record the reason and independent audit evidence. Do not silently bypass separation.
5. Define whether the same independent verifier may verify both the Quality Action and final NCR closure, or whether two separate roles are required. This is a business-control policy to confirm before implementation.
6. Add tests for same actor, distinct actor, delegated ownership, changed email, duplicate user identities, missing User_ID, rejected evidence and Administrator exception.

**Classification:** Confirmed static source-level control gap. No live Quality Action/NCR records or runtime workflow were inspected; actual use and operational impact are NOT VERIFIED.

## 4. Quality Acceptance and EVM integration

### 4.1 Quality Acceptance
- Quality Acceptance can target exactly one Activity, Task or Sub-Task using the current legacy storage/API fields. Task is represented by `Sub_Activity_ID`; Sub-Task is represented by `Task_ID`.
- Task/Sub-Task ancestry is resolved and compared with stored parent references; archived execution nodes and parent Activities are blocked.
- In Accepted Quantity-Based Accomplishment mode, acceptance is restricted to the lowest applicable execution node. Activity acceptance is blocked when active child work exists; Task acceptance is blocked when active Sub-Tasks exist.
- At least one approved evidence document is required.
- Accepted quantity is a positive finite number. Acceptance creation is audited and immediately triggers project progress recalculation with guarded compensation if roll-up fails.

**Existing PMS-REL-005 remains:** a supplied WBS_ID is independently validated as a same-Project Module, but the Quality Acceptance writer does not compare it with the resolved execution node's Module ancestry. EVM later requires that equality. Do not allow an acceptance with mismatched WBS_ID to feed progress while failing later EVM source validation.

**Canonical naming note:** the stored Execution_Node_Type values currently include legacy `SUB_ACTIVITY` for Task and `TASK` for Sub-Task. Keep a table-aware compatibility map; never globally rename these tokens.

### 4.2 EVM execution and Quality Acceptance references
- EV evidence must reference an approved cost baseline and a date within one of its time-phased periods.
- It requires approved supporting documents, matching baseline currency and a measurement method.
- Execution references are Project-scoped and validate Activity/Task/Sub-Task ancestry, archived parents and optional Module WBS_ID parity.
- An optional Source_Acceptance_ID must resolve to an Accepted same-Project Quality Acceptance. Supplied execution references must match the acceptance. An accepted deliverable cannot be linked to more than one non-rejected EV evidence record for the current cost-baseline revision.
- EVM review revalidates mutable execution, acceptance and document references before approval.
- Evidence submitters cannot approve their own evidence; rejected evidence requires a reason.

### 4.3 EVM Actual Cost and period controls
- Actual Cost records are baseline/project/period scoped, date-bounded, currency-matched and supported by approved documents.
- Optional Financial Monitoring source links must resolve within the Project and match Cost_Category. Duplicate active source links for the same baseline revision are blocked.
- Actual Cost submitters cannot approve their own transactions; review rechecks the current baseline, period-open status, source category and approved documents.
- Period controls require unique control period/as-of date, valid period dates, baseline currency, method, non-negative declared counts/totals and a reconciliation note. Supporting evidence is required for non-zero EV/AC declarations.
- Period-control approval independently reconciles all EV and Actual Cost records, dates, statuses, currency, measurement method, counts and totals. The submitter cannot approve their own period control.
- EVM calculation requires every cumulative period to have an independently approved completeness control, rechecks the source ledgers against the approved declarations, computes cumulative PV/EV/AC and derives SV/CV/SPI/CPI/EAC/ETC/VAC. It refuses partial-period PV inference and duplicate snapshots.
- EVM cost baseline uses immutable fingerprint, positive BAC, non-overlapping time-phased periods summing to BAC, separate approval, self-approval block and approved cost-impacting Change Request for revisions.

### 4.4 Existing EVM findings retained
- **PMS-EVM-001:** numeric parser uses JavaScript Number coercion; whitespace and booleans may become numeric values.
- **PMS-EVM-002:** currency validator checks three-letter shape, not ISO 4217 membership.
- No additional EVM finding was added from this static pass. The above controls are source observations, not runtime test results.

## 5. Required TEST acceptance cases

1. H-DEC-12 Inspection and NCR create/update paths for Activity, Task and Sub-Task, with complete Project/Module/Activity/Task/Sub-Task ancestry and archive checks.
2. Reject Inspection/NCR cross-Project and mismatched linked Inspection execution-node/Module ancestry.
3. Preserve legacy Activity-only Inspection/NCR records and compatibility readers.
4. Verify Quality Action owner cannot self-verify; NCR raiser cannot self-close; independent verifier can complete valid evidence-backed verification.
5. Test any approved Administrator exception with reason, audit, actor identity and no silent bypass.
6. Quality Action lifecycle, failed verification return, approved evidence, owner identity and assignment changes.
7. NCR lifecycle, containment/corrective action/verification/rework/closure and evidence requirements.
8. Quality Acceptance for Activity-only, Task leaf and Sub-Task leaf; reject parent acceptance where active child work exists in quantity-based mode.
9. Reject WBS_ID that does not equal the execution node's resolved Module ancestry; verify legacy blank WBS handling explicitly.
10. Verify acceptance quantity/unit contract and progress roll-up without double-counting parent/child work.
11. EV evidence with Activity, Task, Sub-Task and accepted deliverable sources; wrong Project, wrong ancestry, archived node, wrong WBS, duplicate acceptance source and stale reference must fail.
12. Evidence/Actual Cost self-approval, rejection reason, current-baseline check, closed-period guard and approved-document revalidation.
13. Actual Cost source Financial_ID uniqueness, Project ownership and Cost_Category parity.
14. Period-control reconciliation with missing, pending, rejected, duplicate and mismatched source ledger rows, dates, currency, method, count and total.
15. EVM cumulative calculation with missing/unapproved period controls, altered ledgers, duplicate snapshots, wrong period dates and zero/undefined CPI.
16. EVM baseline fingerprint tampering, duplicate/missing revisions, invalid period overlap/sum, currency mismatch and Change Request provenance.
17. Confirm schedule baseline and EVM cost baseline revisions remain independent and explicitly linked through Change Requests.

## 6. Findings and evidence limitations

- **New PMS-QUAL-001:** Quality Action owner or NCR raiser is not excluded from independent verification/closure.
- **PMS-REL-004:** approved H-DEC-12 direct Task/Sub-Task Inspection/NCR references and full linked-record ancestry parity remain unimplemented.
- **PMS-REL-005:** Quality Acceptance WBS_ID may not match its execution-node Module ancestry.
- **PMS-EVM-001/002** remain open; no new EVM defect was confirmed in this pass.
- No live records, Apps Script runtime, deployed UI, TEST spreadsheet, Script Properties or trigger were inspected.
- No application source, live spreadsheet, production setting or deployment was changed.

## 7. Holistic roadmap reconciliation — Documents 71–76

### Completed static review workstreams
- Identity, authorization, assignment and audit: Document 71.
- Assigned_Role / Project_Role semantics: Document 72 (P0-D-03 resolved).
- Project Register and five-level hierarchy: Document 73.
- Schedule dependencies, calendars, CPM and baselines: Document 74.
- Governance, Change Requests, approvals, Unified Actions and Change Set application: Document 75.
- Quality Management and EVM cross-module integrity: Document 76.

### New and existing high-priority items
- PMS-GOV-001: requester can be assigned as a Change Approval stage approver.
- PMS-QUAL-001: Quality Action owner/NCR raiser may self-verify.
- PMS-REL-004: H-DEC-12 child-level Inspection/NCR references and ancestry parity.
- PMS-REL-005: Quality Acceptance WBS_ID ancestry parity.
- PMS-REL-006: approved Team Member Task/Sub-Task progress reporting.
- PMS-SCH-001: executable-leaf CPM and parent summary schedule roll-up.
- PMS-DATA-021: Project_Role overwritten by application access role.

### Gates still blocking implementation
- Complete canonical field-level dictionary and generated runtime projection.
- Full source-to-storage/ID compatibility mapping and dependency inventory.
- Verified separate TEST Apps Script project and spreadsheet, Script ID, properties and deployment.
- Backup/restore proof and offline regression suite.
- Remediation designs and explicit approval before source edits; TEST approval before any test data/schema mutation.
- No production deployment, destructive data/schema changes or paid services authorized.

### Next workstream
Continue with import/export, backup/restore, reports, dashboards, digest/snapshot/escalation and remaining cross-module reference contracts. Then consolidate all findings into a prioritized implementation plan with dependencies, TEST gates, regression coverage and rollback strategy.
