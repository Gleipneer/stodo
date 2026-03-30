# STODO - Step By Step To Do

## 1. Produktdefinition
**STODO** betyder **Step By Step To Do**.

Systemet ska hjälpa användaren att:
1. samla underlag för en uppgift
2. låta en AI-modell skapa en strukturerad plan
3. läsa planen i ett smidigt gränssnitt
4. bocka av steg
5. granska om planen verkar trovärdig
6. använda separata verktygsartefakter, t.ex. IP-plan

### Kärnarkitektur
```text
källmaterial -> AI -> plan.json -> STODO renderar planen -> användaren arbetar steg för steg
```

### Viktig separation
- `plan.json` = AI:ns kanoniska plan
- `task_state.json` = användarens lokala progression
- `review_report.json` = granskningslager
- `ip_plan.json` = separat verktygsartefakt

## 2. UX-mål
STODO ska kännas:
- snabbt
- sobert
- professionellt
- tyst
- lätt att förstå
- utan fluff

### UX-principer
- Allt viktigt ska synas tidigt
- Progressiv exponering: mer detaljer först när de behövs
- Ingen chatpanel
- Ingen stor tom dashboard
- Ingen card soup
- Ingen “AI-magikänsla”
- Tydlig skillnad mellan: plan, status, review, verktyg
- Desktop-first
- Tangentbordsnavigation ska vara möjlig senare
- Verklig nytta före visuell show

## 3. Layoutprincip
Desktop-layouten ska vara:

┌──────────────────────────────────────────────────────────────────────┐
│ Topbar: STODO | aktivt projekt | Import | Validate | Export | Search │
├───────────────┬───────────────────────────────────┬──────────────────┤
│ Sidebar       │ Main Content                      │ Inspector        │
│ Projects      │ Aktiv vy                          │ Kontextkänslig   │
│ Plan          │                                   │ info             │
│ Sources       │                                   │                  │
│ Review        │                                   │                  │
│ Tools         │                                   │                  │
│ Settings      │                                   │                  │
└───────────────┴───────────────────────────────────┴──────────────────┘

### Primära huvudytor
- Projects
- Plan
- Sources
- Review
- Tools
- Settings

## 4. Prompt till Lovable
(Se separat fil `lovable_prompt.txt` för fullständig prompt)

## 5. GEMENSAMT KODBLOCK — SHARED TYPES
(Se separat fil `types.ts`)

## 6. GEMENSAMT KODBLOCK — SHARED FILE LAYOUT
(Se separat fil `layout.txt`)

## 7. GEMENSAMT KODBLOCK — SHARED SQLITE MODEL
(Se separat fil `model.sql`)

## 8. GEMENSAMT KODBLOCK — SHARED UI RULES
(Se separat fil `ui_rules.txt`)

## 9. Backend-riktning
Backend ska utgå från shared types som kanoniskt kontrakt.

### Första versionen ska stödja:
- load/save project metadata
- load plan.json
- load/save task_state.json
- load source_manifest.json
- load review_report.json
- load ip_plan.json
- skapa/exportera task_audit_bundle.zip

### Viktigt:
- Backend får gärna använda SQLite som index/state-lager men måste alltid kunna läsa/materialisera JSON-filer enligt file layout.
- Frontend ska inte bindas hårt till SQL-specifika modeller.
- Rå JSON ska kunna sparas som sanning.

### Första versionen behöver inte:
- full AI-analys
- full PDF-extraktion
- avancerad automation

## 10. Audit bundle för uppladdning i chatten
Detta är filpaketet som ska kunna laddas upp i denna chat för granskning av om systemet verkligen skapat ett korrekt steg-för-steg-underlag.

**task_audit_bundle.zip**
- `plan.json`
- `task_state.json`
- `source_manifest.json`
- `review_report.json`
- `original_sources/` (uppgift.pdf, övriga_bilagor/)

### Syfte:
När denna bundle laddas upp ska det gå att kontrollera om steg saknas, om ordningen är fel, om AI:n verkar ha gissat, etc.

## 11. Föreslagen projektstruktur
```text
stodo/
  apps/
    desktop/
      src/
        components/
        features/
        layout/
        lib/
        mock/
        types/
        adapters/
  backend/
    src/
  shared/
    types/
    schemas/
    docs/
      STODO_PLANNING.md
  examples/
    demo-project/
```

## 12. Vad Flash ska göra direkt
- Lägg in detta dokument som `STODO_PLANNING.md`
- Implementera `types.ts` utifrån SHARED TYPES
- Scaffolda desktop-first layout (när bygget startar)

## 13. Slutlig styrprincip
Detta dokument är styrande tills en versionerad ersättare finns.

### Hårda regler:
- Bryt inte shared types.
- Bryt inte file layout utan migration.
- Bryt inte separationen mellan plan och state.
- Blanda inte in verktygsartefakter i planstegen.
- Bygg inte om STODO till en chatprodukt.
