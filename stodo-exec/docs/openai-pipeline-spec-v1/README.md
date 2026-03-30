# STODO OpenAI Pipeline Spec v1

Detta dokumentpaket definierar den kanoniska målbilden för OpenAI-pipelinen i STODO.

Specen är nu uppdaterad mot ett repo-läge där:

- frontend är fungerande och verifierad
- Tauri är initierat
- Rust-backend scaffold finns
- `cargo check` passerar
- SQLite-lager och pipeline persistence-plumbing finns
- Tauri commands är registrerade
- importlogik är härdad mot oavsiktlig overwrite av lokalt projektläge

Det som **inte** ännu är färdigt är den verkliga OpenAI-integrationen:
- HTTP-klient
- API-konfiguration
- structured outputs-körningar
- riktig primary/critic/final execution
- verklig dokumentanalys via modell

## Syfte

Denna mapp ska användas som:
- kanoniskt designunderlag
- implementation guide för AI-pipeline
- handoff-underlag till agenten som gör OpenAI-integrationen

## Viktig princip

Detta är en **specmapp**, inte en statusrapport.

Den beskriver:
- vad som ska byggas
- vad som redan finns runtomkring
- hur artefakter, jobb och prompts ska fungera
- hur nästa agent ska ta över

## Repo-sann utgångspunkt

Repo:t har nu:
- kontraktsstyrd frontend
- låsta schemafiler
- state machine och artifact-versionering
- SQLite-plumbing
- Tauri command-plumbing
- backendscaffold med services/commands/storage

Repo:t saknar ännu:
- färdig OpenAI-klient
- färdiga modellanrop
- verklig multimodal dokumentanalys
- verklig final generation genom OpenAI

## Dokument i denna mapp

- `01_SCOPE_AND_GOALS.md`
- `02_ARCHITECTURE.md`
- `03_ARTIFACT_CONTRACTS.md`
- `04_JOB_STATE_MACHINE.md`
- `05_MODEL_STRATEGY.md`
- `06_ACCEPTANCE_GATES.md`
- `07_CLARIFICATION_LOOP.md`
- `08_PROMPT_PRIMARY_ANALYSIS.md`
- `09_PROMPT_CLARIFICATION_BUILDER.md`
- `10_PROMPT_CRITIC.md`
- `11_PROMPT_FINAL_SYNTHESIS.md`
- `12_PROMPT_IP_PLAN.md`
- `13_ESCALATION_AND_RETRY_POLICY.md`
- `14_IMPLEMENTATION_MAP.md`
- `15_HANDOFF_TO_PIPELINE_IMPLEMENTER.md`
- `16_RUNTIME_CONFIG.md`
- `17_ENV_CONTRACT.md`
- `18_PROMPT_TEXTS.md`
- `19_ERROR_AND_RETRY_POLICY.md`
- `20_RERUN_POLICY.md`
