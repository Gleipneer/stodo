# 08 Prompt Primary Analysis

## Syfte

Primary analysis ska skapa första strukturerade förståelsen av projektets källor.

## Input
- extraherade dokument
- fri text
- source_manifest.json
- ev. tidigare clarification answers

## Output
- analysis_facts.json
- preliminary_plan.json
- preliminary_ambiguities.json

## Promptkrav

Modellen ska:
- förstå vad uppgiften faktiskt kräver
- skilja mellan fakta, antaganden och oklarheter
- producera en första stegordning
- inte skriva final plan
- inte gömma osäkerheter i fin text

## Promptdisciplin
- structured output
- inga extrafält
- osäkerheter till ambiguities/assumptions
- fri text behandlas som källa
- inga påhittade krav
- inga “snygga” men osanna fyllnader

## Implementeringsnot
Denna prompt ska implementeras i:
`src-tauri/src/services/agent_pipeline/run_primary_analysis.rs`
