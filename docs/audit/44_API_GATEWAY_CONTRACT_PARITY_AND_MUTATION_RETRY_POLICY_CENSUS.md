# 44 — API Gateway Contract Parity and Mutation Retry Policy Census

## 1. Scope and method

Read-only static review of `Security.gs` request schemas, response schemas, durable idempotency allowlist, and the previously documented mutation exception queue.

- Branch: `audit/repository-review`
- Request schemas counted: 109
- Response schemas counted: 100
- Durable idempotency allowlist entries counted: 60
- Idempotency retention: 90 days
- Maximum stored response size: 40,000 characters
- Cleanup batch size: 20 records
- No endpoint was invoked; no spreadsheet, Script Property, trigger, deployment, or production data was accessed or changed.

Counts are based on the named static schema/allowlist objects in the inspected file. They are not proof of runtime reachability or successful validation.

## 2. Gateway contract parity

### Request schema coverage

The inspected `API_V2_REQUEST_SCHEMAS_` object contains 109 endpoint entries. It declares argument count and broad primitive argument types, and some endpoints have additional object-field schemas and special validators.

This is a useful boundary: the dispatcher does not accept arbitrary global functions. However, a primitive `number` or `string` schema is not a complete semantic contract. Field-specific range, precision, units, enum, date-only, currency, null/blank, and relationship rules remain the responsibility of deeper validators and the canonical dictionary.

### Response schema coverage

The inspected `API_V2_RESPONSE_SCHEMAS_` object contains 100 entries. Compared with the request-schema names, the following 10 private request-schema names do not have a same-named response schema entry:

- `apiLoginWithPassword`
- `apiLoginWithGoogleCredential`
- `apiLogout`
- `apiDeleteProjectControlRecord`
- `apiReconcileChangeSetJournal`
- `apiDeleteWeeklyReport`
- `apiDeleteTeamWorkloadAssignment`
- `apiDeleteProcurementItem`
- `apiDeleteFinancialItem`
- `apiAdminResetPassword`

This difference must be classified rather than blindly treated as a defect:
- `apiDeleteProjectControlRecord`, `apiReconcileChangeSetJournal`, `apiDeleteWeeklyReport`, `apiDeleteTeamWorkloadAssignment`, `apiDeleteProcurementItem`, `apiDeleteFinancialItem`, and `apiAdminResetPassword` are already part of the documented response-contract exception review (PMS-API-002).
- `apiLoginWithPassword` and `apiLogout` need an explicit decision on whether their response shapes are intentionally covered by a shared/common contract or should receive endpoint-specific schemas.
- `apiLoginWithGoogleCredential` is also in the existing PMS-API-002 exception inventory.
- `apiGetPublishedClientDeckByToken` has a response schema but is intentionally a public `doGet` route rather than a private request-schema endpoint. Its extra presence is not a parity error.

The exact PMS-API-002 register should remain the owner of severity/status. This census does not create a duplicate finding.

### Required parity tests

A free local test should compare:
1. Private API allowlist against request-schema keys.
2. Request-schema keys against response-schema keys, with a reviewed explicit exemption list.
3. Nested object schema keys against the actual request object validators.
4. Every response schema key against a reachable endpoint or documented public route.
5. Required response fields against the actual endpoint success payloads.

The test must fail on unreviewed additions/removals and report the exact missing/extra names. It must not require network services or paid tooling.

## 3. Durable idempotency allowlist

The inspected `PMS_IDEMPOTENT_MUTATION_ENDPOINTS_` contains 60 endpoints. The feature is opt-in: a caller must supply an idempotency key, and an endpoint outside this list is rejected if a key is supplied. Existing callers without a key continue through the legacy dispatch path.

The design uses:
- actor, endpoint, project, and normalized key scope;
- canonical payload fingerprint;
- durable request ledger;
- stored response for eligible completed requests;
- explicit conflict for reusing a key with a different payload;
- retention/cleanup bounds recorded above;
- an indeterminate outcome state that blocks automatic replay when a mutation may have occurred but completion cannot be established.

This is not universal exactly-once execution. It is a keyed replay mechanism for eligible endpoints, subject to the durability and response-size limits and to correct caller use.

### Endpoint list recorded by the current allowlist

- `apiCreateProject`
- `apiUpdateProject`
- `apiArchiveProject`
- `apiSetWbsRecordArchived`
- `apiDeleteWbsRecord`
- `apiSaveMainWbs`
- `apiSaveActivity`
- `apiSaveExecutionDependency`
- `apiSaveSubActivity`
- `apiSaveTask`
- `apiArchiveExecutionRecord`
- `apiCreateProjectCalendarVersion`
- `apiAssignProjectCalendar`
- `apiCreateProjectBaseline`
- `apiSaveProjectControlRecord`
- `apiDeleteProjectControlRecord`
- `apiSaveProgressLog`
- `apiReviewProgressLog`
- `apiSaveWeeklyReport`
- `apiRecalculateWeightedProgress`
- `apiDeleteWeeklyReport`
- `apiSaveTeamWorkloadAssignment`
- `apiDeleteTeamWorkloadAssignment`
- `apiSaveProcurementItem`
- `apiDeleteProcurementItem`
- `apiSaveFinancialItem`
- `apiDeleteFinancialItem`
- `apiQuickUpdateGanttActivity`
- `apiSaveMeetingRecord`
- `apiTransitionMeetingRecord`
- `apiSaveChangeRequest`
- `apiRecordChangeApproval`
- `apiTransitionChangeRequest`
- `apiUpsertUnifiedAction`
- `apiTransitionUnifiedAction`
- `apiCreateDocumentRevision`
- `apiSubmitDocumentRevisionForReview`
- `apiAcknowledgeDocumentTransmittal`
- `apiRejectDocumentRevision`
- `apiApproveDocumentRevision`
- `apiSaveQualityInspection`
- `apiRecordQualityInspectionResult`
- `apiCreateQualityNcr`
- `apiCreateQualityAction`
- `apiTransitionQualityAction`
- `apiVerifyQualityAction`
- `apiRecordQualityAcceptance`
- `apiTransitionQualityNcr`
- `apiSaveDigestTriggerConfig`
- `apiUpsertEscalationItem`
- `apiCapturePmoSnapshot`
- `apiCreateEvmCostBaseline`
- `apiApproveEvmCostBaseline`
- `apiCreateEvmEarnedValueEvidence`
- `apiReviewEvmEarnedValueEvidence`
- `apiCreateEvmActualCost`
- `apiReviewEvmActualCost`
- `apiSubmitEvmPeriodControl`
- `apiApproveEvmPeriodControl`
- `apiCalculateEvmPeriod`

### Existing exception queue — retain bespoke classification

The nine endpoints previously reviewed in document 35 remain outside the generic durable allowlist and must keep their specific semantics:

| Endpoint | Existing classification | Required handling |
|---|---|---|
| `apiApplyApprovedChangeSet` | Domain-level replay protection via locked, fingerprinted Change Set Journal | Preserve journal/reconciliation and test same-set replay, changed fingerprint, partial rollback. |
| `apiCreateDatabaseBackupCopy` | Intentionally non-idempotent backup artifact creation | Make duplicate creation visible to the operator; do not suppress legitimate separate backups. |
| `apiCreateDatabaseTemplateCopy` | Intentionally non-idempotent template artifact creation | Same as backup copy; test compensation on audit failure. |
| `apiCreateUser` | Unique identity and transaction compensation; original success replay not established | Test ambiguous response retry; avoid duplicate identity and unsafe credential side effects. |
| `apiDispatchPmoDigestEmail` | Non-idempotent external email side effect; duplicate send possible after ambiguous result | Use dispatch identity/fingerprint and Pending/Sent/Failed/Unknown journal; never promise exactly-once email. |
| `apiImportDatabaseFromGoogleSheet` | Destructive bulk replacement with backup/rollback, but no independent TEST destination guard | Require verified TEST environment/Script ID/spreadsheet ID, dry-run, explicit confirmation, and recovery plan. |
| `apiSaveProjectWbsDepth` | Compatibility/no-op fixed-depth response in inspected implementation | Preserve callers until reachability is fully checked; no mutation retry policy needed for current behavior. |
| `apiToggleUserStatus` | Explicit Boolean target-state operation, not a flip-toggle | Keep semantic correction separate from compatibility alias; test repeated state and session/assignment side effects. |
| `apiUpdateUser` | Locked state update with rollback; original response replay not established | Test ambiguous retry, session/credential/assignment side effects and concurrency. |

This table is not a finding that these nine operations are all defective. It is an explicit exception policy list. Do not add them wholesale to the generic allowlist.

## 4. Important retry distinctions

The application must distinguish:
1. **Known pre-mutation rejection:** validation/permission/business rule rejects before any write; return a stable controlled failure, not an indeterminate mutation.
2. **Confirmed completed mutation:** durable result exists; same key and same payload may replay the stored result.
3. **Same key, changed payload:** reject as conflict.
4. **Possible mutation with unknown completion:** block automatic replay and require reconciliation; do not blindly run again.
5. **External side effect accepted but response lost:** mark outcome unknown and reconcile; an audit log written after sending is not a duplicate-send guard.
6. **Intentional new artifact:** each separately requested backup/template may legitimately create a new file; UI must make that behavior clear.

The existing PMS-API-003 response-validation/failure-envelope concern remains conditional and must be tested without weakening genuine indeterminate protection. The focused source census did not establish a current private mutation returning the legacy failure shape through the affected response validator path.

## 5. Priority implementation sequence

1. Add free static parity tests for allowlist/request schema, request/response schema exceptions, nested schema duplication, and mutation policy classification.
2. Resolve PMS-API-002 endpoint response schema exceptions, including explicit login/logout policy.
3. Resolve PMS-API-003 success/failure envelope validation and known-rejection versus uncertain-mutation state classification.
4. Trace each of the 60 eligible endpoint callers to verify key persistence, intent boundaries, and retry behavior; caller without key is not durably protected.
5. Design separate PMO digest dispatch journal for PMS-API-004, using a TEST mail sink or controlled test recipients only.
6. Verify TEST-only guards for import/reset/bootstrap before any destructive operation is enabled.
7. Add TEST scenarios for same-key replay, changed-payload conflict, actor/project isolation, expiry, response truncation boundary, lock contention, failure before write, failure after write, and reconciliation.

## 6. Safety and approval boundary

No application code or test files were changed. No endpoint was invoked. No spreadsheet, Script Property, trigger, deployment, or production data was accessed or modified. This document does not authorize a generic retry wrapper, mutation, deployment, or production configuration change.

Zero-cost acceptance remains mandatory: parity tests should use local/free tooling and must not require paid CI, hosted test services, external AI, or paid APIs.
