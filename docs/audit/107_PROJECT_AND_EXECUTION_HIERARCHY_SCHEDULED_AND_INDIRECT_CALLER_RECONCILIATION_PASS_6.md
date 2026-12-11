# 107 — Project and Execution Hierarchy Scheduled, Indirect and Legacy Endpoint Caller Reconciliation — Pass 6

**Branch:** `audit/repository-review`  
**Work package:** WP-01 — canonical field dictionary and exhaustive caller reconciliation  
**Related documents:** 80, 87, 88, 92, 102, 103, 104, 105, 106  
**Review type:** Read-only search of scheduled triggers, menus, indirect dashboard/digest consumers and the legacy WBS-depth endpoint  
**Status:** Scheduled/indirect caller census recorded; hierarchy work package remains OPEN  
**Safety:** No trigger was listed from the live Apps Script project, no trigger or menu was executed, and no Script Property, deployment, live data or source code was changed.

## 1. Purpose and scope

This pass closes the static-source questions left by Documents 104-106:
- Are there scheduled handlers or installable triggers that mutate hierarchy records?
- Are there spreadsheet menus or installable menu handlers outside the web UI?
- Do scheduled PMO digest and executive dashboard consumers depend on hierarchy or Progress data?
- Does the legacy WBS-depth endpoint still have a browser caller?

The review searched the current root Apps Script source files and both HTML templates. It did not inspect live installed triggers or Script Properties.

## 2. Trigger and menu inventory

### 2.1 Static source results

The only `ScriptApp.newTrigger` calls found in the reviewed source are in `Code.gs:8047` and `8069`, both creating the Phase 17 PMO digest handler `runScheduledPmoDigestTrigger`.

No `onOpen`, `onInstall`, spreadsheet `createMenu` or other hierarchy-specific installable trigger handler was found in the reviewed source files. The application entry point is the web-app `doGet` in `Code.gs`, which renders the HTML interface.

**Important limitation:** absence of a source-code trigger creator does not prove that no live trigger exists. The Apps Script project's installed triggers and Script Properties were not inspected in this read-only repository review. TEST/production isolation and trigger inventory remain separate readiness gates.

### 2.2 PMO digest trigger behavior

**Verified source locations**
- `Code.gs:7956-7995` — `apiGetDigestTriggerStatus` reads the saved digest configuration and matching trigger metadata.
- `Code.gs:7998-8089` — `apiSaveDigestTriggerConfig` is Administrator-only; it writes the digest Script Property, replaces only the Phase 17 digest trigger, records audit and attempts compensation on failure.
- `Code.gs:8096-8107` — `runScheduledPmoDigestTrigger(e)` requires a real trigger UID matching an installed trigger before dispatch.
- `Code.gs:8109-8120` — `runScheduledPmoDigestTrigger_()` reads configuration, builds the digest and sends email. It does not write Project, Module, Activity, Task, Sub Task, Progress, Quality or EVM records.

**Disposition**
The scheduled trigger is a PMO notification process, not a hierarchy writer. Preserve its trigger-UID check, Administrator-only configuration, audit and rollback behavior. Do not add hierarchy mutations or progress approvals to this scheduled handler.

### 2.3 Indirect digest and dashboard dependencies

**Verified source locations**
- `Code.gs:7767-7950` — `apiBuildUnifiedPmoDigest` composes:
  - `apiGetExecutiveDashboardData`;
  - `apiGetAlertThresholdsData`;
  - `apiGetScheduleRiskData`.
- `Code.gs:6884 onward` — Executive Dashboard aggregates Project-level metrics and the latest Progress Log.
- `Code.gs:7593 onward` — Schedule Risk reader scans Milestones, Deliverables and Permits for deadline risk; it is not a CPM hierarchy writer.
- `index.html` and `Presentation.html` each expose manual dashboard/digest calls and Administrator digest-trigger configuration.

**Disposition**
- Keep the digest as a read-only aggregate and notification consumer.
- Its Progress input must be reconciled when H-DEC-11 changes Progress Logs from Activity-only to typed lowest-node reporting. The digest should use approved/authoritative Project roll-up, not independently sum parent and descendant logs.
- Schedule risk summaries must not be presented as CPM or execution-hierarchy schedule forecasts.
- Regression tests must confirm digest results remain stable when the canonical hierarchy tables and Progress response contract change.

## 3. Legacy WBS-depth endpoint caller trace

**Verified source locations**
- `Security.gs:1100-1129` — `apiSaveProjectWbsDepth` remains in the API allowlist and has an argument schema.
- `Security.gs:1794` — it has a response schema requiring `depth` and `fixed`.
- `Code.gs:3542-3549` — the endpoint checks the legacy WBS role helper and returns fixed depth 2 without saving the supplied value.
- `index.html:1910-1911` and `Presentation.html:1413-1414` — both templates define a local `saveWbsDepth_()` no-op.
- Static search found no call to `apiSaveProjectWbsDepth` in either HTML template or another current source caller.

**Disposition — existing WBS-R-018**
No current browser caller was found. Keep the fixed-depth no-op semantics; do not revive configurable hierarchy depth. Remove the endpoint only through a versioned API compatibility/deprecation process after confirming there are no external integrations. If retained, it must use the canonical permission resolver and return a clear compatibility/deprecation response rather than implying that a requested depth was saved.

## 4. No scheduled hierarchy mutation identified

Based on static source review:
- no time-driven handler creates, updates, archives, restores or deletes Module, Activity, Task or Sub Task records;
- no scheduled handler applies Progress Logs to execution nodes;
- no scheduled handler changes dependencies, baselines, calendars, Quality Acceptance or EVM evidence;
- the Phase 17 digest handler only reads dashboard/alert/schedule-risk summaries and sends an email.

This is a source-level conclusion only. It does not certify the currently installed Apps Script trigger inventory or external automation.

## 5. Additional regression requirements

- Confirm scheduled digest does not mutate any database tab.
- Confirm trigger handler rejects missing or unrecognized trigger UID.
- Confirm only the Phase 17 digest trigger is created/replaced/deleted by its configuration endpoint.
- Confirm digest remains read-only and uses approved Project-level progress summaries after H-DEC-11 implementation.
- Confirm digest schedule-risk section is not confused with CPM forecast or calendar-applied Gantt dates.
- Confirm no HTML caller invokes `apiSaveProjectWbsDepth`.
- Confirm legacy endpoint, if retained, cannot change hierarchy depth and cannot bypass canonical WBS_Schedule permissions.
- During TEST readiness, inventory actual installed triggers and Script Properties in the verified TEST and production projects separately; compare against approved trigger configuration without executing them.

## 6. Finding control

No new hierarchy defect ID is created in this pass.

Existing findings/decisions reaffirmed:
- **WBS-R-018:** legacy fixed-depth endpoint remains allowlisted but has no current browser caller; deprecation/adapter disposition remains open.
- **PMS-REL-006 / H-DEC-11:** digest and dashboard Progress consumers must be reconciled to lowest-node reporting and approved roll-up.
- **WBS-R-019:** schedule risk and calendar metadata must not be confused with calendar-applied CPM/Gantt output.

No new P0 finding was identified. Existing P0 hierarchy authorization and Sub Task assignee identity findings remain open.

## 7. Work-package status and next pass

The Project and Execution Hierarchy work package remains **OPEN**.

The next required activity is consolidation and final coverage closure, not implementation:
1. reconcile all findings and H-DEC decisions against the actual source and owner-approved records;
2. complete the canonical field-to-writer/reader/API/UI/report/export/import/archive matrix;
3. produce the full positive/negative regression matrix and migration dry-run/rollback criteria;
4. identify any remaining unverified external or live runtime consumers as explicit TEST/production readiness gates;
5. close the hierarchy work package only when every caller is mapped, no unresolved P0 remains in the approved implementation plan, and TEST isolation is independently verified.

**No application code edit, schema generation, migration, live-data repair, TEST write, deployment, merge or production change is authorized by this document.**
