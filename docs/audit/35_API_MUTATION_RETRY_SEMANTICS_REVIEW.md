# API Mutation Retry Semantics — Focused Follow-up

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Reviewed source ref:** `main`  
**Review branch:** `audit/repository-review`  
**Review type:** Read-only source control-flow inspection  
**Status:** Focused static review; runtime behavior and caller retry behavior remain untested.

## 1. Purpose

This follow-up verifies selected endpoints previously placed in the mutation/idempotency exception queue in document 33. The objective is to distinguish:
- true domain-level replay protection;
- explicit set-state operations that are not toggles;
- naturally non-idempotent external or file-creation side effects;
- destructive bulk operations that need environment protection independently of idempotency;
- compatibility/no-op endpoints that do not mutate data.

This review does not change source code, call APIs, access spreadsheets, or inspect live Script Properties.

## 2. Verified classifications

| Endpoint | Static behavior observed | Retry classification | Required follow-up |
|---|---|---|---|
| `apiApplyApprovedChangeSet` | Delegates to a change-set executor that locks, fingerprints the request, validates Change_Set_ID/project/request identity, writes a durable journal, and returns `replayed: true` when the same change set is already Committed. A different fingerprint or uncertain Prepared/Rollback_Failed state is blocked pending reconciliation. | **Domain-level replay protection present.** Not an unprotected exception. | Keep journal and fingerprint checks. TEST same-key/same-change-set replay, different-payload conflict, partial-write rollback, and reconciliation. |
| `apiToggleUserStatus` | Requires a Boolean `setActive`; it writes the requested TRUE/FALSE state. Deactivation also disables active project assignments and revokes sessions; it protects the last active trusted Administrator. | **Misleading endpoint name; explicit set-state command, not a flip-toggle.** Repeating the same target state does not invert the account state, but may repeat timestamp/audit/session side effects. | Do not treat as a conventional toggle or blindly add a generic retry wrapper. Later introduce a clearly named set-active endpoint with compatibility alias; test repeated activate/deactivate and side effects. |
| `apiSaveProjectWbsDepth` | Comment identifies it as backward-compatible; it validates privileged WBS edit permission and project existence, then always returns fixed `depth: 2, fixed: true`. No write is present in the inspected function. | **Compatibility/no-op endpoint**, not a current mutation candidate. | Keep until all callers are traced; document deprecated fixed-depth behavior. No idempotency ledger required for the current no-op. |
| `apiDispatchPmoDigestEmail` | Sends email through MailApp/GmailApp, then attempts an audit event. Audit failure is returned as `auditWarning` after the email has already been sent. No durable request key or duplicate-send check is visible in this function. | **Non-idempotent external side effect; ambiguous retry can send duplicate email.** | Add a durable dispatch request ID and recipient/content fingerprint before sending; record pending/sent/failed/unknown states. Do not claim exactly-once email delivery. Test timeout/exception after provider acceptance and before response. |
| `apiCreateDatabaseBackupCopy` | Creates a new Drive copy with a timestamped name and audit entry; on audit failure it trashes the newly created copy as compensation. | **Intentionally non-idempotent artifact creation.** A repeated call can create another backup. | UI should communicate that each click creates a new backup. Consider explicit confirmation and duplicate-click prevention; preserve independent backup creation when requested. |
| `apiCreateUser` | Uses a script lock, checks email uniqueness before insertion, creates a user ID, and has transaction-style compensation for related user, credentials, trusted-admin and assignment changes. | **Duplicate creation is guarded, but successful-request replay is not established.** A retry after an ambiguous successful insert may return “email already exists” rather than the original success result. | TEST ambiguous response/retry behavior and confirm username/email uniqueness. Consider an idempotency key only if the UI/client can preserve it across retry and the stored result can be returned safely. |
| `apiImportDatabaseFromGoogleSheet` | Requires Administrator, rejects source=target, locks, validates header coverage, snapshots destination data, checks source stability, creates backup and uses rollback logic. It remains a destructive replacement operation. | **Bulk destructive mutation; backup/rollback is not a substitute for a TEST-only destination guard or request replay policy.** | Keep disabled for production use until independent TEST environment, Script ID, and spreadsheet ID guards plus dry-run preview and semantic data validation are verified. |
| `apiCreateDatabaseTemplateCopy` | Not yet independently traced in this focused pass. | **Unclassified.** | Inspect exact implementation and callers before changing policy. |

## 3. New finding — PMS-API-004: PMO digest email dispatch has no visible duplicate-send protection

- **Severity:** Medium (operational side-effect / retry risk).
- **Evidence:** `apiDispatchPmoDigestEmail()` calls the email provider before writing the audit event. If audit fails, the endpoint returns success with an audit warning. If the email provider accepts the message but the Apps Script execution or client response is lost, a caller retry can send the same digest again. The function has no visible durable request ID, content fingerprint, or send-state journal.
- **Impact:** Duplicate PMO digest emails are possible after an ambiguous outcome. Audit logging does not provide delivery idempotency because it occurs after the send.
- **Recommendation:** Before any implementation, define a dispatch identity and lifecycle such as Prepared → Sent / Failed / Unknown, scoped to actor, recipient set, project/portfolio, digest period, and content fingerprint. Persist Prepared before provider call; record provider acceptance and message metadata where available. Treat a timeout after provider acceptance as Unknown and require reconciliation rather than automatic resend. Do not promise exactly-once delivery, which the email provider/API may not guarantee.
- **Verification:** TEST with a mail sink or controlled test recipient only. Simulate failures before send, after provider acceptance, and during audit persistence. Confirm same dispatch ID cannot silently send twice and a changed content fingerprint conflicts.

## 4. Corrections to the earlier exception queue

1. `apiApplyApprovedChangeSet` already has domain-level replay protection; retain it as a positive control rather than classifying it as an unresolved absence of idempotency.
2. `apiToggleUserStatus` is not a conventional toggle: its second argument is a required Boolean target state named `setActive`. Its name should eventually be aligned with its semantics, but compatibility callers must be preserved.
3. `apiSaveProjectWbsDepth` is currently a permission-checked fixed-depth compatibility response, not a database mutation in the inspected implementation.
4. `apiDispatchPmoDigestEmail` is the clearest retry-sensitive external side effect in this sample.
5. `apiCreateUser` protects against duplicate identity creation but does not visibly replay the original success result for an ambiguous retry.
6. Backup-copy endpoints should be treated as intentionally repeatable artifact creation, not automatically converted into “only one backup per request” behavior.

## 5. Remaining work

- Trace the UI callers and retry behavior for all nine endpoints from document 33.
- Independently inspect `apiCreateDatabaseTemplateCopy` and `apiUpdateUser`.
- Verify all response shapes and gateway handling against document 34.
- Add static tests for endpoint classification coverage: every allowlisted mutation must be classified as durable idempotency, domain replay protection, explicit set-state, intentionally non-idempotent side effect, destructive guarded operation, or reviewed compatibility operation.
- Do not implement retry wrappers until the business semantics and UI behavior are confirmed.

**Safety:** This was a read-only static review. No source code, spreadsheet data, Script Properties, triggers, deployment, or production configuration was changed.


## 6. Additional endpoint and caller census

A subsequent source pass confirmed:
- `apiCreateDatabaseTemplateCopy()` creates a new Google spreadsheet, copies header rows, and writes an audit event. If audit persistence fails, it trashes the newly created template as compensation. A repeated successful call creates another template; it is an intentionally non-idempotent artifact-creation operation, like backup-copy creation.
- `apiUpdateUser()` is a locked Administrator-only profile update with identity checks, session/credential/assignment snapshots, and rollback logic. It is a state-update operation, not a flip-toggle. The inspected function does not establish replay of the original success response; repeated requests can repeat update/audit timestamps. Do not add a generic idempotency layer without checking client retry behavior and its credential/session side effects.
- Raw endpoint-name occurrence counts in `index.html` and `Presentation.html` show references to `apiDispatchPmoDigestEmail`, `apiToggleUserStatus`, and `apiUpdateUser` in both templates, and `apiCreateDatabaseTemplateCopy` in `index.html`. These are search counts, not a completed call-graph proof; caller contexts and indirect event paths still need review.
- No `apiSaveProjectWbsDepth` reference was found in either inspected HTML template. This does not rule out editor, trigger, external, or other indirect callers.

| Endpoint | Updated classification |
|---|---|
| `apiCreateDatabaseTemplateCopy` | Intentionally non-idempotent file creation; duplicate click/retry can create another template. |
| `apiUpdateUser` | Locked state update with rollback and identity checks; no original-response replay established. |

The nine-endpoint exception inventory is now partially resolved, not closed. Runtime retry behavior and full caller tracing remain outstanding.
