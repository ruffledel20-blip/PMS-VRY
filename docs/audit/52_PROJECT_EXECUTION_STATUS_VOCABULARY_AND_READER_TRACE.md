# Document 52 — Project Execution Status Vocabulary and Reader Trace

**Status:** Preliminary static source trace; runtime data and deployed behavior not inspected.  
**Reviewed source ref:** `audit/repository-review`.  
**Purpose:** Identify how Project, Module, Activity, Task, and Sub-Task status values are written, read, displayed, and used in workflow decisions before defining canonical stored keys.

## Confirmed source observations

### Project status

- Project save validation has an explicit allowed-value list: `Planning`, `Active`, `On Hold`, `Delayed`, and `Completed`.
- The Project form presents the corresponding status choices.
- Project overview displays Project_Status and Project_Health.
- Project status must remain its own vocabulary; it is not interchangeable with execution-node status.

### Module and Activity status

- The Module and Activity forms each expose `Not Started`, `In Progress`, `Completed`, and `Delayed`.
- The Module save path defaults missing Status to `Not Started` and stores trimmed text. The reviewed path did not show an equivalent entity-specific allowed-value check.
- The Activity save path defaults missing Status to `Not Started` and stores trimmed text. The reviewed path did not show an equivalent entity-specific allowed-value check.
- The Gantt quick-update path can patch Activity Status from a trimmed value; this path must be included in the eventual server-side validation and transition inventory.
- The main WBS tree displays Module and Activity Status as stored. Edit forms repopulate their select controls from the stored value, falling back to `Not Started` when empty. An unrecognized historical value may therefore not map to a visible option; compatibility behavior needs explicit testing before any enum tightening.

### Task and Sub-Task status

- The legacy API split remains: `apiSaveSubActivity` saves Task; `apiSaveTask` saves Sub-Task.
- Both paths normalize Status and default it to `Not Started`, then preserve existing values during updates where the incoming normalized field is absent.
- The execution-child UI uses a shared dynamically rendered Status control for Task and Sub-Task. The complete generated option list and every edit-mode population path still require an exhaustive source inventory.
- WBS tree rows display Task and Sub-Task Status values as stored.

## Downstream behavior found

1. **Daily Progress Log eligibility:** the Activity-selection path explicitly excludes Activities whose status is `Completed` or `Closed`, and allows only `Not Started` or `In Progress`. A new or legacy value outside that set is not treated as eligible.
2. **Progress-driven status updates:** progress synchronization sets Activity Status to `Completed` when progress reaches 100%, to `In Progress` when progress is above zero, and otherwise preserves the prior Activity status. This is a workflow behavior, not merely a display convention.
3. **Overview and hierarchy rendering:** Project overview and WBS tree consume stored status fields. The tree and report/export builders include Module, Activity, Task, and Sub-Task statuses in rendered output or exported records.
4. **Other domains:** risk, issue, deliverable, meeting, quality, approval, document, and EVM statuses are separate workflows. Existing findings and inventories already document their distinct state vocabularies. They must not be merged with hierarchy statuses.

## Compatibility and design rules

- Do not globally replace status strings or translate display labels in stored records as a first step.
- Define a versioned, entity-specific status dictionary. Each value must include a stable stored key, display label, description, allowed predecessor states, allowed next states, terminal-state behavior, and legacy aliases where needed.
- Confirm whether `Closed` is a legitimate historical Activity value, since one reader explicitly treats it like `Completed` even though the current Activity form does not offer it.
- Preserve progress-driven Activity status updates and Daily Progress Log eligibility semantics unless the owner explicitly approves a business-rule change.
- Unknown historical values should be surfaced in diagnostics and handled by a documented compatibility policy; do not silently rewrite them to `Not Started`.
- Status validation must be enforced server-side on every write route, including ordinary save, quick Gantt update, imports, bulk operations, and administrative pathways. Transition validation must not block legitimate system-generated progress updates.
- UI labels and dropdown options should be derived from or statically checked against the same approved entity-specific vocabulary authority.

## Finding disposition

This trace supports **PMS-DATA-015** (hierarchy status values are not consistently enforced by entity-specific server allowlists). It does not establish a new independent defect. It adds two compatibility points that must be addressed in the remediation design:

- Activity readers treat `Closed` as ineligible alongside `Completed`, although the visible Activity form does not offer `Closed`.
- Progress recalculation is a system writer of Activity status and must be preserved as an authorized transition path.

No stored records were inspected, so the prevalence of legacy values such as `Closed` is unknown.

## Acceptance tests for a future isolated TEST environment

- Test every approved status key for each entity through every write endpoint and reject unknown values.
- Test legacy aliases and historical values without destructive automatic rewriting.
- Test all permitted and prohibited transitions, including progress-driven transitions.
- Confirm Daily Progress Log eligibility for each status, including `Completed`, `Closed`, unknown, blank, and legacy aliases.
- Confirm archive/restore and reparenting preserve or restore intended status semantics.
- Confirm dashboard, WBS tree, Gantt, reports, exports, and public presentation outputs render canonical display labels without changing stored identifiers.
- Confirm Project, Module, Activity, Task, Sub-Task, Quality, Change, Meeting, Document, and EVM state machines remain separate.

## Safety and next work

No application source, spreadsheet, Script Properties, trigger, or deployment was changed or invoked. No runtime tests were performed.

Next: finish the Task/Sub-Task dynamic form inventory, complete the field and status dictionary, then specify dependency-free static checks. TEST environment verification remains a prerequisite for runtime validation.
