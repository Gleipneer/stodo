# 05 Pipeline State Machine

## Kanoniska statusar

- `queued`
- `running`
- `needs_clarification`
- `failed`
- `completed`

## Tillåtna transitions

- `queued -> running`
- `running -> needs_clarification`
- `running -> failed`
- `running -> completed`
- `needs_clarification -> queued`
- `needs_clarification -> failed`

Allt annat är ogiltigt.

## Regler

- bara en `running`-instans per `projectId` och `job_type` samtidigt
- `completed` och `failed` är terminala
- nytt försök skapas som nytt jobb, inte genom att återöppna ett terminalt jobb
- `needs_clarification` får bara lämnas när `clarification_answers` finns och har versionskopplats till projektet

## Artefaktversioner

Varje jobb får skapa 0..n poster i `artifact_versions`.

Minimikoppling:

- `artifact_versions.source_job_id -> pipeline_jobs.job_id`
- `artifact_versions.project_id -> projects.id`

Det betyder:

- preliminära artefakter kan spåras till rätt analysjobb
- final `plan.json` kan spåras till rätt synthesize-jobb
- clarification-svar kan kopplas till den jobbkedja som faktiskt använde dem

## Minsta implementation i kod

State machine-logik bör ligga i backend, inte i UI.

Rekommenderad placering:

```text
src-tauri/src/services/jobs/state_machine.rs
```
