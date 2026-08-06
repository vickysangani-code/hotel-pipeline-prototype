# Prototype Limitations

This is a **sanitized front-end demonstration prototype**. It is not
production software. The following limitations are intentional and known.

## Authentication

- Login is a **front-end simulation only**, checked against a static seed
  file (`app/src/data/seed/users.ts`) with **plaintext passwords**. This is
  **not suitable for production** under any circumstances.
- There is no server-side session, no token expiry, no password hashing, no
  multi-factor authentication, and no rate limiting on login attempts.
- Anyone with browser developer tools can read the demo credentials directly
  out of the shipped JavaScript bundle.

## Authorization

- Ownership checks (a developer can only open their own projects) are
  enforced in the browser application layer only, not by any server. This is
  sufficient to demonstrate the intended access-control behavior in a
  prototype, but it is **not a security boundary** — see
  PRODUCTION_HANDOVER.md.

## Persistence

- All application state lives in the browser's `localStorage`. It is
  per-browser, per-device, not backed up, not synchronized across users or
  devices, and can be cleared by normal browser data-clearing actions
  (outside of the prototype's own "Reset Prototype Data" control).
- There is no real database, no concurrent-user conflict handling, and no
  optimistic-locking or merge behavior if the same browser storage were
  hypothetically shared by two users.

## Data scope

- Only one developer (Eagle Hills, `DEV-EAGLE-HILLS-001`) and six sanitized
  hotel projects are seeded. Filters and selectors that reference "all
  developers" (e.g., in the PMO Review Queue) are built generically but only
  ever show this one seeded developer in the live prototype.
- A second-developer test record exists only inside the automated test
  suite (for access-control verification) and is never seeded into or
  visible in the running application.

## Simulated Q4-2026 baseline

- The Q4-2026 baseline is a **read-only demonstration** of quarterly
  roll-forward, generated on demand once Q3-2026 is finalized. It is not a
  new editable quarter cycle in this prototype — extending the workflow to a
  real Q4-2026 editable cycle would be a follow-on iteration.

## Integrations

- No connection to any DCT system, data warehouse, or other production
  system of any kind.
- No paid Google Maps API — location links are plain `maps.google.com` query
  URLs with no API key, and there is no interactive embedded map.
- Export (CSV/JSON) produces local file downloads only.

## Registration

- There is no working, public developer-registration form anywhere in this
  prototype. The production registration process is documented only, in
  WORKFLOW.md.

## Other

- No email notifications, no offline support, no accessibility audit beyond
  basic semantic HTML/labels, and no internationalization.
- Contact numbers, plot numbers, sector names, coordinates, and hotel names
  throughout the prototype are fictional sanitized values inherited from the
  source workbook — none reference real hotels, people, or locations.
