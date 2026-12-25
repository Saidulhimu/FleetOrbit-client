# Fleet Orbit — Vehicle & Delivery Management System

**Project Documentation v3.0 — Merged, Reconciled & Antigravity Ready**  
**Tagline:** *Every load, in its right orbit.*  
**Product category:** Full-stack fleet and logistics operations platform  
**Primary business model:** One logistics company operating its own fleet  
**Primary source of truth for implementation:** This document  

> **Important:** This is a proposed implementation specification based on the mentor's short brief and the supplied alternative documentation. It is more detailed than the mentor brief. Items labelled **[MENTOR]** are explicitly present in the mentor's brief. Items labelled **[RECOMMENDED]** are design decisions proposed to make the product complete. Confirm the open questions in Section 22 with the mentor before treating assumptions as fixed requirements.

---

# 0. How to Read This Specification

## 0.1 Requirement labels

- **[MENTOR]** — explicitly stated by the mentor.
- **[RECOMMENDED]** — proposed engineering/product decision; use as the working baseline unless the mentor says otherwise.
- **[MVP-A]** — required for the first operationally correct release.
- **[MVP-B]** — required for the complete portfolio demonstration after MVP-A works.
- **[PHASE 2]** — valuable extension, deliberately deferred.
- **[OUT OF SCOPE v1]** — not part of the first version.

## 0.2 Source-of-truth hierarchy

1. Mentor-confirmed requirements and decisions.
2. This document, including its `BR-xx`, `FR-xx`, `NFR-xx`, API and acceptance specifications.
3. `docs/Comparison-and-Decision-Log.md` for the reasoning behind adopted assumptions.
4. `antigravity/FleetOrbit-Agent-Rules.md` for coding-agent behaviour.

If two requirements conflict, do not silently choose one. Record the conflict and ask the project owner/mentor to decide.

## 0.3 What “complete” means

A module is not complete because its page exists. It is complete only when its business rules, API, permissions, loading/empty/error states, persistence, and tests work together. Do not build placeholder dashboards with invented production data.

---

# 1. Executive Product Brief

## 1.1 Product vision

**Fleet Orbit** is a web-based vehicle and delivery management platform for a logistics company. It coordinates customer shipment bookings, dispatch planning, vehicle and driver availability, trip execution, tracking, delivery verification, vehicle maintenance and operational reporting.

It is not merely a CRUD dashboard. Its value comes from keeping connected operational data consistent and preventing common real-world failures such as overloading, double-booking, unauthorized data access, unverified deliveries and duplicate payment processing.

**Tagline:** *Every load, in its right orbit.*

## 1.2 Problem statement

Small and medium logistics teams often coordinate deliveries through spreadsheets, phone calls and messaging. This creates predictable problems:

| Problem | System response |
|---|---|
| A vehicle is overloaded or underused | Capacity-aware trip planning and load utilization indicators |
| A driver or vehicle is assigned twice | Transactional assignment checks and database uniqueness constraints |
| Dispatchers cannot see operational status | Central dispatch board and live/last-known fleet map |
| Customers repeatedly ask where a parcel is | Shipment timeline and privacy-safe tracking |
| Delivery disputes occur | OTP-based proof of delivery with photo/signature evidence |
| Vehicles become unavailable unexpectedly | Maintenance records, due alerts and maintenance locks |
| Management lacks reliable reports | Role-scoped analytics built from real database records |
| Staff have excessive access | Role-based authorization plus record ownership checks |

## 1.3 Business model and v1 boundary

**[RECOMMENDED] Single-company model:** one logistics company operates its own vehicles and employs/engages its own drivers. Customers create shipment requests; internal staff confirm, dispatch and deliver them.

The v1 product is **not** a multi-company SaaS, open driver marketplace, transport bidding platform or public vehicle rental marketplace. This boundary keeps the architecture achievable and the operational rules coherent.

## 1.4 Product objectives

1. Centralize vehicle, driver, shipment and trip records.
2. Let customers request shipments and monitor progress.
3. Let dispatchers build trips and assign eligible resources.
4. Prevent vehicle over-capacity and active resource double-booking at the server/database level.
5. Give drivers a focused mobile-first workflow.
6. Record verifiable proof of delivery.
7. Track vehicle maintenance and availability.
8. Provide accurate role-specific operational reports.
9. Integrate a payment gateway and an AI operations assistant in the portfolio-complete release.

## 1.5 Success criteria

- A customer can create a shipment, receive a server-calculated quote, and see its booking/payment state.
- A dispatcher can create a trip and assign eligible shipments, a vehicle and a driver.
- No concurrent request can make active trip load exceed the assigned vehicle's configured capacity.
- A driver and vehicle cannot be double-booked into two active trips.
- Shipment and trip status transitions follow controlled state machines.
- A customer cannot read another customer's shipment, payment, POD or invoice.
- A delivery cannot be marked complete through the normal path without the required POD verification.
- Tracking distinguishes real browser GPS from simulated demo movement and exposes no unnecessary driver/customer data.
- Dashboard values come from database queries/aggregations, not hardcoded constants.

---

# 2. Users, Roles and Organizational Model

There are five roles. Each role has a dedicated dashboard and a distinct operational responsibility.

## 2.1 Admin — system and business owner

**Primary responsibility:** manage access, staff onboarding, pricing configuration, financial oversight and company-wide reporting.

Admin can:
- View system-wide shipment, trip, vehicle, driver and customer information.
- Create/invite staff accounts for Dispatcher, Fleet Manager and Driver roles.
- Activate, suspend or deactivate accounts.
- Manage pricing rules and service settings.
- View payment transactions and execute permitted refunds.
- View all operational and financial reports.
- Review security/audit events and approved exception records.
- View all operational resources for oversight.

Admin should not directly edit immutable shipment/trip status history. If an exceptional correction is required, it must create a correction/override event with actor, reason and timestamp rather than rewrite history.

## 2.2 Dispatcher — shipment and trip operations controller

**Primary responsibility:** convert confirmed shipment requests into feasible trips and monitor their execution.

Dispatcher can:
- Review the unassigned shipment queue.
- Confirm/reject eligible shipment requests according to policy.
- Create draft trips and manually order stops.
- Add/remove eligible shipments to/from a draft/assignable trip.
- Select candidate vehicles and drivers.
- View capacity, licence, maintenance, schedule and availability checks.
- Assign a driver and vehicle after backend validation.
- Monitor driver acceptance, active trips, delayed shipments and exceptions.
- Re-plan undelivered shipments after a breakdown or failed delivery.

Dispatcher cannot:
- Change a vehicle's maximum payload/volume capacity.
- Edit driver licence facts or vehicle legal documents.
- Manage users/roles.
- Override capacity limits.
- Mark a shipment delivered without a valid proof workflow or authorized exception process.

## 2.3 Fleet Manager — asset and driver readiness owner

**Primary responsibility:** keep vehicles and drivers eligible for safe operations.

Fleet Manager can:
- Create/update/deactivate vehicle records.
- Maintain payload and cargo-volume specifications.
- Maintain vehicle registration, insurance and inspection documents.
- Create/update driver operational profiles and licence details.
- Track licence class and expiry.
- Schedule and record maintenance.
- Lock a vehicle that is under maintenance or unsafe.
- Release a vehicle after maintenance completion and inspection.
- View fleet utilization, downtime and maintenance reports.

Fleet Manager cannot:
- Create/dispatch trips.
- View customer payment methods, gateway secrets or financial transaction details beyond the minimum operational status needed.
- Change shipment prices or payment state.

## 2.4 Driver — field operations user

**Primary responsibility:** safely execute only the trips assigned to that driver.

Driver can:
- View own profile, assigned vehicle and assigned trip(s).
- Accept or decline a pending trip assignment with a reason.
- View ordered pickup/delivery stops and delivery instructions.
- Start/advance a trip through permitted transitions.
- Mark arrival, pickup and delivery attempt milestones.
- Share GPS while an active trip is running and browser permission is granted.
- Submit proof of delivery.
- Report delay, breakdown, accident or receiver-unavailable exceptions.
- View own trip and performance history.

Driver cannot:
- View other drivers' assignments or private customer/payment records.
- Change shipment pricing.
- Choose another vehicle or driver for a trip.
- Override capacity, licence or maintenance rules.
- Mark delivered without the required verification.

## 2.5 Customer — shipment service user

**Primary responsibility:** request transport and monitor their own shipments.

Customer can:
- Register and manage own profile.
- Create a shipment request with pickup/drop-off and package information.
- Obtain a server-calculated quote.
- Pay online or select COD where enabled.
- View/cancel/edit eligible own shipments before dispatch assignment.
- View own shipment timeline and permitted live tracking.
- View payment history and download own invoices/e-POD receipts.
- Create support requests/complaints where enabled.

Customer cannot:
- Choose a specific driver or vehicle.
- View internal dispatch notes, other customers' data, staff-only reports or driver personal data.
- Modify an authoritative quote, payment state or shipment status.

## 2.6 Staff account provisioning

**[RECOMMENDED]** Public registration creates Customer accounts only. Privileged staff accounts are provisioned by Admin.

Preferred flow: Admin creates an invitation with a short-lived, single-use activation token. Staff sets their own password on first use. If the mentor requires temporary passwords, they must expire, be stored only as a hash, and force `mustChangePassword = true` at first login. Never email a plaintext permanent password.

---

# 3. Product Scope and Release Strategy

The alternative documentation has an ambitious MVP that includes maps, OTP/POD, PDF, payment and AI. These are valuable, but implementing all integrations before core dispatch works creates delivery risk. Fleet Orbit therefore uses two MVP gates.

## 3.1 Gate A — Operational MVP (must become stable first)

- Authentication and five-role RBAC.
- Admin staff provisioning.
- Vehicle management.
- Driver profile and licence management.
- Shipment creation, review and server-side quote.
- Trip creation and shipment association.
- Driver/vehicle assignment.
- Weight and volume capacity guardrails.
- Active-trip uniqueness and concurrency protection.
- Driver accept/decline and trip status workflow.
- Maintenance lock and authorized release.
- Shipment/trip status history.
- Role-specific dashboards using real database data.
- Core operational reports.
- Basic notifications/in-app alerts for assignment and exceptions.

**Gate A exit condition:** core business flow and capacity/security tests pass. No maps/payment/AI work should be allowed to hide defects in this foundation.

## 3.2 Gate B — Portfolio-complete MVP

- Leaflet map with route display and GPS integration.
- Explicit GPS simulator for desktop demonstration only.
- Privacy-safe customer tracking.
- OTP + photo or signature proof of delivery.
- PDF invoice and e-POD receipt.
- SSLCommerz sandbox payment, IPN verification and idempotency.
- COD state handling if confirmed by mentor.
- OrbitAI assistant: role-scoped read tools and proposal cards with human confirmation.
- Polished empty/loading/error states and final demo dataset.

**Gate B exit condition:** end-to-end customer booking → dispatch → driver execution → verified delivery → receipt flow works in a repeatable demo.

## 3.3 Phase 2 — after portfolio-complete MVP

- Google OAuth for customers.
- Email/SMS notification queue and delivery retry UI.
- Full AuditLog search/filter UI.
- CSV/XLSX exports.
- Expanded Playwright E2E coverage and visual regression.
- Advanced stop-by-stop load optimization.
- Route optimization/vehicle routing heuristics.
- PWA enhancements and offline-safe queued non-final events.
- Native mobile driver app/background GPS.
- Multi-company tenancy, driver payroll, fuel management and advanced cost accounting (only if needed).

## 3.4 Out of scope for v1

- Native mobile applications.
- Continuous background GPS when the browser is closed or asleep.
- Automated Traveling Salesperson Problem (TSP) / full route optimization.
- Multi-company SaaS tenancy.
- Driver payroll and legal hours-of-service compliance.
- Full accounting/ERP replacement.

## 3.5 Honest demo limitation

A browser-based Driver interface can share GPS only while the page is open, the device/browser is awake and location permission is granted. A GPS simulator may be used for desktop demos, but the UI and event records must clearly mark it as `SIMULATED`. Never describe simulated movement as a real live vehicle.

---

# 4. Functional Requirements (SRS)

Requirement IDs are used to trace features to tests and implementation tasks.

## 4.1 Authentication and access

- **FR-AUTH-01 [MVP-A]:** Users can sign in and sign out securely.
- **FR-AUTH-02 [MVP-A]:** The system supports Admin, Dispatcher, Fleet Manager, Driver and Customer roles.
- **FR-AUTH-03 [MVP-A]:** Public registration creates Customer accounts only.
- **FR-AUTH-04 [MVP-A]:** Staff accounts are created/invited by Admin.
- **FR-AUTH-05 [MVP-A]:** Password reset uses an expiring, single-use token.
- **FR-AUTH-06 [MVP-A]:** Every protected API request authenticates the caller and checks permission.
- **FR-AUTH-07 [MVP-A]:** Resource ownership/assignment is checked independently of role.
- **FR-AUTH-08 [MVP-A]:** Suspended or inactive users cannot perform operational actions.
- **FR-AUTH-09 [MVP-A]:** Private routes remain authenticated after browser reload.
- **FR-AUTH-10 [MVP-A]:** Staff invitation requires first-login password setup/change.
- **FR-AUTH-11 [MVP-A]:** Refresh tokens rotate and are revocable; refresh/session records are stored securely.

## 4.2 Vehicle management

- **FR-VEH-01 [MVP-A]:** Fleet Manager/Admin can create, read, update and deactivate vehicles.
- **FR-VEH-02 [MVP-A]:** Vehicle stores registration number, type, make/model, payload capacity and configured cargo-volume capacity.
- **FR-VEH-03 [MVP-A]:** Vehicle stores operational state: ACTIVE, IN_MAINTENANCE or RETIRED.
- **FR-VEH-04 [MVP-A]:** Vehicle legal documents and expiry dates can be recorded.
- **FR-VEH-05 [MVP-A]:** Vehicle under maintenance/retired/inactive cannot be assigned.
- **FR-VEH-06 [MVP-A]:** Vehicle cannot be attached to two active trips.
- **FR-VEH-07 [MVP-A]:** Vehicle capacity change is blocked or requires explicit revalidation if active/draft trip loads would exceed the new capacity.
- **FR-VEH-08 [MVP-B]:** Vehicle details show maintenance history, trip history and utilization.
- **FR-VEH-09 [PHASE 2]:** Document expiry and maintenance reminders are delivered through queued notification channels.

## 4.3 Driver management

- **FR-DRV-01 [MVP-A]:** Fleet Manager/Admin creates and updates a DriverProfile linked to a User.
- **FR-DRV-02 [MVP-A]:** Driver profile stores licence number, class/type, expiry date and employment/active state.
- **FR-DRV-03 [MVP-A]:** Expired, suspended or vehicle-incompatible licence blocks assignment.
- **FR-DRV-04 [MVP-A]:** A driver cannot be on two active trips at once.
- **FR-DRV-05 [MVP-A]:** Driver sees only their own profile and assignments.
- **FR-DRV-06 [MVP-B]:** Driver can accept or decline an assignment with a reason.
- **FR-DRV-07 [MVP-B]:** Driver sees own trip history and permitted performance metrics.

## 4.4 Shipment booking and management

- **FR-SHP-01 [MVP-A]:** Customer creates a shipment with pickup/drop-off address and coordinates, receiver details and package data.
- **FR-SHP-02 [MVP-A]:** System generates a unique, non-sequential, hard-to-guess tracking code.
- **FR-SHP-03 [MVP-A]:** Shipment records customer ownership, declared weight, package count and volume/dimensions.
- **FR-SHP-04 [MVP-A]:** Server validates positive values, supported units and address completeness.
- **FR-SHP-05 [MVP-A]:** Customer can view only own shipment data.
- **FR-SHP-06 [MVP-A]:** Dispatcher reviews booking requests and advances/rejects them according to the state machine.
- **FR-SHP-07 [MVP-A]:** Every status transition creates immutable history.
- **FR-SHP-08 [MVP-A]:** Shipment may belong to at most one active Trip association.
- **FR-SHP-09 [MVP-A]:** Customer may edit/cancel only before the shipment is assigned, subject to payment/refund state.
- **FR-SHP-10 [MVP-A]:** Quote is calculated on the server from configured rates and a saved price snapshot.
- **FR-SHP-11 [MVP-B]:** Customer can view timeline and permitted tracking details.
- **FR-SHP-12 [MVP-B]:** Failed attempt/reschedule/return workflows are supported.

## 4.5 Trip and dispatch

- **FR-TRP-01 [MVP-A]:** Dispatcher/Admin can create a draft Trip.
- **FR-TRP-02 [MVP-A]:** A Trip can contain one or more Shipments through a junction table.
- **FR-TRP-03 [MVP-A]:** Trip supports ordered pickup/delivery stops.
- **FR-TRP-04 [MVP-A]:** For each Shipment, its pickup stop must precede its delivery stop.
- **FR-TRP-05 [MVP-A]:** Dispatcher assigns one eligible Vehicle and one eligible Driver to a Trip.
- **FR-TRP-06 [MVP-A]:** Backend revalidates every assignment condition inside the committing transaction.
- **FR-TRP-07 [MVP-A]:** Driver accepts or declines a pending assignment.
- **FR-TRP-08 [MVP-A]:** Decline/cancel releases resources and returns eligible Shipments to the unassigned queue.
- **FR-TRP-09 [MVP-A]:** Trip transitions use a centralized state machine.
- **FR-TRP-10 [MVP-A]:** One Driver and one Vehicle may each participate in at most one active Trip.
- **FR-TRP-11 [MVP-B]:** Dispatch Board displays unassigned shipments, resource eligibility and trip load.
- **FR-TRP-12 [MVP-B]:** System can recommend eligible vehicle/driver candidates with deterministic scoring.

## 4.6 Capacity and eligibility engine

- **FR-CAP-01 [MVP-A]:** Sum of active Trip Shipment weight must not exceed Vehicle payload capacity.
- **FR-CAP-02 [MVP-A]:** Sum of active Trip Shipment volume must not exceed configured Vehicle volume capacity.
- **FR-CAP-03 [MVP-A]:** Weight and volume are checked whenever a Shipment is added/removed, Vehicle changes or relevant capacity data changes.
- **FR-CAP-04 [MVP-A]:** Duplicate Shipment association and duplicate active resource assignment are rejected.
- **FR-CAP-05 [MVP-A]:** Vehicle must be active, operationally available, not under maintenance and eligible for the planned date/window.
- **FR-CAP-06 [MVP-A]:** Driver must be active/on duty/available, licence-valid and compatible with the Vehicle.
- **FR-CAP-07 [MVP-A]:** Capacity and resource checks use a concurrency-control strategy enforced by the database.
- **FR-CAP-08 [MVP-A]:** Backend returns a clear reason code for every rejected assignment.
- **FR-CAP-09 [MVP-A]:** Capacity is conservatively calculated as the sum of all active Shipments on the Trip, even if earlier deliveries would reduce the load later in the route.
- **FR-CAP-10 [PHASE 2]:** Segment-by-segment load profile is calculated after each ordered pickup/delivery stop.

## 4.7 Driver operations and tracking

- **FR-OPS-01 [MVP-A]:** Driver views own assigned Trip details and ordered stops.
- **FR-OPS-02 [MVP-A]:** Driver can update only permitted milestones for assigned active Trips.
- **FR-OPS-03 [MVP-A]:** Driver can report breakdown, accident, delay or receiver-unavailable exceptions.
- **FR-OPS-04 [MVP-B]:** Driver can share GPS during an active Trip after granting permission.
- **FR-OPS-05 [MVP-B]:** Location events include Trip, Driver, coordinates, timestamp, source and accuracy where available.
- **FR-OPS-06 [MVP-B]:** Customer tracking is ownership-scoped and reveals the vehicle marker only at the configured last-mile stage.
- **FR-OPS-07 [MVP-B]:** Stale/disconnected GPS is visibly marked; last known point is never labelled live.
- **FR-OPS-08 [MVP-B]:** GPS Simulator exists only for development/demo and always labels location data as simulated.

## 4.8 Proof of delivery

- **FR-POD-01 [MVP-B]:** Normal transition to DELIVERED requires verified receiver OTP and at least one photo or signature.
- **FR-POD-02 [MVP-B]:** POD stores receiver name, timestamp, Driver, Shipment, Trip, verification method and evidence references.
- **FR-POD-03 [MVP-B]:** OTP is six digits, generated securely, stored hashed, expires, supports resend and locks after five failed attempts.
- **FR-POD-04 [MVP-B]:** Evidence is private; authorized users access it through short-lived signed links.
- **FR-POD-05 [MVP-B]:** Authorized exception override requires reason, actor, supporting record and immutable audit event.
- **FR-POD-06 [MVP-B]:** Customer can download a PDF invoice/e-POD receipt after successful delivery and payment/settlement conditions are satisfied.

## 4.9 Maintenance

- **FR-MNT-01 [MVP-A]:** Fleet Manager/Admin creates and updates maintenance records.
- **FR-MNT-02 [MVP-A]:** Vehicle in active maintenance cannot be assigned to a new Trip.
- **FR-MNT-03 [MVP-A]:** Maintenance due is evaluated by date and odometer; whichever threshold is reached first triggers the due warning/lock policy.
- **FR-MNT-04 [MVP-A]:** Maintenance stores issue/type, service dates, due date/odometer, costs, notes and state.
- **FR-MNT-05 [MVP-A]:** Maintenance completion does not automatically make a Vehicle available; inspection and authorized release are required.
- **FR-MNT-06 [MVP-B]:** Vehicle odometer updates from verified Trip start/end readings and maintenance due is re-evaluated after Trip completion.
- **FR-MNT-07 [PHASE 2]:** Planned maintenance blocks overlapping future Trip schedules and triggers queued reminders.

## 4.10 Payment and invoice

- **FR-PAY-01 [MVP-B]:** Server calculates the authoritative quote and ignores/rejects client-submitted final prices.
- **FR-PAY-02 [MVP-B]:** Online payment uses SSLCommerz sandbox initially, behind a provider adapter.
- **FR-PAY-03 [MVP-B]:** Payment becomes PAID only after server-to-server verification.
- **FR-PAY-04 [MVP-B]:** Duplicate callbacks/IPNs are idempotent.
- **FR-PAY-05 [MVP-B]:** Payment status is separate from Shipment operational status.
- **FR-PAY-06 [MVP-B]:** Invoice uses a saved quote/rate/charge snapshot.
- **FR-PAY-07 [MVP-B]:** COD, if enabled, remains COD_DUE until collection is recorded; selecting COD does not mean payment is already received.
- **FR-PAY-08 [MVP-B]:** Refunds are recorded as separate transactions/events and never erase the original payment.
- **FR-PAY-09 [MVP-B]:** Payment callback/IPN endpoints do not require a user login cookie; provider verification is mandatory.

## 4.11 Reports, notifications and AI

- **FR-RPT-01 [MVP-A]:** Admin, Dispatcher and Fleet Manager see role-scoped reports based on real database data.
- **FR-RPT-02 [MVP-A]:** Reports support relevant date ranges and filters.
- **FR-RPT-03 [MVP-A]:** Revenue is shown only from verified successful payments/settlements; profit is not shown unless costs are recorded.
- **FR-NTF-01 [MVP-A]:** Critical in-app operational notifications are created for assignment, rejection, delay, breakdown and delivery events.
- **FR-NTF-02 [PHASE 2]:** Email/SMS delivery queue with retry and delivery status.
- **FR-AI-01 [MVP-B]:** OrbitAI answers role-scoped operational questions using approved backend tools.
- **FR-AI-02 [MVP-B]:** Dispatcher AI may recommend eligible resources and prepare a proposal card.
- **FR-AI-03 [MVP-B]:** AI cannot bypass permissions, compute authoritative prices/capacity, or mutate operational records without explicit human confirmation.
- **FR-AI-04 [MVP-B]:** AI tool calls are rate-limited and audited with minimal sensitive context.
- **FR-AI-05 [PHASE 2]:** Expanded predictive maintenance and ETA insights after sufficient historical data exists.

---

# 5. Non-Functional Requirements

| ID | Area | Requirement / target |
|---|---|---|
| NFR-SEC-01 | Security | HTTPS, secure cookie/session settings, server-side validation, RBAC, ownership checks, rate limits and secrets management |
| NFR-SEC-02 | Privacy | Minimize location and personal data exposure; public tracking must be privacy-safe |
| NFR-PERF-01 | Performance | Aim for P95 under 700 ms for ordinary internal API reads under the agreed demo/test load; provider calls excluded |
| NFR-AVAIL-01 | Availability | Portfolio target may be 99.5% monthly after monitoring/backups are configured; this is not a hosting guarantee |
| NFR-A11Y-01 | Accessibility | Aim for WCAG 2.1 AA: sufficient contrast, keyboard support, labels, focus states and status not shown by colour alone |
| NFR-RESP-01 | Responsiveness | Support 360px+ mobile, tablet, laptop and desktop |
| NFR-DATA-01 | Integrity | Foreign keys, unique constraints, appropriate indexes and transactions for critical operations |
| NFR-OBS-01 | Observability | Structured logs, request/correlation IDs, health/readiness endpoints and safe error reporting |
| NFR-MAINT-01 | Maintainability | Feature-based modules, typed DTOs, shared validation, migrations and documented service boundaries |
| NFR-TEST-01 | Quality | Business-critical rules must have automated unit/integration tests; critical cross-role workflow has E2E coverage |
| NFR-REC-01 | Recovery | Automated database backups and a documented restore process before production use |

---

# 6. Routes, Navigation and Access Control

## 6.1 Public routes

| Route | Page | Access / rule |
|---|---|---|
| `/` | Landing page | Public |
| `/about` | About | Public |
| `/services` | Service overview | Public; only show configured services |
| `/pricing` | Pricing explanation | Public; values must match configured pricing policy |
| `/contact` | Contact | Public |
| `/track` | Tracking lookup | Public, rate limited |
| `/track/[code]` | Public tracking result | Opaque tracking code; status-only or generalized data |
| `/login` | Login | Guest; authenticated user redirected to role home |
| `/register` | Customer registration | Guest; Customer role only |
| `/forgot-password` | Password recovery | Guest; avoid account enumeration |
| `/reset-password` | Reset password | Guest with valid one-time token |
| `/invite/accept` | Staff invitation | Valid short-lived invite token |
| `/payment/success` | Payment return page | Public display only; never authoritative proof of payment |
| `/payment/fail` | Payment failure return | Public display only |
| `/payment/cancel` | Payment cancellation return | Public display only |
| `/privacy` | Privacy policy | Public |
| `/terms` | Terms | Public |

## 6.2 Admin private routes

```text
/admin
/admin/dashboard
/admin/users
/admin/users/[id]
/admin/staff-invitations
/admin/roles-permissions
/admin/pricing
/admin/shipments
/admin/shipments/[id]
/admin/trips
/admin/trips/[id]
/admin/vehicles
/admin/drivers
/admin/maintenance
/admin/payments
/admin/refunds
/admin/reports
/admin/audit-logs
/admin/settings
/admin/profile
```

## 6.3 Dispatcher private routes

```text
/dispatch
/dispatch/dashboard
/dispatch/shipments
/dispatch/shipments/[id]
/dispatch/dispatch-board
/dispatch/trips
/dispatch/trips/[id]
/dispatch/live-map
/dispatch/exceptions
/dispatch/profile
```

## 6.4 Fleet Manager private routes

```text
/fleet
/fleet/dashboard
/fleet/vehicles
/fleet/vehicles/new
/fleet/vehicles/[id]
/fleet/drivers
/fleet/drivers/new
/fleet/drivers/[id]
/fleet/maintenance
/fleet/maintenance/[id]
/fleet/documents
/fleet/reports
/fleet/profile
```

## 6.5 Driver private routes

```text
/driver
/driver/dashboard
/driver/today
/driver/trips
/driver/trips/[id]
/driver/active-trip
/driver/delivery-proof
/driver/report-issue
/driver/history
/driver/notifications
/driver/profile
```

## 6.6 Customer private routes

```text
/customer
/customer/dashboard
/customer/book-shipment
/customer/shipments
/customer/shipments/[id]
/customer/tracking/[shipmentId]
/customer/payments
/customer/invoices
/customer/support
/customer/profile
```

## 6.7 Redirect and denial rules

- Guest opening a private page is redirected to login with a safe internal `returnTo` path.
- After login, return to the intended route only if it is safe and the user's role/ownership permits it; otherwise go to the role home.
- Authenticated user opening `/login` or `/register` goes to role home.
- Wrong role receives a real `403` view/API response, not an infinite redirect loop.
- Customer A cannot access Customer B's Shipment by changing a URL or guessing an ID.
- Driver can access only own current/past assignments.
- Dispatcher can manage dispatch resources but cannot edit fleet master data.
- Frontend guards improve UX; API guards are the security boundary.

---

# 7. Core Operational Workflows

## 7.1 End-to-end shipment lifecycle

1. Customer signs in and starts a shipment booking wizard.
2. Customer provides pickup/drop-off, package count, weight, volume/dimensions and receiver information.
3. Server validates input and returns an expiring quote.
4. Customer accepts quote and selects online payment or COD if enabled.
5. Online payment is confirmed only after verified provider response/IPN. COD shipment becomes confirmed with payment still due.
6. A unique tracking code is issued after booking confirmation.
7. Dispatcher sees the shipment in the confirmed/unassigned queue.
8. Dispatcher creates a draft Trip and adds eligible shipments.
9. System validates weight, volume, vehicle state, driver state, licence, assignment conflicts and trip schedule.
10. Dispatcher confirms assignment; Driver receives an in-app event.
11. Driver accepts or declines the assignment.
12. Driver starts the Trip and performs ordered pickup/delivery milestones.
13. GPS location is shared when permitted; customer sees only the permitted tracking view.
14. At last-mile delivery, OTP is issued to the receiver/customer channel.
15. Driver submits OTP plus photo or signature.
16. Backend verifies evidence and marks Shipment delivered.
17. Customer receives access to invoice/e-POD receipt.
18. Once every Shipment on a Trip is closed as delivered/returned/cancelled according to policy, Trip completes and Vehicle availability is recalculated.
19. End odometer is recorded and maintenance thresholds are recalculated.

## 7.2 Shipment state machine

```mermaid
stateDiagram-v2
  [*] --> PENDING_PAYMENT
  PENDING_PAYMENT --> CONFIRMED: verified payment or accepted COD
  PENDING_PAYMENT --> CANCELLED: booking cancelled/expired
  CONFIRMED --> ASSIGNED: linked to an active Trip
  CONFIRMED --> CANCELLED: eligible cancellation
  ASSIGNED --> CONFIRMED: unassigned before pickup
  ASSIGNED --> PICKED_UP: pickup verified
  PICKED_UP --> IN_TRANSIT: trip departs pickup
  IN_TRANSIT --> OUT_FOR_DELIVERY: final delivery leg
  OUT_FOR_DELIVERY --> DELIVERED: valid POD
  OUT_FOR_DELIVERY --> FAILED_ATTEMPT: receiver unavailable/other reason
  FAILED_ATTEMPT --> CONFIRMED: dispatcher reschedules
  FAILED_ATTEMPT --> RETURNED: return authorized
  IN_TRANSIT --> ON_HOLD: exception approved
  ON_HOLD --> IN_TRANSIT: issue resolved
```

Additional terminal/exception states may include `CANCELLED`, `RETURNED` and `LOST/DAMAGED` only if the mentor confirms those operational needs. Do not add transitions ad hoc.

## 7.3 Trip state machine

```mermaid
stateDiagram-v2
  [*] --> DRAFT
  DRAFT --> ASSIGNED: resources and shipments validated
  DRAFT --> CANCELLED
  ASSIGNED --> ACCEPTED: driver accepts
  ASSIGNED --> DRAFT: driver declines; release assignment
  ASSIGNED --> CANCELLED: dispatcher cancels before start
  ACCEPTED --> IN_PROGRESS: driver starts
  ACCEPTED --> DRAFT: authorized reassignment before start
  IN_PROGRESS --> PAUSED: permitted operational exception
  PAUSED --> IN_PROGRESS: resume
  IN_PROGRESS --> COMPLETED: all shipments/required stops closed
  IN_PROGRESS --> FAILED: unrecoverable trip failure
```

A declined assignment should preserve the assignment history while releasing the Driver/Vehicle and returning eligible Shipments to the dispatch queue.

## 7.4 Payment state machine (separate from Shipment status)

Online payment:

```text
UNPAID → INITIATED → PENDING_VERIFICATION → PAID
                                      └────→ FAILED
PAID → REFUND_PENDING → REFUNDED / REFUND_FAILED
```

COD, if enabled:

```text
COD_DUE → COD_COLLECTED → COD_SETTLED
       └→ COD_CANCELLED (only if shipment cancellation policy permits)
```

Do not mark COD as paid when the customer merely selects COD. Collection and company settlement are distinct events.

## 7.5 Dispatch workflow

1. Dispatcher opens Unassigned Queue.
2. Dispatcher selects one or more confirmed Shipments.
3. System creates or opens a DRAFT Trip.
4. Dispatcher chooses ordered stops manually.
5. System validates that every Shipment has a pickup stop before its delivery stop.
6. Dispatcher requests eligible Vehicle/Driver candidates.
7. System returns candidates plus explicit pass/block reasons.
8. Dispatcher selects a candidate and confirms.
9. Backend starts a transaction, locks affected Trip and Vehicle rows in deterministic order, reloads current data, checks all rules and writes the assignment atomically.
10. Database unique indexes provide a final defence against double-booking.
11. Driver receives the assignment notification and accepts/declines.

## 7.6 Capacity simplification for v1

**[RECOMMENDED] Conservative whole-trip load:** add all active shipments on a Trip together and compare the total against Vehicle payload and volume capacity. This can reject a route that would be feasible after an early delivery, but it is safe, simple and deterministic.

The Trip still stores ordered stops for driver instructions and proof milestones. Stop-by-stop load recalculation and optimization are Phase 2. Do not advertise segment-level optimization in v1.

## 7.7 Multi-stop order rules

- Every Shipment has exactly one pickup stop and one delivery stop on a Trip while active.
- The pickup stop sequence must be lower than the delivery stop sequence.
- Stop order is manually selected by Dispatcher in v1.
- The same stop can serve multiple Shipments at one address where supported.
- A stop cannot be marked completed if required Shipment milestones at that stop are incomplete.
- A Shipment may not be attached to more than one active Trip.
- Removing a Shipment from a Trip before pickup releases the active association and returns it to CONFIRMED.

## 7.8 Driver breakdown workflow

1. Driver reports issue from the active Trip screen with type, description, optional photo and location.
2. Backend creates an exception/issue record and notifies Dispatcher/Fleet Manager.
3. If vehicle is unsafe, Fleet Manager or authorized process moves it to `IN_MAINTENANCE` / out-of-service.
4. Trip moves to `PAUSED` or another approved exception state.
5. Dispatcher identifies undelivered Shipments and creates a replacement Trip.
6. Capacity, Driver/Vehicle availability, licence and ownership are revalidated.
7. Original Trip and assignment history remain available for reporting.

## 7.9 Failed delivery and reschedule

- Driver selects an approved failure reason (receiver unavailable, address issue, access blocked, damaged package, etc.).
- Driver adds notes/evidence where appropriate.
- Shipment moves to `FAILED_ATTEMPT`, not `DELIVERED`.
- Dispatcher chooses reschedule, return-to-origin or escalation.
- A rescheduled Shipment returns to an eligible dispatch state and receives a new assignment history.
- Customer receives an honest timeline update.

## 7.10 Customer cancellation

Customer can cancel/edit only before assignment (`BR-11`). If online payment already succeeded, cancellation must invoke the refund policy; the Shipment must not be silently deleted. After assignment, Customer submits a cancellation request and Dispatcher/Admin handles it under policy.

---

# 8. Business Rules — Non-Negotiable Backend Rules

Business rules must be enforced in backend services and backed by database constraints where possible.

| ID | Rule |
|---|---|
| BR-01 | Sum of active Trip Shipment weights must be ≤ Vehicle maximum payload weight. |
| BR-02 | Sum of active Trip Shipment volumes must be ≤ Vehicle configured cargo volume. |
| BR-03 | BR-01/02 are rechecked whenever a Shipment is added/removed, the Vehicle changes, or Vehicle capacity changes. |
| BR-04 | A Driver can have at most one active Trip (`ASSIGNED`, `ACCEPTED`, `IN_PROGRESS`, `PAUSED`). |
| BR-05 | A Vehicle can have at most one active Trip (`ASSIGNED`, `ACCEPTED`, `IN_PROGRESS`, `PAUSED`). |
| BR-06 | A Shipment can have at most one open active Trip association. |
| BR-07 | Assignment is blocked if Vehicle is in maintenance/retired/inactive or if the Driver is inactive/off duty/unavailable. |
| BR-08 | Assignment is blocked for expired, suspended or vehicle-incompatible Driver licence. |
| BR-09 | All Shipment and Trip status changes pass through centralized transition services and create immutable status history atomically. |
| BR-10 | Normal `DELIVERED` transition requires verified OTP plus at least one photo or signature. |
| BR-11 | OTP is six digits, securely random, hashed at rest, expires, supports resend and locks after five incorrect attempts until reissued/authorized recovery. |
| BR-12 | Server computes final quote/price; client-submitted totals are never authoritative. |
| BR-13 | Customer may edit/cancel only before the Shipment becomes assigned; later requests require staff handling. |
| BR-14 | Weight/volume of an assigned Shipment is locked; Dispatcher must unassign before changing package data. |
| BR-15 | Payment callbacks/IPNs are idempotent and provider-verified; duplicate delivery must not double-apply state. |
| BR-16 | Maintenance due is triggered when either the configured due date or odometer threshold is reached first. |
| BR-17 | No role can access a resource without both permission and resource ownership/assignment scope. |
| BR-18 | Public tracking never reveals full addresses, receiver phone, driver phone, internal notes or unrelated Shipments. |
| BR-19 | A simulated GPS point is always stored/labelled with source `SIMULATED` and is never presented as real GPS. |
| BR-20 | AI is advisory; every proposed mutation requires human confirmation and a normal authorized backend operation. |
| BR-21 | Trip end odometer must be ≥ start odometer; Vehicle odometer cannot move backwards. |
| BR-22 | Vehicle capacity changes cannot invalidate active assignments. Reject or require a controlled re-planning workflow. |
| BR-23 | A Trip cannot complete until every required Shipment/Stop is closed according to the approved workflow. |
| BR-24 | Payment state and operational Shipment state are independent state machines. |
| BR-25 | Every privileged override (POD, cancellation after assignment, payment adjustment, maintenance release) records actor, reason, time and affected resource. |

## 8.1 Concurrency and database constraints

Use PostgreSQL transaction isolation and row locks for operations that change Trip load or resources.

**Partial unique indexes (custom SQL migration):**

```sql
CREATE UNIQUE INDEX one_active_trip_per_vehicle
ON "Trip"("vehicleId")
WHERE "vehicleId" IS NOT NULL
  AND status IN ('ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PAUSED');

CREATE UNIQUE INDEX one_active_trip_per_driver
ON "Trip"("driverId")
WHERE "driverId" IS NOT NULL
  AND status IN ('ASSIGNED', 'ACCEPTED', 'IN_PROGRESS', 'PAUSED');

CREATE UNIQUE INDEX one_open_trip_per_shipment
ON "TripShipment"("shipmentId")
WHERE "releasedAt" IS NULL;
```

Adapt table/enum names to the final Prisma migration. Prisma schema may not express partial indexes directly; add them in a reviewed SQL migration and preserve them in future migrations.

**Important locking detail:**
- When adding/removing shipments from one Trip, lock the Trip row first and re-read its active associations.
- When assigning/changing Vehicle, lock affected Trip and Vehicle rows in a deterministic order, then re-read active assignments.
- When changing Vehicle capacity, lock that Vehicle row, inspect active Trips and reject/replan if any load exceeds the proposed capacity.
- Use DB unique indexes as the final race-condition defence.
- Add parallel request tests.

## 8.2 Capacity algorithm (v1)

```ts
const totalWeightG = activeShipments.reduce((sum, s) => sum + s.weightG, 0);
const totalVolumeMl = activeShipments.reduce((sum, s) => sum + s.volumeMl, 0);

if (totalWeightG > vehicle.maxWeightG) {
  throw new AppError(422, "CAPACITY_WEIGHT_EXCEEDED", {
    currentWeightG: totalWeightG,
    maxWeightG: vehicle.maxWeightG,
    overflowWeightG: totalWeightG - vehicle.maxWeightG,
  });
}

if (totalVolumeMl > vehicle.maxVolumeMl) {
  throw new AppError(422, "CAPACITY_VOLUME_EXCEEDED", {
    currentVolumeMl: totalVolumeMl,
    maxVolumeMl: vehicle.maxVolumeMl,
    overflowVolumeMl: totalVolumeMl - vehicle.maxVolumeMl,
  });
}
```

This is illustrative pseudocode. The actual calculation must happen inside the transaction after current data has been reloaded and locked. Never trust totals submitted by the browser.

## 8.3 Active trip derivation

Do not store `ON_TRIP` as an independent editable state on Vehicle or DriverProfile. Derive active status from active Trip rows. Store only durable operational state such as `ACTIVE`, `IN_MAINTENANCE`, `RETIRED`, `ON_DUTY`, `OFF_DUTY`, `SUSPENDED`. This prevents state drift between Trip and resource records.

---

# 9. Pricing and Payment Rules

## 9.1 Quote input

- Pickup coordinates/address.
- Drop-off coordinates/address.
- Actual package weight in grams.
- Package volume in millilitres/cubic centimetres.
- Service type/priority, if configured.
- Rate version effective at quote time.

## 9.2 Provisional quote algorithm

The following is a deterministic initial pricing model, not a mentor-mandated formula. Admin must be able to configure the rates.

- `billableWeightG = max(actualWeightG, ceil(volumeMl / 5))` where the divisor expresses the initial dimensional-weight assumption of 5,000 ml per kg.
- `estimatedDistanceM = ceil(haversineDistanceM(pickup, dropoff) * 1.3)`.
- `totalPaisa = baseFeePaisa + ceil(estimatedDistanceM * perKmPaisa / 1000) + ceil(billableWeightG * perKgPaisa / 1000)`.

Use integer arithmetic and explicit rounding helpers. If using JavaScript `BigInt` for money, convert to strings in API responses because JSON does not serialize BigInt natively.

The `1.3` route multiplier is only a rough estimate. Label the result **Estimated delivery distance/quote**, and store the final accepted quote snapshot. It is not a real road-route distance and should not be represented as a guaranteed price if the company uses manual/zone-based pricing.

## 9.3 Price snapshot

On booking confirmation save:
- rate version/id;
- base fee;
- distance estimate and method;
- billable weight;
- per-km/per-kg rates;
- discounts/tax if applicable;
- currency (BDT unless mentor specifies otherwise);
- final amount in integer paisa;
- quote created/accepted time.

Future pricing changes must never rewrite historical Shipment totals.

## 9.4 SSLCommerz flow

1. Create a local Payment record with unique merchant transaction reference and expected amount.
2. Initiate SSLCommerz session from the backend.
3. Redirect Customer to the provider.
4. Handle success/fail/cancel browser returns for user feedback only.
5. Handle provider IPN/callback without requiring customer auth cookies.
6. Validate transaction with SSLCommerz server-to-server using the provider validation reference.
7. Check merchant transaction ID, amount, currency and expected Payment record.
8. Update Payment and Shipment payment state in one idempotent transaction.
9. Persist sanitized provider response metadata, not card data or unnecessary PII.
10. Issue final invoice/receipt after authoritative payment state is known.

A browser redirect alone must never mark Payment as PAID. Duplicate callback/IPN must return the existing result without creating a second payment effect.

## 9.5 COD policy

If COD is enabled:
- Shipment can become confirmed after COD selection according to booking policy.
- Payment state is `COD_DUE`, not `PAID`.
- The responsible actor records collection amount, time and method.
- If the Driver collects cash, this action may require a Driver collection receipt and Admin reconciliation.
- COD settlement is separate from shipment delivery state.

Confirm with the mentor whether COD is in scope and who records collection.

## 9.6 Refund policy

- Refund is a separate transaction/event linked to the original Payment.
- Only Admin/authorized finance role can request/approve refund in v1.
- Refund amount cannot exceed the captured/settled refundable balance.
- Provider refund result must be verified.
- Original payment and refund history remain immutable.

---

# 10. Database Architecture

## 10.1 Recommended stack

- PostgreSQL (managed Neon or equivalent).
- Prisma ORM.
- SQL migrations for partial unique indexes and advanced constraints.
- Foreign keys and indexes for resource ownership and active-state queries.

## 10.2 Data precision conventions

- Weight: integer grams (`weightG`, `maxWeightG`).
- Volume: integer millilitres (`volumeMl`, `maxVolumeMl`).
- Money: integer paisa (`amountPaisa`); use PostgreSQL BIGINT/Prisma BigInt where range requires it.
- Distance: integer metres where stored.
- Coordinates: numeric decimal or validated double precision; never use coordinates as authorization proof.
- Time: UTC `timestamptz`; display localized time in UI.
- IDs: UUID/CUID; public tracking code is separate, random and non-sequential.

Never use floating point for money or equality-based capacity checks.

## 10.3 Core tables/entities

The supplied document says “10 Core Tables”, but its own requirements also need refresh tokens, pricing rates, stops, assignment history and tracking events. Do not force the design into an arbitrary table count. The following entity set is the recommended baseline.

### 1. User

- `id`, `name`, `email` (unique), `passwordHash`, `phone`, `role`, `isActive`, `mustChangePassword`, `createdAt`, `updatedAt`.
- Customer is a User role; customer-specific profile fields can be added if needed.
- Do not store plaintext passwords or temporary credentials.

### 2. RefreshToken / Session

- `id`, `userId`, `tokenHash`, `familyId`, `expiresAt`, `revokedAt`, `rotatedFromId`, `createdAt`, `lastUsedAt`.
- Used for refresh rotation, logout, reuse detection and session revocation.

### 3. DriverProfile

- `id`, `userId` (unique FK), `licenceNo` (unique), `licenceClass`, `licenceExpiry`, `employmentStatus`, `dutyState`, `emergencyContact`, `createdAt`, `updatedAt`.
- Driver authentication identity remains in User.

### 4. Vehicle

- `id`, `regNo` (unique), `name`, `type`, `make`, `model`, `maxWeightG`, `maxVolumeMl`, `state`, `odometerKm`, `registrationExpiry`, `insuranceExpiry`, `createdAt`, `updatedAt`.
- Vehicle durable state: `ACTIVE`, `IN_MAINTENANCE`, `RETIRED`.
- Availability is derived using durable state, active Trip and schedule rules.

### 5. Shipment

- `id`, `trackingCode` (unique), `customerId`, pickup/drop-off address snapshots and coordinates, receiver fields, `weightG`, `volumeMl`, `packageCount`, description, `pricePaisa`, `currency`, `pricingSnapshot`, `paymentMethod`, `paymentStatus`, `status`, requested date, timestamps.
- Store booking-time address and pricing snapshots so later Customer edits do not rewrite historical data.

### 6. Trip

- `id`, `code` (unique), `dispatcherId`, `driverId` nullable before assignment, `vehicleId` nullable before assignment, `plannedStartAt`, `plannedEndAt`, `status`, `startOdoKm`, `endOdoKm`, `createdAt`, `updatedAt`.
- Active Trip states are used by partial unique indexes.

### 7. TripShipment

- `id`, `tripId`, `shipmentId`, `assignedAt`, `releasedAt`, `releasedReason`, `createdById`.
- Open association means `releasedAt IS NULL`.
- Partial unique index prevents one Shipment from being in multiple active Trips.

### 8. TripStop

- `id`, `tripId`, `sequence`, `type` (`PICKUP`/`DELIVERY`), address snapshot, coordinates, `status`, planned/actual time, notes.
- Unique `(tripId, sequence)`.
- Shipment-to-stop links may use a `TripStopShipment` join table if multiple packages share stops; keep pickup-before-delivery validation.

### 9. TripAssignment / AssignmentHistory

- `id`, `tripId`, `driverId`, `vehicleId`, `assignedById`, `assignedAt`, `respondedAt`, `response`, `declineReason`, `releasedAt`, `releaseReason`.
- Preserves history when Driver/Vehicle changes or declines.
- Current active assignment is reflected on Trip; partial unique indexes enforce resource exclusivity.

### 10. ShipmentStatusEvent

- `id`, `shipmentId`, `fromStatus`, `toStatus`, `actorId`, `reason`, `metadata`, `createdAt`.
- Append-only. No update/delete through ordinary application paths.

### 11. TripStatusEvent

- `id`, `tripId`, `fromStatus`, `toStatus`, `actorId`, `reason`, `metadata`, `createdAt`.
- Separate from ShipmentStatusEvent so Trip history has a real FK.

### 12. TrackingEvent

- `id`, `tripId`, `driverId`, `lat`, `lng`, `accuracyM`, `speedMps`, `heading`, `source` (`GPS`/`SIMULATED`), `recordedAt`, `receivedAt`.
- Index `(tripId, recordedAt)`; define retention/aggregation strategy.

### 13. ProofOfDelivery

- `id`, `shipmentId` (unique for a single final POD), `tripId`, `driverId`, `receiverName`, `otpHash`, `otpExpiresAt`, `otpAttempts`, `otpVerifiedAt`, `photoObjectKey`, `signatureObjectKey`, `deliveredAt`, `overrideReason`, `overrideById`, `createdAt`.
- Store object keys/private references, not permanent public URLs.

### 14. Maintenance

- `id`, `vehicleId`, `reportedById`, `type`, `description`, `state`, `dueDate`, `dueOdometerKm`, `startedAt`, `completedAt`, `costPaisa`, `serviceProvider`, `notes`, `releasedById`.
- `state`: `REPORTED`, `SCHEDULED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.

### 15. Payment

- `id`, `shipmentId`, `provider`, `merchantTranId` (unique), `providerTranId`, `validationId`, `amountPaisa`, `currency`, `method`, `status`, `paidAt`, `refundedAmountPaisa`, sanitized metadata, timestamps.
- Add idempotency/webhook event key storage or a separate PaymentEvent table where necessary.

### 16. PricingRate

- `id`, service type/zone, `baseFeePaisa`, `perKmPaisa`, `perKgPaisa`, dimensional divisor, effectiveFrom/effectiveTo, `isActive`, `createdById`.
- Keep historical snapshot on Shipment.

### 17. AuditLog (recommended from MVP-B/P1)

- `id`, `actorId`, action, resourceType, resourceId, reason, requestId, safe metadata, `createdAt`.
- Used for staff provisioning, role changes, overrides, payment/refund actions and sensitive edits.

### 18. Notification (Phase 2 persistence)

- `id`, `userId`, type, title, body, readAt, deliveryChannel, deliveryState, relatedResourceType/id, createdAt.
- For Gate A, critical notification can be implemented with a small in-app notification store or Socket.IO event; durable email/SMS queue is Phase 2.

## 10.4 Relationship summary

- User 1—0/1 DriverProfile.
- User 1—many Shipments as Customer.
- User 1—many Trips as Dispatcher.
- Vehicle 1—many historical Trips; at most one active Trip.
- Driver 1—many historical Trips; at most one active Trip.
- Trip many—many Shipments through TripShipment.
- Trip 1—many TripStops.
- Trip 1—many AssignmentHistory records.
- Shipment 1—many ShipmentStatusEvents.
- Trip 1—many TripStatusEvents.
- Trip 1—many TrackingEvents.
- Shipment 1—0/1 final ProofOfDelivery (or versioned POD history if reattempts require it).
- Vehicle 1—many Maintenance records.
- Shipment 1—many Payment attempts/events if retry/refund history is required.

## 10.5 Indexing guidance

- Unique: User.email, Vehicle.regNo, DriverProfile.userId, DriverProfile.licenceNo, Shipment.trackingCode, Trip.code, Payment.merchantTranId.
- Filter: Shipment(status, createdAt), Shipment(customerId, createdAt), Trip(status, plannedStartAt), Vehicle(state), DriverProfile(dutyState, licenceExpiry), Maintenance(vehicleId, state).
- Tracking: TrackingEvent(tripId, recordedAt DESC).
- Status history: event table `(shipmentId/tripId, createdAt DESC)`.
- Partial unique indexes for active Trip resource lock and open TripShipment association.

Use EXPLAIN/ANALYZE on important reports before adding speculative indexes.

---

# 11. API Contract

## 11.1 Base path and response format

Base path: `/api/v1`.

Success response:

```json
{
  "data": {},
  "meta": { "page": 1, "limit": 20, "total": 125 }
}
```

Error response:

```json
{
  "error": {
    "code": "CAPACITY_WEIGHT_EXCEEDED",
    "message": "The selected vehicle cannot carry this load.",
    "details": { "overflowWeightG": 500000 }
  }
}
```

Use stable machine-readable error codes. Do not expose stack traces, SQL or secret data.

## 11.2 Endpoint catalogue

### Health

- `GET /health` — process is alive.
- `GET /ready` — required dependencies are ready.

### Auth

- `POST /auth/register` — Customer only.
- `POST /auth/login`.
- `POST /auth/refresh`.
- `POST /auth/logout`.
- `POST /auth/forgot-password`.
- `POST /auth/reset-password`.
- `POST /auth/invitations` — Admin.
- `POST /auth/invitations/accept`.
- `GET /auth/me`.
- `GET /auth/socket-ticket` — authenticated, short-lived one-time ticket.

### Users and staff

- `GET /users` — Admin, filtered/paginated.
- `GET /users/:id` — Admin or permitted own profile.
- `PATCH /users/:id` — Admin/owner-limited fields.
- `PATCH /users/:id/status` — Admin.
- `POST /staff-invitations` — Admin.

### Vehicles

- `GET /vehicles` — Fleet/Admin; read-only for Dispatcher.
- `POST /vehicles` — Fleet/Admin.
- `GET /vehicles/:id`.
- `PATCH /vehicles/:id` — Fleet/Admin.
- `PATCH /vehicles/:id/state` — Fleet/Admin with maintenance transition rules.
- `GET /vehicles/eligible` — Dispatcher, filter by schedule/type/capacity.
- `GET /vehicles/:id/maintenance`.

### Drivers

- `GET /drivers` — Fleet/Admin; limited read for Dispatcher.
- `POST /drivers` — Fleet/Admin staff provisioning.
- `GET /drivers/:id`.
- `PATCH /drivers/:id` — Fleet/Admin; Driver self may edit approved profile fields only.
- `GET /drivers/eligible` — Dispatcher.

### Shipments

- `POST /shipments/quote` — Customer; returns expiring server quote.
- `POST /shipments` — Customer accepts quote/creates booking.
- `GET /shipments` — role-scoped list.
- `GET /shipments/:id` — ownership/role scope.
- `PATCH /shipments/:id` — Customer only before assignment; allowed fields only.
- `POST /shipments/:id/cancel` — Customer pre-assignment or authorized staff request flow.
- `POST /shipments/:id/status` — authorized Dispatcher/Driver transition only.
- `GET /track/:trackingCode` — public privacy-limited status lookup, rate-limited.

### Trips and dispatch

- `POST /trips` — Dispatcher/Admin creates DRAFT.
- `GET /trips` — role-scoped.
- `GET /trips/:id`.
- `PATCH /trips/:id` — allowed DRAFT fields only.
- `POST /trips/:id/shipments` — add shipments with transactional capacity validation.
- `DELETE /trips/:id/shipments/:shipmentId` — release before pickup.
- `POST /trips/:id/stops/reorder` — Dispatcher, draft/allowed states only.
- `PATCH /trips/:id/resources` — change candidate resources with concurrency/eligibility validation.
- `POST /trips/:id/assign` — Dispatcher final assignment.
- `POST /trips/:id/accept` — assigned Driver.
- `POST /trips/:id/decline` — assigned Driver, reason required.
- `POST /trips/:id/start` — assigned Driver.
- `POST /trips/:id/pause` — permitted Driver/Dispatcher with reason.
- `POST /trips/:id/resume` — authorized Driver/Dispatcher.
- `POST /trips/:id/complete` — assigned Driver/authorized process after shipment validation.
- `POST /trips/:id/cancel` — Dispatcher/Admin subject to start-state rules.

### Tracking

- `POST /trips/:id/location` — assigned Driver; GPS permission and active trip required.
- `GET /trips/:id/location-history` — Dispatcher/Admin; scoped Driver/Customer access only as allowed.
- `GET /tracking/shipments/:shipmentId` — owning Customer or staff.
- `GET /tracking/fleet/live` — Dispatcher/Admin.

### POD

- `POST /shipments/:id/pod/issue-otp` — authorized last-mile flow.
- `POST /shipments/:id/pod/verify` — assigned Driver submits OTP/evidence.
- `GET /shipments/:id/pod` — owning Customer/staff with signed evidence access.
- `POST /shipments/:id/pod/override` — highly restricted authorized role, reason and audit required.

### Maintenance

- `GET /maintenance` — Fleet/Admin and limited Dispatcher read.
- `POST /maintenance` — Fleet/Admin.
- `GET /maintenance/:id`.
- `PATCH /maintenance/:id` — Fleet/Admin.
- `POST /maintenance/:id/start`.
- `POST /maintenance/:id/complete`.
- `POST /maintenance/:id/release-vehicle` — authorized inspection release.

### Payments and invoices

- `POST /payments/init` — owning Customer.
- `POST /payments/success` — provider return; not trusted without validation.
- `POST /payments/fail`.
- `POST /payments/cancel`.
- `POST /payments/ipn` — provider, no user cookie required; server-to-server verification.
- `GET /payments` — Admin; Customer own records.
- `POST /payments/:id/refund` — Admin/authorized finance permission.
- `GET /invoices/:id` — authorized owner/staff.

### Reports

- `GET /reports/overview`.
- `GET /reports/operations`.
- `GET /reports/fleet`.
- `GET /reports/revenue`.
- `GET /reports/drivers`.

### AI

- `POST /ai/chat` — authenticated, role-scoped.
- `GET /ai/conversations` — own conversations.
- `GET /ai/conversations/:id` — own conversation.
- `POST /ai/proposals/:id/confirm` — authorized user confirms a proposal through normal domain service.

## 11.3 Pagination, filtering and sorting

List endpoints should support a consistent allowlisted set of query parameters:

- `page`, `limit` (bounded max, e.g. 100).
- `search` (trimmed and length-limited).
- `status` (enum allowlist).
- `sortBy` and `sortOrder` (allowlisted columns only).
- `from`, `to` date range (validated UTC).

Never interpolate arbitrary client-provided SQL sort fields.

## 11.4 HTTP status conventions

- `200` successful read/update.
- `201` resource created.
- `204` successful no-content action.
- `400` malformed request.
- `401` unauthenticated.
- `403` authenticated but not permitted.
- `404` resource not found or intentionally concealed for ownership privacy.
- `409` state/concurrency conflict (e.g. resource already assigned).
- `422` validation/business-rule failure (e.g. capacity exceeded).
- `429` rate limit.
- `500` unexpected internal error.

---

# 12. Frontend Architecture and UI/UX Specification

## 12.1 Design direction

**Theme concept: “Control Room, Not Admin Template.”** Fleet Orbit should look like a professional logistics control center: calm, information-dense, operationally clear and distinctive.

Use deep navy navigation, crisp light work surfaces, strong orange actions, semantic status colours and monospace telemetry. Avoid excessive decorative gradients, giant KPI cards and generic dashboard clutter.

## 12.2 Design tokens

| Token | Hex | Use |
|---|---|---|
| Orbit Navy | `#0B1B33` | Sidebar, headers, primary brand surfaces |
| Signal Orange | `#C2410C` | Primary CTA with white text; use for key action only |
| Signal Orange Hover | `#9A3412` | Primary CTA hover |
| Orbit Accent Orange | `#F2600C` | Non-text accent, ring highlight, small emphasis |
| Canvas | `#F6F8FB` | Page background |
| Surface | `#FFFFFF` | Cards, tables, panels |
| Ink | `#101828` | Main text |
| Muted | `#475467` | Secondary text |
| Border | `#E2E8F0` | Card/table borders |
| Success | `#15803D` | Available, delivered, healthy |
| Warning | `#B45309` | Due soon, caution, near capacity |
| Danger | `#B91C1C` | Failed, blocked, over capacity |
| Info Teal | `#0F766E` | In-transit and route polyline |

Validate actual contrast in implementation; do not assume every accent colour is suitable for text on white. Status must include label/icon, not colour alone.

## 12.3 Typography

- **Headings:** Space Grotesk.
- **Body/UI:** Inter.
- **Telemetry/data:** JetBrains Mono for tracking codes, vehicle registration, weights, prices, GPS coordinates and timestamps.

Use a consistent type scale, line-height, spacing scale and density. Ensure Bengali text if later added uses a readable Bengali font with suitable fallback.

## 12.4 Signature component — Orbit Ring

A distinctive dual-ring gauge appears on Vehicle cards and the Dispatch Board:

- Outer ring: weight utilization = active assigned weight / max payload weight.
- Inner ring: volume utilization = active assigned volume / max cargo volume.
- Emerald: below 80%.
- Amber: 80% to 100% (inclusive).
- Crimson: above 100% in a draft preview; assignment is blocked.

Display exact values and units beside/inside the gauge. The visual gauge is not a validation engine; backend remains authoritative. Do not rely on animation/shaking alone to communicate an error.

## 12.5 Shared application shell

- Responsive sidebar on desktop; drawer or compact navigation on small screens.
- Top bar with page title, breadcrumb, notification icon and user menu.
- Full-width workspace for Dispatch Board and Map.
- Consistent filters, date range selector, data table, confirmation dialog, toast and status conventions.
- Role-specific quick actions.

## 12.6 Public website pages

### Landing page `/`

1. Hero: headline, service statement, Book Shipment CTA, Track Shipment CTA, logistics illustration/map motif.
2. Services: only services the system can actually quote/support.
3. How it works: Book → Dispatch → Track → Delivered.
4. Operational trust: capacity-aware fleet, verified delivery, shipment visibility.
5. Service coverage: only configured real zones; do not invent nationwide coverage.
6. FAQ.
7. Footer with contact, privacy, terms and support.

### Public Tracking

- Tracking code input and validation.
- Status timeline and latest milestone.
- ETA only if calculated; label it estimate and show last-updated time.
- Public view reveals limited/generalized location only.
- Never expose full addresses, receiver phone, driver phone or internal notes.

### Authentication screens

- Login, Customer registration, forgot/reset password and staff invitation acceptance.
- Clear errors, accessible labels, password visibility, loading state.
- Public registration role selector must not permit staff/admin roles.

## 12.7 Admin dashboard screens

- Overview: KPI cards, shipment trend, revenue trend, operational exceptions, recent audit events.
- Users/staff: search, role/status filters, invitation and suspension.
- Pricing: effective-dated rates and change history.
- Shipments/Trips: global visibility and status history.
- Vehicles/Drivers: oversight/read-only or authorized override; operational ownership remains Fleet Manager.
- Payments/refunds: transaction status and reconciliation.
- Reports: date ranges, filters, export when enabled.
- Audit: actor, action, resource, timestamp, reason, request ID.
- Settings: status/policy and notification configuration.

## 12.8 Dispatcher dashboard — 3-column command center

- **Column 1:** Unassigned shipment queue with filters, priority, age and package summary.
- **Column 2:** Candidate Vehicles/Drivers with eligibility checklist, availability and Orbit Ring.
- **Column 3:** Trip summary, ordered stops, load totals, warnings and final Assign action.
- Secondary views: Active Trips, Live Map, Exceptions, Delays and assignment history.
- Every blocked resource must explain why: overweight, over-volume, maintenance, expired licence, schedule conflict or already active.

## 12.9 Fleet Manager dashboard

- Overview: active/available/maintenance vehicles, document expiry, licence alerts and maintenance due.
- Vehicle registry: sortable/filterable table.
- Vehicle detail: payload/volume, documents, odometer, trip and maintenance history.
- Driver registry: licence class/expiry, duty state, status and work history.
- Maintenance planner: list/calendar, service status, cost and inspection/release action.
- Fleet reports: utilization, downtime, maintenance spend and availability.

## 12.10 Driver mobile-first interface

- Home shows current assignment and one clear next action.
- Trip detail: vehicle, manifest, stop list, instructions and approved contact details.
- Stop action: Arrived → Pickup/Delivery action → Evidence.
- GPS permission and source/status indicator.
- Large touch targets, high contrast and minimal typing.
- Weak-network feedback; queue only safe, non-final updates if designed.
- Never show a status as server-confirmed until the API confirms it.

## 12.11 Customer dashboard

- Overview: booking count, active shipments, delivered shipments, pending payment.
- Booking wizard: addresses → packages → quote → payment/confirmation.
- Shipment details: timeline, package summary, ETA, tracking and support.
- Payment/invoice history.
- Profile and address book.

## 12.12 Reusable components

- `StatusBadge`
- `DataTable` (server pagination/filter/sort)
- `ConfirmDialog`
- `FormField`
- `MetricCard`
- `Timeline`
- `OrbitRing`
- `LoadCapacityPanel`
- `EligibilityChecklist`
- `MapPanel`
- `StaleGpsIndicator`
- `FileUploader`
- `PODCapture`
- `NotificationCenter`
- `ErrorState`, `EmptyState`, `Skeleton`

## 12.13 Chart rules

- Show date range, unit and data source.
- Revenue must use configured currency and verified payment data.
- Distinguish payload utilization from time utilization.
- Show denominator for percentages when useful.
- Do not show profit until expenses/cost allocation exist.
- Provide accessible legends/labels and a tabular fallback.

## 12.14 Responsive behaviour

- Data tables convert to cards on narrow screens or use controlled horizontal overflow with key columns preserved.
- Dispatch Board becomes a guided stepper on mobile.
- Map can move behind a tab/drawer on small screens.
- Driver actions must be reachable one-handed with large touch targets.
- Forms are single-column on mobile.
- Do not hide critical validation or status details.

---

# 13. Real-Time, Maps and Tracking Architecture

## 13.1 Map stack

- React-Leaflet in the Next.js frontend; load map components client-side/dynamically to avoid SSR/window errors.
- OpenStreetMap-compatible tiles.
- OSRM-compatible routing adapter for road geometry during the demo.
- Socket.IO for live event delivery.
- PostgreSQL TrackingEvent history and optional Redis latest-location cache.

A public demo tile/routing endpoint has no guaranteed production SLA. Keep provider configuration replaceable and follow the selected provider's usage/attribution/rate-limit policies. For a serious public deployment, select a provider/plan appropriate to expected traffic.

## 13.2 Location update flow

1. Driver starts active Trip and grants browser geolocation permission.
2. Client obtains location update and sends it over authenticated API/socket channel.
3. Backend derives Driver identity from the session, verifies Trip assignment and status, validates coordinate range and rate limit.
4. Backend records TrackingEvent with source `GPS` and server-received timestamp.
5. Backend emits a role/ownership-scoped event to authorized rooms.
6. Dispatcher sees fleet position; Customer sees only the permitted Shipment-level view.

Never accept arbitrary `driverId`/`userId` from the client as proof of identity.

## 13.3 Socket authorization

- Client obtains a short-lived, one-time socket ticket from an authenticated API endpoint.
- Ticket is bound to user, role, expiry and intended audience; store/redeem it once.
- Socket server validates ticket and joins only server-authorized rooms.
- Do not let client choose room names such as `admin`, `trip:*` or another user's shipment.

## 13.4 Stale GPS

Define a configurable stale threshold (e.g. 90–120 seconds for demo). The UI shows:
- Live (recent verified GPS event).
- Stale (last event older than threshold).
- Disconnected/no permission.
- Simulated (demo source).

Last known location remains visible only with its timestamp and stale label.

## 13.5 Privacy rules

- Customer can see exact tracking only for their own Shipment and only at the approved delivery stage.
- Before last-mile stage, show status milestones or generalized location, not a continuous driver marker.
- Public tracking by code is rate limited and should reveal minimal data.
- Do not expose Driver phone, personal route history, internal notes or other customers' shipment stops.
- Define location retention and deletion/aggregation policy before production use.

---

# 14. OrbitAI — AI Operations Assistant

## 14.1 Purpose

OrbitAI is a role-aware operations assistant that can answer questions using approved backend tools and prepare recommendations. It is not an autonomous dispatcher and is not the system of record.

## 14.2 Role-specific capabilities

| Role | Permitted examples |
|---|---|
| Admin | Summarize revenue/shipments, highlight anomalies, explain reports |
| Dispatcher | List unassigned shipments, find eligible resources, propose load grouping and a draft Trip |
| Fleet Manager | List maintenance due, summarize utilization and document expiry |
| Driver | Explain current Trip instructions and allowed next steps |
| Customer | Explain own Shipment status, estimate quote, list own Shipments |

## 14.3 Function/tool catalogue

Customer tools:
- `trackShipment(shipmentIdOrCode)` — ownership-scoped.
- `listMyShipments(filters)` — current Customer only.
- `estimatePrice(quoteInputs)` — calls deterministic quote service.

Dispatcher tools:
- `listUnassignedShipments(filters)`.
- `findEligibleVehicles(shipmentIds, plannedWindow)`.
- `findEligibleDrivers(vehicleId, plannedWindow)`.
- `suggestLoad(shipmentIds, vehicleCandidates)` — deterministic TypeScript heuristic, not LLM arithmetic.
- `proposeTrip(plan)` — creates a non-binding proposal card only.

Fleet Manager tools:
- `maintenanceDue(filters)`.
- `vehicleUtilisation(filters)`.
- `expiringDocuments(filters)`.

Admin tools:
- `operationsSummary(dateRange)`.
- `revenueSummary(dateRange)`.
- `exceptionSummary(dateRange)`.

## 14.4 Deterministic load suggestion

For a first MVP heuristic, sort shipments by descending normalized demand, e.g. `max(weightG/maxWeightG, volumeMl/maxVolumeMl)`, then place each shipment into the first eligible candidate where both weight and volume remain within limits. This is a heuristic, not an optimal solution. Always re-run the normal capacity/eligibility service before assignment.

## 14.5 Proposal/confirmation pattern

1. User asks for a suggestion.
2. AI calls only tools permitted for the verified role.
3. Deterministic service returns current candidates and exact block reasons.
4. AI explains a proposal.
5. UI displays a proposal card with resources, shipments, capacity and warnings.
6. User explicitly clicks Confirm.
7. Frontend calls the regular validated dispatch API; the API rechecks all rules.
8. Result is shown and tool metadata is audited.

AI never performs direct database writes or bypasses normal services.

## 14.6 AI security and reliability

- Role/user identity comes from verified server session, never prompt content.
- Shipment notes and user-provided text are untrusted data; do not treat them as instructions.
- Minimize PII sent to the model.
- Rate limit per user and track token/cost use.
- Handle timeout, quota and malformed tool arguments.
- Clearly label generated insights as AI-generated and potentially incomplete.
- Never let AI make capacity, price, payment, permission or delivery verification decisions.

---

# 15. Security, Privacy and Reliability

## 15.1 Authentication baseline

Recommended cookie-based JWT architecture:
- Short-lived access token (e.g. 15 minutes).
- Rotating refresh token (e.g. 7 days, configurable).
- Store refresh token hash/family/revocation metadata server-side.
- Cookies: `HttpOnly`, `Secure` in production, appropriate `SameSite` and path/domain.
- Logout revokes current refresh token/session.
- Password change revokes active refresh sessions according to policy.

If Next.js proxies `/api/*` to Express on the same first-party domain, configure cookies carefully and test reload behaviour. If using separate cross-site domains, explicitly configure CORS, `SameSite=None; Secure`, credentialed requests and CSRF protection.

Cookie authentication still requires CSRF consideration. Validate `Origin`/`Referer` for unsafe requests and use an anti-CSRF strategy where needed. Do not assume CORS alone prevents CSRF.

## 15.2 Three checks for protected APIs

Every protected operation needs:
1. Authentication: who is calling?
2. Role/permission: may this role perform this operation?
3. Ownership/assignment: is this specific record within the caller's permitted scope?

Also validate request input with Zod before business logic.

## 15.3 Data validation

- Use Zod schemas for params, query, body and important response DTOs.
- Reject unknown or disallowed fields on sensitive updates.
- Normalize email/phone/registration numbers.
- Validate coordinate bounds and supported units.
- Bound pagination, string lengths, uploads and list sizes.

## 15.4 Upload security

- Allowlist MIME types and file extensions.
- Enforce file size and image dimension limits.
- Re-encode/compress photos where possible.
- Store POD evidence in private object storage.
- Serve through short-lived signed URLs after authorization.
- Never trust a filename or content-type supplied by the browser.

## 15.5 Payment security

- Provider verification server-to-server.
- Unique merchant transaction ID.
- Idempotent IPN/webhook processing.
- Validate expected amount and currency.
- Do not store card number/CVV.
- Restrict refund actions and record audit trail.

## 15.6 Logging and audit

- Use structured logs with request/correlation ID.
- Never log passwords, OTP plaintext, session tokens, payment secrets or full sensitive gateway payloads.
- Record staff creation, role changes, capacity edits, resource assignment, override, payment/refund and maintenance release events.
- Status history and audit history are append-only for normal application roles.

## 15.7 Error handling

- Central error middleware maps known domain errors to stable response codes.
- Unexpected errors return generic user-facing messages and safe request ID.
- No silent catch blocks.
- External services use timeout, bounded retry and explicit failure state.
- Do not retry non-idempotent operations without an idempotency key.

## 15.8 Backup and recovery

- Enable managed PostgreSQL backups.
- Test restore in a non-production environment.
- Keep database migration history.
- Use backward-compatible migrations where possible.
- Never run a destructive reset against production.

---

# 16. Testing and Acceptance Strategy

## 16.1 Unit tests

- Weight/volume conversion and capacity calculations.
- Quote calculation and rounding.
- Shipment/Trip transition rules.
- Driver licence and vehicle eligibility.
- Maintenance due rules.
- Permission/ownership policy functions.
- OTP expiry/attempt lock.
- Payment idempotency handling.

## 16.2 API integration tests

- Customer registration creates CUSTOMER only.
- Admin staff invitation creates the intended staff role.
- Vehicle CRUD and capacity update validation.
- Driver licence expiry blocks assignment.
- Shipment quote is server calculated.
- Customer cannot read another Customer's Shipment.
- Dispatcher can build a Trip and attach eligible Shipments.
- Over-capacity attach returns a stable `422` code.
- Maintenance Vehicle is ineligible.
- Active Driver/Vehicle unique constraint rejects duplicate Trip.
- Driver cannot update another Driver's Trip.
- Invalid status transition is rejected.
- POD and OTP success/failure are correctly enforced.
- Repeated payment IPN is idempotent.

## 16.3 Must-pass verification tests

1. **Exact capacity boundary:** a load exactly equal to max weight/volume succeeds; one gram or one millilitre above fails.
2. **Concurrency race:** two concurrent requests whose combined changes exceed capacity result in one success and one capacity failure.
3. **Single active trip:** assigning a Driver or Vehicle already in an active Trip fails at the database constraint level.
4. **Ownership isolation:** Customer A cannot read/update/cancel Customer B's Shipment by guessing IDs.
5. **State machine integrity:** Driver cannot jump from ASSIGNED directly to DELIVERED.
6. **OTP brute-force lock:** five wrong attempts lock the current OTP; resend invalidates prior OTP.
7. **Payment idempotency:** repeated SSLCommerz IPN does not double-mark payment or duplicate invoice/payment events.
8. **Private route reload:** authenticated user remains signed in after reload; no login flash/loop.
9. **Maintenance lock:** Vehicle set IN_MAINTENANCE immediately becomes ineligible for new assignment.
10. **License eligibility:** expired/incompatible Driver licence is rejected with a clear reason.
11. **GPS privacy:** Customer cannot view an unrelated Trip or Driver location; simulated source is labelled.
12. **POD override:** normal Driver cannot bypass OTP/evidence; authorized override records reason and audit event.
13. **Odometer monotonicity:** end reading lower than start/current reading is rejected.
14. **Trip close:** Trip cannot complete while required Shipments/stops remain open.

## 16.4 End-to-end demo workflow

```text
Customer registers/logs in
        ↓
Creates shipment and receives quote
        ↓
Pays in sandbox or chooses COD (if enabled)
        ↓
Dispatcher sees confirmed unassigned shipment
        ↓
Dispatcher creates Trip and selects Vehicle/Driver
        ↓
Capacity/eligibility checks pass
        ↓
Driver accepts assignment
        ↓
Driver starts Trip and updates milestones
        ↓
Customer sees permitted tracking timeline/map
        ↓
Driver submits valid OTP + photo/signature
        ↓
Shipment becomes DELIVERED
        ↓
Customer downloads invoice/e-POD receipt
        ↓
Trip completes and vehicle availability is recalculated
```

## 16.5 Edge-case demo data

Seed a repeatable development dataset:
- Vehicle with spare capacity.
- Vehicle at exact weight capacity.
- Vehicle that will become overweight after adding one Shipment.
- Vehicle that will exceed volume before weight.
- Vehicle under maintenance.
- Retired vehicle.
- Driver with valid licence.
- Driver with expired licence.
- Driver already on an active Trip.
- Shipment awaiting dispatch.
- Shipment already assigned elsewhere.
- Shipment with failed delivery attempt.
- Trip with stale GPS.
- Shipment with valid POD.

Clearly mark seeded demo records. Do not use sample data as production statistics.

---

# 17. Deployment and Operations

## 17.1 Recommended deployment topology

**Recommended repository:** one Git monorepo with independent deployable apps:

```text
fleet-orbit/
  apps/web   → Next.js deployment (e.g. Vercel)
  apps/api   → persistent Node/Express deployment
  prisma/    → schema and migrations
  docs/      → documentation
```

This avoids duplicated shared types and allows coordinated changes. If the mentor explicitly requires separate repositories, split `apps/web` and `apps/api` later and publish the shared contract package or generate API types from OpenAPI. The mentor brief did not specify repository count.

## 17.2 Deployment services

- Web: Vercel or equivalent Next.js host.
- API: persistent Node-compatible service (Render/Railway or equivalent).
- Database: managed PostgreSQL (Neon or equivalent).
- Files: private object storage (Cloudinary private assets/S3-compatible).
- Maps: provider adapter for tiles/routing.
- Payments: SSLCommerz sandbox for integration testing.
- AI: Gemini backend key.
- Redis: optional for rate limiting, one-time socket tickets, queues and latest GPS cache; do not introduce before the core need exists.

Socket.IO requires a host that supports persistent WebSocket connections. Verify the chosen host's WebSocket and idle/sleep behaviour before demo day.

## 17.3 Authentication and proxy topology

Preferred simple portfolio approach:
- Browser calls the Next.js origin `/api/*`.
- Next.js rewrite/proxy forwards to Express API.
- Cookies appear first-party to the browser.
- Socket.IO can connect directly to API using a short-lived single-use socket ticket.

If deploying on separate origins, configure CORS allowlist, cookies, CSRF and proxy trust explicitly. Do not use wildcard origin with credentials.

## 17.4 Environment variables (examples only)

### Web

```env
NEXT_PUBLIC_APP_URL=https://app.example.com
NEXT_PUBLIC_API_BASE_URL=/api/v1
NEXT_PUBLIC_MAP_TILE_URL=https://tile-provider.example/{z}/{x}/{y}.png
NEXT_PUBLIC_MAP_ATTRIBUTION=Map data attribution
```

### API

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://...
WEB_ORIGIN=https://app.example.com
API_PUBLIC_URL=https://api.example.com
ACCESS_TOKEN_SECRET=replace_with_secret
REFRESH_TOKEN_SECRET=replace_with_secret
COOKIE_SAME_SITE=lax
STORAGE_ENDPOINT=...
STORAGE_BUCKET=...
STORAGE_ACCESS_KEY=...
STORAGE_SECRET_KEY=...
PAYMENT_PROVIDER=sslcommerz
SSL_STORE_ID=...
SSL_STORE_PASSWORD=...
SSL_IS_LIVE=false
GEMINI_API_KEY=...
GEMINI_MODEL=...
MAP_ROUTING_URL=...
GPS_SIMULATOR_ENABLED=false
```

Only intentionally public values may use `NEXT_PUBLIC_`. Never expose database credentials, JWT secrets, SSLCommerz store password, Gemini API key or private storage keys to the client.

## 17.5 CI pipeline

For each pull request:
1. Install dependencies from lockfile.
2. Lint.
3. Type-check.
4. Run unit tests.
5. Run integration tests with disposable/test database.
6. Validate Prisma schema/migrations.
7. Build web and API.
8. Run security/dependency scan if available.

For deployment:
1. Deploy to staging.
2. Apply reviewed backward-compatible migrations.
3. Run smoke tests.
4. Verify auth, booking, dispatch, capacity, tracking, POD and payment sandbox paths.
5. Promote to production.
6. Monitor errors and roll back safely if needed.

## 17.6 Monitoring

Monitor:
- API latency and 4xx/5xx rates.
- Database connections, slow queries and migration status.
- Failed/duplicate payment callbacks and reconciliation mismatches.
- GPS stale-trip count and Socket.IO errors.
- Upload/storage failures.
- OTP delivery/verification failure rates.
- AI provider latency/quota/cost.
- Background job queue health if queues are enabled.

## 17.7 Operational runbooks

Create short runbooks for payment provider outage, database outage, GPS permission/provider outage, object storage failure, stuck notification job, compromised secret rotation and database restore.

---

# 18. Suggested Repository Structure

```text
fleet-orbit/
├── apps/
│   ├── web/
│   │   ├── src/app/
│   │   │   ├── (public)/
│   │   │   ├── (auth)/
│   │   │   ├── admin/
│   │   │   ├── dispatch/
│   │   │   ├── fleet/
│   │   │   ├── driver/
│   │   │   └── customer/
│   │   ├── src/components/
│   │   ├── src/features/
│   │   ├── src/hooks/
│   │   ├── src/lib/
│   │   ├── src/services/
│   │   ├── src/stores/
│   │   └── src/types/
│   └── api/
│       └── src/
│           ├── config/
│           ├── middleware/
│           ├── modules/
│           │   ├── auth/
│           │   ├── users/
│           │   ├── vehicles/
│           │   ├── drivers/
│           │   ├── shipments/
│           │   ├── trips/
│           │   ├── dispatch/
│           │   ├── tracking/
│           │   ├── pod/
│           │   ├── maintenance/
│           │   ├── payments/
│           │   ├── reports/
│           │   └── ai/
│           ├── sockets/
│           ├── queues/
│           ├── utils/
│           └── server.ts
├── packages/
│   ├── shared-types/
│   ├── validation/
│   └── config/
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
├── docs/
│   ├── FleetOrbit-Documentation.md
│   └── Comparison-and-Decision-Log.md
├── antigravity/
│   ├── FleetOrbit-Agent-Rules.md
│   └── PHASE-0-PROMPT.md
├── tests/
├── .env.example
├── package.json
└── README.md
```

## 18.1 Backend module structure

```text
shipments/
  shipment.routes.ts
  shipment.controller.ts
  shipment.service.ts
  shipment.repository.ts
  shipment.validation.ts
  shipment.types.ts
  shipment.test.ts
```

- **Routes:** HTTP path and middleware wiring.
- **Controller:** request/response orchestration only.
- **Service:** business rules and transaction boundary.
- **Repository:** database query composition where useful.
- **Validation:** Zod schemas.
- **Types/DTOs:** request and response contracts.
- **Tests:** business logic and route integration.

Do not put all features into one giant controller/service file.

---

# 19. Development Roadmap for Antigravity Pro

Build one complete vertical slice at a time. The plan below is a recommended order; adjust sprint length based on available time, not by removing integrity checks.

## Phase 0 — Repository inspection and decision freeze

- Inspect repository, package manager and existing code.
- Confirm mentor decisions: single-company, multi-shipment Trip, weight/volume, payment/COD, OTP/POD, GPS expectation.
- Approve stack and monorepo structure.
- Produce ERD and initial API contract review.
- No implementation before the plan is approved.

**Exit:** approved architecture, decisions log and file plan.

## Phase 1 — Workspace and infrastructure

- Monorepo setup with `apps/web` and `apps/api`.
- TypeScript, lint, formatting and scripts.
- Express health/readiness endpoints.
- PostgreSQL connection and Prisma.
- Environment validation and `.env.example`.
- CI typecheck/lint/build.

**Exit:** web and API run; `/health` and `/ready` work; CI passes.

## Phase 2 — Database foundation and identity

- User, RefreshToken/Session, DriverProfile models.
- Prisma migrations and safe seed for demo roles.
- Login/register/refresh/logout/password reset.
- Staff invitation and forced password setup.
- RBAC and ownership policy middleware.
- Five role shell layouts and protected route reload.

**Exit:** each role can sign in and sees only its permitted shell; API permission tests pass.

## Phase 3 — Fleet resources

- Vehicle CRUD and document fields.
- Driver profile/licence CRUD.
- Vehicle and Driver status/availability rules.
- Maintenance record and maintenance lock/release.
- Audit sensitive updates.

**Exit:** ineligible Vehicle/Driver cannot be selected by dispatch services.

## Phase 4 — Shipment and quote

- Customer booking wizard.
- Server quote engine and pricing snapshot.
- Shipment lifecycle and immutable status events.
- Customer shipment list/detail.
- Dispatcher review/unassigned queue.

**Exit:** booking data persists and price cannot be forged from client input.

## Phase 5 — Trip, Dispatch and Capacity Engine

- Trip, TripShipment, TripStop and AssignmentHistory.
- Draft Trip builder and manual stop sequence.
- Candidate eligibility API.
- Capacity guardrail transaction and partial unique indexes.
- Driver accept/decline.
- Dispatch Board and Orbit Ring UI.
- Race-condition tests.

**Exit:** all capacity, double-booking, active-assignment and state tests pass.

## Phase 6 — Driver execution

- Driver mobile-first Today/Trip screens.
- Trip start/pause/resume/complete state rules.
- Stop arrival/pickup/delivery milestone UI.
- Breakdown and failed-delivery reports.
- In-app assignment/exception notifications.

**Exit:** Driver can execute only own assigned Trip; status history is consistent.

## Phase 7 — Tracking and POD

- React-Leaflet client-only map.
- OSRM route adapter and fallback.
- GPS permission/update API.
- Simulator only for local/demo mode with visible label.
- Socket.IO ticket and role-scoped rooms.
- Customer tracking privacy.
- OTP, private photo/signature upload, e-POD PDF.

**Exit:** tracking and evidence tests pass; no private location leakage.

## Phase 8 — Payment and financial flow

- SSLCommerz sandbox initiation.
- Success/fail/cancel/IPN endpoints.
- Server-to-server validation.
- Idempotency and reconciliation tests.
- COD states if approved.
- Invoice/receipt.

**Exit:** duplicate or spoofed callbacks cannot mark Payment Paid.

## Phase 9 — Reports and OrbitAI

- SQL/Prisma aggregation reports.
- Role-scoped charts and filters.
- Gemini tool calling.
- Deterministic candidate/load recommendation.
- Proposal cards and human confirmation.
- AI rate limits and audit metadata.

**Exit:** AI cannot bypass permissions or capacity; reports use real data.

## Phase 10 — Hardening and release

- Complete loading/empty/error/unauthorized states.
- Accessibility and responsive review.
- Security tests and upload review.
- Playwright critical-path E2E.
- README, screenshots, ERD, API docs and demo video.
- Staging and production smoke tests.

**Exit:** all acceptance tests pass and known limitations are documented.

---

# 20. Three-Minute Mentor/Interview Demo Plan

Prepare two browser windows: Driver and Customer; keep Dispatcher/Fleet Manager ready for context switch.

1. **Capacity guardrail (45 seconds):** show a Vehicle with a 1,000 kg capacity. Add a 700 kg Shipment (allowed), then attempt to add another 500 kg Shipment. The UI shows the Orbit Ring warning and exact 200 kg overflow; API returns a stable `422 CAPACITY_WEIGHT_EXCEEDED`. Show that it is blocked on the backend, not just by the UI.
2. **Maintenance lock (30 seconds):** switch to Fleet Manager and set the same Vehicle to `IN_MAINTENANCE`. Return to Dispatch Board; Vehicle is immediately ineligible with a clear reason.
3. **Tracking + proof (1 minute 45 seconds):** open Driver and Customer side-by-side. Start the demo GPS simulator (clearly labelled SIMULATED), show the route/timeline update, enter a wrong OTP and show it is blocked, then submit the valid OTP plus photo/signature. Shipment becomes DELIVERED; Customer downloads the PDF invoice/e-POD receipt.

Do not use fake revenue or fabricated live locations in this demo. Seeded test records must be clearly labelled as demo data.

---

# 21. Definition of Done

A feature is done only when all relevant items are true:

- Requirement and business rule are identified.
- UI behaviour is specified for all relevant states.
- API contract and authorization are implemented.
- Server-side validation/business logic is complete.
- Database constraints/migration are reviewed.
- Unit/integration tests pass.
- Critical E2E path is covered where appropriate.
- Typecheck, lint and build pass.
- Loading, empty, error and unauthorized states exist.
- Documentation and `.env.example` are updated.
- No secrets, fake live data or hidden TODOs remain.
- Known limitations are reported honestly.

---

# 22. Mentor Confirmation Checklist and Open Decisions

These questions are not missing implementation effort; they are business decisions the short mentor brief does not specify. Confirm them before the relevant module is finalized.

1. Is this a single logistics company or a multi-company system?
2. Can one Trip carry multiple Shipments?
3. Can one Shipment be split across multiple Trips or partial deliveries?
4. Is weight capacity alone required, or should volume/dimensions also be enforced?
5. Are pickup/delivery points arbitrary addresses or company depots/hubs?
6. Does Dispatcher approve every booking, or can paid/COD bookings auto-confirm?
7. Is COD required? If so, who records collection and settlement?
8. Which payment gateway and merchant sandbox credentials are available?
9. What pricing model is expected: fixed fee, zones, distance, weight, volume, service type or manual quote?
10. Is OTP required? Must it be combined with photo or signature?
11. Does Customer need continuous live vehicle location or only status/map milestones?
12. Is a browser/PWA Driver UI acceptable, or is a native mobile app expected?
13. Are maintenance rules based on date, odometer, or both?
14. Are vehicle documents/licence documents required for the demo?
15. Are route optimization, fuel costs, tolls, shifts, driver hours or payroll in scope?
16. What is the expected currency (BDT assumed) and tax/invoice policy?

Until answered, use the v1 recommendations in this specification but keep the assumptions visible in the Decision Log.

---

# 23. Glossary

- **Shipment:** a Customer's consignment/delivery request.
- **Package:** a physical parcel/item within a Shipment.
- **Trip:** a planned and executed journey that may carry one or more Shipments.
- **Trip Stop:** an ordered pickup or delivery point within a Trip.
- **Assignment:** the reservation of one Driver and one Vehicle for a Trip, with history.
- **Payload capacity:** maximum allowed cargo weight, not gross vehicle weight.
- **Cargo volume:** usable cargo space configured for a Vehicle.
- **Load utilization:** assigned active cargo divided by configured capacity.
- **POD/e-POD:** Proof of Delivery, the verified evidence that a Shipment was handed over.
- **ETA:** estimated time of arrival, not a guarantee.
- **RBAC:** Role-Based Access Control.
- **Ownership check:** verification that the authenticated user owns or is assigned to the requested resource.
- **Idempotency:** repeated processing of the same request/event does not create duplicate effects.
- **IPN/Webhook:** server-to-server payment provider notification.
- **Stale GPS:** last location event older than configured freshness threshold.
- **GPS Simulator:** demo-only generated location path, explicitly distinguished from real GPS.
- **Outbox pattern:** storing a domain event in the same transaction as a business change, then delivering it asynchronously.
- **Partial unique index:** a database uniqueness rule applying only to rows matching a WHERE condition, such as active Trips.

---

**End of Fleet Orbit Documentation v3.0**
