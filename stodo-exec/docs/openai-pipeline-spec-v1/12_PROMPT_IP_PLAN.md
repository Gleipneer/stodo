# 12 Prompt IP Plan

## Syfte

Generera separat ip_plan.json när uppgiften kräver nät-/IP-planering.

## Input
- analysis_facts.json
- clarification_answers.json
- relevanta delar av plan eller preliminära artefakter

## Output
- ip_plan.json

## Promptkrav

Modellen ska skapa:
- subnet
- gateway
- DNS-servrar
- DHCP-range när relevant
- statiska assignments
- reservationer
- conflicts
- notes

## Hård regel

- IP-planen ska vara separat verktygsartefakt.
- Den ska inte bära hela planlogiken.

## Implementeringsnot
Denna prompt ska implementeras i:
`src-tauri/src/services/tool_generation/run_ip_plan.rs`
