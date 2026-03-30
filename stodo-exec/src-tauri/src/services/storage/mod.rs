use crate::contracts::{ArtifactKind, ArtifactVersionRef, PipelineJob};
use crate::error::BackendScaffoldError;
use rusqlite::{Connection, OptionalExtension};
use serde_json::to_string;

pub fn get_conn() -> Result<Connection, BackendScaffoldError> {
    let conn = Connection::open("stodo.sqlite").map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    conn.execute("PRAGMA foreign_keys = ON;", []).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    Ok(conn)
}

pub fn connect() -> Result<(), BackendScaffoldError> {
    let conn = get_conn()?;
    let schema = include_str!("../../../../../stodo-contract/model.sql");
    let _ = conn.execute_batch(schema);
    Ok(())
}

pub fn upsert_project(project_id: &str, title: &str) -> Result<(), BackendScaffoldError> {
    let conn = get_conn()?;
    let now = chrono::Utc::now()
        .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    conn.execute(
        "INSERT INTO projects (id, title, created_at, updated_at) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(id) DO UPDATE SET title = excluded.title, updated_at = excluded.updated_at",
        rusqlite::params![project_id, title, now, now],
    )
    .map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    Ok(())
}

pub fn create_job(job: &PipelineJob) -> Result<(), BackendScaffoldError> {
    let conn = get_conn()?;
    let job_type = to_string(&job.job_type).unwrap().replace('\"', "");
    let status = to_string(&job.status).unwrap().replace('\"', "");
    let in_refs = to_string(&job.input_refs).unwrap();
    let out_refs = to_string(&job.output_refs).unwrap();
    
    conn.execute(
        "INSERT INTO pipeline_jobs (job_id, project_id, job_type, status, created_at, updated_at, started_at, finished_at, progress, input_refs_json, output_refs_json, error)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?12)",
        rusqlite::params![
            job.job_id,
            job.project_id,
            job_type,
            status,
            job.created_at,
            job.updated_at,
            job.started_at,
            job.finished_at,
            job.progress,
            in_refs,
            out_refs,
            job.error,
        ],
    ).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    Ok(())
}

pub fn update_job(job: &PipelineJob) -> Result<(), BackendScaffoldError> {
    let conn = get_conn()?;
    let status = to_string(&job.status).unwrap().replace('\"', "");
    let out_refs = to_string(&job.output_refs).unwrap();
    
    conn.execute(
        "UPDATE pipeline_jobs SET status = ?1, updated_at = ?2, started_at = ?3, finished_at = ?4, progress = ?5, output_refs_json = ?6, error = ?7 WHERE job_id = ?8",
        rusqlite::params![
            status,
            job.updated_at,
            job.started_at,
            job.finished_at,
            job.progress,
            out_refs,
            job.error,
            job.job_id,
        ],
    ).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    Ok(())
}

pub fn create_artifact_version(
    project_id: &str,
    artifact_kind: ArtifactKind,
    artifact_ref: &str,
    source_job_id: Option<&str>,
    raw_json: &str,
) -> Result<ArtifactVersionRef, BackendScaffoldError> {
    let conn = get_conn()?;
    let kind = to_string(&artifact_kind).unwrap().replace('\"', "");
    let safe_ref: String = artifact_ref
        .chars()
        .map(|c| if c.is_alphanumeric() || c == '-' { c } else { '_' })
        .collect();
    let version_id = format!(
        "{}_{}_{}_{}",
        project_id,
        kind,
        safe_ref,
        source_job_id.unwrap_or("none")
    );
    let created_at = chrono::Utc::now()
        .to_rfc3339_opts(chrono::SecondsFormat::Millis, true);
    
    conn.execute(
        "INSERT INTO artifact_versions (version_id, project_id, artifact_type, artifact_ref, source_job_id, raw_json, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7)",
        rusqlite::params![
            version_id,
            project_id,
            kind,
            artifact_ref,
            source_job_id,
            raw_json,
            created_at,
        ],
    ).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    
    Ok(ArtifactVersionRef {
        artifact_kind,
        artifact_ref: artifact_ref.to_string(),
    })
}

// IO operations for tasks

pub fn get_projects() -> Result<Vec<serde_json::Value>, BackendScaffoldError> {
    let conn = get_conn()?;
    let mut stmt = conn.prepare("SELECT id, title, created_at, updated_at FROM projects").map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    
    let proj_iter = stmt.query_map([], |row| {
        let id: String = row.get(0)?;
        let title: String = row.get(1)?;
        let arr_map = serde_json::json!({
            "id": id,
            "title": title,
        });
        Ok(arr_map)
    }).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    
    let mut projects = Vec::new();
    for p in proj_iter {
        if let Ok(p) = p {
            projects.push(p);
        }
    }
    
    Ok(projects)
}

pub fn read_artifact(project_id: &str, kind: ArtifactKind) -> Result<serde_json::Value, BackendScaffoldError> {
    let conn = get_conn()?;
    let kind_str = to_string(&kind).unwrap().replace('\"', "");
    let mut stmt = conn.prepare("SELECT raw_json FROM artifact_versions WHERE project_id = ?1 AND artifact_type = ?2 ORDER BY created_at DESC LIMIT 1").map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    let raw: String = stmt.query_row(rusqlite::params![project_id, kind_str], |row| row.get(0)).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    
    serde_json::from_str(&raw).map_err(|e| BackendScaffoldError::Internal(e.to_string()))
}

pub fn read_artifact_optional(
    project_id: &str,
    kind: ArtifactKind,
) -> Result<Option<serde_json::Value>, BackendScaffoldError> {
    let conn = get_conn()?;
    let kind_str = to_string(&kind).unwrap().replace('\"', "");
    let mut stmt = conn
        .prepare("SELECT raw_json FROM artifact_versions WHERE project_id = ?1 AND artifact_type = ?2 ORDER BY created_at DESC LIMIT 1")
        .map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    let raw: Option<String> = stmt
        .query_row(rusqlite::params![project_id, kind_str], |row| row.get(0))
        .optional()
        .map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
    match raw {
        Some(s) => {
            let v = serde_json::from_str(&s).map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
            Ok(Some(v))
        }
        None => Ok(None),
    }
}
