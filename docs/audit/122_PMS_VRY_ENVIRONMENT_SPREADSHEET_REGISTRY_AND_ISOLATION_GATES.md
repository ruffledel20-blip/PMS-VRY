# 122 — PMS-VRY Environment Spreadsheet Registry — Owner-Provided IDs

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Branch:** `audit/repository-review`  
**Status:** Spreadsheet identifiers supplied by the owner; project binding and isolation NOT YET VERIFIED  
**Safety:** Registry documentation only. No spreadsheet was opened, read, written, bound or initialized. No Script Properties, Apps Script projects, deployments, triggers or production data were accessed or changed.

## 1. Owner-provided environment registry

| Environment | Google Sheets name | Spreadsheet ID | Intended role |
|---|---|---|---|
| TEST | PMS-VRY-Testing | `1dJFUHJPN1uUyRVr4nQ1FJ5uOuj4YDWhhrfa51NPMlpg` | Isolated validation and controlled test data |
| PRODUCTION | PMS-VRY-Production | `1MAdko9hIin1B2UKK8SJDKjRCef_ybocDOpIcyo77Fqg` | Live operational data; protected |
| DEVELOPMENT | PMS-VRY-Develop | `1ZZ7V-5r877Ko5Fc0hErMFjQfqBbWKWZQuCZXYnTOufk` | Development and integration data |

These names and IDs are recorded exactly as supplied by the owner. Their existence, ownership, sharing configuration, contents, and Apps Script bindings have not been independently verified.

## 2. Agreed repository and environment separation

The previously agreed branch strategy remains:
- protected `main` — production release source;
- `develop` — integration source;
- short-lived `feature/*`, `fix/*`, `refactor/*`, `cleanup/*`, and audit branches;
- optional `release/v1.x` and `hotfix/*` branches;
- no direct pushes to `main`; review and test before release.

The intended deployment model uses separate Apps Script projects and separate configuration for Development, TEST and Production. Each environment requires its own Apps Script Script ID, spreadsheet binding, Script Properties/configuration, deployment identity and appropriate credentials. The three spreadsheet IDs do not establish that these other components are separate or correctly configured.

## 3. Mandatory verification before any spreadsheet access or runtime operation

1. Identify the Apps Script project Script ID corresponding to each environment.
2. Verify each project is distinct; confirm TEST and Development are not aliases of Production.
3. Verify the configured database binding in each project's Script Properties matches only its assigned spreadsheet ID.
4. Verify each spreadsheet's actual owner and access list; production access must remain restricted.
5. Verify deployment IDs, versions, execution identities and triggers are environment-specific.
6. Add and test explicit cross-environment deny-lists/guards so TEST and Development operations cannot open, bind, initialize, mutate or otherwise target the Production spreadsheet.
7. Verify bootstrap and fresh-database operations cannot change Production allowlists or bindings when run from TEST/Development.
8. Record the verification evidence and have the owner approve the environment registry before any runtime test.

## 4. Immediate safety rules

- Treat the Production spreadsheet as protected and out of scope for all audit and test operations.
- No spreadsheet is to be opened merely because its ID is now known.
- Do not set `PM_DATABASE_SPREADSHEET_ID`, `PM_TEST_DATABASE_SPREADSHEET_ID`, owner properties, Administrator allowlists or other Script Properties based solely on this registry.
- Do not run `runPmsDatabaseSchemaAudit`, bootstrap, initialization, migration, import, reset or repair until the project identity and TEST-only target guard are verified.
- Read-only access is still data access; TEST-only restrictions apply to read-only audits as well as writes.
- Development and TEST are separate environments and must not share spreadsheet bindings or mutable operational data.
- Production deployment and migration require separate explicit approval.

## 5. Current readiness effect

The owner has supplied the three spreadsheet IDs needed to begin the environment mapping exercise. This closes the missing-spreadsheet-identifier portion of the preparation checklist only.

It does NOT close TEST isolation, Apps Script project identity, Script Properties, deployment, trigger, owner/access, backup/restore or environment-guard verification. No TEST runtime operation is yet authorized or performed.

## 6. Next step

Perform a configuration inventory of the three Apps Script projects and their deployment/binding arrangements without accessing spreadsheet contents. If project Script IDs or configuration evidence are not available through an authorized connected source, request those exact identifiers/evidence from the owner rather than guessing or opening any spreadsheet.
