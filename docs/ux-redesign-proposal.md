# PentKit UX 改版提案

> 调研日期：2026-07-08  
> 背景：用户反馈「工作台 vs Wiki 分不清」「左侧标签与菜单挤在一起」——见产品截图。

---

## 1. 现状问题诊断

### 1.1 核心矛盾：三种产品形态叠在同一套壳里

PentKit 实际上同时承载三类体验，但共用同一套导航语义：

| 形态 | 代表模块 | 用户心智 | 当前壳层表现 |
|------|----------|----------|--------------|
| **工具操作台** | Payload 构造、JsFinder、哈希大全 | 「我在用一个工具」 | workspace rail + group chips + tool list |
| **知识阅读** | 渗透 Wiki（76 篇） | 「我在看文档」 | 同上 + Wiki 自带侧栏 + 顶栏 Wiki 按钮 |
| **应用级页面** | 首页 Dashboard、外部工具集成 | 「我在看总览/启动器」 | 标记为 full-page，但 rail 仍显示「渗透工作台」 |

用户在 Wiki 页时同时看到：

- 左侧 rail：**渗透工作台**（高亮）
- 顶栏：**Wiki** 按钮高亮 + **当前阶段：知识**
- 内容区：Wiki 自带「渗透知识库」侧栏 + 分类 chip + 文章树

**结论：页面身份（Where am I?）至少有三套信号在抢答，且互相矛盾。**

### 1.2 信息架构问题（IA）

```mermaid
flowchart TB
  subgraph current["当前 IA — 扁平混合"]
    Rail["L1: Workspace Rail<br/>渗透 / 编解码 / 网络 / 辅助"]
    Chips["L2: Group Chips<br/>首页·Wiki·集成·搜集·利用·后渗透·Java"]
    List["L3: Tool List"]
    Top["Topbar: Wiki / 集成 快捷入口"]
    WikiNav["Wiki 内部: 分类 chip + 文章树"]
    Rail --> Chips --> List
    Top -.->|重复入口| WikiNav
    Chips -.->|Wiki 占一组| WikiNav
  end
```

问题清单：

1. **Wiki 双重入口**：顶栏 Wiki 按钮 + security 分组里的「知识 Wiki」+ 首页快捷链 — 三套路径进同一页。
2. **Workspace 与 Mode 混淆**：选「渗透工作台」不等于「在用工具」；也可能是在看 Wiki 或 Launcher。
3. **L2 过载**：7 个 group chip 横排（含阶段色），在窄侧栏里与 L3 工具列表视觉权重相同。
4. **阶段指示器位置不当**：顶栏「当前阶段：知识」在 Wiki 阅读时出现，强化「工作台阶段流」错觉。
5. **Full-page 不彻底**：`tool-sidebar` 虽隐藏，但 rail、顶栏 phase、security-context 样式仍在，Wiki 又自带完整侧栏 → **双栏阅读器**。

### 1.3 交互问题（来自截图）

| 现象 | 原因 | 用户感受 |
|------|------|----------|
| 不知道自己在 Wiki 还是工作台 | rail 与 topbar 信号冲突 | 迷失 |
| 左侧又窄又满 | group chips + wiki 分类 chip + 长列表同屏 | 压迫、难扫读 |
| 顶栏 Wiki 与工作台并存 | 模式未切换，只是换内容 | 「点 Wiki 怎么还在工作台里？」 |
| 首页 / 集成 / Wiki 像工具之一 | 注册在 TOOLS 里，与 Payload 构造同级 | 层级扁平 |

---

## 2. 竞品与参考产品对比

| 产品 | 定位 | 导航模式 | 知识 vs 工具 | 可借鉴点 |
|------|------|----------|--------------|----------|
| **CyberChef** | 单用途工具链 | 左：操作库（搜索+分类） / 中：Recipe / 右：I/O | 无 Wiki；文档外链 | **单一任务焦点**；搜索即达；三栏各司其职 |
| **DevToys 2.0** | 多工具瑞士军刀 | 可折叠 NavBar → Group → Tool；⌘K 搜索；状态持久化 | 无内嵌知识库 | **Group 在 Nav 内层级展开**，非与内容并列的 chip；WinUI NavigationView 范式 |
| **Yakit** | 综合渗透平台 | **顶层 Tab/模块**：MITM / Fuzzer / 插件 / … 各模块独立工作区 | 文档在站外 | **重模块互斥**：进 MITM 就是 MITM，不会同时出现「阶段 chip + 文档树」 |
| **Burp Suite** | 专业代理 | Dashboard / Target / Proxy / Intruder… 顶 Tab | 官方文档独立 | **专业工具按能力域切 Tab**，而非按「阶段+工具+文档」混排 |
| **Obsidian / Notion** | 知识库 | 库 / 文件夹 / 文档；工具以插件或嵌入块存在 | 阅读与编辑模式清晰 | **阅读模式占满屏**；侧栏仅服务当前库 |
| **1Password / Raycast** | 工具启动器 | 搜索优先 + 少量分类 | 无 | **⌘K 为第一公民**；分类浅而稳 |
| **TscanPlus 等国产综合工具** | 扫描平台 | 功能 Tab + 配置面板 | 帮助在菜单/外链 | 工具型 UI，文档不挤进主 Nav |

### 2.1 共性规律

1. **一种主模式占满一种布局** — 不在「文档阅读布局」里塞「工具分组 chip」。
2. **导航深度 ≤ 3 层**，且每层职责单一：App 域 → 分类 → 具体项。
3. **搜索是全局逃生口** — CyberChef、DevToys、Raycast 均如此。
4. **知识库要么独立 App/Tab，要么外链** — 很少与操作台共用二级侧栏。

---

## 3. 设计原则（建议）

1. **模式互斥（Mode Exclusivity）**  
   同一时刻只有一种主模式：Home / Tools / Wiki / Integrations。切换模式 = 切换整页壳层，而非只换中间组件。

2. **导航单一来源（Single Source of Truth）**  
   每种模式只有一个主入口，取消重复 shortcut（顶栏 Wiki vs 分组 Wiki vs 首页链接保留一条路径即可）。

3. **浅层宽搜、深层窄选（Search-first, Browse-second）**  
   81 个工具 + 76 篇 Wiki 适合 ⌘K 优先；侧栏只做「当前模式内的浏览」，不做全站索引。

4. **侧栏一事一责（One Sidebar, One Job）**  
   Tools 模式：只列工具。Wiki 模式：只列文章。禁止双栏并列（App 侧栏 + 模块内再一套完整侧栏）。

5. **阶段是 Dashboard 叙事，不是全局顶栏**  
   「信息搜集 → 利用 → 后渗透」属于首页/onboarding，不应在 Wiki 顶栏常驻。

---

## 4. 推荐信息架构（IA）

### 4.1 顶层：四种 App Mode（取代 Workspace + Full-page 混搭）

```mermaid
flowchart LR
  Home["🏠 首页<br/>Dashboard"]
  Tools["🔧 工具<br/>全部可操作工具"]
  Wiki["📚 Wiki<br/>知识库"]
  Integrate["🚀 集成<br/>外部工具启动"]
  Home --> Tools
  Home --> Wiki
  Home --> Integrate
  Tools --> Crypto["编解码"]
  Tools --> Network["网络"]
  Tools --> Pentest["渗透工具"]
  Tools --> Dev["辅助 · 可折叠"]
```

| Mode | 包含内容 | 默认落地 |
|------|----------|----------|
| **Home** | 阶段卡片、快捷入口、最近使用、统计 | 启动默认页 |
| **Tools** | 原 crypto / network / security 下所有**可操作**工具（不含 Wiki/Launcher/Dashboard） | 上次工具或 Pentest 分组 |
| **Wiki** | 76 篇文章，独立阅读壳 | 上次文章或「渗透流程」 |
| **Integrations** | 外部工具卡片 + 自定义 | — |

**关键决策：Wiki 与 Integrations 不再注册为 security workspace 下的 tool group。**

### 4.2 Tools 模式内二级分类

保留现有 `group` 字段，但 UI 改为 **DevToys 式可折叠列表**，去掉横排 phase chip：

```
工具
├─ 渗透 · 信息搜集
│   ├─ JsFinder
│   └─ …
├─ 渗透 · 漏洞利用
├─ 渗透 · 后渗透
├─ 渗透 · Java 安全
├─ 编解码
├─ 网络分析
└─ 辅助工具 ▾
```

「渗透首页」合并进 **Home**，不再占 Tools 侧栏一组。

---

## 5. 导航方案对比

### 方案 A：顶栏 Mode Tab（推荐 ⭐）

```
[ PK PentKit ]  [ 首页 | 工具 | Wiki | 集成 ]     [ ⌘K 搜索 … ]
─────────────────────────────────────────────────────────────
| 模式专属侧栏 |              主内容区                    |
```

| 优点 | 缺点 |
|------|------|
| 页面身份一眼可见 | 需改 App 壳层路由 |
| 与 Burp/Yakit 顶层 Tab 一致 | 顶栏略宽 |
| Wiki 全屏阅读，无 rail 干扰 | — |

### 方案 B：保留左侧 Rail，Rail 升级为 Mode

Rail 四项：首页 / 工具 / Wiki / 集成（取消「编解码/网络」与「渗透工作台」并列）。

| 优点 | 缺点 |
|------|------|
| 改动小于 A | 「工具」下仍要再分 workspace，二级深 |
| 符合现有 rail 视觉 | crypto/network 用户要先进 Tools 再选类 |

### 方案 C：仅 ⌘K + 首页，取消常驻侧栏

| 优点 | 缺点 |
|------|------|
| 极简 | 新用户发现性差 |
| CyberChef 式 | 81 工具对新手不友好 |

**推荐：方案 A（顶栏 Mode Tab）+ 方案 B 的 rail 仅作 Tools 内 workspace 切换（可选折叠）。**

理由：直接解决截图中「Wiki 按钮亮着但 rail 是渗透工作台」的冲突；Mode 名即页面名。

---

## 6. 具体改版建议

### 6.1 顶栏

| 元素 | 现状 | 建议 |
|------|------|------|
| Wiki / 集成 快捷按钮 | 与 rail 重复 | **移除**；并入 Mode Tab |
| 当前阶段 badge | Wiki 页仍显示「知识」 | **仅 Tools 模式**且用户开启「阶段视图」时显示 |
| 搜索 | 「搜索工具」 | 文案改为「搜索工具与 Wiki」；结果已支持 `searchAll` |
| Brand 区 | 固定 | 点击回 Home |

### 6.2 左侧导航

| 模式 | 侧栏内容 | 宽度 |
|------|----------|------|
| Home | 无侧栏或仅快捷锚点 | 全宽内容 |
| Tools | 可折叠 group → tool list | 240px |
| Wiki | 分类树 + 搜索（**唯一** Wiki 导航） | 280px |
| Integrations | 分类 filter（综合/扫描/…） | 240px |

**删除** Tools 模式下的横排 `group-chips phased`；改为 **垂直 Accordion**（一次只展开 1～2 组）。

### 6.3 Wiki 模块

- 去掉 `workspace: security` 语义；Wiki 即 top-level mode。
- Wiki 内 **不再渲染** App 级 `workspace-rail`（或 rail 高亮 Wiki 而非渗透工作台）。
- 文章内 Tab（步骤 / 攻击链 / 参考）保留；分类 chip 改为 **侧栏树节点**，正文区上方不再堆 chip 墙。

### 6.4 Tools 模块

- 内容区 header：工具名 + 收藏 + **面包屑** `工具 / 漏洞利用 / Payload 构造`。
- 全页工具（Dashboard/Launcher）迁移到 Mode，不再走 `FULL_PAGE_MODULES` hack。

### 6.5 首页 Dashboard

- 作为 **Home Mode 唯一内容**。
- 「渗透阶段」卡片 → 点击 **进入 Tools 模式并预选对应 group**，而非混用 Wiki 路由。
- 「渗透流程」快捷 → **进入 Wiki 模式 + 打开 pentest-flow 文章**（跨 mode 跳转，顶栏 Tab 同步变 Wiki）。

### 6.6 视觉层级

```
优先级 1：Mode Tab（我在哪个 App）
优先级 2：面包屑 / 文章标题（我在哪个页面）
优先级 3：侧栏选中项
优先级 4：收藏、设置等辅助
```

---

## 7. 目标布局线框（推荐方案 A）

```
┌─────────────────────────────────────────────────────────────┐
│ PK  PentKit    [首页] [工具●] [Wiki] [集成]    ⌘K 搜索  ☀  │
├──────────┬──────────────────────────────────────────────────┤
│ 漏洞利用 ▾│  Payload 构造                                    │
│  Payload │  ─────────────────────────────────────────────  │
│  编码绕过│  [ 构造器 | Payload库 | … ]   ← 仅工具内 tab      │
│ 信息搜集 ▸│                                                  │
│ 后渗透  ▸│              工具表单 / 输出区                    │
└──────────┴──────────────────────────────────────────────────┘

Wiki 模式时整壳替换为：

┌─────────────────────────────────────────────────────────────┐
│ PK  PentKit    [首页] [工具] [Wiki●] [集成]    ⌘K 搜索  ☀  │
├──────────────┬──────────────────────────────────────────────┤
│ 渗透知识库    │  入门与方法论 / 渗透测试·标准流程             │
│ [搜索…]      │  ─────────────────────────────────────────  │
│ ▾ 入门       │  [ 执行步骤 | 攻击链 | 参考 ]                 │
│   标准流程 ● │              文章正文                         │
│ ▾ SQL 注入   │                                              │
└──────────────┴──────────────────────────────────────────────┘
```

---

## 8. 分阶段实施路线图

### Phase 0 — 快速止血（1～2 天，MVP）

不改路由模型，先减冲突：

- [ ] Wiki / Launcher / Dashboard 打开时：**隐藏** workspace rail 或 rail 改为仅显示当前 mode 图标
- [ ] Wiki 页 **隐藏**顶栏「当前阶段」指示器
- [ ] **移除**顶栏 Wiki 按钮（保留 Mode 内入口），或顶栏按钮与 rail 互斥高亮
- [ ] group chips 改为 **垂直列表**（CSS 即可），取消横排 `phased` 多行 chip

### Phase 1 — Mode 路由（3～5 天）

- [ ] 引入 `AppMode: home | tools | wiki | integrations`
- [ ] 顶栏 Mode Tab + 状态持久化
- [ ] 从 `TOOLS` 拆出 `WIKI_TOOL_ID`、`launcher.home`、`dashboard.home` 为 mode 路由，不再占 security group
- [ ] `selectTool` → `navigate({ mode, toolId?, wikiArticleId? })`

### Phase 2 — 侧栏重构（3～4 天）

- [ ] Tools：Accordion group + 搜索过滤侧栏
- [ ] Wiki：单一侧栏，去掉正文区重复 chip
- [ ] Home / Integrations：全宽布局

### Phase 3 — 体验打磨（持续）

- [ ] 面包屑与跨 mode 跳转动画
- [ ] Wiki ↔ 工具双向链接（「在 Payload 构造中打开」）
- [ ] 可选：Tools 内「阶段视图」开关（给熟手，默认关）
- [ ] 用户测试：5 人任务测试（「找到 SQLi 文章」「生成 JWT 审计」）

---

## 9. 成功指标

| 指标 | 目标 |
|------|------|
| 首次找到 Wiki 文章 | ≤ 2 次点击 或 1 次 ⌘K |
| 用户能正确说出当前模式 | 可用性测试 ≥ 80% |
| Wiki 页侧栏控件数量 | ≤ 1 套（仅 Wiki 树） |
| Tools 侧栏垂直高度 | group 默认折叠，首屏 ≤ 8 行 |

---

## 10. Executive Summary

1. **根因**：PentKit 把「工具台 / 知识库 / 启动器 / 首页」塞进同一 workspace 导航，导致 Wiki 页同时出现 rail、phase、顶栏 Wiki、Wiki 侧栏四套定位信号。
2. **方向**：采用 **顶栏 Mode Tab（首页 | 工具 | Wiki | 集成）**，每种模式独占壳层与侧栏；阶段叙事回归首页，Tools 侧栏改垂直 Accordion。
3. **落地**：先 Phase 0 视觉止血（隐藏冲突元素、chip 改竖排），再引入 `AppMode` 路由，最后 polish 面包屑与跨模式跳转。

---

## 附录：与现有代码的映射

| 概念 | 当前实现 | 改版后 |
|------|----------|--------|
| 模式 | `workspace` + `FULL_PAGE_MODULES` | `AppMode` enum |
| 工具列表 | `getGroupedTools(workspace)` | `getGroupedTools()` 过滤 mode=tools |
| Wiki 入口 | `WIKI_TOOL_ID` in security | `mode=wiki` |
| 搜索 | `searchAll()` | 保持，Mode Tab 切换后仍全局 |
| 阶段 UI | `GROUP_META` + `phase-indicator` | 仅 Home / 可选 Tools |

文档路径：`docs/ux-redesign-proposal.md`
