use base64::{engine::general_purpose::STANDARD, Engine as _};
use block_padding::Pkcs7;
use cbc::cipher::{BlockDecryptMut, BlockEncryptMut, KeyIvInit};
use ecb::cipher::KeyInit as EcbKeyInit;
use sm3::{Digest, Sm3};
use sm4::Sm4;

type Sm4CbcEnc = cbc::Encryptor<Sm4>;
type Sm4CbcDec = cbc::Decryptor<Sm4>;
type Sm4EcbEnc = ecb::Encryptor<Sm4>;
type Sm4EcbDec = ecb::Decryptor<Sm4>;

fn parse_hex(value: &str, label: &str) -> Result<Vec<u8>, String> {
    hex::decode(value.trim().replace(' ', ""))
        .map_err(|error| format!("Invalid {label} hex: {error}"))
}

#[tauri::command]
pub fn hash_sm3(input: &str) -> String {
    let mut hasher = Sm3::new();
    hasher.update(input.as_bytes());
    hex::encode(hasher.finalize())
}

#[tauri::command]
pub fn sm4_encrypt(mode: &str, key_hex: &str, iv_hex: &str, input: &str) -> Result<String, String> {
    let key = parse_hex(key_hex, "key")?;
    if key.len() != 16 {
        return Err("SM4 key must be 16 bytes".into());
    }
    let plaintext = input.as_bytes();

    let encrypted = match mode.to_uppercase().as_str() {
        "ECB" => {
            let cipher = Sm4EcbEnc::new_from_slice(&key).map_err(|e| e.to_string())?;
            let mut buffer = vec![0u8; plaintext.len() + 16];
            buffer[..plaintext.len()].copy_from_slice(plaintext);
            cipher
                .encrypt_padded_mut::<Pkcs7>(&mut buffer, plaintext.len())
                .map_err(|e| e.to_string())?
                .to_vec()
        }
        "CBC" => {
            let iv = parse_hex(iv_hex, "IV")?;
            if iv.len() != 16 {
                return Err("SM4 IV must be 16 bytes".into());
            }
            let cipher = Sm4CbcEnc::new_from_slices(&key, &iv).map_err(|e| e.to_string())?;
            let mut buffer = vec![0u8; plaintext.len() + 16];
            buffer[..plaintext.len()].copy_from_slice(plaintext);
            cipher
                .encrypt_padded_mut::<Pkcs7>(&mut buffer, plaintext.len())
                .map_err(|e| e.to_string())?
                .to_vec()
        }
        other => return Err(format!("Unsupported SM4 mode: {other}")),
    };

    Ok(STANDARD.encode(encrypted))
}

#[tauri::command]
pub fn sm4_decrypt(mode: &str, key_hex: &str, iv_hex: &str, input: &str) -> Result<String, String> {
    let key = parse_hex(key_hex, "key")?;
    if key.len() != 16 {
        return Err("SM4 key must be 16 bytes".into());
    }
    let ciphertext = STANDARD.decode(input.trim()).map_err(|e| e.to_string())?;

    let decrypted = match mode.to_uppercase().as_str() {
        "ECB" => {
            let cipher = Sm4EcbDec::new_from_slice(&key).map_err(|e| e.to_string())?;
            let mut buffer = ciphertext.clone();
            cipher
                .decrypt_padded_mut::<Pkcs7>(buffer.as_mut_slice())
                .map_err(|e| e.to_string())?
                .to_vec()
        }
        "CBC" => {
            let iv = parse_hex(iv_hex, "IV")?;
            if iv.len() != 16 {
                return Err("SM4 IV must be 16 bytes".into());
            }
            let cipher = Sm4CbcDec::new_from_slices(&key, &iv).map_err(|e| e.to_string())?;
            let mut buffer = ciphertext.clone();
            cipher
                .decrypt_padded_mut::<Pkcs7>(buffer.as_mut_slice())
                .map_err(|e| e.to_string())?
                .to_vec()
        }
        other => return Err(format!("Unsupported SM4 mode: {other}")),
    };

    String::from_utf8(decrypted).map_err(|e| e.to_string())
}
