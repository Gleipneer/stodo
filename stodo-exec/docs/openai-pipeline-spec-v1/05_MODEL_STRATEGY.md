# 05 Model Strategy

## Övergripande strategi

Målet är hög kvalitet utan onödig kostnad eller överbyggd agentdialog.

## Rekommenderade roller

### Primary Analyst
Stark modell.
Ansvar:
- dokumentförståelse
- kravtolkning
- första strukturerade analysen

### Critic
Billigare modell eller stark modell vid behov.
Ansvar:
- attackera unsupported claims
- hitta luckor, fel ordning och tveksamma antaganden

### Final Synthesizer
Stark modell.
Ansvar:
- skapa final plan.json
- skapa ip_plan.json när relevant
- hålla osäkerheter i assumptions/blockers

### Tool Generator
Kan vara lättare modell om facts redan är rena.

## Rekommenderat tänk

Använd inte fri konsensusdialog mellan två toppmodeller som standard.

Bättre mönster:
- tes = primary
- antites = critic
- syntes = final

## OpenAI-strategi

Nästa agent ska använda:
- Responses API som standard
- Structured Outputs för artefakter där det är rimligt
- Files API eller motsvarande när PDF/bilder behöver återanvändas
- lokal regelmotor för hårda fel
