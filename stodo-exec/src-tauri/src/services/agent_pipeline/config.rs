use dotenvy::dotenv;
use std::env;

#[derive(Debug, Clone)]
pub struct AppConfig {
    pub openai_api_key: String,
    pub model_primary: String,
    pub model_critic: String,
    pub model_final: String,
    pub model_ip_plan: String,
    pub openai_base_url: String,
    pub max_retries: u32,
    pub request_timeout: u64,
}

impl AppConfig {
    pub fn load() -> Result<Self, String> {
        // Try loading .env if it exists
        let _ = dotenv();

        let openai_api_key = env::var("OPENAI_API_KEY")
            .map_err(|_| "OPENAI_API_KEY is missing from environment. Pipeline BLOCKED.".to_string())?;

        let model_primary = env::var("MODEL_PRIMARY").unwrap_or_else(|_| "gpt-5.4".to_string());
        let model_critic = env::var("MODEL_CRITIC").unwrap_or_else(|_| "gpt-5.4-mini".to_string());
        let model_final = env::var("MODEL_FINAL").unwrap_or_else(|_| "gpt-5.4".to_string());
        let model_ip_plan = env::var("MODEL_IP_PLAN").unwrap_or_else(|_| "gpt-5.4-mini".to_string());

        let openai_base_url = env::var("OPENAI_BASE_URL")
            .unwrap_or_else(|_| "https://api.openai.com/v1".to_string());

        let max_retries = env::var("MAX_RETRIES")
            .unwrap_or_else(|_| "3".to_string())
            .parse()
            .unwrap_or(3);

        let request_timeout = env::var("REQUEST_TIMEOUT")
            .unwrap_or_else(|_| "60".to_string())
            .parse()
            .unwrap_or(60);

        Ok(AppConfig {
            openai_api_key,
            model_primary,
            model_critic,
            model_final,
            model_ip_plan,
            openai_base_url,
            max_retries,
            request_timeout,
        })
    }
}
