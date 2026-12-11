# 84 — Project Controls, Procurement, Finance and PMO Field Dictionary — Pass 1

**Branch:** audit/repository-review  
**Work package:** WP-01 — canonical field-level dictionary  
**Review type:** Read-only manifest, source and cross-module contract reconciliation  
**Status:** Draft semantic profile; not approved for schema change, data repair, migration or production use.

## 1. Scope

This pass profiles:
- Milestones (11 fields)
- Deliverables (13 fields)
- Permits (16 fields)
- Risks (20 fields)
- Issues (14 fields)
- Repository_Links (10 fields)
- Procurement_Logistics (12 fields)
- Financial_Monitoring (15 fields)
- PMO_Snapshots (13 fields)
- Client_Presentations (13 fields)
- Escalations (11 fields)

Sources: DatabaseSchemaManifest.gs, Code.gs, Governance.gs, Security.gs, Documents 29, 41, 45, 46, 65, 70 and 77.

No live financial, procurement, risk, permit, repository, snapshot, escalation, presentation or Drive records were inspected. No share token, Script Property or runtime operation was accessed. No source or data changed.

## 2. Milestones — 11 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Milestone_ID | Opaque milestone identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Main_WBS_ID | Optional Module FK | Legacy alias; canonical Module_ID. |
| Milestone_Name | Required display/name text | Define length and uniqueness scope. |
| Responsible_Person | Person identity/display reference | Resolve User_ID/email/free-text semantics. |
| Milestone_Status | Milestone-specific state key | Exact allowed values/transitions require UI/server census; keep separate from Project and Activity statuses. |
| Baseline_Date | Date-only | Strict real date; baseline immutability and source need definition. |
| Forecast_Date | Date-only | Forecast update policy and ordering need definition. |
| Actual_Date | Nullable date-only | Populate on achievement; define status/date consistency. |
| Description | Descriptive text | Define length. |
| Remarks | Descriptive text | Define length/sensitivity. |

## 3. Deliverables — 13 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Deliverable_ID | Opaque deliverable identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Main_WBS_ID | Optional Module FK | Legacy alias; canonical Module_ID. |
| Deliverable_Description | Required deliverable description | Define length and client visibility. |
| Responsible_Person | Person identity/display reference | Resolve User_ID/email/free text. |
| Revision_Number | Positive integer or document revision key | Confirm whether numeric sequence or string revision; define uniqueness and supersession. |
| Internal_Submission_Date | Date-only | Strict real date. |
| Client_Submission_Date | Nullable date-only | Define when required and relation to transmittal. |
| Actual_Submission_Date | Nullable date-only | Define actual event semantics. |
| Approval_Status | Deliverable approval state | Separate from General_Status; exact values and transitions need inventory. |
| General_Status | Deliverable operational state | Distinct state machine; exact values and transitions need inventory. |
| Priority | Controlled priority key | Exact values/order need inventory. |
| Remarks | Descriptive text | Define length/sensitivity. |

## 4. Permits — 16 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Permit_ID | Opaque permit identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Related_Main_WBS_ID | Optional related Module FK | Legacy alias; canonical Related_Module_ID. |
| Permit_Name | Required permit name | Define length. |
| Permit_Category | Controlled category key or text | Exact values need inventory. |
| Government_Agency | Agency name/reference | Determine controlled registry versus display text. |
| Responsible_Person | Person identity/display reference | Resolve User_ID/email/free text. |
| Permit_Status | Permit-specific state machine | Exact values/transitions need inventory; do not reuse Project Status. |
| Submission_Date | Date-only | Strict real date. |
| Expected_Approval_Date | Date-only | Strict real date; may be blank until planned. |
| Actual_Approval_Date | Nullable date-only | Must not precede submission without documented exception. |
| Validity_Start_Date | Nullable date-only | Define relation to actual approval and permit validity. |
| Expiration_Date | Nullable date-only | Define expired/renewal behavior. |
| Required_Documents | Text or structured document references | Determine JSON list versus free text; if IDs, validate same Project. |
| Pending_Requirements | Text or structured requirement list | Define type and size. |
| Remarks | Descriptive text | Define length. |

## 5. Risks — 20 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Risk_ID | Opaque risk identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Related_Main_WBS_ID | Optional related Module FK | Legacy alias; canonical Related_Module_ID. |
| Risk_Description | Required risk statement | Define length. |
| Risk_Cause | Causal narrative | Define length. |
| Potential_Impact | Impact narrative | Define length. |
| Probability | Risk likelihood score/category | Exact scale, range and display mapping unresolved. |
| Impact_Level | Impact score/category | Exact scale, range and display mapping unresolved. |
| Risk_Rating | Derived or controlled risk rating | Define formula/matrix and whether user-editable; do not parse free text as authoritative score without contract. |
| Risk_Owner | Person identity/display reference | Resolve User_ID/email/free text. |
| Target_Resolution_Date | Date-only | Strict real date. |
| Current_Status | Risk state machine | Exact values and transitions need inventory; keep distinct from Issue_Status and Escalation.Status. |
| Mitigation_Plan, Contingency_Plan | Narrative plans | Define length and evidence/approval rules. |
| Remarks | Descriptive text | Define length. |
| Record_Revision | Positive integer revision | Stale-write protection for Change Set. |
| Change_Set_ID, Change_Request_ID | Opaque transaction/provenance refs | Validate same-Project journal/request. |
| Updated_By | Actor identity snapshot/reference | Stable User_ID recommended. |
| Updated_At | Timestamp instant | Latest update time. |

## 6. Issues — 14 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Issue_ID | Opaque issue identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Related_Main_WBS_ID | Optional related Module FK | Legacy alias; canonical Related_Module_ID. |
| Issue_Subject | Required short text | Define length. |
| Issue_Description | Narrative text | Define length. |
| Impact | Impact narrative or score | Determine whether text, numeric scale or both; do not infer. |
| Responsible_Person | Person identity/display reference | Resolve User_ID/email/free text. |
| Priority | Controlled priority key | Exact values/order need inventory. |
| Due_Date, Resolution_Date | Date-only | Strict real dates; resolution must be consistent with closed status. |
| Issue_Status | Issue-specific state machine | Exact values/transitions need inventory; separate from Risk and Escalation. |
| Course_Of_Action, Corrective_Action | Narrative action fields | Define distinction and length. |
| Remarks | Descriptive text | Define length. |

## 7. Repository_Links — 10 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Repository_ID | Opaque repository-link identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Related_Main_WBS_ID | Optional Module FK | Legacy alias; canonical Related_Module_ID. |
| Repository_Name | Display name | Define length. |
| Cloud_Storage_Provider | Controlled provider key | Inventory exact values; preserve extensible Other if approved. |
| Access_Classification | Classification key | UI values observed: Internal Team, Client Shared, Confidential / Restricted, Public / Reference. Whether labels enforce application access is a business/security policy decision; current reader does not filter by classification. |
| Repository_URL | HTTP(S) URI string | Server should use strict canonical URL parser; UI only renders HTTP(S). URL does not prove access to destination. |
| Responsible_Person | Person identity/display reference | Resolve User_ID/email/free text. |
| Description, Remarks | Descriptive text | Define length and sensitivity. |

**Security rule:** access classification is not a security boundary unless enforced by server policy and destination provider permissions. Do not claim the PMS app controls Drive/SharePoint/OneDrive access merely because a URL is stored.

## 8. Procurement_Logistics — 12 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Procurement_ID | Opaque procurement identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Main_WBS_ID | Optional Module FK | Legacy alias; canonical Module_ID. |
| PO_Or_Reference | Purchase order/reference identifier | Define uniqueness and external-system semantics. |
| Item_Description | Item/service description | Requiredness/length. |
| Vendor_Or_Carrier | Vendor/carrier display or external identity | Define registry versus free text. |
| Quantity | Non-negative decimal quantity | Define precision and unit. |
| Unit_Cost | Non-negative money amount | No currency field on row; explicitly inherit Project currency only if verified and enforced. |
| Total_Cost | Non-negative money amount | Define whether calculated as Quantity × Unit_Cost or independently reconciled; rounding and currency basis required. |
| Expected_Delivery_Date | Date-only | Strict real date. |
| Delivery_Status | Procurement delivery state | Exact values/transitions need inventory. |
| Remarks | Descriptive text | Define length. |

## 9. Financial_Monitoring — 15 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Financial_ID | Opaque financial record identity | Nonblank, unique. |
| Project_ID | FK to Project | Required. |
| Main_WBS_ID | Optional Module FK | Legacy alias; canonical Module_ID. |
| Cost_Category | Controlled cost category key | Must match linked EVM Actual Cost source category; exact catalogue needs inventory. |
| Line_Item_Description | Descriptive cost line | Define length. |
| Budget_Amount, Committed_Amount, Actual_Spend | Non-negative money amounts | No currency field on row; Project currency inheritance must be explicit and checked. Define precision, rounding and whether committed/actual may exceed budget. |
| Financial_Status | Financial record state | Exact values/transitions need inventory. |
| Remarks | Descriptive text | Define length/sensitivity. |
| Record_Revision | Positive integer revision | Change Set optimistic concurrency. |
| Change_Set_ID, Change_Request_ID | Opaque transaction/provenance refs | Same-Project validated provenance. |
| Updated_By | Actor identity snapshot/reference | Stable User_ID recommended. |
| Updated_At | Timestamp instant | Latest update. |

**Currency control:** financial values must never be silently summed across unlike currencies. Project currency may be the intended basis, but inheritance and validation need explicit source and test evidence.

## 10. PMO_Snapshots — 13 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Snapshot_ID | Opaque snapshot identity | Nonblank, unique. |
| Project_ID | FK to Project or explicit portfolio scope | Project ID or PORTFOLIO; blank values should fail closed unless legacy migration policy says otherwise. |
| Label | Snapshot display label | Define length. |
| Captured_By | Actor identity snapshot | Stable User_ID recommended; preserve email snapshot. |
| Captured_At | Timestamp instant | ISO timestamp observed. |
| Total_Budget, Total_Committed, Total_Actual, Budget_Variance | Money aggregates | No Currency field; portfolio aggregation requires common-currency proof or must be unavailable. |
| Open_Escalations, Overdue_Items, High_Alerts | Non-negative integer counts | Strict integer contract. |
| Notes | Descriptive text | Define length/sensitivity. |

**PMS-SEC-001:** portfolio/blank Project_ID snapshots are currently included for privileged non-global viewers. Require global-viewer authority for PORTFOLIO scope; blank Project_ID rows should be hidden/reconciled.

## 11. Client_Presentations — 13 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Deck_ID | Opaque presentation/deck identity | Nonblank, unique. |
| Project_ID | FK to Project | Required; public share scope must remain exact Project/deck. |
| Deck_Title | Display title | Define length. |
| Focus_Scope | Presentation scope key/text | Define Module/execution-node reference semantics and same-Project ancestry. |
| Selected_WBS_JSON | Versioned JSON selection of WBS/execution nodes | Validate node types, IDs, Project ownership and schema version. |
| Audience_Tone | Controlled tone key or text | Inventory allowed values and prompt safety. |
| Custom_Prompt | User-authored prompt text | Bound length; do not enable billable external AI by default. |
| Deck_JSON | Versioned presentation content JSON | Define slide schema, size, allowed content and public projection. |
| Share_Token | High-sensitivity bearer secret | Never expose in broad list/read APIs or ordinary audit/logs; store safely, hash if architecture permits; explicit rotation/revocation policy. |
| Created_By | Actor identity snapshot | Stable User_ID recommended. |
| Created_At, Updated_At | Timestamp instants | Creation and latest update. |
| Status | Deck lifecycle state | Exact states/transitions require inventory. |

**PMS-SEC-002:** presentation scope endpoint may return shareToken/shareUrl for non-archived decks to privileged managers with Projects:view. Define bearer-link disclosure and restrict token retrieval to an explicit permission/workflow. Public deck response must exclude raw metrics and speaker notes as previously reviewed.

## 12. Escalations — 11 fields

| Field | Semantic type / target contract | Status / unresolved |
|---|---|---|
| Escalation_ID | Opaque escalation identity | Nonblank, unique. |
| Project_ID | FK to Project or explicit portfolio scope | Project-specific or PORTFOLIO; portfolio visibility requires global viewer. |
| Source_Type | Escalation source enum | UI values MANUAL, BUDGET, SCHEDULE, RESOURCE, PROCUREMENT; enforce server-side after historical-value inventory. |
| Severity | Escalation severity enum | UI values CRITICAL, HIGH, MEDIUM; separate from NCR Severity and Risk Rating. |
| Title | Required short text | Define length. |
| Owner_Email | Owner identity email snapshot | Stable User_ID recommended; validate active Project user if owner must be internal. |
| Status | Escalation state machine | UI values OPEN, ACKNOWLEDGED, IN_ESCALATION, RESOLVED; define transitions/reopen behavior. |
| Notes | Narrative text | Define length/sensitivity. |
| Created_By | Actor identity snapshot | Stable User_ID recommended. |
| Created_At, Updated_At | Timestamp instants | Creation and latest update. |

**PMS-ESC-001:** server normalizes text but does not enforce Source_Type, Severity or Status enums. Unknown status is counted as open; high/critical counts may omit unrecognized values.

## 13. Cross-table invariants and findings

1. Every optional Module reference resolves to exactly one same-Project Module; legacy Related_Main_WBS_ID maps to Related_Module_ID.
2. Money fields require an explicit currency basis. Procurement, Financial Monitoring and PMO Snapshot tables do not carry row-level currency; define inheritance or reject mixed-currency aggregation.
3. Quantities and unit costs are separate semantic types; define unit/rounding and calculated versus independently entered totals.
4. Risks, Issues, Permits, Milestones, Deliverables, Procurement and Escalations each require separate state machines and controlled vocabularies.
5. Repository access classification is not a permission boundary unless explicitly enforced.
6. Client presentation Share_Token is a bearer secret and must be treated as sensitive.
7. PMO snapshots are immutable point-in-time aggregates by convention; preserve capture actor/time and currency basis.
8. Portfolio snapshot rows are global-viewer only (PMS-SEC-001).
9. No external AI generation or paid API is enabled by this field profile; billable Gemini gates remain disabled by default.

Existing findings retained:
- PMS-SEC-001: portfolio snapshot visibility.
- PMS-SEC-002: presentation share-token disclosure.
- PMS-ESC-001: escalation enum enforcement.
- PMS-REPORT-001: report reader field mismatch.
- PMS-DATA-018: Project currency/monetary contract.
- No new finding added in this pass.

## 14. Remaining contract decisions

- Risk probability/impact scales and rating calculation.
- Milestone/deliverable/permit/procurement/financial status vocabularies.
- Responsible-person identity model for operational modules.
- Procurement and Financial Monitoring currency inheritance, totals and rounding.
- PMO snapshot currency treatment for portfolio totals.
- Repository access classification enforcement policy.
- Presentation share-token scope, disclosure, rotation, revocation and public projection.
- Escalation reopen/terminal policy and owner identity.
- All fields' sensitivity, retention and export allowlists.

## 15. Disposition

This pass profiles eleven operational tables but does not complete all writers/readers, UI, permission, report/export, retention or TEST acceptance mapping. No field is Approved or Ready for TEST contract. It does not authorize JSON generation, source edits, schema changes, migration or data repair.

No live project, procurement, finance, risk, permit, repository, snapshot, presentation or escalation records were inspected. No source, spreadsheet, Script Property, trigger or deployment changed.
