# 138 — WP-01 Backup, Import, Dependency, Lifecycle and Change-Set Migration Consumer Reconciliation

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Sources:** `Code.gs`, `Database.gs`, `ChangeSet.gs`, `DatabaseSchemaManifest.gs`, `Security.gs`  
**Related documents:** 31, 65, 78, 90, 103, 110, 115, 126, 135–137  
**Review type:** Read-only static source reconciliation  
**Status:** WP-01 remains OPEN

## 1. Purpose

This pass closes another portion of the hierarchy consumer census by tracing dependency writes, archive/delete safety, Change Set reference guards, full-database backup/import and rollback. It consolidates existing requirements rather than creating duplicate findings.

## 2. Dependency writer — typed IDs are resolved against current storage

Reviewed `apiSaveExecutionDependency` in `Code.gs`.

- The endpoint checks create/edit access before resolving node identifiers, then resolves predecessor and successor within the selected Project using the current execution-node resolver.
- It rejects self-links, cycles, duplicate active pairs, and links managed by a different workflow.
- The hierarchy editor manages one primary predecessor for a child while preserving separately managed relationships.
- It uses a ScriptLock, before-images, audit records and compensating rollback.
- Activity successors are deliberately managed by the Activity schedule editor; this endpoint handles execution hierarchy children.

**Migration contract:** replace current table/ID resolution with the canonical typed-node resolver. Persist typed predecessor/successor identity (node type + canonical ID) or an equivalent globally unambiguous key; never infer entity type from a bare ID after table names change. Preserve Project scoping, cycle detection, relationship type, lag/lead, inactive history, dedicated Activity workflow, lock, audit and rollback. CPM must continue to distinguish summary nodes from executable leaf nodes under PMS-SCH-001.

**Authorization contract:** current endpoint uses legacy `Dependencies` create/edit capabilities. The approved Document 95 model maps hierarchy scheduling operations to the Project-scoped canonical `WBS_Schedule` action grants. Do not leave a hidden second permission namespace after migration; retain only separately approved special controls.

No new dependency finding is raised. The separate child-save/dependency-save transaction is already documented in Document 103 and Document 135.

## 3. Archive, restore and hard-delete safety

Document 65 remains the detailed source trace and is reaffirmed by this pass.

- Module and Activity archive paths check active descendants and cross-module references.
- Task archive checks active Sub-Tasks and references from Progress, Quality, EVM, Unified Actions and active dependencies.
- Restore re-resolves parent ancestry and refuses missing, archived or inconsistent parents.
- Hard-delete paths reuse Change Set cross-module reference guards and recalculate progress with compensation.
- Archive endpoints currently accept non-Boolean truthy values; string `"false"` can take the archive branch. This is already recorded as **PMS-DATA-020**.

**Migration contract:** preserve all child/reference checks and table-aware legacy field mappings. Canonical restore must derive ancestry from the parent chain and compare any retained legacy aliases before changing state. Archive and restore must use their distinct approved capabilities, not ordinary Edit. Hard delete remains separately guarded. Require strict Boolean archive input and preserve audit/readback/rollback.

## 4. Change Set adapter — physical table and foreign-key census

Reviewed `ChangeSet.gs`.

Current domain bindings include:
- `scope` → `Main_WBS` / `Main_WBS_ID`
- `schedule` → `Activities_Schedule` / `Activity_ID`
- `quality` → `Quality_Inspection` / `Inspection_ID`
- Other domains include Financial Monitoring, Team Workload, Risks and Document Register.

The Module delete preflight checks references across Activities, Tasks, Sub-Tasks, Progress, Weekly Reports, Deliverables, Milestones, Financial, Procurement, Workload, Risks, Permits, Issues, Repository, Approvals, Quality, EVM and Unified Actions. Activity delete preflight checks dependencies, Task/Sub-Task rows, Progress, EVM, Quality and Unified Actions. Missing or foreign Project ownership of a matching reference blocks deletion rather than being ignored.

Change Sets are revision-bound, approval-gated, allowlist-only updates; generic create is disabled. Dedicated create/workflow endpoints retain validation. Journal reconciliation verifies snapshots, audit evidence and disposition.

**Migration contract:** update domain table bindings, reference lists, ID fields, Project ownership validation and deletion guards in the same release as the canonical storage migration. Add explicit Task and Sub-Task delete/reference semantics to the canonical map; do not assume the existing `schedule` domain (Activity-only) automatically covers all execution levels. Preserve revision, baseline, approval, journal, fingerprint, lock, before-image, audit and rollback contracts. Reconcile Change Set Journal import/restore policy with its dependent Change Request, Approval and audit records before allowing cross-environment transfer.

This is an implementation acceptance requirement already reflected in Documents 135 and 65; no duplicate finding is raised.

## 5. Backup and full database import — safety and migration implications

Reviewed `apiCreateDatabaseBackupCopy`, `apiCreateDatabaseTemplateCopy`, `assertDatabaseImportCoverage_`, `sanitizeImportedSheetRows_` and `apiImportDatabaseFromGoogleSheet`.

### Backup
- Requires database-transfer Administrator authorization and a ScriptLock.
- Copies the configured master spreadsheet and writes a Database export audit event.
- If audit fails, attempts to trash the new copy and remove failed audit evidence.

### Template
- Creates a new spreadsheet containing configured database headers, plus PMO Escalations, PMO Snapshots and Client Presentations headers where present.
- It is a header template, not a canonical migration package.

### Import
- Authorizes before opening the source and again inside the lock.
- Accepts a caller-supplied source spreadsheet ID, rejects source=target, and uses the main database resolver for its destination.
- Requires populated source/target tabs to exist on both sides and exact ordered header equality.
- Captures source update time before/after planning to detect source changes during plan capture.
- Sanitizes imported strings that could be interpreted as formulas.
- Creates a pre-import backup, snapshots destination values/formulas, replaces configured destination tab contents, and rolls back snapshots on failure.
- Excludes API Request Ledger from ordinary import; separately validates/snapshots it and invalidates completed replay responses after successful import.
- Imports Change_Set_Journal with the configured data tables.

**Existing safety findings remain:** PMS-DATA-001 and PMS-DATA-002 record missing independent TEST-only guards for reset/import; WBS-R-027 records the main resolver's missing immutable environment target check. Do not test these endpoints until TEST project identity, spreadsheet identity and fail-closed target guard are independently verified.

**Important semantic limitation:** exact header equality is a structural compatibility check, not semantic validation. It does not prove that row identities, foreign keys, typed hierarchy ancestry, unique keys, status/date/quantity contracts, assignment identity, cross-table references or canonical entity meaning are valid. A header-matching source can still contain semantically incompatible hierarchy data.

### Canonical migration package requirement

The future hierarchy migration must not use this generic whole-database import as its transformation engine. Build a versioned, deterministic migration package with:
1. Source and target schema/version fingerprints.
2. Explicit physical-table + field + entity-type mappings.
3. Stable legacy-ID → canonical-ID crosswalks.
4. Parent/child and cross-module foreign-key remapping.
5. Preflight counts, duplicate/orphan/conflict reports and quarantined records.
6. Preserved historical/audit/snapshot records and immutable provenance.
7. Dry-run report and approval checkpoint.
8. Transactional staged writes with read-back verification and a tested compensation/restore plan.
9. Post-migration reconciliation totals and zero-unexplained-difference acceptance.
10. Explicit TEST-only target identity, environment marker and deny-list enforcement before any read or write.

The generic import may remain a separately controlled complete-database transfer facility after its own security and semantic-validation remediation; it must not silently substitute for a hierarchy-aware schema migration.

## 6. Environment, audit and identity constraints

- Backup and import target selection depends on the shared main database resolver; WBS-R-027 must be resolved before any live transfer or migration.
- Import source selection requires explicit source authorization and environment transfer policy. Source ID syntax and source≠target are not sufficient to prove that a source is an approved TEST migration input.
- Preserve audit event identity, stable actor User_ID migration, API ledger idempotency invalidation, Change Set Journal consistency and immutable historical snapshot semantics.
- Never copy Production credentials or live Production data into TEST.
- Keep backup copies protected and retention/restore access controlled; a successful Drive copy alone is not a verified restore drill.

## 7. Finding disposition

No new finding is raised. The following existing items cover the material issues:
- **PMS-DATA-001 / PMS-DATA-002:** TEST-only reset/import destination guards.
- **WBS-R-027:** environment-specific database target resolver.
- **PMS-DATA-020:** strict Boolean archive/restore input.
- **PMS-SCH-001:** summary-node vs executable-leaf schedule semantics.
- **PMS-SEC / PMS-DATA findings in Documents 65, 126 and 131:** identity, permissions and transfer controls.
- **Documents 103, 135 and 137:** child/dependency transaction, Change Set mappings, and reporting/export consumer migration.

## 8. WP-01 closure status and safety

This pass expands the source-backed migration consumer map. WP-01 is not complete. Outstanding closure items include:
- All 771 manifest headers assigned complete semantic contracts and authoritative ownership.
- Full writer/reader/API/UI/import/export/trigger/Change Set/backup/restore consumer matrix with no unclassified references.
- Canonical JSON schema and deterministic offline generator.
- Approved decision-register reconciliation (H-DEC-01 through H-DEC-12 and all related decisions).
- Verified TEST Apps Script identity, spreadsheet binding, environment marker and fail-closed target guard.
- Offline contract, identity, permission, hierarchy, import, migration, rollback and regression tests.
- Controlled TEST-only migration rehearsal with backup restore and zero-unexplained-difference reconciliation.
- Explicit WP-01 acceptance review before proceeding to another major workstream.

Static source inspection only. No source code, spreadsheet data, Script Properties, triggers, Apps Script functions, backups, imports, resets, archives, restores, deletions, deployments or Production resources were changed or executed.
