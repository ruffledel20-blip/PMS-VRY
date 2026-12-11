# 111 — Project and Execution Hierarchy Regression, Migration and Rollback Acceptance Matrix

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Basis:** Consolidated matrix Document 110; canonical API contract Document 119; shared strict resolver contract Document 117; permission resolver contract Document 118; owner decisions 67/95; delegated technical authority 68; technical recommendations 108  
**Status:** Test design only; not executed; WP-01 remains OPEN  
**Safety:** No source code, Apps Script runtime, spreadsheet, live rows, TEST data, Script Properties, triggers or deployment was changed or accessed.

## 1. Purpose

This document defines the positive/negative regression and migration-rehearsal acceptance criteria required before WP-01 can be considered ready for controlled TEST implementation.

All tests below are proposed test cases. None has been executed. Passing a static review or creating this test plan does not establish runtime correctness.

## 2. Test layers and execution order

1. **Pure/offline unit tests:** canonical ID mapping, validators, shared strict resolver (Document 117), parent resolution, progress calculation, status transitions, UOM conversion, calendar calculations, typed dependency graph and migration transforms.
2. **Mocked API contract tests:** request/response schemas, authorization resolver, transaction orchestration, idempotency and error contracts.
3. **Disposable spreadsheet integration tests:** real Sheets serialization, Date objects, Boolean storage, header order, row readback, locks, rollback and backup/restore.
4. **Verified TEST application tests:** both HTML templates, all pages, API calls, UI permissions, drawers, responsive behavior and end-to-end workflows.
5. **User acceptance:** project-manager, Team Member, Quality, EVM, PMO and Administrator scenarios.
6. **Production readiness:** only after TEST acceptance, independent backups, rollback rehearsal and explicit production approval.

No production test or live data repair is part of this plan.

## 3. Identity, table mapping and hierarchy tests

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-001 | Create one Project, Module, Activity, Task and Sub Task with unique IDs | All records resolve through the five-level chain |
| HIER-002 | Same text ID exists in two different entity tables | Typed references resolve only the specified entity; untyped references fail as ambiguous |
| HIER-003 | Blank primary ID in each hierarchy table | Reject/diagnose; no row is treated as valid |
| HIER-004 | Duplicate primary ID within each table, including archived row | Fail closed; no Map overwrite or arbitrary winner |
| HIER-005 | Project_ID missing or does not resolve to exactly one Project | Reject/diagnose |
| HIER-006 | Activity points to missing, archived or foreign-Project Module | Reject |
| HIER-007 | Task points to missing, archived or foreign-Project Activity | Reject |
| HIER-008 | Task's stored Module ancestry differs from Activity ancestry | Reject/quarantine |
| HIER-009 | Sub Task points to missing, archived or foreign-Project Task | Reject |
| HIER-010 | Sub Task Parent_Type/Parent_ID conflicts with Sub_Activity_ID | Reject/quarantine |
| HIER-011 | Sub Task has direct Module or Activity parent | Reject new write; quarantine legacy row; never show as valid canonical node |
| HIER-012 | Parent is archived while child is active | Reject/diagnose; restore parent only through governed workflow |
| HIER-013 | Canonical table/ID mapping is applied to current physical data | IDs and every cross-table reference remain unchanged |
| HIER-014 | Existing physical Tasks table is encountered during staging | Preserve it as legacy Sub_Tasks staging source; never overwrite target Tasks |
| HIER-015 | Reparent Task or Sub Task with dependent references | Reject unless every dependency and cross-module reference is safely updated in one governed transaction |
| HIER-PARENT-001 | New Sub Task with Task parent and matching ancestry | Accept |
| HIER-PARENT-002 | New Sub Task with Activity parent | Reject |
| HIER-PARENT-003 | New Sub Task with Module parent | Reject |
| HIER-PARENT-004 | Legacy Sub Task with direct Activity/Module parent is loaded | Flag invalid; do not present as valid canonical node |
| HIER-PARENT-005 | Invalid legacy row is processed by pure and transactional progress calculators | Both reject/quarantine consistently |
| HIER-PARENT-006 | Quality Acceptance targets invalid direct-parent Sub Task | Reject |
| HIER-PARENT-007 | EVM evidence targets invalid direct-parent Sub Task | Reject |
| HIER-PARENT-008 | CPM summary processes invalid direct-parent Sub Task | Exclude from valid CPM graph and return reconciliation issue |
| HIER-PARENT-009 | Archive/restore targets invalid direct-parent Sub Task | Block until ancestry is reconciled |
| HIER-PARENT-010 | Export includes invalid legacy row | Preserve source values but mark invalid/quarantined; never relabel as valid canonical Sub Task |

## 4. Sequence, weight, quantity, date and duration tests

### 4.1 Sequence — H-DEC-01
| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-SEQ-001 | Create sibling with no Sequence | Server assigns next integer sequence in increments of 10 |
| HIER-SEQ-002 | Submit fractional, negative, Boolean, object or invalid Sequence | Reject; never coerce to zero |
| HIER-SEQ-003 | Duplicate Sequence within same sibling set | Reject or controlled atomic reorder |
| HIER-SEQ-004 | Same Sequence under different parents | Allowed |
| HIER-SEQ-005 | Archive sibling then create another | Archived sequence remains reserved; new sibling receives next available value |
| HIER-SEQ-006 | Reorder multiple siblings concurrently | Lock prevents duplicate/interleaved order; readback matches complete intended order |
| HIER-SEQ-007 | Migrate Activity rows with no Sequence | Preserve captured source display order using deterministic staging order |
| HIER-SEQ-008 | Legacy Module/Task/Sub Task has duplicate/fractional Sequence | Dry-run reports; staged renumber preserves relative order and records mapping |

### 4.2 Weights — H-DEC-02
| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-WGT-001 | Approved Activity Weights with relative sibling weights that do not sum to 100 | Valid; normalized by positive sibling total |
| HIER-WGT-002 | Manual WBS Weights sibling set sums to 100.00 | Valid |
| HIER-WGT-003 | Manual sibling weights sum to 99.99 or 100.01 | Valid only within documented 0.01 tolerance |
| HIER-WGT-004 | Manual sibling weights sum outside tolerance | Reject; no automatic normalization |
| HIER-WGT-005 | Blank weight under a method requiring weights | Roll-up unavailable; do not treat blank as zero |
| HIER-WGT-006 | Explicit zero weight with missing child progress | Zero-weight child excluded from weighted denominator |
| HIER-WGT-007 | All sibling weights are zero | Roll-up unavailable; denominator must be positive |
| HIER-WGT-008 | Weight below 0 or above 100 | Reject |
| HIER-WGT-009 | Parent and child weights are each valid but independently scoped | Each level rolls up only its immediate children |

### 4.3 Quantity and units — H-DEC-03
| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-QTY-001 | Quantity method with positive target and zero actual | Valid; progress is 0 |
| HIER-QTY-002 | Quantity method with zero or blank target | Roll-up unavailable/reject write where required |
| HIER-QTY-003 | Fractional quantity within UOM precision | Valid |
| HIER-QTY-004 | Quantity exceeds target | Store full actual quantity; cap progress at 100%; flag overrun |
| HIER-QTY-005 | Same dimension, different convertible UOMs | Convert using versioned UOM catalogue and common base unit |
| HIER-QTY-006 | Mixed dimensions among siblings | Roll-up unavailable; do not add incomparable quantities |
| HIER-QTY-007 | Unknown or ambiguous legacy unit | Quarantine; no inference from description |
| HIER-QTY-008 | Boolean, NaN, Infinity, object or malformed numeric quantity | Reject |
| HIER-QTY-009 | Accepted Quantity method uses Activity, Task and Sub Task leaves | Each accepted quantity maps to exact typed node and ancestry |
| HIER-QTY-010 | Acceptance targets non-leaf node with active children | Reject |

### 4.4 Dates and duration — H-DEC-04/H-DEC-07
| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-DATE-001 | Valid real YYYY-MM-DD | Accept as date-only; no timezone shift |
| HIER-DATE-002 | Invalid calendar date or non-ISO format | Reject |
| HIER-DATE-003 | Start date after finish date | Reject |
| HIER-DATE-004 | One date in a pair is blank | Preserve as incomplete/unknown; do not invent date |
| HIER-DATE-005 | Same working-day start/finish | Duration = 1 working day |
| HIER-DATE-006 | Zero-duration marker | Duration = 0 and treated as zero-duration node |
| HIER-DATE-007 | Weekend/holiday and exception calendar | Duration follows assigned immutable calendar version |
| HIER-DATE-008 | Explicit duration disagrees with date-derived working duration | Reject or require explicit governed correction |
| HIER-DATE-009 | Calendar assignment changes after baseline | Existing baseline retains its captured calendar version/hash |
| HIER-DATE-010 | Negative lead and positive lag | Signed whole working-day behavior is consistent in CPM and calendar mapping |
| HIER-DATE-011 | Fractional duration or lag | Reject under current whole-working-day contract |
| HIER-DATE-012 | No assigned Project Calendar | No silent default; calendar-applied CPM/baseline operation is unavailable |

## 5. Progress method and roll-up tests

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-PROG-001 | Leaf Activity has no Tasks | Activity is lowest applicable reporting node |
| HIER-PROG-002 | Activity has Tasks but no Sub Tasks | Task is lowest applicable reporting node |
| HIER-PROG-003 | Task has Sub Tasks | Sub Task is lowest applicable reporting node |
| HIER-PROG-004 | Team Member submits to a parent with active child work | Reject |
| HIER-PROG-005 | Team Member submits to valid leaf with active Project Assignment | Accept through approved submission path |
| HIER-PROG-006 | User has no active Project Assignment | Deny |
| HIER-PROG-007 | Submission alone attempts to complete node | Submission does not force completion |
| HIER-PROG-008 | Approved leaf progress changes | Recalculate immediate parent and ancestors only |
| HIER-PROG-009 | Parent and descendant both have reported values | Parent derived value does not double-count descendant input |
| HIER-PROG-010 | Missing weight/target/unit/calendar prerequisite | Explicit unavailable result; no fallback method |
| HIER-PROG-011 | Change Progress_Method | Preserve Reported_* inputs; recalculate derived values only; audit reason |
| HIER-PROG-012 | Legacy Activity Progress Log | Remains readable and attributable; no reinterpretation as Task/Sub Task |
| HIER-PROG-013 | Accepted Quantity method with typed Quality Acceptance | Accepted quantity keyed by node type and ID |
| HIER-PROG-014 | Concurrent child progress update and parent roll-up | Lock/transaction produces a consistent result or safe retry |
| HIER-PROG-015 | Roll-up write fails after one or more updates | Restore all before-images and audit state; no partial Project progress |
| HIER-PROG-016 | Legacy direct-parent Sub Task reaches transactional recalculator | Reject/quarantine exactly as pure calculator does (WBS-R-026) |

## 6. Status and identity tests

### 6.1 Status — H-DEC-06
| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-STAT-001 | New execution record omits Status | Canonical default Not Started |
| HIER-STAT-002 | Valid status key | Accept |
| HIER-STAT-003 | Unknown status or UI display label submitted as wrong key | Reject |
| HIER-STAT-004 | Legacy Activity Closed row read | Preserve/display as legacy Closed |
| HIER-STAT-005 | New Activity/Task/Sub Task attempts Closed | Reject |
| HIER-STAT-006 | Completed node has progress below 100% | Reject or require governed manual completion override |
| HIER-STAT-007 | Parent marked Completed while required child incomplete | Reject/derive parent state from children |
| HIER-STAT-008 | Reopen Completed node | Require authorized reopen action, reason and audit |
| HIER-STAT-009 | Archive flag changes | Does not silently change workflow Status |

### 6.2 Sub Task assignee identity — WBS-R-011
| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-ID-001 | Valid User_ID and matching email; active account and Project Assignment | Accept |
| HIER-ID-002 | User_ID populated; email blank | Resolve by User_ID; email display may be refreshed from user directory |
| HIER-ID-003 | User_ID blank; email uniquely resolves one active user and assignment | Legacy fallback allowed and User_ID persisted |
| HIER-ID-004 | User_ID and email resolve to different users | Reject/quarantine |
| HIER-ID-005 | Duplicate active user email or duplicate active Project Assignment | Deny |
| HIER-ID-006 | Inactive user or inactive/revoked Project Assignment | Deny |
| HIER-ID-007 | Email-only UI payload from either template | Updated UI must resolve stable User_ID before save |
| HIER-ID-008 | Employee_ID is supplied where User_ID is required | Reject; no namespace substitution |

## 7. Quality and EVM tests

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-QUAL-001 | Inspection targets Activity | Accept with exact ancestry |
| HIER-QUAL-002 | Inspection targets Task | Accept with exact ancestry |
| HIER-QUAL-003 | Inspection targets Sub Task | Accept with exact ancestry |
| HIER-QUAL-004 | Inspection supplies more than one execution node | Reject |
| HIER-QUAL-005 | NCR targets same node as linked Inspection | Accept |
| HIER-QUAL-006 | NCR targets different node or ancestry than linked Inspection | Reject |
| HIER-QUAL-007 | NCR has foreign Project, archived node or missing parent | Reject |
| HIER-QUAL-008 | Quality Action links to NCR | Preserve existing NCR workflow and owner identity |
| HIER-QUAL-009 | Quality Action owner attempts own verification | Reject (PMS-QUAL-001) |
| HIER-QUAL-010 | Quality Acceptance WBS_ID differs from execution node Module | Reject (PMS-REL-005) |
| HIER-QUAL-011 | Quantity acceptance targets Activity/Task with active child work | Reject |
| HIER-QUAL-012 | Quality Acceptance targets Sub Task whose Parent_Type is Activity or Module | Reject (WBS-R-026) |
| HIER-EVM-001 | EVM evidence targets Activity, Task or Sub Task with correct ancestry | Accept |
| HIER-EVM-002 | EVM evidence uses wrong table-aware Task/Sub Task ID field | Reject |
| HIER-EVM-003 | Source Acceptance is missing, rejected, wrong Project or wrong node | Reject |
| HIER-EVM-004 | Evidence uses archived node or stale baseline revision | Reject |
| HIER-EVM-005 | EVM and Quality exports preserve canonical node type/ID and source provenance | Exact round-trip |
| HIER-EVM-006 | EVM evidence targets Sub Task whose Parent_Type is Activity or Module | Reject (WBS-R-026) |

## 8. Dependency, CPM, baseline and calendar tests

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-CPM-001 | Activity predecessor link | Typed Activity dependency resolves |
| HIER-CPM-002 | Task/Sub Task dependency | Typed node references resolve without global ID guessing |
| HIER-CPM-003 | Duplicate ID across Activity/Task/Sub Task | Ambiguous legacy reference fails closed |
| HIER-CPM-004 | Self-dependency | Reject |
| HIER-CPM-005 | Circular dependency | Reject |
| HIER-CPM-006 | Duplicate active dependency | Reject |
| HIER-CPM-007 | Invalid legacy direct-parent Sub Task | Quarantine; CPM and progress do not treat it as a valid canonical node |
| HIER-CPM-008 | Parent/child summary node and executable leaf | CPM schedule calculation uses agreed summary/leaf model |
| HIER-CPM-009 | Dependency lead/lag | Signed whole working days handled consistently |
| HIER-CPM-010 | Baseline capture | Consecutive revision, immutable snapshot, calendar provenance and approved Change Request gate preserved |
| HIER-CPM-011 | Archived hierarchy row in baseline | Preserve archive state under recommended full snapshot contract; exclude from active CPM |
| HIER-CPM-012 | Inactive dependency in baseline | Preserve relationship and inactive state in snapshot; exclude from active CPM |
| HIER-CPM-013 | WBS reader versus Gantt calendar metadata | Both explicitly report whether calendar was applied |
| HIER-CPM-014 | Calendar version changes after baseline | Baseline retains original immutable calendar version/hash |
| HIER-CPM-015 | Invalid direct-parent Sub Task appears in CPM input | Exclude from valid CPM graph and surface reconciliation issue (WBS-R-026) |

## 9. Authorization, archive, restore and hard-delete tests

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-SEC-001 | User has WBS_Schedule.view only | Read permitted; writes denied |
| HIER-SEC-002 | User has create but not edit | Create permitted; update denied |
| HIER-SEC-003 | User has edit but not Can_Delete | Ordinary edit permitted; archive and restore denied |
| HIER-SEC-004 | User has Can_Delete for the selected Project module | Reversible archive and restore permitted; hard delete remains Administrator-only |
| HIER-SEC-005 | Missing permission row or duplicate permission rows | Deny |
| HIER-SEC-006 | Inactive/revoked Project Assignment | Deny all ordinary Project actions |
| HIER-SEC-007 | Project_Role or Assigned_Role says Administrator but no trusted global admin | No global bypass |
| HIER-SEC-008 | Trusted global Administrator | Only documented narrow global bypass applies |
| HIER-SEC-009 | Archive Module with active descendants or references | Reject |
| HIER-SEC-010 | Archive Activity with active Task/Sub Task or references | Reject |
| HIER-SEC-011 | Archive Task with active Sub Tasks or references | Reject |
| HIER-SEC-012 | Archive Sub Task with active dependency/evidence references | Reject |
| HIER-SEC-013 | Restore with missing/archived/foreign parent | Reject |
| HIER-SEC-014 | Non-Administrator attempts hard delete, even with Can_Delete | Deny; Can_Delete authorizes reversible archive/restore only |
| HIER-SEC-017 | Trusted Administrator attempts hard delete with current or historical references | Reject; Administrator status does not bypass reference-integrity safeguards |
| HIER-SEC-015 | archiveFlag is string/object/number rather than Boolean | Reject (PMS-DATA-020) |
| HIER-SEC-016 | Rollback after archive/delete failure | Restore exact before-image and audit evidence; verify readback |

## 10. API, UI, report, export and import tests

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-API-001 | Optional update ID is valid string | Accept |
| HIER-API-002 | Optional update ID is object/array/Boolean | Reject |
| HIER-API-003 | Unknown key submitted to canonical endpoint | Reject |
| HIER-API-004 | Legacy payload uses supported adapter alias | Convert explicitly; record canonical result |
| HIER-API-005 | Response omits required hierarchy container/metadata | Contract test fails |
| HIER-API-006 | index.html and Presentation.html create/update payloads | Exact parity for shared features |
| HIER-API-007 | Child + dependency combined form save | One coordinated transaction or explicit separate dependency action; no misleading partial-success message |
| HIER-API-008 | Drawer form required fields invalid | Inline validation; no server write |
| HIER-API-009 | Keyboard-only and screen-reader use of drawer | Focus trap, labels, error association, return focus and escape behavior |
| HIER-API-010 | Project Overview composite response | Each section independently authorized; no broad response leakage |
| HIER-API-011 | Client Deck summary | Module/Activity-only scope remains; no unauthorized child detail |
| HIER-API-012 | Schedule/Quality/EVM CSV export | Canonical record type, stable IDs, ancestry, schema version and provenance |
| HIER-API-013 | CSV values begin with formula-triggering characters | Safe formula-injection handling |
| HIER-API-014 | Backup copy restore rehearsal | Exact tab/header/row recovery verified |
| HIER-API-015 | Generic database import with invalid hierarchy links | Import is not accepted as canonical migration; semantic dry-run blocks invalid records |
| HIER-API-016 | Canonical migration export/import round-trip | IDs, relationships, dependencies, evidence and audit history preserved |
| HIER-AUD-001 | New hierarchy audit event is written | Project_ID, Entity_Type, Entity_ID, typed ancestry, Actor_User_ID, action, timestamp and reason are present |
| HIER-AUD-002 | Historical Audit_Logs row cannot be uniquely typed | Preserve exact historical row and JSON; do not guess or rewrite IDs |
| HIER-CS-001 | Change Set operation targets a current supported domain | Domain resolves to exact table/ID mapping; Project and revision checks pass |
| HIER-CS-002 | Change Set attempts Task/Sub Task domain before explicit support | Reject; current Change Set domain map does not include those entities |
| HIER-CS-003 | Change Set operation replay/rollback | Preserve Operations_JSON, before-image hash, audit and rollback evidence exactly |
| HIER-DECK-001 | Client presentation selected WBS values migrate | Every Selected_WBS_JSON ID resolves to canonical Module_ID; deck snapshot remains unchanged |
| HIER-LEDGER-001 | Idempotent API response is replayed across schema transition | Preserve stored legacy response during retention; new request contracts are versioned |

## 11. Diagnostics, setup and trigger tests

| Test ID | Scenario | Expected result |
|---|---|---|
| HIER-DIAG-001 | Draft manifest used for read-only schema audit | Structural audit can run without enabling fresh initialization (WBS-R-024) |
| HIER-DIAG-002 | Audit target is not configured TEST spreadsheet | Refuse (WBS-R-025) |
| HIER-DIAG-003 | Duplicate/blank IDs, missing Project and archived parent | Fail-closed diagnostics (PMS-DB-003) |
| HIER-DIAG-004 | WBS diagnostic logs a full row | Test fails; only redacted allowlisted data may be logged (WBS-R-020) |
| HIER-DIAG-005 | Fresh initializer uses non-authoritative manifest | Refuse initialization |
| HIER-DIAG-006 | Fresh schema has legacy Role_Permissions but no Project grants | Ordinary users remain deny-by-default under P0-D-04 |
| HIER-DIAG-007 | PMO digest trigger runs | Read-only aggregation and notification only; no hierarchy write |
| HIER-DIAG-008 | Trigger UID is missing/unrecognized | Scheduled dispatch refused |
| HIER-DIAG-009 | Actual TEST and production trigger inventories | Separately inventoried under approved readiness process; never infer from source code alone |

## 12. Migration dry-run and rollback acceptance

A migration dry-run must be read-only and produce a row-level reconciliation report before any target write.

### 12.1 Required dry-run output
- Source and target table names and exact ordered headers.
- Source/target row counts by entity and archive state.
- ID mapping for every row, with exact old and canonical ID fields.
- Duplicate/blank ID report, including cross-table collisions.
- Missing Project and parent references.
- Inconsistent denormalized ancestry and invalid direct-parent Sub Tasks.
- Sequence anomalies and proposed stable ordering.
- Invalid status keys and legacy aliases.
- Date parsing/chronology and duration/calendar mismatches.
- Missing/invalid weights, quantities and UOM conversions.
- Dependency ambiguity, cycles, missing nodes and inactive relationships.
- Quality Inspection/NCR/Acceptance/EVM cross-reference parity.
- Progress log legacy Activity scope and child-node migration status.
- Every module-level and execution-level foreign-key reference.
- Before/after record counts and checksums by table.
- Quarantine list with reason and required operator decision.
- Explicit list of records that would be changed, preserved, skipped or quarantined.

### 12.2 Apply and rollback gates
1. Dry-run report reviewed and accepted.
2. Disposable spreadsheet rehearsal passes.
3. Full backup and restore rehearsal passes.
4. TEST environment isolation verified.
5. Migration runs under lock in controlled batches with checkpoint and audit.
6. Every table and reference is read back and reconciled.
7. Any failed row/reference causes controlled stop; no silent partial success.
8. Rollback restores exact before-images, source/target names and audit/journal state.
9. Post-rollback checksums and row counts match the pre-migration snapshot.
10. No production execution without separate explicit approval.

## 13. Exit criteria

The test design is complete only when:
- every acceptance case is mapped to a named test implementation or manual UAT script;
- expected results are machine-verifiable where possible;
- negative tests prove the server rejects invalid input, not merely that the UI hides controls;
- both HTML templates are covered;
- each P0/P1 finding has one or more direct acceptance tests, including WBS-R-026 cross-consumer parent enforcement;
- migration dry-run and rollback have a reproducible disposable-spreadsheet procedure.

The tests remain **NOT RUN**. WP-01 remains **OPEN** until source mapping, schema decisions, P0 remediation design, TEST isolation and the complete test implementation plan are ready.

**No test, source modification, database migration, spreadsheet write, Apps Script execution, deployment, production access or branch merge was performed or authorized by this document.**
