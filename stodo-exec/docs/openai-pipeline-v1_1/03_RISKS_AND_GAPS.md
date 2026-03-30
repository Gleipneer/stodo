# 03 Risks And Gaps

## Faktiska hinder i nuvarande repo

1. `src-tauri/` finns nu som scaffold, men Rust/Tauri kan inte verifieras i denna miljö.
Det betyder att backendstrukturen är låst, men inte kompilerings- eller runtimeverifierad här.

2. Nuvarande app är fortfarande frontend-först.
Ni har adaptergräns och kontrakt, men inte pipeline-jobb, inte model orchestration och inte frågeyta för clarification.

3. Kontrakten för spårbar agentpipeline finns nu, men serviceimplementeringarna saknas fortfarande.
`clarification_queue`, `clarification_answers`, `analysis_facts`, `critique_report` och preliminära artefakter är definierade, men inte genererade av riktig backend ännu.

## Arkitektoniska svagheter att undvika

### 1. Lägg inte modellanrop i frontend

Det ger:

- dålig spårbarhet
- svårt att testa
- svårt att byta modell
- svårt att styra secrets och retries

### 2. Låt inte första analysen skriva final plan

Det leder nästan alltid till:

- för tidiga antaganden
- sämre clarification
- svagare review

### 3. Behandla inte fri text som "extra prompt"

Det bryter spårbarhet. Fri text måste in i `source_manifest` som vanlig källa.

### 4. Lägg inte review i modellen

Regelmotorn måste vara lokal för hårda fel. Modell får hjälpa till i critic-steget, inte ersätta regelkontroll.

### 5. Låt inte file_search bli primär sanning

OpenAI `file_search` är bra för retrieval, men STODO måste fortfarande äga:

- egna artefakter
- egna sourceRefs
- egna review-regler
- egen export

## OpenAI-relaterade risker

1. PDF-input kan bli dyr.
OpenAI:s PDF-input lägger in både extraherad text och sidbilder i kontexten. Det är bra för kvalitet men dåligt om ni skickar allt blint varje gång.

2. Structured Outputs löser inte sakfel.
Det löser formatdisciplin, inte sanningsdisciplin.

3. En ensam modellroll ger för låg robusthet.
Primary + critic + finalizer är bättre än "en agent som gör allt".

4. För många modellkörningar ger dyr och långsam pipeline.
Behåll tre huvudanrop som standard:

- primary
- critic
- final

Clarification ska inte vara en ny fullpipeline varje gång om bara en delmängd behöver räknas om.

## Rekommenderade stoppvillkor

`plan.json` får inte materialiseras om något av detta är sant:

- öppna `clarification_queue.questions` med severity `high`
- critic innehåller öppna high-severity-fynd
- lokal review innehåller schema- eller referensfel

## Rekommenderade styrparametrar

- max antal fulla modellfaser per generation: 3
- clarification-svar ska vara versionskopplade till projektet
- varje artefakt ska ha `generatedAt`
- varje modellkörning ska logga request-id, model, artifacts-in, artifacts-out och kostnadsmetadata

## Kort rekommendation

Bygg inte:

- chatlik agentdialog som kärna
- frontendstyrd promptkedja
- final plan direkt efter ett enda anrop

Bygg:

- kontrakt
- jobbmodell
- clarification
- critic
- lokal review
- finalizer
