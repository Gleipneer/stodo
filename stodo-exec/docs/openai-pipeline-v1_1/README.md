# STODO OpenAI Pipeline v1.1

Detta dokumentpaket beskriver hur OpenAI-anrop ska placeras i STODO för att ta in PDF, bilder, fri text och andra filer och producera kontraktsstyrda artefakter.

## Kort dom

- OpenAI-anrop ska ligga i backend/orchestration-lagret, inte i React.
- Frontend ska bara trigga jobb, visa status, visa frågor och rendera artefakter.
- Final `plan.json` får inte genereras direkt efter första modellkörningen.
- `clarification_queue` och preliminära artefakter är obligatoriska för hög sanningshalt.
- Regelmotor och slutvalidering ska vara lokal och deterministisk.

## Filer i denna mapp

- [01_ARCHITECTURE.md](/home/joakim/stodo/stodo-exec/docs/openai-pipeline-v1_1/01_ARCHITECTURE.md): målarkitektur och exakt placering av OpenAI-anrop
- [02_IMPLEMENTATION_PLAN.md](/home/joakim/stodo/stodo-exec/docs/openai-pipeline-v1_1/02_IMPLEMENTATION_PLAN.md): konkret genomförandeplan i detta repo
- [03_RISKS_AND_GAPS.md](/home/joakim/stodo/stodo-exec/docs/openai-pipeline-v1_1/03_RISKS_AND_GAPS.md): hinder, svagheter och designfällor
- [04_READINESS.md](/home/joakim/stodo/stodo-exec/docs/openai-pipeline-v1_1/04_READINESS.md): readiness-status och exakt nästa steg
- [05_PIPELINE_STATE_MACHINE.md](/home/joakim/stodo/stodo-exec/docs/openai-pipeline-v1_1/05_PIPELINE_STATE_MACHINE.md): låsta jobbtransitioner och versionskoppling
- [06_ARTIFACT_IO_MATRIX.md](/home/joakim/stodo/stodo-exec/docs/openai-pipeline-v1_1/06_ARTIFACT_IO_MATRIX.md): vad varje steg läser, skriver och får skapa

## Repo-sann utgångspunkt

Nuvarande repo har:

- kontraktsstyrd frontend
- lokalt artefaktlager
- import/export av `stodo-project`
- ingen Tauri-shell ännu
- `src-tauri/`-scaffold för Rust-backend, men ingen verifierad Rust/Tauri-runtime ännu
- ingen riktig agent-/API-pipeline ännu

Alltså beskriver dessa docs målplacering för nästa steg. Rekommenderad fysisk placering när Tauri tillkommer är `stodo-exec/src-tauri/src/...`. Om backend senare bryts ut till egen tjänst ska samma modulgränser behållas.
