use base64::Engine;
use chrono::{DateTime, TimeZone, Utc};
use uuid::Uuid;

#[derive(serde::Serialize)]
pub struct JwtParts {
    header: String,
    payload: String,
    signature: String,
}

fn decode_base64url(part: &str) -> Result<String, String> {
    decode_base64url_part(part)
}

pub(crate) fn decode_base64url_part(part: &str) -> Result<String, String> {
    let normalized = part.replace('-', "+").replace('_', "/");
    let padding = (4 - normalized.len() % 4) % 4;
    let padded = format!("{normalized}{}", "=".repeat(padding));
    let bytes = base64::engine::general_purpose::STANDARD
        .decode(padded)
        .map_err(|error| error.to_string())?;
    String::from_utf8(bytes).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn jwt_decode(token: &str) -> Result<JwtParts, String> {
    let parts: Vec<&str> = token.trim().split('.').collect();
    if parts.len() != 3 {
        return Err("JWT must contain header.payload.signature".into());
    }

    Ok(JwtParts {
        header: decode_base64url(parts[0])?,
        payload: decode_base64url(parts[1])?,
        signature: parts[2].to_string(),
    })
}

#[tauri::command]
pub fn uuid_generate() -> String {
    Uuid::new_v4().to_string()
}

#[tauri::command]
pub fn timestamp_to_datetime(timestamp: &str) -> Result<String, String> {
    let value: i64 = timestamp
        .trim()
        .parse()
        .map_err(|error| format!("Invalid timestamp: {error}"))?;
    let datetime = Utc
        .timestamp_opt(value, 0)
        .single()
        .ok_or_else(|| "Timestamp out of range".to_string())?;
    Ok(datetime.format("%Y-%m-%d %H:%M:%S UTC").to_string())
}

#[tauri::command]
pub fn datetime_to_timestamp(input: &str) -> Result<String, String> {
    let datetime = DateTime::parse_from_rfc3339(input.trim())
        .or_else(|_| DateTime::parse_from_str(input.trim(), "%Y-%m-%d %H:%M:%S"))
        .map_err(|error| format!("Invalid datetime: {error}"))?;
    Ok(datetime.timestamp().to_string())
}

#[tauri::command]
pub fn current_timestamp() -> String {
    Utc::now().timestamp().to_string()
}

#[tauri::command]
pub fn radix_convert(input: &str, from_base: u32, to_base: u32) -> Result<String, String> {
    if !(2..=36).contains(&from_base) || !(2..=36).contains(&to_base) {
        return Err("Base must be between 2 and 36".into());
    }
    let trimmed = input.trim();
    let value = u128::from_str_radix(trimmed, from_base).map_err(|e| e.to_string())?;
    Ok(match to_base {
        2 => format!("{value:b}"),
        8 => format!("{value:o}"),
        10 => value.to_string(),
        16 => format!("{value:x}"),
        _ => {
            let mut n = value;
            if n == 0 {
                return Ok("0".into());
            }
            let chars = "0123456789abcdefghijklmnopqrstuvwxyz";
            let mut digits = Vec::new();
            while n > 0 {
                digits.push(chars.as_bytes()[(n % to_base as u128) as usize] as char);
                n /= to_base as u128;
            }
            digits.iter().rev().collect()
        }
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn decode_base64url_decodes_jwt_header() {
        let out = decode_base64url_part("eyJhbGciOiJIUzI1NiJ9").unwrap();
        assert!(out.contains("HS256"));
    }

    #[test]
    fn jwt_decode_splits_parts() {
        let token = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";
        let parts = jwt_decode(token).unwrap();
        assert!(parts.header.contains("alg"));
        assert!(parts.payload.contains("sub"));
        assert!(!parts.signature.is_empty());
    }

    #[test]
    fn radix_convert_hex_to_decimal() {
        assert_eq!(radix_convert("ff", 16, 10).unwrap(), "255");
    }

    #[test]
    fn radix_convert_binary_to_hex() {
        assert_eq!(radix_convert("1010", 2, 16).unwrap(), "a");
    }
}
