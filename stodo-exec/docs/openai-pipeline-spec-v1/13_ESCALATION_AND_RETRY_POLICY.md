# 13 Escalation And Retry Policy

## Grundregel

Använd inte alltid starkaste och dyraste modell överallt.

## Standardflöde
- local extract
- primary analysis
- clarification om behövt
- critic
- local review
- final synthesis

## När escalation ska ske
- diagram eller bilder bär central information
- lokal textutvinning räcker inte
- ambiguities är av hög allvarlighetsgrad
- critic visar större tolkningsrisk
- centrala beslut kräver multimodal tolkning

## Retry-princip
- kör inte om hela pipelinen i onödan
- kör om delmängder när clarification answers kommer
- bevara versionskoppling mellan jobb och artefakter

## Rekommenderad disciplin
Max tre huvudsakliga modellfaser som standard:
- primary
- critic
- final
