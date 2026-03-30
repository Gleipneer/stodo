# 19 Error And Retry Policy

Policy för att hantera kraschade pipelinejobb, nätverksfel och schema-rejektioner. Detta dokument tvingar en deterministisk hantering som inte överbelastar användaren med felloggar eller "brute formar" API.

## Hårda Policy-Regler

### 1. Ogiltig Structured Output (Schemafel)
- Ifall modellen returnerar en JSON som strider mot det hårdkodade kontraktet (t.ex. array istället för string, saknad properties) markeras artefakten som avvisad.
- **Handling:** Detta resulterar i 1 automatic retry mot modellen (vi antar missförstånd). Misslyckas det en andra gång avbryts direkt pipelinejobbet till `failed` status, med meddelande: "Modellen kunde inte strukturera svaret korrekt enligt schemat." 

### 2. Nätverksfel och Rate Limit
- Transient network error (HTTP 502/503/504) eller OpenAI Rate limits (`HTTP 429`): Används exponential backoff (`MAX_RETRIES=3`). Efter tre försök fallerar hela jobbet.
- Falska nycklar eller Client bad format (`HTTP 401/403/400`): Kastas **omedelbart** upp. Inga retries.

### 3. Timeouts
- Timeout aktiveras efter `REQUEST_TIMEOUT` från environmentet (typiskt 60 sekunder).
- Behandlas som transient network error. 3 försök innan job failure.

## När Pipelinejobb Ska Markeras 'Failed'
När ett jobb markeras "failed" sker ingen skrivning av artefakter till databasen på den pågående noden. Transaktionen avbryts. Felet loggas till `error` fältet i `pipeline_jobs` (SQLite).

### Loggning
- I backends (Tauri log/rust-log) sparas backtrace på error.
- Till frontend skickas uteslutande användarvänligt fel ("Nätverksfel: timeout mot OpenAI", eller "Kunde inte extrahera tillräcklig data utan klargörande."). Ingen massiv "stack dump" visas i UI:t.

## Relationen mellan Error och Clarification
- **Tillåt inte brute-forcing:** Om en primary_analyst klagar internt på att den "saknar data för att bygga ett JSON objekt" ska det INTE trigga en retry för att "tvinga den gissa".
- İstället måste detta eskaleras via en `preliminary_ambiguities`, som direkt leder till `Needs Clarification`. Retry används för infrastrukturfel, bygga strukturer används för informationsfel.
