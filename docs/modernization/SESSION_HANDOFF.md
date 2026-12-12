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

## Exact next actions

1. Complete the initial control documents on this branch and verify every created path.
2. Reconcile current branch/root file inventory and establish an auditable source inventory.
3. Complete WP-03 schema census: enumerate all tabs, header arrays, ID/FK fields, auxiliary tables and initialization dependencies in `Database.gs`, `DatabaseSchemaManifest.gs`, `FreshDatabaseInitializer.gs` and `DatabaseSchemaAudit.gs`.
4. Build complete legacy-to-canonical mapping and identify every field/table collision before writing the canonical JSON schema.
5. Expand dependency census across backend, security, governance, reporting, integrations, UI, tests and documentation.
6. Update the audit/dependency registers and status files after each verified audit tranche.

## Continuation instruction

Resume from this handoff and the repository control documents. Do not repeat completed work, reopen binding decisions without contradictory evidence, or claim unverified implementation. Continue one defined audit tranche at a time and update the registers. No production changes.
