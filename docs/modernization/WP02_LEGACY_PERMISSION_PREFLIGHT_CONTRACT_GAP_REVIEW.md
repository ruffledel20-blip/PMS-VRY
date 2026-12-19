# WP-02 Legacy Role_Permissions Preflight — Contract Gap Review

**Date:** 2026-12-19  
**Status:** SOURCE CONTRACT REVIEW COMPLETE; IMPLEMENTATION BLOCKED ON EXPLICIT VERSIONED APPLICABILITY AND ALIAS INPUTS  
**Work package:** WP-02 — Security and permissions  
**Authority:** Read-only source review only. No runtime, schema, permission-row, migration or live-environment change.

## 1. Purpose

This review resolves the next implementation boundary recorded in `ROLE_PERMISSION_PREFLIGHT_SPEC.md`. The preflight must remain a deterministic diagnostic over a frozen, caller-supplied legacy `Role_Permissions` snapshot. It must not read Sheets, call a seed/migration function, repair rows, generate IDs, or feed target authorization.

## 2. Verified legacy source contract

The current source evidence is:

- `Security.gs` blob: `184ac4e0b1f370a3d38c6acffd7bd4d99421bd12`.
- `DatabaseSchemaManifest.gs` blob: `39c38170a057ff4df22b498095b140a82f4f58dd`.
- `FIELD_DICTIONARY_BASELINE.csv` blob: `60a726fe9fefcce77a213aa18bc51fbb38067002`.
- `ROLE_PERMISSION_PREFLIGHT_SPEC.md` blob: `1fdca29a2467cbb535696e1f0fe3cf49172ff02d`.

The exact current physical header order is:

`Permission_ID, Role_Name, Module_Name, Can_View, Can_Create, Can_Edit, Can_Delete, Can_Approve, Can_Import, Can_Export`.

The current source registries are seven exact role labels, 27 exact `SYSTEM_MODULES` keys and seven actions (`view, create, edit, delete, approve, import, export`). The current Role_Permissions manifest and field dictionary contain only these ten headers/seven action fields. Source seed code recognizes Permission_ID values matching `PRM-<digits>` case-insensitively; the reviewed contract does not establish a fixed digit width.

The current role normalizer also recognizes these aliases: `admin`, `administrator`, `apm`, `team member`, and `external client`, plus case/spacing/underscore/hyphen normalization. This is observed current-source behavior, not yet an approved versioned preflight alias registry.

The 27 current resource keys include legacy/source-era names such as `WBS_Schedule`, `WBS_Structure`, `Schedule_Activities`, `Dependencies` and `Gantt_Chart`. They are source snapshot keys only and must not be promoted to target resource names or silently mapped to the DEC-014 target namespace.

## 3. Unresolved inputs preventing a complete implementation

### 3.1 Versioned alias policy

The specification requires an explicit, versioned permitted legacy alias list. The repository contains a role normalizer with aliases, but no separately versioned, approved preflight alias registry. Resource aliases are explicitly not to be mapped unless listed in such a registry.

Until that registry is defined, the implementation cannot silently reuse the runtime normalizer or assume that its aliases are approved for preflight classification. The exact role normalization rules (including case and whitespace behavior) must be pinned alongside the alias list.

### 3.2 Action applicability for the legacy resource namespace

The available `CANONICAL_RESOURCE_ACTION_APPLICABILITY_MATRIX.csv` is a DEC-019 target matrix for the 28 canonical target resources and nine actions. It does not provide a direct applicability mapping for all 27 legacy source resource keys. The current `ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md` documents source ceilings/current endpoint coverage, not a binding legacy resource/action applicability registry.

Applying the 28×9 target matrix to legacy keys would require unapproved source-to-target aliases and would violate the no-silent-mapping rule. Using current role ceilings as applicability would also conflate role policy with resource/action applicability. Therefore the unsupported-grant validation cannot yet be implemented correctly for the legacy snapshot.

### 3.3 Snapshot metadata and fingerprint canonicalization

The specification requests environment label, snapshot timestamp, source spreadsheet identity reference, header fingerprint, row count and deterministic content fingerprint. It does not define the canonical serialization, Unicode treatment, row ordering, cell type encoding, null/blank distinction, or whether source row order is preserved or excluded from the content fingerprint. These must be specified to guarantee byte-for-byte stable fingerprints without reordering or mutating the snapshot.

### 3.4 Administrator-row coverage interpretation

The specification states that Administrator rows do not create or constrain trusted global authority, while coverage is required for every configurable non-Administrator role/resource pair. The implementation must still explicitly classify Administrator rows for malformed IDs, unknown resources, duplicate IDs/composites and action values without treating their flags as effective grants. This classification/reporting behavior should be frozen in the versioned report contract.

## 4. Safe contract baseline that is already known

The following can be pinned as legacy schema facts without changing the target model:

- Exact ten-column header list and order above.
- Seven current action fields only.
- Seven exact current role labels and 27 exact current resource keys from the current source registries.
- Permission ID shape is at least the source-observed `PRM-<digits>`; fixed padding is not established.
- Rows must be treated as immutable input; duplicate normalized role/resource groups are quarantined as a whole; duplicate Permission_ID rows are all reported; malformed action values are not coerced; missing non-Administrator role/resource pairs deny.
- The preflight must not use `getRolePermissionCeiling_`, `seedDefaultPermissions_`, `initializeDefaultRolePermissions()`, `runPMSecurityMigration_()`, Sheets APIs, or the target Assignment_ID grant model.

## 5. Implementation decision

Do not implement a partial validator that omits required action applicability or fabricates fingerprints. Do not repurpose the target 28×9 matrix or runtime role normalizer as an implicitly approved legacy mapping.

The next safe step is to define a small versioned legacy preflight input contract that explicitly pins:
1. legacy schema identifier and exact ordered headers;
2. role/resource/action registry snapshots and their source revisions;
3. role normalization and permitted role/resource alias rules (including an explicit empty alias set if that is the approved choice);
4. legacy resource/action applicability rules, or a formally approved rule that applicability is reported as unresolved rather than inferred;
5. deterministic snapshot serialization/fingerprint semantics;
6. Administrator-row reporting semantics.

After that contract is reviewed, implement the isolated pure validator and Node tests. Keep the target Assignment-scoped grant preflight separate and blocked on WP-03/WP-04/WP-05 contracts.

## 6. Status and safety

No source or test code was changed. No test was run because the complete required input contract is not yet deterministic. No permission snapshot, spreadsheet, Script Property, deployment, migration, TEST/DEVELOP/Production environment, credential, token, trigger or email was accessed or changed. No work-package finding, test, dependency, XWP or gate status is promoted. WP-02 remains AUDITING.
