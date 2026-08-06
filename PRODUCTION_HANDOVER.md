# Production Handover — Hotel Pipeline Quarterly Update Portal

This document defines what moving from this prototype to a production system
requires, and who would own each part. It is written for the teams who would
plan that work — it is not something this prototype implements.

## Non-negotiable production requirements

- **Browser-only filtering is not production security.** This prototype's
  developer/PMO access control runs entirely in client-side JavaScript. In
  production, every authorization decision must be re-checked server-side on
  every request — the browser can never be the enforcement point.
- **Production authorization must be enforced on the server**, independent
  of and not trusting any client-supplied role, developer ID, or filter
  state.
- **Passwords must never be stored in source code.** This prototype's demo
  credentials live in a committed seed file for demonstration purposes only;
  no production credential of any kind may ever be committed to source
  control.
- **Production passwords must be hashed and securely managed** (e.g.
  bcrypt/argon2 with proper salting, managed secrets storage) — never
  plaintext, and never compared in client-side code.
- **Every account must map to a unique Developer ID**, assigned by IT during
  verified registration, never self-assigned.
- **MFA should be applied where required**, per the organisation's access
  policy for external-facing accounts handling business-sensitive pipeline
  data.
- **Approved records must enter staging before the warehouse** — no direct
  write path from the portal to the warehouse.
- **Data-quality and reconciliation checks are mandatory** between staging
  and warehouse load; a finalized quarter is not automatically "clean" data.
- **Master dropdown values must be centrally managed** (a real master-data
  service or governed reference table), replacing this prototype's static
  JSON seed files extracted from a spreadsheet.
- **All changes and approvals require an immutable audit trail** — this
  prototype's in-browser audit log demonstrates the shape of that
  requirement but is not itself durable or tamper-evident.
- **Architecture, cybersecurity, privacy, and data-governance approvals are
  required before production** — none of those reviews have occurred for
  this prototype.

## Ownership by function

### Tourism PMO
- Business owner of the portal and its outcomes.
- Owner of the quarterly review/approval cycle.
- Reviewer and approver of developer submissions.
- Owner of business acceptance testing (BAT) before any production release.

### Data & AI
- Production data model design (beyond this prototype's illustrative
  `HotelProject`/`QuarterlyUpdate`/`QuarterlySnapshot` shapes).
- Master-data design (District/Tourism Zone/City/Star/Hotel Type/etc.),
  replacing the workbook-derived static lists.
- Staging area design and implementation.
- Data-quality rule definition and reconciliation logic.
- Warehouse ingestion pipeline.
- Downstream dashboard/report integration.

### IT / Application Development
- Building and hosting the production application (this prototype is a
  design/behavior reference only, not a codebase to deploy as-is).
- Identity and access management integration (real auth provider, SSO/IdP
  as applicable).
- External-user (developer) onboarding tooling, per the WORKFLOW.md
  registration process.
- Ongoing support, backups, and release management.

### Information Security
- Review of all external-facing access paths before go-live.
- Cybersecurity assessment of the production application and its
  integrations.
- Design and enforcement of secure authentication (replacing this
  prototype's front-end-only demo login entirely).
- Vulnerability testing (SAST/DAST/penetration testing as appropriate).
- Logging and monitoring of authentication, authorization, and data-change
  events in production.

### Data Governance
- Data ownership assignment for every field in the production data model.
- Data stewardship processes for ongoing data quality.
- Data classification (this pipeline data may be commercially sensitive).
- Retention policy for quarterly submissions, approvals, and audit history.
- Data-quality accountability across the staging → warehouse pipeline.
- Master-list governance (who can add/change a District, Tourism Zone, etc.,
  and how that change propagates).
- Audit requirements — retention, tamper-evidence, and access to the audit
  trail itself.

## Suggested sequencing

1. Architecture, security, privacy, and governance reviews of the target
   production design (informed by this prototype's demonstrated screens and
   workflow).
2. Production data model, master-data service, and staging design (Data &
   AI, Data Governance).
3. Production application build with real auth/IAM and server-enforced
   authorization (IT, Information Security).
4. Registration process and IT onboarding tooling (IT, Tourism PMO).
5. Staging → data-quality/reconciliation → warehouse → dashboard pipeline
   (Data & AI).
6. Business acceptance testing (Tourism PMO) and security sign-off
   (Information Security) before go-live.
