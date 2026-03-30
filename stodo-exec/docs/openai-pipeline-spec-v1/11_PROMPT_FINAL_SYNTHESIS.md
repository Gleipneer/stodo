# 11 Prompt Final Synthesis

## Syfte

Skapa final artifacts när underlaget är tillräckligt rent.

## Input
- analysis_facts.json
- preliminary_plan.json
- clarification_answers.json
- critique_report.json
- lokal review-status

## Output
- plan.json
- ip_plan.json när relevant

## Promptkrav

Modellen ska:
- skapa en körbar final plan
- bevara spårbarhet
- flytta osäkerheter till assumptions/blockers
- inte skriva om sanningen för att få en snyggare text

## Hård regel

Denna körning får bara ske när:
- clarification är hanterad
- critic inte har blockerande fynd
- lokal review passerar

## Implementeringsnot
Denna prompt ska implementeras i:
`src-tauri/src/services/agent_pipeline/run_final_synthesis.rs`
