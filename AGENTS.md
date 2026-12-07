# NULLSPACE instructions for Codex

## Product and architecture

NULLSPACE is a spatial-intelligence platform in early development. It models physical spaces, places virtual sensors in a 3D client, stores sensor measurements, and produces threshold/statistical alerts. Treat the current implementation as a prototype with a clear production direction, not as an authenticated service.

This is an npm-workspaces monorepo:

- `client/`: React/Vite browser application. React Three Fiber/Drei/Three.js render the scene; Zustand holds client state; Axios and Socket.IO Client access the backend.
- `server/`: Express/Mongoose/Socket.IO application. Controllers own HTTP orchestration, services own alert detection/lifecycle work, and Mongoose models own persistence.
- `shared/`: `@nullspace/shared`, the only home for cross-package TypeScript types, Zod schemas, domain constants, and reusable spatial/analytics algorithms.

Data flows from the client through `/api` REST endpoints to Express/MongoDB. Socket.IO broadcasts `alert:updated` within project rooms. The server currently uses `DEV_OWNER_ID` as a temporary ownership mechanism; do not mistake it for authentication.

## Module responsibilities

- Keep application assembly in `client/src/app`, generic UI in `client/src/components`, and spatial feature code in `client/src/features/spatial`.
- Keep REST and Socket.IO client wrappers in `client/src/services`; do not make HTTP calls directly from rendering components.
- Keep browser state and asynchronous UI state in Zustand stores under `client/src/stores`.
- Keep server routes thin, request validation at the module boundary, controller HTTP/ownership orchestration in controllers, and reusable domain work in `server/src/services`.
- Keep database access through Mongoose models in `server/src/models`. Do not access MongoDB from the client or from `shared`.
- Add universally shared contracts, schemas, constants, and deterministic algorithms to `shared`, then export them through its barrel files.
- `server/src/spatial-engine/algorithms` is currently placeholder material; do not describe it as a working engine without implementation.

## Coding conventions and TypeScript

- Use TypeScript with strict types. Avoid `any`, unsafe casts, and untyped boundary data.
- Preserve the repository's semicolon/double-quote style in server/shared code and the existing local style in client files. Format touched code consistently with its file.
- Prefer named domain types from `@nullspace/shared` over duplicate client/server interfaces.
- Use Zod `safeParse` for untrusted REST input and return structured 400 responses for validation failures.
- Keep imports explicit and preserve the existing barrel-export pattern when adding shared modules.
- Do not expose secrets, print environment values, or read `.env` files unless the user explicitly authorizes that activity. Documentation must list variable names only.

## Frontend boundaries

- Treat components as presentation/interaction layers; put API calls in `services` and coordination/persistence state in stores or feature hooks.
- Maintain the distinction between centered Three.js coordinates and persisted space coordinates. `spatial.store.ts` currently converts at that boundary.
- Do not redesign the established spatial editor while making functional changes unless the user asks for a redesign.
- Reuse shared spatial algorithms instead of duplicating distance, IDW, analytics, sensor enums, or units in the client.

### Three.js performance and cleanup

- Memoize geometry/data derived from dimensions or readings. Do not allocate new geometries, materials, textures, or large buffers during every render.
- Dispose manually created Three.js resources in effect cleanup. The existing heatmap geometry is the reference pattern.
- Keep sensor placement and heatmap work bounded as room/sensor counts grow; profile grid density and interpolation before increasing resolution.
- Preserve `Canvas` cleanup and remove intervals, event listeners, and Socket.IO listeners in React effect cleanup.
- Treat Vite's current large-client-chunk warning as a performance checkpoint; consider code-splitting before materially increasing client dependencies or assets.

## Backend, API, and database conventions

- Preserve `/api` route behavior and response envelopes unless an API change has explicit approval and documentation/tests are updated together.
- Validate ObjectIds, verify the owning project before accessing related resources, and return non-enumerating 404 responses where current controllers do so.
- Use the current model relationships: Project → Space → Sensor → Measurement/Alert, with project references retained on related documents for queries.
- Keep `timestamps.updatedAt` current on mutable Project, Space, and Sensor records because these models use nested manual timestamps rather than Mongoose's `timestamps: true` option.
- Preserve measurement query limits and alert pagination/filter validation. Do not add implicit unbounded list queries.
- Alert creation must respect the existing partial unique open-alert index and use alert services for upsert/resolve/emission behavior.
- Before changing deletion semantics, account for related Measurements and Alerts explicitly. Sensor deletion currently cascades to Measurements; space deletion is blocked while sensors exist.

## Validation, errors, security, and authorization

- Never implement or imply authentication merely because auth dependencies are installed. Authentication is planned and requires an approved design.
- Until authentication exists, preserve the existing development-only `DEV_OWNER_ID` ownership model and clearly label it as temporary in documentation/reviews.
- New REST endpoints require schema validation, finite-number checks where applicable, ObjectId validation, authorization/ownership checks, consistent status codes, and safe error messages.
- New Socket.IO events require authorization design, input validation, room-scoping, and listener cleanup on the client.
- Use Helmet/CORS intentionally. Any change to CORS origins, credentials, rate limiting, security headers, or environment configuration needs explicit review.
- Do not leak database errors, credentials, internal stack traces, or user-existence/ownership information in API responses.

## Testing and verification

- Add or update tests with every behavior change. Unit-test deterministic shared algorithms; test server validation, ownership, controller/service behavior, alert transitions, and socket room/event behavior; test client state/interaction paths when practical.
- Keep tests deterministic: mock time, random simulation, database access, and sockets as necessary.
- Run applicable checks before handoff:

```bash
npx vitest run shared/algorithms
npm run lint --workspace=client
npm run build
```

- The server's declared test command is `npm run test --workspace=server`; use it when server tests are added. Do not claim integration coverage if no database-backed test setup exists.

## Git workflow and checkpoints

- Inspect `git status --short` before editing. Preserve user changes and never reset, checkout, or delete unrelated work.
- Keep changes narrow and package-scoped. Do not make dependency changes unless required by the approved task.
- Before committing, review the diff, run relevant tests/builds, and document any verification gap.
- Use focused conventional-style commits (for example, `docs: document spatial API`) only when the user asks you to commit. Do not commit generated `dist`, `node_modules`, local environment files, logs, or secrets.
- For substantial changes, checkpoint after shared contracts/schema changes, then server API/service changes, then client integration, with tests passing at each stage.
