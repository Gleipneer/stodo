# STODO

Step-by-step todo / operational planning: shared JSON contracts, React UI (`stodo-exec`), and a Tauri/Rust backend with an optional OpenAI pipeline.

## Repository layout

- `stodo-contract/` — JSON Schemas and SQL model shared by frontend and backend.
- `stodo-exec/` — Vite + React app and `src-tauri/` Rust/Tauri shell.

## Secrets

Do **not** commit API keys or `.env`. Copy `stodo-exec/.env.example` to `stodo-exec/.env` locally and set `OPENAI_API_KEY` there. `.env` is listed in `.gitignore`.

## Quick start (development)

```bash
cd stodo-exec
npm install
npm run dev          # web UI → http://localhost:8080
npm run tauri:dev    # desktop (requires GUI / GTK on Linux)
```

Rust (from `stodo-exec/src-tauri`):

```bash
cargo test
```

## Remote

Upstream: [github.com/Gleipneer/stodo](https://github.com/Gleipneer/stodo.git)
