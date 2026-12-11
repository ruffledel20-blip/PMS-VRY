# 109 — Project and Execution Hierarchy Bootstrap, Diagnostics and Client-Deck Consumer Reconciliation — Pass 7

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Related documents:** 30, 31, 43, 55, 67, 68, 69, 80, 87, 88, 92, 95, 97, 102-108  
**Review type:** Read-only review of schema audit, fresh database initialization, first-Administrator bootstrap, client presentation, legacy parent compatibility and reference-directory consumers  
**Status:** Additional source gaps recorded; WP-01 remains OPEN  
**Safety:** No Apps Script function was executed. No spreadsheet was opened, no live rows were read, and no Script Property, trigger, deployment, TEST or production setting was changed.

## 1. Purpose

This pass inspects the remaining root-level source files not yet included in the hierarchy caller matrix:
- `DatabaseSchemaAudit.gs`
- `FreshDatabaseInitializer.gs`
- `FreshDatabaseAdminBootstrap.gs`
- `InitialSetup.gs`
- `ClientDeck.html`

It also traces the client presentation generator, reference-name directory and legacy hierarchy-parent adapters in `Code.gs`, both HTML templates, `DatabaseSchemaAudit.gs` and `ExecutionHierarchyProgress.gs`.

## 2. Database schema audit — current blocker and coverage gaps

### 2.1 The read-only audit is currently blocked by the fresh-initialization gate

**Verified source locations**
- `DatabaseSchemaManifest.gs:5-17` — runtime manifest has `authoritativeForFreshInitialization: false`, `storageAlignmentStatus: PENDING` and canonical target storage names not yet aligned to current physical tabs.
- `DatabaseSchemaAudit.gs:10-12` — `auditPmsDatabaseSchemaReadOnly_` immediately calls `validateFreshDatabaseManifest_`.
- `FreshDatabaseInitializer.gs:10-34` — `validateFreshDatabaseManifest_` throws unless the manifest is authoritative, storage alignment is ALIGNED and canonical target mapping is complete.

**Finding WBS-R-024 — P2**
The read-only schema audit is coupled to the fresh-initialization approval gate. With the current non-authoritative/PENDING manifest, the audit cannot reach its header or hierarchy checks. This creates a circular readiness dependency: the audit intended to inspect a database cannot run until the canonical manifest is already approved for fresh initialization.

**Recommendation**
Create a separate structural validator for read-only schema audit. It should validate the manifest's internal shape and explicitly label the source as a draft/non-authoritative comparison baseline, without allowing that draft to authorize fresh initialization. Keep the fresh initializer's strict authority gate unchanged.

### 2.2 The hierarchy data audit does not yet prove core identity integrity

**Verified source:** `DatabaseSchemaAudit.gs:86-156`.

The hierarchy diagnostic builds Maps from Module, Activity and Task IDs and checks Activity→Module, Task→Activity/Module and Sub Task→Task ancestry. It does not independently detect:
- blank primary IDs for every row;
- duplicate primary IDs (Map construction silently overwrites duplicate keys);
- duplicate Project IDs or a missing Project record for each hierarchy row;
- archived parent with active child;
- duplicate IDs across entity types where an untyped reference is used;
- every dependency and cross-module reference;
- invalid or inconsistent Sequence, status, date, weight and quantity contracts.

**Existing finding PMS-DB-003 — reaffirmed, not duplicated**
The blank/duplicate-ID weakness is already recorded in PMS-DB-003 and Document 55. This pass additionally confirms that the diagnostic does not verify every hierarchy Project_ID against the Projects table or report an archived parent with an active child. Extend the existing PMS-DB-003 remediation and its acceptance tests to cover those cases. The diagnostic must include archived rows in identity uniqueness checks and validate every Project_ID against exactly one Projects row. Do not create a second finding for the same duplicate-ID diagnostic weakness.

No live data was read and no conclusion is made about whether current spreadsheet rows contain these defects.

### 2.3 Target selection must be TEST-bound

**Verified source:** `DatabaseSchemaAudit.gs:1-35`.

The no-argument audit defaults to `PM_TEST_DATABASE_SPREADSHEET_ID`, but the public helper also accepts an explicit `spreadsheetId`. It verifies that the target is owned by the configured database owner, but it does not require an explicit target to equal the configured TEST spreadsheet ID.

**Finding WBS-R-025 — P2**
The explicit target parameter can point the owner-controlled read-only audit at any owner-owned spreadsheet, including a production database. Read-only access is still production data access and requires the relevant approval.

**Recommendation**
Default and enforce TEST-only targeting for ordinary audit runs: the target must equal the configured `PM_TEST_DATABASE_SPREADSHEET_ID` and must be independently verified as separate from the currently bound application database. If a production audit is ever required, create a separate explicitly approved, read-only procedure with its own audit trail and scope confirmation. Do not reuse the TEST function with an arbitrary ID.

## 3. Fresh database initializer and first-Administrator bootstrap

### 3.1 Fresh initialization safeguards

**Verified source locations**
- `FreshDatabaseInitializer.gs:10-88` — fresh initialization requires an authoritative manifest, exact five-level hierarchy, strict parent rules, aligned canonical storage mapping, exactly 47 tables, 44 configured DB tabs and three auxiliary tabs.
- `FreshDatabaseInitializer.gs:113-185` — creates required tabs, headers and seeded Role_Permissions records, then verifies exact tab inventory, headers and row counts.
- `FreshDatabaseInitializer.gs:195-240` — creates a separate fresh spreadsheet; it does not repoint the live database binding.
- `FreshDatabaseInitializer.gs:246-313` — TEST-only initializer requires configured owner, explicit TEST ID, and refuses to initialize the currently bound WebApp database.

**Disposition**
The strict initialization gate is correct and must remain. The canonical schema must not be declared ready until all 47-table field definitions and storage mappings are complete. The 47/44/3 counts are implementation constants that must be regenerated from the canonical JSON schema rather than manually maintained once the schema generator is introduced.

When the owner-approved Project Assignment permission table is added, the table count, DB_CONFIG.TABS inventory, auxiliary inventory and all initializer tests must be updated together. Do not simply change 47 or 44 to make validation pass.

### 3.2 Role_Permissions seed versus P0-D-04

**Verified source locations**
- `FreshDatabaseInitializer.gs:89-110` — `buildFreshDatabaseRolePermissionRecords_` seeds the legacy Role_Permissions matrix.
- `FreshDatabaseAdminBootstrap.gs:177-245` — first-Administrator bootstrap verifies the complete seeded Role_Permissions matrix before creating trusted Administrator users.
- `FreshDatabaseAdminBootstrap.gs:247-324` — inserts first Administrator accounts, writes bootstrap audit and updates the trusted Administrator allowlist with rollback.
- `InitialSetup.gs:12-40` — legacy one-time setup helper also initializes the trusted Administrator email allowlist.

**Disposition**
Retain the trusted global Administrator bootstrap as a separate security mechanism. Reconcile the legacy Role_Permissions seed with P0-D-04 before a fresh schema is approved:
- Role_Permissions must not grant ordinary Project module/action access.
- The canonical Project_Assignment_Permissions table and its deny-by-default behavior must be represented in the authoritative schema.
- Global Administrator authority comes from the trusted Administrator identity/allowlist, not from a Project assignment or a legacy Role_Permissions row.
- Any retained Role_Permissions data must be clearly marked legacy/compatibility and have no target permission effect.
- Bootstrap tests must prove an ordinary account receives no Project grants merely because a Role_Permissions row exists.

No initializer or bootstrap was executed.

## 4. Client presentation and reference-directory consumers

### 4.1 Client deck

**Verified source locations**
- `Code.gs:9139-9183` — `apiGetPresentationScopeOptions` returns Module choices plus Permits, Milestones, Deliverables, Risks and published presentations.
- `Code.gs:9186-9338` — `apiGenerateClientPresentation` reads Modules and Activities, validates selected Module IDs, and builds Module/Activity-focused facts and cross-module Project Controls summaries.
- `ClientDeck.html:1-138` — the client page is a generic slide renderer. It consumes slide title, metrics and bullets; it does not query hierarchy tables or interpret raw hierarchy IDs.

**Disposition**
The Client Deck is intentionally an executive/client-facing summary consumer, not an execution hierarchy editor. Its Module/Activity scope may remain at that level. During canonical migration, keep an explicit adapter from canonical Module/Activity records to the current deck fact-packet shape. Do not expose Task/Sub Task details to client presentations by default; add them only through a separately permissioned, deliberately designed presentation option.

### 4.2 Project reference-name directory

**Verified source:** `Code.gs:6235-6253`.

`apiGetProjectReferenceNames` returns Project, Module and Activity ID-to-name maps. It does not return Task/Sub Task maps. The current UI uses this directory to display Module/Activity names for Project Controls fields; execution hierarchy selectors use the WBS/schedule response directly.

**Disposition**
Keep this directory Module/Activity-scoped for its current Project Controls purpose. If any new Quality, Progress, EVM or other execution-linked form uses it, extend it with typed Task/Sub Task maps rather than mixing IDs in one untyped dictionary.

## 5. Legacy direct-parent compatibility versus strict hierarchy

**Verified source locations**
- `Code.gs:3990-4025` — `resolveExecutionParent_` can resolve Module, Activity or Task parent types for compatibility.
- `Code.gs:4430 onward` — `apiSaveTask` (physical Sub Task writer) explicitly rejects any `Parent_Type` other than `SUB_ACTIVITY`, so new Sub Tasks must be parented to a Task.
- `index.html:2005-2055` and `Presentation.html:1480-1555` — new Sub Task forms expose only Task as parent; Task records expose Activity as parent.
- `index.html:1720-1780` and matching Presentation template code — the hierarchy tree still has legacy display branches for Sub Tasks directly under Module or Activity.
- `ExecutionHierarchyProgress.gs:55-80` — the progress calculator rejects Sub Tasks whose immediate parent is not a Task.
- `DatabaseSchemaAudit.gs:132-143` — the schema diagnostic flags direct Module/Activity Sub Task parent relationships.
- `Code.gs:10342-10411` — execution CPM builder can still infer and include direct Module/Activity parent relationships for legacy Sub Task rows.

**Disposition — extend existing PMS-SCH-001 / hierarchy migration tests; no duplicate finding**
The server writer and new UI already enforce the strict parent rule. The tree renderer and CPM builder retain legacy compatibility for invalid direct-parent rows, while the progress calculator and schema audit reject those rows. This creates inconsistent read behavior for any legacy invalid record.

Required target behavior:
1. New writes remain strict: Task is child of Activity; Sub Task is child of Task.
2. Migration diagnostics identify direct Module/Activity Sub Task parents and quarantine them for explicit reparenting or correction; do not silently invent a Task parent.
3. CPM, tree rendering, progress roll-up, archive/restore and exports must use one strict hierarchy validator. Invalid legacy rows may be shown in a clearly marked reconciliation report, not presented as valid execution nodes.
4. The legacy resolver may remain inside a read-only compatibility adapter until all legacy rows are reconciled; it must not be called by a new canonical write endpoint.
5. Test a Project containing one invalid legacy direct-parent row and confirm all schedule/progress outputs fail clearly or isolate the invalid record without silently producing conflicting summaries.

## 6. Additional acceptance tests

- Read-only schema audit can run against a non-authoritative draft manifest without enabling fresh initialization.
- Read-only schema audit refuses any target other than the verified TEST database.
- Blank and duplicate IDs are detected for every hierarchy table, including archived rows.
- Every hierarchy row Project_ID resolves to exactly one Project.
- Archived parent with active child is reported.
- Invalid direct-parent legacy Sub Tasks are consistently quarantined by tree, CPM, progress, archive and export paths.
- Fresh initializer remains blocked until canonical JSON is authoritative and storage mapping is aligned.
- Fresh schema includes Project_Assignment_Permissions and does not infer ordinary Project grants from Role_Permissions.
- First Administrator bootstrap creates only trusted global Administrator identities; it does not create Project assignments or Project permission grants.
- Client Deck remains Module/Activity summary-only and preserves its selected-Module validation.
- Reference-name directory returns only typed Module/Activity mappings; no untyped cross-level ID dictionary is introduced.

## 7. Findings

New findings:
- **WBS-R-024 (P2):** read-only schema audit is blocked by the fresh-initialization authority gate; decouple its structural draft-manifest validation from the fresh-initialization approval gate.
- **WBS-R-025 (P2):** explicit spreadsheet ID allows the read-only audit to target an owner-owned non-TEST database; ordinary audit must be TEST-bound.
- **PMS-DB-003 (existing):** extend the existing hierarchy diagnostic gap to cover Project foreign-key existence and archived-parent/active-child checks; do not duplicate its blank/duplicate-ID finding.

Existing findings reaffirmed:
- **PMS-SCH-001:** CPM summary/leaf and invalid legacy parent compatibility must be reconciled.
- **WBS-R-020:** WBS diagnostic raw-row logging and hard-coded Project must be corrected.
- **WBS-R-021:** Module Parent_WBS_ID must be explicitly deprecated/blank in the canonical target.
- **P0-D-04:** Role_Permissions is not the source of ordinary Project permissions; use per-Assignment per-Module permission rows.
- Existing hierarchy P0 findings WBS-R-010 and WBS-R-011 remain open.

## 8. Work-package status and next step

WP-01 remains **OPEN**. This pass completes the static review of the remaining root-level source files relevant to schema initialization, diagnostics and client presentation.

Next:
1. consolidate the verified field, writer, reader, permission, archive, export, diagnostic and compatibility mappings into one canonical hierarchy matrix;
2. reconcile every finding and H-DEC recommendation into that matrix;
3. complete the positive/negative test matrix and staged migration/rollback specification;
4. verify the independent TEST environment only through an explicitly approved read-only readiness plan;
5. close WP-01 only after every caller is mapped and all P0 design blockers are addressed.

**No source edit, schema generation, initializer, bootstrap, spreadsheet audit, TEST write, migration, deployment, merge or production access was performed or authorized by this pass.**
