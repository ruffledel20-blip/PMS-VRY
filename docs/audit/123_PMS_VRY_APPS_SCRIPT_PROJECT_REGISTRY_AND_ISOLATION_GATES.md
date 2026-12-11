# 123 — PMS-VRY Apps Script Project Registry — Owner-Provided IDs

**Repository:** `ruffledel20-blip/PMS-VRY`  
**Branch:** `audit/repository-review`  
**Status:** Three Apps Script project identifiers supplied by the owner; spreadsheet binding and runtime isolation NOT YET VERIFIED  
**Safety:** Registry documentation only. No Apps Script project was opened or executed. No spreadsheet contents, Script Properties, deployments, triggers, credentials or production data were accessed or changed.

## 1. Owner-provided Apps Script project registry

| Environment | Apps Script project name | Apps Script Script ID | Matching spreadsheet expected |
|---|---|---|---|
| TEST | `PMS-VRY-Testing` | `11xYQKD2WxPZVV8R09efvB_7gAmaofXkbkJmoA4SqF4l65SbWMHgkq-ND` | `PMS-VRY-Testing` — `1dJFUHJPN1uUyRVr4nQ1FJ5uOuj4YDWhhrfa51NPMlpg` |
| DEVELOPMENT | `PMS-VRY-Develop` | `1IzdB9uGgzD4Y-UhWhxoUSzVhamEuOFs_P3MvnCKVE-ikp1Yw2kAeHelQ` | `PMS-VRY-Develop` — `1ZZ7V-5r877Ko5Fc0hErMFjQfqBbWKWZQuCZXYnTOufk` |
| PRODUCTION | `PMS-VRY-Production` | `1EF-j7FEteVkAqaAE8OQbyTmYtGdAbUT7INUfDHK0h-jbg0ZfZZpZ0e8x` | `PMS-VRY-Production` — `1MAdko9hIin1B2UKK8SJDKjRCef_ybocDOpIcyo77Fqg` |

Names and identifiers are transcribed as supplied by the owner. Their existence, project ownership, source contents, deployment state and actual spreadsheet bindings have not been independently verified. The expected pairings above are registry intent, not proof of binding.

## 2. Environment separation status

The owner has now supplied three distinct Apps Script project IDs and three distinct spreadsheet IDs. This establishes the intended project/spreadsheet mapping for the next verification stage.

It does not establish:
- that each Script ID resolves to the named project or that the owner has the expected access;
- that each project is bound to exactly its matching spreadsheet;
- that any standalone project uses only its assigned spreadsheet ID;
- that Script Properties and other configuration values are environment-specific;
- that deployment IDs, versions, execution identities, OAuth scopes and triggers are isolated;
- that Development and TEST cannot access Production through explicit IDs, copied properties, shared libraries, helper functions or administrative paths.

## 3. Verification gates — no runtime access yet

Before any Apps Script execution or spreadsheet access:

1. Verify each supplied Script ID against the Apps Script project identity using an authorized, read-only project metadata/configuration route.
2. Verify whether each project is container-bound or standalone; for bound projects, confirm the bound spreadsheet ID without reading sheet contents.
3. Inventory only the configuration keys and non-secret values needed to establish environment identity and database targeting. Never disclose or copy secret values into this audit document.
4. Confirm each project's configured database ID matches its expected spreadsheet and that no fallback/default path can select Production from Development or TEST.
5. Inspect deployment metadata, execution identity and trigger configuration without executing a deployment or trigger.
6. Verify explicit fail-closed Production deny-lists for TEST and Development, including direct-ID overrides, bootstrap, schema audit, migration, import, backup/restore and maintenance paths.
7. Confirm spreadsheet ownership and sharing controls through metadata only; do not inspect operational rows or sheet contents.
8. Record evidence, exceptions and unresolved controls. Do not treat owner-provided IDs alone as proof of isolation.

If the connected tools cannot safely inspect Apps Script project metadata or configuration, request screenshots or exported configuration metadata from the owner. Do not improvise access by opening spreadsheets or running project functions.

## 4. Safety restrictions

- Production remains protected and out of scope for audit execution.
- Do not execute any function in any project during this verification phase.
- Do not set or alter Script Properties, database bindings, deployment versions, triggers, OAuth settings, credentials or access lists.
- Do not run schema audit, bootstrap, initialization, migration, import, reset, repair or backup/restore operations.
- Do not open a spreadsheet or inspect its contents as a shortcut to proving project binding.
- Any later TEST-only read operation requires verified project identity, exact TEST target enforcement and owner approval of the test step.
- Production deployment, migration or data access requires separate explicit approval.

## 5. Readiness effect and next step

The owner-provided identifiers now complete the initial ID registry for all three intended environments. The project-to-spreadsheet pairings remain unverified. Environment isolation and TEST runtime readiness therefore remain **BLOCKED pending metadata/configuration verification**.

Next, determine whether an authorized connector can inspect Apps Script project metadata and configuration without executing code or accessing spreadsheet contents. If not, obtain the minimum non-secret configuration evidence from the owner.