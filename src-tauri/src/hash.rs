use digest::Digest;
use hmac::{Hmac, Mac};
use md4::Md4;
use md5::Md5;
use sha1::Sha1;
use sha2::{Sha256, Sha512};
use sha3::{Sha3_256, Sha3_512};
use blake2::{Blake2b512, Blake2s256};

type HmacSha1 = Hmac<Sha1>;
type HmacSha256 = Hmac<Sha256>;
type HmacSha512 = Hmac<Sha512>;

#[tauri::command]
pub fn hash_md5(input: &str) -> String {
    let mut hasher = Md5::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_sha1(input: &str) -> String {
    let mut hasher = Sha1::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_sha256(input: &str) -> String {
    let mut hasher = Sha256::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_sha512(input: &str) -> String {
    let mut hasher = Sha512::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_sha3_256(input: &str) -> String {
    let mut hasher = Sha3_256::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_sha3_512(input: &str) -> String {
    let mut hasher = Sha3_512::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_blake2b(input: &str) -> String {
    let mut hasher = Blake2b512::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_blake2s(input: &str) -> String {
    let mut hasher = Blake2s256::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hash_crc32(input: &str) -> String {
    format!("{:08x}", crc32fast::hash(input.as_bytes()))
}

#[tauri::command]
pub fn hash_nthash(input: &str) -> String {
    let utf16: Vec<u8> = input
        .encode_utf16()
        .flat_map(|unit| unit.to_le_bytes())
        .collect();
    let mut hasher = Md4::new();
    hasher.update(&utf16);
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn hmac_compute(algorithm: &str, key: &str, input: &str) -> Result<String, String> {
    match algorithm.to_lowercase().as_str() {
        "sha1" => {
            let mut mac = HmacSha1::new_from_slice(key.as_bytes()).map_err(|error| error.to_string())?;
            mac.update(input.as_bytes());
            Ok(hex::encode(mac.finalize().into_bytes()))
        }
        "sha256" => {
            let mut mac = HmacSha256::new_from_slice(key.as_bytes()).map_err(|error| error.to_string())?;
            mac.update(input.as_bytes());
            Ok(hex::encode(mac.finalize().into_bytes()))
        }
        "sha512" => {
            let mut mac = HmacSha512::new_from_slice(key.as_bytes()).map_err(|error| error.to_string())?;
            mac.update(input.as_bytes());
            Ok(hex::encode(mac.finalize().into_bytes()))
        }
        other => Err(format!("Unsupported HMAC algorithm: {other}")),
    }
}

#[tauri::command]
pub fn hmac_sha256(key: &str, input: &str) -> Result<String, String> {
    hmac_compute("sha256", key, input)
}

#[tauri::command]
pub fn hash_compare(left: &str, right: &str) -> String {
    let a = left.trim().to_lowercase();
    let b = right.trim().to_lowercase();
    if a == b {
        "匹配：两个哈希值相同".into()
    } else if a.len() == b.len() {
        format!("不匹配：长度相同 ({}) 但内容不同", a.len())
    } else {
        format!("不匹配：长度不同 ({} vs {})", a.len(), b.len())
    }
}

#[tauri::command]
pub fn hash_identify(input: &str) -> String {
    let value = input.trim();
    if value.is_empty() {
        return "请输入哈希值".into();
    }

    let normalized = value.replace(':', "").replace(' ', "").to_lowercase();
    if !normalized.chars().all(|c| c.is_ascii_hexdigit()) {
        return "不是有效的十六进制哈希".into();
    }

    let len = normalized.len();
    let candidates = match len {
        32 => vec!["MD5", "NTLM", "CRC32 (unlikely hex-only)"],
        40 => vec!["SHA-1", "RIPEMD-160"],
        56 => vec!["SHA-224", "SHA3-224"],
        64 => vec!["SHA-256", "SHA3-256", "BLAKE2s-256", "NTLM(v2 related)"],
        96 => vec!["SHA-384", "SHA3-384"],
        128 => vec!["SHA-512", "SHA3-512", "BLAKE2b-512"],
        _ => vec![],
    };

    if candidates.is_empty() {
        format!("未知长度 ({len} hex chars = {} bytes)", len / 2)
    } else {
        format!(
            "长度 {} 位，可能类型:\n- {}",
            len * 4,
            candidates.join("\n- ")
        )
    }
}

#[tauri::command]
pub fn hashcat_mode_hint(input: &str) -> String {
    let value = input.trim().to_lowercase();
    let normalized = value.replace(':', "").replace(' ', "");

    if normalized.starts_with("$2a$") || normalized.starts_with("$2b$") {
        return "Hashcat Mode: 3200 (bcrypt)".into();
    }
    if normalized.starts_with("$6$") {
        return "Hashcat Mode: 1800 (sha512crypt)".into();
    }
    if normalized.starts_with("$5$") {
        return "Hashcat Mode: 7400 (sha256crypt)".into();
    }
    if normalized.starts_with("$1$") {
        return "Hashcat Mode: 500 (md5crypt)".into();
    }

    if !normalized.chars().all(|c| c.is_ascii_hexdigit()) {
        return "非标准 hex 哈希，请检查格式".into();
    }

    let hints = match normalized.len() {
        32 => vec![
            "0 — MD5",
            "1000 — NTLM",
            "1100 — Domain Cached Credentials (DCC)",
            "1400 — SHA2-256",
        ],
        40 => vec!["100 — SHA1", "3000 — LM"],
        64 => vec![
            "1400 — SHA2-256",
            "1700 — SHA2-512 (truncated display?)",
            "10800 — MySQL323",
        ],
        128 => vec!["1700 — SHA2-512", "1710 — SHA2-512 (password)"],
        _ => vec![],
    };

    if hints.is_empty() {
        format!("未匹配常见 Hashcat 模式 (hex 长度 {})", normalized.len())
    } else {
        format!("可能的 Hashcat 模式:\n- {}", hints.join("\n- "))
    }
}

#[tauri::command]
pub fn hashcat_line(input: &str, hash_type: &str) -> Result<String, String> {
    let password = input;
    let line = match hash_type {
        "ntlm" => hash_nthash(password),
        "md5" => hash_md5(password),
        "sha1" => hash_sha1(password),
        "sha256" => hash_sha256(password),
        "sha512" => hash_sha512(password),
        other => return Err(format!("Unsupported hashcat type: {other}")),
    };
    Ok(format!("{line}:{password}"))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn md5_known_vector() {
        assert_eq!(hash_md5("hello"), "5d41402abc4b2a76b9719d911017c592");
    }

    #[test]
    fn sha256_known_vector() {
        assert_eq!(
            hash_sha256("hello"),
            "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824"
        );
    }

    #[test]
    fn hash_compare_matches_case_insensitive() {
        assert!(hash_compare("ABC", "abc").contains("匹配"));
    }

    #[test]
    fn hash_identify_md5_length() {
        let out = hash_identify("5d41402abc4b2a76b9719d911017c592");
        assert!(out.contains("MD5"));
    }

    #[test]
    fn hmac_sha256_known() {
        let out = hmac_compute("sha256", "key", "message").unwrap();
        assert_eq!(out, "6e9ef29b75fffc5b7abae527d58fdadb2fe42e7219011976917343065f58ed4a");
    }
}
