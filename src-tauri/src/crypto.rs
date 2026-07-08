use aes::Aes128;
use aes_gcm::{
    aead::{Aead, KeyInit as AeadKeyInit},
    Aes128Gcm, Aes256Gcm, Nonce,
};
use base64::{engine::general_purpose::STANDARD, Engine as _};
use block_padding::Pkcs7;
use cbc::cipher::{BlockDecryptMut, BlockEncryptMut, KeyIvInit};
use pkcs8::{DecodePrivateKey, DecodePublicKey, EncodePrivateKey, EncodePublicKey, LineEnding};
use rand::thread_rng;
use rsa::pkcs1v15::{Signature, SigningKey, VerifyingKey};
use rsa::signature::{SignatureEncoding, Signer, Verifier};
use rsa::{Oaep, RsaPrivateKey, RsaPublicKey};
use sha2::Sha256;

type Aes128CbcEnc = cbc::Encryptor<Aes128>;
type Aes128CbcDec = cbc::Decryptor<Aes128>;
type Aes128EcbEnc = ecb::Encryptor<Aes128>;
type Aes128EcbDec = ecb::Decryptor<Aes128>;

fn parse_hex(value: &str, label: &str) -> Result<Vec<u8>, String> {
    hex::decode(value.trim().replace(' ', ""))
        .map_err(|error| format!("Invalid {label} hex: {error}"))
}

fn normalize_aes_key(key: &[u8]) -> Result<Vec<u8>, String> {
    match key.len() {
        16 | 24 | 32 => Ok(key.to_vec()),
        _ => Err("AES key must be 16, 24, or 32 bytes (128/192/256 bit)".into()),
    }
}

#[derive(serde::Serialize)]
pub struct RsaKeyPair {
    public_key: String,
    private_key: String,
}

#[tauri::command]
pub fn rsa_generate_keypair(bits: u16) -> Result<RsaKeyPair, String> {
    let mut rng = thread_rng();
    let private_key =
        RsaPrivateKey::new(&mut rng, bits as usize).map_err(|error| error.to_string())?;
    let public_key = RsaPublicKey::from(&private_key);

    Ok(RsaKeyPair {
        public_key: public_key
            .to_public_key_pem(LineEnding::LF)
            .map_err(|error| error.to_string())?,
        private_key: private_key
            .to_pkcs8_pem(LineEnding::LF)
            .map_err(|error| error.to_string())?
            .to_string(),
    })
}

#[tauri::command]
pub fn rsa_encrypt(public_key_pem: &str, input: &str) -> Result<String, String> {
    let public_key =
        RsaPublicKey::from_public_key_pem(public_key_pem).map_err(|error| error.to_string())?;
    let mut rng = thread_rng();
    let padding = Oaep::new::<Sha256>();
    let encrypted = public_key
        .encrypt(&mut rng, padding, input.as_bytes())
        .map_err(|error| error.to_string())?;
    Ok(STANDARD.encode(encrypted))
}

#[tauri::command]
pub fn rsa_decrypt(private_key_pem: &str, input: &str) -> Result<String, String> {
    let private_key =
        RsaPrivateKey::from_pkcs8_pem(private_key_pem).map_err(|error| error.to_string())?;
    let encrypted = STANDARD
        .decode(input.trim())
        .map_err(|error| error.to_string())?;
    let padding = Oaep::new::<Sha256>();
    let decrypted = private_key
        .decrypt(padding, &encrypted)
        .map_err(|error| error.to_string())?;
    String::from_utf8(decrypted).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn rsa_sign(private_key_pem: &str, input: &str) -> Result<String, String> {
    let private_key =
        RsaPrivateKey::from_pkcs8_pem(private_key_pem).map_err(|error| error.to_string())?;
    let signing_key = SigningKey::<Sha256>::new(private_key);
    let signature = signing_key.sign(input.as_bytes());
    Ok(STANDARD.encode(signature.to_bytes()))
}

#[tauri::command]
pub fn rsa_verify(public_key_pem: &str, input: &str, signature_b64: &str) -> Result<bool, String> {
    let public_key =
        RsaPublicKey::from_public_key_pem(public_key_pem).map_err(|error| error.to_string())?;
    let verifying_key = VerifyingKey::<Sha256>::new(public_key);
    let signature_bytes = STANDARD
        .decode(signature_b64.trim())
        .map_err(|error| error.to_string())?;
    let signature = Signature::try_from(signature_bytes.as_slice())
        .map_err(|error| error.to_string())?;
    Ok(verifying_key
        .verify(input.as_bytes(), &signature)
        .is_ok())
}

#[tauri::command]
pub fn aes_encrypt(
    mode: &str,
    key_hex: &str,
    iv_hex: &str,
    input: &str,
) -> Result<String, String> {
    let key = normalize_aes_key(&parse_hex(key_hex, "key")?)?;
    let plaintext = input.as_bytes();

    let encrypted = match mode.to_uppercase().as_str() {
        "ECB" => {
            if key.len() != 16 {
                return Err("ECB demo currently supports 128-bit (16 byte) keys".into());
            }
            let cipher = Aes128EcbEnc::new_from_slice(&key).map_err(|error| error.to_string())?;
            let mut buffer = vec![0u8; plaintext.len() + 16];
            buffer[..plaintext.len()].copy_from_slice(plaintext);
            cipher
                .encrypt_padded_mut::<Pkcs7>(&mut buffer, plaintext.len())
                .map_err(|error| error.to_string())?
                .to_vec()
        }
        "CBC" => {
            if key.len() != 16 {
                return Err("CBC demo currently supports 128-bit (16 byte) keys".into());
            }
            let iv = parse_hex(iv_hex, "IV")?;
            if iv.len() != 16 {
                return Err("CBC IV must be 16 bytes".into());
            }
            let cipher =
                Aes128CbcEnc::new_from_slices(&key, &iv).map_err(|error| error.to_string())?;
            let mut buffer = vec![0u8; plaintext.len() + 16];
            buffer[..plaintext.len()].copy_from_slice(plaintext);
            cipher
                .encrypt_padded_mut::<Pkcs7>(&mut buffer, plaintext.len())
                .map_err(|error| error.to_string())?
                .to_vec()
        }
        "GCM" => {
            let nonce_bytes = parse_hex(iv_hex, "nonce")?;
            if nonce_bytes.len() != 12 {
                return Err("GCM nonce must be 12 bytes".into());
            }
            let nonce = Nonce::from_slice(&nonce_bytes);
            match key.len() {
                16 => {
                    let cipher = Aes128Gcm::new_from_slice(&key).map_err(|error| error.to_string())?;
                    cipher
                        .encrypt(nonce, plaintext)
                        .map_err(|error| error.to_string())?
                }
                32 => {
                    let cipher = Aes256Gcm::new_from_slice(&key).map_err(|error| error.to_string())?;
                    cipher
                        .encrypt(nonce, plaintext)
                        .map_err(|error| error.to_string())?
                }
                _ => return Err("GCM supports 128-bit or 256-bit keys".into()),
            }
        }
        other => return Err(format!("Unsupported AES mode: {other}")),
    };

    Ok(STANDARD.encode(encrypted))
}

#[tauri::command]
pub fn aes_decrypt(
    mode: &str,
    key_hex: &str,
    iv_hex: &str,
    input: &str,
) -> Result<String, String> {
    let key = normalize_aes_key(&parse_hex(key_hex, "key")?)?;
    let ciphertext = STANDARD
        .decode(input.trim())
        .map_err(|error| error.to_string())?;

    let decrypted = match mode.to_uppercase().as_str() {
        "ECB" => {
            if key.len() != 16 {
                return Err("ECB demo currently supports 128-bit (16 byte) keys".into());
            }
            let cipher = Aes128EcbDec::new_from_slice(&key).map_err(|error| error.to_string())?;
            let mut buffer = ciphertext.clone();
            cipher
                .decrypt_padded_mut::<Pkcs7>(buffer.as_mut_slice())
                .map_err(|error| error.to_string())?
                .to_vec()
        }
        "CBC" => {
            if key.len() != 16 {
                return Err("CBC demo currently supports 128-bit (16 byte) keys".into());
            }
            let iv = parse_hex(iv_hex, "IV")?;
            if iv.len() != 16 {
                return Err("CBC IV must be 16 bytes".into());
            }
            let cipher =
                Aes128CbcDec::new_from_slices(&key, &iv).map_err(|error| error.to_string())?;
            let mut buffer = ciphertext.clone();
            cipher
                .decrypt_padded_mut::<Pkcs7>(buffer.as_mut_slice())
                .map_err(|error| error.to_string())?
                .to_vec()
        }
        "GCM" => {
            let nonce_bytes = parse_hex(iv_hex, "nonce")?;
            if nonce_bytes.len() != 12 {
                return Err("GCM nonce must be 12 bytes".into());
            }
            let nonce = Nonce::from_slice(&nonce_bytes);
            match key.len() {
                16 => {
                    let cipher = Aes128Gcm::new_from_slice(&key).map_err(|error| error.to_string())?;
                    cipher
                        .decrypt(nonce, ciphertext.as_ref())
                        .map_err(|error| error.to_string())?
                }
                32 => {
                    let cipher = Aes256Gcm::new_from_slice(&key).map_err(|error| error.to_string())?;
                    cipher
                        .decrypt(nonce, ciphertext.as_ref())
                        .map_err(|error| error.to_string())?
                }
                _ => return Err("GCM supports 128-bit or 256-bit keys".into()),
            }
        }
        other => return Err(format!("Unsupported AES mode: {other}")),
    };

    String::from_utf8(decrypted).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn generate_random_hex(bytes: u16) -> String {
    use rand::RngCore;
    let mut buffer = vec![0u8; bytes as usize];
    thread_rng().fill_bytes(&mut buffer);
    hex::encode(buffer)
}
