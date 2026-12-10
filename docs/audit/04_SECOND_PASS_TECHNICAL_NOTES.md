# PMS-VRY Second-Pass Audit Notes

**Source reviewed:** `main`  
**Documentation branch:** `audit/repository-review`  
**Method:** Static source tracing only; no live Apps Script execution.

## 1. Confirmed source-level issue: presentation reads use the wrong spreadsheet accessor

### Affected functions

- `readSheetObjectsSafe_()`
- `apiGetPresentationScopeOptions()`
- `apiGenerateClientPresentation()`
- `apiGetPublishedClientDeckByToken()`

### Evidence from source

The database layer's `getMasterSpreadsheet_()` explicitly opens the spreadsheet identified by `PM_DATABASE_SPREADSHEET_ID` and documents that an active spreadsheet is not available in Web App execution. In contrast, `readSheetObjectsSafe_()` calls `SpreadsheetApp.getActiveSpreadsheet()`.

The published-deck route is reached from `doGet(e)` when `action=getDeck` or `page=deck`. Therefore, this is not limited to an editor-only helper: it is used by public Web App request paths as well as authenticated presentation functions.

### Impact

In Web App execution, the helper can receive no active spreadsheet and fail before reading the configured database. Even where it does return a spreadsheet in an editor/container context, it can read from a different spreadsheet than the configured database.

### Proposed fix

Use the same explicit database binding as the rest of the application (likely `getMasterSpreadsheet_()`) and preserve the helper's existing missing-tab/empty-tab behavior. Date conversion should use the spreadsheet timezone, consistent with `formatDatabaseCellValue_()` in `Database.gs`, rather than assuming the Apps Script project timezone.

Do not change the public bearer-token access model as part of this fix. Test both authenticated presentation operations and public token viewing against a dedicated test spreadsheet.

**Status:** Confirmed source-level defect; runtime reproduction and fix remain pending.

## 2. Confirmed source-level data safety gap: reset/import do not enforce TEST-only target identity

### Reset path

`apiStartFreshDatabase()` checks the exact confirmation phrase, obtains Administrator context through `assertDatabaseTransferAdmin_()`, resolves the configured database through `getMasterSpreadsheet_()`, captures a pre-operation backup, and then clears operational data.

The inspected function does not first require an explicit TEST environment property or independently reject a production spreadsheet ID.

### Import path

`apiImportDatabaseFromGoogleSheet()` checks Administrator access, opens the supplied source spreadsheet, resolves the configured target through `getMasterSpreadsheet_()`, checks source/target identity, and proceeds with backup/rollback protections. The inspected function does not establish that the configured destination is TEST-only.

### Impact

The current controls are meaningful safeguards, but an administrator who invokes these functions while the script is bound to the production database could still target production. A backup is not a substitute for preventing an unintended destructive operation.

### Proposed fix

Before any source or target access that could lead to mutation:
- Require an explicit environment property such as `PMS_ENVIRONMENT=TEST`.
- Require the configured target ID to equal a separately configured test spreadsheet ID.
- Reject the known production spreadsheet ID independently.
- Fail closed if any environment/ID property is missing or inconsistent.
- Preserve Administrator authorization, confirmation, backup, rollback, locking, and audit logging.

For imports, also show a dry-run plan and require explicit confirmation before replacing any target tab.

**Status:** Confirmed source-level gap; no reset/import was run.

## 3. Authorization trace: apparent candidates resolved, no confirmed bypass in this sample

A first-pass scan identified some API functions whose first lines did not contain an obvious authorization call. Follow-up tracing found:

- `apiAssignProjectCalendar()` delegates to `assignProjectCalendarToProject_()`, which calls `assertPermission_('WBS_Schedule', 'edit', projectId)` and checks project assignment both before and after acquiring the mutation lock.
- `apiApplyApprovedChangeSet()` delegates to `changeSetRequireProject_()` before validating/executing the change set.
- `apiGetPortfolioControlsSummary()` calls `apiGetPortfolioData()` and applies permission checks before reading each module's data.
- `apiGetPublishedClientDeckByToken()` is intentionally a public bearer-token viewer. It requires a 32-character hexadecimal token, rejects missing/ambiguous/archived tokens, and returns a deliberately limited presentation payload rather than raw metrics or speaker notes.

These examples should not be reported as confirmed authorization vulnerabilities based solely on the initial text scan. Continue tracing every externally callable API function and all indirect wrappers before declaring the API authorization audit complete.

## 4. Existing security controls observed and to preserve

The inspected sources show:
- Central permission checks with role permissions and project assignment checks.
- Archived projects are treated as read-only for project mutations.
- Trusted Google Administrator identities are separately checked.
- Password-authenticated sessions store token hashes rather than raw bearer tokens.
- Google ID token verification checks audience, issuer, email verification, subject, and time claims.
- Calendar assignment repeats permission and assignment checks after taking the mutation lock.
- Approved change-set execution uses transaction identity, request fingerprints, locking, and rollback/reconciliation states.
- Public client-deck links expose a limited snapshot rather than internal raw metrics and speaker notes.

These are source-level observations, not a complete security certification. Preserve them during refactoring and add regression tests.

## 5. External AI / zero-cost policy

The Gemini presentation generator checks two separate Script Properties:
- `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION`
- `PMS_ALLOW_BILLABLE_GEMINI_USAGE`

If either is not exactly `true`, the code uses the deterministic local slide-deck builder instead of calling Gemini. This is aligned with the project's zero-cost rule, provided both properties remain disabled. Do not enable them or configure a Gemini API key without the owner's explicit approval and a fresh review of current pricing/quotas.

A separate editor helper named `testAuthorizeExternalRequest_()` calls the Gemini model-list endpoint. It is not an application API endpoint in the inspected source, but should be considered during test/deployment scope and external-service permission review.

## 6. Global setup-name collision

The duplicate `initializeFirstAdministrator` declaration is confirmed:
- `InitialSetup.gs` defines a no-argument initializer for the trusted Administrator allowlist in the currently bound project.
- `FreshDatabaseAdminBootstrap.gs` defines a spreadsheet-ID initializer for a separately created fresh database.

The two functions have materially different safety semantics. Rename only after every editor instruction, menu, trigger, test, and indirect caller has been checked. No rename has been made.

## 7. Immediate test requirements

When an isolated TEST environment is available:
1. Verify `PM_DATABASE_SPREADSHEET_ID` resolves to the intended TEST spreadsheet for Web App execution.
2. Verify presentation scope options, generation, publication, and public token viewing.
3. Verify reset and import are blocked unless environment and target IDs explicitly identify TEST.
4. Verify reset/import remain blocked when the production ID is supplied, even to an Administrator.
5. Verify unauthorized roles cannot use calendar assignment, change-set execution, or presentation generation.
6. Verify a public deck token cannot retrieve an archived deck or internal-only fields.
7. Verify both Gemini enablement properties remain disabled and deterministic generation works without an external request.

No live spreadsheet, production deployment, reset, import, or external AI call was used during this review.
