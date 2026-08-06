# Hotel Pipeline Quarterly Update Portal — Prototype

> **PROTOTYPE ENVIRONMENT — SANITIZED DEMO DATA ONLY.** This is a front-end
> demonstration prototype. It is not connected to any production system,
> data warehouse, or DCT system, and its authentication is a front-end
> simulation only. See [PROTOTYPE_LIMITATIONS.md](PROTOTYPE_LIMITATIONS.md).

A working prototype for a quarterly hotel development pipeline reporting
portal: developers submit quarterly updates on their hotel projects, and a
Tourism PMO reviewer approves, returns, or finalizes each quarter.

## Source data

All application data is extracted, at development time, from the sanitized
workbook `Hotel_Pipeline_Prototype_Data.xlsx.xlsx` in the repository root
(`Read Me`, `Eagle Hills Baseline`, and `List` sheets). The workbook is never
modified and the running browser application never opens it — see
`scripts/extract_seed_data.py` and `app/src/data/seed/`.

## Demo accounts

| Role | Username | Password |
|---|---|---|
| Developer (Eagle Hills, `DEV-EAGLE-HILLS-001`) | `eaglehills.demo` | `Demo@123` |
| Tourism PMO Admin | `tourismpmo.demo` | `Admin@123` |

This login is a **front-end simulation for demonstration purposes only** and
is **not suitable for production use** — see PROTOTYPE_LIMITATIONS.md and
PRODUCTION_HANDOVER.md.

## Running the prototype

```bash
cd app
npm install
npm run dev        # start the dev server (http://localhost:5173)
npm test            # run the automated test suite (Vitest + React Testing Library)
npm run typecheck   # TypeScript project check
npm run build        # production build (dist/)
npm run preview      # preview the production build locally
```

If re-extracting data from the workbook after an update to the source file:

```bash
python3 scripts/extract_seed_data.py
```

This regenerates `app/src/data/seed/listOptions.ts` and
`app/src/data/seed/baselineQ2_2026.ts`. It never writes to the source
workbook.

## Documentation

- [PRODUCT_SPEC.md](PRODUCT_SPEC.md) — personas, screens, user flows
- [DATA_DICTIONARY.md](DATA_DICTIONARY.md) — every field, its source list, and its rules
- [BUSINESS_RULES.md](BUSINESS_RULES.md) — derivation, validation, and workflow rules
- [WORKFLOW.md](WORKFLOW.md) — proposed production registration and data flow
- [PROTOTYPE_LIMITATIONS.md](PROTOTYPE_LIMITATIONS.md) — what this prototype deliberately does not do
- [PRODUCTION_HANDOVER.md](PRODUCTION_HANDOVER.md) — what production readiness requires, and who owns what

## Technology

React + TypeScript + Vite + React Router, Context-based state management,
`localStorage` persistence, Vitest + React Testing Library. No backend, no
database, no real authentication, no paid external APIs, no warehouse
connection. See `app/package.json`.
