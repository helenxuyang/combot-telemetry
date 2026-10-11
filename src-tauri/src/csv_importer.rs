use std::{
    fs::OpenOptions,
    io::{BufRead, BufReader},
};
use tauri::{AppHandle, Emitter};

use crate::{
    message_parser::{self, TelemetryMessage::StartupMessage},
    serial_communication::TimestampedTelemetryMessage,
};

const DEFAULT_UNIX_TIMESTAMP: u128 = 0;

#[tauri::command]
pub async fn parse_raw_file(app: AppHandle, raw_file_name: String) {
    println!("Parsing raw file {}", raw_file_name);
    let file = OpenOptions::new().read(true).open(raw_file_name);
    let mut sessions: Vec<Vec<TimestampedTelemetryMessage>> = Vec::new();
    let mut current_session: Vec<TimestampedTelemetryMessage> = Vec::new();

    if let Ok(f) = file {
        let lines = BufReader::new(f).lines();
        for line in lines.map_while(Result::ok) {
            let split_components = line.split("|");
            let components: Vec<&str> = split_components.collect();

            let mut unix_timestamp: u128 = DEFAULT_UNIX_TIMESTAMP;
            let parsed_message =
                message_parser::parse_message(app.clone(), components[0].to_string());
            if components.len() >= 2 {
                let timestamp_str = components[1];
                let timestamp_parsed: u128 =
                    timestamp_str.parse().unwrap_or(DEFAULT_UNIX_TIMESTAMP);
                unix_timestamp = timestamp_parsed;
            }
            let is_startup = matches!(&parsed_message, StartupMessage(_));
            current_session.push(TimestampedTelemetryMessage {
                unix_timestamp,
                message: parsed_message,
            });
            if is_startup {
                // only push if has more than just the startup message
                if current_session.len() > 1 {
                    sessions.push(current_session);
                }
                current_session = Vec::new();
            }
        }
        // push last session
        if current_session.len() > 0 {
            sessions.push(current_session);
        }

        if let Err(error) = app.emit("import-sessions", &sessions) {
            println!("IMPORT ERROR: Failed to emit import-session: {}", error);
        }
    }
}
