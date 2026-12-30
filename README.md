# Fleet Orbit — Web Client

*Every load, in its right orbit.*

Next.js App Router frontend for **Fleet Orbit**, a single-company vehicle and delivery management system for commercial logistics operations in Bangladesh. Features the **Orbit Navy / Signal Orange Control Room** design system, 5 role-based portals, and the bounded **OrbitAI Operations Hub** (EJP-14).

## Live Deployment & Companion Repository

- **Live Web App (Vercel):** https://fleet-orbit-client.vercel.app
- **Client Repository:** https://github.com/Saidulhimu/FleetOrbit-client
- **Backend API Server (Render):** https://github.com/Saidulhimu/FleetOrbit-server

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (strict, zero `any`)
- **Styling:** Tailwind CSS v4 with Orbit Navy (`#0B1B33`) & Signal Orange (`#C2410C`) tokens
- **Fonts:** Space Grotesk (headings), Inter (UI), JetBrains Mono (telemetry)
- **Data Fetching:** TanStack Query v5 (`refetchOnMount: true` for fresh post-mutation reads) + typed API client with automatic 401 refresh rotation
- **Maps & Charts:** React/Leaflet (client-only dynamic import with OpenStreetMap attribution), Recharts
- **Auth:** Email/password with HttpOnly cookie sessions + optional Google Sign-In (`NEXT_PUBLIC_GOOGLE_CLIENT_ID`)
- **Signature Component:** `OrbitRing` dual-ring capacity gauge (outer = weight, inner = volume)

## Role-Based Portals (5 Locked Roles)

| Portal | Key Routes & Capabilities |
|---|---|
| **Public** | `/`, `/about`, `/services`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/track`, `/track/[code]` |
| **Auth & Payment** | `/login`, `/register` (Customer-only, unified editorial layout + Google Sign-In), `/forgot-password`, `/reset-password`, `/invite/accept`, `/payment/success\|fail\|cancel` |
| **Admin** (`/admin/*`) | Executive Dashboard (KPI cards & Recharts breakdowns), Users, Staff Invitations (3-step no-password invite; additional `ADMIN` creation blocked), Roles Matrix, Pricing (BDT paisa), Shipments, Trips, Vehicles, Drivers, Maintenance, Payments, Refunds, Reports, Audit Logs, Settings, Profile |
| **Dispatcher** (`/dispatch/*`) | Dashboard, **3-Column Tabbed Dispatch Board** (queue search, `Available only` filter, capacity preview, **Find Suitable Vehicle** AI check), Shipments, Trips, Split-view **Live Fleet Map** (Live / Stale / Simulated), Exceptions, Profile |
| **Fleet Manager** (`/fleet/*`) | Dashboard (`Generate Brief` AI readiness check), Vehicles (BD fleet templates + cascading Make/Model dropdowns with custom fallback, quick lock), **Driver Licences** (dropdown of unlinked drivers + collision-free serial `BD-DL-YYYY-NNNN` suggestion), Maintenance (start/complete/explicit inspection release), Documents, Reports, Profile |
| **Driver** (`/driver/*`, mobile-first) | Dashboard (shows Vehicle Odometer only when actively assigned), Today, Active Trip (sticky Odometer Reference, shipment status progression, GPS / labelled `SIMULATED` Haversine Demo Ping), Trips, Delivery Proof (**Confirm OTP**, optional photo/signature, side-by-side Order & Recipient Details), Report Issue, History, Notifications, Profile |
| **Customer** (`/customer/*`) | Dashboard, Book Shipment Wizard (server BDT quote + COD/Online), My Shipments, Privacy-Safe Last-Mile Tracking (**Delivery Summary** AI check), Payments, Invoices/e-POD, Support, Profile |

Shared across all 5 roles: grouped slim-scroll sidebar navigation (`ROLE_NAVIGATION_GROUPS`), top-right notification bell, and upgraded **My Profile** page (avatar summary, account details, password change with confirm-password live match validation and show/hide toggles).

## Bounded AI Agents — OrbitAI Operations Hub (EJP-14)

The client provides a lightweight **OrbitAI** drawer (`Tools` / `Chat` tabs) and contextual action buttons directly inside the relevant dashboards. All AI execution happens on the backend API server; **zero AI API keys are exposed in the browser**.

```mermaid
flowchart LR
  UI["Role Dashboard Button / OrbitAI Drawer"] --> Proxy["Next.js /api/v1 Rewrite Proxy"]
  Proxy --> API["FleetOrbit-server Auth + Quota + Read Tool"]
  API --> GW["Server AI Gateway (Gemini / OpenRouter / Groq / NVIDIA / Ollama)"]
  GW --> Val["Zod + Evidence Allowlist Validator"]
  Val --> Card["UI Result Card with [E1..En] Evidence Chips"]
```

- **Check load fit** (`DISPATCHER`, `ADMIN`): Ranked vehicle/driver match based on integer kg/L remaining capacity; clicking **Apply top match** pre-fills the Dispatch Board before the human confirms the existing transactional **Assign Trip** action.
- **Maintenance & readiness** (`FLEET_MANAGER`, `ADMIN`): Prioritized internal checklist of overdue services, missing vehicle fields, open maintenance, licence alerts, open exceptions, and stale shipments (>24h). Never certifies roadworthiness or safety.
- **Delivery summary** (`CUSTOMER`, owner only): Concise timeline and POD presence summary from recorded shipment events without fabricated ETAs.
- **Honest states:** Clearly displays `Live` (provider/model) or `Verified Fallback` (`AI unavailable — verified data`), clickable `[E1..En]` evidence chips, expandable full fact list, and friendly session-expired handling.

## Database Design

Managed by the companion backend (`FleetOrbit-server`) using **PostgreSQL (Neon) + Prisma ORM v6** (27 models):
- Integer grams (`weightG`, `maxWeightG`), integer millilitres (`volumeMl`, `maxVolumeMl`), integer metres (`estimatedDistM`), and `BigInt` BDT paisa (`pricePaisa`, serialized as strings).
- Partial unique indexes (`one_active_trip_per_vehicle`, `one_active_trip_per_driver`, `one_open_trip_per_shipment`) prevent double-assignment under concurrent dispatch requests.
- See the full Mermaid ER diagram in `FleetOrbit-server/README.md`.

## Synthetic Demo Login Credentials

These are **synthetic seed accounts** defined in `FleetOrbit-server/prisma/seed.ts` for local/demo evaluation only. Never use these credentials for real production administrators.

| Role | Email | Default Seed Password (local/demo) | Notes |
|---|---|---|---|
| **Admin** | `admin@fleetorbit.local` | `FleetOrbit#2026` | Full control center & staff invitations |
| **Dispatcher** | `dispatcher@fleetorbit.local` | `FleetOrbit#2026` | Dispatch board, Live Map & Load Fit agent |
| **Fleet Manager** | `fleet@fleetorbit.local` | `FleetOrbit#2026` | Vehicles, Driver Licences & Maintenance Brief |
| **Driver (Valid Licence)** | `driver1@fleetorbit.local` | `FleetOrbit#2026` | Kamrul Hasan — `HEAVY` licence |
| **Driver (Expired Demo)** | `driver2@fleetorbit.local` | `FleetOrbit#2026` | Rafiq Islam — expired licence workflow demo |
| **Customer** | `customer@fleetorbit.local` | `FleetOrbit#2026` | Ayesha Siddika — owns demo shipments |

*(When seeding in production, `SEED_DEMO_PASSWORD` must be explicitly configured on the server; `/login` also shows a `Dev Fill` helper strictly outside production.)*

## Environment Variables Reference

Configure these in `.env.local` for local development or in **Vercel Project Settings -> Environment Variables**. *(No `.env.example` file is committed in this repo by project preference; use the placeholder table below and never commit real secrets.)*

| Variable | Required | Example / Placeholder | Purpose |
|---|---|---|---|
| `API_PROXY_ORIGIN` | Yes (for proxy) | `http://localhost:5000` | Server-side rewrite target for `/api/v1/:path*` (set to your Render API URL on Vercel) |
| `NEXT_PUBLIC_APP_URL` | Optional | `http://localhost:3000` | Canonical web origin |
| `NEXT_PUBLIC_API_BASE_URL` | Optional | `/api/v1` | Same-origin API prefix routed through Next.js rewrite proxy |
| `NEXT_PUBLIC_MAP_TILE_URL` | Optional | `https://tile.openstreetmap.org/{z}/{x}/{y}.png` | Leaflet map tile URL |
| `NEXT_PUBLIC_MAP_ATTRIBUTION` | Optional | `&copy; OpenStreetMap contributors` | Map attribution text |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Optional | `your-google-client-id.apps.googleusercontent.com` | Enables Google Sign-In button when paired with server `GOOGLE_CLIENT_ID` |

## How to Run Locally

```bash
npm install
# Create .env.local using the Environment Variables Reference above
npm run dev
```

Ensure `FleetOrbit-server` is running on `http://localhost:5000` (or update `API_PROXY_ORIGIN`).

## Verification & Actual Test Results

Latest local verification on `main`:
- `npm run typecheck` — **PASS** (exit `0`, zero TypeScript errors)
- `npm run lint` — **PASS** (exit `0`, zero ESLint errors)
- Backend companion suite (`FleetOrbit-server`) — **29/29 Vitest tests PASS**, `typecheck` / `lint` / `format:check` / `build` PASS
- `npm run build` — Note: requires outbound access to `fonts.googleapis.com` for `next/font/google` (builds cleanly on Vercel; offline sandbox cannot fetch Google Fonts).

## Limitations & Notes

- **Single-company scope:** Built for one logistics operator with 5 fixed roles rather than multi-tenant SaaS.
- **Map & GPS:** Live tracking falls back to clearly labelled `SIMULATED` pings for desktop demos when browser geolocation is unavailable.
- **AI advisory boundary:** AI outputs assist explanation and prioritization using synthetic/pseudonymized facts only; all assignment, capacity, payment, and safety decisions remain enforced in backend code and require human action.
- **Font fetch during offline builds:** `next/font/google` requires network access during `next build`.
- **No `.env.example` committed:** Per repository preference, environment variable names and placeholders are documented in this README instead of a `.env.example` file.
