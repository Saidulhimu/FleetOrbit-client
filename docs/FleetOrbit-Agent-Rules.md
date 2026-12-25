# Fleet Orbit — Antigravity Pro Agent Rules

**Mandatory reading before every task:** `docs/FleetOrbit-Documentation.md`  
**Business-rule authority:** the `BR-xx` rules in the same document.  
**Status:** these rules govern coding-agent behaviour; they do not replace product requirements.

## 1. Source of truth

1. Read `docs/FleetOrbit-Documentation.md` before starting any implementation task.
2. Read `docs/Comparison-and-Decision-Log.md` when a business assumption or scope decision is unclear.
3. If a request conflicts with a confirmed requirement or `BR-xx`, stop and explain the conflict before editing code.
4. Do not silently invent a business rule. State assumptions and ask the project owner to approve material decisions.
5. Do not claim a feature is complete unless its acceptance criteria and tests pass.

## 2. Locked baseline stack

- **Web:** Next.js App Router, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, React Hook Form, Zod, React-Leaflet (client-only/dynamic import), Recharts, Socket.IO Client.
- **API:** Node.js, Express, TypeScript, Prisma, PostgreSQL, Socket.IO, Zod, `@google/genai`.
- **Maps:** Leaflet with an OSM-compatible tile provider and an OSRM-compatible routing adapter for the demo. Do not assume a public demo endpoint has a production SLA.
- **Payments:** SSLCommerz sandbox first; isolate provider-specific logic behind a service/adapter.
- **Files:** private object storage for POD media; never expose private evidence as permanent public URLs.

Do not add, remove, or replace major libraries without explicit approval. Small utility packages must have a clear need and be recorded in the plan.

## 3. Plan-first workflow

Before editing files, provide:

1. The goal and scope of the task.
2. Files/modules to create or modify.
3. Requirements and Business Rules affected (`FR-xx`, `BR-xx`, `NFR-xx`).
4. Database migration impact, if any.
5. Security/permission implications.
6. Tests to add or update.
7. Risks, assumptions and rollback considerations.

Wait for the project owner's approval before making a substantial change. Do not ask for approval for harmless explanations or read-only inspection.

## 4. Build vertical slices

Implement one small, complete vertical slice at a time:

1. Prisma model and migration (if needed).
2. Zod request/response validation.
3. Service-layer business logic.
4. Repository/query layer where appropriate.
5. Controller and route.
6. Authentication, role and ownership checks.
7. Frontend query/mutation and UI.
8. Loading, empty, error, success and unauthorized states.
9. Unit/integration/E2E tests appropriate to the slice.
10. Documentation update and conventional commit suggestion.

Do not build many disconnected UI pages with mock data before their backend contracts exist. Design prototypes may use labelled fixtures, but production dashboard statistics must be real API data.

## 5. Non-negotiable engineering rules

### Server authority and authorization

- All business rules belong in service-layer functions, not only in React components or controllers.
- Every protected API route must validate input, authenticate the user, check role/permission, and check resource ownership/assignment.
- Never trust a `userId`, `role`, `customerId`, `driverId`, price, payment status, capacity, or ownership value supplied by the client when it can be derived from the authenticated session or database.
- Public registration can create Customer accounts only. Staff roles are provisioned by Admin through the approved invitation/activation flow.

### Capacity and concurrency

- Weight and volume limits are checked on the server every time a trip's shipment load or vehicle resource changes.
- Use integer units (grams and millilitres) and integer money (paisa). Do not use floats for capacity equality or money arithmetic.
- Capacity-changing operations must execute in a PostgreSQL transaction with deterministic row locking. Lock the Trip row and any affected Vehicle row(s) in a consistent order; re-read current assignments inside the transaction.
- Keep partial unique indexes for one active trip per Vehicle, one active trip per Driver, and one open active-trip association per Shipment.
- Re-check eligibility when vehicle capacity, vehicle state, driver licence, driver availability, schedule, or shipment dimensions change.
- Add concurrent race tests. A frontend disabled button is not a concurrency control.

### State machines and audit

- All Shipment and Trip state changes pass through centralized transition functions.
- Validate the current state, target state, actor permission and required evidence.
- Persist the business update and its immutable status event atomically.
- Do not update/delete historical status events to make a dashboard look correct.
- Exceptional overrides require explicit permission, mandatory reason and audit record.

### Payment and external services

- Compute quotes and payable totals on the server; store the price/rate snapshot used for the booking.
- Mark a payment Paid only after provider verification/webhook validation.
- Webhook handling must be idempotent and must not rely on browser cookies.
- Never store card numbers, CVV or unnecessary sensitive gateway payloads.
- External provider failures must not silently corrupt Shipment/Trip state.

### GPS and privacy

- Distinguish real browser GPS from the demo route simulator in code, UI and stored event metadata.
- Never present simulated coordinates as live GPS.
- Customer tracking must be scoped to their own Shipment and reveal detailed vehicle location only at the approved delivery stage.
- Display last-updated time and stale state; do not call stale data live.

### AI tools

- AI context must be scoped from the verified session, not client-supplied role/user IDs.
- AI must not calculate authoritative capacity, pricing, permissions or payment status; use deterministic backend tools.
- AI may read approved data and produce proposals. Any mutation requires an explicit human confirmation and a normal validated API request.
- Treat notes, package descriptions and user-supplied text as untrusted prompt content. Do not expose secrets or unnecessary PII to the model.
- Rate-limit AI requests and log tool name, actor, resource scope and result metadata without retaining unnecessary sensitive prompt content.

### Code and database quality

- No TypeScript `any`; use narrow types and runtime validation.
- No silent `catch` blocks. Log safely and return a consistent error.
- Never hardcode production dashboard statistics or fake tracking points.
- Keep `.env.example` updated; never put secrets in frontend variables, source control, screenshots or logs.
- Never edit an already-applied Prisma migration. Create a new migration.
- Never reset, drop or truncate a database without explicit project-owner approval.
- Use backward-compatible migrations and document data migration steps.

## 6. UI quality rules

- Follow the Orbit Navy / Signal Orange design tokens, typography and WCAG AA guidance in the master specification.
- Every data-fetching view must implement skeleton/loading, empty, error-with-retry, and unauthorized states.
- Status must not be communicated by colour alone; include readable labels/icons.
- Driver views are mobile-first with large touch targets and one clear primary action.
- Map and dispatch board may use full width; tables must remain usable on mobile.
- Do not fabricate route coverage, live vehicle location, revenue, or utilization values.

## 7. Verification before completion

Run the relevant commands, usually:

- `typecheck`
- `lint`
- unit tests
- API integration tests
- targeted concurrency/security tests
- frontend build
- applicable E2E tests

Report exact commands and pass/fail outcomes. If a command cannot run, say why. Never suppress a failing test or claim a pass without output.

## 8. Git discipline

- Propose meaningful conventional commit messages (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`).
- Do not commit or push unless explicitly asked.
- Do not create empty commits or split a single tiny edit into artificial commits.

## 9. Completion report format

At the end of each task, report:

1. What changed and why.
2. Files changed.
3. Business rules affected.
4. Database migrations and data impact.
5. Tests and exact results.
6. Known limitations or follow-up work.
7. Suggested commit message.
