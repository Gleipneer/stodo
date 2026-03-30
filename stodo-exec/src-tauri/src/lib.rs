pub mod commands;
pub mod contracts;
pub mod error;
pub mod services;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
  tauri::Builder::default()
    .setup(|app| {
      if cfg!(debug_assertions) {
        app.handle().plugin(
          tauri_plugin_log::Builder::default()
            .level(log::LevelFilter::Info)
            .build(),
        )?;
      }
      Ok(())
    })
    .invoke_handler(tauri::generate_handler![
      commands::pipeline::ingest_project_input,
      commands::pipeline::analyze_project,
      commands::pipeline::answer_clarifications,
      commands::pipeline::regenerate_plan,
      commands::pipeline::validate_project,
      commands::pipeline::export_audit_bundle,
      commands::pipeline::run_critic_stage,
      commands::pipeline::get_latest_artifact_json,
    ])
    .run(tauri::generate_context!())
    .expect("error while running tauri application");
}
