use regex::Regex;
use serde_json::Value;

#[tauri::command]
pub fn json_format(input: &str) -> Result<String, String> {
    let value: Value = serde_json::from_str(input.trim()).map_err(|error| error.to_string())?;
    serde_json::to_string_pretty(&value).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn json_minify(input: &str) -> Result<String, String> {
    let value: Value = serde_json::from_str(input.trim()).map_err(|error| error.to_string())?;
    serde_json::to_string(&value).map_err(|error| error.to_string())
}

#[tauri::command]
pub fn json_validate(input: &str) -> Result<String, String> {
    serde_json::from_str::<Value>(input.trim()).map_err(|error| error.to_string())?;
    Ok("Valid JSON".into())
}

#[tauri::command]
pub fn regex_test(pattern: &str, input: &str, replacement: &str) -> Result<String, String> {
    let regex = Regex::new(pattern).map_err(|error| error.to_string())?;
    let matches: Vec<String> = regex
        .find_iter(input)
        .map(|item| format!("{}..{} => '{}'", item.start(), item.end(), item.as_str()))
        .collect();

    let mut output = format!("Match count: {}\n", matches.len());
    if matches.is_empty() {
        output.push_str("No matches found.\n");
    } else {
        output.push_str(&matches.join("\n"));
        output.push('\n');
    }

    if !replacement.is_empty() {
        output.push_str("\nReplace result:\n");
        output.push_str(&regex.replace_all(input, replacement));
    }

    Ok(output)
}

#[tauri::command]
pub fn text_transform(input: &str, mode: &str) -> Result<String, String> {
    match mode {
        "upper" => Ok(input.to_uppercase()),
        "lower" => Ok(input.to_lowercase()),
        "title" => Ok(input
            .split_whitespace()
            .map(|word| {
                let mut chars = word.chars();
                match chars.next() {
                    None => String::new(),
                    Some(first) => first.to_uppercase().collect::<String>() + &chars.as_str().to_lowercase(),
                }
            })
            .collect::<Vec<_>>()
            .join(" ")),
        "snake" => Ok(to_snake(input)),
        "camel" => Ok(to_camel(input, false)),
        "pascal" => Ok(to_camel(input, true)),
        "kebab" => Ok(to_delimited(input, '-')),
        "reverse" => Ok(input.chars().rev().collect()),
        "trim-lines" => Ok(input
            .lines()
            .map(str::trim)
            .collect::<Vec<_>>()
            .join("\n")),
        other => Err(format!("Unsupported transform mode: {other}")),
    }
}

#[tauri::command]
pub fn text_sort_lines(input: &str, descending: bool) -> String {
    let mut lines: Vec<&str> = input.lines().collect();
    if descending {
        lines.sort_by(|a, b| b.cmp(a));
    } else {
        lines.sort();
    }
    lines.join("\n")
}

#[tauri::command]
pub fn text_deduplicate_lines(input: &str) -> String {
    let mut seen = std::collections::BTreeSet::new();
    input
        .lines()
        .filter(|line| seen.insert(*line))
        .collect::<Vec<_>>()
        .join("\n")
}

#[tauri::command]
pub fn text_stats(input: &str) -> String {
    let chars = input.chars().count();
    let lines = input.lines().count();
    let words = input.split_whitespace().count();
    let bytes = input.as_bytes().len();
    format!(
        "Bytes: {bytes}\nCharacters: {chars}\nLines: {lines}\nWords: {words}\nNon-ASCII chars: {}",
        input.chars().filter(|c| !c.is_ascii()).count()
    )
}

fn to_snake(input: &str) -> String {
    let mut output = String::new();
    for (index, character) in input.chars().enumerate() {
        if character.is_ascii_uppercase() {
            if index > 0 {
                output.push('_');
            }
            output.push(character.to_ascii_lowercase());
        } else if character.is_whitespace() || character == '-' {
            output.push('_');
        } else {
            output.push(character);
        }
    }
    output
}

fn to_camel(input: &str, pascal: bool) -> String {
    let parts: Vec<String> = input
        .split(|c: char| c.is_whitespace() || c == '_' || c == '-')
        .filter(|part| !part.is_empty())
        .map(str::to_lowercase)
        .collect();

    parts
        .into_iter()
        .enumerate()
        .map(|(index, part)| {
            if index == 0 && !pascal {
                part
            } else {
                let mut chars = part.chars();
                match chars.next() {
                    None => String::new(),
                    Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
                }
            }
        })
        .collect()
}

fn to_delimited(input: &str, delimiter: char) -> String {
    input
        .chars()
        .map(|character| {
            if character.is_ascii_uppercase() {
                format!("{delimiter}{}", character.to_ascii_lowercase())
            } else if character.is_whitespace() || character == '_' {
                delimiter.to_string()
            } else {
                character.to_string()
            }
        })
        .collect::<String>()
        .trim_matches(delimiter)
        .to_string()
}

#[tauri::command]
pub fn extract_iocs(input: &str) -> String {
    let url_re = regex::Regex::new(r"https?://\S+").unwrap();
    let email_re = regex::Regex::new(r"[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}").unwrap();
    let ipv4_re = regex::Regex::new(r"\b(?:\d{1,3}\.){3}\d{1,3}\b").unwrap();

    let urls: Vec<_> = url_re.find_iter(input).map(|m| m.as_str()).collect();
    let emails: Vec<_> = email_re.find_iter(input).map(|m| m.as_str()).collect();
    let ips: Vec<_> = ipv4_re.find_iter(input).map(|m| m.as_str()).collect();

    format!(
        "URLs ({}):\n{}\n\nEmails ({}):\n{}\n\nIPv4 ({}):\n{}",
        urls.len(),
        if urls.is_empty() { "(none)".into() } else { urls.join("\n") },
        emails.len(),
        if emails.is_empty() { "(none)".into() } else { emails.join("\n") },
        ips.len(),
        if ips.is_empty() { "(none)".into() } else { ips.join("\n") },
    )
}

#[tauri::command]
pub fn text_diff(left: &str, right: &str) -> String {
    let left_lines: Vec<&str> = left.lines().collect();
    let right_lines: Vec<&str> = right.lines().collect();
    let max = left_lines.len().max(right_lines.len());
    let mut output = String::new();

    for index in 0..max {
        let l = left_lines.get(index).copied().unwrap_or("");
        let r = right_lines.get(index).copied().unwrap_or("");
        if l == r {
            output.push_str(&format!("  {}: {l}\n", index + 1));
        } else {
            output.push_str(&format!("- {}: {l}\n", index + 1));
            output.push_str(&format!("+ {}: {r}\n", index + 1));
        }
    }

    if output.is_empty() {
        "两个文本相同".into()
    } else {
        output
    }
}

#[tauri::command]
pub fn xml_validate(input: &str) -> Result<String, String> {
    roxmltree::Document::parse(input.trim()).map_err(|error| error.to_string())?;
    Ok("Valid XML".into())
}
