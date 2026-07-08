import { openUrl } from "@tauri-apps/plugin-opener";
import { useEffect, useMemo, useState } from "react";
import { useCopy } from "../../components/ui";
import {
  WIKI_ARTICLES,
  WIKI_CATEGORIES,
  getCategoryByName,
  getWikiArticle,
  getWikiStats,
  type WikiArticle,
} from "../../data/wiki";
import { getWikiRelatedTools } from "../../data/wiki/relatedTools";
import { getTool } from "../registry";
import { WIKI_TOOL_ID, type ModuleViewProps } from "../types";
import { modeFromToolId } from "../../navigation/modes";

const DEFAULT_ARTICLE = WIKI_ARTICLES[0]?.id ?? "pentest-flow";

export function WikiModule({ activeTab = DEFAULT_ARTICLE, wikiArticleId, onNavigate }: ModuleViewProps) {
  const [articleId, setArticleId] = useState(wikiArticleId ?? activeTab ?? DEFAULT_ARTICLE);
  const [view, setView] = useState<"steps" | "chain" | "refs">("steps");
  const [search, setSearch] = useState("");
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
  const copy = useCopy();
  const stats = useMemo(() => getWikiStats(), []);

  const article = getWikiArticle(articleId) ?? WIKI_ARTICLES[0];
  const activeCategory = getCategoryByName(article.category);
  const relatedTools = useMemo(
    () =>
      getWikiRelatedTools(articleId)
        .map((id) => getTool(id))
        .filter((t): t is NonNullable<typeof t> => !!t),
    [articleId],
  );

  useEffect(() => {
    if (wikiArticleId) {
      setArticleId(wikiArticleId);
      return;
    }
    if (activeTab && activeTab !== "home") setArticleId(activeTab);
  }, [wikiArticleId, activeTab]);

  useEffect(() => {
    const cat = WIKI_CATEGORIES.find((c) =>
      WIKI_ARTICLES.some((a) => a.id === articleId && a.category === c.name),
    );
    if (cat) {
      setCollapsed((prev) => ({ ...prev, [cat.id]: false }));
    }
  }, [articleId]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return WIKI_ARTICLES;
    return WIKI_ARTICLES.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        a.tags.some((t) => t.toLowerCase().includes(q)) ||
        a.category.toLowerCase().includes(q),
    );
  }, [search]);

  const grouped = useMemo(() => {
    return WIKI_CATEGORIES.map((cat) => ({
      cat,
      items: filtered.filter((a) => a.category === cat.name),
    })).filter((g) => g.items.length > 0);
  }, [filtered]);

  const toggleCategory = (id: string) => {
    setCollapsed((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const selectArticle = (item: WikiArticle) => {
    setArticleId(item.id);
    setView("steps");
    onNavigate?.({ mode: "wiki", toolId: WIKI_TOOL_ID, wikiArticleId: item.id });
  };

  return (
    <div className="wiki-layout">
      <aside className="wiki-sidebar">
        <div className="wiki-sidebar-head">
          <div className="wiki-sidebar-title">渗透知识库</div>
          <div className="wiki-sidebar-meta">
            {stats.total} 篇 · {stats.categories.length} 个分区
          </div>
        </div>

        <input
          className="wiki-search"
          placeholder="搜索标题、标签、分区…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="wiki-cat-list">
          {grouped.length === 0 ? (
            <p className="wiki-empty">无匹配文章</p>
          ) : (
            grouped.map(({ cat, items }) => {
              const isCollapsed = search.trim() ? false : (collapsed[cat.id] ?? false);
              return (
                <div key={cat.id} className={`wiki-cat${isCollapsed ? "" : " expanded"}`}>
                  <button
                    type="button"
                    className="wiki-cat-head"
                    onClick={() => toggleCategory(cat.id)}
                    aria-expanded={!isCollapsed}
                  >
                    <span className="wiki-cat-icon">{cat.icon}</span>
                    <span className="wiki-cat-info">
                      <span className="wiki-cat-name">{cat.name}</span>
                      <span className="wiki-cat-desc">{cat.description}</span>
                    </span>
                    <span className="wiki-cat-count">{items.length}</span>
                    <span className="wiki-cat-chevron">{isCollapsed ? "▸" : "▾"}</span>
                  </button>
                  {!isCollapsed && (
                    <div className="wiki-cat-items">
                      {items.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          className={articleId === item.id ? "wiki-link active" : "wiki-link"}
                          onClick={() => selectArticle(item)}
                        >
                          {item.title.split(" · ").slice(1).join(" · ") || item.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>

      <div className="wiki-content">
        <div className="wiki-breadcrumb">
          {activeCategory && (
            <span className="wiki-breadcrumb-cat">
              {activeCategory.icon} {activeCategory.name}
            </span>
          )}
          <span className="wiki-breadcrumb-sep">/</span>
          <span>{article.title}</span>
        </div>

        <div className="wiki-header">
          <div>
            <h2>{article.title}</h2>
            <p>{article.summary}</p>
            <div className="wiki-tags">
              {article.tags.map((t) => (
                <span key={t} className="wiki-tag">
                  {t}
                </span>
              ))}
            </div>
            {relatedTools.length > 0 && (
              <div className="wiki-related-tools">
                <span className="wiki-related-label">相关工具</span>
                {relatedTools.map((tool) => (
                  <button
                    key={tool.id}
                    type="button"
                    className="wiki-related-btn"
                    onClick={() =>
                      onNavigate?.({
                        mode: modeFromToolId(tool.id),
                        toolId: tool.id,
                        group: tool.group,
                      })
                    }
                  >
                    打开 {tool.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <div className="wiki-prereq">
            <strong>前置条件</strong>
            <ul>
              {article.prerequisites.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="wiki-tabs">
          <button
            type="button"
            className={view === "steps" ? "wiki-tab active" : "wiki-tab"}
            onClick={() => setView("steps")}
          >
            执行步骤 ({article.steps.length})
          </button>
          <button
            type="button"
            className={view === "chain" ? "wiki-tab active" : "wiki-tab"}
            onClick={() => setView("chain")}
          >
            攻击链
          </button>
          <button
            type="button"
            className={view === "refs" ? "wiki-tab active" : "wiki-tab"}
            onClick={() => setView("refs")}
          >
            参考链接 ({article.references?.length ?? 0})
          </button>
        </div>

        {view === "steps" && (
          <div className="wiki-steps">
            {article.steps.map((step, i) => (
              <section key={step.title} className="wiki-step-card">
                <div className="wiki-step-head">
                  <h3>{step.title}</h3>
                  <span className="wiki-step-num">Step {i + 1}</span>
                </div>
                <p>{step.description}</p>
                {step.tips && <div className="wiki-tip">{step.tips}</div>}
                <div className="wiki-payloads">
                  {step.payloads.map((p) => (
                    <div key={p} className="wiki-payload-row">
                      <code>{p}</code>
                      <button type="button" className="ghost" onClick={() => copy(p)}>
                        复制
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {view === "chain" && (
          <div className="wiki-chain">
            {(article.chain ?? ["暂无攻击链数据"]).map((node, i) => (
              <div key={node} className="wiki-chain-node">
                <span>{node}</span>
                {i < (article.chain?.length ?? 0) - 1 && (
                  <span className="wiki-chain-arrow">→</span>
                )}
              </div>
            ))}
          </div>
        )}

        {view === "refs" && (
          <div className="wiki-refs">
            {(article.references ?? []).length === 0 ? (
              <p className="wiki-empty">暂无外部参考</p>
            ) : (
              article.references!.map((ref) => (
                <button
                  key={ref.url}
                  type="button"
                  className="wiki-ref-link"
                  onClick={() => openUrl(ref.url)}
                >
                  {ref.label} ↗
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
