# 02 Architecture

## Huvudregel

AI-anrop ska inte ligga i:
- React-komponenter
- `AppContext`
- frontendadapters
- SQLite-lagret

AI-anrop ska ligga i backend/orchestration-lagret.

## Fysisk placering

```text
stodo-exec/
  src-tauri/
    src/
      commands/
      services/
        agent_pipeline/
        clarification/
        document_analysis/
        review_engine/
        storage/
        tool_generation/
        jobs/
      contracts/
```

## Nuvarande verklighet

Detta lager finns nu som scaffold/plumbing och kompilerar.
Nästa steg är att fylla dessa services med verklig pipelinekod.

## Rekommenderat pipelineflöde
- Ingest
- Extract
- Primary analysis
- Clarification loop
- Critic
- Local review engine
- Final synthesis
- Export

## Frontendens roll

Frontend ska:
- ladda upp filer och fri text
- starta backendjobb
- visa jobbstatus
- visa clarification-frågor
- samla svar
- visa final artifacts
- visa review/resultat

Frontend ska inte:
- känna till promptinnehåll
- göra direkta OpenAI-anrop
- äga pipeline-sekvensen
- äga modellval eller retrypolicy

## Tauri commands

Minimikommandon som frontend bör använda:
- get_projects
- ingest_project_input
- analyze_project
- answer_clarifications
- regenerate_plan
- validate_project
- export_audit_bundle

Commands ska vara tunna. All verklig logik ska ligga i services.
