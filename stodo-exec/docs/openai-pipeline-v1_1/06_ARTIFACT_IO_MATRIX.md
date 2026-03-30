# 06 Artifact IO Matrix

## ingest

Läser:

- uppladdade filer
- fri text

Skriver:

- `source_manifest.json`
- source file records
- första `pipeline_job`

Får inte skapa:

- `plan.json`

## document_analysis / extract

Läser:

- source files
- source manifest

Skriver:

- extraherade mellanartefakter
- uppdaterad jobstatus

Får inte skapa:

- `plan.json`

## run_primary_analysis

Läser:

- extraherade dokument
- fri text som källa
- `source_manifest.json`
- ev. `clarification_answers.json`

Skriver:

- `analysis_facts.json`
- `preliminary_plan.json`
- `preliminary_ambiguities.json`
- ev. `clarification_queue.json`

Får inte skapa:

- final `plan.json`

## clarification loop

Läser:

- `clarification_queue.json`
- `clarification_answers.json`
- preliminära artefakter

Skriver:

- uppdaterad `clarification_answers.json`
- ev. nya preliminära artefakter
- nytt jobb eller omköad jobbkedja

## run_critic

Läser:

- `analysis_facts.json`
- `preliminary_plan.json`
- `preliminary_ambiguities.json`
- `source_manifest.json`

Skriver:

- `critique_report.json`

Får inte skapa:

- final `plan.json`

## lokal review engine

Läser:

- preliminär eller final plan
- source manifest
- critique

Skriver:

- `review_report.json`

Får inte använda OpenAI.

## run_final_synthesis

Läser:

- `analysis_facts.json`
- `preliminary_plan.json`
- `critique_report.json`
- `review_report.json`
- `clarification_answers.json` om relevant

Skriver:

- final `plan.json`
- `ip_plan.json` när relevant
- artifact versions

Detta är första steget som får skapa final plan.

## Stoppvillkor före final plan

- blockerande frågor finns i `clarification_queue`
- critic har öppna high-severity-fynd
- lokal review har hårda kontraktsfel
- centrala `sourceRefs` saknas
- kritiska dependencies är ogiltiga
