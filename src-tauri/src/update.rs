use serde::Serialize;

const GITHUB_RELEASES_LATEST: &str =
    "https://api.github.com/repos/chaniqure/penkit/releases/latest";
const CURRENT_VERSION: &str = env!("CARGO_PKG_VERSION");

#[derive(Serialize)]
pub struct UpdateCheckResult {
    pub current_version: String,
    pub latest_version: Option<String>,
    pub has_update: bool,
    pub release_url: Option<String>,
    pub release_notes: Option<String>,
    pub published_at: Option<String>,
    pub error: Option<String>,
}

#[derive(serde::Deserialize)]
struct GhRelease {
    tag_name: String,
    html_url: String,
    body: Option<String>,
    published_at: Option<String>,
}

fn parse_version(input: &str) -> Option<(u32, u32, u32)> {
    let trimmed = input.trim().trim_start_matches(['v', 'V']);
    let core = trimmed.split(|c: char| !c.is_ascii_digit() && c != '.').next()?;
    let mut parts = core.split('.');
    let major: u32 = parts.next()?.parse().ok()?;
    let minor: u32 = parts.next().and_then(|p| p.parse().ok()).unwrap_or(0);
    let patch: u32 = parts.next().and_then(|p| p.parse().ok()).unwrap_or(0);
    Some((major, minor, patch))
}

fn is_newer(latest: &str, current: &str) -> bool {
    match (parse_version(latest), parse_version(current)) {
        (Some(l), Some(c)) => l > c,
        _ => false,
    }
}

#[tauri::command]
pub fn app_version() -> String {
    CURRENT_VERSION.to_string()
}

#[tauri::command]
pub fn check_update() -> UpdateCheckResult {
    let current = CURRENT_VERSION.to_string();

    let response = match ureq::get(GITHUB_RELEASES_LATEST)
        .set("Accept", "application/vnd.github+json")
        .set("User-Agent", "PentKit-UpdateChecker")
        .call()
    {
        Ok(resp) => resp,
        Err(ureq::Error::Status(404, _)) => {
            return UpdateCheckResult {
                current_version: current,
                latest_version: None,
                has_update: false,
                release_url: None,
                release_notes: None,
                published_at: None,
                error: Some("仓库暂无 Release".into()),
            };
        }
        Err(error) => {
            return UpdateCheckResult {
                current_version: current,
                latest_version: None,
                has_update: false,
                release_url: None,
                release_notes: None,
                published_at: None,
                error: Some(format!("无法连接 GitHub: {error}")),
            };
        }
    };

    let release: GhRelease = match response.into_json() {
        Ok(data) => data,
        Err(error) => {
            return UpdateCheckResult {
                current_version: current,
                latest_version: None,
                has_update: false,
                release_url: None,
                release_notes: None,
                published_at: None,
                error: Some(format!("解析 Release 数据失败: {error}")),
            };
        }
    };

    let has_update = is_newer(&release.tag_name, &current);

    UpdateCheckResult {
        current_version: current,
        latest_version: Some(release.tag_name),
        has_update,
        release_url: Some(release.html_url),
        release_notes: release.body,
        published_at: release.published_at,
        error: None,
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn parse_version_handles_v_prefix() {
        assert_eq!(parse_version("v0.5.0"), Some((0, 5, 0)));
        assert_eq!(parse_version("1.2.3"), Some((1, 2, 3)));
        assert_eq!(parse_version("2.0"), Some((2, 0, 0)));
    }

    #[test]
    fn is_newer_compares_semver() {
        assert!(is_newer("v0.6.0", "0.5.0"));
        assert!(is_newer("0.5.1", "0.5.0"));
        assert!(!is_newer("0.5.0", "0.5.0"));
        assert!(!is_newer("0.4.9", "0.5.0"));
    }
}
