# 131 — WP-01 Identity, Project Assignment and Permission Field Contract Pass 1

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — Project and Execution Hierarchy  
**Authority:** Owner-approved P0-D-04 in Document 95; resolver contract in Document 118  
**Source:** Current manifest plus existing identity/security source review  
**Status:** Target field contract; not implemented, not schema-approved and not a migration instruction  
**Safety:** Documentation only. No users, assignments, credentials, sessions, permission rows, spreadsheets or Apps Script projects were accessed or changed.

## 1. Purpose

The hierarchy API and UI contracts depend on a stable user identity, one active Project Assignment and a per-Project/per-Module permission record. This pass maps the current identity tables and the new target permission table so hierarchy work does not accidentally continue to use role labels or email strings as authorization.

## 2. Users — 11 current fields

| Current field | Canonical target contract |
|---|---|
| User_ID | Immutable opaque primary ID; authoritative application identity. |
| Email | Normalized unique login/contact email; mutable only through governed identity change with audit. Not the primary key. |
| Full_Name | Display name snapshot/current profile; never an authorization grant. |
| Position | Descriptive employment metadata; never an authorization grant. |
| Department / Department_Or_Team | Descriptive organization metadata; define whether one is legacy before consolidation; no authorization inference. |
| Role_Name / Role_ID | Global role/profile metadata only. Trusted Administrator status is resolved through the separately controlled global Administrator identity mechanism, not arbitrary role text. |
| Is_Active | Strict Boolean account lifecycle state. Inactive users cannot authenticate or receive effective Project permissions. |
| Created_At / Updated_At | Server timestamp instants. |

**Identity rule:** User_ID is authoritative. Email fallback is allowed only for a legacy record with blank User_ID when exactly one active user matches normalized email and exactly one active Project Assignment is resolved. Conflicting ID/email, duplicate active users or ambiguous matches are quarantined and denied.

## 3. Auth_Credentials — 10 current fields

| Current field | Canonical target contract |
|---|---|
| Credential_ID | Immutable opaque credential record ID. |
| User_ID | Required FK to exactly one Users.User_ID. |
| Username | Normalized login identifier; unique according to authentication policy. |
| Password_Salt / Password_Hash | Secret authentication material; never returned to client, logs, audit payloads or exports. Use current approved password-hashing algorithm and parameter policy; no plaintext storage. |
| Is_Active | Strict Boolean credential lifecycle state; does not override Users.Is_Active. |
| Failed_Attempts | Nonnegative integer counter; atomic updates under lock/transaction. |
| Locked_Until | Nullable timestamp instant; null means not locked by timed lockout. |
| Created_At / Updated_At | Server timestamp instants. |

Credential validity requires both an active credential and active User. Credential rows do not carry Project permissions.

## 4. Auth_Sessions — 9 current fields

| Current field | Canonical target contract |
|---|---|
| Session_ID | Immutable opaque session ID. |
| Token_Hash | Cryptographic hash of bearer/session token; raw token is never stored. |
| User_ID | Required authoritative Users FK. |
| Username / Identity_Email | Historical identity snapshots; not the authorization identity source. |
| Auth_Method | Controlled authentication method key. |
| Created_At / Expires_At / Revoked_At | Timestamp instants; session is valid only if not expired/revoked and its User remains active. |

Every API request must validate session token hash, session lifecycle, User_ID and current active account. Project permissions are re-resolved at request time; a session does not cache permanent grants.

## 5. Project_Assignments — 12 current fields

| Current field | Canonical target contract |
|---|---|
| Assignment_ID | Immutable opaque primary ID; part of permission-row business key. |
| User_ID | Required authoritative Users FK for new/valid assignments. |
| User_Email | Email snapshot/legacy fallback only; must agree with User_ID when populated. |
| Project_ID | Required Project FK. |
| Project_Role | Descriptive Project membership label only; not a permission grant. |
| Assigned_Role | Deprecated legacy metadata; preserved for compatibility/history, never a target permission source. |
| Assignment_Status | Controlled state; only exact `Active` is active. Blank/unknown values deny. |
| Is_Active | Strict Boolean; must be true as well as Assignment_Status=Active. |
| Assigned_By | Stable actor User_ID plus email snapshot for new records. |
| Assigned_At / Assignment_Date / Last_Updated | Distinguish server timestamp instants from business date-only assignment date; normalize each field's semantics before migration. |

**Uniqueness and effective state:**
- Exactly one active Assignment_ID for a given User_ID + Project_ID.
- Duplicate active assignments deny and require reconciliation.
- Assignment must resolve to one active User and one active Project.
- Revocation is retained as history; it does not delete or silently repurpose the assignment ID.
- A Project Assignment establishes membership only. It creates no module grants.

## 6. Project_Assignment_Permissions — new target table

This table is required by owner-approved P0-D-04. It is not present in the current 47-table runtime manifest and must be added only in the authoritative schema after the complete field dictionary is approved.

| Target field | Type / contract |
|---|---|
| Assignment_Permission_ID | Immutable opaque primary ID. |
| Assignment_ID | Required FK to exactly one Project_Assignments row. |
| Project_ID | Required FK; must equal the referenced Assignment.Project_ID. |
| Module_Name | Controlled canonical module key; one row per Assignment_ID + Project_ID + Module_Name. |
| Can_View | Strict Boolean. |
| Can_Create | Strict Boolean. |
| Can_Edit | Strict Boolean. |
| Can_Delete | Strict Boolean. |
| Can_Approve | Strict Boolean. |
| Can_Import | Strict Boolean. |
| Can_Export | Strict Boolean. |
| Created_At | Server timestamp; immutable. |
| Updated_At | Server timestamp; server-generated on change. |
| Updated_By_User_ID | Trusted Administrator User_ID who changed the grant. |
| Reason_For_Change | Required bounded audit reason for grant/revocation change. |

**Authoritative business key:** `Assignment_ID + Project_ID + Module_Name`.

**Fail-closed rules:**
- Exactly one permission row must exist for the active Assignment and requested Module.
- Missing, duplicate, malformed, mismatched or unknown rows deny access.
- All seven Booleans must be actual Booleans; malformed strings do not coerce.
- A new Project Assignment receives complete deny-by-default rows for every canonical module.
- Revocation retains the row with all seven Booleans false.
- Inactive User, inactive Project, inactive/revoked Assignment or mismatched Project makes every grant ineffective.
- No wildcard or inherited grant is inferred from role, title, email, department or another Module.
- Trusted global Administrator bypass is separate, explicitly scoped and must not be inferred from Project_Role, Assigned_Role or Role_Permissions.

## 7. Role_Permissions — 10 legacy fields

| Current field | Target disposition |
|---|---|
| Permission_ID | Preserve legacy row identity for history. |
| Role_Name | Legacy role label; no target grant. |
| Module_Name | Legacy module label; map only for diagnostics. |
| Can_View / Can_Create / Can_Edit / Can_Delete / Can_Approve / Can_Import / Can_Export | Legacy role defaults only; must not participate in target authorization. |

Do not delete or execute legacy role seed/migration routines during the transition. Keep the table read-only for diagnostics until all consumers are proven migrated; then retire under a separate approved cleanup.

## 8. System_Settings — 2 current fields

| Current field | Target contract |
|---|---|
| Setting_Key | Stable controlled configuration key; unique. |
| Setting_Value | Typed/versioned value with per-key schema, sensitivity, mutability and environment scope. Never treat arbitrary strings as trusted configuration. |

System_Settings is not a substitute for Apps Script Script Properties or the immutable environment identity guard. Secrets must not be copied into audit logs or repository files. Environment-specific database binding must be enforced by the separate fail-closed environment resolver documented in Documents 126–128.

## 9. Authorization resolution sequence

For an ordinary non-Administrator Project operation:
1. Validate session and active User by stable User_ID.
2. Resolve exactly one active Project by Project_ID.
3. Resolve exactly one active Project_Assignment for User_ID + Project_ID.
4. Verify Assignment_Status is exactly Active and Is_Active is true.
5. Resolve exactly one Project_Assignment_Permissions row for Assignment_ID + Project_ID + canonical Module_Name.
6. Validate all seven permission fields as strict Booleans.
7. Require the requested action Boolean to be true.
8. Apply independent record ownership, hierarchy ancestry, archive, workflow, approval/separation-of-duties and data-integrity checks.
9. Re-resolve authorization under the write lock immediately before mutation.

UI capability projections are informational only and must derive from the same resolver. The backend rechecks every operation.

## 10. Migration and diagnostic rules

- Run read-only identity diagnostics before creating or changing permission records.
- Classify records as Valid, Incomplete, Ambiguous, Conflicting, Invalid or Historical.
- Diagnostic results never grant permission.
- Do not infer new grants from Assigned_Role, Project_Role, Role_Permissions, title, email or old UI visibility.
- Preserve old IDs, email snapshots, revoked assignments, historical approvals and audit events.
- Create permission rows only after the canonical module catalogue and exact Project Assignment identity have been reconciled.
- Quarantine conflicts; do not choose a user or merge assignments automatically.
- Migration must have a complete before-image, row-count/key reconciliation, audit trail and rollback rehearsal in disposable TEST.

## 11. Existing findings retained

This pass adds no duplicate security finding. It consolidates the target field contract with existing findings:
- WBS-R-010: hierarchy and lifecycle endpoints still use legacy/fixed-role gates.
- WBS-R-011: Sub Task assignee identity is not resolved to one active User_ID and active Project Assignment.
- PMS-SEC-008: Project-scoped authorization mismatch.
- SEC-R-025/026 and DATA-R-006: legacy security migration may create or infer assignments and must not become target reconciliation.
- SEC-R-027/028: session identity integrity and trusted Administrator profile/allowlist reconciliation remain open.
- PMS-DATA-021: Project_Role/global-role synchronization remains a legacy data concern.

## 12. Readiness

This is a target contract, not an implementation. The new permission table is not in the current runtime manifest, no permission rows exist in the three new projects, and no migration is authorized. WBS-R-010 and WBS-R-011 remain open until source paths and both UI templates are changed and the complete negative/positive suite passes in independently verified TEST.

No user, assignment, credential, session, permission row, Script Property, spreadsheet, Apps Script project or Production resource was accessed or changed.