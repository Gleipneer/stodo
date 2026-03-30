# 16 Runtime Config

Detta dokument låser config-strukturen som backend (/src-tauri/src/services/agent_pipeline) behöver för att genomföra OpenAI-integrationen stabilt.

## Config-värden backend behöver

Under exekvering måste systemet känna till:
- Modellsträngar per roll (se nedan)
- Max antal försök (retries) per request
- Timeout per request
- API nyckel (via ENV, inte i hårdkodad config)
- API endpoint (för att stödja proxies eller andra miljöer)
- Lokala feature flags

## Modellroller

Modellroller används istället för generella anrop för att hålla kostnad vs kapabilitet relevant:

- **Primary Analyst**: Utan tvekan starkaste tillgängliga modell. Krävs för god textanalys.
- **Critic**: Billigare komplement eller likvärdig, fokuserar på smalare och skarpare systemprompts.
- **Final Synthesizer**: Samma nivå som Primary Analyst, ofta samma gpt-4-klass.
- **Tool / IP-Plan**: Oftast billig strukturerbar (gpt-4o-mini klass).

## Rekommenderade Defaults

- Primary Analyst: `gpt-5.4`
- Critic: `gpt-5.4-mini` (öka vid komplexa nätverksbehov)
- Final Synthesizer: `gpt-5.4`
- Tool/IP-Plan: `gpt-5.4-mini`

## Backend Config Struktur

**Timeout-strategi:**
Hård timeout på ~60 sekunder. Om långa analyser avbryts, failas jobbet snarare än att låta anropet hänga sig i backgrunden.

**Max Retries:**
3 försök, med exponential backoff enbart på rate-limiteringsfel (`HTTP 429`) och inre serverfel (`HTTP 5XX`). Inga retries på felaktiga nycklar eller input length.

**Base URL / Endpoint:**
Tvingande i klient-bygget ska vara `https://api.openai.com/v1`, men överskrivningsbar via konfiguration (t.ex. vid lokala test eller AI-proxies).

**Feature flags:**
Booleska värden i config:
- `multimodal_escalation_enabled` (default `false`)
- `auto_critic_enabled` (default `true`)

## Hur Config Laddas & Mappas i Rust

Config-strukturen ska implementeras som en statisk `struct AppConfig` via `lazy_static` eller skickas ner i Tauri `State`. 

- API-nyckel mappas från `env::var("OPENAI_API_KEY")`.
- Resterande delar laddas primärt från Env med code-level fallbacks ifall de är optional.
- Om `OPENAI_API_KEY` saknas är systemet `BLOCKED` och inga jobs skickas till running; returnera omedelbart failed lokalt och be användaren ställa in `.env`.
