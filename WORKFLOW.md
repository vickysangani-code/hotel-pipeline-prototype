# Production Workflow — Hotel Pipeline Quarterly Update Portal

> This document describes a **proposed future production process**. It is
> documentation only. No working public registration form exists anywhere in
> this prototype — see PROTOTYPE_LIMITATIONS.md and PRODUCTION_HANDOVER.md.

## End-to-end process

Developer Registration Request
→ IT verifies the organisation and primary contact
→ IT assigns a unique Developer ID
→ IT creates the user account
→ IT securely issues a temporary password
→ Developer changes the password at first login
→ Quarterly update cycle is opened
→ Developer logs in
→ Previous approved baseline is displayed
→ Developer updates existing projects or adds a new project
→ Portal validates the data
→ Developer submits for Tourism PMO review
→ Tourism PMO approves or returns with comments
→ All records are approved
→ Tourism PMO finalizes the quarter
→ Approved quarterly data enters a staging area
→ Data-quality and reconciliation checks are completed
→ Validated data is loaded to the data warehouse
→ Existing dashboard or report is refreshed

## Workflow diagram

```mermaid
flowchart TD
    A[Developer Registration Request] --> B[IT verifies organisation<br/>and primary contact]
    B --> C[IT assigns a unique Developer ID]
    C --> D[IT creates the user account]
    D --> E[IT securely issues a<br/>temporary password]
    E --> F[Developer changes password<br/>at first login]
    F --> G[Quarterly update cycle is opened]
    G --> H[Developer logs in]
    H --> I[Previous approved baseline is displayed]
    I --> J[Developer updates existing projects<br/>or adds a new project]
    J --> K[Portal validates the data]
    K --> L[Developer submits for<br/>Tourism PMO review]
    L --> M{Tourism PMO decision}
    M -- Return with comments --> J
    M -- Approve --> N[Record approved]
    N --> O{All records for<br/>the quarter approved?}
    O -- No --> L
    O -- Yes --> P[Tourism PMO finalizes the quarter]
    P --> Q[Approved quarterly data<br/>enters a staging area]
    Q --> R[Data-quality and<br/>reconciliation checks]
    R --> S[Validated data loaded<br/>to the data warehouse]
    S --> T[Existing dashboard /<br/>report refreshed]
```

## Proposed developer registration fields (documentation only — no live form)

| Field | Notes |
|---|---|
| Developer organisation name | |
| Trade licence or company registration number | For IT/legal verification |
| Primary contact name | |
| Job title | |
| Official work email | Used for account communication, never a personal address |
| Mobile/contact number | |
| Requested username | Subject to IT approval |
| Internal Developer ID | Assigned by IT, not chosen by the applicant |
| Registration status | e.g. Submitted / Under Verification / Approved / Rejected |
| IT verification date | |
| Account activation date | |
| Terms and data-responsibility acceptance | Explicit acknowledgement, recorded with a timestamp |

**Do not collect a permanent plain-text password through a registration
form.** Production accounts must be provisioned with a securely issued
temporary credential that is changed at first login (see the workflow
above), never a password chosen and transmitted as part of the registration
submission itself.

## Relationship to this prototype

This prototype implements only the shaded middle portion of the flow above —
from "Developer logs in" through "Tourism PMO finalizes the quarter" — using
mock authentication, `localStorage` persistence, and simulated snapshot
generation in place of a staging area, warehouse, and dashboard refresh. See
PRODUCTION_HANDOVER.md for what each surrounding stage requires before this
process can run in production.
