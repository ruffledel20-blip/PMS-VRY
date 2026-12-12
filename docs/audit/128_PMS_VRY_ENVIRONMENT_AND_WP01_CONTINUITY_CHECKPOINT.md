# 128 — PMS-VRY Environment Preparation Checkpoint and WP-01 Continuity

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Branch:** `audit/repository-review`  
**Status:** Environment registry and first full source-level target/configuration inventory recorded; environment execution remains blocked  
**Authority:** Existing delegated PM/technical decision authority; no new business decision requested  
**Safety:** Documentation-only. No source, branch settings, Apps Script project, spreadsheet, Script Properties, trigger, deployment, credential or production data was changed or accessed.

## 1. Owner-provided environment registry

The owner supplied three separate spreadsheet IDs and three separate Apps Script Script IDs. The owner also confirmed:
- each Apps Script project was created by opening its corresponding spreadsheet and selecting Extensions → Apps Script;
- all three projects are newly created and currently have no Script Properties.

These are owner-confirmed statements, not independent live-project verification.

| Environment | Spreadsheet ID | Apps Script Script ID | Owner-reported properties |
|---|---|---|---|
| TEST | `1dJFUHJPN1uUyRVr4nQ1FJ5uOuj4YDWhhrfa51NPMlpg` | `11xYQKD2WxPZVV8R09efvB_7gAmaofXkbkJmoA4SqF4l65SbWMHgkq-ND` | Empty |
| DEVELOPMENT | `1ZZ7V-5r877Ko5Fc0hErMFjQfqBbWKWZQuCZXYnTOufk` | `1IzdB9uGgzD4Y-UhWhxoUSzVhamEuOFs_P3MvnCKVE-ikp1Yw2kAeHelQ` | Empty |
| PRODUCTION | `1MAdko9hIin1B2UKK8SJDKjRCef_ybocDOpIcyo77Fqg` | `1EF-j7FEteVkAqaAE8OQbyTmYtGdAbUT7INUfDHK0h-jbg0ZfZZpZ0e8x` | Empty |

Detailed records: Documents 122–125.

## 2. Source-level review completed

Documents 126–127 record the static source review:
- The main database resolver validates a configured ID syntactically and checks access, but does not bind it to a trusted expected ID for the current environment. When the property is empty, it accepts the active container without checking an environment identity.
- The read-only schema audit accepts an explicit spreadsheet ID without requiring exact equality to the configured TEST ID (existing WBS-R-025).
- The client presentation reader helper directly uses `SpreadsheetApp.getActiveSpreadsheet()`, bypassing the shared database resolver; this is now WBS-R-028.
- Import accepts a separate explicit source spreadsheet ID. Preserve the import workflow, but apply a distinct approved source-target policy; the destination still uses the shared resolver.
- Backup, Start Fresh and security migration use the shared resolver; they inherit WBS-R-027 until it is corrected.
- TEST bootstrap and blank initializer contain useful owner, target, ownership, lock and blank-sheet checks; retain them and add the shared environment guard.
- Script Properties source inventory is in Document 127. The digest property/handler symbols are unresolved in the tracked source files and must be reconciled before trigger setup.

## 3. Environment findings and status

| Finding | Priority | Scope | Status |
|---|---|---|---|
| WBS-R-025 | P2 | Schema audit explicit target is not constrained to exact configured TEST ID | OPEN; existing finding retained |
| WBS-R-027 | P0 | Shared main database resolver lacks environment-specific target identity enforcement and permits unchecked active-container fallback | OPEN |
| WBS-R-028 | P1 | Client presentation data readers bypass the shared database resolver and read active container directly | OPEN |

No finding is closed by owner confirmation of project creation method or empty Script Properties.

## 4. Required design before configuration or execution

The next environment design deliverable must specify one common, fail-closed guard:
1. Exact expected environment identity and spreadsheet ID per project.
2. Verified container ID must equal the expected spreadsheet ID.
3. Configured main database ID must equal the same expected ID; no fallback when missing or inconsistent.
4. Explicit IDs must be rejected unless the specific operation's target policy permits them.
5. TEST schema audit must accept only the exact TEST ID.
6. Import source, fresh database creation, bootstrap, backup/restore, reset, migration and maintenance must have separate narrow target contracts.
7. All direct spreadsheet readers, including Client Deck readers, must use the verified database object.
8. Trigger configuration and execution must be project-specific and use the same guarded database resolver.
9. Every failure mode (missing/malformed property, unknown environment, wrong project, wrong container, wrong configured ID, explicit override) must fail closed before data access or write.
10. Offline tests must prove TEST/Development cannot reach Production, without calling Google services.

Do not populate Script Properties or execute a function merely to test the guard. First complete source design and offline tests, then prepare an owner-reviewed, TEST-only verification procedure. Production remains untouched.

## 5. Repository branching governance — existing record retained

The existing authority remains `docs/audit/03_BRANCHING_AND_DEPLOYMENT.md`, expanded by Document 78. The intended branch model is protected `main` for production, `develop` for integration/TEST, short-lived task branches, optional release branches and hotfix branches; deployment is manual and production requires separate approval.

Actual branch metadata was checked during this review: only `main` and `audit/repository-review` were present; both reported unprotected at that time. No branch settings were changed and no branch was created. This is an outstanding repository-governance gap, not permission to change settings.

## 6. WP-01 hierarchy continuity — no phase skipping

The Project and Execution Hierarchy work package remains OPEN. Documents 103–120 contain the detailed source census, decisions, field/API matrices, strict resolver design, migration/test acceptance and controlled phase sequence. Document 113 is the current hierarchy static-source census/readiness anchor; Document 120 is the controlled TEST implementation sequence.

The environment review is a prerequisite stream, not a replacement for hierarchy closure. Before moving to another major product work package:
- finish reconciling all hierarchy fields, writers/readers, API contracts and compatibility paths;
- reconcile WBS-R-010 through WBS-R-026 and the existing PMS-SCH/PMS-REL/PMS-DATA dependencies without duplication;
- close every owner decision or record a justified unresolved business decision;
- verify that Documents 110–112, 113–120 and subsequent hierarchy records agree;
- define the remaining offline tests, migration mapping, rollback and acceptance criteria;
- do not mark the hierarchy package complete without source and test evidence.

## 7. Current readiness

<badge color="danger">Not ready for runtime execution</badge>

The registry is complete as owner-provided information; live bindings, deployments, triggers and access controls remain unverified. The source-level environment guard is not implemented. No Script Properties should be configured and no Apps Script function should be executed.

The repository branch remains documentation-only and `main` remains unchanged. No application source changes, spreadsheet reads/writes, migrations, deployments, merges, or production actions occurred.