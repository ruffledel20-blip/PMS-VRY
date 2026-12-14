# Escalation Data Contract Audit

**Date:** 2026-12-14  
**Branch:** modernization/control-baseline  
**Scope:** Escalation writer, UI catalogue, owner identity and aggregate reader semantics.  
**Status:** Static current-source review; no runtime execution or data mutation.

## 1. Current UI contract

The active Exception and Escalation Workflow form in index.html presents these finite values:

| Field | Current UI values |
|---|---|
| Source_Type | MANUAL, BUDGET, SCHEDULE, RESOURCE, PROCUREMENT |
| Severity | CRITICAL, HIGH, MEDIUM |
| Status | OPEN, ACKNOWLEDGED, IN_ESCALATION, RESOLVED |

Owner_Email is collected as an input. The UI defaults are not a substitute for server-side validation because callers can invoke the backend independently.

## 2. Writer contract

Current Code.gs apiUpsertEscalationItem:

- Requires a title, resolves the target Project/portfolio context, applies the existing privileged-management and Projects.edit gates, and checks duplicate Escalation_ID matches.
- Normalizes Source_Type, Severity and Status by trimming and uppercasing caller-provided strings, but does not enforce the finite UI catalogues.
- Accepts Owner_Email as trimmed caller text, defaulting to the current actor when blank. It does not resolve the address to an active same-Project user or an explicit external-resource identity.
- Preserves Project ownership on update and records before/after audit data with rollback on write/readback failure.

The Project and privileged-role safeguards remain important and are not replaced by this data-contract finding.

## 3. Reader and aggregate semantics

Current Code.gs apiGetEscalationsData:

- Counts every persisted escalation whose Status is not exactly RESOLVED after uppercasing as open.
- Counts a record as critical/high only when its status is not RESOLVED and Severity is exactly HIGH or CRITICAL.
- Does not validate the persisted Source_Type, Severity, Status or Owner_Email before returning records or computing counts.

Consequences:
- An unsupported status such as a typo is counted as open even though it is not one of the UI workflow states.
- An unsupported severity is excluded from critical/high totals even if the record was intended to be high severity.
- An arbitrary or unresolved Owner_Email can be stored and displayed as if it were an accountable owner.
- The summary can therefore present apparently complete counts that are based on ungoverned source values.

## 4. Finding

**PMS-ESC-001 (MEDIUM / OPEN): Escalation status, severity and owner contract are not governed.**

The backend must enforce workflow-specific Source_Type, Severity and Status catalogues consistent with the UI and readers. Owner identity must resolve to an active same-Project user or an explicitly typed external resource. Unsupported historical values must remain preserved and visible as review exceptions; affected aggregate counts must be explicitly incomplete rather than silently counting or excluding malformed values.

Existing Project scope, trusted-management safeguards, audit logging and rollback behavior must remain intact.

## 5. Dependency and acceptance mapping

- DEP-122 records the writer/reader/UI contract dependency.
- TST-REP-010 covers allowed and rejected values, owner identity, aggregate semantics and historical preservation.
- XWP-058 links the contract to schema, backend, reporting, UI and verification work.

All acceptance coverage is planned only. TST-REP-010 remains NOT_STARTED. No endpoint was invoked and no live escalation row was accessed.

## 6. Safety

This was static repository inspection only. No application code, manifest, spreadsheet data, runtime configuration, Apps Script project, trigger, deployment, TEST resource or Production resource was changed or accessed.