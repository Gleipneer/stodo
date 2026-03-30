# 17 Env Contract

För att bibehålla en tydlig gräns mot hemlighetsutvinning inom repositoryn måste miljövariabler definieras och respekteras genom ett rigoröst env-kontrakt. Inga nycklar hårdkodas.

## Tvingande och Frivilliga Env-Variabler

### Krav (Required)
- `OPENAI_API_KEY` (string): Sanningens nyckel. Måste hittas i miljön annars fallerar pipeline jobs omedelbart till `failed`. Ingen default.

### Frivilliga med Defaults (Optional)
Om ej konfigurerat skall backend applikationen ha defaults motsvarande värdena här nedan.

- `MODEL_PRIMARY`: Bestämmer vilken OpenAI model-identifier primary-analyst tilldelas. Default: `gpt-5.4`
- `MODEL_CRITIC`: Bestämmer kritikermodell. Default: `gpt-5.4-mini`
- `MODEL_FINAL`: Bestämmer slutgenererare. Default: `gpt-5.4`
- `MODEL_IP_PLAN`: Bestämmer verktygs/nätverks-genererare. Default: `gpt-5.4-mini`
- `REQUEST_TIMEOUT`: Konfigurerar hur snabbt asynkrona calls nackar. Default: `60` (sekunder)
- `MAX_RETRIES`: Antal försök mot nätverksfel. Default: `3`
- `OPENAI_BASE_URL`: Tillåter omdirigering (bra hos företag m. proxy). Default: `https://api.openai.com/v1`
- `RUST_LOG`: Log level för modulen. Default: `info` (gärna `app=debug` internt)

## .env-Policy

1. Endast `.env.example` ska vara committad i repot. Inga token/bearer exempel.
2. Projektets `.env` existerar enbart lokalt på användarens eller utvecklarens maskin.
3. `.gitignore` är låst till att filtrera bort `.env` och `.env.*` undantaget `.env.example`.
4. I pipeline code kontrollerar backends "setup" först ifall nyckel är tillgänglig, t.ex i `reqwest`-klientens builder. Om saknad loggas det och användaren får det skickat via ett error command `BackendScaffoldError` att de saknar giltig .env.

## `.env.example` Utseende

En fil (`.env.example`) har skapats i rotmappen med kommentarer och tomma strängar (`sk-...`) för att omedelbart hjälpa utvecklaren att komma ikapp detta miljö-kontrakt.
