use super::config::AppConfig;
use reqwest::Client;
use serde::{Deserialize, Serialize};
use serde_json::Value;
use std::time::Duration;
use crate::error::BackendScaffoldError;

#[derive(Serialize)]
struct OpenAiRequest {
    model: String,
    messages: Vec<Message>,
    #[serde(skip_serializing_if = "Option::is_none")]
    response_format: Option<ResponseFormat>,
    temperature: f32,
}

#[derive(Serialize, Clone)]
pub struct Message {
    role: String,
    content: String,
}

impl Message {
    pub fn new(role: &str, content: &str) -> Self {
        Self {
            role: role.to_string(),
            content: content.to_string(),
        }
    }
}

#[derive(Serialize)]
struct ResponseFormat {
    #[serde(rename = "type")]
    format_type: String,
    #[serde(skip_serializing_if = "Option::is_none")]
    json_schema: Option<Value>,
}

#[derive(Deserialize)]
struct OpenAiResponse {
    choices: Vec<Choice>,
}

#[derive(Deserialize)]
struct Choice {
    message: MessageContent,
}

#[derive(Deserialize)]
struct MessageContent {
    content: String,
}

pub async fn call_openai(
    config: &AppConfig,
    model: &str,
    messages: Vec<Message>,
    json_schema: Option<Value>,
) -> Result<String, BackendScaffoldError> {
    let client = Client::builder()
        .timeout(Duration::from_secs(config.request_timeout))
        .build()
        .map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;

    let response_format = json_schema.map(|schema| ResponseFormat {
        format_type: "json_schema".to_string(),
        json_schema: Some(schema),
    });

    let req_body = OpenAiRequest {
        model: model.to_string(),
        messages,
        response_format,
        temperature: 0.1, // low temperature for analytical tasks
    };

    let url = format!("{}/chat/completions", config.openai_base_url);

    let mut retries = 0;
    loop {
        let resp = client
            .post(&url)
            .bearer_auth(&config.openai_api_key)
            .json(&req_body)
            .send()
            .await;

        match resp {
            Ok(response) => {
                if response.status().is_success() {
                    let parsed: OpenAiResponse = response
                        .json()
                        .await
                        .map_err(|e| BackendScaffoldError::Internal(e.to_string()))?;
                    if let Some(choice) = parsed.choices.first() {
                        return Ok(choice.message.content.clone());
                    }
                    return Err(BackendScaffoldError::Internal("No choices in OpenAI response".into()));
                } else if response.status().as_u16() == 429 {
                    if retries >= config.max_retries {
                        return Err(BackendScaffoldError::Internal("Rate limit exceeded".into()));
                    }
                    retries += 1;
                    tokio::time::sleep(Duration::from_secs(2_u64.pow(retries))).await;
                    continue;
                } else {
                    let err_text = response.text().await.unwrap_or_else(|_| "Unknown error".into());
                    return Err(BackendScaffoldError::Internal(format!("OpenAI Error: {}", err_text)));
                }
            }
            Err(e) => {
                if retries >= config.max_retries {
                    return Err(BackendScaffoldError::Internal(e.to_string()));
                }
                retries += 1;
                tokio::time::sleep(Duration::from_secs(2_u64.pow(retries))).await;
            }
        }
    }
}
