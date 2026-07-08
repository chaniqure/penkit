import type { ModuleId } from "../tools/types";

export type AppMode = "home" | "tools" | "wiki" | "integrations";

export const APP_MODES: { id: AppMode; label: string }[] = [
  { id: "home", label: "首页" },
  { id: "tools", label: "工具" },
  { id: "wiki", label: "Wiki" },
  { id: "integrations", label: "集成" },
];

export const MODE_ONLY_MODULES: ModuleId[] = ["dashboard", "wiki", "launcher"];

export const WIKI_ARTICLE_DEFAULT = "pentest-flow";
export const LAUNCHER_TOOL_ID = "launcher.home";
export const DEFAULT_TOOLS_TOOL_ID = "pentest.builder";

export type NavigateTarget = {
  mode?: AppMode;
  toolId?: string;
  wikiArticleId?: string;
  workspace?: "dev" | "crypto" | "network" | "security";
  group?: string;
};

export function isOperationalModule(module: ModuleId): boolean {
  return !MODE_ONLY_MODULES.includes(module);
}

export function modeFromModule(module: ModuleId): AppMode {
  if (module === "dashboard") return "home";
  if (module === "wiki") return "wiki";
  if (module === "launcher") return "integrations";
  return "tools";
}

export function modeFromToolId(toolId: string): AppMode {
  const prefix = toolId.split(".")[0] as ModuleId;
  return modeFromModule(prefix);
}

export function defaultToolIdForMode(mode: AppMode): string {
  switch (mode) {
    case "home":
      return "dashboard.home";
    case "wiki":
      return "wiki.home";
    case "integrations":
      return LAUNCHER_TOOL_ID;
    case "tools":
      return DEFAULT_TOOLS_TOOL_ID;
  }
}
