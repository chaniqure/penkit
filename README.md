# PentKit · 渗透工具箱

本地渗透测试与安全研究工具箱，基于 **Rust + Tauri 2**，macOS ARM 原生运行。所有计算在本地 Rust 后端执行，不上传网络。

**Tagline:** Local pentest & security research toolbox — 极客向、离线优先。

## 运行

```bash
open ~/RustProjects/devtoolbox/src-tauri/target/release/bundle/macos/PentKit.app
```

或使用启动脚本：

```bash
./scripts/launch.sh
```

## 开发

```bash
cd ~/RustProjects/devtoolbox
npm run tauri dev
```

## 重新打包

```bash
cd ~/RustProjects/devtoolbox
npm run tauri build
```

## 更新图标

```bash
npm run tauri icon src-tauri/icons/icon.png
```
