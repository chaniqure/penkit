#!/bin/bash
cd "$(dirname "$0")/.."
APP="/Users/cc/RustProjects/devtoolbox/src-tauri/target/release/bundle/macos/PentKit.app"
if [ -d "$APP" ]; then
  open "$APP"
else
  echo "未找到应用，正在构建…"
  npm run build && npm run tauri build
  open "$APP"
fi
