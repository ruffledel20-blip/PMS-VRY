# 113 — WP-01 Hierarchy Source-Census and Execution-Readiness Checkpoint

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Supersedes status snapshots:** Documents 92, 97 and 108 for current WP-01 progress only  
**Current matrix:** Document 110  
**Current acceptance matrix:** Document 111  
**Latest source addendum:** Document 112  
**Status:** Static root-source census complete; semantic/API/test readiness incomplete; WP-01 remains OPEN  
**Safety:** Documentation-only checkpoint. No Apps Script runtime, spreadsheet, live data, Script Properties, triggers, deployment, TEST or production setting was accessed or changed.

## 1. What has been completed in this audit phase

### 1.1 Static source inventory

All 16 root-level application source/template files on `audit/repository-review` have now been inspected for hierarchy identifiers and relevant caller paths:

- ChangeSet.gs
- ClientDeck.html
- Code.gs
- Database.gs
- DatabaseSchemaAudit.gs
- DatabaseSchemaManifest.gs
- EVM.gs
- ExecutionHierarchyProgress.gs
- FreshDatabaseAdminBootstrap.gs
- FreshDatabaseInitializer.gs
- Governance.gs
- InitialSetup.gs
- Presentation.html
- Security.gs
- WbsDiagnostic.gs
- index.html

The full-source scan confirms that the principal hierarchy and cross-module references are represented in Documents 103-112. No additional root-level source file remains unreviewed in this static census.

This does **not** prove the absence of external Apps Script libraries, external RPC callers, connected spreadsheet formulas, installed live triggers or other runtime integrations. Those require separately approved environment verification.

### 1.2 Consolidated work products

| Document | Work product | Status |
|---|---|---|
| 103 | Hierarchy source reconciliation pass 2 | Saved/verified |
| 104 | Cross-module caller reconciliation pass 3 | Saved/verified |
| 105 | Registry schema and lifecycle reference pass 4 | Saved/verified |
| 106 | API contract and template parity pass 5 | Saved/verified |
| 107 | Scheduled and indirect caller pass 6 | Saved/verified |
| 108 | Holistic hierarchy reconciliation and H-DEC-01 to 10 recommendations | Saved/verified |
| 109 | Bootstrap, diagnostics and Client Deck pass 7 | Saved/verified; PMS-DB-003 duplicate scope corrected |
| 110 | Consolidated field/API/consumer matrix | Saved/verified; updated with WBS-R-026 and lifecycle permission mapping |
| 111 | Regression, migration and rollback acceptance matrix | Saved/verified; tests not executed |
| 112 | Sub Task immediate-parent enforcement pass 8 | Saved/verified |

### 1.3 Decision state

- H-DEC-11 and H-DEC-12: owner-approved in Document 67.
- H-DEC-01 through H-DEC-10: technical recommendations documented under delegated PM authority in Document 108; incorporated into the working matrix.
- P0-D-04: owner-approved in Document 95. Per-Project Assignment + per-Module action grants are the target permission source. Project_Role is descriptive; Assigned_Role is legacy/deprecated and grants no target permission.
- Archive/restore permission mapping: use the existing owner-approved Can_Delete Boolean for reversible archive/restore actions; hard delete remains trusted global Administrator-only. Do not add new permission columns without owner approval.

## 2. Current hierarchy finding status

| Finding | Priority | Status |
|---|---|---|
| WBS-R-010 | P0 | Open — fixed-role/legacy authorization and lifecycle action mapping remain |
| WBS-R-011 | P0 | Open — Sub Task User_ID/active assignment identity not enforced by both UI templates |
| WBS-R-012 | P1 | Open — child/dependency write transaction split |
| WBS-R-013 | P1 | Design recommended — Sequence contract |
| WBS-R-014 | P1 | Design recommended — status catalogue/state rules |
| WBS-R-015 | P1 | Design recommended — date/duration/calendar contract |
| WBS-R-016 | P1 | Design recommended — weight/quantity/UOM contract |
| WBS-R-017 | P1 | Open — role-derived UI capability projections |
| WBS-R-018 | P1 | Open — legacy fixed-depth endpoint and compatibility disposition |
| WBS-R-019 | P1 | Open — WBS/Gantt calendar metadata mismatch |
| WBS-R-020 | P2 | Open — WBS diagnostic raw-row logging/hard-coded Project |
| WBS-R-021 | P2 | Design recommended — legacy Parent_WBS_ID classification |
| WBS-R-022 | P2 | Open — request schema ID/unknown-key validation |
| WBS-R-023 | P2 | Open — response schema coverage for hierarchy readers |
| WBS-R-024 | P2 | Open — schema audit blocked by fresh-initialization authority gate |
| WBS-R-025 | P2 | Open — schema audit explicit target not TEST-bound |
| WBS-R-026 | P1 | Open — Sub Task parent rule inconsistent across progress, Quality Acceptance, EVM and CPM |
| PMS-DB-003 | Existing | Open — diagnostic blank/duplicate ID weakness; extend with Project FK and archived-parent checks |
| PMS-REL-004 | Existing | Open — Quality Inspection/NCR execution-node support and linked ancestry parity |
| PMS-REL-005 | Existing | Open — Quality Acceptance Module ancestry match |
| PMS-REL-006 | Existing | Open — Progress Logs remain Activity-only |
| PMS-SCH-001 | Existing | Open — CPM summary/leaf semantics and legacy parent compatibility |

No P0 finding is resolved by documentation alone. No P1 finding is closed merely because a recommended design now exists.

## 3. What is complete versus what is not

### Complete for this static audit phase
- Current physical-to-canonical hierarchy mapping.
- Major hierarchy writers/readers and primary UI callers.
- Principal Quality, EVM, Progress, Workload, Procurement, Financial, registry and schedule references.
- Main archive/restore/delete paths and known cross-module reference fields.
- API allowlist and major request/response schema gaps.
- Both HTML template hierarchy payloads and their known differences.
- Static scheduled trigger/menu caller census.
- Fresh database initializer, bootstrap, schema audit and WBS diagnostic source review.
- Consolidated working matrix and positive/negative test design.

### Still incomplete
- Full field-by-field semantics for every hierarchy field and every dependent module field.
- Exhaustive indirect consumer mapping for all report/dashboard/export fields and any external integration.
- Complete canonical JSON schema and deterministic generator.
- Final canonical API request/response schemas and compatibility adapter specifications.
- Resolution/implementation design for all P0/P1 findings, especially WBS-R-010, WBS-R-011 and WBS-R-026.
- Final baseline archived-row and dependency snapshot policy implementation.
- Complete offline test implementation and execution.
- TEST environment isolation verification.
- Staged migration dry-run, quarantine, readback and rollback rehearsal.

## 4. Execution readiness decision

<badge color="danger">Not ready for execution</badge>

The work package has reached a strong static design and source-reconciliation stage, but not implementation readiness.

The blockers are:
1. WBS-R-010 and WBS-R-011 are P0 and unresolved in source.
2. WBS-R-026 shows multiple consumers do not enforce one canonical Sub Task parent invariant.
3. The authoritative JSON schema and generator are not complete.
4. TEST project/spreadsheet/deployment isolation has not been independently verified.
5. No test matrix case has been executed.
6. No migration dry-run or rollback rehearsal has been performed.

The documentation is now sufficient to plan the next controlled design/implementation phase, but not to authorize application changes or data migration.

## 5. Next activity — remain inside WP-01

The next work is not a new product module. It is the final specification closure for the hierarchy:
1. Translate the consolidated matrix into a field-by-field canonical dictionary with exact types, nullability, defaults, allowed values, ownership, immutability, retention and sensitivity.
2. Complete the one shared strict hierarchy resolver contract and map it to every writer/reader, including WBS-R-026.
3. Complete the P0-D-04 authorization mapping for Project, Module, Activity, Task and Sub Task create/edit/archive/restore/delete and UI capability projections.
4. Complete the exact request/response contracts for every hierarchy and dependent API.
5. Finalize the regression test implementation map and migration/rollback rehearsal checklist.
6. Reconcile all open P0/P1 findings into the global MR-001 to MR-025 roadmap.
7. Only then propose the separately approved TEST-isolation verification and controlled implementation plan.

No source implementation, schema generation, TEST write, migration, deployment, merge or production action is authorized by this checkpoint.

## 6. Holistic roadmap rule

This checkpoint is the current WP-01 status anchor. When this work package continues across a long conversation, reconcile the next findings and completed items against this document and Documents 110-112 before opening another major topic. Do not restart completed audit passes or mark a finding resolved without source/test evidence.
