# Product Specification — Hotel Pipeline Quarterly Update Portal Prototype

> Sanitized demonstration prototype. See PROTOTYPE_LIMITATIONS.md.

## 1. Purpose

A quarterly reporting portal for hotel development pipeline tracking. A
developer (demonstrated here: Eagle Hills) logs in and sees only its own
hotel projects. Each quarter, the developer reviews the prior approved
baseline, edits existing projects and/or adds new ones, and submits them for
Tourism PMO review. Tourism PMO approves or returns each submission with
comments, and — once every active project for the quarter is approved —
finalizes the quarter into an immutable, exportable approved snapshot.

## 2. Personas

- **Developer** (Eagle Hills demo account): submits and edits its own
  quarterly hotel project updates.
- **Tourism PMO Admin**: reviews, approves, or returns developer submissions
  across all developers; finalizes quarters; exports approved data; resets
  prototype demo data.

## 3. Screens

| # | Screen | Purpose |
|---|---|---|
| 1 | Login | Username/password demo sign-in for both roles |
| 2 | Eagle Hills Project List | Developer's own projects for a selected quarter, with quarter/status/search filters |
| 3 | Edit Existing Project | Edit a Draft/Returned project (Property, Classification, Opening Timeline, Progress, Location, Contact sections) |
| 4 | Add New Project | Same form, creating a brand-new Q3-2026 project |
| 5 | Submission Confirmation | Confirms a successful submission for review |
| 6 | Tourism PMO Review Queue | Cross-developer queue with filters, plus Finalize Quarter and Reset Prototype Data actions |
| 7 | Old vs New Comparison | Field-by-field diff between the previous approved quarter and the submitted values, with changed fields highlighted |
| 8 | Approval / Return Confirmation | Confirms the PMO's Approve or Return decision |
| 9 | Audit History | Full audit trail — global for PMO, own-project-only for Developer |
| 10 | Approved Data Export | CSV/JSON export of finalized approved snapshots only |

Additional read-only screen: **Q4-2026 Baseline (Simulated)** — visible once
Q3-2026 has been finalized, generated strictly from the finalized Q3-2026
snapshot.

## 4. Core user flows

### Developer quarterly update flow
1. Log in → land on Eagle Hills Project List, Q3-2026 selected by default.
2. Edit an existing Draft/Returned project, or Add New Project.
3. Save as Draft any number of times, or Submit for Review (full validation
   + confirmation dialog).
4. Submitted record becomes read-only; if returned, reviewer comments are
   shown prominently and the record becomes editable again.

### Tourism PMO review flow
1. Open the Review Queue, filter by developer/quarter/status, search by hotel
   name.
2. Open a Submitted record → Old vs New Comparison, with changed fields
   highlighted and new projects clearly labeled.
3. Approve (locks the record, records reviewer/date/version) or Return for
   Correction (mandatory comment, unlocks the record for the developer).
4. Once every active Q3-2026 record is Approved, Finalize Q3 2026 Quarter
   becomes available — creates one immutable snapshot and generates the
   simulated Q4-2026 baseline.
5. Export the finalized approved snapshot as CSV or JSON.

## 5. Out of scope for this prototype

See PROTOTYPE_LIMITATIONS.md and the constraints given in
PRODUCTION_HANDOVER.md — no production backend, database, real
authentication, warehouse connection, paid map API, or public registration
form.
