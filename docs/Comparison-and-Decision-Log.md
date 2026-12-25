# Comparison & Reconciled Decision Log

## 1. Executive comparison

The newly supplied `fleet_orbit_complete_documentation.md` is the stronger technical foundation. It narrows the business model to one logistics company, specifies concrete business rules, database constraints, capacity locking, SSLCommerz IPN verification, e-POD OTP controls, a GPS simulator, an AI proposal model, and a practical demo script.

The earlier Fleet Orbit documentation pack is stronger as a broad requirements and delivery reference. It contains more extensive SRS coverage, route-by-route UI inventory, responsive UX guidance, security considerations, testing strategy, deployment runbooks, and open business questions.

The second supplied file, `fleet_orbit_agent_rules.md`, is not a product specification. It is a coding-agent operating contract. It should be retained as a separate file and corrected to point to the final source-of-truth path and exact section names.

## 2. Comparative assessment

| Area | New supplied project MD | Earlier documentation pack | Final decision |
|---|---|---|---|
| Business model | Explicit single-company fleet | Broad logistics platform | Use single-company v1; defer multi-tenancy |
| Roles | Strong ownership and cannot-do rules | More detailed role dashboards | Merge both |
| Dispatch | Concrete board and assignment flow | Strong page inventory and workflow | Merge, make dispatch the core vertical slice |
| Capacity | Weight/volume, SQL row lock, exact tests | Segment-by-segment load profile | MVP uses conservative total-load sum; ordered stops are stored; segment-level optimization is later |
| Concurrency | Partial unique indexes and row locks | General transaction guidance | Use DB constraints + transactional locking + race tests |
| POD | Hashed OTP, attempt cap, photo/signature, PDF | More general verification and evidence storage | Use new design, add private storage and audited exception path |
| GPS | Leaflet/OSRM, browser limitation, simulator | Privacy and stale-location states | Merge; clearly label simulated vs live and protect location privacy |
| Payment | SSLCommerz validation/IPN/idempotency | Payment lifecycle and refunds | Use SSLCommerz sandbox in v1; formalize COD and refund states |
| AI | Gemini function calling and proposal/confirm | AI governance and scope | Use deterministic tools; AI proposes, human confirms |
| UI/UX | Orbit Ring and strong visual identity | More detailed page-level UX | Use Orbit Ring + full page inventory + accessibility rules |
| MVP plan | Specific sprint order | P0/P1/P2 traceability | Use a two-gate MVP plus P1/P2 roadmap |
| Agent protocol | Strict plan-first vertical slices | General Antigravity guidance | Retain and correct agent rules |

## 3. Important corrections made in v3

### 3.1 MVP scope is split into two gates

The supplied document calls a large feature set the MVP, including payment, GPS, e-POD, reporting and AI. That can become too much to implement before the core dispatch engine is stable.

Final plan:

- **Gate A — Operational MVP:** authentication/RBAC, vehicles, drivers, shipment booking, quote, trip, assignment, weight/volume capacity protection, active-trip uniqueness, driver status workflow, maintenance lock, role dashboards and core reports.
- **Gate B — Portfolio-complete MVP:** privacy-safe map tracking with an explicitly labelled simulator fallback, e-POD, PDF receipt, SSLCommerz sandbox/COD state handling, and AI read/proposal/confirm workflow.
- **Phase 2:** email/SMS queue, richer audit viewer, CSV exports, expanded Playwright suite, OAuth, background GPS/native app, route optimization, multi-company tenancy and payroll.

The mentor's suggested payment gateway and AI are retained in the target portfolio release; they are deferred until Gate A works.

### 3.2 Core schema is expanded beyond an arbitrary count of ten

The supplied file calls the schema “10 Core Tables” but describes refresh-token rotation and admin-managed pricing rates without including those tables in the core list. It also describes trip stops and assignment history without fully modelling them.

The final schema is based on domain completeness, not a fixed table count. It explicitly includes refresh-token/session records, pricing rates, trip stops, assignment history, tracking events and separate status-history entities where required.

### 3.3 Shipment and Trip status history are separated

A single `StatusEvent` with only `shipmentId` cannot correctly record Trip transitions. v3 uses `ShipmentStatusEvent` and `TripStatusEvent` (or an equivalent properly constrained event model).

### 3.4 Multi-stop load logic is made intentionally conservative in v1

The first release stores ordered stops but calculates capacity using the sum of every shipment assigned to the trip. This can reject a route that would be feasible after an earlier delivery, but it is safe and easy to reason about. Segment-by-segment load profiles may be added after the core workflow is tested.

### 3.5 Units and money are made precise

- Weight is an integer number of grams.
- Volume is an integer number of millilitres (or cubic centimetres, 1:1), not a rounded floating-point litre value.
- Money is integer paisa. Use PostgreSQL `BIGINT`/Prisma `BigInt` where the expected range requires it; serialize BigInt values as strings in JSON DTOs.
- Never use floating-point values for equality checks or capacity limits.

### 3.6 COD is not treated as immediately paid

A COD booking may be confirmed before the cash is collected. Its payment state remains `COD_DUE` until the authorized collection/settlement workflow records the cash as collected. Do not mark COD as `PAID` merely because the customer selected COD.

### 3.7 POD override is a controlled exception, not a bypass

Standard delivery requires verified OTP plus photo or signature. An exception must be a separate, explicitly authorized override with a mandatory reason, evidence/context, actor and immutable audit event. A generic dispatcher action must not silently bypass the normal proof requirement.

### 3.8 Agent instructions are corrected

- Source of truth is exactly `docs/FleetOrbit-Documentation.md`.
- Agent rules reference real section IDs, not the incorrect “Section 15”.
- Plan-first approval is required for meaningful changes.
- Vertical slices include schema/migration, validation, service, route/controller, UI and tests.
- No migration rewrite, database reset, fabricated statistics, `any`, or silent catches.

## 4. Design decisions adopted

| ID | Decision | Status |
|---|---|---|
| D-01 | Single logistics company in v1 | Adopted for v1; confirm with mentor |
| D-02 | Two separate Git repositories (`FleetOrbit-client` and `FleetOrbit-server`) with synchronized DTO/API contracts | Confirmed by project owner (overrides earlier monorepo recommendation) |
| D-03 | Next.js App Router + Express + TypeScript + PostgreSQL + Prisma | Recommended locked baseline |
| D-04 | A Trip may contain multiple Shipments | Recommended; confirm |
| D-05 | A Shipment can have only one active Trip association | Adopted safety rule |
| D-06 | Both weight and volume limits are enforced | Adopted proposed rule; mentor explicitly mandated only carrying capacity generally |
| D-07 | Customer self-registration only; staff provisioned by Admin | Adopted security policy |
| D-08 | Driver accepts/declines an assignment before starting | Recommended; confirm |
| D-09 | Browser GPS is foreground/best-effort; simulator is demo-only | Adopted technical limitation |
| D-10 | Public tracking shows limited status only; precise location requires ownership/auth and the permitted stage | Adopted privacy rule |
| D-11 | Payment uses SSLCommerz sandbox for Bangladesh-oriented demo; provider adapter keeps future alternatives open | Recommended; confirm account availability |
| D-12 | AI is read-only/advisory plus proposal; no direct autonomous mutation | Adopted safety boundary |
| D-13 | Conservative whole-trip load sum in v1; segment load optimization deferred | Adopted MVP simplification |
| D-14 | Manual stop order in v1; automated TSP/route optimization out of scope | Adopted scope limit |
| D-15 | Primary currency is `BDT` (stored as integer paisa; serialized as string when `BigInt` in JSON DTOs) | Confirmed by project owner |
| D-16 | Database is Neon PostgreSQL with Prisma ORM (pooled `DATABASE_URL` for runtime, direct `DIRECT_URL` for migrations) | Confirmed for Vercel/cloud deployment compatibility and concurrency locking |

## 5. Mentor questions that must be confirmed

1. Is Fleet Orbit strictly for one logistics company, or does the mentor expect multiple companies/branches?
2. Can a Trip carry multiple Shipments? Can a Shipment ever be split over multiple Trips?
3. Is volume capacity expected in addition to weight capacity?
4. Are there hubs/depots, or are pickup/drop-off addresses arbitrary customer locations?
5. Who confirms a booking: automatic after payment/COD selection, Dispatcher, or Admin?
6. Is COD required, and who confirms cash collection?
7. Which payment gateway and merchant account are available for testing?
8. What is the required pricing basis: zone, distance, weight, volume, service type, or manual quote?
9. Is OTP mandatory, and is photo or signature also mandatory?
10. Is customer-visible GPS required, or is map-based status/last location sufficient for the assessment?
11. Is browser/PWA Driver UI acceptable, or is a native app expected?
12. Are fuel, route tolls, driver shifts, working-hour limits or payroll in scope?

Until confirmed, the adopted v1 assumptions in the master document should be used consistently and identified as assumptions.
