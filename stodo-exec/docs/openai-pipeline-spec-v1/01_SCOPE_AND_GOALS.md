# 01 Scope And Goals

## Mål

STODO ska kunna ta in:
- PDF
- bilder
- fri text från användaren
- andra relevanta bilagor

och producera:
- `plan.json`
- `review_report.json`
- `ip_plan.json` när relevant
- `clarification_queue.json`
- `clarification_answers.json`
- `source_manifest.json`
- preliminära artefakter för analys, kritik och syntes

## Nuvarande realistiska läge

Systemet är nu redo att börja den verkliga AI-integrationen eftersom:
- backendplumbing finns
- SQLite-persistence finns
- jobs/artifact_versions finns
- Tauri commands finns
- frontend är tillräckligt stabil

Det som återstår är själva OpenAI-lagret och verklig pipelineexekvering.

## Primärt användningsfall

Användaren lämnar in:
- uppgifts-PDF
- bilder/diagram/skärmdumpar
- fri text med kompletterande instruktioner

Systemet ska:
1. ingestera materialet
2. bygga ett spårbart source manifest
3. extrahera dokumentunderlag
4. analysera uppgiften
5. ställa frågor om något är oklart
6. kritisera och validera preliminära resultat
7. skapa final steg-för-steg-plan
8. exportera audit bundle för extern kontroll

## Hårda mål

- hög sanningshalt
- låg hallucinationsrisk
- spårbarhet
- kontraktsstyrning
- tydlig separation mellan preliminär och final artefakt
- lokal deterministisk review av hårda fel
- användarfrågor vid verklig oklarhet

## Inte mål i v1

- fri AI-chat i appen
- modellstyrd review utan lokal regelmotor
- “en ensam agent som gör allt”
- frontendstyrd promptkedja
- retrievalmotor som primär sanning
