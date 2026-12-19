# WP-01 Finding, Acceptance and Cross-Work-Package Crosswalk

**Date:** 2026-12-19  
**Branch:** `modernization/control-baseline`  
**Status:** TRACEABILITY BASELINE — WP-01 DESIGN CLOSED under DEC-029; no global register item is closed by this document.

## 1. Register baseline

The authoritative registers were re-read from `modernization/control-baseline` and filtered by WP-01 assignment.

| Register | WP-01 assignments | Current status |
|---|---:|---|
| Master Audit | 17 finding assignments | All 17 associated findings OPEN |
| Test and Acceptance | 18 scenario assignments | All 18 NOT_STARTED |
| Cross-Work-Package Dependencies | 18 dependency records involving WP-01 | All 18 OPEN |

Assignments are traceability relationships, not counts of unique package work or completed tests. Shared findings/scenarios/dependencies remain jointly owned according to the register; WP-01 defines only the architecture semantics and interfaces within its boundary.

## 2. WP-01 audit findings

| Finding | Architecture disposition required | Implementation/verification owner boundary |
|---|---|---|
| PMS-HIE-001 | Immediate-child-only progress roll-up; remove/quarantine obsolete direct-parent branches after legacy exception classification. | WP-01 semantics; WP-05 calculation; WP-04 exceptions; WP-08 regression. |
| PMS-HIE-002 | Every Sub-Task must have exactly one immediate Task parent; no fallback inference for target writes. | WP-01 contract; WP-05 writer; WP-04 legacy exception mapping. |
| PMS-HIE-003 | Quality Acceptance node identity and ancestry use the same canonical typed hierarchy. | WP-01 identity rule; WP-05 governance workflow; WP-03 field mapping. |
| PMS-HIE-004 | EVM evidence resolves through the same immediate-parent ancestry and one measurement attribution basis. | WP-01 measurement rule; WP-05 evidence workflow; WP-06 EVM calculation/reporting. |
| PMS-HIE-005 | Restore enforces the same immediate-parent and lifecycle rules as create/update. | WP-01 lifecycle rule; WP-05 implementation; WP-04 exceptions. |
| PMS-AUD-001 | Hierarchy refactoring must preserve request-ledger/change-set journal write/read/replay and audit safeguards. | WP-01 interface constraint; WP-05 implementation; WP-08 regression. |
| PMS-HIE-006 | UI shows only canonical hierarchy; invalid legacy rows are visibly classified as exceptions, not displayed as valid direct children. | WP-01 contract; WP-07 UI; WP-04 exception handling. |
| PMS-HIE-007 | Quality Acceptance legacy node fields/enums map to canonical Activity/Task/Sub-Task identities without rewriting historical meaning. | WP-01 typed identity; WP-03 schema; WP-04 migration; WP-05 workflow. |
| PMS-WKR-002 | Workload aggregation uses stable typed resource identity; names are display-only. | WP-01 confirms resource-to-work-package relationship semantics only; WP-02 security; WP-03 identity fields; WP-05/06 aggregation. |
| PMS-PROC-001 | Procurement line value and adjustments remain consistent with scope/cost attribution; no hierarchy-driven duplicate cost credit. | WP-01 traceability boundary; WP-03 fields; WP-05 arithmetic; WP-06 reports. |
| PMS-WKR-001 | Weekly report period identity and Project/Module scope are explicit; original submission attribution remains immutable. | WP-01 scope-link semantics; WP-03 fields; WP-05 workflow; WP-06 reporting. |
| PMS-MTG-001 | Meeting data remains a bounded Project-scoped governance record; no forced insertion into the execution hierarchy. | WP-01 domain boundary; WP-03 payload contract; WP-05 workflow; WP-07 UI. |
| PMS-ACT-002 | Unified Action source provenance uses exact typed source identity and is immutable during ordinary updates. | WP-01 relationship semantics; WP-03 references; WP-05/06/07 consumers. |
| PMS-ESC-001 | Escalations retain explicit Project/source/owner identity and workflow-specific status semantics. | WP-01 domain boundary; WP-02 owner authorization; WP-05 workflow; WP-06 reporting. |
| PMS-DOC-002 | Document revision history is a separate governed domain with explicit Project/source links; it is not a hierarchy child by default. | WP-01 domain boundary; WP-03/04 schema and migration; WP-05 workflow; WP-07 UI. |
| PMS-AUD-002 | Canonical target hierarchy names and relationship references remain consistent across authoritative registers. | WP-01 canonical naming; WP-03/04 mapping and migration; WP-08 register verification. |
| PMS-SEC-025 | Derived progress writes are constrained side effects of the initiating authorized action; no unrelated scope fields are mutated. | WP-01 defines progress derivation; WP-02 authorization; WP-05 write behavior; WP-08 regression. |

## 3. WP-01 acceptance-scenario crosswalk

All scenarios below remain **NOT_STARTED**; WP-01 design closure does not promote downstream test status. This table assigns the architecture question WP-01 must settle; it does not transfer implementation or acceptance ownership from the other packages.

| Scenario | WP-01 architecture question / required assertion | Primary implementation owners |
|---|---|---|
| TST-HIE-001 | Exact Project → Module → Activity → Task → Sub-Task ancestry across create/update/import/restore/progress/acceptance/EVM. | WP-03/04/05/08 |
| TST-WKR-001 | Stable typed resource identity linked to Project/work scope; never aggregate by display name. | WP-03/05/06/08 |
| TST-PROC-001 | Cost values and approved adjustments remain traceable to one scope/work package without duplicate attribution. | WP-03/05/06/08 |
| TST-WKR-002 | Weekly report has explicit Project and optional Module scope and stable reporting-period identity. | WP-03/05/06/08 |
| TST-MTG-001 | Meetings remain Project-scoped governance records with bounded payload/lifecycle; not forced into WBS. | WP-03/05/07/08 |
| TST-REF-013 | Sub-Task assignee identity is typed/stable and survives ordinary updates; parent scope remains exact. | WP-03/05/07/08 |
| TST-SCH-011 | Activity weighting/duration basis aligns with the selected progress method and terminal/summary semantics. | WP-03/05/06/08 |
| TST-SCH-012 | Activity baseline/forecast/actual dates and duration follow one schedule contract and calendar basis. | WP-03/05/06/07/08 |
| TST-SCH-013 | Activity status is a workflow-specific catalogue and is not globally normalized across unrelated entity types. | WP-03/05/07/08 |
| TST-GOV-008 | Quality Inspection Activity and Module references resolve to one consistent ancestry. | WP-03/05/07/08 |
| TST-GOV-009 | NCR linked Inspection and supplied execution context agree; no inferred or contradictory ancestry. | WP-03/05/07/08 |
| TST-GOV-010 | Quality Acceptance identifies exactly one canonical Activity, Task or Sub-Task, with derived Module ancestry. | WP-03/05/08 |
| TST-GOV-011 | Unified Action retains immutable typed source identity through ordinary updates. | WP-03/05/07/08 |
| TST-REP-010 | Escalation remains an explicit Project-scoped exception/control record with valid owner and workflow state. | WP-03/05/06/08 |
| TST-DOC-002 | Document revision lineage and acceptance evidence remain separate, typed, immutable Project-scoped records. | WP-03/05/07/08 |
| TST-AUD-002 | Canonical hierarchy entity/table/field names and all source-to-target relationship maps agree. | WP-03/04/05/06/07/08 |
| TST-SEC-015 | Derived progress is written only as the allowed consequence of a properly authorized Project/schedule action. | WP-02/03/05/07/08 |
| TST-SCH-014 | Task/Sub-Task fields preserve omitted values and enforce canonical immediate parent and stable identity. | WP-03/05/07/08 |

## 4. Cross-WP dependency crosswalk

All 18 records below remain **OPEN**. The WP-01 contribution is limited to canonical architecture, identity, hierarchy, scope and progress semantics. The dependent packages own their respective implementation and evidence.

| Dependency | Topic | WP-01 contribution | Other affected packages |
|---|---|---|---|
| XWP-001 | Canonical entity and storage naming | Define canonical entity names and logical identities. | WP-03, WP-02, WP-05, WP-06 |
| XWP-002 | Execution parent and ancestry contract | Define immediate-parent, ancestry and exception semantics. | WP-03, WP-05, WP-06 |
| XWP-003 | Quality Acceptance and EVM node identity | Define exact typed execution node and ancestry contract. | WP-03, WP-05, WP-06 |
| XWP-005 | Configurable permission resource model | Define canonical entity/resource boundaries; no inferred resource mapping. | WP-02, WP-03, WP-05, WP-07 |
| XWP-007 | Module terminology and user interface | Define Module as the canonical scope grouping; preserve distinct schedule resource semantics. | WP-02, WP-03, WP-05, WP-07 |
| XWP-008 | Spreadsheet import integrity | Define canonical typed hierarchy checks that import preflight must apply. | WP-02, WP-03, WP-04, WP-08 |
| XWP-012 | User identity, assignment and calendar version references | Define typed owner and Project-calendar-version relationships at the logical level. | WP-02, WP-03, WP-04, WP-05, WP-08 |
| XWP-042 | Team Workload resource identity and aggregation parity | Define the work-package ownership/resource relationship boundary. | WP-03, WP-05, WP-06, WP-08 |
| XWP-043 | Procurement line-value arithmetic/reporting | Ensure cost attribution is not duplicated across parent and child scope. | WP-03, WP-05, WP-06, WP-08 |
| XWP-044 | Weekly report period identity/attribution | Define Project-wide versus Module-scoped report relationship. | WP-03, WP-05, WP-06, WP-08 |
| XWP-045 | Meeting nested JSON schema/payload bounds | Confirm Meeting is a separate Project-scoped governance record. | WP-03, WP-05, WP-07, WP-08 |
| XWP-054 | Module quantity-based progress basis | Define summary/terminal measurement and quantity roll-up semantics. | WP-03, WP-05, WP-06, WP-07, WP-08 |
| XWP-057 | Unified Action source provenance | Define immutable typed source relationship. | WP-03, WP-05, WP-06, WP-08 |
| XWP-058 | Escalation catalogue/owner identity | Define Project scope and typed owner relationship boundary. | WP-03, WP-05, WP-06, WP-07, WP-08 |
| XWP-059 | Document revision recovery/history | Preserve Document Control as a distinct typed Project-scoped domain. | WP-03, WP-05, WP-07, WP-08 |
| XWP-060 | Authoritative register integrity | Ensure canonical hierarchy naming and relationship references. | WP-03, WP-04, WP-05, WP-06, WP-07, WP-08 |
| XWP-063 | Derived progress write authorization | Define which progress values are derived from hierarchy and which are user inputs. | WP-02, WP-03, WP-05, WP-07, WP-08 |
| XWP-065 | Internal/external transmittal identity and receipt authorization | Confirm document/recipient records are typed linked domains, not execution hierarchy children. | WP-03, WP-04, WP-05, WP-06, WP-08 |

## 5. Closure controls

- No finding, scenario or dependency is closed by this crosswalk.
- No status, owner, origin package or source-to-target mapping is inferred or changed.
- Shared assignments remain visible in their authoritative registers.
- The WP-01 design freeze must define the logical contracts and package handoffs; implementation remains with WP-02 through WP-08 according to ownership.
- Live integration, TEST execution and formal acceptance remain WP-09 work after WP-01–WP-08 closure and separate TEST authorization.


## 6. Component dependency register items directly affecting WP-01

The component Dependency Register contains additional source-level contracts beyond the 18 cross-WP records. The following are the WP-01-facing dependencies identified in the current register. Statuses are preserved exactly; they are not closed by this crosswalk.

| Dependency | Topic / WP-01 implication | Current register status |
|---|---|---|
| DEP-004, DEP-006, DEP-007 | Binding legacy-to-canonical Module/Task/Sub-Task table and ID mapping; WP-01 owns target terminology/relationship semantics, WP-03 physical mapping and WP-04 collision-safe migration. | OPEN / CARRIED_FORWARD |
| DEP-005 | Legacy Activity schedule source to canonical Activity identity/table mapping. | OPEN |
| DEP-008, DEP-009 | Security and page/resource access dependencies; WP-01 only supplies canonical resource/hierarchy boundaries, WP-02 owns policy and enforcement. | OPEN |
| DEP-010, DEP-011 | Progress and Governance/Quality ancestry must resolve through the canonical immediate-parent hierarchy. | OPEN |
| DEP-012 | EVM ↔ hierarchy/schedule contract. | OPEN |
| DEP-018, DEP-020–DEP-025, DEP-027–DEP-028, DEP-030–DEP-033 | Cross-file canonical hierarchy/schema source census across Change Set, Code, Database, manifest, EVM, progress, initializer, Governance, Presentation, Security, diagnostics and UI. | AUDIT_REQUIRED |
| DEP-035 | Hierarchy source-field to canonical-field mapping. | OPEN |
| DEP-036 | Referential integrity across governance, EVM, progress and reporting. | OPEN |
| DEP-037 | Sub-Task parent contract: reject legacy direct-parent write paths while preserving migration exceptions. | OPEN |
| DEP-038 | Quality Acceptance execution-node identity mapping. | OPEN |
| DEP-040 | Module writer field and scope semantics. | OPEN |
| DEP-041 | Activity writer parent and schedule relationship semantics. | OPEN |
| DEP-042 | Shared Task/Sub-Task validation and canonical parent contract. | OPEN |
| DEP-043, DEP-044, DEP-045 | Activity predecessor ownership, schedule input validation and progress-weight semantics. | OPEN |
| DEP-046 | Typed Schedule_Dependencies relationship contract. | OPEN |
| DEP-047 | Unified dependency graph and CPM consumers. | OPEN |
| DEP-048, DEP-049 | Typed endpoint consumers and safe legacy predecessor backfill/deduplication. | OPEN |
| DEP-050, DEP-051 | Import row-level hierarchy/dependency integrity and Quality Inspection/execution ancestry agreement. | OPEN |
| DEP-052 | EVM period snapshot source-ledger identity/provenance. | OPEN |
| DEP-056 | Endpoint-specific field dictionary/requiredness evidence; physical field ownership remains WP-03. | OPEN |
| DEP-057, DEP-060, DEP-061 | Stable assignee and submitter identity/omission-preservation boundaries; WP-01 defines typed identity semantics, WP-02/03/05/07 own enforcement and UI. | OPEN |
| DEP-053 | Schedule-node identity uniqueness and endpoint resolution. | OPEN |
| DEP-054 | Ancillary Project read/report/export scope against canonical Module relationships. | OPEN |
| DEP-055 | Cross-ledger references among EVM, Change Requests, Approvals, Quality, Financial and Document domains. | OPEN |
| DEP-059 | Project_Calendar_Assignments history to immutable Project_Calendars version catalog integrity. | OPEN |
| DEP-066 | Immutable baseline snapshot completeness, Project scope and schedule/calendar version parity. | OPEN |
| DEP-067, DEP-068 | Milestone/Deliverable/Permit reporting projection and server-side Project Controls field validation. | OPEN |
| DEP-074, DEP-095 | EVM integrity-state and numeric-result integrity. | OPEN |
| DEP-081 | Schedule variance missing-versus-zero semantics. | OPEN |
| DEP-117, DEP-119 | Quantity-based progress basis and supported Project progress-method catalogue. | OPEN |
| DEP-120 | Strict Activity critical-flag Boolean contract; schedule field validation handoff. | OPEN |
| DEP-127 | Canonical authorization treatment for derived progress writes. | OPEN |
| DEP-129 | Complete source-backed schema/consumer parity; reuse current project-management domains rather than parallel feature models. | OPEN |

The above dependencies establish that WP-01 must define the logical relationships and measurement semantics, but must not take over WP-03 physical schema, WP-05 backend, WP-06 calculations/reporting, WP-02 authorization, or WP-04 migration ownership. In particular, DEP-059/066/067/068 show that calendar history, baseline snapshots and milestone field/read contracts are real unresolved source dependencies and must be resolved before the WP-01 logical schedule contract is frozen.



### 6.1 Component dependency census scope and exclusions

The component Dependency Register has 128 rows and no dedicated WP assignment column. The WP-01 list above is therefore a source-topic crosswalk, not a claim that all listed dependencies are WP-01-owned. Items are included where the dependency affects canonical hierarchy/scope identity, schedule graph and fields, progress/EVM, quality ancestry, Project Controls/calendar/baseline, or the WP-01 consumer handoffs. Security-only, generic UI, document-control-only and unrelated portfolio/PMO defects remain owned by their respective packages even when they reference Project IDs or Modules.

The component register's original status/type defects remain untouched (including DEP-072 and the previously identified malformed status/type fields). No dependency is closed, reclassified or assigned a new owner by this crosswalk. Where a source dependency is carried forward or has no status, its source status is preserved and must be reconciled by the register owner using supporting evidence.



## 7. Explicit test execution and cross-package counterpart ownership — 2026-12-19

This section closes a traceability-label gap found during the final register comparison. The existing §3 table names primary implementation packages; it did not separately label who executes offline tests versus who performs later live TEST acceptance. The existing §4 table names affected packages; it did not repeat the register's originating package(s) or summarize the handoff evidence condition. The following overlay clarifies those roles without changing any source register assignment or status.

### 7.1 Acceptance scenario execution owners

| Test scenarios | Offline execution owner | Live TEST execution owner | Boundary |
|---|---|---|---|
| TST-HIE-001; TST-WKR-001; TST-AUD-002 | WP-08 | No live TEST execution is specified in the current evidence_required text. | WP-08 performs automated hierarchy checks, synthetic workload fixtures and quote-aware register/CSV integrity validation. Any future live scope requires a separately approved WP-09 test-plan entry. |
| TST-PROC-001; TST-WKR-002; TST-MTG-001; TST-REF-013; TST-SCH-011; TST-SCH-012; TST-SCH-013; TST-GOV-008; TST-GOV-009; TST-GOV-010; TST-GOV-011; TST-REP-010; TST-DOC-002; TST-SEC-015; TST-SCH-014 | WP-08 | WP-09, only for the isolated-TEST portion expressly required by each scenario. | WP-08 builds and runs zero-cost offline synthetic fixtures and closes offline readiness. WP-09 executes the live TEST portion only after WP-01–WP-08 closure and separate TEST authorization. No Production action is implied. |

The assertion and primary implementation-owner mapping remains exactly as listed in §3. WP-08 is the offline test execution owner for all 18 scenarios; WP-09 is the live TEST execution/acceptance owner only where the authoritative evidence requirement explicitly calls for isolated TEST. A scenario's global register status remains NOT_STARTED until its owning package executes and records the required evidence. No scenario is promoted by this crosswalk.

### 7.2 Cross-WP originating and counterpart ownership

The originating package value below is copied exactly from the authoritative Cross-Work-Package Dependency Register. Where it contains multiple or combined package values, the crosswalk deliberately retains shared/ambiguous origin rather than selecting one package. The existing §4 table lists the other affected packages; this table adds the closure/handoff evidence condition needed by WP-01.

| XWP | Originating package(s), exactly as registered | Counterpart / affected package handoff condition |
|---|---|---|
| XWP-001 | WP-03 | WP-03 leads canonical entity/storage vocabulary and adapter contract; WP-02/05/06 confirm permission, backend and report consumers use explicit canonical identifiers or documented adapters. |
| XWP-002 | WP-03 | WP-03 owns the reusable physical/field contract; WP-05 applies one immediate-parent validator across writes and consumers; WP-06 aligns projections; WP-04 retains identifiable legacy exceptions. |
| XWP-003 | WP-03 | WP-03 maps typed node identity; WP-05/06 ensure each Quality Acceptance/EVM record resolves to one exact node and matching Project/ancestry. |
| XWP-005 | WP-02 | WP-02 owns permission resource/action model; WP-03/05/07 align schema, backend and page View mappings with independent Project scope and Administrator safeguards. |
| XWP-007 | WP-01\|WP-03 | Shared origin is retained. WP-02/05/07 must map every permission key, endpoint and UI route explicitly; no legacy table-name-only inference. |
| XWP-008 | WP-03 | WP-03/02 define manifest and authorization boundary; WP-04 performs read-only row preflight and collision-safe mapping; WP-08 verifies isolated TEST separation, reconciliation and rollback readiness. Live import remains WP-09 and separately authorized. |
| XWP-012 | WP-03 | WP-02/03/04/05/08 align typed user identity, Project assignment, immutable calendar history, omission-preserving updates and import validation; no inferred identity or calendar mapping. |
| XWP-042 | WP-01 | WP-03/05/06/08 implement and verify one immutable internal/external resource identity, no name-based aggregation and per-Project Team_Workload.view scope. |
| XWP-043 | WP-01\|WP-03 | Shared origin is retained. WP-05/06/08 must evidence one approved quantity/unit/currency/rounding/adjustment calculation across writer, reports and exports while preserving historical mismatches. |
| XWP-044 | WP-01\|WP-03 | Shared origin is retained. WP-05/06/08 must evidence canonical Project/optional Module period identity, overlap policy, immutable original submitter/time and consistent reporting. |
| XWP-045 | WP-01\|WP-03 | Shared origin is retained. WP-05/07/08 must evidence versioned bounded attendee/agenda/decision payloads, safe rendering, external participant support and preserved lifecycle/audit controls. |
| XWP-054 | WP-03 | WP-05/06/07/08 must evidence a valid Module quantity aggregation basis, compatible units, explicit unavailable state and cross-consumer parity; no heterogeneous summation. |
| XWP-057 | WP-03 | WP-05/06/07/08 must preserve immutable Action source provenance on ordinary updates; any reassignment requires a separately authorized, auditable typed old/new operation. |
| XWP-058 | WP-03 | WP-05/06/08 must align server-side workflow catalogues and typed owner identity with UI/readers; malformed historical values remain explicit and aggregate completeness is not overstated. |
| XWP-059 | WP-03 | WP-05/07/08 must reconcile source-supported revision/attempt/event evidence, exact identity and approved predecessor chains; unresolved actor/chain evidence remains quarantined, not guessed. |
| XWP-060 | WP-01 | WP-03/04/05/06/07/08 must validate all authoritative CSV schemas, cross-register links and canonical target naming while preserving source-traced unresolved classifications. WP-01 contributes canonical naming and hierarchy contract only. |
| XWP-063 | WP-02 | WP-02 owns authorization policy; WP-03/05/07/08 verify allowlisted derived writes and each initiating action gate, including explicit recalculation and Project progress-method changes. |
| XWP-065 | WP-03 | WP-05/06/08 reconcile typed Document Revision references, same-Project/Approved-state checks, source authorization, immutable accepted evidence and delete protection; unresolved identities remain quarantined. |

**Ownership rule:** originating package(s) remain as registered; counterpart packages own their assigned implementation and closure evidence. WP-01 owns only the architecture contribution stated in §4 and this handoff condition. No XWP is closed by WP-01, and all 18 remain OPEN until their authoritative closure conditions are met.

**Traceability review result:** 17/17 WP-01 finding IDs, 18/18 WP-01 acceptance IDs and 18/18 XWP IDs match the current registers. All original source statuses remain unchanged. The crosswalk is now explicit about architecture assertions, implementation owners, offline test execution, gated live TEST ownership, originating package(s), counterpart packages and handoff evidence.
