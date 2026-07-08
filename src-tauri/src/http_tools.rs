use url::Url;

#[tauri::command]
pub fn cookie_parse(input: &str) -> String {
    let trimmed = input.trim();
    let cookie_part = trimmed
        .strip_prefix("Cookie:")
        .or_else(|| trimmed.strip_prefix("cookie:"))
        .unwrap_or(trimmed)
        .trim();

    if cookie_part.is_empty() {
        return "无 Cookie 内容".into();
    }

    cookie_part
        .split(';')
        .filter_map(|pair| {
            let pair = pair.trim();
            if pair.is_empty() {
                return None;
            }
            let mut parts = pair.splitn(2, '=');
            let name = parts.next()?.trim();
            let value = parts.next().unwrap_or("").trim();
            Some(format!("{name} = {value}"))
        })
        .collect::<Vec<_>>()
        .join("\n")
}

#[tauri::command]
pub fn cookie_build(input: &str) -> String {
    input
        .lines()
        .filter_map(|line| {
            let line = line.trim();
            if line.is_empty() {
                return None;
            }
            let mut parts = line.splitn(2, '=');
            let name = parts.next()?.trim();
            let value = parts.next().unwrap_or("").trim();
            Some(format!("{name}={value}"))
        })
        .collect::<Vec<_>>()
        .join("; ")
}

#[tauri::command]
pub fn ldap_escape(input: &str) -> String {
    input
        .chars()
        .map(|character| match character {
            '*' => "\\2a".to_string(),
            '(' => "\\28".to_string(),
            ')' => "\\29".to_string(),
            '\\' => "\\5c".to_string(),
            '\0' => "\\00".to_string(),
            _ => character.to_string(),
        })
        .collect()
}

#[tauri::command]
pub fn http_to_curl(input: &str) -> Result<String, String> {
    let mut lines = input.lines();
    let request_line = lines
        .next()
        .ok_or_else(|| "Missing request line".to_string())?
        .trim();
    let mut parts = request_line.split_whitespace();
    let method = parts.next().unwrap_or("GET");
    let target = parts.next().unwrap_or("/");
    let _version = parts.next().unwrap_or("HTTP/1.1");

    let mut headers = Vec::new();
    let mut body = String::new();
    let mut in_body = false;

    for line in lines {
        if !in_body && line.trim().is_empty() {
            in_body = true;
            continue;
        }
        if in_body {
            body.push_str(line);
            body.push('\n');
        } else {
            headers.push(line.trim().to_string());
        }
    }

    let mut url = if target.starts_with("http") {
        target.to_string()
    } else {
        let host = headers
            .iter()
            .find_map(|header| {
                header
                    .strip_prefix("Host:")
                    .or_else(|| header.strip_prefix("host:"))
                    .map(|value| value.trim().to_string())
            })
            .unwrap_or_else(|| "localhost".to_string());
        format!("http://{host}{target}")
    };

    if let Ok(parsed) = Url::parse(&url) {
        url = parsed.to_string();
    }

    let mut curl = format!("curl -X {method} '{url}'");
    for header in headers {
        if header.to_ascii_lowercase().starts_with("host:") {
            continue;
        }
        curl.push_str(&format!(" \\\n  -H '{header}'"));
    }

    let body_trimmed = body.trim();
    if !body_trimmed.is_empty() {
        let escaped = body_trimmed.replace('\'', "'\\''");
        curl.push_str(&format!(" \\\n  --data-raw '{escaped}'"));
    }

    Ok(curl)
}

#[tauri::command]
pub fn subdomain_generate(domain: &str, prefixes: &str) -> String {
    let domain = domain.trim().trim_start_matches('.');
    if domain.is_empty() {
        return "请输入域名，如 example.com".into();
    }

    prefixes
        .lines()
        .map(str::trim)
        .filter(|line| !line.is_empty())
        .map(|prefix| format!("{prefix}.{domain}"))
        .collect::<Vec<_>>()
        .join("\n")
}

#[tauri::command]
pub fn jwt_security_check(token: &str) -> Result<String, String> {
    let parts: Vec<&str> = token.trim().split('.').collect();
    if parts.len() != 3 {
        return Err("Invalid JWT format".into());
    }

    let header = super::utils::decode_base64url_part(parts[0])?;
    let payload = super::utils::decode_base64url_part(parts[1])?;
    let mut notes = Vec::new();

    if header.contains("\"alg\":\"none\"") || header.contains("\"alg\": \"none\"") {
        notes.push("⚠️  Header 使用 alg=none，存在算法降级风险");
    }
    if header.contains("HS256") && parts[2].is_empty() {
        notes.push("⚠️  签名为空");
    }
    if payload.contains("\"exp\"") {
        notes.push("ℹ️  Token 含 exp 字段，请核对是否过期");
    }
    if payload.contains("admin") || payload.contains("role") {
        notes.push("ℹ️  Payload 含权限相关字段，建议人工审查");
    }
    if notes.is_empty() {
        notes.push("未发现明显 JWT 安全问题（仍需验证签名与密钥）".into());
    }

    Ok(format!(
        "Header:\n{header}\n\nPayload:\n{payload}\n\nSecurity Notes:\n- {}",
        notes.join("\n- ")
    ))
}

const JWT_WEAK_SECRETS: &[&str] = &[
    "secret", "password", "123456", "admin", "key", "jwt", "test", "changeme",
    "your-256-bit-secret", "your-secret", "HS256", "shiro", "dev", "token",
];

#[tauri::command]
pub fn jwt_crack_secrets(token: &str, wordlist: &str) -> Result<String, String> {
    use base64::Engine;
    use hmac::{Hmac, Mac};
    use sha2::Sha256;

    type HmacSha256 = Hmac<Sha256>;

    let parts: Vec<&str> = token.trim().split('.').collect();
    if parts.len() != 3 {
        return Err("Invalid JWT format".into());
    }

    let header = super::utils::decode_base64url_part(parts[0])?;
    if !header.contains("HS256") && !header.contains("HS384") && !header.contains("HS512") {
        return Err("仅支持 HMAC 算法 (HS256/384/512) 弱密钥爆破".into());
    }

    let signing_input = format!("{}.{}", parts[0], parts[1]);
    let sig_bytes = base64::engine::general_purpose::URL_SAFE_NO_PAD
        .decode(parts[2])
        .or_else(|_| base64::engine::general_purpose::URL_SAFE.decode(parts[2]))
        .map_err(|e| e.to_string())?;

    let mut candidates: Vec<&str> = JWT_WEAK_SECRETS.to_vec();
    for line in wordlist.lines() {
        let line = line.trim();
        if !line.is_empty() {
            candidates.push(line);
        }
    }

    let mut hits = Vec::new();
    for secret in candidates {
        if let Ok(mut mac) = HmacSha256::new_from_slice(secret.as_bytes()) {
            mac.update(signing_input.as_bytes());
            if mac.finalize().into_bytes().as_slice() == sig_bytes.as_slice() {
                hits.push(format!("Found secret: {secret}"));
            }
        }
    }

    if hits.is_empty() {
        Ok("未匹配到弱密钥，可粘贴自定义字典每行一个".into())
    } else {
        Ok(hits.join("\n"))
    }
}

#[tauri::command]
pub fn security_headers_audit(input: &str) -> String {
    let lower = input.to_lowercase();
    let mut notes = Vec::new();
    let mut score = 0i32;

    let checks: &[(&str, &str, bool)] = &[
        ("strict-transport-security", "HSTS 缺失", false),
        ("content-security-policy", "CSP 缺失", false),
        ("x-frame-options", "Clickjacking 防护缺失 (X-Frame-Options)", false),
        ("x-content-type-options", "MIME 嗅探防护缺失", false),
        ("referrer-policy", "Referrer-Policy 缺失", false),
        ("permissions-policy", "Permissions-Policy 缺失", false),
        ("cross-origin-opener-policy", "COOP 缺失", false),
        ("cross-origin-resource-policy", "CORP 缺失", false),
    ];

    for (header, msg, bad_if_present) in checks {
        let present = lower.contains(header);
        if *bad_if_present {
            if present {
                notes.push(format!("⚠️  {msg}"));
            }
        } else if present {
            score += 1;
            notes.push(format!("✅  {header} 已设置"));
        } else {
            notes.push(format!("❌  {msg}"));
        }
    }

    if lower.contains("access-control-allow-origin: *") {
        notes.push("⚠️  CORS 允许任意 Origin (*)".into());
    }
    if lower.contains("server: apache") || lower.contains("x-powered-by:") {
        notes.push("ℹ️  存在版本/框架泄露头，建议隐藏".into());
    }
    if lower.contains("set-cookie:") && !lower.contains("httponly") {
        notes.push("⚠️  Cookie 可能缺少 HttpOnly".into());
    }
    if lower.contains("set-cookie:") && !lower.contains("secure") {
        notes.push("⚠️  Cookie 可能缺少 Secure".into());
    }

    format!(
        "Security Headers Score: {score}/8\n\n{}",
        notes.join("\n")
    )
}

