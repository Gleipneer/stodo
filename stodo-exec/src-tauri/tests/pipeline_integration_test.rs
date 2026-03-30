use app_lib::services::agent_pipeline::{run_primary_analysis, run_critic, run_final_synthesis};
use app_lib::services::jobs::new_queued_job;
use app_lib::contracts::{AnalyzeProjectRequest, PipelineJobType};
use app_lib::services::storage::{create_artifact_version, get_conn, connect};
use app_lib::contracts::ArtifactKind;

// Remember to load OPENAI_API_KEY into the environment before running:
// RUST_LOG=info cargo test --test pipeline_integration_test -- --nocapture

fn setup_db() {
    connect().expect("Failed to initialize database");
    let conn = get_conn().unwrap();
    conn.execute("DELETE FROM artifact_versions", []).ok();
    conn.execute("DELETE FROM pipeline_jobs", []).ok();
    conn.execute("DELETE FROM projects", []).ok();
    conn.execute("INSERT INTO projects (id, title) VALUES ('test-proj', 'Synthetic Test Project')", []).ok();
    
    // Setup a dummy source manifest
    let source_manifest_content = r#"{
        "sources": [
            {
                "id": "synthetic-1",
                "type": "FreeText",
                "content": "Server: Ubuntu 22.04 LTS. Objective: Install Nginx, configure it to serve static files on port 8080 from /var/www/html. Also mentions that the firewall ufw should allow the port. There's a mention of an unknown specific caching layer we should use, but the user forgot the name.",
                "fileName": "Project Brief"
            }
        ]
    }"#;
    create_artifact_version("test-proj", ArtifactKind::SourceManifest, "manifest", None, source_manifest_content).unwrap();
}

#[tokio::test]
async fn test_synthetic_end_to_end_pipeline() {
    // 1. Setup DB
    setup_db();
    
    let project_id = "test-proj";

    // 2. Run Primary Analysis (will naturally trigger Clarification Queue due to unknown caching layer ambiguity)
    let analyze_req = AnalyzeProjectRequest {
        project_id: project_id.to_string(),
        force_reanalysis: false,
    };
    
    let job1 = new_queued_job(project_id, PipelineJobType::Analyze);
    app_lib::services::storage::create_job(&job1).unwrap();
    let resp1 = run_primary_analysis::run(analyze_req, job1.clone()).await.expect("Primary analysis failed");
    
    println!("--- PRIMARY ANALYSIS OUT ---");
    println!("Status: {:?}", resp1.job.status);
    
    // We expect it to yield needs_clarification since the text says "forgot the name" of caching layer.
    
    // Mock user clarification reply 
    let mock_clarification_answers = r#"{
        "answers": [
            {
                "questionId": "q1",
                "answer": "Use Varnish"
            }
        ]
    }"#;
    create_artifact_version(project_id, ArtifactKind::ClarificationAnswers, "answers", None, mock_clarification_answers).unwrap();
    
    // 3. Run Critic (evaluates if installing Nginx with Varnish caching is logical with the preliminary plan)
    let job_id2 = format!("{}_critic", project_id);
    let mut job2 = new_queued_job(project_id, PipelineJobType::Validate);
    job2.job_id = job_id2.clone();
    app_lib::services::storage::create_job(&job2).unwrap();
    let resp2 = run_critic::run(project_id, job2).await.expect("Critic failed");
    
    println!("--- CRITIC OUT ---");
    println!("Status: {:?}", resp2.job.status);
    
    // 4. Run Final Synthesis
    let job_id3 = format!("{}_synth", project_id);
    let mut job3 = new_queued_job(project_id, PipelineJobType::Synthesize);
    job3.job_id = job_id3.clone();
    app_lib::services::storage::create_job(&job3).unwrap();
    let resp3 = run_final_synthesis::run(project_id, job3).await.expect("Final synthesis failed");
    
    println!("--- FINAL SYNTHESIS OUT ---");
    println!("Status: {:?}", resp3.job.status);
    
    // Check if Artifact Plan was written
    let conn = get_conn().unwrap();
    let count: i32 = conn.query_row(
        "SELECT COUNT(*) FROM artifact_versions WHERE artifact_type = 'plan'",
        [],
        |row| row.get(0),
    ).unwrap();
    
    assert!(count > 0, "No Plan artifact was saved!");
    println!("Pipeline E2E test completed successfully!");
}
