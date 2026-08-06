# Business Rules — Hotel Pipeline Quarterly Update Portal Prototype

## Ownership and Owner Name

- Owner Name is always populated from the logged-in developer's profile and
  is rendered as a disabled, read-only field. The project form's data type
  (`ProjectFormValues`) has no `ownerName` property at all, so it cannot be
  submitted or overwritten through the form regardless of browser input
  manipulation.

## Update Quarter

- Update Quarter is set by the active update cycle (`Q3-2026`) and rendered
  read-only in the form. It is never a user-editable field.

## Dropdown governance

- Every field with a governed dropdown (City, District, Tourism Zone, Star
  Rating, Hotel Type, Opening Month, Opening Year, Project Stage, Project
  Status, Project Completion) only accepts values from the workbook's `List`
  sheet. No free text is accepted where a dropdown exists.

## Star Rating → Hotel Type default

- `1 Star`–`5 Star` → defaults Hotel Type to `Hotel`.
- `Standard`, `Superior`, `Deluxe` → defaults Hotel Type to `Hotel Apartment`.
- `TBC` → defaults Hotel Type to `TBC`.
- This is a default only: changing Star Rating re-applies the default, but
  the developer may still change Hotel Type afterward to any other
  workbook-approved value.

## Opening Month → Opening Quarter

- Jan/Feb/Mar → Q1, Apr/May/Jun → Q2, Jul/Aug/Sep → Q3, Oct/Nov/Dec → Q4,
  TBC → TBC.
- Opening Quarter is always derived and rendered read-only; it is never
  entered directly.

## Rooms

- Required. Must be a positive whole number: no zero, no negative numbers,
  no decimals, no letters.

## Project Stage = Cancelled

- Project Status and Project Completion are automatically set to
  "Not Applicable" and become read-only.
- Cancellation Reason becomes visible and mandatory.
- Delay Reason is hidden and cleared.

## Project Status = Delayed

- Delay Reason becomes visible and mandatory (unless Project Stage is
  Cancelled, which takes precedence).
- Changing Project Status away from Delayed while a Delay Reason exists
  prompts the developer to confirm before clearing it.

## "Not Applicable" normalization

- Every casing/spelling variant encountered ("not applicable", "Not
  applicable", etc.) is normalized to the single canonical display value
  "Not Applicable" wherever the application writes these fields.

## Project Completion

- Modeled as a categorical value (matching the workbook's dropdown list),
  never as a calculated percentage. The workbook's numeric `1` is treated as
  100% (its Excel-percentage meaning); numeric `0` is treated as `0%`.

## Location

- No Google Maps API key is used anywhere in the prototype.
- Location Link is always derived from Latitude/Longitude and rendered
  read-only, with an "Open in Google Maps" button that opens the derived
  link in a new tab.
- Latitude must be between -90 and 90; Longitude must be between -180 and
  180.

## Contact Number

- Prefilled from the developer's profile on new projects, but editable per
  project.
- Accepts only digits, spaces, brackets, `+`, and `-`.
- Sanitized demonstration values only — no real contact numbers are used
  anywhere in the prototype's seed data.

## Submission workflow (state machine)

```
Draft ──Submit for Review──▶ Submitted ──Approve──▶ Approved (locked)
  ▲                              │
  │                       Return for Correction
  │                     (comment mandatory)
  └──────ReturnedForCorrection◀──┘
```

- **Draft** / **ReturnedForCorrection**: editable by the developer.
- **Submitted** / **Approved**: read-only for the developer.
- Submitting validates all mandatory fields, shows a validation summary and
  inline field errors, and requires a final confirmation dialog before the
  status changes.
- Returning a record for correction requires non-empty reviewer comments;
  the record becomes unlocked and the comments are shown prominently to the
  developer.
- Approving a Submitted record sets it to Approved, locks it, increments its
  version number, and records the reviewer and review date. Only Submitted
  records can be approved.
- Approved records are permanently locked in this prototype — there is no
  "un-approve" action.

## New projects

- Can only be added to the active Q3-2026 update cycle.
- Get a stable Project ID and Quarterly Record ID, Developer ID and Owner
  Name from the logged-in developer, `isNewProject = true`, and start as
  Draft. They flow through the exact same submit/review/approve lifecycle as
  existing projects, and are included in quarter finalization like any other
  active record.

## Quarterly baseline and versioning

- **Q2-2026**: the approved baseline, seeded from the workbook as already
  Approved and locked. Never mutated by any Q3+ activity.
- **Q3-2026**: the active update cycle, initialized as editable Draft copies
  of the Q2-2026 records (each linked back via `previousQuarterUpdateId`),
  plus any newly added projects.
- **Q3 Finalization** ("Finalize Q3 2026 Quarter", Tourism PMO only): only
  enabled when every active Q3-2026 record — existing and newly added — is
  Approved, with zero remaining Draft, Submitted, or Returned-for-Correction
  records. Finalizing deep-copies every approved record into one immutable
  `QuarterlySnapshot`, records who finalized it and when, and locks it
  permanently. A quarter can only be finalized once; a repeat attempt is
  rejected rather than overwriting the existing snapshot.
- **Q4-2026 (Simulated)**: a read-only baseline generated only from the
  finalized Q3-2026 snapshot (never from a partial approval set), shown on
  its own read-only screen. Generating it twice is a no-op — it is never
  duplicated or overwritten.

## Audit trail

- Every create, draft save, submission, approval, return, and quarter
  finalization/snapshot-generation event is recorded with actor, role,
  timestamp, status, version number, and (where applicable) reviewer
  comments and the specific changed fields.
- Tourism PMO can view the full cross-developer audit trail; a developer can
  only view the audit trail for their own projects.

## Export

- Only finalized, approved quarterly snapshot data can be exported (CSV or
  JSON). Draft, Submitted, or Returned records are never included in an
  export. Exports are local file downloads only — never connected to a data
  warehouse.

## Reset Prototype Data

- A Tourism-PMO-only action (never shown to developer accounts) that, after
  an explicit warning confirmation, clears all prototype `localStorage`
  state and rebuilds it fresh from the workbook seed data: the Q2-2026
  baseline, freshly-copied Q3-2026 drafts, and the two demo users. All
  developer-added projects, submissions, approvals, comments, and finalized
  snapshots created during the demo session are discarded.
