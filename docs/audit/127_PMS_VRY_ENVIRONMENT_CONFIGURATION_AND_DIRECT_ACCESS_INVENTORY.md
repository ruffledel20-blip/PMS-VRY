# 127 — PMS-VRY Environment Configuration Inventory and Direct Spreadsheet Access Review

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Branch:** `audit/repository-review`  
**Status:** Initial repository-wide source inventory completed for the 16 tracked application/template files  
**Safety:** Static source review only. No Apps Script project was opened or executed. No spreadsheet contents, Script Properties, deployments, triggers, credentials or production data were accessed or changed.

## 1. Scope

Reviewed all 16 application and template files in the recursive repository tree at the reviewed audit branch commit:
`ChangeSet.gs`, `ClientDeck.html`, `Code.gs`, `Database.gs`, `DatabaseSchemaAudit.gs`, `DatabaseSchemaManifest.gs`, `EVM.gs`, `ExecutionHierarchyProgress.gs`, `FreshDatabaseAdminBootstrap.gs`, `FreshDatabaseInitializer.gs`, `Governance.gs`, `InitialSetup.gs`, `Presentation.html`, `Security.gs`, `WbsDiagnostic.gs`, and `index.html`.

This is a source inventory, not a live-project configuration inspection.

## 2. Script Properties inventory

The following property keys were found in source. Their presence in source does not mean a value exists in any project. The owner reports all three new projects currently have empty Script Properties.

| Property key | Source purpose / observed use | Configuration treatment |
|---|---|---|
| `PM_DATABASE_SPREADSHEET_ID` | Main application database target used by `getMasterSpreadsheet_()` | Required environment-specific value; must be constrained to that project's exact expected spreadsheet |
| `PM_TEST_DATABASE_SPREADSHEET_ID` | Explicit TEST database target for schema audit, TEST administrator bootstrap and blank TEST initialization | TEST-only; must never be populated as a production/development fallback |
| `PM_DATABASE_BINDING_OWNER_EMAIL` | Owner identity check for setup, bootstrap and fresh database operations | Per-project owner/setup control; do not treat as an environment identity |
| `PM_ADMIN_EMAILS` | Trusted Administrator allowlist; read/write via security helpers | Per-project security configuration; must be initialized independently and intentionally |
| `PM_INITIAL_ADMIN_EMAILS` | One-time first-Administrator bootstrap input; deleted after successful bootstrap | Temporary sensitive setup input; do not leave populated after bootstrap |
| `PM_INITIAL_ADMIN_NAMES_JSON` | Optional names paired with first-Administrator bootstrap input | Temporary setup input; validate exact correspondence and remove after success |
| `GOOGLE_OAUTH_CLIENT_ID` | Google credential login audience/client ID | Per-deployment OAuth configuration; verify client configuration and callback origins |
| `PRESENTATION_SITE_URL` | Optional custom public client presentation base URL; falls back to Apps Script service URL | Environment-specific URL; never copy Development/TEST URL into Production or vice versa |
| `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION` | Enables optional external Gemini presentation generation | Optional feature flag; default off |
| `PMS_ALLOW_BILLABLE_GEMINI_USAGE` | Allows billable external AI use when feature enabled | Must remain false/unset unless separately approved |
| `GEMINI_API_KEY` | External AI API credential | Secret; never commit or record value; configure only after explicit approval |
| `PHASE17_PROP_KEY_` (symbol, literal unresolved) | Digest trigger schedule configuration is read/written through this symbol | The symbol's declaration/literal value was not found in the 16 tracked source files reviewed; resolve before configuring or operating the digest trigger |

No `PMS_ENVIRONMENT`, `PMS_EXPECTED_SCRIPT_ID`, or equivalent immutable Development/TEST/Production environment identity property was found in the reviewed source inventory.

The inventory includes literal property keys and the unresolved constant-backed digest key. It is an initial complete scan of the tracked files at this commit, but any future source changes must update the registry.

## 3. Trigger and project-level configuration

The PMO digest feature stores schedule/recipient/project configuration in Script Properties and creates/deletes installable time-driven triggers through `ScriptApp`. These are project-level resources, not spreadsheet-level resources.

Implications:
- Separate Apps Script projects naturally have separate Script Properties and installable triggers, but the owner must still verify the live project configuration.
- Trigger installation must be performed only in the intended environment after its database target guard is verified.
- The scheduled handler ultimately calls ordinary application functions and therefore inherits the database resolver's environment-target risk.
- Trigger status/configuration must be included in the final environment evidence; do not install or alter triggers during this audit.
- The source uses `PHASE17_PROP_KEY_` and `PHASE17_TRIGGER_HANDLER_`, but neither symbol declaration was found in the tracked source files. Resolve this source-level dependency before treating the digest-trigger configuration as deployable.

## 4. Additional direct spreadsheet access path

### Confirmed behavior

`Code.gs:9101-9118` defines `readSheetObjectsSafe_(sheetName)`, which reads through `SpreadsheetApp.getActiveSpreadsheet()` directly. It does not call `getMasterSpreadsheet_()`, validate the returned spreadsheet ID, or compare it to an environment-specific expected ID.

The helper is used by:
- `apiGetPresentationScopeOptions` to read WBS, permits, milestones, deliverables, risks and client presentation rows;
- `apiGenerateClientPresentation` to read project and supporting module data;
- `apiGetPublishedClientDeckByToken` to resolve a public bearer-token presentation.

`ensureClientPresentationsSheet_()` uses `getMasterSpreadsheet_()` to create/prepare the presentation tab, but subsequent reads use `readSheetObjectsSafe_()` and the active container. This creates a possible target mismatch if the configured database ID and active container ID differ.

The public token endpoint returns only presentation-ready fields, not the stored raw metrics or presenter notes. Nonetheless, reading the wrong environment can expose a different environment's published presentation content or produce inconsistent cross-environment behavior.

### New finding

| Finding | Priority | Description | Status |
|---|---|---|---|
| WBS-R-028 | P1 | Client presentation data readers bypass the shared database resolver by reading the active spreadsheet directly. They do not verify that the active container ID equals the configured/approved database target for the current environment. The presentation setup helper uses the configured resolver while the subsequent reader uses active-container context, so the two can diverge. | OPEN |

WBS-R-028 is distinct from WBS-R-027:
- WBS-R-027 concerns missing environment-specific allowlisting in the shared main database resolver.
- WBS-R-028 concerns a separate data-access helper that bypasses that resolver entirely.

## 5. Existing controls and transfer paths to preserve

- `apiStartFreshDatabase`, database backup, template export and the security migration resolve their main target through `getMasterSpreadsheet_()` / `getMasterSpreadsheetId_()`; their environment safety therefore depends on closing WBS-R-027.
- `apiImportDatabaseFromGoogleSheet(sourceSpreadsheetId)` deliberately opens an explicit source ID, then resolves the destination through the shared resolver. Preserve the distinct transfer workflow, but retain the existing import/reset restrictions and add an explicit source-target policy. An administrator role alone must not imply that any accessible spreadsheet is an approved source.
- The TEST initializer uses `PM_TEST_DATABASE_SPREADSHEET_ID`, owner identity checks, a lock, target re-read, spreadsheet identity/ownership checks and a blank-`Sheet1` requirement. Preserve these safeguards, but require the shared verified TEST environment identity/target guard before use.
- First-Administrator bootstrap and trusted Administrator allowlist setup are separate project-level configuration operations. Run them independently per environment only after the environment identity and owner controls are established.
- Gemini settings are optional and may create external/billable usage; they are not needed for schema/environment verification and must remain disabled until separately approved.

## 6. Consolidated remediation requirements

Before any Apps Script project is configured or any runtime function is executed:

1. Implement one shared environment identity/target guard with a distinct expected environment and exact expected spreadsheet ID for each project.
2. Require `getMasterSpreadsheet_()` to reject missing, malformed, unexpected and conflicting configuration; do not accept a mere syntactically valid ID as environment authorization.
3. For container-bound execution, compare the active spreadsheet ID with the expected ID whenever active-container context is used.
4. Refactor `readSheetObjectsSafe_()` and all its callers to read from the verified shared database object, not an independent active-container lookup.
5. Apply operation-specific target classes to schema audit, first-admin bootstrap, blank TEST initialization, fresh database creation, import, backup, restore, reset and maintenance.
6. Ensure explicit spreadsheet ID arguments cannot bypass the environment guard. Import source IDs require a separate narrow transfer policy and audit.
7. Define which Script Properties are required, optional, secret, temporary, environment-specific or intentionally absent. Resolve the digest property/handler symbols.
8. Keep trigger setup and optional external AI configuration outside the initial database verification path.
9. Add offline tests for all environment combinations, missing properties, malformed values, active-container mismatch, explicit target substitution, public presentation-token reads, import source policy and trigger entry points.
10. Update the environment registry and readiness evidence only after non-destructive metadata verification. Do not run a script just to prove configuration.

## 7. Readiness

The source review now identifies:
- WBS-R-027 — P0 shared resolver lacks environment-specific target enforcement;
- WBS-R-028 — P1 client presentation readers bypass the shared resolver;
- WBS-R-025 — existing P2 schema audit explicit-ID TEST-only gap, retained without duplication.

The owner-reported empty Script Properties baseline is useful, but no values should be populated yet. The source-level guard design and offline tests must be completed first.

No source files were modified. No runtime, spreadsheet, deployment, trigger or Script Properties operation was performed.