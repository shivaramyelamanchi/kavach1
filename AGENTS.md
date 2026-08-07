# Repository Guidelines

## Project Vision

Vajrakavach helps farmers make timely, practical crop-protection decisions. The project turns farmer profiles, crop stage, field geometry, and current weather into clear, stage-driven advisory reports. Recommendations must favor integrated pest management (IPM): monitoring, cultural practices, sanitation, drainage, and threshold-based action before chemical intervention.

## Current Architecture

`vajrakrishi_frontend/` is the React/Vite portal. `vajrakrishi_backend/` is the Express/MongoDB API. The independent advisory domain module lives in `vajrakrishi_backend/vajrakavach_engine/`; routes call it and persist its output as `Report` documents. Keep UI presentation, API access, persistence, and advisory rules separate.

## Advisory and Knowledge Philosophy

The workflow is: farmer data -> DAS calculation -> crop stage -> season and live weather -> field-edge/wind scouting -> knowledge lookup -> risk assessment -> report generation. Reports are **stage-driven**, not pest-driven: the crop's DAS-derived stage determines the applicable knowledge record, priorities, and visible sections.

`knowledge/cropKnowledge.json` is the single source of truth for crop-stage knowledge. It defines stage windows, threats, IPM-oriented precautions, recommended actions, report modes, and display flags. Never hardcode crop knowledge outside this file. Extend coverage by adding validated crop-stage records rather than embedding advice in routes, components, or services.

## Rules for Modifying Modules

- Never modify existing Advisory Engine logic without explicit approval.
- Always reuse an existing service before creating a new one.
- Do not duplicate business logic across routes, UI pages, schedulers, or engines.
- Keep modules narrowly focused and preserve the engine's independence from Express, MongoDB, and React.
- Ask for approval before destructive refactoring, schema replacement, broad moves, or removals.

## Coding and Folder Conventions

Use JavaScript with 2-space indentation and nearby file conventions. Use `camelCase` for functions/modules and `PascalCase` for React components/pages. Place backend models in `src/models/`, route handlers in `src/routes/`, configuration in `src/config/`, reusable frontend API clients in `src/services/`, pages in `src/pages/`, and shared UI in `src/components/`. Run `npm run lint` from `vajrakrishi_frontend/` for frontend changes.

## Future Intelligence Roadmap

Build the Visual Report Engine (VRE) as a separate backend service/job that consumes completed report data and produces visual artifacts; it must not change advisory decisions. Put it under `src/services/visualReportEngine/` with renderers, templates, and storage adapters.

Satellite Intelligence should become a separate data-provider layer that contributes field observations to reports. AI Detection should likewise be an isolated inference service with versioned inputs, confidence, and evidence. Both may enrich stage-driven reports, but neither may replace the knowledge base or duplicate Advisory Engine logic without approval.
