# 94 — PMS-SEC-008 Recommended Resolution: Project-Scoped Assigned_Role Authorization

**Status:** Recommended technical design; not implemented  
**Basis:** Owner-confirmed P0-D-03 in Document 72 and delegated technical/project-management authority  
**Safety:** Static source review only. No source, live records, Script Properties or deployment changed.

## 1. Recommendation

Adopt a two-level authorization model:

1. The global Users role is the maximum permission ceiling a user may receive anywhere in the application.
2. Project_Assignments.Assigned_Role is the effective application access role within each specific Project.
3. Project_Assignments.Project_Role is the person's descriptive Project function only and never grants permissions.

For ordinary users, effective Project permission is the intersection of the global role policy and the role assigned to that Project:

effective(Project, Module, Action) = globalRolePermission AND projectAssignedRolePermission.

This permits a Project assignment to restrict a globally capable user, but never to elevate them above their global maximum.

## 2. Why this fits the existing architecture

- Security.gs getRolePermissionCeiling_ defines a hard-coded server-side ceiling for the existing seven roles.
- getEffectiveRolePermissions_ applies that ceiling; configured Role_Permissions rows may reduce access but cannot exceed the ceiling.
- buildAuthenticatedUserContext_ currently derives ctx.permissions from Users.Role_Name/Role_ID and only collects Project IDs from Project_Assignments.
- assertPermission_ uses those global permissions for Project modules, then separately checks assignment membership. This is the PMS-SEC-008 mismatch.
- assertPageAccess_ also derives page access from the global role.
- Code.gs syncUserProjectAssignments_ copies the global role into both Assigned_Role and Project_Role for new and existing assignments, conflicting with P0-D-03.

The recommended model reuses the existing role ceilings and Role_Permissions vocabulary. It does not introduce arbitrary client-supplied permissions or new role names.

## 3. Trusted Administrator exception

Preserve the existing trusted Administrator allowlist as a distinct platform-wide authority:
- Only an authenticated, trusted global Administrator may use the existing global administrative override.
- Assigned_Role = Administrator must never make an ordinary user a global Administrator.
- Project assignment APIs must not let a user assign themselves or another user a role above their permitted authority.
- Administrator overrides and role changes must be audited.
- Preserve current global Administrator behavior unless a separate security review explicitly changes it.

## 4. Project assignment resolution

For every Project-scoped API request:
1. Resolve the principal from the server-validated session or Google identity.
2. Resolve exactly one active Project_Assignments row for the authenticated immutable User_ID and requested Project_ID.
3. Apply PMS-SEC-003: populated User_ID is authoritative; email fallback is allowed only when User_ID is blank and the email resolves uniquely. Conflicting populated identity values fail closed.
4. Reject missing, inactive, duplicate or ambiguous assignments. Never infer access from Project_Role, email alone, a client payload role or cached Project membership.
5. Normalize Assigned_Role against the existing controlled role catalogue. Blank or unknown values fail closed for Project operations.
6. Resolve the assigned role's permission matrix on the server and intersect it with the global user's permission ceiling.
7. Enforce the result in every API endpoint. UI visibility is supplemental only.

The server must load Assigned_Role from the database. Never trust a client-supplied role or permission object.

## 5. Page and navigation behavior

- Global/platform pages such as Users & Permissions and global Audit Logs remain controlled by trusted global role policy.
- Project workspace pages are evaluated against the selected Project's effective Assigned_Role permissions.
- Without a selected Project, do not infer Project-specific page access from global role alone.
- A user assigned different roles in different Projects sees navigation/actions change when switching Project context.
- Every endpoint remains independently protected.
- Public Client Presentation access continues to use its separate share-token/public-projection policy.

## 6. Assignment UI and write behavior

Clearly separate three fields:
- Global Application Role — maximum system authority.
- Project Access Role (Assigned_Role) — module/function access within a selected Project.
- Project Function (Project_Role) — operational role in that Project.

Use the existing seven controlled roles initially: Administrator, Project Director, Project Manager, Assistant Project Manager, Management, Project Team Member and Client. Do not create new role values or alter role ceilings in this change.

Correct syncUserProjectAssignments_ so:
- Updating Users.Role_Name does not rewrite Project_Assignments.Assigned_Role or Project_Role.
- Updating Project_Role does not alter Assigned_Role.
- Updating Assigned_Role does not alter Project_Role.
- A new assignment requires explicit access role and Project function, or a separately approved visible default; never silently copy the global role.
- Role changes capture before/after values, actor, Project_ID, Assignment_ID and reason in audit history.

## 7. Legacy transition

1. Produce a read-only inventory of active assignments: User_ID, email consistency, Project_ID, global role, Assigned_Role, Project_Role, active status and duplicate/ambiguous identity indicators.
2. Classify blank/unknown roles, legacy copied global roles, conflicting identities, duplicate assignments and missing User/Project references.
3. Produce a proposed per-row mapping preview. Do not infer Project_Role from Assigned_Role.
4. Review exceptions and mappings before any data change.
5. Apply an approved mapping only in a separately verified TEST copy with backup, readback and rollback.
6. Run authorization regression tests before production rollout.
7. Unknown or ambiguous rows remain denied for protected Project operations until corrected; provide a controlled Administrator remediation path. No silent fallback role.

## 8. Implementation sequence

1. Complete the endpoint/page permission census, including all assertPermission_, assertProjectAssignment_, assertPageAccess_, ctx.permissions and ctx.pageAccess consumers.
2. Fix PMS-SEC-003 identity resolution and PMS-SEC-007 duplicate Role_Name/Module_Name validation first.
3. Implement pure permission functions using explicit global role, Assigned_Role, Module and configured rows; no spreadsheet writes.
4. Build a per-request Project authorization context from the unique active assignment. Do not mutate global ctx.permissions in place or reuse a permission cache across Projects.
5. Enforce backend authorization before updating navigation/UI.
6. Correct assignment writers and synchronization; add independent field-level audit.
7. Add offline tests, then isolated TEST integration tests.
8. Only after TEST evidence and explicit production approval plan production rollout.

## 9. Minimum acceptance tests

Positive:
- Global Project Manager + Project Assigned_Role Project Team Member receives only the intersection.
- Global Project Team Member + Assigned_Role Project Manager cannot gain Project Manager-only actions.
- Global Project Director + Assigned_Role Client receives only Client-level view rights.
- Same user has Project Manager in Project A and Client in Project B; permissions change by Project_ID.
- Explicit Role_Permissions restrictions reduce access in both layers.
- Trusted global Administrator retains existing audited global override.

Negative:
- Blank, unknown, missing, inactive or duplicate assignment is denied.
- Project_Role = Project Manager with Assigned_Role = Client grants no management permissions.
- Client-supplied role/permission fields are ignored.
- Changing global role does not rewrite assignment role/function.
- Changing Assigned_Role does not rewrite Project_Role; changing Project_Role does not affect permissions.
- Project A assignment cannot authorize Project B.
- User cannot assign a role above their own authority.
- Hidden UI controls cannot bypass endpoint authorization.

## 10. Design cautions

- The current ctx.permissions is global and cached for a request. Build an explicit Project authorization context; include Project_ID and Assignment_ID in any cache key or resolve per request.
- Role_Permissions remains keyed by normalized Role_Name + Module_Name; reject duplicate pairs before building a map.
- Page access currently has separate role-specific logic. Reconcile it with module/action permissions so there are not two conflicting policy sources.
- Classify Project-less portfolio/global APIs separately.
- Role permission is necessary but not sufficient for self-approval, separation-of-duties, Quality verification and other workflow rules.
- Role assignment management itself must be protected against privilege escalation.

## 11. Decision status

This is the recommended technical resolution, pending owner review. P0-D-03 is already approved; this document does not reopen that semantic decision. No source code, data, Role_Permissions, Project_Assignments, Script Properties, deployment or production behavior changed.
