# PMS-VRY Project Controls and Operational Status Vocabulary Inventory

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Source branch:** `audit/repository-review`  
**Review type:** Read-only comparison of UI dropdowns, server save paths, and reporting comparisons  
**Status:** Static inventory; historical live values and runtime acceptance are not inspected.

## 1. Purpose

This document advances the status portion of the canonical data dictionary by recording exact UI option strings found in `index.html`, related server-side defaults/comparisons found in `Code.gs`, and the risks of treating similarly named status fields as one global enum.

A dropdown is not a security or data-integrity boundary. Unless the server validates the exact allowed key, a caller can submit values outside the visible options. This review does not claim that every invalid value is accepted end-to-end; it records that the shared save path does not visibly bind each registry field to its UI option list.

## 2. Observed UI vocabularies

| Table / workflow | Stored field | UI options / values observed | Notes |
|---|---|---|---|
| Milestones | `Milestone_Status` | `Pending`, `In Progress`, `Completed`, `Delayed`, `Missed` | Separate milestone lifecycle. |
| Deliverables | `General_Status` | `Not Started`, `In Progress`, `Submitted`, `Approved`, `Delayed`, `Closed` | General delivery progress; not the same as its separate Approval_Status. |
| Deliverables | `Approval_Status` | `Not Submitted`, `Under Internal Review`, `Submitted to Client`, `Approved`, `Approved with Comments`, `Rejected` | Approval outcome/workflow; keep separate from General_Status. |
| Permits | `Permit_Status` | `Not Started`, `Preparing Docs`, `Submitted`, `Under Review`, `Approved`, `Issued`, `Expired`, `Rejected` | Permit lifecycle. |
| Risks | `Current_Status` | `Open`, `Mitigating`, `Monitoring`, `Escalated`, `Closed` | Risk lifecycle; risk Probability and Impact_Level are separate 1–5 rating fields, not statuses. |
| Issues | `Issue_Status` | `Open`, `In Progress`, `Escalated`, `Resolved`, `Closed` | Issue lifecycle; not the Risk lifecycle. |
| General Approvals register | `Approval_Status` | `Pending Submission`, `Submitted`, `Under Review`, `Approved`, `Approved with Conditions`, `Rejected` | Different from Change_Approvals stage Status and Deliverables Approval_Status. |
| Team Workload | `Assignment_Status` | `Active`, `Planned`, `On Hold`, `Completed` | Workload assignment lifecycle. |
| Project_Assignments | `Assignment_Status` | No matching dropdown established in this pass; server active-access helper treats blank or `Active` as active only when the operational flag is enabled. | Same field name, different table and business purpose from Team_Workload. |
| Procurement | `Delivery_Status` | `Pending`, `Ordered`, `In Transit`, `Customs / Port`, `Delivered` | Operational UI options recorded in document 24; server default is `Pending`. |
| Financial Monitoring | `Financial_Status` | `On Track`, `Watch`, `Over Budget` | Financial condition classification, not a document approval lifecycle. |

## 3. Important distinctions and aliases

1. **Deliverables have two status dimensions.** `General_Status` describes delivery progress; `Approval_Status` describes approval state. Do not collapse them.
2. **General Approvals and Change Approvals are separate tables.** `Approvals.Approval_Status` is not `Change_Approvals.Status`; the latter uses Pending/Approved/Rejected/Skipped in ordered approval stages.
3. **Project_Assignments and Team_Workload both contain `Assignment_Status`.** The first governs project access assignment; the second describes a workforce allocation record. They must not share one enum merely because the field names match.
4. **Risk and Issue status are distinct.** Risk uses Open/Mitigating/Monitoring/Escalated/Closed; Issue uses Open/In Progress/Escalated/Resolved/Closed.
5. **UI labels are not necessarily stable stored keys.** For example, display strings with spaces may differ from compact server-side workflow keys such as `InProgress` in other modules. Do not normalize case or spacing without explicit historical alias mapping.
6. **Repository `Access_Classification` is not a status.** The UI registry config uses it as a classification field; it should not be swept into status enums.

## 4. Reporting and compatibility concerns

Server-side reporting code compares values using different strategies:
- Milestone summary logic lowercases values and recognizes `completed` / `achieved`, `delayed` / `overdue`, and `in progress` / `ongoing`.
- Deliverable reporting treats `approved`, `closed`, and `completed` as closed-like values in one summary path, while other paths compare `Approved` and `Closed`.
- Risk reporting treats `closed`, `resolved`, and `accepted` as non-open in one path, while other paths use exact `Closed`.
- Issue reporting uses both exact `Closed` / `Resolved` and case-normalized comparisons.
- Permit summaries distinguish `Approved` / `Issued` from other values.

These comparisons are compatibility behavior, not an endorsement that every alias is a valid new value. A canonical enum migration must inventory historical values, map aliases explicitly, and update all dashboards/reports/filters together. Do not silently rewrite historical status strings.

## 5. Finding — PMS-DATA-011: Project Controls status dropdowns are not visibly enforced by a server-side per-field enum contract

- **Severity:** Medium (data consistency and reporting reliability).
- **Area:** Project Controls registries and operational records.
- **Observation:** The UI declares per-field dropdown options for Milestones, Deliverables, Permits, Risks, Issues, and general Approvals. The shared Project Controls save path trims/stores generic field strings and does not visibly validate each status field against the corresponding registry's allowed set. Operational save paths similarly default/trim fields such as `Delivery_Status`, `Financial_Status`, and Team Workload `Assignment_Status` without a complete per-field server enum contract in the inspected functions.
- **Potential impact:** API callers or modified browser requests may persist values not present in the dropdown. Dashboards and reports use differing exact/case-normalized/alias comparisons, so unknown values may be omitted or misclassified.
- **Recommendation:** Define a versioned, table-specific enum registry at the server boundary. Validate exact stored keys on create/update; support explicit legacy aliases for existing rows; keep display labels separate; and make report filters consume the same canonical key/alias mapping. Preserve distinct state machines and the two different Assignment_Status meanings.
- **Verification:** In TEST, submit every valid key and one invalid key per field through both UI and direct API; confirm invalid writes leave data/audit unchanged. Test historical aliases and every summary/filter/report. No invalid payload was submitted during this audit.
- **Status:** Confirmed static absence of visible per-field enum enforcement in inspected save paths; full end-to-end acceptance not tested.

## 6. Required next actions before approval

1. Read all historical status values from a TEST copy and compare them with the UI option lists and server/report aliases.
2. Decide whether legacy values such as `achieved`, `overdue`, `ongoing`, `resolved`, or `accepted` are valid historical aliases or obsolete values.
3. Decide whether Deliverables `General_Status` and `Approval_Status` require separate transition rules or only controlled sets.
4. Confirm exact options for Project_Assignments separately from Team_Workload.
5. Define a registry configuration containing field key, enum owner, allowed stored keys, display labels, legacy aliases, transition rules, and reporting normalization.
6. Add TEST tests before changing server validation or historical data.

**Safety:** No source code, spreadsheet data, Script Properties, triggers, or deployments were changed or accessed. No status values were rewritten.
