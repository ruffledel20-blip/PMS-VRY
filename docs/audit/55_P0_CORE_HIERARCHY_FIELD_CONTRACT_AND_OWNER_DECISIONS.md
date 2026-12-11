# 55 — P0 Core Hierarchy Field Contract and Owner-Decision Register

**Branch:** `audit/repository-review`  
**Review type:** Read-only synthesis of Documents 30, 43, 47–53 and runtime manifest  
**Status:** Draft contract profile; no schema or business rule is approved by this document.  
**Scope:** Project → Module → Activity → Task → Sub-Task  
**Safety:** No source, spreadsheet, Script Property, trigger, or deployment changes.

## 1. Purpose and evidence standard

This document turns the existing hierarchy inventory into a field-family contract and a concise owner-decision register. It consolidates source evidence without converting a proposal into an approved rule.

Use these evidence labels:
- **Observed:** directly supported by reviewed source/UI behavior.
- **Required invariant:** necessary to preserve identity, security, ancestry, or data integrity.
- **Candidate type:** likely semantic type from the field's use; must still be confirmed against all writers/readers.
- **Decision required:** source evidence cannot determine the business rule.
- **Partially profiled:** more source/caller or TEST evidence is required.

No field below is marked Approved or Ready for TEST contract.

## 2. Canonical identity and parent map

| Canonical entity | Current table | Current primary key | Current parent keys | Canonical target |
|---|---|---|---|---|
| Project | `Projects` | `Project_ID` | None | `Projects.Project_ID` |
| Module | `Main_WBS` | `Main_WBS_ID` | `Project_ID` | `Modules.Module_ID` |
| Activity | `Activities_Schedule` | `Activity_ID` | `Project_ID`, `Main_WBS_ID` | `Activities.Activity_ID` |
| Task | `Sub_Activities` | `Sub_Activity_ID` | `Project_ID`, `Main_WBS_ID`, `Activity_ID` | `Tasks.Task_ID` |
| Sub-Task | `Tasks` | `Task_ID` | `Project_ID`, `Main_WBS_ID`, `Activity_ID`, `Sub_Activity_ID`; legacy `Parent_Type/Parent_ID` | `Sub_Tasks.Sub_Task_ID` |

**Critical naming collision:** Current `Tasks` stores Sub-Tasks. Current `Sub_Activities.Sub_Activity_ID` is the Task ID; current `Tasks.Task_ID` is the Sub-Task ID. Never globally replace these names, rename the current Tasks tab directly, or regenerate IDs.

## 3. Identity and relationship field contract

| Entity / current field | Canonical meaning | Candidate semantic type | Required invariant / open evidence |
|---|---|---|---|
| Project `Project_ID` | Project identity | Opaque ID string | Required, nonblank, unique, immutable; all hierarchy rows resolve to it. |
| Module `Main_WBS_ID` | Module identity | Opaque ID string | Required, nonblank, unique, immutable; `Project_ID` resolves. |
| Module `Project_ID` | Owning Project | Foreign-key ID string | Required; exact Project exists; Module belongs to one Project. |
| Activity `Activity_ID` | Activity identity | Opaque ID string | Required, nonblank, unique, immutable. |
| Activity `Project_ID` | Owning Project | Foreign-key ID string | Required; agrees with Module ancestry. |
| Activity `Main_WBS_ID` | Parent Module | Foreign-key ID string | Required; exact Module exists, active, and same Project. |
| Task `Sub_Activity_ID` | Task identity | Opaque ID string | Required, nonblank, unique, immutable; canonical target field `Task_ID`. |
| Task `Project_ID` | Owning Project | Foreign-key ID string | Required; agrees with Activity and Module ancestry. |
| Task `Main_WBS_ID` | Module ancestry | Foreign-key ID string | Required; must equal the Activity's Module. |
| Task `Activity_ID` | Immediate parent Activity | Foreign-key ID string | Required; exact Activity exists, active, and same Project. |
| Sub-Task `Task_ID` | Sub-Task identity | Opaque ID string | Required, nonblank, unique, immutable; canonical target `Sub_Task_ID`. |
| Sub-Task `Sub_Activity_ID` | Immediate parent Task | Foreign-key ID string | Required; resolves to Task in `Sub_Activities`, not to a Sub-Task. |
| Sub-Task `Parent_Type` | Immediate-parent discriminator | Controlled entity key | Observed legacy value `SUB_ACTIVITY`; canonical direction `TASK` via explicit adapter. |
| Sub-Task `Parent_ID` | Immediate parent identity | Opaque FK string | Must equal the referenced Task ID; preserve legacy compatibility. |
| Sub-Task `Activity_ID`, `Main_WBS_ID`, `Project_ID` | Denormalized ancestry | Foreign-key ID strings | Must agree with Task → Activity → Module → Project chain. |

**Observed save-path safeguards:** lock-protected saves, duplicate-aware lookup, Project ownership, immediate-parent validation, archive restrictions, reparent safety, audit/read-back, progress recalculation, and compensating rollback. Preserve these controls when adding canonical endpoint names or storage adapters.

**Diagnostic gap:** the read-only schema audit still does not independently reject all blank/duplicate hierarchy IDs or prove every Module Project_ID resolves to Projects. The pure progress calculator validates only the rows supplied for one Project. Diagnostics must report all defects and remain read-only.

## 4. Descriptive and assignment fields

| Entity | Current fields | Candidate contract | Decision / compatibility |
|---|---|---|---|
| Project | `Project_Name`, `Client`, `Project_Description`, `Project_Category`, `Project_Manager`, `Project_Team`, `Project_Location`, `Remarks` | Text/display fields, not identity keys | Confirm requiredness, max lengths, structured versus free text, privacy and user-reference semantics. |
| Module | `WBS_Code`, `WBS_Level`, `WBS_Type`, `Module_Name`, `Module_Description`, `Description`, `Responsible_Team_Lead`, `Created_By`, `Updated_By` | Code/type/name/description text; level integer; actor/user refs distinct from display names | Active Module WBS_Code uniqueness is currently Project-scoped and case-insensitive. Confirm WBS_Level/Type and responsible identity model. |
| Module | `Parent_WBS_ID` | Optional parent Module FK candidate | Whether Module nesting is supported or field is legacy-only is unresolved. |
| Activity | `Activity_Name`, `Responsible_Person`, `Remarks`, `Created_By_Email`, `Updated_By_Email`, `Updated_By` | Text and actor identity attributes | Do not conflate email, user ID, and free-text responsible person. Confirm duplicate actor fields and authoritative identity. |
| Task | `Sub_Activity_Code`, `Sub_Activity_Name`, `Description`, `Responsible_Person` | Text/code; canonical target `Task_Code`, `Task_Name` | Confirm code uniqueness scope and whether responsible person resolves to Users. |
| Sub-Task | `Task_Code`, `Task_Name`, `Description`, `Assigned_To_User_ID`, `Assigned_To_Email` | Text/code plus user FK and legacy email alias | User_ID authoritative when populated; email fallback only for blank legacy ID and unique resolution. Confirm conflict handling in all readers/writers. |

## 5. Schedule and dependency fields

| Entity | Current fields | Candidate semantic type | Observed rule / decision |
|---|---|---|---|
| Activity | `Predecessor_ID` | Optional Activity FK | Same-Project predecessor, no self-dependency/cycle; legacy hierarchy-managed dependency must remain distinct from independently managed dependency rows. |
| Activity | `Dependency_Type` | Enum | Observed FS, SS, FF, SF. Preserve exact keys and validation. |
| Activity | `Lag_Or_Lead_Days` | Signed whole-number day count | Existing dependency validator requires whole number; confirm calendar-day versus working-day meaning and min/max. |
| Module | `Sequence` | Candidate nonnegative integer | Current save uses `Number(payload.Sequence) || 0`, permitting coercion/fractions and invalid-to-zero fallback. Define default, uniqueness scope, gaps, reorder policy. |
| Task / Sub-Task | `Sequence` | Candidate nonnegative integer | Shared UI currently has no Sequence control and submits blank; server normalizer treats it as generic nonnegative number. Decide system-generated, derived, optional, or user-managed semantics. |
| Module / Activity / Task / Sub-Task | `Baseline_Start_Date`, `Baseline_Finish_Date`, `Forecast_Start_Date`, `Forecast_Finish_Date`, `Actual_Start_Date`, `Actual_Finish_Date` (where declared) | Date-only | Save paths trim strings but do not consistently enforce strict real `YYYY-MM-DD`. Define blank, ordering, baseline immutability, and calendar semantics. |
| Module / Activity / Task / Sub-Task | `Baseline_Duration`, `Actual_Duration`, `Schedule_Variance_Days` (where declared) | Duration/day measure; variance signed | Working days versus calendar days, fractional support, precision and rounding unresolved. Do not assume all duration fields have identical meaning. |
| Project | `Contract_Start_Date`, `Contract_Completion_Date`, `Actual_Start_Date`, `Forecast_Completion_Date`, `Actual_Completion_Date` | Date-only | Same strict parser requirement; confirm ordering and unknown/incomplete date semantics. |

## 6. Quantity, weight, progress, and configuration fields

| Entity | Current fields | Candidate type | Observed / unresolved |
|---|---|---|---|
| Project | `Contract_Value`, `Approved_Budget` | Money decimal | Nonnegative numeric checks observed; currency, scale, rounding, zero/blank, and negative adjustment policy unresolved. |
| Project | `Currency` | Currency code | UI is free text, defaults USD; server does not establish ISO 4217 membership. Use local versioned allowlist only after policy approval; no network lookup. |
| Project | `WBS_Hierarchy_Depth` | Integer configuration | Current coercion/default behavior; range 1–3 observed, strict integer not enforced consistently. Confirm fixed-depth policy. |
| Project | `Progress_Method` | Controlled key | UI shows five methods: Approved Activity Weights; Quantity-Based Accomplishment; Accepted Quantity-Based Accomplishment; Duration-Based Weighting; Manually Approved WBS Weights. Server catalog enforcement incomplete. |
| Project | `Overall_Planned_Progress`, `Overall_Actual_Progress` | Percentage | 0–100 validation observed; precision, manual/derived ownership, and blank-versus-zero still need contract. |
| Module | `WBS_Weight` | Decimal weight | Nonnegative check observed; scale, range, normalization, blank/zero, sibling sum rules unresolved. |
| Module | `Planned_Progress`, `Actual_Progress` | Percentage | 0–100 validation observed; calculated versus reported ownership and precision unresolved. |
| Activity | `Activity_Weight` | Decimal weight | Nonnegative check observed; unit/scale and weighting method unresolved. |
| Activity | `Target_Quantity`, `Actual_Quantity`, `Unit_Of_Measure` | Decimal quantity + unit | Nonnegative checks observed; fractional precision, unit catalog, inheritance and aggregation unresolved. |
| Activity | `Planned_Progress`, `Actual_Progress`, `Reported_Planned_Progress`, `Reported_Actual_Progress`, `Progress_Input_Initialized` | Percentages + Boolean | Keep reported and derived values distinct; confirm exact scale, rounding and authority. |
| Task | `Target_Quantity`, `Actual_Quantity`, `Unit`, `Activity_Weight` | Decimal quantity + unit + weight | Current shared normalizer uses generic Number coercion and nonnegative checks. Confirm whether Task weight is Activity_Weight semantically or legacy alias. |
| Sub-Task | `Target_Quantity`, `Actual_Quantity`, `Unit`, `Task_Weight` | Decimal quantity + unit + weight | Same coercion issue. Confirm precision, unit inheritance, weight scale and range. |
| Task / Sub-Task | `Planned_Progress`, `Actual_Progress`, `Reported_Planned_Progress`, `Reported_Actual_Progress`, `Progress_Input_Initialized` | Percentage + Boolean | Preserve leaf reported progress versus derived parent progress. Confirm 0–100 scale and editable fields. |

**Numeric finding PMS-DATA-014:** shared Task/Sub-Task normalizer uses JavaScript Number coercion; booleans become 0/1, whitespace-only strings become 0, and Sequence accepts fractions. **PMS-DATA-017:** Module Sequence uses permissive `Number(...) || 0`. Replace only after field-specific semantics are approved and regression tests exist.

## 7. Status contracts and reader compatibility

| Entity | Observed UI/server behavior | Required next step |
|---|---|---|
| Project | Server allowlist: `Planning`, `Active`, `On Hold`, `Delayed`, `Completed`. UI matches. | Preserve as a separate Project state machine; profile Project_Health and Priority independently. |
| Module | UI: `Not Started`, `In Progress`, `Completed`, `Delayed`. Server trims/defaults; no equivalent allowlist found. | Confirm stored keys, transitions, legacy values and system transitions. |
| Activity | Same four UI values; server trims/defaults without equivalent allowlist. Daily Progress Log excludes `Completed` and `Closed`; progress sync can set Completed at 100% and In Progress above zero. | Decide whether historical `Closed` is valid; preserve eligibility and progress-driven transitions. |
| Task | Shared dynamic form; server trims/defaults Status; no entity-specific allowlist found. | Complete exact UI options, report/filter readers, and transition rules. |
| Sub-Task | Shared dynamic form; server trims/defaults Status; no entity-specific allowlist found. | Complete exact UI options, report/filter readers, and transition rules. |

Do not merge hierarchy states with Change, Meeting, Quality, Document, EVM, Escalation, or operational-control vocabularies. Do not silently rewrite unknown historical values to `Not Started`. UI labels and stored keys must be distinct, and every write route (save, Gantt quick update, import, bulk/admin) must use the approved entity-specific vocabulary.

## 8. Consolidated owner-decision register

| Decision ID | Topic | What source review establishes | What only the owner/business rule can decide |
|---|---|---|---|
| H-DEC-01 | Sequence semantics | Module uses permissive numeric fallback; Task/Sub-Task UI sends blank and has no Sequence control. | Optional, system-generated, derived row order, or user-managed; if user-managed define integer range, uniqueness scope, defaults and reorder behavior. |
| H-DEC-02 | Hierarchy weights | Nonnegative checks exist; progress calculator uses selected weighting method and does not silently normalize manually approved sibling weights. | Weight scale, normalization, parent-child reconciliation, sibling sum rule, blank versus zero. |
| H-DEC-03 | Quantity/unit | Quantities use nonnegative numeric checks; Activity has Unit_Of_Measure; Task/Sub-Task have Unit. | Fractional precision, unit catalog, inheritance, conversions, aggregation and negative adjustment policy. |
| H-DEC-04 | Duration | Baseline/actual duration fields exist; dependency lag is signed whole days. | Working/calendar days, fractional support, timezone/calendar basis, rounding. |
| H-DEC-05 | Progress method | Project UI exposes five named methods; progress save checks include 0–100 in reviewed paths. | Approved method keys, method-switch behavior, reported versus calculated precedence, precision. |
| H-DEC-06 | Status state machines | Project list enforced; Module/Activity/Task/Sub-Task lists not fully enforced; Activity reader handles Closed. | Exact keys, aliases, allowed transitions, terminal states, legacy Closed treatment. |
| H-DEC-07 | Date-only semantics | Save paths trim date strings; strict parser not consistently applied. | Blank/unknown policy, ordering constraints, baseline edit policy, calendar/timezone interpretation. |
| H-DEC-08 | Responsible/assigned person | Some fields are free text/email; Sub-Task includes Assigned_To_User_ID and Assigned_To_Email. | Which roles resolve to Users, email fallback policy, snapshot versus live display. |
| H-DEC-09 | WBS hierarchy depth / Module nesting | Project depth range 1–3 behavior observed; Module has Parent_WBS_ID and WBS_Level. | Whether Module nesting is actually supported and whether fixed depth remains a permanent product rule. |
| H-DEC-10 | Numeric blank semantics | Current coercion collapses some invalid/blank-like values to zero. | Per-field treatment of omitted, null, empty string, whitespace, zero and false. |

No broad questionnaire is required now. Continue tracing source evidence first; ask the owner only when a specific decision blocks the next safe step.

## 9. Static acceptance specification

Later offline tests (Node built-ins only) should verify:
1. Exact canonical/current table and ID map; no global replacement mapping.
2. Every hierarchy primary ID and parent FK has one declared entity type.
3. Duplicate and blank IDs are detected before Map construction; archived rows are included in uniqueness checks.
4. Project references exist; every parent chain is same-Project and entity-correct.
5. Task cannot be directly under Module; Sub-Task cannot be directly under Activity; legacy `SUB_ACTIVITY` maps explicitly to canonical `TASK`.
6. Every date-only field is declared separately from timestamps.
7. Integer, decimal, percentage, money, quantity, weight, duration, and lag fields have distinct semantic declarations.
8. Entity-specific status registries remain separate; Activity progress-driven transitions and Daily Progress Log eligibility remain covered.
9. API/UI/report/export aliases are inventoried, including both `index.html` and `Presentation.html`.
10. Tests do not invoke Apps Script, Google services, database writes, reset/import/migration, triggers, or deployment.

## 10. Next phase gate

1. Complete source-line mapping for all field writers/readers, including report/export/backup/import and indirect HTML callers.
2. Complete exact Change_Set_Journal field/state map and API_Request_Ledger transition census from Document 54.
3. Resolve the canonical schema source: the runtime manifest references an absent JSON path and is explicitly non-authoritative.
4. Finish P0 field coverage and owner decisions; only then mark fields Ready for TEST contract.
5. Implement the offline static suite and run locally after confirming a free Node.js runtime; provide beginner-friendly click-by-click instructions.
6. Verify separate TEST Script ID and spreadsheet ID before runtime testing. Obtain explicit approval before any TEST mutation or application source change.

**No user action is required now.** This remains a read-only review artifact. Keep `main`, production, spreadsheet records, Script Properties, triggers, and deployments untouched. Zero-cost remains mandatory.


## 11. Team Member child-progress reporting — H-DEC-11

Current implementation: Daily Progress Log UI/API links only Module and Activity. Team Members can submit/edit their own logs but cannot apply them to schedule. Approved synchronization requires a leaf Activity and is rejected when active Tasks or direct Sub-Tasks exist. Task/Sub-Task save APIs require privileged WBS roles. The system therefore has no direct Team Member submission path for child execution progress in the reviewed UI/server contract.

**Owner decision:** Should Team Members report against Task/Sub-Task records, or should only privileged managers update child progress? If child reporting is required, define execution node type/ID, parent ancestry, assignment identity, evidence, approval and rollup behavior. Do not change permissions or schema until approved. See Document 62.


## 12. Quality/EVM owner decision — H-DEC-12

Quality Inspection and Quality NCR currently accept Activity_ID and WBS_ID, not Task/Sub-Task IDs. Quality Acceptance and EVM Evidence support Task/Sub-Task execution references. Decide whether Inspection/NCR should remain Activity/Module-scoped or support direct child execution nodes. If child support is required, define exact execution node type/ID and ancestry contract. See Document 63. This policy decision is separate from PMS-REL-004 (existing Inspection/NCR ancestry mismatch) and PMS-REL-005 (Quality Acceptance WBS/node mismatch).


## Owner decision status update — 11 December 2026 (Document 67)

H-DEC-11 and H-DEC-12 are now APPROVED as business policies. H-DEC-11: Team Members report against the lowest applicable execution node (Sub-Task, Task where no Sub-Tasks, or Activity where no Tasks); parent progress is derived through the approved progress method/weights/quantities and never double-counted. Historical Activity-level Progress Logs remain supported. H-DEC-12: Quality Inspection and NCR may each reference exactly one Activity, Task or Sub-Task; server resolves full ancestry and enforces same-Project and linked Inspection/NCR parity. Quality Actions remain NCR-linked with existing workflow. See Document 67.

This approval does not approve a specific aggregation formula, table/API columns, migration, source edits, TEST data mutation or deployment. Those require canonical field contracts and separate implementation approval.


## Governance authority update — Document 68

Routine technical decisions in the canonical data dictionary and hierarchy contracts are delegated to the assistant as project manager/technical decision-maker. The assistant should recommend and record field types, naming, validation, null semantics, safe defaults, API patterns, compatibility design and test criteria based on evidence and established practice. Do not ask the user to resolve ordinary technical details. Escalate only material business-policy choices or mandatory approval gates. No schema or source change is authorized merely by this delegation; existing approval gates for migrations, source changes, TEST mutation and production actions remain. See Document 68.
