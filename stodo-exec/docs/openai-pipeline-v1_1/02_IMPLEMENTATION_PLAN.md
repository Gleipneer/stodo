# 02 Implementation Plan

## Mål

Implementera en spårbar pipeline som kan ta in PDF, bilder, fri text och bilagor och producera:

- `plan.json`
- `review_report.json`
- `ip_plan.json` vid behov
- `clarification_queue.json`
- `source_manifest.json`

## FAS 1: Kontrakt och artefakter

Lägg till schemafiler för:

- `clarification_queue.schema.json`
- `clarification_answers.schema.json`
- `analysis_facts.schema.json`
- `critique_report.schema.json`
- `preliminary_plan.schema.json`
- `preliminary_ambiguities.schema.json`

Krav:

- JSON-kontraktet förblir kanoniskt
- frontend-typer genereras från eller speglar schema
- modelloutput valideras direkt mot schema

## FAS 2: Projekt- och jobbmodell

Lägg till stödjande tabeller eller motsvarande lagring för:

- projects
- source files
- extracted artifacts
- pipeline jobs
- artifact versions
- clarification state

Minsta nya jobbstatus:

- `queued`
- `running`
- `needs_clarification`
- `failed`
- `completed`

Kanoniska transitions låses i `05_PIPELINE_STATE_MACHINE.md`.

## FAS 3: Ingest

Bygg:

- `ingest_project_input`
- hashning
- `source_manifest`-byggare
- fri text som källa

Fri text ska lagras som egen `SourceItem`, exempelvis `user_input_001`.

## FAS 4: Dokumentextraktion

Bygg service:

```text
src-tauri/src/services/document_analysis/
```

Den ska:

- extrahera PDF-text per sida
- spara metadata
- kunna markera sidor/bilder som kräver multimodal analys

Pragmatisk regel:

- text först
- multimodal fallback för diagram, skärmbilder, handskrivet eller bildtunga PDF:er

## FAS 5: OpenAI primary analysis

Bygg `run_primary_analysis`.

Input:

- extraherade dokument
- normaliserad fri text
- source manifest
- ev. tidigare clarification answers

Output:

- `analysis_facts.json`
- `preliminary_plan.json`
- `preliminary_ambiguities.json`

Krav:

- Structured Outputs där möjligt
- ingen final plan i detta steg

## FAS 6: Clarification loop

Bygg:

- `build_questions`
- `apply_answers`
- frontend-yta för frågor/svar

Frågor ska innehålla:

- `id`
- `question`
- `reason`
- `blocks`
- `severity`
- `suggestedAnswers` när rimligt

Stoppa pipeline här om blockerande frågor finns.

## FAS 7: Critic

Bygg `run_critic`.

Den ska bara få kritisera:

- saknade krav
- fel ordning
- unsupported claims
- steg utan källa
- tveksamma antaganden
- dolda beroenden

Output:

- `critique_report.json`

## FAS 8: Lokal review engine

Bygg lokal regelmotor som kontrollerar:

- saknade `sourceRefs`
- saknade `verification`
- dependency till okänt step id
- cykler
- confidence under tröskel
- tomma obligatoriska fält

Detta ska inte vara ett OpenAI-anrop.

## FAS 9: Final synthesis

Bygg `run_final_synthesis`.

Den ska bara köras när:

- inga blockerande frågor finns
- critic inte har öppna high-severity-fynd
- lokal review är inom godkända gränser

Den producerar:

- `plan.json`
- `ip_plan.json` när relevant

## FAS 10: UI-ytor som krävs

Lägg till minst:

- upload/ingest-yta
- pipeline status-yta
- questions/clarifications-yta
- preliminary vs final artifact-status

Nuvarande plan/review/tools-vyer kan återanvändas för final artifacts.

## FAS 11: Release-gate

Detta ska vara sant innan ni kallar lösningen klar:

1. PDF + fri text kan ingestas i samma projekt
2. varje input blir spårbar källa i manifestet
3. primary analysis skapar preliminära artefakter
4. clarification loop triggas vid verklig osäkerhet
5. critic körs och loggas
6. final plan genereras först efter att frågor och kritik hanterats
7. review_report byggs lokalt och deterministiskt
8. audit bundle kan exporteras
9. audit bundle räcker för extern eftergranskning

## Minimal första implementation

Tokensmart första leverans i detta repo:

1. lägg till nya kontrakt/scheman
2. lägg till job/state-modell
3. bygg ingest + fri text som källa
4. bygg `run_primary_analysis`
5. bygg clarification loop
6. bygg lokal review engine
7. bygg `run_final_synthesis`
8. bygg export

`run_critic` kan komma direkt efter primary om tid finns, men clarification loop är viktigare än finputsning.
