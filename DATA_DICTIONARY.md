# Data Dictionary — Hotel Pipeline Quarterly Update Portal Prototype

All dropdown-governed fields source their options from the workbook's `List`
sheet, extracted at development time into
`app/src/data/seed/listOptions.ts`. No free text is permitted where a
governed dropdown exists.

## Property Information

| Field | Type | Source | Required | Notes |
|---|---|---|---|---|
| Hotel Name | Free text | — | Yes | |
| Owner Name | Read-only display | Logged-in developer's profile (`organisationName`) | Auto-set | Never an editable form field; cannot be submitted via the form |
| City | Dropdown | `List!D` (`listOptions.city`) | Yes | |
| District | Dropdown | `List!B` (`listOptions.district`, 215 options) | Yes | Preserves the source workbook's list order, including the known trailing "MASSNOUA ISLAND" entry |
| Tourism Zone | Dropdown | `List!C` (`listOptions.tourismZone`) | Yes | |

## Classification and Inventory

| Field | Type | Source | Required | Notes |
|---|---|---|---|---|
| Star Rating | Dropdown | `List!E` (`listOptions.star`) | Yes | Changing this auto-sets Hotel Type's default (see Business Rules) |
| Hotel Type | Dropdown | `List!F` (`listOptions.hotelType`) | Yes | Defaults from Star Rating; user may still change it |
| Number of Rooms | Number | — | Yes | Positive whole number only |

## Opening Timeline

| Field | Type | Source | Required | Notes |
|---|---|---|---|---|
| Opening Month | Dropdown | `List!G` (`listOptions.month`) | Yes | |
| Opening Quarter | Read-only, derived | Derived from Opening Month | Auto-set | Never directly editable |
| Opening Year | Dropdown | `List!I` (`listOptions.year`) | Yes | |

## Project Progress

| Field | Type | Source | Required | Notes |
|---|---|---|---|---|
| Project Stage | Dropdown | `List!J` (`listOptions.projectStage`) | Yes | |
| Project Status | Dropdown | `List!K` (`listOptions.projectStatus`) | Conditional | Forced to "Not Applicable" and locked when Project Stage = Cancelled |
| Project Completion | Dropdown (categorical) | `List!L` (`listOptions.projectCompletion`) | Conditional | Modeled as categorical values, not a calculation; workbook's numeric `1` is normalized to `100%`, `0` to `0%` |
| Cancellation Reason | Free text | — | Conditional | Mandatory when Project Stage = Cancelled; otherwise "Not Applicable" |
| Delay Reason | Free text | — | Conditional | Mandatory when Project Status = Delayed (and Stage ≠ Cancelled); hidden and cleared otherwise |

## Location

| Field | Type | Source | Required | Notes |
|---|---|---|---|---|
| Latitude | Number | — | Yes | Range -90 to 90 |
| Longitude | Number | — | Yes | Range -180 to 180 |
| Location Link | Read-only, derived | Derived Google Maps query URL from Latitude/Longitude | Auto-set | No Google Maps API key used; opens in a new tab |
| Plot Number | Free text | — | Yes | |
| Sector Details | Free text | — | Yes | |

## Developer Contact

| Field | Type | Source | Required | Notes |
|---|---|---|---|---|
| Developer Contact Number | Free text (pattern-validated) | — | Yes | Digits, spaces, brackets, `+`, `-` only; prefilled from developer profile, editable per project |

## Workflow / system fields (not directly editable)

| Field | Notes |
|---|---|
| Update Quarter | Set by the active update cycle; read-only in the form |
| Submission Status | `Draft` \| `Submitted` \| `ReturnedForCorrection` \| `Approved` |
| Is New Project | Set to true only for projects created via Add New Project in Q3-2026 |
| Version Number | Incremented on each approval |
| Submitted By / Submitted Date | Set automatically on Submit for Review |
| Reviewed By / Reviewed Date / Reviewer Comments | Set automatically on Approve/Return |
| Finalized By / Finalized Date | Set automatically when the quarter is finalized |
| Previous Approved Record | Links a Q3 record back to the Q2 record it was copied from |

## Source workbook mapping

Extraction source: `Hotel_Pipeline_Prototype_Data.xlsx.xlsx`, sheets `Read
Me`, `Eagle Hills Baseline`, `List`. See `scripts/extract_seed_data.py` for
the exact column-to-field mapping, including the corrected
longitude/latitude ordering (the workbook's "Location" cell stores
`longitude, latitude`, confirmed against the paired "Location Link"
column's `?q=<lat>,<lng>` format).
