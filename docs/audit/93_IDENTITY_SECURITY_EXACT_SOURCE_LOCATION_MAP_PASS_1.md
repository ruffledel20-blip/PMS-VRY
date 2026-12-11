# 93 — Identity and Security Exact Source-Location Map — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — exhaustive field dependency mapping  
**Review type:** Read-only source-line and caller mapping  
**Status:** Principal source locations mapped; indirect integrations and runtime behavior remain NOT VERIFIED.

## 1. Scope and limits

This pass maps source locations for the seven identity/security tables across Security.gs, Code.gs, Database.gs, Governance.gs, FreshDatabaseAdminBootstrap.gs, index.html and Presentation.html.

Line numbers refer to the current audit/repository-review source snapshot. They will change if source files are edited; refresh them before any implementation. This is not a runtime trace and no live data was inspected.

## 2. Users

| Field family | Source locations | Principal behavior |
|---|---|---|
| User_ID, Email, Full_Name, Role_Name, Role_ID, Is_Active, Position, Department, Department_Or_Team | Code.gs 59–112 | apiGetBootstrapData builds client bootstrap user/profile projections and assigned Project IDs. |
| User_ID, Email, Role_Name, Role_ID, Is_Active | Security.gs 555–620 | Authentication resolves Google email to one User, requires unique User_ID, checks active flag, resolves global role and builds auth context. |
| Role_Name, Role_ID, Email, Full_Name, User_ID | Security.gs 245–320, 555–620 | Effective permissions and page access use global Users role; user profile fields feed context. |
| User_ID, Role_Name, Role_ID, Email, Full_Name, Department, Position | Code.gs 277–620 | apiCreateUser creates user, optional credential, assignment synchronization, audit and rollback after-image checks. |
| User_ID, Role_Name, Role_ID, Email, Full_Name, Department, Position, Updated_At | Code.gs 650–940 | apiUpdateUser validates role/email/admin rules, updates profile, revokes sessions, syncs assignments, audits and rolls back. |
| User_ID, Is_Active, Role_Name, Email | Code.gs user deactivation/deletion paths and Security.gs auth/session paths | Deactivation and deletion must preserve credential/session/assignment/audit safeguards. |
| User_ID, Email, Full_Name, Role_Name, Role_ID | index.html 8313–8754; Presentation.html 7310–7516 | User/admin list, edit, create, toggle and delete client projections. UI does not authorize server operations. |
| User_ID, Role_Name, Role_ID, Is_Active | FreshDatabaseAdminBootstrap.gs 192–280 | First Administrator creation after verified fresh-database checks. |

**Unresolved:** Role_Name versus Role_ID authority and precedence; whether Department and Department_Or_Team are aliases; all API response projections; all export/report exposure.

## 3. Auth_Credentials

| Field family | Source locations | Principal behavior |
|---|---|---|
| Credential_ID, User_ID, Username, Password_Salt, Password_Hash, Is_Active, Failed_Attempts, Locked_Until, Created_At, Updated_At | Security.gs 624–705 | Header constants, credential creation, username/User_ID lookup and hashed password record. |
| User_ID, Username, Is_Active, Failed_Attempts, Locked_Until | Security.gs 800–855 | Password login, failed attempt/lockout update and credential validation. |
| User_ID, Credential_ID, Is_Active, Updated_At | Code.gs 318–320, 674–681, 700–720, 743–760 | User create/update, credential disable when promoting to Administrator, rollback snapshots. |
| Auth_Credentials headers | Database.gs 2000–2040 and security migration block | Migration/header compatibility; verify exact current line range before implementation. |

**Security boundary:** Password_Salt and Password_Hash must never be returned to browser, ordinary logs, export, audit snapshots or error payloads. Keep hash algorithm/iteration migration versioned and preserve legacy login compatibility.

## 4. Auth_Sessions

| Field family | Source locations | Principal behavior |
|---|---|---|
| Session_ID, Token_Hash, User_ID, Username, Identity_Email, Auth_Method, Created_At, Expires_At, Revoked_At | Security.gs 624–625 | Exact session header contract. |
| Token_Hash, Session_ID | Security.gs 705 onward | Token digest lookup and session uniqueness. |
| User_ID, Token_Hash, Auth_Method, Created_At, Expires_At | Security.gs 857–875, 952–966 | Password/Google login session creation; raw bearer token is not persisted. |
| User_ID, Revoked_At | Security.gs logout/session revocation helpers; Code.gs 718–720, 700–760 | Logout, user role/email changes and account lifecycle revocation. |
| User_ID uniqueness | Security.gs 998 onward | Session identity uniqueness checks. |

**Observed configuration:** eight-hour expiry and SHA-256 token digest. Exact logout audit policy and retention remain unresolved.

## 5. Role_Permissions

| Field family | Source locations | Principal behavior |
|---|---|---|
| Role_Name, Module_Name, Can_* | Security.gs 245–320 | getEffectiveRolePermissions_ reads rows, normalizes role/module and constructs effective permission map. |
| Role_Name, Module_Name, Permission_ID, Can_* | Security.gs 281–320, 334–420 | seedDefaultPermissions_ and initializeDefaultRolePermissions seed/validate default role matrix. |
| Role_Name, Module_Name, Can_* | Security.gs 441–490 | Management view-all policy update. |
| Role_Name, Module_Name | FreshDatabaseAdminBootstrap.gs 223–241 | First-admin bootstrap validates complete default permission matrix and duplicate pairs. |
| Role_Permissions | index.html 544 onward; Presentation.html 526 onward | Permission-management UI/read view. |
| Role_Name, Module_Name, Can_* | Database.gs security migration around 2009–2025 | Header/schema and seed migration; verify exact line range before edits. |

**Required:** unique normalized Role_Name + Module_Name; reject duplicates before Map construction. Existing hard-coded role ceilings remain authoritative over stored grants.

## 6. Project_Assignments

| Field family | Source locations | Principal behavior |
|---|---|---|
| Assignment_Status, Is_Active | Code.gs 120–135 | isProjectAssignmentActive_ defines legacy blank status behavior and active flag semantics. |
| User_ID, User_Email, Project_ID | Code.gs 138–147 | getUserAssignedProjectIds_ uses OR matching by User_ID or email (PMS-SEC-003). |
| User_ID, User_Email, Project_ID, Assigned_Role, Project_Role, Assignment_Status, Is_Active, Assigned_By, Assigned_At, Assignment_Date, Last_Updated | Code.gs 149–216 | syncUserProjectAssignments_ matches by OR, writes new/updated assignments, and currently writes both role fields from global user role. |
| User_ID, User_Email, Assigned_Role, Project_Role, Assignment_Status, Is_Active, Last_Updated | Code.gs 277–620 | User creation, assignment synchronization, rollback and exact after-image checks. |
| User_ID, User_Email, Assigned_Role, Project_Role, Assignment_Status, Is_Active, Last_Updated | Code.gs 650–940 | User profile update, assignment sync and rollback. |
| User_ID, User_Email, Project_ID, Assignment_Status, Is_Active | Security.gs 603–618 | buildAuthenticatedUserContext_ uses assignment membership to build assignedProjectIds. It does not use Assigned_Role to build permissions. |
| Project_ID, assignedProjectIds | Security.gs 2400–2456 | assertProjectAssignment_ checks Project membership; assertPermission_ checks ctx.permissions derived from global Users role. |
| User_ID, User_Email, Project_Role, Assigned_Role, Assignment_Status, Is_Active, Assigned_By, Assigned_At, Assignment_Date, Last_Updated | Database.gs 2250–2300 | Security migration backfills/creates assignment rows and role fields. |
| User_ID, Email, Role_Name, Assigned_Project_IDs | Code.gs 90–112 | Bootstrap data exposes Project IDs and global user role; assignment roles are not projected as effective role. |
| Assignment_ID and workload fields | index.html 4885–5025; Presentation.html 4146–4278 | Team_Workload list/edit/delete; this is a separate Assignment_ID namespace from Project_Assignments. |

**Critical owner-contract mismatch:** Document 72 defines Assigned_Role as application authorization. Current Security.gs builds permissions from Users.Role_Name/Role_ID and checks Project_Assignments only for membership. See PMS-SEC-008. Project_Role is descriptive and must not grant access. Do not change role resolution without full endpoint/page permission census and tests.

## 7. Audit_Logs

| Field family | Source locations | Principal behavior |
|---|---|---|
| Audit_ID, Timestamp, User_Email, User_Name, Action, Module_Name, Record_ID, Previous_Value, Updated_Value, Reason_For_Change | Security.gs 2450 onward | writeAuditLog_ builds event record and persists generated Audit_ID. |
| Audit_Logs permission ceiling | Security.gs 6–20, 129, 206, 234, 2414 | Server role ceiling restricts audit access; page access is separately constrained. |
| Audit history UI | index.html and Presentation.html admin/audit views | Read-only display projection; must not expose secret payloads. |
| Audit rollback helpers | Code.gs, Governance.gs, EVM.gs, ChangeSet.gs | Mutations capture prior audit IDs and remove newly created failed-operation audit rows when compensating. |

**Required next trace:** every writer's before/after payload sensitivity, truncation/size handling, reason requirement, actor identity and record ID scope. Stable actor User_ID and Assignment_ID are not present in current manifest.

## 8. System_Settings and Script Properties

| Setting/configuration | Source locations | Principal behavior |
|---|---|---|
| System_Settings allowlist | Code.gs 59–112 | apiGetBootstrapData explicitly avoids serializing entire sheet and exposes only enable_financial_module. |
| PM_DATABASE_SPREADSHEET_ID | Database.gs getMasterSpreadsheet_ and database ID helpers | Master spreadsheet binding; configured inaccessible target fails closed. |
| PM_DATABASE_BINDING_OWNER_EMAIL | FreshDatabaseAdminBootstrap.gs 76 onward | Expected deploying owner identity. |
| PM_INITIAL_ADMIN_EMAILS, PM_INITIAL_ADMIN_NAMES_JSON | FreshDatabaseAdminBootstrap.gs bootstrap helpers | First-admin identity input and optional display-name map. |
| PM_TEST_DATABASE_SPREADSHEET_ID | FreshDatabaseAdminBootstrap.gs 29–34 | Dedicated TEST spreadsheet ID for TEST bootstrap convenience path. |
| PM_ADMIN_EMAILS | Security.gs trusted Administrator allowlist helpers; FreshDatabaseAdminBootstrap.gs successful setup path | Trusted Administrator email allowlist; bootstrap can write property of executing script (PMS-SETUP-002). |
| Digest config property | Code.gs readPhase17Config_, apiSaveDigestTriggerConfig, scheduled trigger handler | Serialized trigger schedule/recipients/Project configuration. Exact constant and full schema need a dedicated inventory. |
| PMS_ENABLE_GEMINI_PRESENTATION_GENERATION, PMS_ALLOW_BILLABLE_GEMINI_USAGE | Presentation generation gates in Code.gs | Both exact true required for billable external generation; keep disabled unless separately approved. |

No property values were read. Complete Script Properties writer/reader/owner/sensitivity inventory remains pending.

## 9. Findings and owner decisions connected to this map

- PMS-SEC-003: inconsistent User_ID/email OR matching.
- PMS-SEC-008: Assigned_Role not used by authorization resolver.
- PMS-DATA-021: Project_Role overwritten by global application role.
- PMS-SEC-005/006/007: auth schema/session/permission uniqueness issues.
- PMS-AUDIT-002/003: stable actor/assignment attribution and redaction/size policy.
- PMS-SETTINGS-001: incomplete settings registry.
- PMS-SETUP-001/002/003 and PMS-SEC-004: bootstrap/maintenance identity and environment guards.
- P0-D-03 resolved by Document 72; this source map records implementation divergence, not a request to reopen the owner decision.

## 10. Remaining work

1. Recheck exact source line ranges at implementation time.
2. Trace all endpoints that consume ctx.permissions and pageAccess, including triggers, reports, exports and admin tools.
3. Inventory every System_Settings key and Script Properties read/write.
4. Complete audit writer before/after payload classification and actor identity.
5. Build pure offline tests for role resolution, assignment scope, identity conflicts, duplicate permission pairs, credential/session lifecycle and secret redaction.
6. Do not mark identity/security fields Ready for TEST contract until all direct/indirect callers and tests are mapped.

## 11. Safety

Read-only source-location map. No live users, passwords, hashes, sessions, Project assignments, permissions, audit records, settings, Script Properties, spreadsheet IDs or triggers were accessed. No source or data changed.
