# Canonical Permission Resource Namespace Audit

**Date:** 2026-12-14  
**Branch:** modernization/control-baseline  
**Status:** OPEN — source-confirmed naming conflict; target mapping recommendation pending user approval.

## 1. Scope and governing rule

The modernized permission namespace must align with the canonical Project → Module → Activity → Task → Sub-Task hierarchy. Legacy hierarchy/resource names may be retained only as source evidence and migration inputs; they must not survive as target resource keys, Role_Permissions values, API authorization aliases, UI capability keys, audit resource labels or runtime fallbacks.

DEC-013's binding lifecycle semantics remain unchanged: Archive and Restore are separate Administrator-configurable actions, distinct from Edit. The current resource label used by DEC-013 is the part requiring reconciliation.

## 2. Current source evidence

A scan of all 15 root `.gs`, `.html` and `.js` source files found the following literal occurrence counts. These are raw text occurrences, not unique permission-gate call-site counts.

| Current source resource key | Literal occurrences | Current role |
|---|---:|---|
| `WBS_Structure` | 13 | Structure lifecycle and related audit attribution for Module/Activity/Task/Sub-Task operations |
| `WBS_Schedule` | 71 | Schedule access, reporting/export and schedule-related API/UI gates |
| `Schedule_Activities` | 11 | Activity create/edit access and UI capabilities |
| `Dependencies` | 26 | Dependency access and graph-related operations |

`Security.gs SYSTEM_MODULES` registers these resource keys. `Code.gs` uses `WBS_Structure` in `assertPrivilegedWbsRole_`, archive/restore/delete checks and `Audit_Logs.Module_Name`. `ChangeSet.gs` uses it for Unified Action reference checks. `WBS_Schedule` and `Schedule_Activities` are also used in role ceilings and effective permission gates.

DEC-013 currently binds `WBS_Structure.archive` / `WBS_Structure.restore` for Module, Activity, Task and Sub-Task lifecycle operations. Existing findings PMS-SEC-001, PMS-SEC-003 and PMS-SEC-022 / DEP-112 already cover the fixed role gate, UI/action parity and separate lifecycle-action enforcement. This new finding is distinct: the target resource namespace itself must be canonical.

## 3. Recommended target mapping — non-binding

| Current source key | Recommended canonical target | Rationale |
|---|---|---|
| `WBS_Structure` | `Modules`, `Activities`, `Tasks`, `Sub_Tasks` | Each canonical entity should have independently configurable View/Create/Edit/Delete/Archive/Restore actions as applicable. |
| `Schedule_Activities` | `Activities` | Activity create/edit permissions belong to the canonical Activity entity. |
| `WBS_Schedule` | `Project_Schedule` | Cross-entity schedule, baseline, Gantt, calendar and schedule-report capability; avoid WBS naming. |
| `Dependencies` | `Schedule_Dependencies` | Explicitly names the typed schedule-graph resource. |
| `Gantt_Chart` | Keep separate only if it requires an independent permission grant; otherwise include under `Project_Schedule`. | Avoid duplicate or conflicting schedule grants. |

This proposal does not change the action semantics. In particular, Archive and Restore remain separate from Edit and must be independently configurable for each applicable canonical entity. Existing Edit grants must not imply Archive or Restore. Existing grants are migrated only through an explicit reviewed mapping; no automatic grant expansion, alias, dual-write or runtime fallback is allowed.

## 4. Required user approval

The exact target permission resource names, including whether Gantt_Chart remains a separate resource, must be approved before DEC-013 is amended or the permission matrix is frozen. Until then, the proposal remains non-binding. No source code, permission rows or audit records are migrated by this audit.

## 5. Cross-work-package controls

- PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061 track the canonical resource namespace requirement.
- PMS-SEC-001 continues to cover fixed permission ceilings and WBS Create/Edit role gates.
- PMS-SEC-003 continues to cover UI/action parity and role-only gates.
- PMS-SEC-022 / DEP-112 continue to cover separate Archive/Restore action enforcement.
- Trusted Administrator identity, Project assignment/scope, ownership, active-Project, ancestry, child/reference safeguards and audit traceability remain independent controls.

All acceptance coverage remains planned and NOT_STARTED. No permission rows were read or changed, no endpoint was invoked, and no runtime, TEST or Production resource was accessed or modified.