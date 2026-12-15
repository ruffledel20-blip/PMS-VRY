# Role Permission Preflight Specification

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** DESIGN SPECIFICATION — READ-ONLY; NOT IMPLEMENTED  
**Related decisions/artifacts:** DEC-008, DEC-009, DEC-013; ROLE_PERMISSION_CONTRACT_AUDIT.md; PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md; DEP-073

## 1. Purpose

Define a deterministic, zero-cost, read-only preflight for a frozen `Role_Permissions` snapshot before any schema extension, role-grant migration, seed operation or runtime authorization change.

The preflight must not repair, normalize, delete, merge, reorder or write permission rows. It produces an exception report for explicit review.

## 2. Inputs

The preflight consumes a read-only snapshot of:
- `Role_Permissions` rows and the exact header row;
- the approved role registry (currently `REQUIRED_SYSTEM_ROLES`);
- the approved resource registry (currently `SYSTEM_MODULES`; PMO candidate resources are excluded until approved);
- the approved action registry (currently seven actions plus DEC-013 Archive/Restore once their schema change is separately authorized);
- an explicit, versioned list of permitted legacy aliases, if any.

Each run records environment label (Develop, TEST or Production), snapshot timestamp, source spreadsheet identity reference, header fingerprint, row count and a deterministic content fingerprint. Do not place credentials, bearer tokens or unnecessary personal data in the report.

## 3. Read-only validation sequence

1. **Header validation:** compare exact headers with the approved schema version. Report missing, duplicate, unexpected and reordered headers. Missing action columns deny that action for every non-Administrator role in the snapshot.
2. **Permission ID validation:** report blank IDs, malformed IDs and duplicate Permission_ID values. Rows sharing a duplicate ID are ambiguous update targets and must be quarantined from management writes.
3. **Role validation:** normalize only through the approved role alias map. Report unknown/blank roles; never promote an unknown role to a known role by fuzzy matching.
4. **Resource validation:** require an exact approved canonical resource key after trim. Report unknown/blank resources; do not silently map legacy aliases unless they are explicitly included in the versioned alias list.
5. **Composite identity validation:** group by normalized `Role_Name + Module_Name`. Report every group with more than one row. A duplicate group is quarantined as a whole: no row is selected and every action for that pair resolves DENY until an explicit reconciliation is approved.
6. **Action value validation:** for every approved action column, accept only actual Boolean values or exact case-insensitive string values `TRUE` / `FALSE` after trim. Report blank, null, `YES/NO`, `1/0`, numeric, formula-error or any other value as malformed. Malformed or blank values resolve DENY; never infer from Edit or role names.
7. **Coverage validation:** for each configurable non-Administrator role and each approved resource, require exactly one row. Report missing pairs. Missing pairs resolve DENY. Trusted Administrator global authority is identity-based under DEC-008; Administrator permission rows, if present for legacy display, do not create or constrain global authority and are not used as a grant source.
8. **Action applicability validation:** report grants for actions not applicable to a resource according to the approved resource/action matrix. Such grants must not be silently honored; they remain quarantined pending review.
9. **Registry drift validation:** report role/resource/action keys present in the snapshot but absent from the approved registry, and approved keys missing from the snapshot. Keep proposed PMO keys outside the approved registry until the corresponding design is approved.

## 4. Deterministic report format

The report contains:
- Run metadata and source fingerprint;
- Header/schema mismatch summary;
- Permission ID exceptions;
- Unknown role/resource exceptions;
- Duplicate composite identity groups (all row IDs and source row numbers);
- Missing role/resource pairs;
- Blank/malformed action cells;
- Unsupported action grants;
- Per-role/resource effective outcome after fail-closed rules;
- A remediation queue with recommended human review, never automatic mutation.

Each exception includes stable code, severity, row reference(s), role/resource/action (where safe), observed value category and required decision. Do not include full user profiles or secret values.

## 5. Effective authorization rules after preflight

- One valid row + one explicit TRUE: candidate grant, still subject to trusted system, Project assignment, ownership and all other independent checks.
- One valid row + explicit FALSE: DENY.
- Missing row, missing action column, blank/malformed flag, duplicate composite identity, duplicate Permission_ID affecting the row, unknown role/resource/action or unsupported action/resource combination: DENY.
- Administrator global authority: derived only from the trusted Administrator identity; never from a row value or role label.
- A preflight pass does not itself authorize a migration or change runtime access. It only certifies the snapshot's structural conformance to the selected schema/registry version.

## 6. Remediation protocol

1. Capture and fingerprint the source snapshot; preserve the original export unchanged.
2. Review each duplicate or unknown identity and decide whether it is a genuine legacy record, a typo, an obsolete resource or an identity collision.
3. Document approved resolution for each exception. Never auto-delete, merge, rename or grant.
4. Produce a proposed corrected snapshot as a separate artifact; do not overwrite the source.
5. Run the same preflight against the proposed snapshot and compare fingerprints and exception counts.
6. Only after explicit TEST authorization, apply an approved mapping to isolated TEST and verify row counts, IDs, values, authorization outcomes and audit history.
7. Production remains untouched until explicit authorization after TEST acceptance.

## 7. Acceptance criteria

- Same input snapshot and registry version produce byte-for-byte deterministic diagnostics.
- No spreadsheet mutation, permission write, seed, ID generation or normalization occurs.
- Every missing, duplicate, unknown or malformed identity/value is reported and resolves DENY.
- The source Role_Permissions snapshot has structurally classified Role_Name + Module_Name pairs; this is source integrity only and does not establish target authorization coverage.
- Administrator global authority is never inferred from Role_Permissions.
- Report does not expose credentials, bearer tokens or unnecessary personal data.
- Preflight output can be retained as audit evidence and compared across Develop, TEST and Production without conflating their data.

## 8. Status

This is a read-only design specification. No live permission rows were inspected, and no preflight was run. No code, sheet, permission, Script Property, TEST data or production resource was changed.


## 9. Target assignment-grant preflight boundary

This specification's current Role_Permissions input and Role_Name + Module_Name checks apply only to the legacy source snapshot. They must not be reused as the target authorization identity.

The target preflight, after schema approval, must consume:
- active and inactive Project_Assignments with stable Assignment_ID, User_ID, Project_ID and lifecycle status;
- the approved canonical 28-resource registry and nine-action applicability matrix;
- assignment grant records keyed by Assignment_ID + canonical Resource_Key;
- exact Boolean values for the nine action fields;
- trusted Administrator identity allowlist status as a separate input, never inferred from role label or grant rows.

Target acceptance:
1. Every effective non-Administrator authorization resolves exactly one active Project Assignment for the authenticated User_ID and requested Project_ID.
2. Every assignment/resource grant identity is unique; duplicate, missing, unknown or malformed identity/value resolves DENY.
3. New assignments have no effective grants; explicit all-FALSE rows are permitted but never imply a grant.
4. Project_Role/Assigned_Role changes do not create, revoke, reset or inherit grants.
5. No grant crosses Assignment_ID or Project_ID boundaries.
6. Unsupported, conditional, trusted-Administrator-only and system-only action cells in the 28×9 applicability matrix cannot become ordinary assignment grants.
7. Trusted Administrator global authority is checked independently of assignment grant rows.

No target assignment-grant preflight can be run until the target permission schema and source-to-assignment migration contract are approved. No implementation or TEST authorization is implied.


## 10. Trusted-Administrator-only source and grant management

The target preflight and grant editor are not ordinary Project Assignment capabilities. Trusted Administrator identity is required to inspect or change Users_Admin, Project_Assignments, assignment grants, Audit_Logs, System Readiness, triggers, Script Properties and database transfer/reset. Users_Admin action flags cannot be granted to non-Administrators; the assignment grant editor itself is Administrator-only and cannot be authorized by a grant it administers.


## 11. Assignment lifecycle and identity preflight

Before any assignment grant can be effective, the target preflight must validate the parent Project_Assignments row:
- Assignment_ID is present, unique and stable.
- User_ID resolves to exactly one Users record; User_Email, when present, matches that same User_ID.
- Project_ID resolves to exactly one active Project.
- Assignment_Status is exactly Active and Is_Active is explicitly true; blank, unknown, terminal, malformed or contradictory values deny.
- There is no duplicate active Assignment_ID or duplicate active User_ID/Project_ID pair.
- Role snapshots are not used as authorization inputs.
- Inactive assignment grant rows remain historical and cannot authorize. A new Assignment_ID after re-assignment starts with no effective grants.
- Legacy email-only assignment rows require controlled unique resolution and explicit migration review; do not automatically fan out Role_Permissions rows to them.


## 12. Proposed target assignment-grant storage checks

For each active Project_Assignments.Assignment_ID, the approved target grant store is expected to contain exactly 28 unique rows, one for each canonical Resource_Key. Every row must contain all nine explicit Boolean fields. All-FALSE values are valid; missing rows, duplicate pairs, unknown resource keys, blank/null/malformed values or invalid parent identity deny.

The target preflight must also:
- verify the exact 28 × active-assignment expected row count;
- verify Assignment_ID + Resource_Key uniqueness;
- validate Assignment_ID -> one Project_Assignments row -> one stable User_ID and one active Project_ID;
- reject non-active/blank/unknown/contradictory assignment lifecycle values;
- reject TRUE in N/A/SYS applicability cells and validate C cells against their conditional rules;
- confirm role changes do not alter grant rows/versions;
- confirm assignment deactivation makes grants ineffective without deleting history;
- confirm new Assignment_ID rows initialize all nine actions FALSE and do not inherit previous assignment grants;
- keep all source checks read-only and deterministic.

The candidate table name and field list in section 61 are not approved until the schema/manifest/dictionary review is complete.


## 13. Grant row field/type and audit integrity preflight

The target preflight must verify:
- exact approved header order and no duplicate/missing/unknown headers;
- Assignment_Permission_ID nonblank, unique and immutable;
- Assignment_ID + Resource_Key unique and Assignment_ID FK valid;
- Resource_Key is one exact canonical key;
- all nine Can_* fields are actual Boolean values and satisfy the applicability matrix;
- Grant_Version is a positive integer;
- Created_By/Updated_By actor snapshots and timestamps are present where required;
- every successful grant mutation has exactly one matching append-only Audit_Logs event with actor, Assignment_ID, Project_ID, Resource_Key, before/after values, version and reason;
- no successful write can persist without audit read-back; failed partial writes restore the before-image or surface a controlled rollback failure;
- stale Expected_Grant_Version requests deny without mutation.

The source Role_Permissions and current Audit_Logs schemas are migration evidence only. Target field order/types and audit columns must be approved in the canonical manifest and field dictionary before implementation.


## 14. Read-only source migration inventory and environment comparison

The Role_Permissions migration inventory requires independent TEST, DEVELOP and PRODUCTION snapshots of Role_Permissions, Project_Assignments, Users and Projects. Preserve raw headers, values, cell types, row numbers, row counts and file hashes.

The report must classify source duplicates, unknown roles/resources, ambiguous aliases, malformed/missing action values, Administrator rows, role-fan-out risks, unresolved Assignment_ID/User_ID/Project_ID identities and inactive/invalid assignments. No row is copied to target grants based on Role_Name alone.

Target mapping is explicit per Assignment_ID + canonical Resource_Key. Source Role_Permissions action values are references for review only; every target TRUE requires an Assignment_ID-specific reason and trusted-Administrator approval. Unresolved cases remain FALSE/DENY. Compare environments independently; never merge or synchronize Production data.

The live Google Sheets row inventory has not been populated because the Google Drive connector is unavailable in this workspace. This spec can be prepared from repository evidence, but row-level migration classification requires read-only CSV exports or authorized connector access. No source sheet was accessed or changed.
