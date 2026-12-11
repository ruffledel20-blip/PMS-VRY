# PMS-VRY Branching and Apps Script Deployment

## Git branches

| Branch | Purpose | Deployment |
|---|---|---|
| `main` | Stable production baseline | Production only after explicit approval |
| `develop` | Integration branch for completed work | Test only |
| `audit/*` | Audit and documentation | No automatic deployment |
| `feature/*` | New user-facing capabilities | No automatic deployment |
| `refactor/*` | Internal code simplification | No automatic deployment |
| `cleanup/*` | Verified safe cleanup | No automatic deployment |
| `fix/*` | Bug fixes | No automatic deployment |
| `release/*` | Optional release stabilization | Test first; production requires approval |
| `hotfix/*` | Urgent production correction | Requires explicit approval |

## Current review branch

`audit/repository-review` was created from `main` after owner approval. It is intended for audit documentation and reviewed proposals. It is not a production deployment branch.

## Environment separation

Three environments are the target model:

1. Development: working source and developer checks.
2. Test: a separate Apps Script project, separate test spreadsheet, test users, and test-only Script Properties.
3. Production: existing live Apps Script project and operational spreadsheet.

The actual Script IDs, deployment IDs, Script Properties, and spreadsheet connections have not yet been inspected. Do not assume that a separate test environment already exists.

## Apps Script deployment tooling

Google's `clasp` command-line tooling is a candidate for synchronizing local source with Apps Script. GitHub Actions is a candidate for a manually triggered test workflow.

Before adoption:
- Verify the current free-tier/usage limits and any billing requirements.
- Confirm the user's Google account can authorize the necessary Apps Script scopes.
- Confirm GitHub Actions usage is within the free allowance.
- Never save OAuth tokens, API keys, passwords, or Script Properties in committed files.
- Use GitHub secrets only after the owner understands and approves the connection.
- Avoid copying production credentials or data into the test environment.

## Deployment safeguards

- Test deployment must be manual at first.
- Only the intended test branch can deploy to the test Apps Script project.
- Production deployment must be a separate, explicit, owner-approved action.
- The test workflow must not have access to production credentials.
- Database reset/import routines must reject production targets regardless of caller permissions.
- Deployment logs must identify branch, commit, target environment, and result.
- A rollback method must be tested before a production release.

## Current readiness

At the time this document was written:
- `main` existed and was unprotected.
- `develop` did not exist.
- No GitHub Actions workflow was found in the inspected tree.
- No `appsscript.json` or `clasp` configuration was found in the inspected root inventory.
- A separate test Apps Script project and spreadsheet have not been verified.

Do not deploy or modify production until these gaps are resolved.


## Database transfer and archive guard checkpoint — Document 65

Document 65 records the lifecycle reference guards and transfer boundaries. Do not invoke Start Fresh or Import against production or an unverified target. Both remain gated by PMS-DATA-001/002: verified TEST Script ID, spreadsheet ID, explicit TEST environment and production deny-list are required before runtime testing. Archive endpoints also need strict Boolean validation (PMS-DATA-020) before a source change is approved.
