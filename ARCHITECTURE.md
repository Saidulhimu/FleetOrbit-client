# FleetOrbit Client — Architecture Guide

This document describes the folder structure, layering conventions, state management, and deployment setup for `FleetOrbit-client` (Next.js App Router + React 19 + Tailwind CSS v4 + TanStack Query v5).

## Folder Structure

```text
src/
├── app/                      # Next.js App Router pages (route portals)
│   ├── (public pages)        # /, /about, /services, /pricing, /contact, /privacy, /terms, /track
│   ├── (auth & callbacks)    # /login, /register, /forgot-password, /reset-password, /invite/accept, /payment/*
│   ├── admin/                # ADMIN portal (full oversight)
│   ├── dispatch/             # DISPATCHER portal (board, trips, live map, exceptions)
│   ├── fleet/                # FLEET_MANAGER portal (vehicles, drivers, maintenance, reports)
│   ├── driver/               # DRIVER mobile-first portal (trips, GPS, e-POD, licence renewal)
│   ├── customer/             # CUSTOMER portal (booking, shipments, tracking, payments, invoices)
│   ├── icon.png / apple-icon.png
│   └── globals.css           # Design tokens + GPU-composited animations
├── components/
│   ├── features/             # Reusable portal feature views shared across roles
│   ├── home/                 # Public landing sections (HeroCarousel, Industries, Hubs, OrbitRing)
│   ├── layout/               # AppShell (role-guarded sidebar/header) & PublicShell
│   ├── providers/            # AuthProvider & QueryProvider
│   └── ui/                   # Reusable primitives (Button, Card, Modal, Toast, MapPanel, OrbitRing, Motion)
├── config/
│   ├── env.ts                # Single source of truth for ALL public process.env reads
│   └── navigation.ts         # Role-scoped sidebar navigation definitions
├── hooks/                    # Reusable custom React hooks
├── lib/
│   ├── api-client.ts         # Typed fetch wrapper with automatic 401 refresh rotation
│   ├── errors.ts             # Shared getErrorMessage / getErrorCode helpers
│   ├── format.ts             # Integer-safe BDT paisa, gram, and millilitre formatters
│   ├── query-keys.ts         # Centralized TanStack Query key factory
│   └── utils.ts              # cn(), date formatting, role-safe returnTo validation
├── services/                 # Typed API service modules (separates network calls from UI)
│   ├── contact.service.ts
│   ├── drivers.service.ts
│   ├── maintenance.service.ts
│   ├── notifications.service.ts
│   ├── vehicles.service.ts
│   └── index.ts
└── types/
    ├── api.ts                # Response / error envelope DTOs
    └── domain.ts             # Shared domain enums, records, and role helpers
```

## Key Architectural Principles

1. **Environment Isolation:** All `process.env` reads live exclusively in `src/config/env.ts` (`publicEnv`).
2. **State & Cache Management:** Server state is managed via TanStack Query (`staleTime: 60s`, `gcTime: 10m`, `refetchOnMount: false`) with centralized keys in `src/lib/query-keys.ts`. Session cache is cleared automatically on logout (`queryClient.clear()`).
3. **API Service Layer:** Network requests are isolated inside `src/services/*.service.ts` so UI components stay clean, readable, and easy to refactor.
4. **Role Isolation (5 Locked Roles):** `ADMIN`, `DISPATCHER`, `FLEET_MANAGER`, `DRIVER`, and `CUSTOMER` portals are guarded by `AppShell` + role-safe `returnTo` validation (`isAllowedReturnPathForRole`) and independently enforced on the backend.
5. **Consistent Error Handling:** Components extract safe messages using `getErrorMessage(error, fallback)` from `src/lib/errors.ts`.
6. **Zero-Bloat Performance:** Pre-optimized WebP assets, lazy-mounted carousel slides, CSS/GPU-only animations (`prefers-reduced-motion` aware), and sticky full-height sidebar with `prefetch`.
7. **Deployment:** Deployed on **Vercel**; `/api/v1/*` rewrites proxy to `API_PROXY_ORIGIN` (Render server). Security headers are configured in `next.config.ts`.
