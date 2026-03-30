# STODO Exec

STODO is a desktop-first execution and audit UI for contract-driven step-by-step plans.

This repo currently ships a working Vite/React implementation with:

- local persistence in browser IndexedDB
- runtime validation against shared JSON Schema files
- deterministic review generation
- zip import/export of `stodo-project/` bundles
- a seeded demo project so the app starts in a usable state on first launch

There is no Tauri shell, Rust backend or SQLite implementation in this repo yet.

## Contract Source Of Truth

Runtime validation is driven by the shared schema files in `../stodo-contract/schemas/`.
`src/types/contracts.ts` mirrors those schemas for TypeScript use in the frontend.

## Running

```bash
npm install
npm run dev
```

Default dev URL: `http://localhost:8080` unless overridden.

## What Works

- app boots with a real demo project loaded from `public/demo-project/stodo-project/`
- plan view reads real data from the local store, not direct mock imports
- step status, verification and notes persist across reloads
- review report can be regenerated from deterministic rules
- import accepts a `.zip` bundle with the exact STODO project layout
- export downloads a contract-valid audit bundle zip
- sources, review and optional IP plan are loaded from the same active project state

## Exact Import Format

Accepted import is a `.zip` with this structure:

```text
stodo-project/
  artifacts/
    plan.json
    source_manifest.json
    task_state.json      # optional; generated if missing
    review_report.json   # optional; generated if missing
    ip_plan.json         # optional
  sources/
    original/
      ...
    extracted/
      ...
```

Rules:

- `plan.json` and `source_manifest.json` are required
- if `source_manifest.items[*].path` or `extractedTextPath` is set, that file must exist in the zip
- UI project metadata is derived deterministically from the plan:
  - `Project.id = plan.planId`
  - `Project.title = plan.title`

## Review Rules

`Validate` regenerates `review_report.json` with these deterministic checks:

- missing `sourceRefs`
- missing `verification`
- `confidence < 0.75`
- circular dependencies
- warnings for missing dependency targets, self-dependencies and manifest paths that resolve to missing files

## Important Paths

- `src/context/AppContext.tsx`: active project state and persistence wiring
- `src/data/adapters.ts`: app-facing data boundary
- `src/lib/contracts.ts`: schema validation and review generation
- `src/lib/project-store.ts`: IndexedDB store plus zip import/export
- `public/demo-project/stodo-project/`: seeded demo bundle
- `../stodo-contract/schemas/`: shared JSON Schema files

## Notes

- `src/data/mock-data.ts` remains only as a legacy fixture/reference file; the running app no longer reads from it.
- `ROADMAP_TO_100_PERCENT.md` describes the current execution path for this repo.
- `HANDOFF_TO_BACKEND.md` describes how a future Tauri/Rust/SQLite shell should plug into the current contract-driven app without changing frontend behavior.
- `docs/openai-pipeline-v1_1/` and `src-tauri/` now contain the pre-AI readiness layer for the upcoming pipeline, but the actual OpenAI pipeline is not implemented yet.
