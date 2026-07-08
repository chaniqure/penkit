export type ModuleId =
  | "encode"
  | "hash"
  | "crypto"
  | "auth"
  | "generator"
  | "network"
  | "text"
  | "pentest"
  | "recon"
  | "redteam"
  | "java"
  | "utility"
  | "wiki"
  | "launcher"
  | "dashboard";

export type WorkspaceId = "dev" | "crypto" | "network" | "security";

export type ToolDef = {
  id: string;
  module: ModuleId;
  tab: string;
  group: string;
  name: string;
  description: string;
  workspace: WorkspaceId;
  keywords: string[];
};

import type { NavigateTarget } from "../navigation/modes";

export type ModuleViewProps = {
  activeTab?: string;
  wikiArticleId?: string;
  hideTabs?: boolean;
  onNavigate?: (target: NavigateTarget) => void;
  onNavigateTool?: (toolId: string, options?: { wikiArticleId?: string }) => void;
  recentToolIds?: string[];
};

export const FULL_PAGE_MODULES: ModuleId[] = ["wiki", "launcher", "dashboard"];

export const WIKI_TOOL_ID = "wiki.home";
