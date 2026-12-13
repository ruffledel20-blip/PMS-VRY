# User Identity and Project Calendar Reference Audit

**Work packages:** WP-01/WP-02/WP-03/WP-04/WP-05/WP-07/WP-08  
**Review date:** 2026-12-12  
**Evidence status:** Current-source review; no live data inspected  
**Status:** Design required — not implementation approval

## 1. User identity and assignment semantics

### Internal user identity

- Users.User_ID is the stable account identifier. Auth_Credentials.User_ID and Auth_Sessions.User_ID refer to it; password credentials are optional for Google-only accounts.
- Project_Assignments.User_ID is the preferred account reference. Legacy rows may have blank User_ID and use User_Email fallback. If both are present they must identify the same user; current authorization/synchronization OR-matches them and can misattribute a mismatched row (PMS-SEC-005).
- Unified_Actions.Owner_User_ID and Quality_Actions.Owner_User_ID are derived only after resolving one active User and one active same-Project assignment.
- Team_Workload.Employee_ID is a distinct workload employee identifier, not Users.User_ID.

### Sub-Task assignee

- The current UI handler handleSaveExecutionChild_ submits Assigned_To_Email as free text and does not send Assigned_To_User_ID.
- The backend apiSaveTask accepts both Assigned_To_User_ID and Assigned_To_Email, normalizes/persists them, but does not validate the User_ID, active state, same-Project assignment or ID/email consistency.
- Existing source findings PMS-GOV-004 cover the missing internal-user validation and security/assignment checks. PMS-SCH-027 records the separate canonical data-model issue: the field must distinguish an internal User from an external contact.
- A blank assignee remains valid. Existing free-text email values must not be silently converted into User foreign keys.

### Canonical design requirements

1. Model internal assignees with stable User_ID and a matching email snapshot where available.
2. Model external contacts explicitly rather than treating every email string as a Users.Email foreign key.
3. Require a supplied User_ID to resolve to exactly one active User assigned to the same Project; if email is also supplied, it must match that User.
4. Preserve blank assignees and classify ambiguous legacy email-only values for review.
5. Resolve Project_Assignments identity by User_ID when present; permit email-only fallback only when it uniquely resolves to one User. A mismatch must fail closed.

## 2. Project Calendar Assignment history

### Verified current behavior

- validateProjectCalendarAssignmentHistory_ enforces nonblank unique Calendar_Assignment_ID values within the rows passed to it, consecutive Assignment_Version values within one Project and a Supersedes_Assignment_ID chain pointing to the immediately prior assignment.
- getProjectCalendarForProject_ passes all Project_Calendar_Assignments rows to the validator, so the read path checks Calendar_Assignment_ID uniqueness across Projects.
- assignProjectCalendarToProject_ passes only rows filtered to the selected Project. Therefore, a duplicate Calendar_Assignment_ID across Projects is not detected by this writer's history precheck.
- The writer validates the selected Calendar_ID + Calendar_Version and definition hash before creating a new assignment.
- The read path resolves and verifies the catalog record and definition hash only for the latest active assignment. It does not independently validate every historical assignment's Calendar_ID + Calendar_Version against the immutable catalog.

### Canonical design requirements

1. Validate global Calendar_Assignment_ID uniqueness before adding an assignment and in import preflight.
2. Validate every historical assignment against exactly one immutable Project_Calendars Calendar_ID + Version record and its definition hash, not only the latest assignment.
3. Preserve the assignment supersession chain and all historical catalog versions; do not rewrite invalid historical assignments automatically.
4. Report missing, duplicate or hash-inconsistent historical catalog references as reconciliation exceptions.

## 3. Findings and tests

- PMS-SCH-026 — Project Calendar Assignment history integrity; DEP-059; acceptance test TST-REF-009.
- PMS-SCH-027 — Sub-Task assignee internal-versus-external representation; DEP-060; acceptance test TST-REF-010.
- PMS-GOV-004 and PMS-SEC-005 remain separate related findings and are not replaced by these WP-03 schema findings.
- XWP-012 carries the cross-package identity, assignment, calendar-version and migration requirements.

## 4. Evidence boundary

All observations are from current source and manifest definitions. No user, assignment or calendar spreadsheet values were inspected. No application code, schema, binding, TEST data or production data was modified.
## 5. Calendar UI permission-gate cross-reference — 2026-12-13

Both index.html and Presentation.html show the Project Work Calendar setup form only when ctx.isAdmin is true. The backend calendar catalog-version creation endpoint requires trusted Administrator authority, while apiAssignProjectCalendar delegates to assignProjectCalendarToProject_, which checks WBS_Schedule edit permission and independent Project assignment. The combined UI gate therefore hides the assignment action from non-Administrator users even if WBS_Schedule.edit is configured. Track this for DEC-008/009 page/action-gate reconciliation; no permission or UI change is made in the current typed-FK tranche.
