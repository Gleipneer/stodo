use thiserror::Error;

#[derive(Debug, Error, serde::Serialize)]
pub enum BackendScaffoldError {
    #[error("not implemented: {0}")]
    NotImplemented(&'static str),
    #[error("internal error: {0}")]
    Internal(String),
}
