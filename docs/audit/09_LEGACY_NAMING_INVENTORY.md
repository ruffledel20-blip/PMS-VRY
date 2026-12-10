# PMS-VRY Legacy Naming Inventory — Initial Static Scan

**Reviewed ref:** `audit/repository-review`  
**Method:** Read-only textual scan of the principal server, schema, and UI files. Counts are raw substring occurrences, not unique identifiers or proof that every occurrence is a live dependency. They are a prioritization aid; full AST/caller and UI-flow tracing remains required.

## 1. Initial legacy-term counts

| File | Lines | `Main_WBS` | `Main_WBS_ID` | `Sub_Activity` | `Sub_Activity_ID` | `WBS_ID` | `WBS` |
|---|---:|---:|---:|---:|---:|---:|---:|
| `Code.gs` | 10,864 | 128 | 125 | 46 | 39 | 130 | 302 |
| `Database.gs` | 2,376 | 26 | 24 | 17 | 15 | 29 | 63 |
| `Governance.gs` | 1,397 | 8 | 8 | 11 | 11 | 14 | 24 |
| `Security.gs` | 2,456 | 9 | 9 | 8 | 5 | 13 | 28 |
| `EVM.gs` | 1,130 | 10 | 10 | 15 | 15 | 21 | 25 |
| `ExecutionHierarchyProgress.gs` | 233 | 15 | 15 | 11 | 11 | 15 | 27 |
| `DatabaseSchemaManifest.gs` | 1,086 | 19 | 17 | 7 | 5 | 22 | 31 |
| `DatabaseSchemaAudit.gs` | 179 | 6 | 6 | 3 | 3 | 6 | 7 |
| `index.html` | 8,772 | 76 | 76 | 33 | 23 | 76 | 150 |
| `Presentation.html` | 7,617 | 56 | 56 | 24 | 16 | 56 | 116 |
| `ChangeSet.gs` | 1,375 | 23 | 23 | 0 | 0 | 29 | 41 |
| `WbsDiagnostic.gs` | 49 | 2 | 1 | 0 | 0 | 1 | 3 |

The scan also found `Activities_Schedule` and `Sub_Activities` in the schema manifest and database layer. The current hierarchy naming is spread across backend, schema, security/governance, change-set, EVM, progress, and both large UI files.

## 2. Immediate implications

- This is a cross-application migration, not a tab rename.
- The main app UI (`index.html`) and the separate `Presentation.html` both contain legacy WBS/Task vocabulary. Both need dependency tracing; the large overlap previously identified means it is unsafe to assume one is unused.
- Security and Governance code use legacy hierarchy references for authorization and validation. These are high-risk rename targets because a naming mistake could weaken project scoping or approval controls.
- Change-set logic references Module/WBS identifiers and must preserve fingerprinting, before/after snapshots, and transaction semantics.
- EVM and Quality fields use old identifiers to trace accepted work and financial evidence. These references must be migrated semantically, not by global replacement.
- The diagnostic file `WbsDiagnostic.gs` contains a hard-coded sample Project ID and old tab names. It is a cleanup candidate only after verifying no editor/menu/trigger references and preserving a safe copy.

## 3. Scan limitations

- Raw substring counts include comments, error messages, identifiers, UI text, and possibly dead code.
- A count is not a count of unique declarations or executable calls.
- This scan does not determine whether a name is part of a legitimate general Work Breakdown Structure concept or specifically an alias for the Module entity.
- It does not enumerate every enum, tag, status string, numeric field, API payload, CSS selector, HTML id, or localStorage key.
- It does not inspect live triggers, deployment routes, external spreadsheet formulas, user-owned copies, or runtime behavior.

## 4. Required next inventory

Build a structured cross-reference matrix with one row per old identifier/string:
- Exact old name and occurrence location.
- Entity/field meaning in that specific table or workflow.
- Canonical target name (or retain-with-explanation decision).
- Data type, nullability, format, and allowed values.
- All writers, readers, API payloads, HTML form names, reports, exports, formulas, triggers, and tests.
- Whether the name is stored in data, only used internally, or displayed to users.
- Compatibility alias and migration phase.
- Regression tests and rollback behavior.

**No source code or data was modified by this scan.**


## 5. Server API naming collisions confirmed

Static tracing of the hierarchy save/archive functions confirms the entity mismatch is present in callable API names, not only in sheet headers:

| Existing function / token | Actual entity operated on | Canonical direction |
|---|---|---|
| `apiSaveMainWbs()` | Module | `apiSaveModule()` |
| `apiSaveActivity()` | Activity | `apiSaveActivity()` |
| `apiSaveSubActivity()` | Task | `apiSaveTask()` |
| `apiSaveTask()` | Sub-Task | `apiSaveSubTask()` |
| Archive token `SUB_ACTIVITY` | Task | `TASK` |
| Archive token `TASK` | Sub-Task | `SUB_TASK` |

These are target naming directions only. Existing frontend calls may depend on the current function names. A safe transition should add canonical endpoints or adapters, migrate and test all callers, then retire old names only after a complete reference check and explicit approval.
