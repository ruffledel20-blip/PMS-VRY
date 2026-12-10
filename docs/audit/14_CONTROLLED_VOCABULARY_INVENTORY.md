# PMS-VRY Controlled Vocabulary and Workflow Status Inventory (Preliminary)

**Status:** Partial static inventory; not a final approved enum catalogue.  
**Reviewed branch:** `audit/repository-review`  
**Source files:** `Governance.gs`, `EVM.gs`, `Code.gs`, `DatabaseSchemaManifest.gs`, `Security.gs`.

## 1. Governing rule

Status values are workflow-specific. A shared physical column name such as `Status` does not mean the workflows share one state machine. Stored keys must be stable and distinct from display labels. A UI label such as “In Progress” may map to a stored key such as `InProgress`; do not normalize or rename values without a compatibility mapping and a full reader/writer audit.

The lists below are values directly observed in inspected server-side validation, transition logic, or explicit record creation. They are not asserted to be exhaustive for every legacy record or UI option.

## 2. Confirmed server-side workflow vocabularies

| Workflow / record | Observed stored keys | Transition / validation evidence |
|---|---|---|
| Project `Project_Status` | `Planning`, `Active`, `On Hold`, `Delayed`, `Completed` | `normalizeProjectStatus_()` rejects values outside this list. Archive/restore is a separate lifecycle action. |
| Change Request `Status` | `Draft`, `Submitted`, `InReview`, `Approved`, `Rejected`, `Withdrawn` | Explicit transition map: Draft→Submitted/Withdrawn; Submitted→InReview/Withdrawn; InReview→Approved/Rejected/Withdrawn; terminal states have no outgoing transitions. |
| Change Approval `Status` | `Pending`, `Approved`, `Rejected`, `Skipped` | Explicit validation; assigned approver, role, sequence, and skip-reason rules also apply. |
| Meeting `Status` | `Scheduled`, `Held`, `Cancelled`, `Closed` | Scheduled→Held/Cancelled; Held→Closed; terminal Cancelled/Closed. |
| Unified Action `Status` | `Open`, `InProgress`, `Blocked`, `Completed`, `Cancelled` | Explicit validation and transition map. |
| Quality Action `Status` | `Open`, `InProgress`, `ReadyForVerification`, `Verified` | Transition map; Open→InProgress; InProgress→ReadyForVerification; ReadyForVerification→InProgress; Verified terminal. |
| Quality NCR `Status` | `Open`, `Containment`, `CorrectiveAction`, `Verification`, `Closed` | Explicit transition map; closure requires passed verification and evidence. |
| Quality Inspection `Status` | `Requested`, `Completed` | These values are explicitly written by the inspected create/result functions; a full transition inventory is still required. |
| Quality Acceptance `Status` | `Accepted` | Explicit create value observed; complete lifecycle/read paths still to be traced. |
| Document Register `Status` | `Draft`, `UnderReview`, `Rejected`, `Approved` | Explicit create/review/reject/approve writes observed. Complete transition rules need further tracing. |
| EVM Cost Baseline `Status` | `Draft`, `Approved` | Explicit create and approval writes observed. |
| EVM Earned Value Evidence `Approval_Status` | `Submitted`, `Approved` (observed) | Submit and review writes observed; full allowed-state matrix needs further tracing. |
| EVM Actual Cost `Approval_Status` | `Submitted`, `Approved` (observed) | Submit and review writes observed; full allowed-state matrix needs further tracing. |
| EVM Period Control `Status` | `Submitted`, `Approved` (observed) | Submit and approval writes observed. |
| EVM Period Snapshot `Status` | `Calculated` | Explicit calculation write observed. |

## 3. Additional distributed status vocabularies requiring full inventory

The manifest contains separate status-like fields including `Assignment_Status`, `Is_Active`, `Status`, `Approval_Status`, `Milestone_Status`, `General_Status`, `Permit_Status`, `Current_Status`, `Issue_Status`, `Delivery_Status`, and `Financial_Status`. Their full accepted values and transition rules have not yet been established.

Some report and dashboard code interprets historical values case-insensitively or treats multiple variants as complete/closed (for example `completed`, `complete`, `closed`, `achieved`). Such read-side compatibility logic is not permission to store new aliases.

## 4. Data-contract issues observed

- Hierarchy object schemas in `Security.gs` define `Status` as a generic string with empty values allowed rather than a specific execution-status enum.
- Multiple independent workflow state machines share generic `Status` columns, making table/entity context essential.
- UI display labels, filters, and report interpretation need comparison against server-side stored keys.
- Some fields use explicit `Approval_Status` while others use `Status`; preserve their distinct meanings.
- Do not rename enum keys or combine state machines as part of a cosmetic naming cleanup.

## 5. Next steps

1. Trace every write, transition, filter, dropdown, report, export, and integration for each status-like field.
2. Record exact stored keys, display labels, legacy aliases, defaults, terminal states, and permitted transitions.
3. Identify fields that are booleans or lifecycle flags rather than workflow enums.
4. Create per-workflow enum definitions and transition tests.
5. Run historical-value profiling against a TEST copy before any normalization.

## 6. Safety boundary

This is static source inspection only. No sheet values were read, normalized, or changed. No workflow state was transitioned.
