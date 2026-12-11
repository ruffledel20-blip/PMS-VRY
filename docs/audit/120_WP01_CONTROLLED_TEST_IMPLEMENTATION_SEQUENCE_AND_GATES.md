# 120 — WP-01 Controlled TEST Implementation Sequence and Readiness Gates

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Basis:** Documents 110-119; holistic status Document 116  
**Status:** Implementation sequence drafted; no source change or TEST operation authorized/performed  
**Safety:** Planning only. No Apps Script runtime, spreadsheet, live data, TEST settings, triggers or production environment was accessed.

## 1. Current position

The static source census and principal hierarchy design package are now substantially complete:
- 16 root-level source/template files reviewed;
- 157 core hierarchy fields mapped in Document 114;
- principal cross-module reference fields mapped in Document 115;
- canonical consumer matrix in Document 110;
- regression/migration/rollback acceptance matrix in Document 111;
- strict hierarchy resolver contract in Document 117;
- P0-D-04 permission/action mapping in Document 118;
- canonical API request/response contract in Document 119.

This is sufficient to prepare a controlled implementation plan. It is **not** permission to modify application source or write to TEST. The P0 findings remain open until implementation and tests provide evidence.

## 2. Implementation principles

1. Implement foundational data and security contracts before changing UI behavior.
2. Use one authoritative JSON schema and deterministic generator; never manually maintain multiple competing header lists.
3. Use the same strict hierarchy resolver and permission resolver across every API and consumer.
4. Keep legacy physical table names and field aliases behind explicit adapters until migration is verified.
5. Preserve every ID, parent relationship, dependency, progress log, quality record, EVM evidence, baseline, audit entry and Change Set journal.
6. Prefer additive, reversible steps; no destructive table rename or global ID replacement.
7. Run offline tests before any spreadsheet integration.
8. Use only a verified, disposable/TEST environment for writes.
9. No production deployment, migration or data repair without separate explicit approval.

## 3. Proposed implementation sequence

### Phase 0 — Environment and source baseline verification
**Entry:** Explicit approval for read-only TEST verification.

- Confirm repository, branch and source commit.
- Identify TEST Apps Script project ID, TEST spreadsheet ID, TEST deployment ID and configured database binding.
- Confirm TEST and production are separate projects, spreadsheets, deployments and Script Properties.
- Inventory installed triggers and external libraries separately for TEST and production.
- Confirm backup/restore method and rollback owner.
- Do not read or mutate production data during this phase.

**Exit:** Signed-off TEST isolation record; if any identifier is missing or shared, stop.

### Phase 1 — Canonical JSON schema and generator
**Entry:** Full field dictionary for all 47 tables, including hierarchy and dependent references.

- Complete all 771 headers with type, required, nullable, default, enum, unique/FK, immutable, ownership, sensitivity, retention and migration semantics.
- Incorporate Documents 114/115 hierarchy field mappings.
- Add Project_Assignment_Permissions with P0-D-04 exact fields and unique key.
- Add canonical hierarchy tables Modules, Activities, Tasks, Sub_Tasks without colliding with legacy physical Tasks.
- Define controlled UOM catalogue and versioned schedule calendar contracts.
- Generate deterministic Apps Script manifest from JSON using offline built-in tooling.
- Test duplicate headers, duplicate keys, missing parents, invalid enums, unresolved references and deterministic output.

**Exit:** JSON is authoritative; generated manifest exactly matches expected table/header inventory; fresh initializer and schema audit validators pass in offline tests.

### Phase 2 — Identity and Project Assignment permission foundation
**Entry:** Phase 1 schema tests pass.

- Implement stable User_ID/session identity resolution.
- Build read-only identity and duplicate assignment diagnostics.
- Implement Project_Assignment_Permissions deny-by-default resolver (Document 118).
- Reconcile active assignments and permission rows; do not infer grants from Assigned_Role/Project_Role/Role_Permissions.
- Map Projects archive/restore to Projects.Can_Delete.
- Map WBS archive/restore to WBS_Schedule.Can_Delete.
- Restrict permanent hard delete to trusted global Administrator.
- Replace fixed-role and legacy module permission gates.

**Exit:** WBS-R-010 design and source paths implemented; all HIER-SEC tests pass; missing/duplicate/malformed permission data denies access.

### Phase 3 — Shared strict hierarchy resolver
**Entry:** Phase 2 permission resolver passes offline tests.

- Implement Document 117 typed node resolver.
- Enforce Module→Project, Activity→Module, Task→Activity, Sub Task→Task.
- Validate Project scope, unique IDs, archive state, denormalized ancestry and typed parent IDs.
- Quarantine invalid legacy direct-parent Sub Tasks.
- Adopt resolver in progress recalculation, Quality Acceptance, EVM, CPM, dependency, archive/restore, report and export paths.

**Exit:** WBS-R-026 closed by source/test evidence; all consumers classify the same fixtures identically.

### Phase 4 — Core hierarchy writer and transaction contracts
**Entry:** Phases 1-3 pass offline/contract tests.

- Implement canonical Module, Activity, Task and Sub Task request schemas.
- Enforce strict unknown-key rejection and typed update IDs.
- Implement Sequence, Status, Date, Duration, Weight, Quantity and UOM contracts (H-DEC-01 to H-DEC-10).
- Implement one coordinated Task/Sub Task + dependency transaction or change UI to explicit independent dependency action.
- Preserve before-images, lock, audit, readback and rollback.

**Exit:** WBS-R-012/013/014/015/016/022 pass; both API and data contracts stable.

### Phase 5 — Progress, Quality and EVM typed-node workflows
**Entry:** Core hierarchy resolver and API contracts pass.

- Implement H-DEC-11 typed lowest-node Progress submission and approval.
- Preserve legacy Activity Progress Logs.
- Implement H-DEC-12 exactly-one-node Quality Inspection/NCR and linked ancestry.
- Align Quality Acceptance and EVM Evidence typed node references.
- Fix WBS_ID/Module ancestry checks.
- Preserve independent approval and evidence immutability.

**Exit:** PMS-REL-004/005/006 and related HIER-PROG/HIER-QUAL/HIER-EVM tests pass.

### Phase 6 — CPM, dependencies, calendars and baselines
**Entry:** Typed hierarchy and progress/evidence workflows pass.

- Store typed predecessor/successor references.
- Separate summary nodes from executable leaf nodes.
- Apply one Project Calendar version consistently.
- Align WBS and Gantt calendar metadata.
- Preserve baseline calendar provenance and immutable snapshots.
- Apply the documented archived-row and inactive-dependency snapshot policy.
- Preserve Change Request and approval gates.

**Exit:** PMS-SCH-001, WBS-R-019 and all HIER-CPM tests pass.

### Phase 7 — UI migration and drawer framework
**Entry:** Backend contracts are stable in TEST.

- Build reusable button-triggered drawer/modal forms for Module, Activity, Task, Sub Task, Progress, Milestone, Deliverable and other applicable entry workflows.
- Update both index.html and Presentation.html shared workflows in the same release.
- Replace email-only Sub Task assignment with active User_ID selection.
- Use capability projections from Document 118.
- Keep backend authorization authoritative.
- Add inline validation, accessibility, keyboard/focus management and responsive layouts.

**Exit:** Both templates have payload/response parity; HIER-API and accessibility tests pass.

### Phase 8 — Diagnostics, reports, exports and compatibility adapters
**Entry:** Canonical APIs and UI pass.

- Complete read-only hierarchy diagnostics and TEST-only target guard.
- Add typed audit fields for new records while preserving historical Audit_Logs rows unchanged.
- Update reports, dashboards, Client Deck adapters, CSV exports and reference directories.
- Preserve Change Set domain restrictions and typed journal semantics.
- Version response schemas and preserve idempotent legacy responses during retention.
- Ensure backup/import remains distinct from canonical hierarchy migration.

**Exit:** WBS-R-020/021/023/024/025 and report/export/diagnostic acceptance tests pass.

### Phase 9 — Migration rehearsal and rollback
**Entry:** All prior phases pass in disposable TEST.

- Run read-only dry-run and row-level mapping report.
- Quarantine invalid IDs, ancestry, statuses, UOM, dates, weights and references.
- Apply staged copy to disposable spreadsheet.
- Compare IDs, parent links, dependencies, progress, Quality, EVM, baselines and audit history.
- Perform rollback and verify checksums/row counts.
- Repeat in verified TEST under controlled lock and checkpoint process.

**Exit:** Dry-run, apply, readback, rollback and post-migration regression all pass.

### Phase 10 — UAT and production readiness
**Entry:** TEST migration and all regression tests pass.

- Project Manager, Team Member, Quality, EVM, PMO and Administrator UAT.
- Security negative tests and separation-of-duties checks.
- Performance/concurrency and backup/recovery verification.
- Final go/no-go checklist and deployment package.
- Separate explicit production approval.

**Exit:** Production readiness accepted; deployment and migration remain separate authorized actions.

## 4. Dependency and parallelization rules

- Phases 1-3 are foundational and must be sequential.
- Phase 4 depends on Phase 3.
- Phase 5 and Phase 6 can overlap only after the canonical resolver and API contracts are stable; shared schema changes must be coordinated.
- Phase 7 should not begin before backend payloads and capability contracts are stable.
- Phase 8 can be prepared in parallel but not released before canonical API compatibility is proven.
- Phase 9 cannot start before all prior TEST features pass.
- Phase 10 is gated by Phase 9 and explicit user acceptance.

## 5. Stop conditions

Stop immediately if:
- TEST and production identifiers are missing, shared or ambiguous;
- a permission row is missing, duplicated or malformed;
- a hierarchy ID or parent relationship is ambiguous;
- any cross-module reference would be lost or silently rewritten;
- migration changes a primary ID or history unexpectedly;
- rollback cannot restore exact before-images;
- a required calendar/UOM/status mapping is unknown;
- a test fails without a documented safe disposition;
- any action would touch production without explicit approval.

## 6. Current readiness decision

<badge color="danger">Not ready to execute</badge>

The specification is sufficiently developed to prepare implementation tasks, but the following gates remain:
- full 771-field dictionary and authoritative JSON schema;
- verified TEST isolation;
- P0 resolver implementation and negative tests;
- strict hierarchy resolver implementation and cross-consumer tests;
- complete API contracts implemented;
- migration rehearsal and rollback.

No source code or TEST operation is authorized by this plan. The next permitted step, once explicitly approved, is read-only TEST environment verification—not application implementation or migration.

## 7. Continuity

Use this document as the implementation sequence baseline when WP-01 transitions from audit/design to controlled TEST work. Update it only with verified evidence, and do not skip prerequisite phases.

No application source edit, schema generation, spreadsheet write, migration, deployment, merge or production action was performed or authorized by this document.
