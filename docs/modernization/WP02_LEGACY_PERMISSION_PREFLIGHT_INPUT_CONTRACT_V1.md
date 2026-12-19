# WP-02 Legacy Role_Permissions Preflight Input Contract v1

**Date:** 2026-12-19  
**Status:** PROPOSED — DESIGN REVIEW REQUIRED; NOT AN APPROVED AUTHORIZATION OR MIGRATION POLICY  
**Scope:** Read-only structural diagnostics over a caller-supplied frozen legacy Role_Permissions snapshot  
**Related:** ROLE_PERMISSION_PREFLIGHT_SPEC.md; WP02_LEGACY_PERMISSION_PREFLIGHT_CONTRACT_GAP_REVIEW.md; DEP-102; PMS-SEC-019; DEC-008/009/013/014/019

## 1. Purpose and non-goals

This contract proposes a deterministic, zero-cost input and report envelope so a pure validator can be implemented without inventing source-to-target grants or legacy resource/action applicability.

It is not a grant migration map, target authorization matrix, role-ceiling policy, or permission to read or modify a live spreadsheet. It must not call Apps Script services, inspect Script Properties, access Sheets, generate identifiers, seed permissions, normalize or mutate source rows, or authorize a user.

The validator reports source integrity. It cannot establish effective target authorization.

## 2. Versioned source registry snapshot

The proposed contract identifier is `PMS-VRY-LEGACY-ROLE-PERMISSIONS-PREFLIGHT-V1`.

The source registry revision is the exact reviewed source state recorded in the contract-gap review:
- Seven role labels from `REQUIRED_SYSTEM_ROLES`.
- Twenty-seven resource keys from `SYSTEM_MODULES`.
- Seven action keys from `PERMISSION_ACTIONS_`: view, create, edit, delete, approve, import, export.
- Ten exact ordered physical headers:
  `Permission_ID, Role_Name, Module_Name, Can_View, Can_Create, Can_Edit, Can_Delete, Can_Approve, Can_Import, Can_Export`.

The implementation must embed these as immutable versioned literals, with a registry digest recorded in the report. It must not load mutable runtime registries or role ceilings during validation.

The v1 role/resource alias registries are proposed as **empty**. Only canonical source role labels and exact source resource keys are recognized. A role comparison may ignore leading/trailing ASCII whitespace and ASCII letter case only; it must not rewrite underscores, hyphens, internal spacing, punctuation or words. Resource keys are trimmed at the edges and otherwise exact and case-sensitive. Any noncanonical spelling is reported as UNKNOWN_ROLE or UNKNOWN_RESOURCE; no fuzzy matching or runtime-normalizer reuse is permitted. This conservative proposal intentionally treats the runtime aliases observed in Security.gs (admin, apm, team member, external client and separator variants) as unapproved until an explicit reviewed alias registry is adopted.

## 3. Applicability policy — unresolved, never inferred

The 27 legacy resource keys do not have a complete approved legacy resource/action applicability matrix. The DEC-019 28-resource × nine-action target matrix is not a substitute and must never be projected onto legacy keys.

For v1, every legacy resource/action cell has applicability state `UNRESOLVED` unless a separately versioned and approved legacy applicability registry is supplied. No such registry is currently evidenced.

Consequences:
- The validator may report actual Boolean TRUE values and their source row/action as `GRANT_CANDIDATE_APPLICABILITY_UNRESOLVED`.
- It must not label a cell supported or unsupported, infer applicability from role ceilings, or translate a legacy key into a target resource.
- No TRUE value from an unresolved cell may be represented as an approved grant or migration candidate.
- The report-level authorization/migration readiness is `BLOCKED_UNRESOLVED_APPLICABILITY` whenever any required applicability cell remains unresolved.
- Structural checks continue independently and produce useful deterministic diagnostics. They do not imply that the snapshot is safe to migrate.

A future applicability registry must be versioned, reviewed and linked to explicit source evidence before any cell can move from UNRESOLVED to SUPPORTED, NOT_APPLICABLE, CONDITIONAL or ADMINISTRATOR_ONLY.

## 4. Frozen snapshot envelope

A validator input is a JSON object with fixed semantic fields:

- `contractId`: exact v1 contract identifier.
- `environmentLabel`: one of Develop, TEST, Production, or a separately declared non-environment label such as Sample.
- `snapshotTimestamp`: RFC 3339 timestamp with explicit UTC offset.
- `sourceIdentityRef`: opaque non-secret source reference; do not include credentials, access tokens, or a raw URL containing secrets.
- `headers`: the literal ordered header array.
- `rows`: source rows in original physical order. Each row contains `sourceRowNumber` (positive integer, corresponding to the source sheet row) and `cells` (an array of values in the same order as headers).
- `registryVersion`: exact v1 registry identifier.

Every physical data row represented by the export must be preserved, including fully blank rows if they are included in the export. Do not silently drop, sort, pad, trim, coerce or rewrite row cells. Row cell count mismatch is a structural exception. Source row numbers must be unique and strictly increasing; gaps are permitted and retained.

Allowed cell values are JSON null, Boolean, finite number, or string. Arrays, objects, non-finite numbers and unsupported runtime values are rejected as invalid snapshot input. Formula results must be supplied as their observed scalar value; formula text is not inferred. Actual Boolean true/false and string TRUE/FALSE remain distinct input types.

## 5. Canonical fingerprint serialization

Use UTF-8 and SHA-256. Do not apply Unicode normalization. Strings are encoded exactly as supplied, including whitespace and code points. Source row order and source row numbers are significant and are preserved.

Canonical JSON rules:
1. Object keys are emitted in the exact fixed order specified by the envelope/report schemas in this contract.
2. Arrays preserve their input order.
3. Strings use JSON escaping; no extra whitespace is emitted.
4. Booleans and null use the JSON literals `true`, `false`, and `null`.
5. Numbers must be finite. Serialize using the ECMAScript JSON number representation; reject negative zero if the host serializer cannot preserve the distinction consistently.
6. No locale-dependent formatting, date parsing, sorting, trimming or implicit type conversion is allowed.

`headerFingerprint` is SHA-256 over the canonical JSON serialization of the ordered header array only.

`contentFingerprint` is SHA-256 over the canonical JSON serialization of an object containing, in this order: contractId, registryVersion, headers, and rows (each row represented by sourceRowNumber and cells). Snapshot timestamp, environment label and sourceIdentityRef are report provenance and are not part of contentFingerprint; they must be included in the report and independently retained. This permits identical content to produce the same content fingerprint across captures while preserving capture provenance separately.

The implementation must include published golden test vectors (input envelope, canonical byte string, header hash and content hash) before fingerprints can be used as acceptance evidence.

## 6. Structural validation and stable diagnostics

The pure validator performs the existing ROLE_PERMISSION_PREFLIGHT_SPEC.md checks:
- exact ordered header comparison, including missing, duplicate, unexpected and reordered headers;
- Permission_ID required shape `PRM-<digits>` (case-insensitive prefix); do not assume fixed digit width;
- duplicate Permission_ID detection across all rows;
- canonical role and resource recognition under the v1 rules;
- duplicate normalized Role_Name + Module_Name groups, quarantining every row in each duplicate group;
- exact action-cell validation: actual Boolean or trimmed case-insensitive string TRUE/FALSE only; no YES/NO, 1/0, numeric, blank, null or coercion;
- missing non-Administrator role/resource coverage against the frozen seven-role and 27-resource registries;
- stable reporting of malformed/unknown/duplicate identities and row references.

Stable diagnostic records include: `code`, `severity`, `sourceRowNumbers`, `permissionIds` (when present), `roleKey`, `resourceKey`, `actionKey`, `observedType`, `requiredDisposition`. Do not include unnecessary personal data or arbitrary raw cell values. Diagnostics are sorted by code, then roleKey, resourceKey, actionKey, then ascending sourceRowNumbers. Row references within each diagnostic are ascending.

Recommended initial codes:
- `SNAPSHOT_INVALID_ENVELOPE`
- `HEADER_MISSING`, `HEADER_DUPLICATE`, `HEADER_UNEXPECTED`, `HEADER_ORDER_MISMATCH`
- `ROW_CELL_COUNT_MISMATCH`, `ROW_NUMBER_INVALID`, `ROW_NUMBER_DUPLICATE`, `ROW_NUMBER_ORDER_INVALID`
- `PERMISSION_ID_BLANK`, `PERMISSION_ID_MALFORMED`, `PERMISSION_ID_DUPLICATE`
- `ROLE_BLANK`, `ROLE_UNKNOWN`, `RESOURCE_BLANK`, `RESOURCE_UNKNOWN`
- `ROLE_RESOURCE_DUPLICATE`, `ROLE_RESOURCE_MISSING`
- `ACTION_VALUE_BLANK`, `ACTION_VALUE_MALFORMED`
- `GRANT_CANDIDATE_APPLICABILITY_UNRESOLVED`
- `ADMIN_ROW_DIAGNOSTIC_ONLY`
- `APPLICABILITY_REGISTRY_UNRESOLVED`

## 7. Administrator row semantics

Administrator rows are included in all physical integrity checks: row shape, ID validity/duplication, role/resource recognition, duplicate composite identity and action-cell type validation.

Administrator rows do not contribute to non-Administrator role/resource coverage. Their action flags are never read as trusted global authority, never converted into effective grants, and never used to restrict or establish Administrator access. A structurally valid Administrator row is reported as `ADMIN_ROW_DIAGNOSTIC_ONLY`; malformed fields retain their specific error codes as well.

## 8. Outcome model

The validator returns:
- `inputIntegrityStatus`: PASS or FAIL based only on snapshot envelope and structural checks.
- `applicabilityStatus`: UNRESOLVED until a complete approved legacy applicability registry is supplied.
- `migrationReadiness`: always BLOCKED while applicability is unresolved, or whenever structural errors exist.
- `diagnostics`: stable ordered exception list.
- `summary`: counts by diagnostic code and structural category.
- `fingerprints`: headerFingerprint and contentFingerprint.
- `provenance`: contractId, registryVersion, environmentLabel, snapshotTimestamp and sourceIdentityRef.

The report must not expose an `effectivePermissions` map or label any unresolved TRUE as an authorized grant. A clean structural report is not a preflight pass for migration.

## 9. Proposed v1 decision points requiring explicit review

The following are proposals, not approved decisions:
1. Empty role/resource alias registry; no runtime normalizer reuse.
2. Edge-trim + ASCII case-insensitive matching for canonical role labels; edge-trim + exact case-sensitive resource matching.
3. All 27 × 7 legacy applicability cells remain UNRESOLVED until a separate evidence-backed registry is approved.
4. Row order and physical row numbers are included in the content fingerprint.
5. Snapshot timestamp/environment/source reference are provenance fields excluded from content fingerprint.
6. Administrator rows are structurally validated and diagnostic-only, never authority.
7. Structural validation may be implemented independently, but migration readiness remains BLOCKED while applicability is unresolved.

## 10. Implementation and acceptance boundary

After review of the proposals above, implement the pure validator and Node tests with no Apps Script services. Tests must cover deterministic golden hashes, row-order sensitivity, type distinctions, every diagnostic family, duplicate quarantine, Administrator diagnostics, unresolved applicability blocking and zero mutation/side effects.

Do not connect the validator to Sheets, a WebApp endpoint, seed/migration/bootstrap functions, or target Assignment grants. Do not read or modify any live permission rows. Do not promote DEP-102, PMS-SEC-019, TST-SEC-021, any XWP or WP-02 status from this proposal.

## 11. Safety and cost

The contract and future pure validator are repository-local and use the existing Node.js test toolchain. No paid service, additional operating cost, live environment, credential or external service is required.
