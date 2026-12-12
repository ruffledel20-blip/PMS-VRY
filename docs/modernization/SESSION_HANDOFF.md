# PMS-VRY Session Handoff

**Last updated:** 2026-12-12  
**Programme baseline:** 1.0  
**Current branch:** `modernization/control-baseline`  
**Current phase:** Establish programme control baseline; then resume structured source audit.  
**Production status:** Untouched; no production action authorized.

## Governing references

Read these files before continuing:
1. `MASTER_CONTROL.md`
2. `DECISION_LOG.md`
3. `WORK_PACKAGE_STATUS.md`
4. `MASTER_AUDIT_REGISTER.csv`
5. `DEPENDENCY_REGISTER.csv`
6. This file.

## Binding architecture and constraints

- Project → Module → Activity → Task → Sub-Task.
- Canonical physical targets: Projects/Project_ID; Modules/Module_ID; Activities/Activity_ID; Tasks/Task_ID; Sub_Tasks/Sub_Task_ID.
- Full-project refactor, not only table renaming.
- Zero-cost policy.
- Preserve history and IDs wherever possible; no silent normalization.
- Canonical schema and dependency inventory before runtime schema changes.
- TEST before production; production untouched without explicit authorization.
- Trusted Administrator alone has global authority; configurable permissions for other roles with independent project scoping.
- Drawer/popup entry and update UI where applicable.

## Verified repository facts at baseline creation

- Repository: `ruffledel20-blip/PMS-VRY`, default branch `main`.
- Root contains application source including `Code.gs`, `Database.gs`, `DatabaseSchemaAudit.gs`, `DatabaseSchemaManifest.gs`, `Security.gs`, `Governance.gs`, `ChangeSet.gs`, `EVM.gs`, `ExecutionHierarchyProgress.gs`, `FreshDatabaseInitializer.gs`, `FreshDatabaseAdminBootstrap.gs`, `index.html`, `Presentation.html`, and related files.
- At baseline creation, `docs/modernization/` did not exist on `main`.
- A separate branch `modernization/control-baseline` was created from `main`; control documents are being established there.
- No production database was accessed or changed.

## Carried-forward findings

The audit register contains findings from prior source inspections. They must be revalidated against current source before implementation. Particularly important:
- legacy storage names and IDs remain in runtime configuration;
- physical table-name collision between legacy `Tasks` (logical Sub-Task) and canonical `Tasks` (logical Task);
- schema manifest is pending/non-authoritative and its referenced canonical JSON file was absent from the inspected tree;
- read-only schema audit appears coupled to fresh-initialization validation;
- hard-coded permission ceilings and read-only permission matrix conflict with agreed configurable permission model;
- hierarchy strictness differs across save, progress, Quality Acceptance, EVM and restore paths;
- some governance records may permit Activity and separately supplied Module/WBS references to disagree;
- reporting/export permission aliases still require canonicalization.

## WP-03 schema census progress

- Rechecked `Database.gs`: `DB_CONFIG.TABS` contains 44 runtime keys; execution storage keys still use `Main_WBS`, `Activities_Schedule`, `Sub_Activities`, and `Tasks`.
- Rechecked `DatabaseSchemaManifest.gs`: 47 table definitions; 44 match runtime keys/names, plus three auxiliary definitions. The manifest still declares `authoritativeForFreshInitialization: false`, `storageAlignmentStatus: PENDING`, and a legacy internal storage mapping.
- Confirmed target mapping in manifest architecture: Projects/Project_ID; Modules/Module_ID; Activities/Activity_ID; Tasks/Task_ID; Sub_Tasks/Sub_Task_ID.
- Created `SCHEMA_INVENTORY.csv` with all 47 table definitions and their headers.
- Created `LEGACY_TO_CANONICAL_MAPPING.csv` with the five entity-level mappings. Field and foreign-key mapping remains pending.
- Created `TEST_AND_ACCEPTANCE_REGISTER.csv` with initial cross-work-package test scenarios.
- Scanned all 16 root source files directly for legacy hierarchy identifiers after GitHub code search returned no indexed matches. Counts and file/line totals are recorded in `SOURCE_INVENTORY.csv`; the scan is a locator, not proof of exhaustive semantic dependency review.
- Expanded `DEPENDENCY_REGISTER.csv` with source-file reference census entries.
- Confirmed the runtime manifest currently defines table keys, sheet names and header arrays but does not define field types, nullability, validation rules, foreign-key metadata, defaults or field descriptions. Therefore it is not yet a complete data dictionary.
- Reconfirmed `FreshDatabaseInitializer.gs` requires exactly 47 manifest tables and 44 runtime tab keys; the 3 extra tables are auxiliary. Current runtime keys and manifest table names match each other, so this is not a current parity defect; the problem is their agreed target storage names are not yet aligned.
- Reconfirmed `DatabaseSchemaAudit.gs` calls `validateFreshDatabaseManifest_()` before performing its read-only audit. This blocks the audit while the manifest is pending/non-authoritative.
- The source comment in `DatabaseSchemaManifest.gs` still references `docs/modernization/PHASE1_5_DATABASE_SCHEMA_MANIFEST.json`; that exact canonical JSON file is not yet present on this branch.

## Exact next actions

1. Complete the initial control documents on this branch and verify every created path.
2. Reconcile current branch/root file inventory and establish an auditable source inventory.
3. Complete WP-03 schema census: enumerate all tabs, header arrays, ID/FK fields, auxiliary tables and initialization dependencies in `Database.gs`, `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs` and `DatabaseSchemaAudit.gs`.
4. Build complete legacy-to-canonical mapping and identify every field/table collision before writing the canonical JSON schema.
5. Expand dependency census across backend, security, governance, reporting, integrations, UI, tests and documentation.
6. Update the audit/dependency registers and status files after each verified audit tranche.

## Continuation instruction

Resume from this handoff and the repository control documents. Do not repeat completed work, reopen binding decisions without contradictory evidence, or claim unverified implementation. Continue one defined audit tranche at a time and update the registers. No production changes.
