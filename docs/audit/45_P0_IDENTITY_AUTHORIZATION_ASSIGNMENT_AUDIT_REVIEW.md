# 45 — P0 Identity, Authorization, Project Assignment, and Audit Contract Review

## 1. Scope and safety

Read-only static review of the identity and authorization path across:

- `Security.gs`: Google/password authentication, credential/session handling, role policy, permission evaluation, API guards, project assignment enforcement, and audit writer.
- `Code.gs`: user creation/update/deactivation/deletion, project assignment synchronization, and user administration reads.
- `Database.gs` and `DatabaseSchemaManifest.gs`: table registry and declared identity/security headers.

Reviewed ref: `audit/repository-review` (application source remains unchanged from the reviewed `main` source at this point).

No Apps Script endpoint was invoked. No spreadsheet, user record, credential, session, Script Property, trigger, or deployment was accessed at runtime or changed. No password, token, email allowlist value, or personal record was read.

This is static evidence, not a live security certification.

## 2. Identity and authentication contracts observed

### User identity

The manifest declares `Users` with:

- `User_ID` — generated user record identity.
- `Email` — Google identity / account email where present.
- `Full_Name`, `Position`, `Department`, `Department_Or_Team`.
- `Role_Name`, `Role_ID`.
- `Is_Active`, `Created_At`, `Updated_At`.

Google-account resolution requires exactly one matching email row, a nonblank `User_ID`, exactly one matching `User_ID`, and an active user. Ambiguous email or user IDs fail closed in the inspected authentication paths.

The application supports password-only accounts for non-Administrator roles. Administrator accounts must authenticate through a trusted Google identity; password-only Administrator creation/login is rejected.

### Password credentials

The manifest and runtime header list agree on `Auth_Credentials`:

`Credential_ID`, `User_ID`, `Username`, `Password_Salt`, `Password_Hash`, `Is_Active`, `Failed_Attempts`, `Locked_Until`, `Created_At`, `Updated_At`.

Observed controls:

- Username is normalized to lowercase and must be unique.
- One password credential per `User_ID` is enforced during credential creation and rechecked at login.
- Passwords are stored as a salted HMAC-SHA-256 PBKDF2-like derived hash using 120,000 iterations; plaintext passwords are not stored in the credential row.
- Login re-reads credential and user state under a script lock before completing authentication.
- Five failed attempts trigger a 15-minute lock; failed-attempt increments are serialized under a script lock.
- Password reset replaces salt/hash, clears failed attempts/lock, revokes existing sessions, audits the reset, and has compensating rollback logic.
- Password credential fields are not returned by the inspected user-list response.

The hashing routine is custom application code. Its implementation and operational performance still require isolated security review and test vectors before it is treated as a certified password-hashing implementation.

### Authentication sessions

The manifest and runtime header list agree on `Auth_Sessions`:

`Session_ID`, `Token_Hash`, `User_ID`, `Username`, `Identity_Email`, `Auth_Method`, `Created_At`, `Expires_At`, `Revoked_At`.

Observed controls:

- Bearer tokens are generated from two UUID values; only a SHA-256 digest is stored in `Token_Hash`.
- Session lookup rejects duplicate token hashes, blank/duplicate session IDs, revoked sessions, and expired sessions.
- Password and Google sessions have an eight-hour configured lifetime.
- Google sessions bind the verified identity email to the registered user's email.
- Password reset, account deactivation, role/email changes, and account deletion revoke or remove related sessions under lock, with read-back/rollback checks in the inspected paths.
- Google sign-in verifies audience, authorized party when present, issuer, verified email, subject, expiry, issue time, and a bounded token age before creating a session.
- Google login session creation uses the shared record-and-audit helper.

`ensureHybridAuthTables_()` is called by authentication paths. It creates missing credential/session tabs and appends missing required headers under a script lock. This is an intentional lazy-initialization behavior in the inspected code, but it means authentication can perform schema writes. Keep this behavior behind a documented, TEST-verified schema policy; do not run it against production as an audit or repair step.

### Trusted Administrator identity

The trusted Administrator email list is stored in Apps Script Script Properties under `PM_ADMIN_EMAILS`, not in the spreadsheet. Reads/writes are normalized and use a script lock. Administrator authentication requires both an Administrator role in the Users record and a matching trusted email.

The separation is important: the trusted allowlist belongs to the executing Apps Script project. Preserve the already-recorded bootstrap warning PMS-SETUP-002; never assume a target spreadsheet selects the Script Properties namespace.

## 3. Authorization and role-permission contracts

The server-side role policy in `Security.gs` is a permission ceiling:

- Administrator has the full server-defined module/action ceiling.
- Project Director, Project Manager, and Assistant Project Manager have broad project-workspace access but are denied `Users_Admin` and `Audit_Logs`.
- Management is read-only for its listed workspace modules.
- Client is read-only and limited to explicitly listed client-facing modules.
- Project Team Member receives narrower per-module permissions.

The `Role_Permissions` table can reduce permissions but cannot grant beyond the server-side ceiling. Missing matrix rows inherit the server policy. This is a useful defense-in-depth control and must be preserved.

The effective permission builder indexes rows by normalized `Role_Name` plus `Module_Name`. A duplicate role/module pair is overwritten by whichever row is encountered last. The owner-run permission initializer has duplicate-pair validation, but the inspected per-request permission builder does not independently reject duplicate pairs. This is a data-integrity/test item: add a free static/TEST check for duplicate composite keys and define a fail-closed runtime response before relying on the matrix as an audited configuration source. The server-side ceiling still limits any resulting grant.

Private API access is constrained by an explicit allowlist and authentication wrappers. `assertPermission_()` checks authentication, module/action permission, required Project_ID, project assignment, and archived-project write restrictions. `assertProjectAssignment_()` uses the authenticated context's assigned project IDs; it does not independently reread the assignment table on every API call. The context is rebuilt per Apps Script request and is also cleared around dispatcher calls.

## 4. Project assignment contract and security finding

The manifest declares `Project_Assignments` with:

`Assignment_ID`, `User_ID`, `User_Email`, `Project_ID`, `Project_Role`, `Assigned_Role`, `Assignment_Status`, `Is_Active`, `Assigned_By`, `Assigned_At`, `Assignment_Date`, `Last_Updated`.

Observed lifecycle behavior:

- An assignment is active when its status is blank (legacy compatibility) or `Active`, and its `Is_Active` flag is not explicitly false.
- Unknown/non-active status values fail closed.
- User creation and update validate requested Project_ID values against the Projects table.
- Assignment synchronization detects multiple active assignments for the same user/project and missing/duplicate active assignment IDs before it proceeds.
- User deactivation revokes active or inconsistent assignment flags; reactivation does not automatically restore old assignments.
- User deletion is blocked when assignment history exists, preserving the lifecycle record.
- User administration mutations use script locks, before/after images, read-back checks, and compensating rollback patterns.

### PMS-SEC-003 — Project assignment identity uses an ambiguous User_ID-or-email match

- **Severity:** High (potential cross-account project-scope inheritance; affected stored rows not inspected).
- **Area:** Authentication / Project_Assignments / authorization.
- **Evidence:** `buildAuthenticatedUserContext_()` in `Security.gs` includes an assignment when either `User_Email` matches the authenticated user's email **or** a nonblank `User_ID` matches the user ID. `getUserAssignedProjectIds_()` and `syncUserProjectAssignments_()` in `Code.gs` use the same OR-style identity match. The central permission check then trusts the resulting assigned project ID list.
- **Potential impact:** A conflicting assignment row whose nonblank `User_ID` belongs to one account but whose `User_Email` matches another account can be treated as an assignment for both identities. The email-based synchronization path can also select/update an active row whose populated `User_ID` points to a different account. This is conditional on such a conflicting row existing; no live assignment rows were inspected.
- **Required remediation design:** Treat `User_ID` as the authoritative principal key whenever populated. Permit email fallback only for legacy rows where `User_ID` is genuinely blank, and only after confirming the email resolves to exactly one active user. If a populated `User_ID` and `User_Email` disagree, fail closed and report a data-repair conflict; do not silently adopt or rewrite the row. Apply one shared resolver consistently to authentication context, assignment synchronization, user administration, migration, and reporting.
- **Verification:** In an isolated TEST database, test matching ID/email, blank-ID legacy email-only rows, mismatched populated ID/email, duplicate user email, duplicate assignment IDs, duplicate active user/project rows, email changes, deactivation/reactivation, and assignment history preservation. Confirm that no mismatched row grants access or is rewritten. Do not repair production rows automatically.
- **Status:** Confirmed static identity-resolution ambiguity; actual data exposure and runtime impact remain unverified.

## 5. Audit and attribution review

The `Audit_Logs` manifest fields are:

`Audit_ID`, `Timestamp`, `User_Email`, `User_Name`, `Action`, `Module_Name`, `Record_ID`, `Previous_Value`, `Updated_Value`, `Reason_For_Change`.

The shared writer serializes the before/after values supplied by each caller and records the actor and timestamp. The application uses it in many important operations. User creation, profile updates, password resets, deactivation, and deletion have explicit audit events in the inspected paths. Google login also uses a shared record-and-audit helper.

### PMS-AUDIT-002 — User administration audit events do not capture the assignment changes they describe

- **Severity:** Medium (auditability / access-history reconstruction).
- **Area:** User administration / Project_Assignments / Audit_Logs.
- **Evidence:** User creation writes a `CREATE_USER` audit event using the user profile as the after-image. User update writes `UPDATE_USER` with the user profile before/after images and a reason stating that project assignments were updated. User deactivation writes `DEACTIVATE_USER` with the user profile before/after images and a reason stating that project assignments were deactivated. The assignment table has `Assigned_By`, `Assigned_At`, and `Last_Updated`, but no `Updated_By`; the inspected assignment status updates do not persist a separate actor/event record per changed Assignment_ID.
- **Potential impact:** The audit record establishes that a user operation occurred, but it does not provide a durable before/after list of which Project_ID assignments were added, inactivated, or reactivated, nor a direct actor attribution for each assignment lifecycle transition. Current assignment rows alone cannot reliably reconstruct all prior access changes.
- **Required remediation design:** Define an append-only assignment event/audit contract keyed by `Assignment_ID`, with actor User_ID/email, timestamp, action, prior/new lifecycle state, Project_ID, reason, and correlation to the user-administration operation. Alternatively, extend the existing audit event payload to include exact assignment before/after images while keeping the generic Audit_Logs record size and sensitivity limits explicit. Preserve `Assigned_By` as original assignment creator; do not overwrite it to represent later changes.
- **Verification:** In TEST, create a user with multiple projects, add/remove assignments, change email/role, deactivate/reactivate, and force a rollback. Verify each committed transition is attributable and each rolled-back transition leaves no false committed event. Confirm audit readers/exports and retention.
- **Status:** Confirmed static gap between the assignment mutations and the corresponding user-level audit payload; runtime audit completeness and business retention policy remain unverified.

### Additional audit-policy question — logout

The inspected `apiLogout()` stamps `Revoked_At` on the current session but does not call the audit writer. Login and Administrator-driven credential/account operations have visible audit events. Confirm whether ordinary logout must be recorded for the organization's security/audit policy before adding an event; do not treat this as a confirmed defect without that policy decision.

## 6. Additional positive controls to preserve

- Administrator creation, update, deactivation, deletion, and last-trusted-Administrator protections are serialized under a shared script lock.
- User creation/update/deletion and password reset include compensating rollback logic for multi-table changes.
- Several critical operations verify persisted after-images rather than assuming a Sheets write succeeded.
- Account deletion checks governed assignee/owner references and preserves project assignment history by requiring deactivation instead of hard deletion.
- User administration reads expose a limited profile and a Boolean password-login indicator, not password salts, hashes, or session bearer tokens.
- Role policy remains a server-side ceiling even when spreadsheet permissions are configured.
- Project assignment is a separate required authorization dimension; a role alone does not grant access to every project.

These controls are static source observations and still require TEST regression coverage.

## 7. P0 acceptance checklist

Before identity/security work is marked complete:

1. Define `User_ID` as the canonical principal key; define exactly when legacy email fallback is permitted.
2. Reconcile every `Project_Assignments` row in TEST for missing/duplicate IDs, mismatched User_ID/email, missing Project_ID, duplicate active user/project rows, and unknown lifecycle states.
3. Test all role ceilings and project assignment combinations, including archived projects and direct API calls.
4. Test Google and password authentication, account deactivation, password reset, role/email change, session expiry/revocation, and concurrent attempts.
5. Decide whether duplicate Role_Name + Module_Name rows are rejected at runtime and verify permission matrix parity.
6. Define the assignment audit-event contract and logout audit policy.
7. Profile all security fields for sensitivity, visibility, retention, export, and redaction.
8. Verify the separate TEST Apps Script project and spreadsheet IDs before any source or schema change.

## 8. Next review sequence

Continue P0 static review with:

1. Project assignment readers/writers, migration backfill, project-role semantics, and audit history.
2. Audit_Logs writer/readers, export/retention, and sensitive-value redaction.
3. System_Settings, Script Properties, and API Request Ledger / Change Set Journal contracts.
4. Core Project → Module → Activity → Task → Sub-Task IDs, parent references, and uniqueness/ancestry validators.
5. Manifest authority and canonical schema-source/parity readiness.

## 9. Safety

No application source, spreadsheet data, Script Properties, triggers, or deployments were changed. This document does not authorize identity migration, permission-matrix repair, assignment rewriting, schema changes, deployment, or production access. All implementation and acceptance tests remain TEST-only until separately approved. Zero-cost tooling is required.


## Assignment identity source trace — Document 64

Document 64 expands the identity-resolution finding across Security.gs, Code.gs and Governance.gs. Several general authorization and assignment mutation paths match User_ID OR email; Governance owner resolution uses User_ID-authoritative matching. Conflicting populated User_ID/email fields can therefore produce cross-principal attribution. The canonical remediation direction remains User_ID authoritative, with email fallback only for blank legacy IDs and unique resolution. No live assignment data was inspected. Assignment lifecycle preserves historical rows; permanent user deletion is blocked when assignment history exists. PMS-AUDIT-002 remains for immutable per-row assignment event evidence.
