# 116 — WP-01 Field Dictionary and Cross-Module Contract Progress Checkpoint

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Current consolidated matrix:** Document 110  
**Current regression/migration acceptance matrix:** Document 111  
**Latest enforcement finding:** Document 112  
**Core field dictionary:** Document 114  
**Cross-module reference dictionary:** Document 115
**Shared hierarchy resolver contract:** Document 117
**P0-D-04 permission resolver contract:** Document 118
**Canonical API contract:** Document 119
**Controlled TEST implementation sequence:** Document 120  
**Status:** Core and reference field dictionaries drafted; WP-01 remains OPEN; no execution readiness  
**Safety:** Documentation-only checkpoint. No live spreadsheet, application runtime, Script Property, trigger, deployment, TEST or production setting was accessed or changed.

## 1. Progress since Document 113

Completed:
- Expanded the core hierarchy dictionary from grouped descriptions to a field-by-field draft covering 157 headers across Projects, Modules, Activities, Tasks and Sub Tasks (Document 114).
- Mapped hierarchy reference fields and target typed-node contracts across Schedule Dependencies, Progress, Quality Inspections/NCR/Acceptance, EVM Evidence, Unified Actions, Project Baselines, Module-level registries, Audit_Logs, Change Set JSON, Client Presentation snapshots and API idempotency responses (Document 115).
- Reconciled the Sub Task parent invariant across the transactional progress recalculator, Quality Acceptance, EVM, CPM, pure progress calculator, API writer and both templates; added WBS-R-026.
- Defined a shared strict execution-hierarchy resolver contract and consumer adoption map (Document 117); implementation remains outstanding.
- Defined the P0-D-04 hierarchy permission/action mapping, including Can_Delete for reversible archive/restore and Administrator-only hard delete (Document 118); implementation remains outstanding.
- Defined canonical hierarchy mutation, dependency, read, Progress, Quality, EVM and lifecycle API contracts, including strict request/response schemas and legacy adapters (Document 119); implementation remains outstanding.
- Prepared the phased controlled TEST implementation sequence and entry/exit gates (Document 120); no source or TEST operation is authorized/performed.
- Aligned archive/restore action mapping with the owner-approved seven-field permission matrix: reversible archive/restore uses Can_Delete for the relevant Project module; permanent hard delete remains trusted global Administrator-only.
- Expanded the regression matrix with WBS-R-026 parent-consistency tests, Can_Delete lifecycle permission tests, and audit/Change Set/Client Deck/API ledger JSON-reference tests.

All new documents and updates were saved to the audit branch and fetched back for verification. No application source was modified.

## 2. Current source and documentation status

| Area | Status |
|---|---|
| Static scan of all 16 root-level application source/template files | Complete for current branch |
| Core hierarchy physical-to-canonical mapping | Drafted |
| Core hierarchy field-by-field dictionary | Drafted (157 fields) |
| Cross-module hierarchy reference dictionary | Drafted for principal dependent tables/fields |
| Shared strict hierarchy resolver contract | Drafted; not implemented or tested |
| P0-D-04 hierarchy permission resolver contract | Drafted; not implemented or tested |
| Canonical hierarchy API request/response contract | Drafted; not implemented or tested |
| Controlled TEST implementation sequence and gates | Drafted; TEST isolation and execution authorization outstanding |
| API allowlist and request/response gaps | Mapped |
| Both HTML template payload parity | Mapped for shared hierarchy workflows |
| Archive/restore/delete and Can_Delete mapping | Target recommendation documented |
| Quality/EVM/Progress typed-node contracts | Drafted |
| Scheduled trigger and Client Deck consumers | Mapped |
| Regression and migration acceptance matrix | Drafted, not executed |
| Full 771-header dictionary | Incomplete |
| Authoritative canonical JSON schema/generator | Not created |
| Shared strict hierarchy resolver implementation | Not implemented |
| TEST environment isolation | Not verified |
| Migration dry-run and rollback rehearsal | Not executed |

## 3. Current priority blockers

| Finding | Priority | Why it blocks progress |
|---|---|---|
| WBS-R-010 | P0 | Current hierarchy and lifecycle authorization still use fixed-role/legacy action checks; Project archive uses Projects.edit instead of Can_Delete; target resolver not implemented |
| WBS-R-011 | P0 | Sub Task assignment does not resolve User_ID + active Project Assignment; both templates submit email only |
| WBS-R-026 | P1 | Different consumers accept/reject invalid direct-parent Sub Tasks inconsistently |
| WBS-R-012 | P1 | Child record and dependency are separate transactions |
| WBS-R-017 | P1 | UI capability projections still role-derived |
| WBS-R-019 | P1 | WBS/Gantt calendar metadata differs |
| WBS-R-022/023 | P2 | Request and response API contracts incomplete |
| WBS-R-024/025 | P2 | Read-only schema audit gate and TEST target guard incomplete |
| PMS-DB-003 | Existing | Hierarchy diagnostic completeness gap |
| PMS-REL-004/005/006 | Existing | Quality/Progress typed-node and ancestry gaps |
| PMS-SCH-001 | Existing | CPM summary/leaf and parent consistency |

## 4. H-DEC and permission state

- H-DEC-11 and H-DEC-12 remain owner-approved (Document 67).
- H-DEC-01 to H-DEC-10 have delegated PM technical recommendations in Document 108 and are reflected in Documents 110, 114 and 115.
- P0-D-04 remains owner-approved (Document 95): Project_Assignment_Permissions is the ordinary Project permission source; Project_Role descriptive; Assigned_Role legacy/deprecated and grants no target permission.
- Reversible archive/restore is mapped to Can_Delete for the relevant Project module. Hard delete is not granted by Can_Delete and remains trusted Administrator-only. No new permission Boolean has been added.

## 5. What remains before WP-01 can close

1. Complete the exact field semantics for all dependent table fields that participate in hierarchy-linked workflows; the current cross-module dictionary maps reference fields but is not a full dictionary for every dependent table.
2. Reconcile the 157 core fields and dependent references with the full 771-header inventory.
3. Finalize the canonical JSON schema, type/nullable/default/enum/FK/unique/immutable/retention/sensitivity definitions and deterministic generator tests.
4. Specify one shared strict hierarchy resolver and its adoption by all progress, Quality, EVM, CPM, archive/restore, dependency, report and export consumers.
5. Finalize every API request/response schema and both-template UI payload/response parity.
6. Resolve all P0/P1 findings in the approved implementation plan.
7. Complete offline test implementation mapping and execute the pure unit/contract test suite.
8. Independently verify TEST Apps Script project, spreadsheet, deployment, credentials, trigger inventory and isolation.
9. Complete a disposable-spreadsheet migration dry-run, quarantine report, readback reconciliation and rollback rehearsal.
10. Close WP-01 only after all callers are mapped, no P0 remains unresolved in the approved design, and TEST isolation and regression readiness are proven.

## 6. Execution readiness

<badge color="danger">Not ready for execution</badge>

The audit/design package is materially more complete, but no application implementation or migration should begin yet. The P0 authorization and assignment identity issues, shared parent validation, authoritative schema, TEST isolation and regression gates remain open.

Continue within WP-01. Do not open the next major product workstream or treat the field dictionary drafts as approved schema until the closure criteria are met.

## 7. Holistic continuity rule

Use this checkpoint together with Documents 110-115 as the current WP-01 working baseline. Future continuation must update this status and avoid repeating completed source passes. Findings may only be closed with verified source and test evidence.

No application source edit, schema generation, migration, live-data repair, TEST write, deployment, merge or production action was performed or authorized by this checkpoint.
