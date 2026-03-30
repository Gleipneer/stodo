# 09 Prompt Clarification Builder

## Syfte

Bygga minsta nödvändiga frågor till användaren utifrån verkliga oklarheter.

## Input
- analysis_facts.json
- preliminary_ambiguities.json
- preliminary_plan.json

## Output
- clarification_queue.json

## Promptkrav

Modellen ska:
- bara skapa frågor som faktiskt behövs
- förklara varför frågan behövs
- ange vad som blockeras
- föreslå svar endast när det finns tydliga kandidater

## Hård regel
Denna roll får inte försöka “gissa” när användarbeslut krävs.

## Implementeringsnot
Denna prompt ska användas av clarification-byggaren eller motsvarande backendlogik, med output till `clarification_queue.json`.
