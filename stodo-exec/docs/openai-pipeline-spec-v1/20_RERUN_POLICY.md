# 20 Rerun Policy

När ett projekt har skickat ut en Clarification Queue till användaren, och användaren returnerar `clarification_answers`, måste pipeline-jobbet återupptas (`RegeneratePlanRequest`). Detta dokument låser logiken för partiella och fulla omkörningar för att hålla nere kostnader men upprätthålla kvaliteten.

## Huvudprinciper
- Det är oftast en onödig utgift att köra om `primary_analysis` om ursprungsfaktan inte är förändrad.
- Omskapade artifacts sparar ny `version_id` eller uppdaterad timestamp (d.v.s föregående `preliminary_plan.json` skrivs aldrig fysiskt sönder). Databasens `read_artifact` hämtar helt enkelt den senast utfärdade posten (`ORDER BY created_at DESC LIMIT 1`).

## Scenarion

### 1. Partial Rerun (Standard)
När nya clarifications svar kommer in från användaren.
- **Körs EJ om:** `primary_analysis` (ink. fakta).
- **Måste köras:** `run_critic`. Kritikern måste nu verifiera att den gamla preliminära planen – ackompanjerad med de nya clarification-svaren – faktiskt tål den nya informationen eller om beroenden fallerar.
- **Måste köras:** `final_synthesis`. Genererar slutgiltig `plan.json` och eventuell `ip_plan.json` nu baserad på godkända clarification svar integrerat mot befintlig fakta.

### 2. Full Rerun
Triggas av användaren i UI:t (t.ex. via "Börja om").
- Hela jobbhistoriken bortses ifrån eller startar på nytt (allting utom `source_manifest.json` raderas/får ny state chain). Måste tvinga pipelinen starta på `primary_analysis` i och med att nya dokument kanske lades till. 

## Riktlinjer Artifact Ersättning
- Artifacts versioneras mot `job_id`.
- Gamla versioner sparas kvar i SQLite (för potentiell "Ångra" eller historiespårning). De skrivs aldrig över "in-place".
- För att hämta "rätt version" av `plan.json` tas enbart den med högsta Datumstämpel som uppnått Job-status "completed".
