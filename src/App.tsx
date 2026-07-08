import { useCallback, useEffect, useMemo, useState } from "react";
import { getVersion } from "@tauri-apps/api/app";
import { openUrl } from "@tauri-apps/plugin-opener";
import "./App.css";
import { Popover } from "./components/Popover";
import { SearchModal } from "./components/SearchModal";
import {
  BrandMark,
  IconHistory,
  IconMoon,
  IconSearch,
  IconSettings,
  IconStar,
  IconSun,
  WorkspaceIcon,
} from "./components/Icons";
import { usePersistedState } from "./hooks/usePersistedState";
import {
  APP_MODES,
  DEFAULT_TOOLS_TOOL_ID,
  LAUNCHER_TOOL_ID,
  WIKI_ARTICLE_DEFAULT,
  defaultToolIdForMode,
  isOperationalModule,
  modeFromToolId,
  type AppMode,
  type NavigateTarget,
} from "./navigation/modes";
import { getToolRelatedWiki } from "./data/wiki/relatedTools";
import {
  DEFAULT_TOOL_ID,
  GROUP_META,
  WIKI_TOOL_ID,
  WORKSPACES,
  getGroupPhase,
  getGroupedTools,
  getTool,
  getToolGroup,
  getWorkspaceLabel,
  renderModuleView,
  type ToolDef,
} from "./tools";
import { api, type UpdateCheckResult } from "./tools/api/commands";

function App() {
  const [theme, setTheme] = usePersistedState<"light" | "dark">("dt-theme", "dark");
  const [showAuxTools, setShowAuxTools] = usePersistedState("dt-aux-tools", false);
  const [showRecent, setShowRecent] = usePersistedState("dt-show-recent", true);
  const [favorites, setFavorites] = usePersistedState<string[]>("dt-favorites", [
    "dashboard.home",
    "pentest.builder",
    "recon.js",
    "launcher.home",
  ]);
  const [recent, setRecent] = usePersistedState<string[]>("dt-recent", [DEFAULT_TOOL_ID]);
  const [activeToolId, setActiveToolId] = usePersistedState("dt-active-tool", DEFAULT_TOOL_ID);
  const [appMode, setAppMode] = usePersistedState<AppMode>("dt-app-mode", "home");
  const [activeGroups, setActiveGroups] = usePersistedState<Record<string, string>>("dt-active-groups", {});
  const [wikiArticleId, setWikiArticleId] = usePersistedState("dt-wiki-article", WIKI_ARTICLE_DEFAULT);
  const [searchOpen, setSearchOpen] = useState(false);
  const [recentOpen, setRecentOpen] = useState(false);
  const [favOpen, setFavOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [sidebarSearch, setSidebarSearch] = useState("");
  const [appVersion, setAppVersion] = useState<string | null>(null);
  const [updateChecking, setUpdateChecking] = useState(false);
  const [updateResult, setUpdateResult] = useState<UpdateCheckResult | null>(null);

  useEffect(() => {
    if (localStorage.getItem("dt-app-mode-migrated")) return;
    setAppMode(modeFromToolId(activeToolId));
    localStorage.setItem("dt-app-mode-migrated", "1");
  }, [activeToolId, setAppMode]);

  useEffect(() => {
    getVersion().then(setAppVersion).catch(() => setAppVersion(null));
  }, []);

  const handleCheckUpdate = useCallback(async () => {
    setUpdateChecking(true);
    setUpdateResult(null);
    try {
      const result = await api.checkUpdate();
      setUpdateResult(result);
    } catch (error) {
      setUpdateResult({
        current_version: appVersion ?? "unknown",
        latest_version: null,
        has_update: false,
        release_url: null,
        release_notes: null,
        published_at: null,
        error: String(error),
      });
    } finally {
      setUpdateChecking(false);
    }
  }, [appVersion]);

  const activeTool = getTool(activeToolId) ?? getTool(DEFAULT_TOOLS_TOOL_ID)!;
  const displayTool = useMemo(() => {
    if (appMode === "home") return getTool("dashboard.home")!;
    if (appMode === "wiki") return getTool(WIKI_TOOL_ID)!;
    if (appMode === "integrations") return getTool(LAUNCHER_TOOL_ID)!;
    return activeTool;
  }, [appMode, activeTool]);

  const activeWorkspace = appMode === "tools" ? activeTool.workspace : displayTool.workspace;
  const activeGroup = activeGroups[activeWorkspace] ?? getToolGroup(activeTool);
  const activePhase = GROUP_META[activeGroup];

  const visibleWorkspaces = useMemo(
    () => WORKSPACES.filter((w) => w.id !== "dev" || showAuxTools),
    [showAuxTools],
  );

  const groupedTools = useMemo(
    () => getGroupedTools(activeWorkspace, { operationalOnly: true }),
    [activeWorkspace],
  );

  const filteredGroupedTools = useMemo(() => {
    const q = sidebarSearch.trim().toLowerCase();
    if (!q) return groupedTools;
    return groupedTools
      .map(({ group, tools }) => ({
        group,
        tools: tools.filter(
          (t) =>
            t.name.toLowerCase().includes(q) ||
            t.description.toLowerCase().includes(q) ||
            t.keywords.some((k) => k.toLowerCase().includes(q)),
        ),
      }))
      .filter((g) => g.tools.length > 0);
  }, [groupedTools, sidebarSearch]);

  const sidebarGroups = sidebarSearch.trim() ? filteredGroupedTools : groupedTools;

  const favoriteTools = useMemo(
    () =>
      favorites
        .map((id) => getTool(id))
        .filter((t): t is ToolDef => !!t && (showAuxTools || t.workspace !== "dev")),
    [favorites, showAuxTools],
  );

  const recentTools = useMemo(
    () =>
      recent
        .map((id) => getTool(id))
        .filter((t): t is ToolDef => !!t && (showAuxTools || t.workspace !== "dev"))
        .slice(0, 8),
    [recent, showAuxTools],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (!showAuxTools && appMode === "tools" && activeTool.workspace === "dev") {
      setActiveToolId(DEFAULT_TOOLS_TOOL_ID);
    }
  }, [showAuxTools, activeTool.workspace, appMode, setActiveToolId]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const navigate = useCallback(
    (target: NavigateTarget) => {
      const nextMode = target.mode ?? (target.toolId ? modeFromToolId(target.toolId) : appMode);
      setAppMode(nextMode);

      if (target.wikiArticleId) {
        setWikiArticleId(target.wikiArticleId);
      }

      const toolId = target.toolId ?? defaultToolIdForMode(nextMode);
      const tool = getTool(toolId);
      if (tool) {
        setActiveToolId(tool.id);
        if (isOperationalModule(tool.module)) {
          const group = target.group ?? getToolGroup(tool);
          setActiveGroups((prev) => ({ ...prev, [tool.workspace]: group }));
          setRecent((prev) => [tool.id, ...prev.filter((id) => id !== tool.id)].slice(0, 12));
        }
      }

      setRecentOpen(false);
      setFavOpen(false);
      setSearchOpen(false);
    },
    [appMode, setActiveGroups, setActiveToolId, setAppMode, setRecent, setWikiArticleId],
  );

  const selectTool = useCallback(
    (tool: ToolDef, options?: { wikiArticleId?: string }) => {
      navigate({
        mode: modeFromToolId(tool.id),
        toolId: tool.id,
        wikiArticleId: options?.wikiArticleId,
      });
    },
    [navigate],
  );

  const toggleFavorite = useCallback(
    (toolId: string) => {
      setFavorites((prev) =>
        prev.includes(toolId) ? prev.filter((id) => id !== toolId) : [toolId, ...prev].slice(0, 12),
      );
    },
    [setFavorites],
  );

  const selectGroup = useCallback(
    (group: string) => {
      setActiveGroups((prev) => ({ ...prev, [activeWorkspace]: group }));
      const tools = groupedTools.find((g) => g.group === group)?.tools;
      if (tools && !tools.some((t) => t.id === activeToolId) && tools[0]) {
        navigate({ mode: "tools", toolId: tools[0].id, group });
      }
    },
    [activeWorkspace, setActiveGroups, groupedTools, activeToolId, navigate],
  );

  const switchMode = useCallback(
    (mode: AppMode) => {
      navigate({ mode, toolId: defaultToolIdForMode(mode) });
    },
    [navigate],
  );

  const isToolsMode = appMode === "tools";
  const isSecurityContext = isToolsMode && activeWorkspace === "security";
  const isFullPageMode = appMode === "home" || appMode === "wiki" || appMode === "integrations";
  const showContentHeader = isToolsMode && isOperationalModule(displayTool.module);
  const relatedWikiLinks = useMemo(
    () => getToolRelatedWiki(displayTool.id),
    [displayTool.id],
  );

  return (
    <div
      className={`app-shell${isSecurityContext ? " security-context" : ""}`}
      data-mode={appMode}
      data-workspace={activeWorkspace}
    >
      <header className="topbar">
        <button type="button" className="brand" onClick={() => switchMode("home")} title="返回首页">
          <BrandMark className="brand-mark" />
          <div>
            <strong>PentKit</strong>
            <span>渗透工具箱 · 本地安全研究</span>
          </div>
        </button>

        <nav className="mode-tabs" aria-label="主导航">
          {APP_MODES.map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={appMode === tab.id ? "mode-tab active" : "mode-tab"}
              onClick={() => switchMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </nav>

        {isSecurityContext && activePhase && (
          <div className="phase-indicator">
            <span className="phase-indicator-label">当前阶段</span>
            <span className={`phase-badge phase-${getGroupPhase(activeGroup)}`}>{activePhase.label}</span>
          </div>
        )}

        <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)}>
          <IconSearch className="icon-sm" />
          <span>搜索工具与 Wiki</span>
          <kbd>⌘K</kbd>
        </button>

        <div className="topbar-actions">
          {showRecent && (
            <Popover
              open={recentOpen}
              onClose={() => setRecentOpen(false)}
              anchor={
                <button
                  type="button"
                  className={recentOpen ? "icon-btn active" : "icon-btn"}
                  title="最近使用"
                  onClick={() => {
                    setRecentOpen((v) => !v);
                    setFavOpen(false);
                    setSettingsOpen(false);
                  }}
                >
                  <IconHistory className="icon-sm" />
                </button>
              }
            >
              <div className="popover-title">最近使用</div>
              {recentTools.length === 0 ? (
                <div className="popover-empty">暂无记录</div>
              ) : (
                recentTools.map((tool) => (
                  <QuickToolRow
                    key={tool.id}
                    tool={tool}
                    active={activeToolId === tool.id}
                    onSelect={() => selectTool(tool)}
                  />
                ))
              )}
            </Popover>
          )}

          <Popover
            open={favOpen}
            onClose={() => setFavOpen(false)}
            anchor={
              <button
                type="button"
                className={favOpen || favorites.includes(activeToolId) ? "icon-btn favorited active" : "icon-btn"}
                title="收藏"
                onClick={() => {
                  setFavOpen((v) => !v);
                  setRecentOpen(false);
                  setSettingsOpen(false);
                }}
              >
                <IconStar className="icon-sm" filled={favorites.includes(activeToolId)} />
              </button>
            }
          >
            <div className="popover-title">收藏</div>
            {favoriteTools.length === 0 ? (
              <div className="popover-empty">点击工具页星标添加收藏</div>
            ) : (
              favoriteTools.map((tool) => (
                <QuickToolRow
                  key={tool.id}
                  tool={tool}
                  active={activeToolId === tool.id}
                  onSelect={() => selectTool(tool)}
                />
              ))
            )}
          </Popover>

          <Popover
            open={settingsOpen}
            onClose={() => setSettingsOpen(false)}
            anchor={
              <button
                type="button"
                className={settingsOpen ? "icon-btn active" : "icon-btn"}
                title="偏好设置"
                onClick={() => {
                  setSettingsOpen((v) => !v);
                  setRecentOpen(false);
                  setFavOpen(false);
                }}
              >
                <IconSettings className="icon-sm" />
              </button>
            }
          >
            <div className="popover-title">偏好设置</div>
            <label className="popover-setting">
              <input type="checkbox" checked={showRecent} onChange={(e) => setShowRecent(e.target.checked)} />
              <span>显示「最近使用」按钮</span>
            </label>
            <label className={`popover-setting${showAuxTools ? " active-aux" : ""}`}>
              <input type="checkbox" checked={showAuxTools} onChange={(e) => setShowAuxTools(e.target.checked)} />
              <span>显示辅助工具（编解码、文本等）</span>
            </label>
            <button type="button" className="popover-action" onClick={() => setRecent([])}>
              清空最近使用记录
            </button>

            <div className="popover-divider" />

            <div className="popover-title">关于</div>
            <div className="popover-version">
              当前版本 <span className="mono">v{appVersion ?? "…"}</span>
            </div>
            <button
              type="button"
              className="popover-action"
              disabled={updateChecking}
              onClick={handleCheckUpdate}
            >
              {updateChecking ? "检查中…" : "检查更新"}
            </button>
            {updateResult && (
              <div className={`popover-update-result${updateResult.has_update ? " has-update" : ""}`}>
                {updateResult.error ? (
                  <span className="update-msg error">{updateResult.error}</span>
                ) : updateResult.has_update ? (
                  <>
                    <span className="update-msg">
                      发现新版本 <strong className="mono">{updateResult.latest_version}</strong>
                    </span>
                    {updateResult.release_url && (
                      <button
                        type="button"
                        className="popover-action accent"
                        onClick={() => openUrl(updateResult.release_url!)}
                      >
                        前往下载
                      </button>
                    )}
                  </>
                ) : (
                  <span className="update-msg">已是最新版本</span>
                )}
              </div>
            )}
          </Popover>

          <button
            type="button"
            className="icon-btn"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            title="切换主题"
          >
            {theme === "light" ? <IconMoon className="icon-sm" /> : <IconSun className="icon-sm" />}
          </button>
        </div>
      </header>

      <div className="app-body">
        {isToolsMode && (
          <nav className="workspace-rail">
            {visibleWorkspaces.map((ws) => (
              <button
                key={ws.id}
                type="button"
                className={`ws-btn${activeWorkspace === ws.id ? " active" : ""}${ws.id === "security" ? " ws-security" : ""}${ws.id === "dev" ? " ws-aux" : ""}`}
                title={ws.description}
                onClick={() => {
                  const savedGroup = activeGroups[ws.id];
                  const groups = getGroupedTools(ws.id, { operationalOnly: true });
                  const tool =
                    groups.find((g) => g.group === savedGroup)?.tools[0] ?? groups[0]?.tools[0];
                  if (tool) navigate({ mode: "tools", toolId: tool.id });
                }}
              >
                <WorkspaceIcon id={ws.id} className="icon-md" />
                <span>{ws.name}</span>
              </button>
            ))}
          </nav>
        )}

        {isToolsMode && (
          <aside className="tool-sidebar">
            <div className="tool-sidebar-search">
              <input
                type="search"
                placeholder="过滤当前工作区工具…"
                value={sidebarSearch}
                onChange={(e) => setSidebarSearch(e.target.value)}
              />
            </div>
            <div className={`sidebar-accordion${isSecurityContext ? " phased" : ""}`}>
              {sidebarGroups.length === 0 ? (
                <div className="tool-list-empty">无匹配工具</div>
              ) : (
                sidebarGroups.map(({ group, tools }) => {
                  const expanded = sidebarSearch.trim() ? true : activeGroup === group;
                  const phase = getGroupPhase(group);
                  const meta = GROUP_META[group];
                  return (
                    <div
                      key={group}
                      className={`sidebar-accordion-item phase-${phase}${expanded ? " expanded" : ""}`}
                    >
                      <button
                        type="button"
                        className="sidebar-accordion-head"
                        onClick={() => selectGroup(group)}
                        aria-expanded={expanded}
                      >
                        {isSecurityContext && meta && (
                          <span className="sidebar-accordion-phase mono">{meta.label}</span>
                        )}
                        <span className="sidebar-accordion-name">{group}</span>
                        <span className="sidebar-accordion-count">{tools.length}</span>
                      </button>
                      {expanded && (
                        <div className="sidebar-accordion-body">
                          {tools.map((tool) => (
                            <ToolNavItem
                              key={tool.id}
                              tool={tool}
                              active={activeToolId === tool.id}
                              favorited={favorites.includes(tool.id)}
                              onSelect={() => navigate({ mode: "tools", toolId: tool.id, group })}
                              onToggleFavorite={() => toggleFavorite(tool.id)}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        )}

        <main className={`content${isFullPageMode ? " content-full" : ""}`}>
          {isSecurityContext && (
            <div className="security-banner">
              <span className="mono">[!]</span> 安全研究工具仅用于授权测试与学习，请勿用于未授权环境。
            </div>
          )}

          {showContentHeader && (
            <div className="content-header">
              <div>
                <nav className="tool-breadcrumb" aria-label="面包屑">
                  <button type="button" onClick={() => switchMode("tools")}>
                    工具
                  </button>
                  <span className="tool-breadcrumb-sep">/</span>
                  <span>{getToolGroup(displayTool)}</span>
                  <span className="tool-breadcrumb-sep">/</span>
                  <span className="tool-breadcrumb-current">{displayTool.name}</span>
                </nav>
                <h1>{displayTool.name}</h1>
                <p>{displayTool.description}</p>
                {relatedWikiLinks.length > 0 && (
                  <div className="tool-wiki-links">
                    {relatedWikiLinks.map((link) => (
                      <button
                        key={link.articleId}
                        type="button"
                        className="tool-wiki-link"
                        onClick={() =>
                          navigate({ mode: "wiki", toolId: WIKI_TOOL_ID, wikiArticleId: link.articleId })
                        }
                      >
                        Wiki · {link.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="content-header-actions">
                <button
                  type="button"
                  className={favorites.includes(displayTool.id) ? "icon-btn favorited" : "icon-btn"}
                  onClick={() => toggleFavorite(displayTool.id)}
                  title="收藏"
                >
                  <IconStar className="icon-sm" filled={favorites.includes(displayTool.id)} />
                </button>
                {activePhase && (
                  <span className={`badge phase-badge phase-${getGroupPhase(activeGroup)}`}>
                    {activePhase.label}
                  </span>
                )}
                <span className="badge subtle">{getToolGroup(displayTool)}</span>
                <span className={`badge${isSecurityContext ? " badge-security" : ""}`}>
                  {getWorkspaceLabel(displayTool.workspace)}
                </span>
              </div>
            </div>
          )}

          <div
            className={`content-body${appMode === "home" ? " dashboard-body" : ""}`}
            key={`${appMode}-${displayTool.id}-${wikiArticleId}`}
          >
            {renderModuleView(displayTool.module, {
              activeTab: displayTool.tab,
              wikiArticleId: displayTool.module === "wiki" ? wikiArticleId : undefined,
              hideTabs: true,
              onNavigate: navigate,
              onNavigateTool: (toolId, options) => navigate({ toolId, ...options }),
              recentToolIds: recent,
            })}
          </div>
        </main>
      </div>

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onNavigate={navigate}
        showAuxTools={showAuxTools}
      />
    </div>
  );
}

function QuickToolRow({
  tool,
  active,
  onSelect,
}: {
  tool: ToolDef;
  active: boolean;
  onSelect: () => void;
}) {
  return (
    <button type="button" className={active ? "quick-tool-row active" : "quick-tool-row"} onClick={onSelect}>
      <strong>{tool.name}</strong>
      <span>{getWorkspaceLabel(tool.workspace)}</span>
    </button>
  );
}

function ToolNavItem({
  tool,
  active,
  favorited,
  onSelect,
  onToggleFavorite,
}: {
  tool: ToolDef;
  active: boolean;
  favorited: boolean;
  onSelect: () => void;
  onToggleFavorite: () => void;
}) {
  return (
    <div className={active ? "tool-nav-item active" : "tool-nav-item"}>
      <button type="button" className="tool-nav-btn" onClick={onSelect} title={tool.description}>
        <span className="tool-nav-name">{tool.name}</span>
        <span className="tool-nav-desc">{tool.description}</span>
      </button>
      <button type="button" className="tool-fav-btn" onClick={onToggleFavorite} title="收藏">
        <IconStar className="icon-xs" filled={favorited} />
      </button>
    </div>
  );
}

export default App;
