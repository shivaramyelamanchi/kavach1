# Visual Report Engine (VRE) Design

## 1. Objectives

The Visual Report Engine (VRE) is a proposed backend capability that converts a completed, persisted Vajrakavach advisory report into a farmer-readable visual artifact. Its objectives are to:

- present the existing stage-driven advisory clearly without changing advisory decisions;
- visualize the available field boundary, wind direction, scout start side, and inspection route;
- produce a durable artifact suitable for browser viewing, download, and future delivery channels; and
- preserve a reproducible link between the visual artifact and its source report.

VRE is not currently implemented. It must remain downstream of the Advisory Engine and must not introduce pest-driven recommendations or crop knowledge outside `cropKnowledge.json`.

## 2. Scope

### In scope

- Rendering a completed `Report` and its associated `Farmer` data.
- HTML report composition and conversion to image and/or PDF artifacts.
- SVG field-intelligence visualization from existing `fieldCoordinates` and advisory scout data.
- Artifact status, retrieval, retry, and storage integration.

### Out of scope

- Changing DAS, stage, knowledge-base, weather, risk, or recommendation logic.
- Making agronomic decisions, collecting imagery, or calculating new field zones.
- Replacing the existing React report-detail page.
- Implementing satellite, AI detection, notification, or analytics capabilities.

## 3. High-Level Architecture

VRE should run after a report has been generated and saved. The report is the immutable source for advisory content; the farmer supplies the field geometry and identity context.

```text
Existing report generation
  → persist Report(advisory, farmer reference)
  → enqueue VRE generation request
  → load Report + Farmer snapshot/input
  → validate and build visual-report view model
  → render HTML template + inline SVG field panel
  → render artifact (PDF and/or PNG)
  → store artifact outside MongoDB documents
  → persist artifact metadata and generation status
  → expose status/artifact through REST API and React UI
```

The generation job must be independent from the request that creates the advisory. A report remains usable if VRE fails or is pending.

## 4. Proposed Folder Structure

This is a proposed backend addition; none of these folders currently exist.

```text
vajrakrishi_backend/
  src/
    services/
      visualReportEngine/
        index.js                 VRE public orchestration interface
        reportViewModel.js       Report/Farmer to render-ready data
        validation.js            Input and artifact-state validation
        templates/               HTML visual-report templates
        svg/                     Field, wind, route, and legend builders
        renderers/               HTML-to-PDF and HTML-to-image adapters
        storage/                 Local/object storage adapter boundary
    jobs/
      generateVisualReport.js    Asynchronous job entry point
    routes/
      visualReportRoutes.js      Proposed VRE HTTP endpoints
```

The VRE should reuse existing report and farmer retrieval behavior rather than duplicate it. It should consume advisory output only; it must not import or alter Advisory Engine decision modules.

## 5. Service Responsibilities

| Service | Responsibility |
|---|---|
| VRE orchestrator | Coordinates validation, view-model construction, rendering, storage, and status transitions. |
| Report view-model builder | Selects and formats existing farmer/report/advisory values for presentation. It contains no agronomic rules. |
| SVG field service | Converts valid coordinate pairs and existing scouting output into a display-only diagram. |
| HTML template service | Produces an accessible, printable stage-driven report layout. |
| Renderer adapter | Converts HTML to the configured artifact types behind a replaceable interface. |
| Storage adapter | Writes artifacts and returns stable keys/URLs without coupling templates to a storage provider. |
| Job entry point | Executes rendering outside the report-generation request and records failure context. |

## 6. Proposed API Endpoints

These are proposed endpoints, not current APIs.

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/reports/:id/visual-report` | Request generation or regeneration for an existing report. |
| GET | `/api/reports/:id/visual-report` | Return artifact status and metadata for the report. |
| GET | `/api/reports/:id/visual-report/download` | Deliver or redirect to an authorized completed artifact. |
| DELETE | `/api/reports/:id/visual-report` | Remove an artifact only under an approved retention policy. |

The request endpoint should return promptly with a generation identifier/status rather than wait for rendering. Status values should distinguish `pending`, `processing`, `ready`, and `failed`. Existing report-generation endpoints should continue to return the base report even if no visual artifact exists.

## 7. HTML Rendering Pipeline

1. Resolve the report by ID and its farmer reference; reject missing records.
2. Build a render view model from the stored advisory and farmer values.
3. Validate display data, especially field coordinates and conditional advisory sections.
4. Render an HTML document using only the view model and a versioned template.
5. Inline the SVG field-intelligence panel, report styles, and required branding assets.
6. Pass the self-contained HTML to a renderer adapter.
7. Validate generated bytes, store the artifact, and persist metadata.

The template should show crop, DAS, stage, season, weather values, risk, today's action, precautions, recommended actions, and only the pest/disease/scouting sections enabled by the report's existing flags. It must represent unavailable data as unavailable; it must not infer missing information.

## 8. SVG Field Intelligence

The SVG panel is a visual explanation of existing data, not a geospatial map or a precision-navigation product. It should include:

- field polygon or a clearly labelled unavailable-state panel;
- north indicator and legend;
- wind arrow and compass label from `advisory.windDirection` when scouting is enabled;
- scout start marker using `advisory.scoutStartSide` and `advisory.scoutCoordinates`;
- a suggested walking path;
- a highlighted priority inspection zone; and
- accessible text alternatives containing the same guidance.

SVG dimensions should use a fixed view box so output remains sharp in PDFs and images. Rendered coordinates must never be exposed as a substitute for GPS navigation.

## 9. Field Polygon Generation from `fieldCoordinates`

The current model stores field points as `[latitude, longitude]` pairs. VRE should validate that points are finite numeric values, that at least three non-duplicate points exist, and that the resulting bounds are non-zero. The current Add Farmer form collects four points, but VRE should not assume exactly four.

For a valid polygon, normalize longitude across the horizontal SVG range and latitude across the vertical range, inverting the vertical axis so north appears at the top. Apply padding to keep markers visible, preserve relative proportions, then join ordered input points and close the polygon. VRE should preserve the supplied ordering; it must not claim to repair self-intersections or determine legal field boundaries.

If coordinates are absent, malformed, degenerate, or cannot be rendered, generate the report without the field panel and show a clear `Field boundary unavailable` state. This should not fail the complete visual report.

## 10. Wind Direction Rendering

When `showScoutSection` is true and `windDirection` is one of the existing eight compass values, draw a labelled arrow in the corresponding direction. The label must describe the reported wind direction and visually distinguish wind from the proposed inspection route. If wind data is blank or invalid, omit the arrow and state that wind direction is unavailable.

## 11. Scout Start Marker

Use `scoutCoordinates` as the primary marker position when it contains a point matching the polygon input. Otherwise, derive a display-only edge anchor from `scoutStartSide` using the polygon's current bounding box. The marker label should repeat the report's existing scout-side phrase (for example, `Start inspection: West side`). No new start-side decision may be made by VRE.

## 12. Walking Path Rendering

The walking path should be a dashed, directional overlay beginning at the scout marker and traversing the field in a simple, legible sweep pattern. It is a visual aid, not an optimized route. It must be omitted if there is no valid polygon or scout location.

The path must be generated from the current report's stage-driven scouting direction. It may use a consistent visual sweep independent of crop type, but must not encode pest-specific or crop-specific logic. The legend should identify it as a suggested inspection path.

## 13. Priority Inspection Zone

The initial priority zone should be a translucent region adjacent to the selected scout edge or corner, sized as a visual fraction of the normalized polygon. Its accompanying label should use the report's existing `scoutingFocus` and/or `todayPriority`; it must not identify a new threat zone.

If the advisory hides the scouting section, VRE should not render this zone. Future observational systems may supply explicit zones, but those inputs do not exist today.

## 14. Image Generation Pipeline

The rendering interface should support at least HTML-to-PDF and HTML-to-PNG output. A renderer implementation is deliberately not selected in this design because no rendering dependency currently exists in the repository.

```text
Versioned template + view model + SVG
  → self-contained HTML
  → renderer adapter
  → PDF and/or PNG bytes
  → validation (type, size, readability)
  → storage adapter
  → artifact metadata/status
```

The PDF should be the archival/print format. PNG is appropriate for preview and future messaging use. Rendering must use fixed fonts, embedded assets, deterministic template versions, and a bounded page size to reduce layout differences between environments.

## 15. Storage Strategy

Store generated binary artifacts outside the `Report` document. MongoDB should retain metadata only: report reference, artifact ID, format, content type, storage key, byte size, checksum, template version, source report timestamp/version, status, error code, and creation/update timestamps.

Use a storage adapter so local development storage and a future object-storage provider can share the same contract. Artifact keys should be opaque and namespaced by report ID and generation ID; do not derive public paths from farmer names or mobile numbers. Downloads should be authorized through the API or use short-lived signed access, depending on the eventual authentication design.

Define retention, regeneration, and deletion policy before enabling destructive artifact endpoints. A regenerated artifact should create a new generation record or safely replace a versioned key, preserving traceability.

## 16. Future Satellite Integration

**Future Roadmap — not implemented.** Satellite Intelligence may later provide time-stamped field observations or layers. VRE should anticipate an optional overlay contract containing source, capture time, field alignment confidence, legend, and rendering bounds.

Satellite data must remain an enrichment layer. It should not alter DAS, stage, crop knowledge, risk logic, or recommendations unless a separately approved Advisory Engine change defines that behavior. Until then, VRE may display the data source and observation but must not convert it into agronomic guidance.

## 17. Future AI Detection Overlays

**Future Roadmap — not implemented.** An AI Detection Engine may later provide detections with geometry, class, confidence, model version, capture time, and evidence reference. VRE can reserve an overlay layer for these annotations.

Detections must be visibly distinguished from knowledge-base advice and must show confidence/evidence context. Low-confidence or unverified detections should not be presented as confirmed pests or diseases. VRE must not classify images itself and must not duplicate AI inference logic.

## 18. Error Handling

- Validate report existence, farmer availability, and advisory shape before rendering.
- Treat missing optional sections and invalid field geometry as degradations, not reasons to discard a text-only visual report.
- Treat renderer, template, storage, and job failures as recoverable; record a safe error code and retry eligibility.
- Do not expose stack traces, provider credentials, filesystem paths, or raw internal renderer errors to API clients.
- Make generation idempotent per report/template/output combination to prevent duplicate artifacts from retries.
- Keep the original persisted report unchanged when VRE fails.

## 19. Performance Optimization

- Generate artifacts asynchronously and use bounded worker concurrency.
- Reuse a stable renderer process/resource pool where the selected renderer supports it.
- Cache only completed artifacts keyed by source-report and template version; invalidate on approved regeneration or source change.
- Keep SVG geometry lightweight and avoid external network resources during rendering.
- Render preview/image variants from a common view model rather than recomputing advisory logic.
- Set artifact-size, render-time, and queue-time limits with observable metrics.

## 20. Security

- Validate report IDs and all field/render input server-side.
- Escape all report and farmer text before HTML rendering; never inject raw values into templates.
- Block remote asset loading, arbitrary URLs, and executable content in the renderer.
- Use least-privilege credentials for storage and retain them only in environment configuration.
- Apply authentication and authorization before generation, status, download, or deletion endpoints are exposed; authentication does not currently exist in the repository.
- Avoid exposing mobile numbers, exact coordinates, and internal storage keys in publicly shareable artifacts unless an approved privacy policy permits it.
- Log generation events with report/artifact identifiers, not sensitive payloads.

## 21. Development Phases

### Phase 1 — Contract and foundation

Define the artifact metadata model, view-model contract, status lifecycle, route authorization approach, and renderer/storage adapter interfaces. Add tests for validation and report-to-view-model mapping.

### Phase 2 — Text-first visual report

Produce a versioned HTML/PDF report from an existing stored report, including only current advisory fields and conditional sections. Add asynchronous generation, status retrieval, and local-development storage.

### Phase 3 — Field Intelligence SVG

Add polygon, compass, wind, scout marker, walking path, and priority-zone rendering with robust unavailable states and accessibility text.

### Phase 4 — Production hardening

Add object storage, observability, retries, bounded workers, retention controls, artifact integrity checks, and authorized downloads.

### Phase 5 — Planned Extensions

Introduce satellite and AI overlay contracts only after their source systems, data quality, privacy controls, and Advisory Engine integration rules have been approved. Add analytics and notification consumers only after VRE artifacts and access rules are stable.

## Approval Boundary

This document is a design proposal only. Implementing VRE requires approval before modifying the Report model, adding dependencies, creating routes/jobs/services, changing storage behavior, or integrating frontend controls. Existing Advisory Engine logic remains unchanged unless separately approved.
