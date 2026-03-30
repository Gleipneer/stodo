# 06 Acceptance Gates

Final plan.json får inte materialiseras om:
- blockerande frågor finns i clarification_queue
- critic har öppna high-severity-fynd
- lokal review har hårda fel
- kritiska sourceRefs saknas
- centrala dependencies är ogiltiga

## Minsta kvalitetsgrindar
- Alla finala steg har meningsfull titel och beskrivning.
- Alla finala steg har minst en verifieringspunkt.
- Källstöd finns där det är rimligt enligt kontraktet.
- Osäkerheter ligger i assumptions/blockers, inte gömda i stegtext.
- Ingen cyklisk dependency finns i final plan.
- review_report.json är lokalt och deterministiskt byggd.

## Release-gate för pipelinefunktionen

Detta ska vara sant innan pipelinen betraktas som färdig:
- PDF + fri text kan ingestas i samma projekt.
- Fri text blir spårbar källa.
- Primary analysis skapar preliminära artefakter.
- Clarification triggas vid verklig osäkerhet.
- Critic körs och loggas.
- Final plan skapas först efter hanterade frågor och kritik.
- Audit bundle kan exporteras.
- Audit bundle räcker för extern eftergranskning.
