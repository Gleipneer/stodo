# 04 Readiness

## Bedömning

Repo:t var inte redo för `openai-pipeline-v1_1` när granskningen startade.

Blockerande gap då:

- inga schemafiler för nya pipelineartefakter
- ingen gemensam jobb/statusmodell
- ingen `src-tauri`- eller Rust-struktur att implementera backendtjänster i
- ingen SQL-modell för pipelinejobb eller artefaktversioner

## Åtgärdat i denna förberedelse

- nya schemafiler i `stodo-contract/schemas/`
- speglade typer i `stodo-contract/types.ts` och `stodo-exec/src/types/contracts.ts`
- `pipeline_jobs` och `artifact_versions` i `stodo-contract/model.sql`, inklusive `CHECK` för job types, statusar och progress
- `src-tauri/`-scaffold med commands- och services-moduler
- `services/jobs/` med kanonisk state machine
- låst jobb- och artefaktflöde dokumenterat i `05_PIPELINE_STATE_MACHINE.md` och `06_ARTIFACT_IO_MATRIX.md`

## Vad som nu är redo

- kontraktsytan för nya artefakter
- statusmodell för pipelinejobb
- fysisk backendstruktur för implementation
- tydlig kommandoyta mellan frontend och backend
- stödjande SQL-modell för jobb och versionsspårning

## Kvar innan full implementation kan verifieras

- Rust toolchain saknas på maskinen: `cargo` och `rustc` finns inte
- ingen riktig Tauri-runtime är installerad eller verifierad här
- serviceimplementering saknas fortfarande bakom scaffolden

## Exakt nästa steg

1. installera Rust toolchain
2. verifiera att `src-tauri/` kan byggas
3. implementera ingest
4. implementera `run_primary_analysis`
5. implementera clarification loop
6. implementera lokal review engine
7. implementera `run_final_synthesis`
