use base64::engine::general_purpose::{STANDARD, URL_SAFE, URL_SAFE_NO_PAD};
use base64::Engine as _;
use data_encoding::BASE32;

fn bytes_to_display(bytes: Vec<u8>) -> String {
    match String::from_utf8(bytes.clone()) {
        Ok(text) => text,
        Err(_) => format!("[hex] {}", hex::encode(bytes)),
    }
}

#[tauri::command]
pub fn base64_encode(input: &str) -> Result<String, String> {
    Ok(STANDARD.encode(input.as_bytes()))
}

#[tauri::command]
pub fn base64_decode(input: &str) -> Result<String, String> {
    let bytes = STANDARD
        .decode(input.trim())
        .map_err(|error| error.to_string())?;
    Ok(bytes_to_display(bytes))
}

#[tauri::command]
pub fn base64url_encode(input: &str) -> String {
    URL_SAFE_NO_PAD.encode(input.as_bytes())
}

#[tauri::command]
pub fn base64url_decode(input: &str) -> Result<String, String> {
    let bytes = URL_SAFE
        .decode(input.trim())
        .or_else(|_| URL_SAFE_NO_PAD.decode(input.trim()))
        .map_err(|error| error.to_string())?;
    Ok(bytes_to_display(bytes))
}

#[tauri::command]
pub fn base32_encode(input: &str) -> String {
    BASE32.encode(input.as_bytes())
}

#[tauri::command]
pub fn base32_decode(input: &str) -> Result<String, String> {
    let bytes = BASE32
        .decode(input.trim().as_bytes())
        .map_err(|error| error.to_string())?;
    Ok(bytes_to_display(bytes))
}

#[tauri::command]
pub fn url_encode(input: &str) -> String {
    urlencoding::encode(input).into_owned()
}

#[tauri::command]
pub fn url_decode(input: &str) -> Result<String, String> {
    urlencoding::decode(input.trim())
        .map(|value| value.into_owned())
        .map_err(|error| error.to_string())
}

#[tauri::command]
pub fn hex_encode(input: &str) -> String {
    hex::encode(input.as_bytes())
}

#[tauri::command]
pub fn hex_decode(input: &str) -> Result<String, String> {
    let bytes = hex::decode(input.trim().replace(' ', "")).map_err(|error| error.to_string())?;
    Ok(bytes_to_display(bytes))
}

#[tauri::command]
pub fn binary_encode(input: &str) -> String {
    input
        .bytes()
        .map(|byte| format!("{byte:08b}"))
        .collect::<Vec<_>>()
        .join(" ")
}

#[tauri::command]
pub fn binary_decode(input: &str) -> Result<String, String> {
    let bits: String = input.chars().filter(|c| *c == '0' || *c == '1').collect();
    if bits.is_empty() {
        return Err("No binary digits found".into());
    }
    if bits.len() % 8 != 0 {
        return Err("Binary length must be a multiple of 8".into());
    }
    let bytes: Result<Vec<u8>, _> = bits
        .as_bytes()
        .chunks(8)
        .map(|chunk| {
            let value = str::from_utf8(chunk).map_err(|error| error.to_string())?;
            u8::from_str_radix(value, 2).map_err(|error| error.to_string())
        })
        .collect();
    Ok(String::from_utf8(bytes?).map_err(|error| error.to_string())?)
}

#[tauri::command]
pub fn rot13(input: &str) -> String {
    input
        .chars()
        .map(|character| {
            if character.is_ascii_alphabetic() {
                let base = if character.is_ascii_lowercase() { b'a' } else { b'A' };
                let offset = (character as u8 - base + 13) % 26;
                (base + offset) as char
            } else {
                character
            }
        })
        .collect()
}

#[tauri::command]
pub fn html_encode(input: &str) -> String {
    input
        .chars()
        .map(|character| match character {
            '&' => "&amp;".to_string(),
            '<' => "&lt;".to_string(),
            '>' => "&gt;".to_string(),
            '"' => "&quot;".to_string(),
            '\'' => "&#39;".to_string(),
            _ => character.to_string(),
        })
        .collect()
}

#[tauri::command]
pub fn html_decode(input: &str) -> String {
    let mut output = input.to_string();
    let replacements = [
        ("&amp;", "&"),
        ("&lt;", "<"),
        ("&gt;", ">"),
        ("&quot;", "\""),
        ("&#39;", "'"),
        ("&#x27;", "'"),
        ("&#x2F;", "/"),
    ];

    for (encoded, decoded) in replacements {
        output = output.replace(encoded, decoded);
    }

    output
}

#[tauri::command]
pub fn unicode_escape(input: &str) -> String {
    input
        .chars()
        .map(|character| {
            if character.is_ascii() {
                character.to_string()
            } else {
                format!("\\u{:04x}", character as u32)
            }
        })
        .collect()
}

#[tauri::command]
pub fn unicode_unescape(input: &str) -> Result<String, String> {
    let mut output = String::new();
    let chars: Vec<char> = input.chars().collect();
    let mut index = 0;

    while index < chars.len() {
        if chars[index] == '\\' && index + 1 < chars.len() {
            match chars[index + 1] {
                'u' if index + 5 < chars.len() => {
                    let hex_part: String = chars[index + 2..index + 6].iter().collect();
                    let code = u32::from_str_radix(&hex_part, 16).map_err(|error| error.to_string())?;
                    output.push(
                        char::from_u32(code).ok_or_else(|| format!("Invalid unicode: {hex_part}"))?,
                    );
                    index += 6;
                    continue;
                }
                'n' => {
                    output.push('\n');
                    index += 2;
                    continue;
                }
                't' => {
                    output.push('\t');
                    index += 2;
                    continue;
                }
                'r' => {
                    output.push('\r');
                    index += 2;
                    continue;
                }
                _ => {}
            }
        }

        output.push(chars[index]);
        index += 1;
    }

    Ok(output)
}

#[tauri::command]
pub fn ascii_analyze(input: &str) -> String {
    if input.is_empty() {
        return "输入为空".into();
    }

    input
        .chars()
        .enumerate()
        .map(|(index, character)| {
            format!(
                "[{index}] '{character}'  dec={} hex={:02x} oct={:03o} bin={:08b}",
                character as u32,
                character as u32,
                character as u32,
                character as u32
            )
        })
        .collect::<Vec<_>>()
        .join("\n")
}

#[tauri::command]
pub fn basic_auth_encode(username: &str, password: &str) -> String {
    let token = format!("{username}:{password}");
    format!("Basic {}", STANDARD.encode(token.as_bytes()))
}

#[tauri::command]
pub fn basic_auth_decode(input: &str) -> Result<String, String> {
    let trimmed = input.trim();
    let payload = trimmed
        .strip_prefix("Basic ")
        .or_else(|| trimmed.strip_prefix("basic "))
        .unwrap_or(trimmed);
    let bytes = STANDARD
        .decode(payload)
        .map_err(|error| error.to_string())?;
    String::from_utf8(bytes).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn powershell_encode(input: &str) -> String {
    let utf16: Vec<u8> = input
        .encode_utf16()
        .flat_map(|unit| unit.to_le_bytes())
        .collect();
    STANDARD.encode(utf16)
}

#[tauri::command]
pub fn docker_auth_decode(input: &str) -> Result<String, String> {
    let bytes = STANDARD
        .decode(input.trim())
        .map_err(|error| error.to_string())?;
    let json_text = String::from_utf8(bytes).map_err(|error| error.to_string())?;
    let value: serde_json::Value =
        serde_json::from_str(&json_text).map_err(|error| error.to_string())?;
    serde_json::to_string_pretty(&value).map_err(|error| error.to_string())
}
