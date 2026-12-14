# Canonical Permission Resource Namespace Audit

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** TARGET NAMING RULE BINDING; FULL ACTION/ENDPOINT RECONCILIATION OPEN.

## 1. Governing decisions

DEC-001/002 require the complete Project → Module → Activity → Task → Sub-Task hierarchy. DEC-014 now makes the permission namespace follow that target architecture. No legacy hierarchy/resource key, obsolete domain alias, compatibility fallback, dual-write or target permission-row identity is permitted. Source-era identifiers may appear only to identify current source evidence and explicit migration inputs.

DEC-013 remains binding and is clarified to apply Archive and Restore independently to Projects, Modules, Activities, Tasks and Sub_Tasks. These actions are separate from Edit. No Edit grant implies Archive or Restore.

## 2. Canonical base resource namespace

The target base registry is:

| Resource key | Authorization boundary |
|---|---|
| `Portfolio` | Portfolio-level views and explicitly authorized portfolio operations |
| `Projects` | Project records and Project lifecycle |
| `Modules` | Module records |
| `Activities` | Activity records, including Activity scheduling fields |
| `Tasks` | Task records |
| `Sub_Tasks` | Sub-Task records |
| `Project_Schedule` | Cross-entity schedule views, baselines, calendars, Gantt presentation and schedule reporting |
| `Schedule_Dependencies` | Typed schedule dependency graph and its edge operations |
| `Progress` | Progress records and review workflow |
| `Milestones` | Milestone records |
| `Deliverables` | Deliverable records |
| `Permits` | Permit records |
| `Risks` | Risk records |
| `Issues` | Issue records |
| `Repository` | Repository records |
| `Weekly_Reports` | Weekly report records |
| `Team_Workload` | Workload views and records |
| `Approvals` | Approval records and decisions |
| `Change_Management` | Change requests and change workflow |
| `Action_Register` | Unified action records |
| `Meeting_Management` | Meeting records |
| `Document_Control` | Controlled documents and revisions |
| `Quality_Management` | Quality records and workflows |
| `Procurement_Logistics` | Procurement records |
| `Financial_Monitoring` | Financial records and monitoring |
| `Excel_Import_Export` | Import/export orchestration, subject to per-source resource grants |
| `Users_Admin` | User and role administration; trusted-Administrator controls remain separate |
| `Audit_Logs` | Audit-log access |

This is a 28-resource base namespace. The list is a resource registry, not a declaration that every action applies to every resource. Each resource must have an explicit supported-action set; unsupported actions deny.

## 3. Consolidation and decomposition rules

- Module, Activity, Task and Sub-Task are four independent resources. The former combined structure permission surface is decomposed; no broad parent structure grant substitutes for any entity grant.
- Activity create/read/edit authorization is unified under `Activities`; there is no second Activity permission resource.
- Schedule, baseline, calendar, Gantt and schedule-report presentation are under `Project_Schedule` unless a source-backed, independently governed security boundary is demonstrated. Gantt is not a separate base resource.
- Typed dependency edges use `Schedule_Dependencies`, distinct from Activity record permissions and the general schedule presentation resource.
- Project permissions remain separate from each child entity permission. Project assignment, same-Project ownership/ancestry and active/archived Project constraints are independently enforced.
- Archive and Restore are independently configurable for each of Projects, Modules, Activities, Tasks and Sub_Tasks.

## 4. Action contract

The base permission contract must support the seven existing actions plus `archive` and `restore`. The Role_Permissions schema therefore requires explicit `Can_Archive` and `Can_Restore` fields. Applicability is resource-specific. A separate `dispatch` action remains a candidate for a proven side-effect capability and is not silently added to the common action vocabulary by this decision.

No role ceiling or missing-row inheritance may grant an action. Missing, duplicate, malformed or unknown role/resource/action identities fail closed. Trusted Administrator authority remains identity-derived and is not conferred by a permission row.

## 5. Source-to-target reconciliation

The source names `WBS_Structure`, `WBS_Schedule`, `Schedule_Activities`, `Dependencies`, `Gantt_Chart`, `Procurement`, `Financials`, `Financial Monitoring`, `Procurement & Logistics` and `Budget & Financials` are retained in this audit only to identify current implementation paths and aliases being replaced. They are not target resource keys. Procurement operations resolve to `Procurement_Logistics`; financial operations resolve to `Financial_Monitoring`.

The target reconciliation is:
- Structure-level operations are split across `Modules`, `Activities`, `Tasks` and `Sub_Tasks`.
- Activity schedule operations use `Activities` for Activity record actions and `Project_Schedule` for schedule-wide capabilities.
- Schedule presentation, Gantt, baselines and calendar operations use `Project_Schedule`.
- Typed graph edge operations use `Schedule_Dependencies`.
- Procurement and Financial Monitoring endpoints, deletes, exports, report gates and audit resource attribution use only `Procurement_Logistics` and `Financial_Monitoring`, respectively. Historical display labels and source aliases are not authorization resource identities.

Historical permission grants require a deterministic, reviewed source-to-target mapping at the role/action level. No automatic expansion of one broad source grant into four entity grants; no Edit-to-Archive/Restore translation; no row-order selection; no legacy target row; no runtime fallback.

## 6. Additional capability resources

The PMO permission audit identifies additional candidate boundaries (digest dispatch, escalation, snapshots, cross-module work, readiness, client presentation metadata and bearer-token lifecycle). These are not silently inserted into the 28-resource base registry. Each must be source-to-endpoint traced, classified as an independent security boundary or part of an existing resource, and assigned only the actions required by its behavior. Trigger configuration and system readiness remain trusted-Administrator safeguards unless a separately justified scoped use case is approved.

## 7. Required follow-through

1. Reconcile every current endpoint, resolver call, UI capability, audit attribution and report/export consumer to the 28-resource base namespace.
2. Reconcile resource-specific supported actions, including the nine-action permission schema and any separately approved capability action.
3. Reconcile DEC-008/009 effective grants, fail-closed preflight, Administrator write API/UI, audit history and page visibility.
4. Produce a role/resource/action migration matrix from source evidence; keep ambiguous or broad source grants as review exceptions, never silently fan them out.
5. Update the canonical manifest, dictionary, permission schema and code only after the read-only contract is complete and implementation authorization is granted.
6. Validate offline, then in isolated TEST. No Production permission rows, code or configuration may be changed without explicit authorization.

## 8. Status and evidence

PMS-SEC-023 / DEP-125 / TST-SEC-013 / XWP-061 remain the traceability chain. The namespace rule and base names are now binding under DEC-014; action applicability, endpoint/UI parity, grant migration and implementation remain open. All acceptance scenarios remain NOT_STARTED. No application source, permission row, runtime configuration, TEST or Production resource was changed by this documentation decision.


## 9. First endpoint mapping clarifications — 2026-12-14

The first high-risk endpoint crosswalk is in ROLE_RESOURCE_ACTION_COVERAGE_AUDIT.md section 32. It confirms that entity CRUD and lifecycle checks must be decomposed by canonical entity; Activity dependency changes require the dependency resource as a second authorization boundary; Project Calendar assignment belongs to Project_Schedule; and Module reference lists require Modules.view rather than a schedule View grant.

The same source pass confirms that Procurement and Financials aliases are used in create/edit/delete/export paths and in Security.assertPermission_. The target must use only Procurement_Logistics and Financial_Monitoring and must remove alias iteration and broad Projects.view fallback. Schedule and EVM composite exports require per-source Export authorization for every included resource.

Gantt quick-update mutates an Activity row. Activities.edit is mandatory; whether Project_Schedule.edit is additionally required remains an action-boundary question for the complete endpoint/UI matrix. No Gantt-specific resource is added.
