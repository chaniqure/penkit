import { EXTERNAL_TOOLS } from "../../data/externalTools";
import { getWikiStats } from "../../data/wiki";
import { getTool, getToolGroup } from "../registry";
import { WIKI_TOOL_ID, type ToolDef } from "../types";
import type { ModuleViewProps } from "../types";
import { modeFromToolId, type NavigateTarget } from "../../navigation/modes";

const PHASES = [
  {
    id: "recon",
    label: "信息搜集",
    group: "信息搜集",
    desc: "资产发现 · 指纹识别 · 敏感信息",
    color: "phase-recon",
    toolIds: ["recon.js", "recon.fp", "recon.secret", "recon.asset"],
  },
  {
    id: "exploit",
    label: "漏洞利用",
    group: "漏洞利用",
    desc: "Payload 构造 · WAF 绕过 · Java 链",
    color: "phase-exploit",
    toolIds: ["pentest.builder", "pentest.bypass", "java.log4j", "java.gadget"],
  },
  {
    id: "post",
    label: "后渗透",
    group: "后渗透",
    desc: "反弹 Shell · 下载命令 · 提权速查",
    color: "phase-post",
    toolIds: ["redteam.shell", "redteam.download", "redteam.msf", "redteam.av"],
  },
] as const;

const QUICK_LINKS = [
  { toolId: WIKI_TOOL_ID, wikiArticleId: "pentest-flow", label: "渗透流程", hint: "Wiki" },
  { toolId: "launcher.home", label: "工具集成", hint: "Launcher" },
  { toolId: "pentest.builder", label: "Payload", hint: "构造" },
  { toolId: "recon.js", label: "JsFinder", hint: "搜集" },
  { toolId: "hash.all", label: "哈希大全", hint: "密码学" },
  { toolId: "auth.jwt-sec", label: "JWT 审计", hint: "认证" },
] as const;

const HOT_EXTERNAL = EXTERNAL_TOOLS.filter((t) => t.hot).slice(0, 4);

type DashboardProps = ModuleViewProps & {
  recentToolIds?: string[];
};

export function DashboardModule({ onNavigate, onNavigateTool, recentToolIds = [] }: DashboardProps) {
  const wikiStats = getWikiStats();
  const recentTools = recentToolIds
    .map((id) => getTool(id))
    .filter((t): t is ToolDef => !!t && t.id !== "dashboard.home")
    .slice(0, 6);

  function go(target: NavigateTarget) {
    if (onNavigate) {
      onNavigate(target);
      return;
    }
    if (target.toolId) {
      onNavigateTool?.(target.toolId, target.wikiArticleId ? { wikiArticleId: target.wikiArticleId } : undefined);
    }
  }

  function goTool(toolId: string, options?: { wikiArticleId?: string }) {
    go({ mode: modeFromToolId(toolId), toolId, wikiArticleId: options?.wikiArticleId });
  }

  return (
    <div className="pentest-dashboard">
      <section className="dash-hero">
        <div className="dash-hero-text">
          <p className="dash-eyebrow mono">// authorized testing only</p>
          <h2>渗透测试工作台</h2>
          <p>按阶段组织工具与知识库，从信息搜集到后渗透一站完成。</p>
        </div>
        <div className="dash-hero-stats">
          <div className="dash-stat">
            <strong>{wikiStats.total}</strong>
            <span>Wiki 条目</span>
          </div>
          <div className="dash-stat">
            <strong>{wikiStats.categories.length}</strong>
            <span>知识分类</span>
          </div>
          <div className="dash-stat">
            <strong>{EXTERNAL_TOOLS.length}</strong>
            <span>外部工具</span>
          </div>
        </div>
      </section>

      <section className="dash-section">
        <h3 className="dash-section-title">渗透阶段</h3>
        <div className="dash-phases">
          {PHASES.map((phase, i) => (
            <button
              key={phase.id}
              type="button"
              className={`dash-phase-card ${phase.color}`}
              onClick={() => go({ mode: "tools", toolId: phase.toolIds[0], group: phase.group })}
            >
              <span className="dash-phase-num mono">0{i + 1}</span>
              <strong>{phase.label}</strong>
              <span className="dash-phase-desc">{phase.desc}</span>
              <div className="dash-phase-tools">
                {phase.toolIds.map((id) => {
                  const tool = getTool(id);
                  if (!tool) return null;
                  return (
                    <span
                      key={id}
                      className="dash-phase-tool"
                      onClick={(e) => {
                        e.stopPropagation();
                        go({ mode: "tools", toolId: id, group: phase.group });
                      }}
                      role="presentation"
                    >
                      {tool.name}
                    </span>
                  );
                })}
              </div>
            </button>
          ))}
        </div>
      </section>

      <div className="dash-grid">
        <section className="dash-section">
          <h3 className="dash-section-title">快捷入口</h3>
          <div className="dash-quick-grid">
            {QUICK_LINKS.map((item) => {
              const tool = getTool(item.toolId);
              if (!tool) return null;
              const wikiArticleId = "wikiArticleId" in item ? item.wikiArticleId : undefined;
              return (
                <button
                  key={item.toolId + (wikiArticleId ?? "")}
                  type="button"
                  className="dash-quick-card"
                  onClick={() =>
                    go({
                      mode: item.toolId === WIKI_TOOL_ID ? "wiki" : modeFromToolId(item.toolId),
                      toolId: item.toolId,
                      wikiArticleId,
                    })
                  }
                >
                  <span className="dash-quick-hint">{item.hint}</span>
                  <strong>{item.label}</strong>
                  <span>{tool.description}</span>
                </button>
              );
            })}
          </div>
        </section>

        <section className="dash-section">
          <h3 className="dash-section-title">外部工具</h3>
          <div className="dash-external-list">
            {HOT_EXTERNAL.map((tool) => (
              <button
                key={tool.id}
                type="button"
                className="dash-external-row"
                onClick={() => go({ mode: "integrations", toolId: "launcher.home" })}
              >
                <div>
                  <strong>{tool.name}</strong>
                  <span>{tool.category}</span>
                </div>
                <span className="dash-external-type mono">{tool.interface}</span>
              </button>
            ))}
          </div>
          <button
            type="button"
            className="dash-link-btn"
            onClick={() => go({ mode: "integrations", toolId: "launcher.home" })}
          >
            打开工具集成 →
          </button>
        </section>
      </div>

      {recentTools.length > 0 && (
        <section className="dash-section">
          <h3 className="dash-section-title">最近使用</h3>
          <div className="dash-recent-row">
            {recentTools.map((tool) => (
              <button key={tool.id} type="button" className="dash-recent-chip" onClick={() => goTool(tool.id)}>
                <strong>{tool.name}</strong>
                <span>{getToolGroup(tool)}</span>
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
