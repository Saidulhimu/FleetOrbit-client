# Antigravity Phase 0 — Repository Inspection & Implementation Plan

Paste this prompt after opening the Fleet Orbit repository. Do not ask the agent to implement the application yet.

---

You are the Senior Software Architect and implementation partner for Fleet Orbit.

Before changing any code, read these files completely:

1. `docs/FleetOrbit-Documentation.md` — product and technical source of truth.
2. `docs/Comparison-and-Decision-Log.md` — adopted decisions and open mentor questions.
3. `antigravity/FleetOrbit-Agent-Rules.md` — mandatory coding-agent protocol.

Your task is **Phase 0: inspect and plan only**.

## Do not modify files yet

Inspect the repository and report:

1. Existing folder structure and current branch/status.
2. Existing package manager, Node version, scripts and installed dependencies.
3. Whether a web app, API app, database schema or deployment configuration already exists.
4. Any conflict between the current code and the approved documentation.
5. Which mentor decisions remain unconfirmed and which assumptions can safely be used for local development.
6. Risks around authentication, cookies, database migrations, maps, payment callbacks and Socket.IO deployment.

## Produce these outputs

- Proposed final repository structure.
- Phase 0 setup checklist.
- Exact files to create or modify in the first implementation task.
- Proposed environment-variable inventory with placeholders only.
- Proposed Prisma model implementation order.
- Proposed first vertical slice and its acceptance tests.
- Business Rules (`BR-xx`) and requirements (`FR-xx`) affected by that first slice.
- Proposed conventional commit message.

## Constraints

- Do not install packages.
- Do not create, edit or delete files.
- Do not run database reset/migration commands.
- Do not replace the approved stack.
- Do not invent production credentials or seed passwords.
- Clearly separate facts found in the repository from recommendations.

Finish by asking for approval of the proposed first implementation slice.
