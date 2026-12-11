# 79 — Identity and Security Field Dictionary Reconciliation — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — canonical field-level dictionary  
**Review type:** Read-only manifest, source and owner-decision reconciliation  
**Status:** Draft field profile; not approved for schema change, data repair, migration or production use.

## 1. Scope and authority

This pass advances the seven identity/security tables from Documents 54 and 71 into a consolidated field-level dictionary profile:
- Users
- Auth_Credentials
- Auth_Sessions
- Role_Permissions
- Project_Assignments
- Audit_Logs
- System_Settings

Sources:
- DatabaseSchemaManifest.gs and Database.gs.
- Security.gs, Code.gs, Governance.gs and related setup paths reviewed in Documents 54 and 71.
- Owner-confirmed role semantics in Document 72.
- Assignment identity expansion in Document 64.
- Technical ledger contracts for API_Request_Ledger and Change_Set_Journal remain in Document 54 and Documents 56–57; they are not redefined here.

No live spreadsheet rows, Script Properties, credentials, sessions, role values or audit history were inspected. No code or data was changed.

## 2. Field contract notation

- **Observed:** source behavior or existing contract evidence.
- **Target contract:** recommended canonical semantic contract.
- **Unresolved:** cannot be inferred safely from headers/source or needs more complete caller evidence.
- **Compatibility:** preserve legacy representation until a separately approved adapter/migration.

All identifiers are opaque strings. API boundaries should use actual Boolean, numeric and date representations according to the field contract; Sheet serialization compatibility belongs in explicit storage adapters. Blank, null, false, zero and omitted values are not interchangeable by default.

## 3. Users — 11 fields

| Field | Semantic type / target contract | Status and constraints |
|---|---|---|
| User_ID | Opaque principal identifier string | Required for new accounts; nonblank, unique, immutable. Canonical principal key. |
| Email | Normalized email/login/contact string; nullable only where account method permits | Do not use to override a populated conflicting User_ID. Uniqueness and blank-email policy require complete login/Google identity contract. |
| Full_Name | Display name string | Not an identity key. Requiredness/length and privacy classification need final API census. |
| Position | Descriptive profile string | Keep separate from Department and Department_Or_Team until all consumers are mapped. |
| Department | Descriptive organizational string | Semantic distinction from Department_Or_Team unresolved. |
| Department_Or_Team | Descriptive team/department string | Semantic distinction from Department unresolved; no automatic merge. |
| Role_Name | Application role name/key compatibility field | Existing readers/writers also use Role_ID. Determine authoritative source and legacy precedence; align with server role ceiling. |
| Role_ID | Application role identifier/key compatibility field | Preserve until full alias/read/write census establishes whether it is an alias or separate identity. |
| Is_Active | Boolean account lifecycle state | Actual Boolean at API boundary; explicit legacy Sheet conversion; inactive account must not authenticate or retain active sessions. |
| Created_At | Timestamp instant | Creation event; not date-only. |
| Updated_At | Timestamp instant | Latest profile/account update; distinct from Created_At. |

**Required invariants:** User_ID is principal identity; Full_Name and Email are attributes. Role resolution is server-side and constrained by role ceilings. Deactivation/session revocation behavior must remain consistent.

## 4. Auth_Credentials — 10 fields

| Field | Semantic type / target contract | Status and constraints |
|---|---|---|
| Credential_ID | Opaque credential-record identifier | Nonblank, unique. |
| User_ID | FK to Users.User_ID | Required, same principal, unique credential-per-user unless a formally approved multi-credential model is introduced. |
| Username | Normalized login identifier string | Current password login normalizes to lowercase and validates syntax/length. Uniqueness must be enforced under lock. |
| Password_Salt | Sensitive credential string/bytes encoding | Never returned to browser, exported, or written to ordinary logs/audit snapshots. |
| Password_Hash | Sensitive derived credential string | Never returned to browser, exported, or written to ordinary logs/audit snapshots. Preserve existing hashing and migration controls. |
| Is_Active | Boolean credential lifecycle state | Distinct from Users.Is_Active; inactive credential cannot authenticate. |
| Failed_Attempts | Non-negative integer | Reject Boolean, fractional, negative, non-finite and malformed values. Preserve current lockout semantics pending a versioned policy change. |
| Locked_Until | Nullable timestamp instant | Blank/null means no active lock only where explicitly defined; test expiry boundary and timezone. |
| Created_At | Timestamp instant | Credential creation time. |
| Updated_At | Timestamp instant | Latest credential mutation time. |

**Observed controls:** salted iterative HMAC-SHA-256 password hashing, 120,000 iterations, five-failure lockout for 15 minutes, uniqueness checks in reviewed login paths. These are static source observations, not cryptographic certification or runtime test results.

## 5. Auth_Sessions — 9 fields

| Field | Semantic type / target contract | Status and constraints |
|---|---|---|
| Session_ID | Opaque session identifier | Nonblank, unique. |
| Token_Hash | Sensitive one-way token digest string | Store only digest; raw bearer token is never stored here or exposed in audit/logs. |
| User_ID | FK to Users.User_ID | Required principal link; unique principal resolution. |
| Username | Session-time identity snapshot string | Not a principal key; clarify immutable snapshot versus refreshed profile. |
| Identity_Email | Session-time identity snapshot string | Not a principal key; do not use to override User_ID. |
| Auth_Method | Controlled authentication method key | Exact vocabulary and legacy aliases require full census. |
| Created_At | Timestamp instant | Session creation time. |
| Expires_At | Timestamp instant | Explicit expiry boundary; reviewed configuration is eight hours. |
| Revoked_At | Nullable timestamp instant | Blank/null until revoked; explicit logout and account lifecycle revocation must be preserved. |

**Observed controls:** raw token is returned only to the authenticated client; SHA-256 digest stored; expiry and revocation checked; session IDs/token hashes checked for ambiguity. Logout audit policy remains unresolved.

## 6. Role_Permissions — 10 fields

| Field | Semantic type / target contract | Status and constraints |
|---|---|---|
| Permission_ID | Opaque permission-row identifier | Nonblank, unique. |
| Role_Name | Controlled application access-role key | Must resolve to the server-supported role catalogue. |
| Module_Name | Controlled application module key | Must resolve to the canonical module registry; display label is separate. |
| Can_View | Boolean capability | Actual Boolean API value; legacy Sheet conversion explicit. |
| Can_Create | Boolean capability | Same Boolean contract. |
| Can_Edit | Boolean capability | Same Boolean contract. |
| Can_Delete | Boolean capability | Same Boolean contract. |
| Can_Approve | Boolean capability | Same Boolean contract. |
| Can_Import | Boolean capability | Same Boolean contract. |
| Can_Export | Boolean capability | Same Boolean contract. |

**Composite invariant:** exactly one normalized Role_Name + Module_Name row. Duplicate pairs must fail closed; do not depend on row order or silent Map overwrite. Configured permissions cannot exceed server-defined role ceilings. Missing-row behavior must remain consistent with the approved default-ceiling policy.

## 7. Project_Assignments — 12 fields

| Field | Semantic type / target contract | Status and constraints |
|---|---|---|
| Assignment_ID | Opaque assignment identity | Nonblank, unique; preserve assignment history. |
| User_ID | FK to Users.User_ID | Authoritative principal identity when populated. |
| User_Email | Normalized email compatibility/display snapshot | Email fallback only when User_ID is blank and uniquely resolves; conflicting populated ID/email fails closed. |
| Project_ID | FK to Projects.Project_ID | Required; assignment scope is Project-specific. |
| Project_Role | Project-scoped descriptive/operational role | Owner-confirmed meaning: person's function within the Project. Controlled vocabulary still requires inventory. Must never grant application permissions. |
| Assigned_Role | Application authorization role | Owner-confirmed meaning: role permission used to determine application module/function access. Must resolve through application role/permission model and role ceilings. Must not be inferred from Project_Role. |
| Assignment_Status | Assignment lifecycle enum | Blank currently treated active for legacy compatibility; unknown values fail closed. Define full transition/state vocabulary and any blank retirement policy. |
| Is_Active | Boolean operational flag | Explicit false prevents active assignment; reconcile with Assignment_Status under one documented truth table. |
| Assigned_By | Assignment creator/actor identity snapshot | Current representation appears email-oriented; stable actor User_ID is recommended for future schema version. Do not rewrite historical actor text. |
| Assigned_At | Timestamp instant | Original assignment creation timestamp; do not overwrite on later transition. |
| Assignment_Date | Timestamp-semantic legacy field | Most writers and formatter treat as timestamp; whether distinct from Assigned_At remains unresolved. Project creation has a date-only outlier (PMS-DATA-019). |
| Last_Updated | Timestamp instant | Most recent assignment row update. No matching Updated_By field; actor attribution gap remains PMS-AUDIT-002. |

**Owner decision P0-D-03:** RESOLVED by Document 72. Project_Role and Assigned_Role are distinct fields and must be independently stored, validated, updated, displayed and audited. This supersedes the provisional unresolved statement in Document 54; do not rewrite the historical document.

**Identity resolver invariant:** populated User_ID is authoritative; verify any populated email agrees. If User_ID is blank, email fallback is permitted only when one uniquely resolved active user is found. Mismatch/ambiguity fails closed. This is the target contract, not yet implemented across all source paths (PMS-SEC-003).

## 8. Audit_Logs — 10 fields

| Field | Semantic type / target contract | Status and constraints |
|---|---|---|
| Audit_ID | Opaque append-only event identifier | Nonblank, unique. |
| Timestamp | Timestamp instant | Event time; API/log display timezone explicit. |
| User_Email | Actor email snapshot | Not a stable principal key; preserve historical value. |
| User_Name | Actor display-name snapshot | Not a stable principal key. |
| Action | Controlled event/action key | Inventory exact stored keys and consumers; do not use UI display label as key. |
| Module_Name | Controlled application module/entity scope key | Must resolve to module registry; preserve legacy aliases. |
| Record_ID | Opaque record identifier | Interpreted with Module_Name/entity type; not globally unique across all tables. |
| Previous_Value | Bounded before-image payload, preferably versioned JSON | Explicit encoding, redaction and size limit; never include credentials, token hashes or bearer secrets. |
| Updated_Value | Bounded after-image/event payload, preferably versioned JSON | Same redaction/size contract; preserve existing readers. |
| Reason_For_Change | Bounded human-readable explanation | Distinct from Action; define length and requiredness by event type. |

**Required additions for a future schema version:** stable actor User_ID, exact Assignment_ID where assignment lifecycle changes are audited, explicit event schema version and central redaction/size policy. These require migration and compatibility review; current schema is not silently changed.

## 9. System_Settings — 2 fields

| Field | Semantic type / target contract | Status and constraints |
|---|---|---|
| Setting_Key | Unique stable configuration key | Controlled registry; define owner, scope, sensitivity, default and mutation authority. |
| Setting_Value | Per-key typed value serialized in storage | Never assume all values are arbitrary strings or safe for browser exposure. Parse and validate according to Setting_Key contract. |

Observed browser exposure is allowlist-only for enable_financial_module. No general writer was found in reviewed paths; full repository and Script Properties inventory remains necessary. Gemini billable-use flags and credentials remain outside ordinary browser-readable settings and disabled unless explicitly approved.

## 10. Superseded and unresolved decision reconciliation

- P0-D-03 is RESOLVED by Document 72. Document 54's earlier unresolved wording is a historical snapshot; this document is the current field-contract interpretation.
- P0-D-01 / PMS-SEC-003: User_ID authoritative, email fallback only for blank legacy ID and unique resolution; implementation remains pending.
- P0-D-02: blank Assignment_Status legacy-active behavior remains open for retirement timing.
- P0-D-04: Assigned_At and Assignment_Date timestamp semantics are observed; whether they represent distinct events remains unresolved. Preserve historical date-only rows; never invent time.
- P0-D-05: logout audit event policy remains unresolved.
- P0-D-06: audit retention, size and redaction limits remain incomplete.
- P0-D-07: System_Settings key catalog and Script Properties inventory remain incomplete.
- PMS-SEC-007: duplicate Role_Name/Module_Name permission rows must be rejected.
- PMS-SEC-005/006, PMS-AUDIT-002/003 and PMS-DATA-019 remain open.

## 11. Remaining field evidence required before Ready for TEST contract

1. Complete every Users/Role_Name/Role_ID reader and writer, including imports, exports, setup and authorization ceilings.
2. Enumerate all Project_Role and Assigned_Role values from source/UI evidence; do not inspect live personal data without authorization.
3. Trace every Project_Assignments writer and confirm Assigned_By, Assigned_At, Assignment_Date and Last_Updated behavior.
4. Inventory all Audit_Logs writers/readers/exports and sensitive before/after payloads; define redaction and retention.
5. Inventory every System_Settings and Script Properties reader/writer, type, default, owner, exposure and sensitivity.
6. Reconcile all seven table headers and field definitions with the JSON authority selected in Document 69.
7. Add offline fixtures for duplicate IDs, conflicting identities, duplicate role/module rows, malformed Boolean flags, invalid timestamps, secret leakage and assignment state combinations.

## 12. Disposition

This is a draft semantic dictionary profile for seven tables. It does not make the tables Approved or Ready for TEST contract, does not authorize the JSON source to be generated, and does not authorize source/schema/data changes.

No live spreadsheet, credential, session, permission, assignment, audit or settings data was inspected. No source, Script Property, trigger, deployment or production configuration changed.
