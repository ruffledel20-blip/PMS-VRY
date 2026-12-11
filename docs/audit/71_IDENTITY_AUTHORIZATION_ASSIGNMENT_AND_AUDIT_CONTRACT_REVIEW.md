# 71 — Identity, Authentication, Authorization, Assignment and Audit Contract Review — Pass 1

**Branch:** `audit/repository-review`  
**Review type:** Read-only source and caller trace  
**Status:** First semantic pass completed for the seven identity/security tables; live spreadsheet data and deployed behavior remain unverified.

## 1. Scope and method

Reviewed `DatabaseSchemaManifest.gs`, `Database.gs`, `Security.gs`, `Code.gs`, `FreshDatabaseAdminBootstrap.gs`, `InitialSetup.gs` and relevant callers in `index.html` on this review branch.

This is static source inspection. No spreadsheet, Script Properties, user records, credential rows, session rows, permission rows, deployment settings or audit history were accessed. No functions were executed and no application source was changed.

## 2. Table inventory and field groups

The manifest and `DB_CONFIG.TABS` agree on all seven table key/name pairs.

| Table | Headers | Semantic groups |
|---|---:|---|
| Users | 11 | User identity, contact/profile, department/team, role, active state, creation/update timestamps |
| Auth_Credentials | 10 | Credential identity, User_ID link, username, password salt/hash, active state, failed attempts, lock expiry, timestamps |
| Auth_Sessions | 9 | Session identity, token digest, User_ID link, username/email identity, auth method, creation/expiry/revocation timestamps |
| Role_Permissions | 10 | Permission identity, role, module, View/Create/Edit/Delete/Approve/Import/Export flags |
| Project_Assignments | 12 | Assignment identity, user identity, Project_ID, project/assigned roles, lifecycle status/active flag, assigning actor and dates |
| Audit_Logs | 10 | Audit identity/time, actor email/name, action/module/record, before/after JSON, reason |
| System_Settings | 2 | Setting key and setting value |

The runtime manifest currently provides headers, not complete field-level semantic definitions. The canonical dictionary must still define field types, required/nullable/default behavior, uniqueness, sensitivity, retention, relationships and test coverage. Do not infer these from header names alone.

## 3. Confirmed protections and existing design

### 3.1 Users

- User creation validates supported system roles, required profile values, email syntax and field lengths.
- Password-login usernames are normalized to lowercase and constrained to 3–64 characters using letters, digits, dot, underscore and hyphen.
- Password-login accounts require a temporary password of at least 12 characters; Administrator accounts are excluded from password login.
- User creation validates requested Project_ID values against existing Projects before creating the account.
- User update/deactivation paths use a shared script lock, re-read the target while locked, and include compensating rollback logic for multi-table changes.
- User administration responses project an explicit profile field set rather than returning credential/session records. The governance endpoint also removes fields whose names match password, secret, token or hash.
- Both `Role_Name` and `Role_ID` are written/read for compatibility. `Department` and `Department_Or_Team` are also read with fallback behavior. These aliases need an explicit canonical-field and deprecation contract.

### 3.2 Auth_Credentials

- Passwords are not stored as plaintext in the reviewed creation path. The code derives a password hash using a per-credential salt and an HMAC-SHA-256 iterative routine configured for 120,000 iterations.
- Username lookup rejects zero or multiple matches; the locked re-read also checks unique Credential_ID and exactly one credential per User_ID before accepting a login.
- Failed password attempts are tracked. The reviewed login path locks after five failed attempts for 15 minutes and resets the counter after a successful login.
- Credential mutations invalidate the credential-table cache; credentials are intentionally excluded from the shared low-volatility table cache.

These are positive source-level controls, not a cryptographic implementation certification or a live authentication test.

### 3.3 Auth_Sessions

- Bearer tokens are generated randomly and only their SHA-256 digest is stored in `Token_Hash`; the raw token is returned to the client after successful login.
- Session expiry is eight hours in the reviewed configuration. Session lookup checks token-digest uniqueness, Session_ID presence/uniqueness, expiry and revocation.
- Logout revokes the current session. User lifecycle and password-reset paths revoke associated sessions under a lock and include restoration logic.
- Sessions are excluded from the low-volatility table cache.

### 3.4 Role_Permissions

- Effective permissions are constrained by server-side role ceilings. A configured row cannot grant a permission above the role's ceiling.
- A missing role/module row inherits the server-defined ceiling. Explicit configured values can reduce access.
- Default permission seeding is additive: it appends missing role/module combinations and fills blank permission fields without overwriting explicit TRUE/FALSE values.
- Administrator permission evaluation is handled separately from ordinary role rows. The privileged Administrator identity also requires the trusted-admin allowlist.
- Role_Permissions is cached for 45 seconds and has explicit cache invalidation in the seeding path.

### 3.5 Project_Assignments

- Assignment synchronization checks that requested Project_ID values exist.
- The synchronization path detects multiple active assignments for the same user/project and missing or duplicate active Assignment_ID values before changing that user's assignments.
- An assignment is active only when its status is blank or Active and its operational flag is not false. Unknown/terminal statuses fail closed; blank status/flag remain accepted for legacy compatibility.
- The assignment table is not placed in the shared table cache.

### 3.6 Audit_Logs

- The common writer creates an AUD-prefixed Audit_ID and records timestamp, actor email/name, action, module, record ID, JSON before/after values and a reason.
- User create/update/deactivate/reset/delete flows call the common audit writer. Password/session flows also create authentication audit events; the password-login audit payload records the authentication method rather than the raw bearer token.
- User deletion retains historical audit rows while removing the associated user profile, credentials and sessions.
- The current audit identity records email/name, but not stable actor User_ID or exact Assignment_ID. This is already tracked by **PMS-AUDIT-002**.

### 3.7 System_Settings

- The dashboard reads System_Settings but only exposes the explicitly allowlisted `enable_financial_module` key to the browser. It does not serialize the entire settings sheet.
- The browser uses that value to control financial-module navigation visibility; server-side permissions remain a separate authorization boundary.
- No general System_Settings write endpoint was located in the reviewed Code.gs/Security.gs call paths. The dictionary must identify the authoritative setting writers (if any), allowed keys, value types, defaults and server-side enforcement for each setting.

## 4. Findings and contract gaps

### 4.1 PMS-SEC-003 — identity matching uses User_ID OR email (confirmed and expanded)

The assignment identity match is not consistent with the preferred authoritative-identity rule:

- `buildAuthenticatedUserContext_` matches assignment rows when either User_Email matches or User_ID matches.
- `getUserAssignedProjectIds_` uses the same OR condition.
- `syncUserProjectAssignments_` also uses the OR condition when finding existing active rows.
- The assignment synchronization path writes both `Project_Role` and `Assigned_Role` from the user's global role.

A row with a populated User_ID that belongs to one user but an email belonging to another can therefore be attributed to either identity in these paths. This is a potential cross-account project-access and attribution defect if conflicting data exists; no live conflicting row was inspected.

**Recommended contract:** populated User_ID is authoritative. Email fallback is permitted only when User_ID is blank and the email resolves to exactly one Users row. If both are populated but resolve to different users, fail closed and require data repair. Apply the same resolver to readers, writers, deactivation, deletion, reporting and migration adapters.

**Owner decision:** P0-D-03 is RESOLVED by the owner clarification recorded in Document 72. `Assigned_Role` is the application module/function access role; `Project_Role` is the person's role within the Project. Keep them separate, use Assigned_Role (or its explicitly approved authoritative access-role source) for authorization, and never use Project_Role as an authorization fallback. See Document 72 for implementation consequences and change boundaries.

### 4.2 PMS-SEC-005 — authentication entry points can create or alter auth-table structure

`ensureHybridAuthTables_` is called by password and Google login entry points. It can create a missing Auth_Credentials or Auth_Sessions sheet, create a header row, or append missing headers to an existing sheet.

This means an authentication request is also a schema-mutating operation. The helper does not enforce the manifest's exact ordered header contract, reject duplicate headers, or distinguish a verified TEST database from a production database before adding missing columns.

This behavior may be intended as legacy compatibility, but it is unsuitable as an implicit migration mechanism for security-critical tables.

**Recommendation:** separate a read-only auth-schema validator from an explicit, owner-authorized TEST migration. Normal login should fail closed with a clear configuration error if required auth tables/headers are missing or ambiguous. Do not silently reorder or delete historical columns. Any change requires a verified TEST environment, backup/restore and regression tests.

### 4.3 PMS-SEC-006 — session context does not re-check User_ID uniqueness

The password and Google login entry points check that the matching Users row and User_ID are unique at login. Later, `getCurrentUserContextUncached_` resolves the session's User_ID with a first-match lookup (`.find`) and does not independently reject multiple Users rows with that User_ID.

If duplicate User_ID values are introduced through manual sheet edits, import or historical corruption after login, a session may resolve to the first matching profile rather than failing closed.

**Recommendation:** resolve session User_ID to exactly one Users record on every uncached authentication-context build. Missing, blank or duplicate User_ID must invalidate the context and require administrative data repair. Add duplicate-ID checks to import dry-run and identity diagnostics.

### 4.4 PMS-SEC-007 — duplicate Role_Name/Module_Name permission rows are not rejected

`getEffectiveRolePermissions_` builds an in-memory map keyed by normalized Role_Name and Module_Name. If duplicate rows exist, the later row replaces the earlier row. The additive seed path uses the same logical key and likewise does not independently reject duplicates.

The server-side role ceiling limits privilege escalation, but contradictory duplicate rows can make the effective reduction of permissions dependent on sheet row order.

**Recommendation:** require exactly one row per normalized Role_Name + Module_Name pair and one unique nonblank Permission_ID per row. Diagnose duplicates read-only and fail closed for the affected permission pair until repaired. Do not auto-delete or merge rows.

### 4.5 PMS-AUDIT-003 — audit snapshot redaction and size policy are not explicit

`writeAuditLog_` JSON-stringifies the caller-supplied previous and updated objects without a central field-level redaction or payload-size policy. Reviewed user and authentication call sites appear to pass profile or event summaries rather than raw password/token material, and no confirmed credential disclosure was found.

However, the generic writer is shared by many modules. Its safety therefore depends on every caller remembering not to pass secrets or unnecessarily sensitive fields.

**Recommendation:** define a field sensitivity classification in the canonical dictionary and add a central audit serializer that allowlists or redacts sensitive fields, limits payload size, handles serialization errors predictably and records a safe truncation/reference marker. Never log raw bearer tokens, passwords, password hashes/salts, OAuth tokens or private configuration values.

### 4.6 PMS-AUDIT-002 — actor identity remains incomplete

The Audit_Logs contract stores User_Email and User_Name, but not stable actor User_ID or the exact Assignment_ID used for project-scoped authorization. This makes historical attribution vulnerable to email/name changes and makes it difficult to reconstruct which assignment authorized an action.

Retain the existing finding. The eventual contract should preserve stable actor User_ID, identity source, and (where applicable) Assignment_ID or a durable authorization-scope reference, without copying secrets into the audit record.

### 4.7 PMS-SETTINGS-001 — System_Settings remains an untyped key/value store

The two-column schema does not define allowed keys, value types, defaults, sensitivity, owner, scope, validation or change history. The browser currently receives only the allowlisted `enable_financial_module` key, which is a positive data-minimization control, but UI visibility is not an authorization control.

**Recommendation:** enumerate every setting and define stable key, type, default, allowed values, sensitivity, read scope, write authority, cache invalidation and whether it is merely a UI preference or a server-enforced policy. Keep credentials, tokens and secret configuration in Script Properties or an appropriate secret store, not ordinary settings rows.

## 5. Lifecycle and transfer-path observations

- `apiStartFreshDatabase` explicitly clears Project_Assignments together with operational project data, while preserving Users, Auth_Credentials, Auth_Sessions, Role_Permissions, System_Settings, Audit_Logs and the API request ledger. The audit message also describes assignment clearing and identity preservation. This is intentional source behavior; it is not permission to run the reset.
- Full database backup uses a complete spreadsheet copy.
- Database import enumerates the configured database tables (excluding API_Request_Ledger) and the three auxiliary tables. This includes the seven identity/security tables, so an import can replace the target's Users, credentials, sessions, permission matrix, assignments, settings and audit history with the source versions. The existing backup/rollback and administrator gates are important, but the user-visible impact of replacing identity state must be made explicit in any future TEST import workflow.
- User lifecycle functions include rollback snapshots for credentials, sessions, assignments, trusted-admin allowlist and audit events. Deletion is blocked when governed records or assignment history require retention; deactivation is the preservation-oriented alternative.
- The dedicated first-Administrator bootstrap validates a blank fresh database and writes the trusted-admin allowlist to Script Properties. The separate legacy `InitialSetup.gs` also defines a global `initializeFirstAdministrator` function. The duplicate global-name/bootstrap risk remains **PMS-SETUP-001** and **PMS-SETUP-002**; do not run either bootstrap during this audit.

## 6. UI and API caller trace

- `index.html` calls `apiCreateUser` and `apiUpdateUser` for user administration and uses the role-access endpoint to render governance administration.
- The user administration UI warns that permanent deletion removes profile, password credentials and sessions while retaining assignment history and audit logs; it recommends deactivation where records must be preserved.
- The governance endpoint returns role permissions and user assignment data only to an Administrator; its user projection removes fields matching password/secret/token/hash.
- The dashboard response exposes only the allowlisted financial-module setting and a constrained user projection when the caller has Users_Admin view permission.
- The UI hides finance navigation based on both the setting and page access. Server authorization remains required for every protected operation.
- A complete Audit_Logs reader/export/UI route trace remains open; page-level access metadata alone is not proof that every audit reader is correctly authorized.

## 7. Required static acceptance tests

Before any runtime or data migration work, add offline tests (Node.js built-ins only) for:

1. Unique nonblank User_ID and Email identity resolution; normalized email uniqueness.
2. User_ID-authoritative assignment matching; email fallback only for blank User_ID; conflicting identity fails closed.
3. Unique Credential_ID, normalized Username and one credential per User_ID.
4. Password/session secret redaction in every audit payload, including nested objects and error paths.
5. Session token digest uniqueness, Session_ID uniqueness, expiry and revocation behavior.
6. Exactly one permission row per normalized Role_Name + Module_Name; unique Permission_ID; role ceiling cannot be exceeded.
7. Project_Assignment active-state legacy compatibility, unknown-state fail-closed behavior, duplicate active assignment rejection and Project_ID validity.
8. Explicit field-level contracts for Project_Role versus Assigned_Role and for assignment date/timestamp semantics.
9. System_Settings key allowlist, type/default validation and client-visible allowlist.
10. Audit actor User_ID and assignment/scope reference coverage.
11. Import dry-run inventory for identity/security tables, with an explicit source-to-target replacement summary and backup/rollback checks.
12. Start-fresh preservation/clearing contract: preserve identity/auth/permission/settings/audit; clear project assignments and operational records; never execute as part of static tests.

## 8. Status and next phase

- Seven identity/security tables: header inventory and principal source paths reviewed.
- Live row-level uniqueness, data consistency, sharing permissions, Script Properties and deployed behavior: **NOT VERIFIED**.
- Findings added for the next consolidated register pass: PMS-SEC-005, PMS-SEC-006, PMS-SEC-007, PMS-AUDIT-003, PMS-SETTINGS-001. Existing PMS-SEC-003 and PMS-AUDIT-002 are expanded, not closed.
- Owner decision P0-D-03 (Project_Role versus Assigned_Role) remains open. Other routine technical defaults remain delegated to the project manager.
- No source-code, spreadsheet, Script Properties, deployment, branch protection or production change was made.

**Next review:** Project register and five-level execution hierarchy field coverage, including Project ownership, project assignments, Module/Activity/Task/Sub-Task relationships and their shared identity references.


## 9. Owner clarification recorded after this review

The project owner confirmed that `Assigned_Role` is the role permission used for access to application modules and functions, while `Project_Role` is the person's role within the Project. This resolves P0-D-03. The fields must be validated, displayed, changed and audited independently. The earlier finding that assignment synchronization writes both fields from the user's global role remains a source-level behavior requiring a future TEST-only correction plan; this decision does not authorize a code or data change.

Authoritative decision record: [Document 72 — Owner Decision: Project_Role and Assigned_Role Semantic Separation](72_OWNER_DECISION_PROJECT_ROLE_AND_ASSIGNED_ROLE_SEMANTICS.md).
