# PMO Permission Resource and Action Matrix Audit

**Date:** 2026-12-14  
**Branch:** `modernization/control-baseline`  
**Status:** SOURCE-VERIFIED CURRENT STATE; TARGET MAPPING PROPOSED, NOT APPROVED  
**Related decisions/findings:** DEC-008, DEC-009, DEC-013; PMS-SEC-003, PMS-SEC-008, PMS-SEC-012; DEP-084, DEP-100

## 1. Purpose and boundary

This audit classifies PMO, digest, escalation, snapshot, cross-module, readiness and Client Presentation endpoints that currently rely on a hard-coded privileged-role guard plus broad `Projects.view` or `Projects.edit`.

The current `SYSTEM_MODULES` list contains 27 resource keys. It does not contain dedicated keys for PMO Alerts, PMO Digest, Escalations, PMO Snapshots, Cross-Module Work, System Readiness or Client Presentations. This causes unrelated capabilities to share the Projects permission and a fixed role allowlist.

This document proposes a more explicit resource/action contract. It does not amend DEC-008/009/013, approve role grants, modify source code, or authorize TEST/production changes.

## 2. Current source behavior

| Endpoint | Current role / permission gate | Current behavior and issue |
|---|---|---|
| `apiGetAlertThresholdsData` | `assertPrivilegedManagementRole_` + `Projects.view` | PMO alert read uses broad Project View plus fixed role allowlist. |
| `apiGetScheduleRiskData` | Same | Schedule-risk read uses broad Project View plus fixed role allowlist. |
| `apiBuildUnifiedPmoDigest` | Same | Digest composition uses Project View and composes other PMO/source data. |
| `apiDispatchPmoDigestEmail` | Same | Sends email but checks Project View, not a send/dispatch permission. |
| `apiGetDigestTriggerStatus` | Same | Returns status/history; configuration details are redacted for non-Administrator context. |
| `apiSaveDigestTriggerConfig` | `Projects.view` + `isPhase17Admin_` | Script Property and time-driven trigger configuration is restricted to Administrator context; preserve as a trusted-Administrator system safeguard, not an ordinary project role grant. |
| `apiGetEscalationsData` | Privileged-role guard + `Projects.view` | Escalation read and candidate construction use broad Project View. |
| `apiUpsertEscalationItem` | Privileged-role guard + `Projects.edit` | Escalation create/update shares broad Project Edit; operation-specific create/edit should be distinguished. |
| `apiGetSnapshotsAndTemplatesData` | Privileged-role guard + `Projects.view` | Snapshot/template read uses broad Project View. |
| `apiCapturePmoSnapshot` | Privileged-role guard + `Projects.edit` | Snapshot capture is a state-creating operation but uses broad Project Edit. |
| `apiGetCrossModuleWorkData` | Privileged-role guard + `Projects.view` plus source-module View checks | Cross-module aggregate read uses broad Project View plus useful source-module checks; retain the latter. |
| `apiGetSystemReadinessStatus` | Privileged-role guard + `Projects.view` | Returns connected spreadsheet and sheet/readiness metadata; classify as system-level information, not ordinary Project data. |
| `apiGetPresentationScopeOptions` | Privileged-role guard + `Projects.view` | Returns deck metadata **and** bearer `Share_Token` / share URL. This is a credential-disclosure gap (PMS-SEC-012 / DEP-084). |
| `apiGenerateClientPresentation` | Privileged-role guard + `Projects.edit` | Generates/publishes a client deck using broad Project Edit. Preserve the zero-cost deterministic builder; billable Gemini path remains disabled. |

The digest trigger configuration endpoint is not in the `assertPrivilegedManagementRole_` call list. It independently checks `isPhase17Admin_(ctx)`; the current authentication context only authenticates an Administrator account when its identity is on the trusted Administrator allowlist. Preserve and verify that trusted-identity invariant.

## 3. Recommended target resource/action mapping

The following is the recommended design direction for DEC-008/009 reconciliation. The resource keys are proposed additions to the canonical module/resource registry; they are not current source keys.

| Proposed resource key | Endpoint / capability | Proposed action | Additional mandatory checks |
|---|---|---|---|
| `PMO_Alerts` | Alert-threshold and schedule-risk reads | `view` | Project assignment; View grants for every source module actually read; consistent active/archived Project scope. |
| `PMO_Digest` | Build/read digest and digest history/status | `view` | Project assignment and source-module View grants; redact recipients and configuration for non-trusted Administrators. |
| `PMO_Digest` | Manual email dispatch | `dispatch` (the one proposed additional common action verb) | Explicit grant, Project scope, recipient validation, durable duplicate-send protection and audit. `Projects.view` alone must not authorize sending. |
| `PMO_Digest_Trigger` | Configure/enable/disable scheduled triggers | Trusted-Administrator-only system operation | Keep outside ordinary project role grants; preserve trigger identity validation, Script Property/trigger rollback and audit. |
| `PMO_Escalations` | Read escalation records/candidates | `view` | Project assignment and source-module View grants where candidate data is derived. |
| `PMO_Escalations` | Create or update escalation | `create` / `edit` according to whether the record exists | Project assignment, same-Project source references, lifecycle/status validation and audit. |
| `PMO_Snapshots` | Read snapshots and templates | `view` | Project scope; keep PORTFOLIO snapshot visibility restricted to trusted global authority. |
| `PMO_Snapshots` | Capture immutable PMO snapshot | `create` | Project scope, immutable contributor-set provenance, idempotency/duplicate protection and audit. |
| `PMO_Cross_Module_Work` | Cross-module work aggregation | `view` | Keep every source-module View check and Project assignment; a PMO grant must not bypass source permissions. |
| `System_Readiness` | System readiness / connected spreadsheet diagnostics | Trusted-Administrator-only by default; optionally a redacted `view` capability after data-classification review | Do not expose spreadsheet identifiers, binding details or system internals to ordinary project roles by default. |
| `Client_Presentations` | Non-sensitive deck metadata and scope options | `view` | Project assignment; never return bearer tokens or share URLs from ordinary View. |
| `Client_Presentations` | Generate/publish a new deck | `create` | Project assignment; source-module View checks; deterministic zero-cost builder only. |
| `Client_Presentation_Tokens` | Retrieve a bearer link | `view` on the separate token resource | Never expose token fields through ordinary Client_Presentations.view; keep Project assignment and actor audit. |
| `Client_Presentation_Tokens` | Rotate or revoke a bearer link | `edit` to rotate; `archive` to revoke/disable | Audit each token lifecycle event; invalidate old tokens on rotation/revocation; public lookup must reject revoked tokens. |

### Design rules

1. A PMO resource grant does not replace the source-module View checks needed to read underlying data.
2. Project assignment, Project ownership and active/archived Project constraints remain independent of module/action grants.
3. Side effects such as email dispatch, snapshot capture, trigger configuration, deck publication and bearer-token management must not be authorized by a broad read permission.
4. Trigger configuration and global system diagnostics remain trusted-Administrator safeguards unless a separate redacted, project-scoped use case is justified.
5. The fixed `assertPrivilegedManagementRole_` allowlist must not remain an invisible second role ceiling for ordinary business actions. Retain only independently justified system safeguards.
6. Page visibility should derive from the same effective View/resource contract, not a separate role-name map. Hiding a page is not backend authorization.
7. Missing resource/action rows, duplicate normalized identities and unknown keys must fail closed; never choose an effective permission row by iteration order.
8. Keep DEC-013 Archive/Restore actions separate from Edit and preserve the proposed role mapping as unapproved pending review.

## 4. Required follow-up

- Add approved resource keys and actions to the canonical resource registry only after the target matrix is reviewed.
- Reconcile each endpoint's request schema, backend permission guard, source-module reads, project scope, UI button/page and audit event.
- Separate the bearer-token reader response from ordinary Client Presentation metadata.
- Keep digest dispatch protected by a dedicated action and durable idempotency; scheduled trigger configuration remains trusted-Administrator-only.
- Add tests for cross-module source permission denial, project assignment denial, duplicate/unknown resource identity, side-effect authorization, trigger guard, bearer-token redaction and lifecycle action parity.
- Update `SYSTEM_MODULES`, `PERMISSION_ACTIONS_`, Role_Permissions schema/manifest/dictionary, seed/resolver, both UI templates and acceptance tests together. Do not make partial runtime changes.

## 5. Status

The current-state endpoint gates above are source-verified. The proposed target mapping is a technical recommendation only. Role grants and resource/action names remain pending design review. No source code, manifest, permission row, Script Property, trigger, spreadsheet, TEST data or production resource was changed by this audit.
