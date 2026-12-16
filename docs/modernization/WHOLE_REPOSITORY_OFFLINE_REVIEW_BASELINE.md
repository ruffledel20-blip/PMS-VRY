# Whole-Repository Offline Review — Baseline and Consolidated Findings

**Review date:** 2026-12-17  
**Repository:** https://github.com/ruffledel20-blip/PMS-VRY  
**Authoritative branch:** `modernization/control-baseline`  
**Branch checkpoint before this report:** `0615113a5594ab47f3ac2bf41200e283c74a6dfc`  
**Review mode:** read-only source/control review; documentation inventory correction only  
**Status:** Consolidated baseline established; coordinated correction batches not yet applied.

## 1. Review boundary

This pass re-established the live branch hierarchy, inventoried the complete authoritative tree, read the required continuation/control documents, reconciled the programme registers, inspected the Core Execution modules and tests, and revalidated selected high-risk paths in the application source.

No Apps Script function was invoked. No spreadsheet, Script Property, trigger, email, external service, TEST/DEVELOP/Production resource, migration, deployment or live data was accessed or changed. The user-reported 123/123 test result was not independently rerun in this review.

The repository includes the uploaded sample workbook. Its binary contents could not be independently reopened through the connected GitHub text-file interface in this pass. Existing workbook-derived analysis remains recorded in the permission audit documents and is treated as prior evidence, not as a new workbook inspection.

## 2. Branch and repository baseline

The repository default branch is `main`; it is not the authoritative modernization branch. The live branch inventory contains three branches:

| Branch | Latest commit | Commit date (UTC) | Role |
|---|---|---|---|
| `modernization/control-baseline` | `0615113a5594ab47f3ac2bf41200e283c74a6dfc` | 2026-12-16 17:29:36 | Authoritative programme/control baseline |
| `main` | `0157363f4a4e4de64d9005ec2ad4bc1648e95ae9` | 2026-12-16 07:28:54 | Default branch; not the authoritative modernization baseline |
| `audit/repository-review` | `280f04197e8967b16d51897aeeeeeab2e3944c8d` | 2026-12-12 01:05:25 | Earlier audit branch |

The authoritative tree contains 112 entries: 22 active root source files (20 Apps Script files and two HTML files), 77 modernization documents/registers, nine Node test files, the sample workbook, and the three directory entries. The other branches have different root inventories; notably, the authoritative branch contains the Core Execution modules and tests and no longer contains the removed `Presentation.html` source.

The source inventory had not included the seven new Core Execution source modules. They have now been appended to `SOURCE_INVENTORY.csv` in a documentation-only commit. The inventory contains 23 rows: 22 active source files plus the retained historical `Presentation.html` removal record. Existing legacy-source locator counts remain historical and should be refreshed in a later inventory pass; locator counts are not semantic audit evidence.

## 3. Programme controls and register state

The current authoritative control documents preserve these binding limits:

- Target hierarchy: Project → Module → Activity → Task → Sub-Task.
- Target hierarchy storage: Projects/Project_ID, Modules/Module_ID, Activities/Activity_ID, Tasks/Task_ID, Sub_Tasks/Sub_Task_ID.
- Zero additional operating cost.
- Preserve historical data and IDs wherever possible; do not silently repair or infer ambiguous mappings.
- TEST validation before Production; no Production changes without separate explicit authorization.
- The current 14-table / 133-column Core Project Execution schema is a bounded first slice, not the complete application schema.

Current register totals:

| Register | Current rows | Current state |
|---|---:|---|
| Master audit register | 117 findings | 3 Critical, 47 High, 62 Medium, 3 Low, 1 Review; 92 Open, 7 Design Required, 3 Auditing, 15 blank statuses |
| Dependency register | 127 dependencies | 110 Open, 13 Audit Required, 1 Not Started, 1 blank status; 10 blank dependency types |
| Cross-work-package dependency register | 64 | All 64 Open |
| Test and acceptance register | 89 | All 89 Not Started |

The important CSV files parse to their declared row widths. However, structural CSV validity is not the same as semantic register integrity. This pass found additional domain anomalies that must remain unresolved until corrected with source evidence:

- `PMS-SEC-023` has a severity cell containing `HIGH` plus an appended applicability/migration note, rather than one allowed severity token.
- `DEP-100` and `DEP-124` have status cells containing a status plus appended prose, rather than one allowed status token.
- Fifteen Master Audit finding statuses, ten dependency types, and the `DEP-072` status remain blank.
- Do not silently split, normalize or infer these fields. Reconcile their intended values from the original evidence and preserve the prose in the correct explanatory field.

The source/target closure artifacts are extensive (including the 1,206-row canonical schema closure matrix, 124 typed references, 151 relationship records, and 1,003 WP-03 traceability rows), but many entries remain candidates, proposals or review classifications rather than approved physical schema or completed acceptance evidence.

## 4. Test coverage and implementation boundary

The authoritative branch contains nine test files, all named for the Core Execution slice. The user-reported full suite is 123/123 passing, including 44 physical-port adapter tests. This is useful offline evidence for the domain, schema validator, repository/service composition and injected-port coordinator.

It is not an application-wide regression suite. The current tests do not execute the legacy application backend, database layer, security layer, governance workflows, EVM/CPM, HTML UI, import/export, or reporting against a real Apps Script runtime. There is no concrete `SpreadsheetApp`/`LockService` persistence adapter in the branch. `CoreExecutionSheetsAdapter.gs` is explicitly an injected-port composition adapter, not a concrete Google Sheets implementation. No registered acceptance scenario is closed by the 123 tests.

## 5. Confirmed high-risk source findings

The following source paths were re-read in this pass. They are already represented by existing finding/dependency IDs where noted; do not create duplicates.

### 5.1 Administrative and migration entry points

- **PMS-SEC-011 (Critical):** `runPMSecurityMigration()` is a public Apps Script wrapper absent from `PMS_API_ALLOWLIST_`. It calls the migration implementation without an internal authenticated-Administrator or configured-owner guard. The implementation opens `getMasterSpreadsheet_()`, creates a backup and performs schema/permission writes. The trailing underscore on the implementation does not protect the public wrapper.
- **PMS-SEC-001 / DEP-100 family:** `initializeDefaultRolePermissions()` is also outside the private API allowlist. It compares active and effective email values as an editor/owner test, then calls the mutating permission seed. Equality of those identities is not proof of the configured script owner in an execute-as-user deployment.
- **Administrator bootstrap collision:** `initializeFirstAdministrator` is declared in both `InitialSetup.gs` and `FreshDatabaseAdminBootstrap.gs` with incompatible signatures and different safeguards. Apps Script files share a global namespace; which declaration is effective is not established by the repository. The explicit-ID bootstrap has configured-owner and separate-target checks; the no-argument initializer relies on active/effective equality.
- **PMS-MIG-003 / PMS-MIG-004:** database import and Start Fresh use `getMasterSpreadsheet_()` as their target. They require Administrator authorization (and Start Fresh also requires typed confirmation), but do not require an explicit isolated TEST target or prove that the master binding is not Production. These are destructive paths and must remain blocked from execution until target-isolation controls are implemented and tested.

### 5.2 Authorization and direct RPC validation

- **PMS-API-006:** `apiDispatchV2` validates strict Boolean arguments, but `installApiAuthenticationGuards_` wraps direct callable endpoints with authentication only. Direct `google.script.run` calls therefore do not inherit the versioned dispatcher’s argument validation. `apiArchiveProject`, `apiSetWbsRecordArchived`, `apiArchiveExecutionRecord`, and `apiReviewProgressLog` contain truthiness-based Boolean branches; a string such as `"FALSE"` is truthy.
- **PMS-SEC-013:** a completed idempotent request returns stored `Response_JSON` before the endpoint rechecks current Project assignment and action permission. Revoked access can therefore remain able to retrieve a cached response during retention.
- **PMS-SEC-022 / DEC-013:** Project and hierarchy Archive/Restore paths still use Edit or the legacy WBS Edit/privileged-role helper rather than separate canonical Archive and Restore grants.
- **PMS-SEC-020:** Deliverables/Approvals decision statuses are persisted through the generic Create/Edit writer without requiring the corresponding Approve action.
- **PMS-SEC-024:** Change Set application checks approval authority but does not separately check the target resource Edit/Delete permission for each applied operation.
- **PMS-GOV-005:** document revision approval/rejection does not prevent the submitter from deciding their own submission.
- The detailed authorization audit also records extensive UI/backend action-flag and export-gate mismatches; backend guards remain authoritative, but the UI currently exposes or hides several controls inconsistently with the approved action matrix.

### 5.3 Data integrity, hierarchy and lifecycle

- **PMS-SCH-038:** Task/Sub-Task ordinary updates can clear omitted persisted fields because the writer constructs normalized objects with all keys, including undefined values. The active UI omits actual dates/duration and planned progress and submits blank Sequence.
- **PMS-SCH-011 and hierarchy findings:** parent resolution, restore, progress, quality and EVM paths do not yet share one strict canonical immediate-parent contract. Some legacy parent types remain accepted by helper paths even though the target hierarchy prohibits them.
- **PMS-MIG-002:** legacy import preflight does not prove full manifest coverage/version parity, row-level PK/FK/Project/hierarchy/typed-reference/JSON/journal integrity or post-write read-back reconciliation.
- **PMS-SEC-005:** assignment matching OR-combines User_ID and email; incomplete assignment lifecycle fields can still be treated as active.
- Existing audit findings also cover date/enum/numeric validation, workload identity aggregation, progress-method mismatch, typed schedule graph identity, report completeness, snapshot source coverage, Change Set provenance, and document revision lifecycle.

### 5.4 Schema and platform

- **PMS-SCH-001 / PMS-SCH-002 / PMS-SCH-037:** the runtime schema still uses source-era physical execution tables and the 47-table runtime manifest remains non-authoritative for fresh initialization with hierarchy storage alignment pending. The approved 14-table Core Execution physical plan does not replace the full application schema.
- **PMS-SCH-003:** the read-only schema audit calls the fresh-manifest validator; that validator requires an authoritative manifest and aligned hierarchy storage. With the current manifest marked non-authoritative/PENDING, the read-only audit path is blocked before it can report drift.
- The concrete Apps Script/Sheets integration plan is explicitly NOT READY TO EXECUTE. Offline injected-port tests do not establish cell typing, actual read-after-write, ScriptLock behavior, concurrent writers, quota, backup/restore, or capacity.

## 6. Review classification

**Offline-verifiable now:** source-level authorization gates, function exposure, duplicate global declarations, schema/field contracts, hierarchy/reference rules, import/reset code paths, request/recovery state logic, UI action visibility, report/export composition, register structure and deterministic synthetic tests.

**Partially verifiable offline:** Apps Script global function behavior, deployment execution identity, trigger invocation, Google Sheets write/read-back behavior, actual locking/concurrency and quota/capacity. Static code review can identify unsafe assumptions but cannot establish runtime behavior.

**Environment-only:** real TEST spreadsheet schema/data checks, actual Apps Script V8 deployment/runtime acceptance, concurrency and performance measurements, backup/restore rehearsal, historical ID/Audit_ID preflight, row-level migration reconciliation, and all Production cutover activities.

## 7. Required coordinated correction batches

Do not start with isolated one-line fixes. Prepare coordinated batches with tests and a complete regression run:

1. **Security entry-point and target isolation:** public migration/permission bootstrap guards; remove the duplicate Administrator initializer; direct-RPC strict argument validation; explicit TEST-only target selection for import/reset; prevent current-authorization bypass on idempotent replay.
2. **Authorization contract alignment:** separate Archive/Restore actions, approval transitions, Change Set target-resource permissions, submitter/reviewer segregation, assignment identity and canonical resource/action gates.
3. **Hierarchy and persistence integrity:** canonical parent/ancestry validation across writers/readers/restore/quality/EVM; Task/Sub-Task partial-update preservation; typed references and import preflight.
4. **Schema and platform integration readiness:** reconcile full-application target schema/manifest/initializer/diagnostics and the 14-table first slice; do not write a live Sheets adapter until the physical contract and offline failure tests are closed and a separate disposable TEST environment is explicitly authorized.
5. **UI/reporting parity:** align UI capabilities with backend grants; enforce Export grants; fix composite-report completeness and scope; align forms to the approved drawer workflow.
6. **Register and acceptance integrity:** correct malformed semantic cells only from source evidence; fill no blanks by inference; map all corrections to existing acceptance IDs and add new scenarios only when genuinely missing.

After each coordinated batch, run the complete offline suite once. Then request one consolidated user verification from a fresh ZIP. Do not request repeated per-file or per-test manual runs.

## 8. Current gate and safety status

- Gate 1: OPEN.
- Gates 2–6: NOT_STARTED.
- Acceptance scenarios: 89 NOT_STARTED.
- Cross-work-package dependency groups: 64 OPEN.
- No runtime integration, spreadsheet initialization, TEST/DEVELOP/Production access, migration, trigger, email, publication or deployment was performed.
- No Production change is authorized. TEST must precede Production; Production still requires separate explicit authorization.
