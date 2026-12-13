# Schedule Dependency Identity and Timestamp Field Audit

**Review date:** 2026-12-13  
**Scope:** Source-only review of Schedule_Dependencies identity and event timestamps.  
**Evidence:** `Code.gs` — Activity schedule dependency save/update path and `apiSaveExecutionDependency`; `Database.gs` — legacy dependency migration; schema header in `DatabaseSchemaManifest.gs`.  
**Environment boundary:** No spreadsheet rows, TEST database or production data were accessed. No runtime code or schema was changed.

## Newly classified fields

| Field | Source-backed contract |
|---|---|
| Dependency_ID | Generated with DEP prefix and four-digit sequence by current Activity and execution hierarchy writers. The legacy dependency migration uses generateNextId_. Mutation paths call assertUniqueRecordIdsForMutation_ on selected dependency subsets in some workflows; this review does not establish table-wide historical uniqueness. |
| Created_At | Current writers generate getNowTimestamp_ at dependency creation. Legacy migration preserves Created_Date where present, otherwise supplies getNowTimestamp_. |
| Updated_At | Current create/update/archive dependency writers generate getNowTimestamp_ at each mutation. Legacy migration preserves Updated_Date where present, otherwise supplies getNowTimestamp_. |

## Consumer and control observations

- The same table is written by the legacy Activity predecessor editor, the typed execution hierarchy dependency editor, and the legacy migration helper. These paths share the physical Dependency_ID field but do not all perform the same identity-scope validation.
- The Activity save path snapshots and updates dependency rows while changing a predecessor selection; the execution dependency path appends, updates or deactivates managed rows and writes audit events.
- Archive protection checks dependency references before allowing schedule-node archive. Dependency records are also consumed by schedule/Gantt views and schedule exports.
- This tranche classifies only identity and timestamp semantics. It does not close the typed predecessor/successor endpoint identity, allowed cross-level edge, duplicate historical identity, or import preflight dependencies already recorded in the relationship and cross-work-package registers.

## Audit disposition

Three previously UNCLASSIFIED fields are now source-reviewed in `FIELD_DICTIONARY_BASELINE.csv`. This is source/API-contract classification only, not stored-value verification or a table-wide uniqueness result. No new finding was created. No live data, TEST or production resources were accessed.