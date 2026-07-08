use aes::Aes128;
use base64::{engine::general_purpose::STANDARD, Engine as _};
use block_padding::Pkcs7;
use cbc::cipher::{BlockDecryptMut, BlockEncryptMut, KeyIvInit};

type Aes128CbcEnc = cbc::Encryptor<Aes128>;
type Aes128CbcDec = cbc::Decryptor<Aes128>;

const COMMON_SHIRO_KEYS: &[&str] = &[
    "kPH+bIxk5D2deZiIxc/aXA==",
    "4AvVhmFLUs0KTA3Kprsdag==",
    "Z3VucwAAAAAAAAAAAAAAAA==",
    "fCq+/xW488hMTCD+cmJ3aQ==",
    "1QWLxg+NYmxlaMoxAXu/Iw==",
    "25Bs^YQS4hi5DPDhbOaCXA==",
    "3AvVhmFLUs0KTA3Kprsdag==",
    "bWmi2kCyZDCjjfReRmG3cQ==",
    "6ZmI6I2j5Y+R5aSn5ZOlAA==",
    "wGiHplamyXlVB11UXWol8g==",
    "2A2V1FWDnCi2YAHBdpYj1w==",
    "ZAvph3dsN0nTaAjH11/NDg==",
    "U3ByaW5nBladeAAAAAAA==",
    "5aaC5qKm5oqA5pyvAAAAAA==",
    "MTIzNDU2Nzg5MGFiY2RlZg==",
];

fn shiro_key_bytes(key: &str) -> [u8; 16] {
    let bytes = key.as_bytes();
    let mut out = [0u8; 16];
    let len = bytes.len().min(16);
    out[..len].copy_from_slice(&bytes[..len]);
    out
}

fn shiro_decrypt_bytes(data: &[u8], key: &str) -> Result<Vec<u8>, String> {
    if data.len() < 17 {
        return Err("Ciphertext too short".into());
    }
    let (iv, ciphertext) = data.split_at(16);
    let cipher = Aes128CbcDec::new_from_slices(&shiro_key_bytes(key), iv)
        .map_err(|e| e.to_string())?;
    let mut buffer = ciphertext.to_vec();
    cipher
        .decrypt_padded_mut::<Pkcs7>(buffer.as_mut_slice())
        .map_err(|e| e.to_string())
        .map(|slice| slice.to_vec())
}

fn shiro_encrypt_bytes(plaintext: &[u8], key: &str) -> Result<Vec<u8>, String> {
    use rand::RngCore;
    let mut iv = [0u8; 16];
    rand::thread_rng().fill_bytes(&mut iv);
    let cipher = Aes128CbcEnc::new_from_slices(&shiro_key_bytes(key), &iv)
        .map_err(|e| e.to_string())?;
    let mut buffer = vec![0u8; plaintext.len() + 16];
    buffer[..plaintext.len()].copy_from_slice(plaintext);
    let encrypted = cipher
        .encrypt_padded_mut::<Pkcs7>(&mut buffer, plaintext.len())
        .map_err(|e| e.to_string())?;
    let mut out = iv.to_vec();
    out.extend_from_slice(encrypted);
    Ok(out)
}

#[tauri::command]
pub fn shiro_decrypt(cookie: &str, key: &str) -> Result<String, String> {
    let data = STANDARD
        .decode(cookie.trim())
        .map_err(|e| format!("Base64 decode failed: {e}"))?;
    let plain = shiro_decrypt_bytes(&data, key)?;
    String::from_utf8(plain).map_err(|e| format!("Decrypted bytes not UTF-8: {e}"))
}

#[tauri::command]
pub fn shiro_encrypt(payload: &str, key: &str) -> Result<String, String> {
    let encrypted = shiro_encrypt_bytes(payload.as_bytes(), key)?;
    Ok(STANDARD.encode(encrypted))
}

#[tauri::command]
pub fn shiro_key_bruteforce(cookie: &str, extra_keys: &str) -> Result<String, String> {
    let data = STANDARD
        .decode(cookie.trim())
        .map_err(|e| format!("Base64 decode failed: {e}"))?;

    let mut keys: Vec<&str> = COMMON_SHIRO_KEYS.to_vec();
    for line in extra_keys.lines() {
        let line = line.trim();
        if !line.is_empty() {
            keys.push(line);
        }
    }

    let mut hits = Vec::new();
    for key in keys {
        if let Ok(plain) = shiro_decrypt_bytes(&data, key) {
            if let Ok(text) = String::from_utf8(plain.clone()) {
                if text.chars().all(|c| c.is_ascii_graphic() || c.is_ascii_whitespace()) {
                    hits.push(format!("Key: {key}\nPlaintext: {text}"));
                    continue;
                }
            }
            hits.push(format!(
                "Key: {key}\nHex: {}",
                hex::encode(&plain)
            ));
        }
    }

    if hits.is_empty() {
        Ok("未爆破出有效 Key，可尝试添加自定义 Key 列表".into())
    } else {
        Ok(hits.join("\n\n"))
    }
}

#[tauri::command]
pub fn shiro_common_keys() -> String {
    COMMON_SHIRO_KEYS.join("\n")
}
