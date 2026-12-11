# 86 — Identity and Security Writer/Reader/Authorization Caller Matrix — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — field-level writer/reader/caller matrix  
**Review type:** Read-only source and caller census  
**Status:** First-pass static matrix; live records and runtime behavior NOT VERIFIED.

## 1. Scope

Reviewed identity/security field references across:
- Security.gs
- Code.gs
- Database.gs
- Governance.gs
- FreshDatabaseAdminBootstrap.gs
- InitialSetup.gs
- index.html
- Presentation.html

Focused fields/tables:
Users, Auth_Credentials, Auth_Sessions, Role_Permissions, Project_Assignments, Audit_Logs, System_Settings.

No user/credential/session/assignment/permission/audit/settings data or Script Properties were inspected. No function was executed and no source/data changed.

## 2. Writer/reader/caller matrix

| Table / field family | Principal writers | Principal readers / consumers | Contract notes |
|---|---|---|---|
| Users identity/profile | Code.gs: apiCreateUser, apiUpdateUser, apiDeactivateUser, apiDeleteUser; FreshDatabaseAdminBootstrap.gs first-admin path; Database.gs migration helpers | Security.gs authentication/context builders; Code.gs apiGetBootstrapData, user/admin APIs; index.html and Presentation.html user/admin tables/forms; Governance.gs active Project user resolver | User_ID is principal identity. Email/name are snapshots/attributes. Role_Name/Role_ID alias precedence remains incomplete. |
| Auth_Credentials | Security.gs: createPasswordCredential_, password reset/admin paths, login failure/lockout updates; Database.gs auth-table migration helper | Security.gs: apiLoginWithPassword, credential lookup, account lifecycle; Code.gs user update/deactivate/delete paths | Password_Salt/Password_Hash are secrets; exclude from browser payloads, logs, exports and ordinary audit snapshots. |
| Auth_Sessions | Security.gs: apiLoginWithPassword, apiLoginWithGoogleCredential, revokeUserAuthSessions_, logout/session lifecycle; Database.gs migration helper | Security.gs: findValidAuthSession_, current-user context, session uniqueness checks; Code.gs user update/deactivate/delete rollback paths | Token_Hash only; raw bearer token must never be persisted. Eight-hour expiry observed. |
| Role_Permissions | Security.gs: seedDefaultPermissions_, initializeDefaultRolePermissions, management view policy updates; FreshDatabaseAdminBootstrap.gs validates default role matrix; Database.gs security migration | Security.gs: getEffectiveRolePermissions_, assertPermission_, page access; index.html/Presentation.html permissions management UI | Role_Name + Module_Name is composite identity; duplicate pairs must fail closed; server role ceilings override UI. |
| Project_Assignments | Code.gs: syncUserProjectAssignments_, apiCreateUser, apiUpdateUser, apiDeactivateUser and rollback helpers; Database.gs runPMSecurityMigration_; FreshDatabaseAdminBootstrap.gs first-admin assignment path | Security.gs buildAuthenticatedUserContext_, assertProjectAssignment_; Code.gs getUserAssignedProjectIds_, project/team/bootstrap readers; Governance.gs assertGovernanceProjectUser_; index.html/Presentation.html user/project/workload views | Current readers use assignment membership; some use User_ID OR email. Assignment_ID is distinct from Team_Workload.Assignment_ID. |
| Audit_Logs | Database.gs / Security.gs shared writeAuditLog_; many Code.gs/Governance.gs/EVM.gs/ChangeSet.gs audited mutations; setup/bootstrap/migration paths | Security.gs permission ceilings; Code.gs audit views/history, digest history, rollback helpers; index.html/Presentation.html audit displays | Actor currently email/name snapshot, no stable User_ID or exact Assignment_ID in every path; redaction/size contract incomplete. |
| System_Settings | No general writer located in reviewed Code.gs/Security.gs/Database.gs/Governance.gs paths; setup/maintenance and Script Properties require full repository census | Code.gs apiGetBootstrapData reads allowlisted enable_financial_module; index.html/Presentation.html navigation visibility; Script Properties have separate configuration paths | Browser exposure must remain allowlist-only; UI visibility is not authorization. Setting key/type/default/owner/sensitivity catalog incomplete. |

## 3. Confirmed identity resolution paths

### 3.1 Authentication and global application role
- Security.gs authentication resolves the signed-in email to one Users row and requires a unique, nonblank User_ID.
- Authentication role is computed from Users.Role_Name or Users.Role_ID.
- buildAuthenticatedUserContext_ calls getEffectiveRolePermissions_ using that global user role and the Role_Permissions table.
- Page access is likewise computed from that global user role.
- Project_Assignments are then used to build the set of assigned Project_ID values.
- assertProjectAssignment_ checks whether the Project_ID is in the caller's assignedProjectIds. It does not evaluate the matching assignment's Assigned_Role.

### 3.2 Assignment identity matching
- Security.gs buildAuthenticatedUserContext_ matches assignment rows when User_Email matches OR User_ID matches.
- Code.gs getUserAssignedProjectIds_ and syncUserProjectAssignments_ use the same OR pattern.
- Code.gs apiUpdateUser and apiDeactivateUser have related email/User_ID fallback paths.
- Governance.gs assertGovernanceProjectUser_ uses a safer User_ID-authoritative pattern.
- The source therefore has inconsistent identity semantics across readers/writers (PMS-SEC-003).

### 3.3 Role field writer/reader mismatch — new finding

**Owner-confirmed Document 72:**
- Assigned_Role is the role permission used to determine access to application modules and functions.
- Project_Role is the person's function within a particular Project.
- The two fields must be independent; changing one must not silently update the other.

**Observed source behavior:**
- Security.gs builds the effective permission map from Users.Role_Name or Users.Role_ID, not from Project_Assignments.Assigned_Role.
- Security.gs assertProjectAssignment_ checks Project membership only; it does not select or apply the current Project_Assignments.Assigned_Role.
- Code.gs syncUserProjectAssignments_ writes both Assigned_Role and Project_Role from the user's global Users.Role_Name/Role_ID.
- Code.gs apiUpdateUser synchronizes both assignment fields from the edited global user role.
- Database.gs security migration backfills both assignment fields from Project_Role or Users.Role_Name.
- The scanned UI templates display the global user Role_Name; no Project_Assignments Assigned_Role authorization consumer was found in the reviewed files.

### PMS-SEC-008 — Assigned_Role is not used by the authorization resolver

**Severity:** High (authorization contract mismatch).  
**Area:** Identity / Project assignment / RBAC.

**Evidence:** The owner-approved definition in Document 72 assigns application authorization meaning to Project_Assignments.Assigned_Role. The current runtime authorization path derives effective permissions from Users.Role_Name/Role_ID and uses Project_Assignments only to establish Project membership. The reviewed source does not consume Assigned_Role when evaluating a module/action permission. Existing writers also overwrite Assigned_Role and Project_Role together from the global user role.

**Potential impact:** A Project assignment's Assigned_Role may not control module/function access as the owner defined. If different Projects are intended to carry different application access roles, current authorization may instead apply one global Users role across all assigned Projects. Changes to Project_Assignments.Assigned_Role may have no effect on access, while editing Users.Role_Name may rewrite both assignment role fields. No live assignment rows or deployed behavior were inspected, so actual user exposure is NOT VERIFIED.

**Required remediation/design:**
1. Treat the owner-approved Document 72 definition as the business authority.
2. Determine the effective role for a Project-scoped request from that Project's unique active Project_Assignment.Assigned_Role, resolved by stable User_ID.
3. Apply the existing Role_Permissions matrix and hard-coded server role ceilings to that role; no role can exceed the ceiling.
4. Keep global trusted Administrator identity/allowlist behavior as an explicit global exception, not a Project_Role fallback.
5. Fail closed on missing/duplicate assignment, unknown Assigned_Role, User_ID/email conflict or role outside supported catalogue.
6. Stop synchronizing Project_Role from Users.Role_Name. Assigned_Role may only change through the explicit application-role assignment workflow; Project_Role through the Project-function workflow.
7. Inventory every module/page/API permission decision before cutover. Test both templates, direct RPC, exports, reports, background triggers and legacy wrappers.
8. Preserve existing role ceilings and provide a migration mapping for current assignment rows; do not mass-update live roles based on the global user role.
9. Add negative tests proving Project_Role never grants access, Assigned_Role changes affect only the intended Project scope, and a role assigned in Project A does not leak into Project B.

**Disposition:** Confirmed static mismatch between owner-approved field semantics and the reviewed authorization implementation. It is distinct from PMS-SEC-003 identity matching and PMS-DATA-021 Project_Role overwrite. No code/data changed.

## 4. Field-specific dictionary decisions and unresolved items

- Users.Role_Name and Role_ID: identify authoritative key, supported role catalogue and compatibility precedence.
- Project_Assignments.Assigned_Role: owner-confirmed application authorization role; determine per-Project effective-role resolution and role ceiling.
- Project_Assignments.Project_Role: owner-confirmed Project function; inventory existing values before controlled vocabulary.
- Project_Assignments.Assignment_Status and Is_Active: retain distinct fields but define truth table; blank status legacy-active behavior has no retirement date.
- Assigned_By, Audit User_Email/User_Name, and all Changed_By/Approved_By fields: define stable actor User_ID plus display snapshots.
- Assigned_At and Assignment_Date: timestamp semantics observed; determine whether they are distinct events. Preserve historical date-only outliers.
- Auth_Method: exact enum and legacy values.
- Audit action/module keys, before/after JSON, size/redaction, retention and actor identity.
- System_Settings and Script Properties: complete key/value registry, type/default/owner/sensitivity/write permissions and browser exposure.
- Credential/session fields: exact lifecycle, retention, expiry, revocation and secret handling.

## 5. Offline and TEST acceptance matrix

1. User_ID populated and matching email; User_ID populated with conflicting email; blank User_ID with unique email; blank User_ID with duplicate email.
2. Duplicate User_ID, duplicate Credential_ID, duplicate Session_ID and duplicate Token_Hash.
3. Duplicate Role_Name + Module_Name rows, invalid Boolean capabilities and role-ceiling violations.
4. Per-Project Assigned_Role resolution for a user with different roles in Projects A and B.
5. Project_Role changes never affect module access; Assigned_Role changes never rewrite Project_Role.
6. Users.Role_Name changes do not silently rewrite Project_Role; any global-role behavior is explicitly approved and tested.
7. Deactivation, credential reset, email change and role change revoke the intended sessions and preserve rollback.
8. Audit records contain correct actor identity and redact credential/session/share-token material.
9. System_Settings browser allowlist and Script Properties secret isolation.
10. All current page/API/report/export/trigger permission decisions match the owner-approved role contract.
11. Duplicate/foreign assignment and inactive assignment fail closed.
12. Last trusted Administrator safeguards remain intact.

Offline tests must be pure and use Node built-ins. Apps Script/Sheets/Drive/Script Properties operations require a verified isolated TEST environment and explicit approval.

## 6. Next caller-matrix work

1. Complete exact field-level source-line map for identity/security writers and readers, including bootstrap, migration, delete/deactivate, rollback and all admin API response projections.
2. Build the Project/hierarchy matrix next, including Task/Sub-Task ancestry, progress, quality, EVM, schedule, archive, report/export and both HTML templates.
3. Then map Schedule/Governance, Quality/EVM, Progress/Workload/Reports and operational tables.
4. Update the central findings register and owner decision register before any implementation.
5. Only after the full matrix is complete should the canonical JSON source be drafted.

## 7. Safety

Static source/caller review only. No live identity records, passwords, tokens, sessions, assignments, permission rows, audit logs, settings, Script Properties, deployment settings or triggers were accessed. No source or data changed. Production remains untouched.
