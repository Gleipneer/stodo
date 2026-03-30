# 01 Architecture

## Huvudregel

AI-anrop ska inte ligga i:

- React-komponenter
- `AppContext`
- SQLite-lagret
- rena adapterfunktioner i frontend

AI-anrop ska ligga i ett separat backendlager med tydliga ansvar:

- ingest
- dokumentextraktion
- primary analysis
- clarification
- critic
- review engine
- final synthesis

## Rekommenderad fysisk placering

Om STODO fortsätter som Tauri-app i detta repo:

```text
stodo-exec/
  src-tauri/
    src/
      commands/
      services/
        agent_pipeline/
        clarification/
        document_analysis/
        review_engine/
        storage/
      contracts/
```

Om backend bryts ut senare gäller samma modulindelning under `backend/src/`.

## OpenAI-anrop: exakt placering

### 1. Primary analysis

Fil:

```text
src-tauri/src/services/agent_pipeline/run_primary_analysis.rs
```

Ansvar:

- ta emot normaliserat analysunderlag
- köra första riktiga modellkörningen
- producera preliminära artefakter

Ska skriva:

- `analysis_facts.json`
- `preliminary_plan.json`
- `preliminary_ambiguities.json`

Ska inte skriva:

- final `plan.json`

### 2. Critic

Fil:

```text
src-tauri/src/services/agent_pipeline/run_critic.rs
```

Ansvar:

- läsa preliminära artefakter
- attackera luckor, fel ordning, unsupported claims och dolda beroenden

Ska skriva:

- `critique_report.json`

### 3. Final synthesis

Fil:

```text
src-tauri/src/services/agent_pipeline/run_final_synthesis.rs
```

Ansvar:

- producera final `plan.json`
- producera `ip_plan.json` om relevant
- flytta osäkerheter till assumptions/blockers i stället för att hitta på

Får bara köras när:

- inga blockerande frågor är öppna
- critic inte längre har high-severity invändningar
- review-regler passerar definierad gate

### 4. Clarification

Filer:

```text
src-tauri/src/services/clarification/build_questions.rs
src-tauri/src/services/clarification/apply_answers.rs
```

Ansvar:

- bygga `clarification_queue.json`
- applicera `clarification_answers.json`
- trigga partiell omanalys där det behövs

### 5. Optional tool generation

Fil:

```text
src-tauri/src/services/tool_generation/run_ip_plan.rs
```

Ansvar:

- skapa `ip_plan.json` från tillräckligt rena facts
- ska inte bära hela planlogiken

## Rekommenderat pipelineflöde

1. Ingest
2. Extract
3. Primary analysis
4. Clarification loop
5. Critic
6. Rule engine
7. Final synthesis
8. Export

## Vad frontend ska göra

Frontend ska bara:

- ladda upp filer och fri text
- starta backendjobb
- visa jobbstatus
- visa frågor
- samla svar
- visa artefakter

Frontend ska känna till:

- jobbstatus
- artefaktstatus
- frågor/svar
- review-resultat

Frontend ska inte känna till:

- modellval
- promptkedjor
- retrypolicy
- tokenbudget

## Tauri commands

Frontend bör anropa commands som:

- `ingest_project_input(project_id, files, free_text)`
- `analyze_project(project_id)`
- `answer_clarifications(project_id, answers)`
- `regenerate_plan(project_id)`
- `validate_project(project_id)`
- `export_audit_bundle(project_id, target_path)`

Commands ska vara tunna. All logik ska bo i services.

## OpenAI-API: rekommenderad användning

Rekommenderad default är Responses API eftersom det är OpenAI:s enhetliga gränssnitt för text-, bild- och filinput samt verktyg/funktionsanrop. Se:

- https://platform.openai.com/docs/api-reference/responses
- https://platform.openai.com/docs/guides/pdf-files

Rekommenderat mönster i STODO:

- använd Files API för uppladdade PDF/bildfiler som behöver återanvändas i flera steg
- använd Structured Outputs för artefakter som ska följa JSON Schema
- använd function/tool-calling bara för explicita backendverktyg, inte för att låta modellen styra hela pipelinestrukturen

## Inputhantering per typ

### PDF

- spara originalfil lokalt i projektet
- skapa manifestpost
- extrahera text per sida lokalt när möjligt
- använd original-PDF eller file id bara när multimodal tolkning verkligen behövs

Viktig OpenAI-fakta:

OpenAI:s PDF-input använder både extraherad text och sidbilder i modellens kontext. Det är användbart, men i STODO bör ni ändå skapa egna extraktionsartefakter för spårbarhet. Källa:

- https://platform.openai.com/docs/guides/pdf-files

### Bild

- spara originalbild lokalt
- skapa manifestpost
- skicka bild som fil-id eller bildinput när det behövs för att förstå diagram/skärmbilder/foton

### Fri text

- spara alltid som egen källa i `source_manifest.json`
- normalisera till textartefakt
- skicka vidare som en förstaklassig inputkälla, inte bara som promptsträng

### Större dokumentsamlingar

Om projektet växer till många filer eller långvariga frågor/svar-flöden kan `file_search` vara ett komplement för retrieval. Det ska dock inte ersätta STODO:s egna kontraktsartefakter eller lokala review-motor. Källa:

- https://platform.openai.com/docs/guides/tools-file-search/

## Artefakter som bör införas

Minimikrav utöver nuvarande kontrakt:

- `clarification_queue.json`
- `clarification_answers.json`
- `analysis_facts.json`
- `critique_report.json`
- `preliminary_plan.json`
- `preliminary_ambiguities.json`

## Outputdisciplin

För modellgenererade artefakter ska ni använda Structured Outputs mot explicita scheman där det är rimligt. Det minskar formfel men ersätter inte lokal domänvalidering. Källa:

- https://platform.openai.com/docs/guides/structured-outputs
