# CURRENT IMPLEMENTATION STATUS

This document exists to correct current documentation drift inside `stodo-exec/`.

## Repo truth

`stodo-exec/` is **not** frontend-only.

The directory currently contains:

- a Vite/React application
- a committed `src-tauri/` Rust/Tauri shell
- Rust/backend service modules and command wiring
- pipeline-oriented contracts and docs
- a browser-local implementation that uses IndexedDB as the current clearest local execution baseline

## What is clearly present in the repo

### Frontend/local execution layer

The React app includes:

- contract-driven runtime validation
- local persistence
- import/export of `stodo-project/` zip bundles
- deterministic review generation
- seeded demo-project data

### Tauri/Rust layer

The repo also includes:

- `src-tauri/Cargo.toml`
- `src-tauri/src/lib.rs`
- registered Tauri commands
- services / contracts / error modules
- backend-oriented scaffold for pipeline work

This means any doc claiming that `src-tauri/`, Rust code or Cargo files do not exist is stale.

## What must not be overclaimed

Even though `src-tauri/` exists, the following should still be treated as **verify, do not assume**:

- end-to-end desktop parity versus the browser path
- full SQLite-backed replacement of the browser-local path
- real OpenAI execution across the whole pipeline
- real document extraction / PDF ingest / multimodal extraction

## Practical interpretation

Until current runtime verification says otherwise, the safest working-product interpretation is:

1. The browser/local contract-driven app is the clearest documented execution baseline.
2. The Tauri/Rust/backend layer is real repo code, not imaginary or absent.
3. The OpenAI/pipeline layer is scaffolded/prepared, but should not be described as fully production-ready without fresh verification.

## Immediate docs to sync

The following files should be brought into alignment with this status:

- `stodo-exec/README.md`
- `stodo-exec/ROADMAP_TO_100_PERCENT.md`

Those files should stop saying that `src-tauri/` or Rust/Cargo do not exist, and instead distinguish between:

- what is structurally present in the repo
- what is currently verified to work end-to-end
