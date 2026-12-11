# 64 — Project Assignment Lifecycle, Identity Resolution, and Audit Attribution Trace

**Branch:** `audit/repository-review`  
**Source files:** `Code.gs`, `Security.gs`, `Governance.gs`, `Database.gs`, `DatabaseSchemaManifest.gs`  
**Related documents:** 21, 22, 45, 54, 60–63  
**Review type:** Read-only source trace  
**Status:** Static implementation map; no live assignments/users or Script Properties inspected.

## 1. Executive result

Project_Assignments is treated as lifecycle history, not disposable login metadata. The main lifecycle paths preserve historical rows, deactivate rather than delete assignments, require explicit reassignment after user reactivation, and use transaction snapshots/rollback.

However, identity matching is inconsistent:
- General authentication/project-scope paths match by User_ID **OR** email.
- Assignment synchronization and user profile/deactivation paths also match by User_ID **OR** email.
- Governance owner resolution is stricter: populated User_ID is authoritative; email fallback is used only when User_ID is blank.

This strengthens existing PMS-SEC-003. A row with a populated User_ID that points to one user but an email belonging to another can be attributed to both users in OR-based paths. Depending on path, this can grant unintended project scope or mutate another user's assignment. No live mismatched row was inspected.

## 2. Lifecycle state contract

`isProjectAssignmentActive_(assignment)`:
- Blank Assignment_Status is treated as active for legacy compatibility.
- Explicit `active` is active.
- Any other nonblank status is inactive/fail-closed.
- Is_Active blank/undefined is treated as true for legacy compatibility; otherwise the shared sheet-flag parser determines state.
- Both lifecycle status and operational flag must be active.

Lifecycle writers:
- `syncUserProjectAssignments_`: removed desired Project IDs transition to Assignment_Status=Inactive and Is_Active=FALSE; existing active rows are updated in place; newly assigned projects create new ASG IDs and timestamp fields.
- User role/email profile updates synchronize only currently active assignments; historical/terminal/unknown states are left unchanged.
- User deactivation deactivates active or inconsistent assignments, revokes sessions and records audit. User activation does not reactivate old assignments; Administrator must explicitly reassign.
- Permanent user deletion is blocked when any Project_Assignments history exists; user must be deactivated so history remains.
- Legacy migration backfills Assigned_Project_IDs only when it sees no active normalized assignment; it generates Assignment_ID and timestamps.
- Project creation separately creates a creator assignment and records actor attribution.

## 3. Identity resolver comparison

| Path | Matching rule | Risk / disposition |
|---|---|---|
| `buildAuthenticatedUserContext_` (Security.gs) | User_Email match OR User_ID match | PMS-SEC-003: conflicting populated identity fields can attribute one row to two users. |
| `getUserAssignedProjectIds_` (Code.gs) | User_ID match OR email match | Same ambiguity affects project scoping outside the initial auth context. |
| `syncUserProjectAssignments_` | User_ID match OR email match | Profile/assignment mutation can select a row whose populated User_ID belongs to another principal. |
| `apiUpdateUser` assignment snapshot/sync | User_ID match OR old/new email match | Conflicting rows can enter mutation and rollback snapshots; current active-state filter does not cure identity ambiguity. |
| `apiDeactivateUser` | User_ID match OR email match | May deactivate a row whose populated User_ID points to another principal but email matches target. |
| `apiAdminDeleteUser` history guard | User_ID match OR email match | Conservative block can prevent deletion on ambiguous history; hard delete is otherwise prohibited for assignment history. |
| `assertGovernanceProjectUser_` | Populated User_ID is authoritative; email fallback only when User_ID blank | Safer resolver pattern; use as the canonical direction after full caller/legacy review. |
| Legacy migration backfill | User_ID match OR email match | Can suppress backfill when an email collision exists; should be reconciled without rewriting ambiguous rows automatically. |

**Required target rule (already proposed in PMS-SEC-003):**
1. If Project_Assignments.User_ID is populated, match only that User_ID. If User_Email is also populated, require it to agree with the resolved user's current/approved identity policy; conflict fails closed.
2. If User_ID is blank, email fallback is allowed only when it resolves to exactly one active Users row.
3. Duplicate or conflicting matches are reported for controlled repair; no automatic ownership reassignment.
4. All readers and writers must use one shared resolver, not local OR predicates.

## 4. Role and attribution fields

- `Project_Role` and `Assigned_Role` are both written from the current user's normalized role in assignment sync and project creation.
- User profile updates rewrite both only for active assignments; historical assignments retain old role snapshots.
- Their distinct meaning is not established. Do not collapse them or assume one is redundant without reader/writer census.
- `Assigned_By` stores actor email in project/user assignment writers, not an immutable actor User_ID.
- `Assigned_At` and `Assignment_Date` are timestamp-semantic in most writers/reader; Project creation is the date-only outlier recorded as PMS-DATA-019.
- `Last_Updated` is updated by lifecycle changes, but the schema has no `Updated_By` field. PMS-AUDIT-002 remains: assignment changes are not fully captured as per-row before/after lifecycle events with Assignment_ID and actor identity.

## 5. Legacy migration and lifecycle risks

- Migration appends missing Project_Assignments headers using the additive schema helper.
- Legacy `Users.Assigned_Project_IDs` is parsed from array/JSON/delimited text.
- Backfill is skipped if an active normalized assignment is found by User_ID OR email. This may skip backfill for ambiguous identity rows.
- Backfill uses generated ASG IDs and timestamps; fills blank User_ID, Assigned_Role, Assignment_Status, Assignment_Date and Last_Updated on existing rows.
- The general active resolver treats unknown nonblank Assignment_Status as inactive; migration's hasActiveAssignment check excludes only a list of known terminal states, so an unknown nonblank state with active Is_Active may suppress backfill even though it does not grant access. This is a migration/reporting discrepancy, not a privilege grant in the active resolver.
- Blank status is legacy-active in the general resolver but Governance requires explicitly Active Assignment_Status and Is_Active; this is a deliberate stricter path or a compatibility inconsistency requiring confirmation.

## 6. Audit attribution gap — PMS-AUDIT-002

The reviewed user update/deactivate/delete flows write general audit events around the user record and transaction, but Project_Assignments does not have a durable per-row Updated_By/actor User_ID field. The existing audit event may summarize the operation but does not reliably preserve each exact Assignment_ID and before/after lifecycle state as separate immutable assignment events.

Keep PMS-AUDIT-002 open. A future design should capture:
- Assignment_ID
- Project_ID and User_ID
- action key and reason
- previous and new Assignment_Status/Is_Active/Project_Role/Assigned_Role
- actor User_ID and actor email snapshot
- timestamp
- correlation to user/profile mutation or approval

Do not retroactively fabricate these event details.

## 7. Offline acceptance tests

1. Populated User_ID with matching email resolves one principal.
2. Populated User_ID with conflicting email fails closed and is never matched to the email owner.
3. Blank User_ID with one unique active email permits legacy fallback.
4. Blank User_ID with duplicate active email fails closed.
5. Unknown Assignment_Status never grants project access.
6. Blank legacy Assignment_Status behavior remains explicitly tested until retirement policy.
7. Is_Active false overrides status Active.
8. Duplicate active assignments for one User_ID/Project_ID block synchronization.
9. User role/email update mutates only assignments resolved to the exact User_ID.
10. User deactivation changes only that user's active assignments and does not revive history on reactivation.
11. Permanent deletion remains blocked when any assignment history exists.
12. Legacy migration does not auto-assign or rewrite ambiguous rows.
13. Assignment after-image/rollback checks preserve unrelated fields.
14. Assignment audit event captures exact row IDs and before/after states after approved design.
15. Timestamp contract distinguishes Project create date-only historical values from timestamp writers.

## 8. Next work

1. Complete Project_Assignments reader/writer inventory across all modules and external report/export paths.
2. Review assignment migration diagnostics and design a dry-run ambiguity report; do not run migration.
3. Complete cross-module archive/delete and import/backup/restore coverage.
4. Finalize PMS-SEC-003 and PMS-AUDIT-002 contracts before any identity migration.
5. Implement offline tests after source contract and canonical manifest authority are stable.

No user action is required. No live user/assignment data was read. No source, spreadsheet, Script Properties, trigger, deployment or production setting changed.
