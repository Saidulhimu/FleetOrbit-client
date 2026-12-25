# Fleet Orbit — Web Client

*Every load, in its right orbit.*

Next.js App Router frontend for **Fleet Orbit**, a single-company vehicle and delivery management system featuring the **Orbit Navy / Signal Orange Control Room** design system.

## Tech Stack

- **Framework:** Next.js 15 (App Router) + React 19 + TypeScript (strict, zero `any`)
- **Styling:** Tailwind CSS v4 with Orbit Navy (`#0B1B33`) & Signal Orange (`#C2410C`) tokens
- **Fonts:** Space Grotesk (headings), Inter (UI), JetBrains Mono (telemetry)
- **Data Fetching:** TanStack Query v5 + typed API client with automatic 401 refresh rotation
- **Maps & Charts:** React/Leaflet (client-only dynamic import), Recharts
- **Signature Component:** `OrbitRing` dual-ring capacity gauge (outer = weight, inner = volume)

## Implemented Route Portals

- **Public:** `/`, `/about`, `/services`, `/pricing`, `/contact`, `/privacy`, `/terms`, `/track`, `/track/[code]`
- **Auth & Payment Returns:** `/login`, `/register` (Customer-only), `/forgot-password`, `/reset-password`, `/invite/accept`, `/payment/success|fail|cancel`
- **Admin (`/admin/*`):** Dashboard, Users, Staff Invitations, Roles Matrix, Pricing (BDT paisa), Shipments, Trips, Vehicles, Drivers, Maintenance, Payments, Refunds, Reports, Audit Logs, Settings, Profile
- **Dispatcher (`/dispatch/*`):** Dashboard, **3-Column Dispatch Board**, Shipments, Trips, Live Map (Live/Stale/Simulated), Exceptions, Profile
- **Fleet Manager (`/fleet/*`):** Dashboard, Vehicles (new/detail/quick lock), Drivers (new/detail), Maintenance (start/complete/inspection release), Documents, Reports, Profile
- **Driver (`/driver/*`, mobile-first):** Dashboard, Today, Active Trip (browser GPS + labelled `SIMULATED` demo ping), Trips, Delivery Proof (6-digit OTP + photo/signature key), Report Issue, History, Notifications, Profile
- **Customer (`/customer/*`):** Dashboard, Book Shipment Wizard (server BDT quote + COD/Online), My Shipments, Privacy-Safe Last-Mile Tracking, Payments, Invoices/e-POD, Support, Profile

## Companion Repository

- Backend API Server: `https://github.com/Saidulhimu/FleetOrbit-server`

## Local Setup

```bash
npm install
cp .env.example .env.local
# Ensure API_PROXY_ORIGIN points to your running FleetOrbit-server (default http://localhost:5000)
npm run dev
```

## Verification Scripts

- `npm run typecheck`
- `npm run lint`
- `npm run build`
