# STODO Backend Scaffold

Detta är minsta readiness-skelett för `openai-pipeline-v1_1`.

Det innehåller:

- rekommenderad `src-tauri`-struktur
- kommandoyta för frontend
- service-moduler för ingest, analys, clarification, critic, review och synthesis

Det innehåller inte ännu:

- riktig Tauri-integration
- riktig OpenAI-klient
- riktig SQLite-implementation
- riktig dokumentextraktion

Viktigt:

- Rust toolchain saknas på denna maskin vid skapandet av skelettet, så scaffolden har inte kunnat kompileras här.
- Nästa steg är att installera `rustc` + `cargo`, därefter implementera varje service bakom denna struktur.
