# 14 Implementation Map

## Nuvarande repo-läge

Detta finns nu:
- fungerande frontend
- låsta kontrakt/scheman
- state machine
- pipeline jobs / artifact versions
- SQLite persistence-plumbing
- Tauri command-plumbing
- kompilerbar Rust-scaffold
- importskydd mot oavsiktlig overwrite av existerande projekt-ID

Detta återstår:
- riktig OpenAI HTTP-klient
- API-konfiguration
- verkliga OpenAI-körningar i primary/critic/final/ip-plan
- riktig dokumentextraktion per mimetype
- frontendadapter-byte från IndexedDB till Tauri commands

## Rekommenderad ordning
1. byt frontend-adapters från IndexedDB till Tauri där det är moget
2. färdigställ ingest
3. färdigställ dokumentextraktion
4. implementera OpenAI-klient och config
5. implementera run_primary_analysis
6. implementera clarification loop fullt
7. implementera run_critic
8. implementera local review engine
9. implementera run_final_synthesis
10. implementera run_ip_plan
11. implementera export/audit end-to-end

## Viktig regel
Frontend ska återanvända nuvarande vyer så långt det går.
Ny logik ska inte spridas ut i UI:t.
