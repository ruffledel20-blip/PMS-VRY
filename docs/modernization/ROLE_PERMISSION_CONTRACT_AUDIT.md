# Role Permission Contract Audit

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** CURRENT SOURCE VERIFIED; TARGET CONTRACT PROPOSED, NOT IMPLEMENTED  
**Related decisions/findings:** DEC-008, DEC-009, DEC-013; PMS-SEC-001, PMS-SEC-002, PMS-SEC-009, PMS-SEC-014; DEP-073, DEP-100, DEP-101

## 1. Current schema contract

The `ROLE_PERMISSIONS` table is physically represented by the `Role_Permissions` tab and currently has ten manifest headers:

`Permission_ID, Role_Name, Module_Name, Can_View, Can_Create, Can_Edit, Can_Delete, Can_Approve, Can_Import, Can_Export`.

The field dictionary contains ten corresponding field definitions. `Permission_ID` is a generated PRM identifier; `Role_Name` is classified against `REQUIRED_SYSTEM_ROLES`; `Module_Name` is a controlled resource key against `SYSTEM_MODULES`; the seven `Can_*` fields are Boolean permission flags.

Current code declares:
- 27 `SYSTEM_MODULES` resource keys.
- 7 `REQUIRED_SYSTEM_ROLES`: Administrator, Project Director, Project Manager, Assistant Project Manager, Management, Project Team Member and Client.
- 7 `PERMISSION_ACTIONS_`: view, create, edit, delete, approve, import and export.

DEC-013 additionally binds archive and restore as separate actions. The current manifest, dictionary, action vocabulary and Role_Permissions table do not yet contain `Can_Archive` or `Can_Restore`.

## 2. Current resolver and seed behavior

### Effective permission resolver

`getEffectiveRolePermissions_()` currently:
- builds a map keyed by normalized `Role_Name + Module_Name`;
- silently lets a later duplicate row overwrite an earlier row;
- loops only the known `SYSTEM_MODULES` keys;
- applies `getRolePermissionCeiling_()` as a hard-coded cap;
- allows configured flags to reduce but not exceed the role ceiling;
- treats a missing role/resource row as inheriting the server-side role ceiling;
- treats a missing role/resource row as the role ceiling; for an existing row, a blank flag evaluates false in the resolver, although the additive seed later fills blank cells from the role ceiling.

This conflicts with DEC-009's Administrator-configurable grants and creates row-order-dependent behavior under duplicate identities (DEP-073 / PMS-SEC-009). Missing permission data must not silently inherit broad access in the target design.

### Additive seed

`seedDefaultPermissions_()`:
- seeds every required role/resource pair using `getRolePermissionCeiling_()`;
- fills blank existing action cells from that same ceiling;
- preserves explicit TRUE/FALSE values;
- maps existing rows by normalized role/resource identity, so duplicate rows are not rejected and later rows can replace earlier rows in the in-memory map;
- has no lifecycle fields yet.

The owner-run `initializeDefaultRolePermissions()` bootstrap is not an Administrator-managed runtime permission editor. Do not repurpose the current ceiling-based seed as a silent grant migration.

### Duplicate and unknown identities

`getEffectiveRolePermissions_()` and `seedDefaultPermissions_()` do not reject duplicate normalized role/resource rows. Unknown resource rows do not become entries in the effective map because only `SYSTEM_MODULES` is iterated; unknown roles do not match a normalized required role. They are not consistently surfaced as integrity exceptions. `applyManagementViewAllPagesPolicy_()` has a special duplicate check, but that does not protect the general resolver or seed.

## 3. Current Administrator management API and UI

- `apiGetRoleAccessAdminData()` is a read endpoint. It returns role-permission rows and user rows only to an Administrator context; user fields matching password/secret/token/hash are stripped.
- No authenticated role-permission create/update/delete endpoint was found in the reviewed Code.gs function inventory. The UI path therefore has no runtime save action for the matrix.
- Both `index.html` and `Presentation.html` render the Role Permissions Matrix as a read-only table.
- Both templates derive `roleHeaders` with `Object.keys(roleRows[0]).slice(0, 8)`. The current ten-column schema therefore hides at least `Can_Import` and `Can_Export` in the rendered matrix. Future Archive/Restore columns would also be hidden by this fixed slice.
- The matrix has no demonstrated per-change reason/confirmation or permission-change audit write path.

This is more than a UI polish issue: DEC-009 is not operationally configurable through the current Administrator UI/API.

## 4. Recommended target contract

The following is the recommended fail-closed design. It is a technical proposal and does not authorize schema or runtime changes.

### Identity and validation

1. Canonical identity is one normalized `Role_Name + Module_Name` pair per row. Enforce it through preflight and write-time validation; the spreadsheet must not be treated as if it has a native composite unique constraint.
2. Validate every role against the approved role registry and every resource against the approved resource registry. Unknown role/resource values are integrity exceptions, never grant sources.
3. Duplicate normalized pairs must fail closed for that pair and be surfaced to the trusted Administrator. Never select first-row-wins or last-row-wins. Preserve conflicting historical rows until an explicit reconciliation decision; do not auto-delete or merge them.
4. Resolve a non-Administrator action only from one unambiguous permission row and one valid explicit Boolean field. Missing row, missing column, blank, malformed value, unknown action or duplicate identity means DENY.
5. Trusted Administrator global authority remains derived from the trusted identity control under DEC-008, not from a configurable permission row or the text value `Administrator` alone.

### Action fields

- Retain the existing seven action fields.
- Add `Can_Archive` and `Can_Restore` for DEC-013.
- The PMO resource matrix proposes only one additional common action verb: `dispatch` for manual digest email sending. Deck generation uses `create`; bearer-token operations are separated into a `Client_Presentation_Tokens` resource using existing View/Edit/Archive actions. Add `Can_Dispatch` only if that resource/action matrix is approved; do not add generic `publish` or `manage_links` verbs without a source-backed need.
- Unsupported actions for a resource resolve to DENY; the UI should display only applicable actions while preserving the canonical schema contract.

### Seed and migration

- Do not infer Archive/Restore from Edit or any other existing grant.
- Do not infer missing row grants from a role ceiling.
- Build a read-only preflight report for missing, duplicate, unknown and malformed role/resource/action records before any migration.
- Produce a reviewed explicit role/resource/action mapping. Only after approval should a deterministic TEST migration add or update rows.
- The seed/bootstrap must never overwrite explicit TRUE/FALSE values, select one of duplicate rows, or silently create broad grants. Missing non-Administrator grants should remain denied until the approved mapping is applied.
- Keep the trusted Administrator global identity outside ordinary project-role grants; if an Administrator row is retained for display, it must not be the source of global authority.

### Administrator management contract

- Provide a trusted-Administrator-only write endpoint with strict role/resource/action/value validation.
- The endpoint must reject unknown actions, duplicate identities, ambiguous target rows and attempts to change trusted Administrator identity controls.
- Require an explicit reason for each grant/revocation. Record actor identity, role, resource, action, previous value, new value and reason in the existing append-only audit trail; permission changes must not be silently overwritten.
- Use lock-protected, single-row updates with read-back verification. Do not expose a browser-only permission editor without backend enforcement.
- Both templates must render the complete action matrix from the server-provided schema, not a hard-coded first-eight-column slice. The UI must reflect effective grants and distinguish trusted global authority from ordinary role grants.

### Page and endpoint parity

- Page visibility must derive from the same effective resource View grants unless a page is explicitly classified as trusted-Administrator-only system administration.
- Every backend endpoint must independently enforce the effective action; UI hiding is not authorization.
- Project assignment, record ownership, active/archived Project constraints, source-module View checks, approval segregation and other genuine system invariants remain independent of module/action grants.
- DEC-013 Archive/Restore actions must be enforced separately from Edit and remain distinct for Projects and WBS_Structure.

## 5. Design decisions still required

The following remain open for the next design pass:
- Approve the proposed resource keys in `PMO_PERMISSION_RESOURCE_ACTION_MATRIX_AUDIT.md` and decide whether to add the single proposed `dispatch` action field; token management is proposed as a separate resource using existing View/Edit/Archive actions.
- Review the proposed initial Archive/Restore role mapping; it is not approved.
- Define how an administrator may grant a permission to a role/resource where no current row exists, while preserving uniqueness and audit history.
- Define the exact fail-closed presentation for duplicate/unknown rows so administrators can remediate them without granting access.
- Decide whether permission-change audit events require additional fields or can be represented fully by the existing Audit_Logs contract.

## 6. Status

The current schema, resolver, seed, API and UI behavior above is source-verified. The target contract is a recommendation, not an approved implementation specification. No source code, manifest, dictionary, Role_Permissions row, Script Property, TEST data or production resource was changed.
