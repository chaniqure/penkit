use rand::distributions::{Alphanumeric, DistString};
use rand::Rng;
use std::collections::BTreeSet;

const LOWER: &str = "abcdefghijklmnopqrstuvwxyz";
const UPPER: &str = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const DIGITS: &str = "0123456789";
const SYMBOLS: &str = "!@#$%^&*()-_=+[]{};:,.<>?";

#[tauri::command]
pub fn password_generate(
    length: u16,
    include_upper: bool,
    include_digits: bool,
    include_symbols: bool,
) -> Result<String, String> {
    if length == 0 {
        return Err("Length must be greater than 0".into());
    }

    let mut charset = LOWER.to_string();
    if include_upper {
        charset.push_str(UPPER);
    }
    if include_digits {
        charset.push_str(DIGITS);
    }
    if include_symbols {
        charset.push_str(SYMBOLS);
    }

    let chars: Vec<char> = charset.chars().collect();
    let mut rng = rand::thread_rng();
    Ok((0..length)
        .map(|_| {
            let index = rng.gen_range(0..chars.len());
            chars[index]
        })
        .collect())
}

#[tauri::command]
pub fn random_string(length: u16, mode: &str) -> Result<String, String> {
    if length == 0 {
        return Err("Length must be greater than 0".into());
    }

    let mut rng = rand::thread_rng();
    match mode {
        "ascii" => Ok(Alphanumeric.sample_string(&mut rng, length as usize)),
        "alnum" => sample_from_charset(length, &format!("{LOWER}{UPPER}{DIGITS}")),
        "hex" => sample_from_charset(length, "0123456789abcdef"),
        "base64" => sample_from_charset(
            length,
            "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/",
        ),
        other => Err(format!("Unsupported random mode: {other}")),
    }
}

fn sample_from_charset(length: u16, charset: &str) -> Result<String, String> {
    let chars: Vec<char> = charset.chars().collect();
    let mut rng = rand::thread_rng();
    Ok((0..length)
        .map(|_| {
            let index = rng.gen_range(0..chars.len());
            chars[index]
        })
        .collect())
}

#[tauri::command]
pub fn dict_mutate(base: &str, rules: &str) -> String {
    let base = base.trim();
    if base.is_empty() {
        return "请输入基础词".into();
    }

    let rule_set: Vec<_> = if rules.trim().is_empty() {
        vec!["all"]
    } else {
        rules.split(',').map(str::trim).collect()
    };

    let mut out = BTreeSet::new();
    out.insert(base.to_string());

    let apply_all = rule_set.iter().any(|r| *r == "all");

    if apply_all || rule_set.iter().any(|r| *r == "cap") {
        out.insert(base.to_uppercase());
        out.insert(format!("{}{}", &base[..1].to_uppercase(), &base[1..]));
    }
    if apply_all || rule_set.iter().any(|r| *r == "suffix") {
        for suffix in ["123", "1234", "123456", "!", "@123", "2024", "2025", "2026", ".", "#"] {
            out.insert(format!("{base}{suffix}"));
        }
    }
    if apply_all || rule_set.iter().any(|r| *r == "prefix") {
        for prefix in ["admin", "root", "test", "dev", "super"] {
            out.insert(format!("{prefix}{base}"));
            out.insert(format!("{prefix}_{base}"));
        }
    }
    if apply_all || rule_set.iter().any(|r| *r == "leet") {
        let leet = base
            .replace('a', "@")
            .replace('A', "@")
            .replace('e', "3")
            .replace('E', "3")
            .replace('i', "1")
            .replace('I', "1")
            .replace('o', "0")
            .replace('O', "0")
            .replace('s', "$")
            .replace('S', "$");
        out.insert(leet);
    }
    if apply_all || rule_set.iter().any(|r| *r == "year") {
        for year in 2020..=2026 {
            out.insert(format!("{base}{year}"));
            out.insert(format!("{base}{year}!"));
        }
    }

    out.into_iter().collect::<Vec<_>>().join("\n")
}
