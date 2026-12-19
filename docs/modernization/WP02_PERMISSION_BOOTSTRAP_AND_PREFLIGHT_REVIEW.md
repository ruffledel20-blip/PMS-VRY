# WP-02 Permission Bootstrap and Preflight Review

**Review date:** 2026-12-19  
**Repository branch:** `modernization/control-baseline`  
**Baseline HEAD reviewed:** `d714e3812e0cf3e3723b86052217e16e1a16485b`  
**Review type:** Repository-only source, design and test reconciliation. No live spreadsheet or Apps Script execution.

## 1. Result

WP-02 remains **ACTIVE — AUDITING**. This review confirms that the current legacy permission initializer and migration seed are not a safe target grant bootstrap. The approved target model remains Assignment-scoped and must not inherit grants from role labels or legacy Role_Permissions rows.

No source code, permission rows, spreadsheet, Script Property, deployment or environment was changed by this review. No acceptance or dependency status is promoted.

## 2. Current-source evidence

### 2.1 Legacy permission initializer

`Security.gs` declares public `initializeDefaultRolePermissions()`. It checks active/effective identity equality, reads the current `Role_Permissions` sheet and calls `seedDefaultPermissions_()`. It then validates expected role/module combinations and blank action fields. This is not the target assignment-grant model.

The entry point remains globally declared and therefore must not be treated as editor-only merely because it is absent from the private `apiDispatchV2` allowlist. An underscore-suffixed function is private to `google.script.run`, but renaming the entry point also removes it from the Apps Script editor Run menu. A separately supportable invocation design is still required.

### 2.2 Legacy seed and migration coupling

`runPMSecurityMigration_()` in `Database.gs` calls `seedDefaultPermissions_()` after its broader schema and legacy migration work. The legacy seed can add missing role/resource rows and fill blank permission fields from role ceilings. This conflicts with the read-only/no-inferred-grant boundary for migration evidence and must not be reused for target grant creation.

No migration function was run.

### 2.3 Existing resolver behavior

`getEffectiveRolePermissions_()` builds an in-memory role/module map from `Role_Permissions`. Duplicate normalized role/module identities can be overwritten in the map rather than quarantined as a whole. This is inconsistent with the fail-closed legacy preflight specification. The existing management mutation paths contain some duplicate checks, but those checks are not a deterministic whole-snapshot preflight and do not replace it.

### 2.4 Target grant model already approved

The target grant design is established in `PERMISSION_GRANT_MIGRATION_CONTRACT.md`, `CORE_EXECUTION_CANONICAL_PHYSICAL_SCHEMA_PROPOSAL.md`, and the approved canonical field dictionary:
- exact natural key `Assignment_ID + Resource_Key + Action_Key`;
- grant effectiveness through exactly one active Project Assignment matching authenticated User_ID and requested Project_ID;
- strict Boolean `Is_Allowed`; missing, malformed or duplicate grants deny;
- append-only `Permission_Grant_Events`;
- no role-based fan-out, email-only matching, implicit default grants or inferred Assignment_ID;
- trusted Administrator authority remains identity-derived and independent of grant rows.

The physical design proposal is approved for planning, not live initialization. Runtime manifest/adapter implementation and downstream authorization remain assigned to WP-03/WP-05.

## 3. Preflight status

`ROLE_PERMISSION_PREFLIGHT_SPEC.md` is still marked **DESIGN SPECIFICATION — READ-ONLY; NOT IMPLEMENTED**. The repository has no implemented deterministic whole-snapshot preflight matching its legacy source requirements, and no evidence that TST-SEC-010 has been executed.

The legacy source preflight must remain distinct from the future target assignment-grant preflight. The latter cannot be implemented or run until WP-03 closes the physical schema/manifest/dictionary and WP-04 closes source identity and migration exception handling.

The source preflight design requires exact headers; Permission_ID integrity; approved role/resource registries; duplicate normalized Role_Name + Module_Name quarantine; strict Boolean action values; missing pair coverage; action applicability; deterministic diagnostics; and no writes or automatic repair. It consumes a frozen snapshot and must not seed or mutate it.

No live Role_Permissions snapshot was available or inspected. The sample legacy workbook remains migration evidence only; it does not authorize row-level Assignment_ID mapping or grant creation.

## 4. Acceptance and dependency reconciliation

- **PMS-SEC-018 / TST-SEC-020:** remain OPEN / NOT_STARTED. The initializer is still public; the approved owner/editor-only audited seed boundary is not demonstrated. Existing source-contract tests do not prove browser invocation denial or an editor-only execution path.
- **PMS-SEC-019 / TST-SEC-021:** remain OPEN / NOT_STARTED. The duplicate global declaration was corrected and source-tested, but the active/effective identity guard is an offline mitigation only. No live editor context, deployment mode or owner/editor roster was verified.
- **PMS-SEC-009 / TST-SEC-004:** remain OPEN / NOT_STARTED. Existing resolver and mutation guards do not establish whole-snapshot deterministic diagnostics or all acceptance assertions.
- **DEP-102:** remains OPEN. Implement and test a deterministic, read-only source preflight before any permission schema extension, role mapping, seed or migration.
- **DEP-107:** remains OPEN. Resolve the bootstrap invocation and trusted owner boundary; do not assume allowlist exclusion proves direct Apps Script RPC privacy.
- **DEP-125:** remains OPEN. The approved 28-resource × nine-action target matrix does not map legacy source keys into assignment grants. Exact endpoint/resource/action and Assignment_ID mapping remain outstanding.
- **PMS-SEC-016 / TST-SEC-018:** remain OPEN / NOT_STARTED, dependent on canonical grant resolver and WP-06 source manifest.
- **PMS-SEC-020 / TST-SEC-022:** remain OPEN / NOT_STARTED; dedicated entity-specific Deliverables and Approvals decision transitions remain a separate WP-05/WP-07 handoff.

No finding, test, dependency or XWP was closed or promoted in this review.

## 5. Safe next sequence

1. Resolve the source-preflight specification against the approved legacy role/resource registry version, including exact header order and alias policy. Do not treat legacy aliases as canonical target resource keys.
2. Implement the source preflight as a deterministic read-only diagnostic over a frozen supplied snapshot, with no spreadsheet writes, seed calls, ID generation or repair. Add failure and determinism tests before any integration.
3. Keep the target grant-store preflight and runtime grant resolver behind WP-03/WP-05 schema and implementation gates.
4. Separately resolve the Apps Script editor-only bootstrap invocation design. Do not weaken identity checks or execute the public initializer as a workaround.
5. Reconcile the full WP-02 finding/test/XWP registers and retain all current OPEN/NOT_STARTED statuses until matching evidence is produced.

## 6. Safety boundary

No live Apps Script/Sheets, Drive, permission rows, TEST/DEVELOP/Production, migration, deployment, credentials, tokens, triggers or emails were accessed or changed. No additional operating cost was incurred.


## 7. Legacy preflight contract gap review — 2026-12-19

The follow-on review is recorded in [WP02_LEGACY_PERMISSION_PREFLIGHT_CONTRACT_GAP_REVIEW.md](WP02_LEGACY_PERMISSION_PREFLIGHT_CONTRACT_GAP_REVIEW.md). It confirms the exact legacy ten-header/seven-action/27-resource source baseline, but identifies unresolved versioned role/resource alias policy, legacy resource/action applicability, deterministic snapshot fingerprint serialization and Administrator-row reporting semantics. The target 28×9 matrix cannot be applied to legacy keys without unapproved mappings. No partial validator was implemented and no source/test/live data changed. WP-02 remains AUDITING; all existing finding/test/dependency/XWP statuses remain unchanged.
