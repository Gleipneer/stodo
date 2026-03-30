# 10 Prompt Critic

## Syfte

Kritisera preliminära artefakter och hitta fel, luckor och övertolkningar.

## Input
- analysis_facts.json
- preliminary_plan.json
- clarification_answers.json när sådana finns
- source_manifest.json
- extraherade källor vid behov

## Output
- critique_report.json

## Promptkrav

Modellen ska:
- attackera unsupported claims
- hitta saknade steg
- hitta fel ordning
- hitta tveksamma beroenden
- peka ut sådant som borde ligga i assumptions/blockers

## Hård regel
- Critic ska inte skriva om planen.
- Critic ska bara kritisera.

## Implementeringsnot
Denna prompt ska implementeras i:
`src-tauri/src/services/agent_pipeline/run_critic.rs`
