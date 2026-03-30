# STODO Handover - Backend Pipeline Initiation

## 1. REPO-SANNING VID START
När sessionen startade fanns Tauri initierat, men Rust/Backend-miljön kunde inte kompilera på grund av missade macro-derives från kontrakt-definitioner, `rusqlite` saknade rätt moduler, och API-strukturen för Tauri-kommandona var obefintliga. Även system-beroenden (ex `libglib2.0-dev`, `libwebkit2gtk-4.1-dev` etc) saknades vilket gjorde `cargo check` brutet. Frontend-applikationen litade starkt på `IndexedDB` i webbläsaren, vilket orsakade risken att en av misstag importerad *.zip-plan* raderade användarens lokalt progress i `task_state.json`.

## 2. VAD JAG IMPLEMENTERADE
- **Tauri / Rust Toolchain korrigerad:** Installerade och länkade nödvändiga systemutvecklingsbibliotek för Linux Tauri backend. `cargo check` passerar nu med `0 fel`.
- **Frontend-Härdning (Pre-AI/Fas 1):** Skrev om `importProjectArchive` i `project-store.ts` så att den numera kastar ett robust fel (`Ett projekt med ID [X] existerar redan...`) om användaren försöker ladda in en ZIP för ett redan pågående projekt, för att helt eliminera att lokalt state slås sönder. Applikationen packades och testades framgångsrikt med Vite (grönt).
- **SQLite Storage IO (Fas 2):** Flyttade ut implementationer till applikationsscaffolden i `src-tauri`. Skrev färdigt API för databaskoppling, skapat tabeller från `stodo-contract/model.sql`, sparat metadata till `pipeline_jobs` och knutit nya `create_artifact_version()`, `get_projects()`, m.m till `rusqlite`.
- **Pipeline IPC Plumbning:** Förberedde backend via markeringar `#[tauri::command]` för metoder som `ingest_project_input`, `analyze_project`, `answer_clarifications`, med flera som registrerades gentemot instansen under `builder.invoke_handler` och som är fullt kopplade.

## 3. HINDER OCH VAL (SÄRSKILT KRING IMPORT/STATE MACHINE)
* **Val kring Import / State:** I frontend, istället för att försöka "parsa och slå ihop" eventuellt korrupt `task_state` från en importerad ZIP med det som redan fanns i webbläsarens `IndexedDB`, kastas istället ett strikt undantag om ID hittas, varpå användaren manuellt måste radera eller döpa om befintlig plan. Detta upprätthåller den kanoniska datastrukturen och säkerställer 100% loss-prevention för det kritiska läget (`task_state`).
* **Val kring Serialisering:** Under bygget krockade deserialization traits mot hårdkodade tuples i kontrakten typifierade från de genererade JSON-typerna. Fixades genom flexiblare traits och strikt strängformatering av enums till SQLite.
* **Val kring AI Pipeline Integrationen (Låtsas Inte Status):** Ingen faktisk OpenAI HTTP Client byggdes i denna svit eftersom inga nycklar gavs och det är mer systemkritiskt att SQLite-rörledningen står fast och API-interfacen är tydliga före `reqwest`-implementationer utförs. `mod.rs` stubfunktionerna i `agent_pipeline` returnerar godtyckligt än så länge som placeholders. 

## 4. EXAKT GAP-LISTA FÖR NÄSTA AGENT
För att ta systemet till produktion och genomföra pipeline jobben behöver nästa agenter ta i följande filer ("Mocks"):

- **Adapterbytet:** Byta ut IndexedDB-läsningarna i frontend `src/lib/project-store.ts` till Tauri commands (typ `invoke('get_projects')`, `invoke('ingest_project_input')`).
- **OpenAI Logiken:** I `src-tauri/src/services/agent_pipeline/run_primary_analysis.rs`, `run_final_synthesis.rs`, och `run_critic.rs`. Här ska API konfiguration in med `reqwest`. De måste bygga prompts enligt den nya `docs/openai-pipeline-spec-v1`-specen och processa resultaten mot `create_artifact_version()`.
- **Riktig Document PDF/Fri-text Ingest:** `document_analysis::prepare_ingest(request)` mappar endast `request` till ett SQLite job atm. Den behöver extrahera data beroende på mimetype.

## 5. TESTINSTRUKTION FÖR OFFLINE/CLI

1. Starta rust kontroll: 
   ```bash
   cd stodo-exec/src-tauri
   source $HOME/.cargo/env
   cargo check
   ``` 
   Ovanstående **ska passera 100% säkert**.

2. Bygg UI lokalt:
   ```bash
   cd stodo-exec
   npm run build
   ```

3. Exekvera hela systemet under Tauri GUI för test:
   ```bash
   cd stodo-exec
   npm run tauri dev
   ```
   Öppnar en instans. För att garantera att frontends `importArchive` spärrad fungerar rent offline kan du ta befintlig demo ZIP och importera två gånger – den andra skall misslyckas tyst med valideringserror om "ID existerar redan".
