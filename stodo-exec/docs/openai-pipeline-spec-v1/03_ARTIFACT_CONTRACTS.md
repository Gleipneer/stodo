# 03 Artifact Contracts

## Kanoniska final artifacts
- `plan.json`
- `task_state.json`
- `source_manifest.json`
- `review_report.json`
- `ip_plan.json`

## Kanoniska pipelineartefakter
- `clarification_queue.json`
- `clarification_answers.json`
- `analysis_facts.json`
- `critique_report.json`
- `preliminary_plan.json`
- `preliminary_ambiguities.json`
- `pipeline_job.json` eller motsvarande DB-materialisering för jobbspårning

## Principer
- Final plan.json får inte skrivas direkt efter första modellkörningen.
- Fri text måste lagras som egen källa i source_manifest.
- Imported review_report.json får inte behandlas som sanning vid import.
- Alla artefakter ska kunna kopplas till: project, job, artifact type, generatedAt/version
- Alla artefakter ska kunna materialiseras från lagring/export.

## Ansvar per artefakt
- **analysis_facts.json**: Strukturerad förståelse av krav, fakta, roller, beroenden, oklarheter och antaganden.
- **preliminary_plan.json**: Första planförsök. Ej final.
- **preliminary_ambiguities.json**: Oklarheter upptäckta innan clarification.
- **clarification_queue.json**: Frågor till användaren när systemet inte bör anta.
- **clarification_answers.json**: Användarens svar på frågor.
- **critique_report.json**: Strukturerad kritik mot preliminär eller nästan-final plan.
- **review_report.json**: Lokal, deterministiskt genererad kontrollrapport.
- **plan.json**: Final körbar steg-för-steg-plan.
- **ip_plan.json**: Separat verktygsartefakt för nät/IP-relaterade uppgifter.
