# NULLSPACE

NULLSPACE is a TypeScript spatial-intelligence prototype for modelling indoor spaces, placing virtual sensors in a 3D scene, simulating readings, storing those readings, and surfacing operational alerts. Its long-term direction is a trustworthy platform for understanding environmental conditions across physical spaces. The repository currently provides the foundations for that direction; it is not yet an authenticated, production-ready multi-user platform.

## Problem and objectives

Physical-space data is easier to understand when measurements are connected to a map of the space that produced them. NULLSPACE currently addresses that problem by letting a development user create projects and spaces, place sensors in an interactive 3D room, generate simulated readings, persist them, and inspect alert and analytic signals.

Current objectives visible in the code are:

- Model projects, spaces, sensors, measurements, and alerts in MongoDB.
- Render a selectable room and sensor placement layer using React Three Fiber.
- Persist generated sensor readings and detect threshold and statistical anomalies.
- Present a temperature heatmap, descriptive metrics, and alert updates in the client.

## Delivery status

### Implemented and verified

- Project, space, and sensor CRUD routes (projects are archived rather than deleted).
- A browser workflow for creating projects/spaces, selecting a space, placing sensors, editing sensor names, changing sensor status, and deleting sensors.
- A 3D room with orbit controls, grid/floor/room geometry, clickable placement plane, sensor markers, and an interpolated temperature heatmap.
- In-memory sensor-reading simulation every two seconds and persistence of active sensor measurements every ten seconds while the client is mounted.
- MongoDB persistence for projects, spaces, sensors, measurements, and alerts.
- Threshold-based alerts using shared per-sensor-type limits, and statistical anomaly alerts using up to 30 historical measurements after at least 10 samples.
- Socket.IO project rooms and `alert:updated` events; the client joins the selected space's project room.
- Client-side statistics, Z-score display, and approximate sensor-coverage calculation.
- Shared TypeScript types, Zod request schemas, constants, distance/IDW/statistics algorithms, and unit tests for the shared algorithms.

### Partially implemented

- Ownership is temporarily enforced by matching every accessible project to a single configured `DEV_OWNER_ID`. There is no User model, login flow, token validation, or authorization middleware.
- Alert handling supports reading and acknowledgement. The server resolves open alerts automatically when later readings return to normal, but there is no manual resolution route or alert-management UI beyond acknowledgement.
- The API exposes CRUD operations more broadly than the current UI uses; project and space update/delete/archive controls are not implemented in the client.
- Dependencies include `bcryptjs`, `jsonwebtoken`, `express-rate-limit`, and `supertest`, but the current source does not implement authentication, apply a rate limiter, or contain API integration tests.

### Planned / not present in the verified code

- Real sensor-device ingestion, user accounts, authentication, roles, and multi-user authorization.
- Production deployment, migrations/seeding, CI workflows, observability, API versioning, and a global error middleware.
- Client routing (although `react-router-dom` is installed), code-splitting, and a production performance budget.

## Technology stack

- **Client:** React 19, TypeScript, Vite, Zustand, Axios, Socket.IO Client, Three.js, React Three Fiber, and Drei.
- **Server:** Node.js, Express 5, TypeScript, Mongoose, Socket.IO, Zod, Helmet, CORS, and dotenv.
- **Database:** MongoDB.
- **Shared workspace:** TypeScript contracts, Zod schemas, constants, and spatial/analytics algorithms.
- **Tooling:** npm workspaces, `concurrently`, TypeScript, Vitest, and Oxlint.

## Monorepo architecture

The root npm workspace coordinates three packages. `client` imports contracts and algorithms from `@nullspace/shared`; `server` uses the same package for validation types, sensor constants, and alert thresholds. The Express server owns database access and Socket.IO. The browser communicates with the server's REST API and Socket.IO endpoint; it does not connect to MongoDB directly.

```text
Browser (React + Three.js + Zustand)
  ├── REST /api/* ────────────────> Express controllers/services ──> MongoDB
  └── Socket.IO project room <──── Socket.IO alert emitter
                                      ↑
                                  @nullspace/shared
                         types, schemas, constants, algorithms
```

## Repository layout

```text
.
├── client/
│   └── src/
│       ├── app/                 # Root application composition
│       ├── components/          # General UI components
│       ├── features/spatial/    # 3D scene, analytics UI, hooks, simulation
│       ├── services/            # Axios REST and Socket.IO clients
│       └── stores/              # Zustand spatial and alert state
├── server/
│   └── src/
│       ├── config/              # MongoDB connection
│       ├── models/              # Mongoose models
│       ├── modules/             # Route/controller/validation modules
│       ├── services/            # Alert and anomaly processing
│       ├── socket/              # Socket.IO initialization and emitters
│       └── spatial-engine/      # Placeholder algorithm files
├── shared/
│   ├── algorithms/              # Tested distance, IDW, statistics, coverage
│   ├── constants/               # Sensor, space, spatial, alert thresholds
│   ├── schemas/                 # Zod request schemas
│   └── types/                   # Cross-package TypeScript contracts
├── docs/                        # Present but empty at inspection time
├── scripts/                     # Present but empty at inspection time
├── package.json                 # Root workspace scripts
└── package-lock.json            # npm lockfile (lockfileVersion 3)
```

## Installation and local development

Prerequisites: a compatible Node.js/npm installation and a reachable MongoDB deployment. Install the locked workspace dependencies from the repository root:

```bash
npm install
```

Create local environment files yourself as appropriate; do not commit them. Supply the required server variables, then start both development servers:

```bash
npm run dev
```

The Vite client defaults to port 5173. The Express server defaults to port 5000. The client defaults to `http://localhost:5000/api` when its API URL is not configured.

### Environment variable names

Only the following names are read by the verified source. Values are intentionally not documented here.

| Package | Variable | Purpose |
| --- | --- | --- |
| server | `MONGODB_URI` | MongoDB connection string; startup requires it. |
| server | `PORT` | HTTP/Socket.IO port; defaults to `5000`. |
| server | `CLIENT_URL` | CORS origin for Express and Socket.IO; defaults to `http://localhost:5173`. |
| server | `DEV_OWNER_ID` | Valid MongoDB ObjectId used as the temporary development owner. |
| client | `VITE_API_URL` | REST API base URL; also derives the Socket.IO origin. |

## npm scripts

| Command | Scope | Result |
| --- | --- | --- |
| `npm run dev` | root | Runs client and server development processes concurrently. |
| `npm run dev:client` | root | Runs the Vite client development server. |
| `npm run dev:server` | root | Runs the server with `tsx watch`. |
| `npm run build` | root | Builds shared, then client, then server. |
| `npm run dev --workspace=client` | client | Starts Vite. |
| `npm run build --workspace=client` | client | Type-checks/bundles the client. |
| `npm run lint --workspace=client` | client | Runs Oxlint. |
| `npm run preview --workspace=client` | client | Serves the Vite production build. |
| `npm run dev --workspace=server` | server | Starts the server in watch mode. |
| `npm run build --workspace=server` | server | Compiles server TypeScript. |
| `npm run start --workspace=server` | server | Runs `dist/server.js`. |
| `npm run test --workspace=server` | server | Runs Vitest from the server workspace. |
| `npm run build --workspace=shared` | shared | Emits the shared package. |

## REST API

All resource endpoints are mounted beneath `/api`. Responses generally include `success` and `data`; collection responses also include `count`. List alert endpoints add pagination metadata. Request shapes are enforced with Zod where the corresponding controller uses a schema.

| Method | Path | Verified behavior |
| --- | --- | --- |
| `GET` | `/api/health` | Returns service health and timestamp. |
| `POST` | `/api/projects` | Creates a project for `DEV_OWNER_ID`. |
| `GET` | `/api/projects` | Lists that owner's projects. |
| `GET` | `/api/projects/:id` | Gets an owned project. |
| `PATCH` | `/api/projects/:id` | Updates name, description, and/or status. |
| `PATCH` | `/api/projects/:id/archive` | Sets project status to `archived`. |
| `POST` | `/api/spaces` | Creates a space in an owned project. |
| `GET` | `/api/spaces/project/:projectId` | Lists an owned project's spaces. |
| `GET` | `/api/spaces/:id` | Gets an owned space. |
| `PATCH` | `/api/spaces/:id` | Updates name, type, and/or dimensions. |
| `DELETE` | `/api/spaces/:id` | Deletes a space only when it contains no sensors. |
| `POST` | `/api/sensors` | Creates a sensor for an owned project/space. |
| `GET` | `/api/sensors/project/:projectId` | Lists sensors for an owned project. |
| `GET` | `/api/sensors/space/:spaceId` | Lists sensors for an owned space. |
| `GET` | `/api/sensors/:id` | Gets an owned sensor. |
| `PATCH` | `/api/sensors/:id` | Updates sensor name, type, position, and/or unit. |
| `PATCH` | `/api/sensors/:id/status` | Sets `active`, `inactive`, or `maintenance`. |
| `DELETE` | `/api/sensors/:id` | Deletes a sensor and its measurements. |
| `POST` | `/api/measurements` | Records a measurement for an active owned sensor; evaluates alerts. |
| `GET` | `/api/measurements/sensor/:sensorId` | Returns latest measurements; `limit` defaults to 100 and caps at 500. |
| `GET` | `/api/measurements/project/:projectId` | Returns latest project measurements with the same limit handling. |
| `GET` | `/api/alerts/project/:projectId` | Lists project alerts; supports `page`, `limit` (max 100), `status`, and `severity`. |
| `GET` | `/api/alerts/space/:spaceId` | Lists space alerts with the same filters. |
| `GET` | `/api/alerts/:alertId` | Gets an owned alert. |
| `PATCH` | `/api/alerts/:alertId/acknowledge` | Acknowledges an active alert. |
| `POST` | `/api/test/shared-validation` | Development diagnostic for the shared project schema. |
| `POST` | `/api/test/sensor-validation` | Development diagnostic for the shared sensor schema. |

Socket.IO accepts `join-project` and `leave-project` with a valid MongoDB project ID, placing the client in `project:<projectId>`. Alert changes are emitted to that room as `alert:updated`.

## Database model relationships

- **Project** belongs to an `ownerId` that references `User`, although no User model exists in this repository. It contains name, optional description, active/archived status, and a nested manual timestamp object.
- **Space** belongs to one Project and stores a name, type (`room`, `office`, `warehouse`, `custom`), and positive width/height/depth dimensions.
- **Sensor** belongs to one Project and Space. It stores a type, active/inactive/maintenance status, x/y/z position, unit, and manual timestamp object.
- **Measurement** belongs to Sensor, Project, and Space, storing value, unit, and `recordedAt`.
- **Alert** belongs to Project, Space, and Sensor. It stores sensor metadata, threshold/anomaly source and type, severity/status, observed/threshold values, timestamps, and an internal `isOpen` deduplication flag.

Mongoose indexes support common project/space/sensor time-series queries. A partial unique Alert index permits only one open alert for a given sensor/type/source tuple.

## Spatial and analytic algorithms

The shared package is the canonical implementation used by the client:

- 2D Euclidean distance over x/z coordinates.
- Inverse Distance Weighting (default power 2; optional maximum distance) for the temperature heatmap.
- Descriptive statistics: count, mean, median, min, max, and population standard deviation.
- Client-side Z-score anomaly detection (default threshold 2).
- Grid-sampled coverage estimation using a default 0.5 m spacing.

The server also applies a separate historical anomaly evaluator: a sample standard deviation over the latest 30 prior readings, requiring at least 10 readings, with anomaly threshold `|z| >= 3` and critical severity at `|z| >= 5`. Shared per-type threshold constants drive high/low threshold alerts.

`server/src/spatial-engine/algorithms/` contains only comment placeholders and is not an implemented alternative algorithm engine.

## Testing and verification

The repository currently has two Vitest files under `shared/algorithms`, containing 10 unit tests for IDW and analytics. There is no checked-in Vitest configuration, frontend test suite, API/controller test suite, or CI configuration.

Run the verified shared tests from the repository root:

```bash
npx vitest run shared/algorithms
```

Build all workspaces:

```bash
npm run build
```

## Current limitations and roadmap

Prioritize authentication and authorization before treating the application as multi-user or exposing it publicly. Replace `DEV_OWNER_ID` with authenticated identity, add a User model/migrations as needed, enforce authorization in middleware, and protect both REST and Socket.IO handshakes. Apply the installed rate-limiting dependency, add production-safe configuration validation, and remove diagnostic routes from production exposure.

Subsequent work should add test coverage around routes, services, authorization, socket behavior, and 3D interactions; establish CI; add error middleware and observability; define data retention/device ingestion; and address bundle size via route/component code-splitting. Any database or API changes should be versioned and migration-aware.

The production build currently succeeds but Vite reports a minified client JavaScript chunk of approximately 1.37 MB (about 385 kB gzip), above its 500 kB warning threshold.
