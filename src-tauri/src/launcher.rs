use std::path::PathBuf;
use std::process::Command;

fn expand_path(path: &str) -> PathBuf {
    if path.starts_with("~/") {
        if let Ok(home) = std::env::var("HOME") {
            return PathBuf::from(path.replacen('~', &home, 1));
        }
    }
    PathBuf::from(path)
}

#[tauri::command]
pub fn tool_find_path(paths: Vec<String>) -> Option<String> {
    for p in paths {
        let expanded = expand_path(&p);
        if expanded.exists() {
            return Some(expanded.to_string_lossy().to_string());
        }
    }
    None
}

#[tauri::command]
pub fn tool_launch(paths: Vec<String>, command: Option<String>) -> Result<String, String> {
    if let Some(found) = tool_find_path(paths) {
        let status = Command::new("open")
            .arg(&found)
            .status()
            .map_err(|e| e.to_string())?;
        if status.success() {
            return Ok(format!("已启动: {found}"));
        }
        return Err(format!("启动失败: {found}"));
    }

    if let Some(cmd) = command {
        let parts: Vec<&str> = cmd.split_whitespace().collect();
        if parts.is_empty() {
            return Err("命令为空".into());
        }
        let status = Command::new(parts[0])
            .args(&parts[1..])
            .spawn()
            .map_err(|e| format!("未找到命令，请确认已安装: {e}"))?;
        return Ok(format!("已在终端启动: {cmd} (pid {})", status.id()));
    }

    Err("未找到安装路径，请用「添加工具」配置，或点击文档查看安装方式".into())
}
