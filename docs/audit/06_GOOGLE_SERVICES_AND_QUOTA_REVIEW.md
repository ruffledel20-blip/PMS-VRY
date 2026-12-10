# PMS-VRY Google Services and Quota Review

**Reviewed source:** `main`  
**Method:** Static search and targeted source inspection; no Google service was invoked during this review.

## 1. Services identified

| Service | Observed use | Cost / operational consideration |
|---|---|---|
| Google Sheets / SpreadsheetApp | Primary application database and schema operations | Google account and Apps Script quotas; access permissions and execution identity matter. |
| Google Drive / DriveApp | Full spreadsheet backup copies before reset/import and some migrations | Copies consume Drive storage and can accumulate. Retention policy and available storage must be considered. |
| GmailApp / MailApp | Manual PMO digest email and scheduled digest delivery | Uses sender account email quotas; messages are real external communications. Must remain opt-in and be tested with owner-controlled recipients. |
| Apps Script time triggers | Scheduled PMO digest | Uses trigger quotas and the installing account's authorization. Trigger state must be inventoried before changing deployment or ownership. |
| UrlFetchApp | Google OAuth token verification and optional Gemini API request | External network access; Gemini call is gated by two Script Properties. |
| PropertiesService | Database IDs, security settings, digest configuration, OAuth settings | Secrets and environment-specific values must remain outside Git. |
| CacheService | Short-lived caching of selected reference tables | Quotas and cache eviction behavior; correctness must not depend on cache persistence. |

This table records source usage, not proof that a particular feature is enabled in the deployed project.

## 2. Email automation

The source contains a PMO digest sending path and a time-driven trigger configuration path. The scheduled handler checks for a trigger event UID and verifies that the UID belongs to the installed handler before running.

Safety requirements:
- Do not enable or modify a live digest trigger during audit.
- Confirm recipients, frequency, owner account, and current trigger count in the TEST environment first.
- Use only owner-controlled test recipients during verification.
- Never send a test digest to real project stakeholders without explicit approval.
- Keep trigger configuration and recipient lists out of committed source.
- Provide a disable/rollback procedure and verify the old trigger state before replacing it.

## 3. Backup copies and Drive storage

Reset, import, and migration code creates spreadsheet copies before data mutation. This is a valuable recovery control, but backups can accumulate and consume the owner's Drive storage.

Before production use:
- Define a backup naming convention and retention period.
- Verify who owns the copy and who can access it.
- Keep at least the required recovery copies until a successful restore test.
- Do not automatically delete backups until restore and retention requirements are approved.
- Confirm storage availability and any account-specific restrictions.

## 4. Gemini and zero-cost policy

The presentation generator calls Gemini only when both `PMS_ENABLE_GEMINI_PRESENTATION_GENERATION` and `PMS_ALLOW_BILLABLE_GEMINI_USAGE` are exactly `true`. Otherwise it uses a deterministic local builder.

For this project, keep both properties unset or false. Do not configure or use a Gemini API key unless the owner explicitly approves a separately reviewed cost/terms decision. The presence of a key alone must never be treated as permission to make a billable request.

## 5. Quota verification required before adoption or activation

Apps Script quotas and service limits can vary by account type and change over time. Before enabling any email, trigger, external request, or large-scale backup workflow, verify current official limits for the actual Google account and estimate expected usage.

No quota figures are asserted in this document because no current official quota review was performed in this source-only pass.

## 6. Owner actions eventually required

Not required now. When the project reaches environment setup, the owner will need to:
1. Confirm the Google account that owns the Apps Script project and database.
2. Create or identify a separate TEST spreadsheet and Apps Script project.
3. Keep production IDs and secrets private; share only the TEST identifiers needed for setup.
4. Review any existing scheduled digest triggers and recipients before testing.
5. Confirm available Drive storage for test backups.

Exact click-by-click instructions will be provided at that stage. Do not change current production settings or triggers as preparation.
