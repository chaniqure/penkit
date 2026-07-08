use regex::Regex;
use std::collections::BTreeSet;

#[tauri::command]
pub fn js_finder(input: &str) -> String {
    let mut scripts = BTreeSet::new();
    let mut urls = BTreeSet::new();
    let mut apis = BTreeSet::new();
    let mut secrets = BTreeSet::new();

    let script_re = Regex::new(r#"(?i)<script[^>]+src=["']([^"']+)["']"#).unwrap();
    for cap in script_re.captures_iter(input) {
        scripts.insert(cap[1].to_string());
    }

    let url_re = Regex::new(r#"https?://[^\s"'<>]+"#).unwrap();
    for m in url_re.find_iter(input) {
        urls.insert(m.as_str().trim_end_matches(&['.', ',', ';', ')', ']', '}']).to_string());
    }

    let path_re = Regex::new(r#"["'](/(?:api|v[0-9]|admin|rest|graphql|swagger)[^"']*)["']"#).unwrap();
    for cap in path_re.captures_iter(input) {
        apis.insert(cap[1].to_string());
    }

    let rel_re = Regex::new(r#"["']([./][^"' ]+\.(?:js|json|php|asp|aspx|jsp|do|action))["']"#).unwrap();
    for cap in rel_re.captures_iter(input) {
        apis.insert(cap[1].to_string());
    }

    let ak_re = Regex::new(r#"(?i)(api[_-]?key|secret|token|password)\s*[:=]\s*['"]([^'"]{8,})['"]"#).unwrap();
    for cap in ak_re.captures_iter(input) {
        secrets.insert(format!("{}={}", &cap[1], &cap[2]));
    }

    format!(
        "=== Script Sources ({}) ===\n{}\n\n=== URLs ({}) ===\n{}\n\n=== API/Paths ({}) ===\n{}\n\n=== Possible Secrets ({}) ===\n{}",
        scripts.len(),
        scripts.into_iter().collect::<Vec<_>>().join("\n"),
        urls.len(),
        urls.into_iter().take(200).collect::<Vec<_>>().join("\n"),
        apis.len(),
        apis.into_iter().collect::<Vec<_>>().join("\n"),
        secrets.len(),
        if secrets.is_empty() {
            "(none)".into()
        } else {
            secrets.into_iter().collect::<Vec<_>>().join("\n")
        }
    )
}

#[tauri::command]
pub fn asset_classify(input: &str) -> String {
    let mut domains = BTreeSet::new();
    let mut ips = BTreeSet::new();
    let mut urls = BTreeSet::new();
    let mut emails = BTreeSet::new();
    let mut internals = BTreeSet::new();

    let domain_re = Regex::new(r"(?i)\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}\b").unwrap();
    let ip_re = Regex::new(r"\b(?:\d{1,3}\.){3}\d{1,3}\b").unwrap();
    let url_re = Regex::new(r#"https?://[^\s"'<>]+"#).unwrap();
    let email_re = Regex::new(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}").unwrap();
    let internal_re = Regex::new(r"(?i)\b(?:10\.\d+\.\d+\.\d+|172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+|192\.168\.\d+\.\d+|localhost|127\.0\.0\.1)\b").unwrap();

    for m in domain_re.find_iter(input) {
        domains.insert(m.as_str().to_lowercase());
    }
    for m in ip_re.find_iter(input) {
        ips.insert(m.as_str().to_string());
    }
    for m in url_re.find_iter(input) {
        urls.insert(m.as_str().to_string());
    }
    for m in email_re.find_iter(input) {
        emails.insert(m.as_str().to_string());
    }
    for m in internal_re.find_iter(input) {
        internals.insert(m.as_str().to_string());
    }

    format!(
        "Domains ({}):\n{}\n\nIPs ({}):\n{}\n\nURLs ({}):\n{}\n\nEmails ({}):\n{}\n\nInternal/Private ({}):\n{}",
        domains.len(),
        domains.into_iter().take(100).collect::<Vec<_>>().join("\n"),
        ips.len(),
        ips.into_iter().take(100).collect::<Vec<_>>().join("\n"),
        urls.len(),
        urls.into_iter().take(100).collect::<Vec<_>>().join("\n"),
        emails.len(),
        emails.into_iter().take(50).collect::<Vec<_>>().join("\n"),
        internals.len(),
        internals.into_iter().collect::<Vec<_>>().join("\n")
    )
}

#[tauri::command]
pub fn host_collision_build(domain: &str, ip: &str) -> String {
    let domain = domain.trim();
    let ip = ip.trim();
    if domain.is_empty() {
        return "请填写域名".into();
    }

    let mut out = vec![
        format!("Host: {domain}"),
        format!("Host: {domain}:443"),
        format!("X-Forwarded-Host: {domain}"),
        format!("X-Host: {domain}"),
        format!("X-Original-URL: /"),
        format!("X-Rewrite-URL: /"),
    ];

    if !ip.is_empty() {
        out.push(format!("# 访问 http://{ip}/ 并设置 Host: {domain}"));
        out.push(format!("curl -H 'Host: {domain}' http://{ip}/"));
        out.push(format!("curl -H 'Host: {domain}' -k https://{ip}/"));
    }

    out.join("\n")
}

#[tauri::command]
pub fn bypass_404_build(path: &str) -> String {
    let path = path.trim().trim_start_matches('/');
    if path.is_empty() {
        return "请填写路径，如 admin".into();
    }

    let mut out = vec![
        format!("/{path}"),
        format!("/{path}/"),
        format!("/{path}..;/"),
        format!("/{path}%20"),
        format!("/{path}%09"),
        format!("/{path}."),
        format!("/{path};"),
        format!("/./{path}"),
        format!("//{path}//"),
        format!("/%2e/{path}"),
        format!("/{path}%2f"),
        format!("/{path}?"),
        format!("/{path}#"),
        format!("/{path}.json"),
        format!("/{path};/"),
        format!("/..;/{path}"),
        format!("/{path}/..;/"),
        format!("/{path}/."),
        format!("/{path}%00"),
        format!("/{path}%23"),
        format!("/{path}%3b"),
        format!("/{path}/%2e%2e/"),
        format!("/{}/", path.to_uppercase()),
    ];

    out.join("\n")
}

#[tauri::command]
pub fn fingerprint_detect(headers: &str, body: &str) -> String {
    let combined = format!("{}\n{}", headers.to_lowercase(), body.to_lowercase());
    let mut hits = Vec::new();

    for (name, patterns) in FINGERPRINTS {
        for pattern in *patterns {
            if combined.contains(pattern) {
                hits.push(format!("{name} (matched: {pattern})"));
                break;
            }
        }
    }

    if hits.is_empty() {
        "未匹配到内置指纹，可粘贴完整 HTTP 响应头 + HTML 片段重试".into()
    } else {
        format!("匹配指纹 ({}):\n- {}", hits.len(), hits.join("\n- "))
    }
}

#[tauri::command]
pub fn secret_scan(input: &str) -> String {
    let mut findings = Vec::new();

    let rules: &[(&str, &str)] = &[
        ("AWS Access Key", r"AKIA[0-9A-Z]{16}"),
        ("AWS Secret Key", r"(?i)aws[_-]?secret[_-]?access[_-]?key\s*[:=]\s*[A-Za-z0-9/+=]{40}"),
        ("GitHub Token", r"gh[pousr]_[A-Za-z0-9_]{36,}"),
        ("Generic API Key", r#"(?i)(api[_-]?key|apikey|secret[_-]?key)\s*[:=]\s*\S{8,}"#),
        ("JWT Token", r"eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+"),
        ("Private Key", r"-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----"),
        ("Slack Token", r"xox[baprs]-[0-9A-Za-z-]{10,}"),
        ("Database URL", r#"(?i)(mysql|postgres|mongodb|redis)://\S+"#),
        ("Password in config", r#"(?i)(password|passwd|pwd)\s*[:=]\s*\S{4,}"#),
        ("IP:Port combo", r"\b(?:\d{1,3}\.){3}\d{1,3}:\d{1,5}\b"),
    ];

    for (label, pattern) in rules {
        if let Ok(re) = Regex::new(pattern) {
            for m in re.find_iter(input) {
                findings.push(format!("{label}: {}", m.as_str()));
            }
        }
    }

    if findings.is_empty() {
        "未发现常见敏感信息模式".into()
    } else {
        let unique: BTreeSet<_> = findings.into_iter().collect();
        format!("发现 {} 条:\n{}", unique.len(), unique.into_iter().collect::<Vec<_>>().join("\n"))
    }
}

#[tauri::command]
pub fn dir_fuzz_build(base: &str, wordlist: &str) -> String {
    let base = base.trim().trim_end_matches('/');
    let words: Vec<_> = if wordlist.trim().is_empty() {
        DIR_WORDS.to_vec()
    } else {
        wordlist.lines().map(str::trim).filter(|l| !l.is_empty()).collect()
    };

    words
        .iter()
        .flat_map(|word| {
            let w = word.trim_matches('/');
            [
                format!("{base}/{w}"),
                format!("{base}/{w}/"),
                format!("{base}/{w}.bak"),
                format!("{base}/{w}.zip"),
            ]
        })
        .collect::<Vec<_>>()
        .join("\n")
}

const DIR_WORDS: &[&str] = &[
    "admin", "login", "api", "backup", "config", "upload", "uploads", "test", "dev",
    ".git", ".env", ".svn", "swagger", "actuator", "console", "manager", "phpmyadmin",
    "wp-admin", "server-status", "debug", "trace", "graphql", "v1", "v2", "static",
];

const FINGERPRINTS: &[(&str, &[&str])] = &[
    ("Apache", &["apache", "server: apache"]),
    ("Nginx", &["nginx", "server: nginx"]),
    ("IIS", &["microsoft-iis", "x-powered-by: asp.net"]),
    ("Tomcat", &["apache-coyote", "tomcat"]),
    ("Spring Boot", &["x-application-context", "whitelabel error page", "spring"]),
    ("Shiro", &["rememberme=delete", "set-cookie: rememberme"]),
    ("WordPress", &["wp-content", "wp-includes"]),
    ("ThinkPHP", &["thinkphp", "think\\"]),
    ("Discuz", &["discuz", "powered by discuz"]),
    ("Django", &["csrftoken", "django"]),
    ("Laravel", &["laravel_session", "x-powered-by: php"]),
    ("Vue/React SPA", &["__next_data__", "id=\"root\"", "webpack"]),
    ("Swagger UI", &["swagger-ui", "openapi"]),
    ("GraphQL", &["graphql", "__schema"]),
    ("Jenkins", &["x-jenkins", "jenkins"]),
    ("GitLab", &["gitlab", "_gitlab_session"]),
    ("Confluence", &["confluence", "atlassian"]),
    ("Weblogic", &["weblogic", "bea-weblogic"]),
    ("PHP", &["x-powered-by: php", ".php"]),
    ("ASP.NET", &["x-aspnet-version", "viewstate"]),
    ("Cloudflare", &["cloudflare", "cf-ray"]),
    ("WAF", &["waf", "safeline", "modsecurity"]),
];
