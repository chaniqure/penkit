use ipnet::{IpNet, Ipv4Net, Ipv6Net};
use std::net::{Ipv4Addr, Ipv6Addr};
use url::Url;

#[derive(serde::Serialize)]
pub struct UrlParts {
    scheme: String,
    host: String,
    port: String,
    path: String,
    query: String,
    fragment: String,
    username: String,
    password: String,
}

#[tauri::command]
pub fn parse_url(input: &str) -> Result<UrlParts, String> {
    let parsed = Url::parse(input.trim()).map_err(|error| error.to_string())?;
    Ok(UrlParts {
        scheme: parsed.scheme().to_string(),
        host: parsed.host_str().unwrap_or("").to_string(),
        port: parsed.port().map(|port| port.to_string()).unwrap_or_default(),
        path: parsed.path().to_string(),
        query: parsed.query().unwrap_or("").to_string(),
        fragment: parsed.fragment().unwrap_or("").to_string(),
        username: parsed.username().to_string(),
        password: parsed.password().unwrap_or("").to_string(),
    })
}

#[tauri::command]
pub fn ip_parse(input: &str) -> Result<String, String> {
    let value = input.trim();
    if let Ok(ip) = value.parse::<Ipv4Addr>() {
        let octets = ip.octets();
        let decimal = u32::from_be_bytes(octets);
        return Ok(format!(
            "Type: IPv4\nAddress: {ip}\nDecimal: {decimal}\nHex: {:08x}\nBinary: {:032b}\nOctets: {}.{}.{}.{}",
            decimal, decimal, octets[0], octets[1], octets[2], octets[3]
        ));
    }

    if let Ok(ip) = value.parse::<Ipv6Addr>() {
        let segments = ip.segments();
        return Ok(format!(
            "Type: IPv6\nAddress: {ip}\nSegments: {:04x}:{:04x}:{:04x}:{:04x}:{:04x}:{:04x}:{:04x}:{:04x}\nMapped IPv4: {:?}",
            segments[0], segments[1], segments[2], segments[3],
            segments[4], segments[5], segments[6], segments[7],
            ip.to_ipv4_mapped()
        ));
    }

    Err("Invalid IP address".into())
}

#[tauri::command]
pub fn cidr_calc(input: &str) -> Result<String, String> {
    let net: IpNet = input
        .trim()
        .parse()
        .map_err(|error| format!("Invalid CIDR: {error}"))?;

    let host_count = match net {
        IpNet::V4(v4) => cidr_v4_info(v4)?,
        IpNet::V6(v6) => cidr_v6_info(v6)?,
    };

    Ok(host_count)
}

fn cidr_v4_info(net: Ipv4Net) -> Result<String, String> {
    let prefix = net.prefix_len();
    let total = 2u64.pow((32 - prefix) as u32);
    let usable = total.saturating_sub(2);
    Ok(format!(
        "Network: {}\nBroadcast: {}\nNetmask: {}\nPrefix: /{prefix}\nTotal addresses: {total}\nUsable hosts: {usable}\nFirst host: {}\nLast host: {}",
        net.network(),
        net.broadcast(),
        net.netmask(),
        net.hosts().next().map(|ip| ip.to_string()).unwrap_or_default(),
        net.hosts().last().map(|ip| ip.to_string()).unwrap_or_default(),
    ))
}

fn cidr_v6_info(net: Ipv6Net) -> Result<String, String> {
    let prefix = net.prefix_len();
    Ok(format!(
        "Network: {}\nPrefix: /{prefix}\nNetmask: {}\nAddress space: 2^{} addresses",
        net.network(),
        net.netmask(),
        128 - prefix
    ))
}

#[tauri::command]
pub fn mac_format(input: &str) -> Result<String, String> {
    let hex_only: String = input
        .chars()
        .filter(|c| c.is_ascii_hexdigit())
        .collect::<String>()
        .to_lowercase();

    if hex_only.len() != 12 {
        return Err("MAC address must contain 12 hex digits".into());
    }

    let pairs: Vec<String> = hex_only
        .as_bytes()
        .chunks(2)
        .map(|chunk| String::from_utf8(chunk.to_vec()).unwrap())
        .collect();

    Ok(format!(
        "Colon lower: {}\nColon upper: {}\nDash lower: {}\nDash upper: {}\nPlain: {}",
        pairs.join(":"),
        pairs.join(":").to_uppercase(),
        pairs.join("-"),
        pairs.join("-").to_uppercase(),
        hex_only
    ))
}

#[tauri::command]
pub fn ip_convert(input: &str, mode: &str) -> Result<String, String> {
    match mode {
        "ipv4-decimal" => {
            let ip: Ipv4Addr = input.trim().parse().map_err(|_| "Invalid IPv4".to_string())?;
            Ok(u32::from_be_bytes(ip.octets()).to_string())
        }
        "decimal-ipv4" => {
            let value: u32 = input.trim().parse().map_err(|_| "Invalid decimal".to_string())?;
            Ok(Ipv4Addr::from(value).to_string())
        }
        "expand-ipv6" => {
            let ip: Ipv6Addr = input.trim().parse().map_err(|_| "Invalid IPv6".to_string())?;
            Ok(format!("{ip:}"))
        }
        other => Err(format!("Unsupported conversion mode: {other}")),
    }
}

#[tauri::command]
pub fn query_parse(input: &str) -> String {
    let trimmed = input.trim().trim_start_matches('?');
    if trimmed.is_empty() {
        return "无 Query 参数".into();
    }
    trimmed
        .split('&')
        .filter_map(|pair| {
            let mut parts = pair.splitn(2, '=');
            let key = parts.next()?.to_string();
            let value = parts.next().unwrap_or("").to_string();
            Some(format!(
                "{} = {}",
                urlencoding::decode(&key).map(|v| v.into_owned()).unwrap_or(key),
                urlencoding::decode(&value).map(|v| v.into_owned()).unwrap_or(value)
            ))
        })
        .collect::<Vec<_>>()
        .join("\n")
}

#[tauri::command]
pub fn query_build(input: &str) -> String {
    input
        .lines()
        .filter_map(|line| {
            let line = line.trim();
            if line.is_empty() {
                return None;
            }
            let mut parts = line.splitn(2, '=');
            let key = parts.next()?.trim();
            let value = parts.next().unwrap_or("").trim();
            Some(format!(
                "{}={}",
                urlencoding::encode(key),
                urlencoding::encode(value)
            ))
        })
        .collect::<Vec<_>>()
        .join("&")
}

#[tauri::command]
pub fn parse_http_raw(input: &str) -> String {
    let mut lines = input.lines();
    let request_line = lines.next().unwrap_or("").to_string();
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
            headers.push(line.to_string());
        }
    }

    format!(
        "Request Line:\n{request_line}\n\nHeaders ({}):\n{}\n\nBody ({} bytes):\n{}",
        headers.len(),
        if headers.is_empty() {
            "(none)".into()
        } else {
            headers.join("\n")
        },
        body.trim().len(),
        if body.trim().is_empty() {
            "(empty)".into()
        } else {
            body.trim().to_string()
        }
    )
}

#[tauri::command]
pub fn port_lookup(input: &str) -> String {
    let port: u16 = match input.trim().parse() {
        Ok(value) => value,
        Err(_) => return "请输入有效端口号".into(),
    };

    let service = match port {
        20 | 21 => "FTP",
        22 => "SSH",
        23 => "Telnet",
        25 => "SMTP",
        53 => "DNS",
        80 => "HTTP",
        110 => "POP3",
        143 => "IMAP",
        443 => "HTTPS",
        445 => "SMB",
        3306 => "MySQL",
        3389 => "RDP",
        5432 => "PostgreSQL",
        6379 => "Redis",
        8080 => "HTTP-Alt / Proxy",
        8443 => "HTTPS-Alt",
        27017 => "MongoDB",
        _ => "Unknown / Custom",
    };

    format!("Port: {port}\nService: {service}\nRange: {}", if port < 1024 { "Well-known" } else if port < 49152 { "Registered" } else { "Dynamic/Private" })
}
