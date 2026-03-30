CREATE TABLE projects (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  created_at TEXT,
  updated_at TEXT
);

CREATE TABLE plans (
  plan_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  version TEXT NOT NULL,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  raw_json TEXT NOT NULL,
  created_at TEXT,
  FOREIGN KEY(project_id) REFERENCES projects(id)
);

CREATE TABLE task_states (
  plan_id TEXT PRIMARY KEY,
  raw_json TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY(plan_id) REFERENCES plans(plan_id)
);

CREATE TABLE source_items (
  source_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  sha256 TEXT,
  path TEXT,
  used_in_plan INTEGER DEFAULT 0,
  extracted_text_path TEXT,
  FOREIGN KEY(project_id) REFERENCES projects(id)
);

CREATE TABLE review_reports (
  plan_id TEXT PRIMARY KEY,
  raw_json TEXT NOT NULL,
  generated_at TEXT NOT NULL,
  FOREIGN KEY(plan_id) REFERENCES plans(plan_id)
);

CREATE TABLE tool_artifacts (
  artifact_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  artifact_type TEXT NOT NULL,
  raw_json TEXT NOT NULL,
  created_at TEXT,
  updated_at TEXT,
  FOREIGN KEY(project_id) REFERENCES projects(id)
);

CREATE TABLE pipeline_jobs (
  job_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  job_type TEXT NOT NULL CHECK (job_type IN ('ingest', 'extract', 'analyze', 'clarify', 'critic', 'synthesize', 'validate', 'export')),
  status TEXT NOT NULL CHECK (status IN ('queued', 'running', 'needs_clarification', 'failed', 'completed')),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  started_at TEXT,
  finished_at TEXT,
  progress INTEGER CHECK (progress IS NULL OR (progress >= 0 AND progress <= 100)),
  input_refs_json TEXT,
  output_refs_json TEXT,
  error TEXT,
  FOREIGN KEY(project_id) REFERENCES projects(id)
);

CREATE TABLE artifact_versions (
  version_id TEXT PRIMARY KEY,
  project_id TEXT NOT NULL,
  artifact_type TEXT NOT NULL CHECK (artifact_type IN (
    'source_manifest',
    'task_state',
    'review_report',
    'ip_plan',
    'clarification_queue',
    'clarification_answers',
    'analysis_facts',
    'critique_report',
    'preliminary_plan',
    'preliminary_ambiguities',
    'plan'
  )),
  artifact_ref TEXT NOT NULL,
  source_job_id TEXT,
  raw_json TEXT NOT NULL,
  created_at TEXT NOT NULL,
  FOREIGN KEY(project_id) REFERENCES projects(id),
  FOREIGN KEY(source_job_id) REFERENCES pipeline_jobs(job_id)
);
