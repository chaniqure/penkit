import { openUrl } from "@tauri-apps/plugin-opener";
import { useMemo, useState } from "react";
import { useCopy } from "../../components/ui";
import { usePersistedState } from "../../hooks/usePersistedState";
import {
  EXTERNAL_TOOLS,
  TOOL_CATEGORIES,
  type CustomTool,
  type ExternalTool,
} from "../../data/externalTools";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

export function LauncherModule({ activeTab = "all" }: ModuleViewProps) {
  const [category, setCategory] = useState(activeTab === "all" ? "全部" : activeTab);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<Record<string, string>>({});
  const [customTools, setCustomTools] = usePersistedState<CustomTool[]>("dt-custom-tools", []);
  const copy = useCopy();

  const allTools = useMemo(() => [...EXTERNAL_TOOLS, ...customTools], [customTools]);

  const filtered = useMemo(() => {
    let list = allTools;
    if (category !== "全部") list = list.filter((t) => t.category === category);
    const q = search.trim().toLowerCase();
    if (q) {
      list = list.filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.description.includes(q) ||
          t.tags.some((tag) => tag.includes(q)),
      );
    }
    return list;
  }, [allTools, category, search]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tool of allTools) {
      counts.set(tool.category, (counts.get(tool.category) ?? 0) + 1);
    }
    return counts;
  }, [allTools]);

  async function checkInstalled(tool: ExternalTool) {
    try {
      const found = await api.toolFindPath(tool.macPaths);
      setStatus((s) => ({ ...s, [tool.id]: found ? `已安装: ${found}` : "未检测到，可手动配置路径" }));
    } catch (e) {
      setStatus((s) => ({ ...s, [tool.id]: String(e) }));
    }
  }

  async function launch(tool: ExternalTool) {
    try {
      const msg = await api.toolLaunch(tool.macPaths, tool.launchCmd ?? null);
      setStatus((s) => ({ ...s, [tool.id]: msg }));
    } catch (e) {
      setStatus((s) => ({ ...s, [tool.id]: String(e) }));
    }
  }

  function addCustom() {
    const name = prompt("工具名称");
    if (!name) return;
    const path = prompt("macOS 路径或启动命令");
    if (!path) return;
    const isCmd = !path.includes(".app");
    setCustomTools((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        name,
        category: "综合工具",
        description: "用户自定义工具",
        interface: isCmd ? "CLI" : "GUI",
        macPaths: isCmd ? [] : [path],
        launchCmd: isCmd ? path : undefined,
        tags: ["自定义"],
        custom: true,
      },
    ]);
  }

  return (
    <div className="integrations-layout">
      <aside className="integrations-sidebar">
        <div className="integrations-sidebar-head">
          <strong>外部工具</strong>
          <span>{allTools.length} 个</span>
        </div>
        <input
          className="integrations-search"
          placeholder="搜索工具名称、标签…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <nav className="integrations-cat-list" aria-label="工具分类">
          {TOOL_CATEGORIES.map((cat) => {
            const count = cat === "全部" ? allTools.length : (categoryCounts.get(cat) ?? 0);
            return (
              <button
                key={cat}
                type="button"
                className={category === cat ? "integrations-cat active" : "integrations-cat"}
                onClick={() => setCategory(cat)}
              >
                <span>{cat}</span>
                <span className="integrations-cat-count">{count}</span>
              </button>
            );
          })}
        </nav>
        <button type="button" className="integrations-add" onClick={addCustom}>
          + 添加自定义工具
        </button>
      </aside>

      <div className="integrations-content">
        <div className="integrations-toolbar">
          <h2>{category === "全部" ? "全部工具" : category}</h2>
          <span className="integrations-count">显示 {filtered.length} 个</span>
        </div>
        <div className="launcher-grid">
          {filtered.length === 0 ? (
            <p className="integrations-empty">无匹配工具</p>
          ) : (
            filtered.map((tool) => (
              <ToolCard
                key={tool.id}
                tool={tool}
                status={status[tool.id]}
                onLaunch={() => launch(tool)}
                onCheck={() => checkInstalled(tool)}
                onCopyCmd={() => tool.launchCmd && copy(tool.launchCmd)}
                onDoc={() => tool.docUrl && openUrl(tool.docUrl)}
              />
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function ToolCard({
  tool,
  status,
  onLaunch,
  onCheck,
  onCopyCmd,
  onDoc,
}: {
  tool: ExternalTool;
  status?: string;
  onLaunch: () => void;
  onCheck: () => void;
  onCopyCmd: () => void;
  onDoc: () => void;
}) {
  return (
    <article className="tool-card">
      <div className="tool-card-head">
        <div>
          <strong>{tool.name}</strong>
          {tool.hot && <span className="tool-card-hot">HOT</span>}
        </div>
        <span className="tool-card-type">{tool.interface}</span>
      </div>
      <div className="tool-card-meta">
        <span className="wiki-tag">{tool.category}</span>
        {tool.version && <span className="tool-card-ver">{tool.version}</span>}
      </div>
      <p>{tool.description}</p>
      <div className="tool-card-tags">
        {tool.tags.map((t) => (
          <span key={t} className="tool-card-tag">
            {t}
          </span>
        ))}
      </div>
      <div className="tool-card-actions">
        <button type="button" onClick={onLaunch}>
          启动
        </button>
        <button type="button" className="ghost" onClick={onCheck}>
          检测
        </button>
        {tool.launchCmd && (
          <button type="button" className="ghost" onClick={onCopyCmd}>
            复制命令
          </button>
        )}
        {tool.docUrl && (
          <button type="button" className="ghost" onClick={onDoc}>
            文档
          </button>
        )}
      </div>
      {status && <div className="tool-card-status">{status}</div>}
    </article>
  );
}
