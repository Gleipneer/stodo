# HANDOFF TO BACKEND

This frontend now runs against a real local implementation:

- shared JSON Schema validation
- deterministic review generation
- IndexedDB persistence
- zip import/export of `stodo-project/` bundles

Any future Tauri/Rust/SQLite backend must preserve that behavior and contract surface.
The repo also contains a pre-AI scaffold for the upcoming pipeline under `src-tauri/` plus pipeline docs under `docs/openai-pipeline-v1_1/`.

## Non-Negotiable Rules

1. JSON artifacts remain canonical.
2. Schema validation stays mandatory on import, save and generated artifacts.
3. SQLite may index/cache data later, but it must not become the primary truth.
4. Frontend contract types must continue to mirror the shared schema files.
5. Import/export format must remain the exact `stodo-project/` zip layout already implemented.

## Current Frontend Boundary

The app talks through `src/data/adapters.ts`.

Current capabilities:

- `loadWorkspaceSnapshot(projectId?)`
- `selectProject(projectId)`
- `saveTaskState(state)`
- `importProject(file)`
- `validateProject(projectId)`
- `exportAuditBundle(projectId)`

Today those functions call the local store in `src/lib/project-store.ts`.
A backend integration should replace the storage implementation behind the same adapter surface, not rewire views directly.

## Existing Runtime Logic To Preserve

`src/lib/contracts.ts` already defines the frontend runtime rules:

- schema validation of all contract artifacts
- default `task_state.json` generation when missing
- deterministic `review_report.json` generation
- cross-artifact consistency checks on `planId`

If a backend takes over import/validate/export, it must produce the same logical outcomes for the same input bundle.

## Exact Project Format

```text
stodo-project/
  artifacts/
    plan.json
    source_manifest.json
    task_state.json
    review_report.json
    ip_plan.json
  sources/
    original/
      ...
    extracted/
      ...
```

Current frontend rules:

- `plan.json` and `source_manifest.json` are required on import
- `task_state.json` is generated if absent
- `review_report.json` is generated if absent or when the user presses `Validate`
- manifest paths must resolve to real files in the bundle
- `Project.id` and `Project.title` are derived from the plan

## Suggested Backend Swap

1. Keep `src/context/AppContext.tsx` and all pages unchanged.
2. Replace the internals of `src/data/adapters.ts` to call Tauri commands or another backend boundary.
3. Port `src/lib/contracts.ts` semantics into the backend if validation/review move server-side.
4. Preserve raw JSON strings so export can materialize the exact active artifacts.

## Pre-AI Scaffold Scope

The current scaffold already locks:

- pipeline artifact contracts
- pipeline job status model
- artifact version linkage
- command/service module boundaries

What it does not do yet:

- real OpenAI calls
- real PDF/image extraction
- real SQLite implementation behind the scaffold

## Current Verification Baseline

Before replacing the local implementation, the backend version should at minimum keep these behaviors green:

- app boots with valid project data
- step updates persist across reload
- review generation returns deterministic findings
- import accepts the exact bundle format
- export produces a zip containing artifacts and sources
