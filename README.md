# Fleet Orbit — Web Client

*Every load, in its right orbit.*

Frontend web application for **Fleet Orbit**, a full-stack single-company vehicle and delivery management system.

## Tech Stack

- **Framework:** Next.js (App Router) + TypeScript
- **Styling:** Tailwind CSS (Orbit Navy / Signal Orange control-room theme)
- **Fonts:** Space Grotesk, Inter, JetBrains Mono
- **UI & Forms:** shadcn/ui conventions, React Hook Form, Zod
- **Data Fetching:** TanStack Query
- **Maps & Charts:** React-Leaflet (client-only), Recharts (planned in Gate B)
- **Real-time:** Socket.IO Client (planned in Gate B)

## Documentation

- [FleetOrbit-Documentation.md](./docs/FleetOrbit-Documentation.md) — product and technical source of truth
- [Comparison-and-Decision-Log.md](./docs/Comparison-and-Decision-Log.md) — adopted decisions and open mentor questions
- [FleetOrbit-Agent-Rules.md](./docs/FleetOrbit-Agent-Rules.md) — engineering and agent rules

## Companion Repository

- Backend API Server: `https://github.com/Saidulhimu/FleetOrbit-server`

## Local Setup

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Scripts

- `npm run dev` — start local dev server
- `npm run typecheck` — TypeScript check (`tsc --noEmit`)
- `npm run lint` — ESLint check
- `npm run build` — production build
