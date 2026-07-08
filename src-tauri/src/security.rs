use sha2::{Digest, Sha256};
use x509_parser::pem::parse_x509_pem;

#[tauri::command]
pub fn cert_info_display(input: &str) -> Result<String, String> {
    let (_, pem) = parse_x509_pem(input.as_bytes()).map_err(|error| error.to_string())?;
    let x509 = pem.parse_x509().map_err(|error| error.to_string())?;

    let san = x509
        .extensions()
        .iter()
        .map(|ext| ext.parsed_extension())
        .find_map(|ext| {
            if let x509_parser::extensions::ParsedExtension::SubjectAlternativeName(san) = ext {
                Some(
                    san.general_names
                        .iter()
                        .filter_map(|name| match name {
                            x509_parser::extensions::GeneralName::DNSName(dns) => Some(dns.to_string()),
                            x509_parser::extensions::GeneralName::IPAddress(ip) => {
                                Some(hex::encode(ip))
                            }
                            _ => None,
                        })
                        .collect::<Vec<_>>()
                        .join(", "),
                )
            } else {
                None
            }
        })
        .unwrap_or_default();

    let fingerprint = hex::encode(Sha256::digest(x509.as_ref()));
    let tbs = &x509.tbs_certificate;

    Ok(format!(
        "Subject: {}\nIssuer: {}\nValid From: {}\nValid To: {}\nSerial: {:x}\nSHA256: {}\nSAN: {}",
        tbs.subject,
        tbs.issuer,
        tbs.validity.not_before,
        tbs.validity.not_after,
        tbs.serial,
        fingerprint,
        if san.is_empty() { "(none)".into() } else { san }
    ))
}
