# PMO Digest, Escalation, Snapshot, and Readiness Review

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Reviewed ref:** `audit/repository-review`  
**Review type:** Read-only static source inspection  
**Status:** Preliminary; TEST verification pending

## Scope

Reviewed the remaining PMO operational flows in `Code.gs` (Phases 16–21), their UI wiring in `index.html`, and the corresponding API allowlist, request schemas, and response contracts in `Security.gs`.

This review did not execute Apps Script, send email, create/delete triggers, write escalation or snapshot records, inspect Script Properties, or access a live spreadsheet. No source code or data was changed.

## 1. PMO Digest and scheduled triggers

### Existing controls observed

- Digest generation is restricted through `assertPrivilegedManagementRole_()` and `assertPermission_('Projects', 'view', ...)`.
- Manual email dispatch is similarly restricted and writes a `SEND_PMO_DIGEST` audit event after sending. If audit logging fails, the response reports a warning rather than claiming the email was not sent.
- Trigger configuration is Administrator-only, uses a ScriptLock, stores its configuration in Script Properties, and attempts rollback of properties, triggers, and audit entries on failure.
- Existing triggers are not deleted when the saved schedule is missing or invalid; the function refuses the change and requests Administrator reconciliation.
- The trigger handler checks the event trigger UID against an installed project trigger before dispatching.

### PMS-DATA-010 — Digest trigger configuration uses permissive coercion instead of strict field validation

- **Severity:** Medium (configuration correctness / API contract).
- **Location:** `Code.gs`, `readPhase17Config_()`, `apiSaveDigestTriggerConfig()`; `Security.gs`, request schema for `apiSaveDigestTriggerConfig`.
- **Observation:** The save path converts `enabled` with `Boolean(p.enabled)`, maps every frequency other than exact `DAILY` to `WEEKLY`, and converts/clamps `hourOfDay` with `Number()` and fallback values. The API request schema declares the payload only as a generic object; it does not declare nested field types or allowed frequency values. Consequently, malformed values can be silently interpreted as a different valid schedule (for example, a non-empty string such as `"false"` is truthy).
- **Potential impact:** A malformed or direct API request can enable a trigger unexpectedly or silently change an invalid frequency/hour into a default schedule. This is not evidence that a bad trigger is currently installed.
- **Recommendation:** Define a nested payload contract: actual boolean for `enabled`; exact enum `DAILY | WEEKLY`; integer hour 0–23; normalized recipient list with explicit email validation; and an explicit policy for blank project ID (portfolio scope). Reject invalid values instead of silently defaulting them. Keep the existing lock, old-trigger protection, rollback, and Administrator gate.
- **Verification:** In TEST, exercise true/false booleans, string booleans, missing fields, invalid frequency, hour values -1/0/23/24, fractional hour, blank and malformed recipient lists, and project scope outside the actor's assignment. Confirm rejected requests make no property or trigger changes.

### PMS-OPS-001 — Scheduled digest dispatch is not visibly recorded in the audit history

- **Severity:** Low to Medium (governance traceability).
- **Location:** `Code.gs`, `runScheduledPmoDigestTrigger_()`; `getPhase17History_()`.
- **Observation:** Manual `apiDispatchPmoDigestEmail()` records `SEND_PMO_DIGEST` in the audit log. The scheduled trigger path calls `MailApp.sendEmail()` directly and does not visibly write a corresponding dispatch event. The trigger history reader searches the audit log for `SEND_PMO_DIGEST`.
- **Potential impact:** A scheduled email may be sent without appearing in the PMO digest dispatch history or audit trail. The send itself may succeed; this is a traceability gap, not a confirmed missed email.
- **Recommendation:** Record a distinct scheduled-dispatch event with trigger identity, scope, recipients, timestamp, outcome, and error details. Avoid storing digest body content or unnecessary personal data. Preserve the rule that an audit failure after a successful send must be reported as an audit warning, not as a failed send.
- **Verification:** In TEST, simulate successful and failed scheduled sends and confirm one auditable event per attempt, correct outcome, and no duplicate send caused by retry.

## 2. Escalation workflow

### Existing controls observed

- Escalation reads require a privileged management role and project view permission.
- Project-specific saved rows are filtered to the caller's assigned project IDs; unscoped portfolio rows are only returned to a global viewer.
- Upsert requires project edit permission, uses ScriptLock, rejects duplicate IDs, prevents moving an existing escalation to another project, and attempts rollback of the record and audit entry if persistence/readback fails.
- The UI uses HTML escaping for displayed escalation fields and a safe JavaScript argument helper for row actions.

### PMS-ESC-001 — Escalation status, severity, and source type are not enforced as server-side enums

- **Severity:** Medium (workflow/data consistency).
- **Location:** `Code.gs`, `apiUpsertEscalationItem()`; `index.html`, Escalation form.
- **Observation:** The UI offers fixed values:
  - `Source_Type`: `MANUAL`, `BUDGET`, `SCHEDULE`, `RESOURCE`, `PROCUREMENT`.
  - `Severity`: `CRITICAL`, `HIGH`, `MEDIUM`.
  - `Status`: `OPEN`, `ACKNOWLEDGED`, `IN_ESCALATION`, `RESOLVED`.
  The server trims and uppercases supplied values but does not visibly reject values outside these sets. The open-count calculation treats every status except `RESOLVED` as open, so an unknown status is counted as open. The critical/high count only recognizes `CRITICAL` and `HIGH`.
- **Potential impact:** Requests outside the UI can persist unrecognized states or severity/source values, producing inconsistent filters, counts, and future reports. No invalid live rows have been established.
- **Recommendation:** Define a dedicated Escalation state machine and enums in the canonical dictionary and enforce them server-side. Keep this workflow's vocabulary separate from Project, Quality, Change Request, and Unified Action states. Define whether `RESOLVED` is terminal and whether any reopen transition is allowed.
- **Verification:** In TEST, submit each allowed value and invalid/blank/lowercase values through the API. Confirm allowed case-normalization policy, reject unknown values, and verify open/high counts for each state.

## 3. PMO snapshot visibility

### PMS-SEC-001 — Portfolio-wide PMO snapshots are not restricted to global viewers

- **Severity:** Medium (cross-project confidentiality; static access-control concern).
- **Location:** `Code.gs`, `apiGetSnapshotsAndTemplatesData()`, particularly the saved-row filter around lines 8515–8517.
- **Observation:** The function builds `visibleIds` from projects assigned to the caller (or all projects for a global viewer). It then filters saved snapshots using the condition that a blank `Project_ID` or `Project_ID === 'PORTFOLIO'` is always included. That condition does not check `ctx.isGlobalViewer`. The endpoint permits privileged project roles (Administrator, Project Director, Project Manager, Assistant Project Manager), not only global viewers.
- **Potential impact:** A privileged user who is assigned to one or more projects but is not a global viewer may receive portfolio-wide snapshot rows containing aggregate budget, committed cost, actual cost, variance, open escalation, overdue item, and high-alert metrics. The issue is a possible cross-project aggregate disclosure; no live snapshot data was accessed and no runtime exposure was reproduced.
- **Recommendation:** Require global portfolio-view authority before returning `PORTFOLIO` snapshots. Treat blank project IDs as invalid/hidden unless a documented migration rule says otherwise. For project-scoped callers, return only snapshots whose `Project_ID` is in their assigned/authorized project set. Preserve the privileged-role gate and any approved global-management workflow.
- **Verification:** In TEST, create one portfolio snapshot and snapshots for Projects A and B. Call the endpoint as a global viewer, a manager assigned only to A, and a manager assigned to A and B. Confirm only the global viewer sees the portfolio snapshot and each project-scoped user sees only authorized project snapshots. Also test blank Project_ID rows.

## 4. System readiness and QA runner

- `apiGetSystemReadinessStatus()` is protected by the privileged management role and Projects view checks. It reports the configured spreadsheet name/ID, selected required/recommended tab presence, and project trigger count. It does not return Script Property values or secrets in the inspected response.
- `runPmoSystemQaChecks_()` is a manually invoked smoke runner. It performs seven checks covering the HTML token wiring, core spreadsheet/permission helpers, and read paths for Phases 16–21. The inspected checks do not write escalation/snapshot records or alter triggers.
- The runner is not a complete automated test suite: it uses the currently configured spreadsheet and current Apps Script execution identity, does not create isolated fixtures, and does not test the write/rollback paths, API authorization matrix, invalid enum/numeric inputs, cross-project negative cases, or trigger send outcomes.
- Do not treat a successful run as production readiness. Run only after a dedicated TEST project and TEST spreadsheet have been verified, and only after reviewing what the runner reads.

## 5. Data and naming implications

Add the following entities and contracts to the future canonical dictionary:

| Entity / record | Stable identity | Key relationships / semantic fields |
|---|---|---|
| PMO Snapshot | `Snapshot_ID` | `Project_ID` (specific Project or explicit portfolio scope); captured timestamp and actor; money metrics and operational counts |
| Escalation | `Escalation_ID` | `Project_ID`; `Source_Type`, `Severity`, `Status` as distinct controlled vocabularies; owner email |
| Digest Trigger Configuration | Script Property key | Enabled boolean; frequency enum; integer hour; recipient list; optional Project scope |
| Digest Dispatch Event | Audit event identity | Manual vs scheduled source; scope; recipients; attempt time and outcome |

Do not rename these existing stored fields during the first migration pass. Define canonical aliases and migrate only after the complete caller/export/history inventory and TEST reconciliation plan.

## 6. Overall assessment

The PMO operational flows contain meaningful role checks, project scoping, locking, rollback, and manual-send audit behavior. The main newly identified concern is the portfolio snapshot visibility condition. Trigger configuration and escalation enums need stricter server-side contracts; scheduled email needs a durable audit event. These are static findings and require isolated TEST verification before remediation.

**No source code, spreadsheet records, Script Properties, triggers, or deployments were changed during this review.**
