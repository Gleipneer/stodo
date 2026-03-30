# ROADMAP TO 100 PERCENT

Detta dokument är styrande för `stodo-exec` i dess faktiska nuvarande form.

## Sann utgångspunkt

- Repo:t innehåller en fungerande Vite/React-frontend.
- Repo:t innehåller inget `src-tauri`, ingen Rust-kod, inget `Cargo.toml` och ingen SQLite-implementation.
- Frontenden kör nu mot ett lokalt kontraktsdrivet lager i browsern med import/export och persistens.
- Därför är första robusta release-spåret: få appen fullt fungerande med ett lokalt, verifierat kontraktsdrivet lager i webappen.
- Tauri/Rust/SQLite är ett senare shell-byte, inte ett krav för att nå fungerande skick i detta repo.

## Hårda styrregler

1. JSON-kontraktet är kanoniskt.
2. Schema-validering är obligatorisk vid import, generering och persistens av kontraktsfiler.
3. SQLite är endast stödjande lager när det införs. Det får aldrig bli primär sanning.
4. Frontend får inte läsa andra domänfält än de som finns i kontraktet.
5. Export ska materialisera de kanoniska JSON-filerna som faktiskt används av appen.
6. Release-gate kräver verklig verifiering, inte enbart resonemang.

## Kanoniska artefakter

Följande filer ska finnas som schemafiler och användas i runtime-validering:

- `stodo-contract/schemas/plan.schema.json`
- `stodo-contract/schemas/task_state.schema.json`
- `stodo-contract/schemas/review_report.schema.json`
- `stodo-contract/schemas/ip_plan.schema.json`
- `stodo-contract/schemas/source_manifest.schema.json`

TypeScript-typerna i `src/types/contracts.ts` ska spegla dessa, inte driva egna avvikelser.

## Exakt importformat

Importerad projektdata ska vara en `.zip` med denna struktur:

```text
stodo-project/
  artifacts/
    plan.json
    source_manifest.json
    task_state.json          # valfri; genereras om saknas
    review_report.json       # valfri; genereras om saknas eller vid Validate
    ip_plan.json             # valfri
  sources/
    original/
      ...
    extracted/
      ...
```

Regler:

- `plan.json` och `source_manifest.json` är obligatoriska.
- `task_state.json` får saknas; då skapas ett tomt state utifrån planens steg.
- `review_report.json` får saknas; då genereras den deterministiskt.
- Om `source_manifest.items[*].path` eller `extractedTextPath` anges måste motsvarande fil finnas i zippen.
- Projektmetadata i UI härleds deterministiskt från planen:
  - `Project.id = plan.planId`
  - `Project.title = plan.title`

## Deterministiska review-regler

`review_report.json` genereras med följande regler:

- `missingSourceRefs`: steg där `sourceRefs.length === 0`
- `missingVerification`: steg där `verification.length === 0`
- `lowConfidenceSteps`: steg där `confidence` finns och `< 0.75`
- `circularDependencies`: cykler i `dependsOn`
- `warnings`: textvarningar för
  - dependency-referenser som pekar på okända steg
  - självreferenser
  - manifest-pathar som saknar fil

Reglerna ska vara stabila, rena och reproducera samma resultat för samma input.

## FAS 0: Kontrakt och runtime-validering

- [x] Lägg till JSON Schema-filer för kontrakten.
- [x] Lägg till runtime-validering som används vid import, save och review-generering.
- [x] Säkerställ att rå JSON bevaras som exportunderlag.

## FAS 1: Lokalt datalager

- [x] Ersätt mock-adaptrarna med verkligt lokalt lager.
- [x] Persista importerade projekt och `task_state` i browser-lager.
- [x] Bevara rå JSON separat från härledd UI-state.
- [x] Seed:a ett verkligt demo-projekt om lagret är tomt så att appen kan starta i fungerande skick direkt.

## FAS 2: Frontend-integration

- [x] Ta bort direkta importer av mockdata från vyer och context.
- [x] Låt `AppContext` ladda projekt, plan, state, source manifest, review report och IP-plan via adaptrarna.
- [x] Koppla `save_task_state` till verklig persistens efter mutation.
- [x] Visa rimliga loading/error-states i stället för att anta att data alltid finns.

## FAS 3: Import / Validate / Export

- [x] Implementera zip-import enligt exakt format.
- [x] Implementera Validate-knappen så att review genereras och sparas.
- [x] Implementera export av audit bundle som zip.
- [x] Säkerställ att exporterad zip innehåller samma kanoniska JSON och sparade källfiler som appen använder.

## FAS 4: QA / Release Gate

Följande måste verifieras med riktiga körningar innan status är klar:

- [x] `npm test`
- [x] `npm run build`
- [x] `npm run lint`
- [x] Appen startar i browser med verklig data från lokalt lager
- [x] Plan laddas i UI
- [x] `task_state` ändras, sparas och återläses efter reload
- [x] Review kan laddas eller genereras deterministiskt
- [x] Import av giltig zip fungerar
- [x] Export av audit bundle fungerar

## Efter 100 procent i detta repo

När ovan är grönt kan nästa steg vara att lägga till Tauri/Rust/SQLite som ett skal runt samma kontrakt och samma import/export-regler. Det arbetet får inte påbörjas genom att bryta den lokala, verifierade implementationen ovan.
