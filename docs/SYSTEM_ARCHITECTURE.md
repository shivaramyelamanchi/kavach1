# Vajrakavach System Architecture

## 1. Project Overview

Vajrakavach is a crop-advisory application. It stores farmer and field details, uses the farmer's crop and sowing date to determine crop stage, obtains current weather, and produces a stage-based advisory report with risk, monitoring, scouting, and recommended-action data.

The current objective is to support farmer registration, manual report generation, report history, and report viewing through a React portal. A standalone script also generates reports for farmers whose latest report is older than one day.

**Technology stack**

- Frontend: React 19, React Router, Vite, Axios, ESLint.
- Backend: Node.js, Express 5, CommonJS, Axios, dotenv, CORS.
- Persistence: MongoDB through Mongoose.
- External data: Open-Meteo forecast API for current weather.
- Advisory knowledge: local JSON data.

## 2. Repository Structure

```text
vajrakrishi_frontend/                 React/Vite single-page application
  src/pages/                          Route-level screens
  src/components/                     Shared navigation UI
  src/layouts/                        Application shell
  src/services/                       Axios API wrappers

vajrakrishi_backend/                  Express/MongoDB application
  server.js                           HTTP server entry point
  dailyScheduler.js                   Standalone report-generation script
  src/config/db.js                    MongoDB connection helper
  src/models/                         Farmer and Report Mongoose schemas
  src/routes/                         Farmer and report route handlers
  vajrakavach_engine/                 Framework-independent advisory module
    knowledge/cropKnowledge.json      Crop-stage advisory records
```

The advisory engine is within the backend repository but does not import Express, Mongoose, or React code.

## 3. Backend Architecture

### Express application

`server.js` loads environment variables, enables CORS and JSON request parsing, connects to MongoDB, mounts routes, and listens on `PORT` or port `5000`.

### Routes and controllers

`src/routes/farmerRoutes.js` and `src/routes/reportRoutes.js` contain both Express route definitions and their handlers. There is no separate `controllers/` directory or controller layer currently implemented. Route handlers directly use Mongoose models and, for report creation, the advisory engine.

### Services

There is no general backend `src/services/` layer. The advisory engine contains focused service-style modules for stage, season, weather, and candidate-pest lookup.

### Models and database configuration

`src/config/db.js` calls `mongoose.connect(process.env.MONGO_URI)` and terminates the process if connection fails. The backend uses `Farmer` and `Report` Mongoose models described in [Database Models](#10-database-models).

### Scheduler and report generation

`dailyScheduler.js` connects to MongoDB, reads all farmers, finds each farmer's newest report, and creates a new report if none exists or it is at least one day old. It executes once when the script runs; no cron configuration, queue, or recurring scheduler is present in the repository.

The manual route and scheduler both call `generateAdvisory`, then create a `Report` document with the farmer ID, farmer name, generated advisory object, and status `Generated`.

## 4. Frontend Architecture

The frontend is a React application bootstrapped by `src/main.jsx`; `App.jsx` supplies `BrowserRouter` routes. `MainLayout` composes the persistent `Sidebar` and `NavBar` around page content.

### Pages

- `DashboardPage`: presentation dashboard with static statistics and feature descriptions.
- `FarmersPage`: farmer directory.
- `AddFarmerPage`: farmer and four-point field-coordinate entry form.
- `FarmerDetailsPage`: farmer record view, report-generation trigger, edit/history navigation.
- `EditFarmerPage`: farmer update form.
- `ReportsPage`: all-report directory.
- `FarmerReportsPage`: report history for one farmer.
- `ReportDetailsPage`: conditional display of the persisted advisory object.
- `SettingsPage`: local presentation state; it is not connected to a backend settings API.

### Components, services, and routing

`Sidebar` and `NavBar` are the current shared components. `farmerApi.js` and `reportApi.js` wrap Axios requests to the backend at hard-coded `http://localhost:5000` URLs. Routes include `/`, `/farmers`, `/farmers/add`, `/farmers/:id`, `/farmers/:id/edit`, `/farmers/:id/reports`, `/reports`, `/reports/:id`, and `/settings`.

## 5. Advisory Engine Architecture

`vajrakavach_engine/advisoryEngine.js` orchestrates the implemented advisory flow. Its input is farmer data containing `crop`, `sowingDate`, `latitude`, `longitude`, and `fieldCoordinates`.

```text
Farmer record
  │ crop, sowing date, coordinates, field points
  ▼
calculateDas ──► days after sowing (DAS)
  ▼
stageService ──► crop stage from cropKnowledge.json
  ▼
seasonService ─► Kharif, Rabi, or Summer from current month
  ▼
weatherService ─► Open-Meteo current temperature, humidity, rainfall, wind
  ▼
fieldEngine + windEngine ─► field edges and scout starting side
  ▼
candidatePestService ─► stage-specific advisory content
  ▼
riskEngine ──► score, level, and reasons
  ▼
reportGenerator ─► advisory payload
  ▼
Report model ──► MongoDB
```

`calculateDas.js` subtracts the supplied sowing date from the current date. `stageService.js` finds a matching crop/DAS range. `seasonService.js` maps calendar months to seasons. `weatherService.js` calls Open-Meteo and converts wind degrees into one of eight compass directions. `fieldEngine.js` finds north, south, east, and west extrema from coordinate pairs, while `windEngine.js` selects a scout start side and points from wind direction.

`candidatePestService.js` returns the matching stage record's concerns, precautions, actions, report mode, and visibility flags. When no record is found, it returns a general-monitoring fallback.

`riskEngine.js` is implemented to score stage importance, humidity, and seasonal sensitivity. However, the current call in `advisoryEngine.js` passes `(stage, season, weather)` while the function signature expects `(record, weather, season)`. The available implementation therefore does not supply the risk engine with the expected knowledge record and weather object; this is a current behavior issue, not an unimplemented feature.

`reportGenerator.js` converts the intermediate values into the advisory shape stored on a `Report` document. It conditionally blanks pest, disease, wind, and scouting fields based on the knowledge record's display flags.

## 6. Knowledge Base Architecture

`vajrakavach_engine/knowledge/cropKnowledge.json` is an array of crop-stage records. The repository currently contains records for Redgram, Groundnut, Chilli, Castor, Cotton, and Maize. Each record includes:

- crop name, stage name, and inclusive `DASStart`/`DASEnd` range;
- primary and secondary pests, major disease, scouting focus, and precautions;
- `stageImportance` and `seasonSensitivity` fields used by the risk-engine implementation;
- `todayPriority`, `recommendedActions`, and `reportMode`;
- `showPestSection`, `showDiseaseSection`, and `showScoutSection` display flags.

The engine first uses the data to find the stage, then finds the crop/stage record again to obtain advisory content. This implements a stage-based advisory model: the report is selected by the crop lifecycle stage rather than by an externally reported pest. `ReportDetailsPage` uses the visibility flags to render pest, disease, and scouting sections conditionally.

## 7. Data Flow

```text
Farmer entry/update in React
  → REST API (/api/farmers)
  → Farmer collection in MongoDB
  → manual report request or dailyScheduler.js
  → Farmer data passed to Advisory Engine
  → generated advisory object
  → Report collection in MongoDB
  → REST API (/api/reports)
  → React report directories and ReportDetailsPage
```

The report stores the generated advisory output; the frontend does not run advisory calculations. The current frontend can create farmers, request report generation, list reports, and render saved report data.

## 8. Existing Modules

| Module | Responsibility |
|---|---|
| `server.js` | Starts Express and mounts API routes. |
| `dailyScheduler.js` | One-run batch creation of missing/daily farmer reports. |
| `db.js` | Connects Mongoose using `MONGO_URI`. |
| `Farmer.js` | Defines persisted farmer data. |
| `Report.js` | Defines persisted report data. |
| `farmerRoutes.js` | Farmer create, list, retrieve, and update handlers. |
| `reportRoutes.js` | Report generation, list, retrieve, and farmer-history handlers. |
| `advisoryEngine.js` | Coordinates advisory generation. |
| `calculateDas.js` | Calculates days after sowing. |
| `stageService.js` | Finds stage by crop and DAS. |
| `seasonService.js` | Determines season by calendar month. |
| `weatherService.js` | Fetches current weather and maps wind direction. |
| `candidatePestService.js` | Retrieves stage-specific advisory content. |
| `riskEngine.js` | Calculates risk score, label, and reasons. |
| `fieldEngine.js` | Finds field-edge coordinate points. |
| `windEngine.js` | Selects scouting direction and starting points. |
| `reportGenerator.js` | Shapes the final advisory payload. |

## 9. Existing APIs

| Method | Endpoint | Current behavior |
|---|---|---|
| GET | `/` | Returns backend-running text. |
| POST | `/api/farmers` | Creates a farmer from request body. |
| GET | `/api/farmers` | Returns all farmers. |
| GET | `/api/farmers/:id` | Returns one farmer or 404. |
| PUT | `/api/farmers/:id` | Updates one farmer or 404. |
| POST | `/api/reports/generate/:farmerId` | Generates and persists an advisory report. |
| GET | `/api/reports` | Returns all reports. |
| GET | `/api/reports/test` | Returns route test text. |
| GET | `/api/reports/farmer/:farmerId` | Returns a farmer's reports, newest first. |
| GET | `/api/reports/:id` | Returns one report or 404. |

No delete, authentication, authorization, pagination, filtering, settings, notification, visual-report, satellite, or AI-detection API is currently implemented.

## 10. Database Models

### Farmer

`Farmer` has timestamps and stores `name` and `mobile` as required strings, plus optional `village`, `crop`, `variety`, `sowingDate`, `latitude`, `longitude`, and `fieldCoordinates`. `fieldCoordinates` defaults to an array of numeric coordinate pairs.

### Report

`Report` has timestamps and stores an optional `farmerId` reference to `Farmer`, `farmerName`, required `advisory` object, and `status` defaulting to `Generated`. The advisory is stored as a generic object rather than a nested typed schema.

## 11. Project Conventions

- Backend uses CommonJS (`require`/`module.exports`); frontend uses ES modules.
- JavaScript is the current language; no TypeScript configuration is present.
- React components and page files use `PascalCase`; functions and service modules use `camelCase`.
- Most frontend pages use inline style objects. `EditFarmerPage` also uses Tailwind-style class names, but no Tailwind package or configuration is present in this repository.
- ESLint is configured for frontend JavaScript/JSX, React Hooks, and React Refresh. No backend linter or automated test framework is configured.
- API responses generally use `{ success, data }`; list routes also include `count`.

## 12. Current Strengths

- The advisory engine is isolated from web and persistence frameworks.
- Crop-stage content is externalized in a reusable JSON knowledge base.
- Existing modules separate DAS, stage, season, weather, field geometry, wind, content lookup, risk, and report shaping.
- Generated reports preserve an advisory snapshot with timestamps.
- The frontend already supports the central farmer-to-report journey and conditional report sections.

## 13. Current Technical Debt

- The risk-engine call/signature mismatch prevents it from receiving the inputs it expects.
- There is no dedicated controller or backend service layer, request validation middleware, consistent error middleware, or API versioning.
- No automated test runner is configured. The root backend `test.js` imports a path not present in the repository; the engine `index.js` contains placeholder sample syntax.
- Weather requests lack timeout, retry, cache, fallback, and input validation behavior in the current code.
- Crop values and field coordinates have limited schema validation; missing field point values can be converted to zero in the add-farmer UI.
- Frontend API URLs are hard-coded, and dashboard/navbar/settings values are static or local state.
- CORS is unrestricted and no authentication or authorization implementation exists.
- `dailyScheduler.js` has no built-in recurring schedule, concurrency control, or per-farmer failure isolation.
- Debug logging and style inconsistencies remain in application code.

## 14. Planned Extensions

The following are **Future Roadmap** items only. They are not implemented in the current repository.

- **Visual Report Engine (VRE):** generate visual/PDF-style report artifacts from completed advisory reports.
- **Satellite Intelligence:** provide field or satellite-derived observations that may enrich reports.
- **AI Detection Engine:** supply inference results from agricultural imagery or other detection inputs.
- **Analytics Engine:** aggregate operational and advisory data for trends, metrics, or dashboards.
- **Notification Engine:** deliver advisory notifications through channels such as SMS or other messaging providers.

Repository documentation mentions infographic reports, device detections, and WhatsApp automation as future improvements. No implementation, data model, API, or integration contract for these extensions is currently available, so their detailed behavior cannot be determined from the repository.
