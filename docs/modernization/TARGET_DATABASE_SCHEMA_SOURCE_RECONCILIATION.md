# Target Database Schema and Source-Code Reconciliation

**Programme:** PMS-VRY Comprehensive Modernization Programme  
**Work package:** WP-03 (primary), WP-04 (supporting migration-readiness)  
**Status:** AUDITING — preliminary source-authority findings only  
**Branch reviewed:** `modernization/control-baseline`  
**Review date:** 2026-12-15

## 1. Purpose and governing rule

The target database is to be designed from the approved application architecture, complete source-code behavior, business workflows, and verified consumer contracts. The existing Production database, existing tab names, existing headers, and source-era schema are migration evidence only; they do not determine the target design.

The approved hierarchy is Project → Module → Activity → Task → Sub-Task. The canonical hierarchy storage targets already binding under DEC-001/002 are:

| Entity | Target tab | Primary ID |
|---|---|---|
| Project | Projects | Project_ID |
| Module | Modules | Module_ID |
| Activity | Activities | Activity_ID |
| Task | Tasks | Task_ID |
| Sub-Task | Sub_Tasks | Sub_Task_ID |

This is a whole-application target, not a compatibility layer. Source-era hierarchy names, headers, IDs, tags, aliases, permission keys, and physical tabs must not remain as active target structures. They may appear in this audit only to identify and trace existing source behavior for controlled migration.

## 2. Repository and branch scope verified

The repository currently exposes three branches: `main`, `audit/repository-review`, and `modernization/control-baseline`.

- `modernization/control-baseline` is the programme control branch and contains the active modernization registers and handoff.
- `audit/repository-review` contains the broader source/audit-document history, including many prior source review artifacts not present on the control branch.
- `main` is a smaller branch and is not the programme control branch.

All three branch trees were enumerated. The core Apps Script files (including Code.gs, Database.gs, DatabaseSchemaManifest.gs, FreshDatabaseInitializer.gs, DatabaseSchemaAudit.gs, Security.gs, Governance.gs, ChangeSet.gs, EVM.gs and ExecutionHierarchyProgress.gs) are present across the branches. This establishes branch/file presence only; it is not a claim that every source file or every commit across all branches has been semantically diffed. Further source reconciliation must compare branch-specific versions before selecting evidence.

## 3. Initial source-authority findings

### 3.1 Runtime manifest is not approved as the target schema

The current `DatabaseSchemaManifest.gs` declares:

- manifestVersion: `2026-12-10-hierarchy-storage-alignment-pending`;
- `authoritativeForFreshInitialization: false`;
- 47 table definitions;
- the approved five-level execution hierarchy;
- `storageAlignmentStatus: PENDING`;
- canonical required hierarchy mappings to Projects, Modules, Activities, Tasks and Sub_Tasks;
- a separate internal mapping that still points to source-era physical structures.

Therefore, the 47-table manifest is an inventory/source-contract artifact, not an approved target database specification. Its current physical names and headers must not be adopted wholesale as the final schema.

### 3.2 Fresh initializer is coupled to the current registry and permission seed

The current `FreshDatabaseInitializer.gs` validates the manifest against `DB_CONFIG.TABS`, expects the current role-permission table, and seeds default role-permission records during fresh initialization. This means changing only the manifest would not be sufficient: the initializer, DB_CONFIG registry, permission contract, and all consumers must be reconciled as one controlled schema-generation contract.

### 3.3 Read-only schema audit has useful controls but is tied to the current manifest

`DatabaseSchemaAudit.gs` validates exact tab names, ordered headers, hierarchy metadata, and selected hierarchy ancestry on an explicitly supplied database. It is owner-controlled and read-only. Its validation contract must eventually be regenerated from the approved target schema, while retaining its no-binding/no-mutation safety properties.

### 3.4 Generic database access is header-driven

`Database.gs` reads and writes rows using the physical header row and caller-supplied tab/field names. Some specialized helpers also declare their own headers. A target-schema refactor therefore requires more than updating the manifest: all callers, hard-coded tab constants, specialized schema helpers, read/write adapters, validation and consumers must use one canonical contract.

## 4. Target design rules for the next source pass

1. Derive every target tab and ordered header from the approved hierarchy and verified application requirements, not from existing physical tabs.
2. Keep the five canonical hierarchy entities and IDs exactly aligned with DEC-001/002.
3. For all other domains, identify the logical entity, ownership, lifecycle, scope, primary identity, typed foreign keys, uniqueness, field type/requiredness, and all writers/readers/validators/UI/report/export consumers before deciding the target table or header.
4. Replace source-era names throughout the target runtime; do not add dual-write, compatibility aliases, or legacy fallback structures.
5. Separate the target authorization model from the current role-template seed. Assignment-scoped grants and trusted-Administrator safeguards remain governed by DEC-008/009 and their clarifications.
6. Treat denormalized snapshots, JSON references, audit provenance, EVM evidence, and historical records as explicit contracts; do not discard or silently normalize them.
7. Keep unresolved field classifications unresolved until evidence supports a decision. The five unclassified dictionary fields remain unchanged.
8. Define a machine-checkable schema manifest, generated-tab contract, and read-only schema diagnostic from the approved target schema only after source reconciliation is complete.
9. Require deterministic schema-generation tests and TEST-only validation before any production migration. No production change is authorized.

## 5. Work sequencing

- **Pass A — Schema authority and generator:** reconcile manifest, DB_CONFIG, initializer, auxiliary table creation, schema audit, and all schema-specific helper declarations.
- **Pass B — Target entity and relationship model:** reconcile each table/field against writer, reader, validator, FK consumer, UI and reporting/export use.
- **Pass C — Identity and integrity:** define primary IDs, foreign-key types, uniqueness, nullable/required semantics, ancestry, deletion/archive behavior and provenance.
- **Pass D — Cross-domain contracts:** reconcile permissions, schedule graph, EVM, governance, quality, audit/change-set ledgers, imports/exports and snapshots.
- **Pass E — Target specification and verification:** publish exact target tabs/headers/types/relationships and executable schema acceptance tests; only then assess implementation readiness.

## 6. Current conclusion

No final full-application target tab list or header list is approved by this preliminary pass. The five hierarchy tab/ID pairs above are binding. The current 47-table manifest is explicitly non-authoritative and its hierarchy storage alignment is pending. The next action is a complete source-level generator/registry census followed by consumer-backed entity and field reconciliation.

No application source, manifest, database, spreadsheet, permission row, TEST or Production resource was changed or accessed. No endpoint or test was executed.
