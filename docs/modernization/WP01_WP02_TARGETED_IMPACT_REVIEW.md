# WP-01 / WP-02 Targeted Impact Review

**Review date:** 2026-12-12  
**Scope:** Targeted impact review triggered by WP-03 schema/relationship findings and WP-04 import-preflight review. This is not a restart of WP-01 or WP-02.

## 1. Binding decisions preserved

- Governing hierarchy remains Project → Module → Activity → Task → Sub-Task.
- Only the trusted Administrator has Global Role/authority.
- Administrator configures other roles' module/action permissions; no immutable role ceilings.
- Supported configurable actions include View/Create/Edit/Delete/Approve/Import/Export where applicable.
- Project scope is independently enforced for non-Administrators and cannot be granted by a module permission alone.
- Genuine system protections, trusted Administrator authentication, approval segregation-of-duties, immutable approvals, user-administration protections and audit logging remain independent safeguards.
- No paid service or subscription is introduced.

## 2. WP-01 hierarchy and data-integrity impacts

### User and assignee identity

- Users.User_ID is the stable identity. User_Email is a snapshot/mirror or login/contact value, not a substitute for User_ID.
- Project_Assignments currently OR-matches User_ID and User_Email in access/synchronization paths. PMS-SEC-005 requires a supplied email to match the same User_ID; legacy email-only rows may resolve only when exactly one User matches. A mismatch must fail closed.
- Sub-Task Assigned_To_User_ID is currently persisted without confirming an active User and active assignment to the same Project (PMS-GOV-004). The UI currently submits free-text Assigned_To_Email only; the canonical model must distinguish an internal User from an external contact (PMS-SCH-027).
- Unified_Actions.Owner_Email and Quality_Actions.Owner_Email are validated against one active same-Project User and stored with Owner_User_ID; keep User_ID as the stable reference.
- Change_Approvals.Assigned_To is validated against an active same-Project User and required stage role; Delegated_From is a previous-assignee email snapshot, not the current assignee FK.

### Progress Log ownership

- Progress_Updates.Submitted_By is display attribution; Submitted_By_Email is currently used as the Team Member edit-ownership key and non-Team-Member writers may supply either value without active same-Project validation (PMS-SEC-007).
- Keep actual authenticated recorder identity separate from reported submitter/display attribution. If on-behalf-of submission is supported, require explicit same-Project delegation and store both identities; never allow a caller-supplied email to grant arbitrary edit ownership.
- This is record-level ownership validation, not a configurable module permission. View/Edit permission does not replace ownership checks.

### Schedule and calendar references

- Schedule_Dependencies must retain the unified Activity/Task/Sub-Task CPM graph but use typed endpoint identity and an explicit relationship class (XWP-014). Cycle validation remains across the unified active graph.
- Project Calendar Assignment history must resolve every Calendar_ID+Version and preserve immutable catalog/version and supersession history (PMS-SCH-026 / DEP-059).

## 3. WP-02 security and permission impacts

### Configurable module permissions

- Ordinary business actions must derive from the Administrator-configured permission matrix, not hard-coded role ceilings.
- Page visibility must derive from configured View access; hiding a page is not backend authorization. Backend endpoints must enforce the configured action and independently enforce Project scope.
- Revocation must block the backend operation, not merely remove UI controls.
- The matrix must support grants without source changes, with missing/invalid rows failing closed and every change audited.

### Safeguards that remain independent of the matrix

- Trusted Administrator global authority and owner-only schema/bootstrap operations remain system-level controls; the configurable matrix cannot grant Global Role or bypass them.
- Change Approval stage assignment, required-role checks, requester/approver separation, immutable decisions and delegation validation remain independent governance controls.
- Project membership, record-level ownership and same-Project assignee validation remain independent data-scope controls.
- Database import/export remains Administrator-only. The import rehearsal path additionally requires explicit isolated TEST target selection and must reject the currently bound WebApp database (PMS-MIG-003 / DEP-062). A module Import grant must not bypass this environment guard.
- initializeConfiguredBlankTestDatabase remains owner-only, TEST-targeted and refuses the bound WebApp database. apiStartFreshDatabase's explicit START FRESH confirmation and rollback protections remain intact.

## 4. Cross-work-package dependencies

- XWP-008 now includes WP-01/WP-02 because import destination isolation is both migration and security control.
- XWP-012 covers user identity pairs, internal/external assignees, Progress Log ownership and calendar version history.
- XWP-013 covers actor identity and transaction provenance.
- XWP-014 covers typed unified schedule dependencies.

## 5. Required acceptance evidence

1. Mismatched Project_Assignments.User_ID/User_Email grants no Project access and cannot be synchronized; unique legacy email-only rows remain supported.
2. Invalid, inactive, mismatched-email or cross-Project Sub-Task assignees are rejected; external contacts are explicitly typed; unassigned Sub-Tasks remain valid.
3. A caller cannot grant arbitrary Progress Log edit ownership; only authenticated or explicitly delegated same-Project submitters can edit; reviewed logs remain locked.
4. Configurable View/Create/Edit/Delete/Approve/Import/Export grants and revocations are enforced server-side without source changes or fixed role ceilings.
5. Project scope remains enforced regardless of module grants; only trusted Administrator retains global authority.
6. Import rehearsal cannot target PM_DATABASE_SPREADSHEET_ID; TEST target identity, preflight, backup, read-back and rollback are verified before any production authorization is considered.
7. Approval segregation, immutable decisions, user administration protections and audit attribution remain intact.

## 6. Status

Targeted impact review is documented. WP-01 and WP-02 remain AUDITING pending final canonical schema, permission matrix, backend and acceptance-test closure. No binding decision was reopened and no application code, spreadsheet, database binding, TEST data or production data was modified.