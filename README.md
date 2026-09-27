# CivicConnect — Kanpur Civic Operations

CivicConnect is a role-aware civic issue reporting and municipal operations dashboard for Kanpur, Uttar Pradesh. It is designed in the visual language of formal Indian public-service portals: tricolor accenting, high-contrast navy, serif civic headings, accessible status badges, and ward-level operating context.

## What is implemented

- **Three connected workspaces** behind one role switcher:
  - **Staff / admin:** operations overview, priority queue, live ward map, SLA watch.
  - **Citizen:** civic desk, my reports, explore issues, city heatmap.
  - **Government:** city command overview, ward comparison, all reports, announcements.
- **Interactive tRPC backend** for reports, upvotes, status changes, city analytics, announcements, and SOS acknowledgement.
- **Kanpur seed dataset** with reports distributed across Swaroop Nagar, Kakadeo, Govind Nagar, Civil Lines, Kidwai Nagar, Kalyanpur, Panki, and Chakeri.
- **Report creation flow** with category selection, description validation, locality field, geolocation capture, camera capture through `getUserMedia`, and mobile camera upload fallback.
- **Report detail drawer** with location, priority, votes, AI confidence, audit trail, and status actions.
- **Operational map surface** with clickable issue pins, priority colors, ward labels, and density cues.
- **Analytics** with Recharts trend, category mix, department performance, ward comparison, SLA escalation list, and trust metrics.
- **Safety SOS** action with live geolocation fallback to Kanpur city centre.
- **Auth-ready scaffold** via the existing Manus OAuth flow; the preview uses a safe demo workspace before sign-in.
- **Drizzle schema + migration** for users, departments, reports, votes, status logs, announcements, and SOS alerts.

## Architecture

```mermaid
flowchart LR
  UI[React + TypeScript + Tailwind] --> TRPC[tRPC procedures]
  TRPC --> AUTH[Manus OAuth / session cookie]
  TRPC --> DATA[Demo-backed civic data helpers]
  DATA -. ready for persistence .-> DB[(MySQL / TiDB via Drizzle)]
  UI --> MEDIA[Camera + Geolocation APIs]
  UI --> CHARTS[Recharts analytics]
```

## Run locally

```bash
pnpm install
pnpm dev
```

The WebDev preview uses the managed project runtime. Production builds are generated with:

```bash
pnpm check
pnpm test
pnpm build
```

## Database

The schema lives in `drizzle/schema.ts`. The generated migration is in `drizzle/0001_dark_the_order.sql` and has been applied to the project database. The current preview data helpers in `server/db.ts` keep interactions instantly usable without requiring demo inserts in the database; the Drizzle tables are ready for persistent CRUD wiring.

## Key API procedures

- `reports.list({ scope })`
- `reports.create({ category, description, ward, locality })`
- `reports.vote({ id })`
- `reports.updateStatus({ id, status, note })`
- `analytics.overview()`
- `announcements.list()`
- `sos.create({ latitude, longitude })`

## Validation

- `pnpm check` — passed
- `pnpm test` — passed: 2 files, 3 tests
- `pnpm build` — passed
- tRPC smoke test — `reports.list` returned seeded Kanpur data
- Desktop and mobile preview screenshots captured and reviewed
