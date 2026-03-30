# 15 Handoff To Pipeline Implementer

Detta dokument är till agenten som ska implementera den verkliga OpenAI-pipelinen.

## Det viktigaste du måste förstå
- JSON-kontraktet är kanoniskt.
- Frontend ska inte bära modellogik.
- Final plan.json får inte skrivas direkt efter första analys.
- Clarification loop är obligatorisk.
- Local review engine är obligatorisk.
- Critic ska kritisera, inte skriva om planen.
- Final synthesis får bara köras efter gates.
- Imported review_report.json är inte primär sanning.
- Existerande projekt-ID får inte skrivas över vårdslöst.

## Din uppgift
Du ska implementera:
- ingest
- extraction
- primary analysis
- clarification
- critic
- local review
- final synthesis
- export
- ip-plan vid behov

utan att bryta:
- kontrakten
- spårbarheten
- separationen mellan preliminär och final artefakt
- state machine
- artifact versioning

## Praktisk startpunkt
Arbeta utifrån:
- denna specmapp
- docs/openai-pipeline-v1_1/
- nuvarande scaffold i src-tauri/
- handovern från backend-initieringen
- schemafiler och contracts i repo:t

## Om konflikt uppstår
Följ denna prioritetsordning:
1. kanoniska JSON-kontrakt
2. acceptance gates
3. clarification före antagande
4. local review före modellkonsensus
5. repo-sanning före gammal dokumenttext
