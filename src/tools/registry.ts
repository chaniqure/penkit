import { isOperationalModule } from "../navigation/modes";
import { WIKI_ARTICLES } from "../data/wiki";
import type { ToolDef, WorkspaceId } from "./types";

export const WORKSPACES: {
  id: WorkspaceId;
  name: string;
  description: string;
  icon: string;
}[] = [
  { id: "security", name: "渗透工作台", description: "搜集、利用、后渗透、Wiki", icon: "security" },
  { id: "crypto", name: "编解码", description: "哈希、加密、JWT 认证", icon: "crypto" },
  { id: "network", name: "网络分析", description: "URL、IP、HTTP 工具", icon: "network" },
  { id: "dev", name: "辅助工具", description: "文本、生成器、日常实用", icon: "dev" },
];

export const GROUP_META: Record<string, { phase: string; label: string }> = {
  "渗透首页": { phase: "home", label: "总览" },
  "知识 Wiki": { phase: "intel", label: "知识" },
  "工具集成": { phase: "tools", label: "集成" },
  "信息搜集": { phase: "recon", label: "搜集" },
  "漏洞利用": { phase: "exploit", label: "利用" },
  "后渗透": { phase: "post", label: "后渗透" },
  "Java 安全": { phase: "exploit", label: "Java" },
};

export function getWorkspaceLabel(id: WorkspaceId): string {
  return WORKSPACES.find((w) => w.id === id)?.name ?? id;
}

export function getGroupPhase(group: string): string {
  return GROUP_META[group]?.phase ?? "default";
}

export const TOOLS: ToolDef[] = [
  // dev — encode
  { id: "encode.b64", module: "encode", tab: "b64", group: "编解码", name: "Base64", description: "Base64 编码与解码", workspace: "dev", keywords: ["base64", "编码", "解码"] },
  { id: "encode.b64url", module: "encode", tab: "b64url", group: "编解码", name: "Base64URL", description: "URL 安全 Base64", workspace: "dev", keywords: ["base64url", "jwt"] },
  { id: "encode.b32", module: "encode", tab: "b32", group: "编解码", name: "Base32", description: "Base32 编码与解码", workspace: "dev", keywords: ["base32"] },
  { id: "encode.url", module: "encode", tab: "url", group: "编解码", name: "URL 编码", description: "百分号编码", workspace: "dev", keywords: ["url", "encode", "percent"] },
  { id: "encode.hex", module: "encode", tab: "hex", group: "编解码", name: "Hex", description: "十六进制编解码", workspace: "dev", keywords: ["hex", "十六进制"] },
  { id: "encode.bin", module: "encode", tab: "bin", group: "编解码", name: "Binary", description: "二进制与文本互转", workspace: "dev", keywords: ["binary", "二进制"] },
  { id: "encode.html", module: "encode", tab: "html", group: "编解码", name: "HTML 实体", description: "HTML 实体编码", workspace: "dev", keywords: ["html", "entity"] },
  { id: "encode.unicode", module: "encode", tab: "unicode", group: "编解码", name: "Unicode", description: "Unicode 转义", workspace: "dev", keywords: ["unicode", "\\u"] },
  { id: "encode.rot13", module: "encode", tab: "rot13", group: "编解码", name: "ROT13", description: "ROT13 旋转加密", workspace: "dev", keywords: ["rot13"] },
  { id: "encode.ascii", module: "encode", tab: "ascii", group: "编解码", name: "ASCII 分析", description: "字符码点分析", workspace: "dev", keywords: ["ascii", "字符"] },
  { id: "encode.pwsh", module: "encode", tab: "pwsh", group: "编解码", name: "PowerShell", description: "生成 EncodedCommand", workspace: "dev", keywords: ["powershell", "pwsh"] },
  { id: "encode.docker", module: "encode", tab: "docker", group: "编解码", name: "Docker Auth", description: "解码 Docker 认证", workspace: "dev", keywords: ["docker", "registry"] },
  { id: "encode.ldap", module: "encode", tab: "ldap", group: "编解码", name: "LDAP 转义", description: "LDAP 特殊字符转义", workspace: "dev", keywords: ["ldap"] },

  // dev — text
  { id: "text.json", module: "text", tab: "json", group: "文本处理", name: "JSON", description: "格式化、压缩、校验", workspace: "dev", keywords: ["json", "格式化"] },
  { id: "text.regex", module: "text", tab: "regex", group: "文本处理", name: "正则测试", description: "正则匹配与替换", workspace: "dev", keywords: ["regex", "正则"] },
  { id: "text.transform", module: "text", tab: "transform", group: "文本处理", name: "文本转换", description: "大小写、命名风格转换", workspace: "dev", keywords: ["camel", "snake", "转换"] },
  { id: "text.lines", module: "text", tab: "lines", group: "文本处理", name: "行处理", description: "排序、去重", workspace: "dev", keywords: ["sort", "dedup", "行"] },
  { id: "text.stats", module: "text", tab: "stats", group: "文本处理", name: "文本统计", description: "字数、行数统计", workspace: "dev", keywords: ["stats", "统计"] },
  { id: "text.extract", module: "text", tab: "extract", group: "文本处理", name: "IOC 提取", description: "提取 URL、IP、Email", workspace: "dev", keywords: ["ioc", "extract"] },
  { id: "text.diff", module: "text", tab: "diff", group: "文本处理", name: "文本对比", description: "两段文本 Diff", workspace: "dev", keywords: ["diff", "对比"] },
  { id: "text.xml", module: "text", tab: "xml", group: "文本处理", name: "XML 校验", description: "XML 格式校验", workspace: "dev", keywords: ["xml"] },

  // dev — generator
  { id: "generator.pw", module: "generator", tab: "pw", group: "生成器", name: "密码生成", description: "可配置强度密码", workspace: "dev", keywords: ["password", "密码"] },
  { id: "generator.rand", module: "generator", tab: "rand", group: "生成器", name: "随机字符串", description: "Hex / 字母数字随机串", workspace: "dev", keywords: ["random", "随机"] },
  { id: "generator.uuid", module: "generator", tab: "uuid", group: "生成器", name: "UUID", description: "生成 UUID v4", workspace: "dev", keywords: ["uuid", "guid"] },
  { id: "generator.dict", module: "generator", tab: "dict", group: "生成器", name: "字典变异", description: "弱口令字典变异", workspace: "dev", keywords: ["dict", "字典"] },

  // dev — utility
  { id: "utility.ts", module: "utility", tab: "ts", group: "实用工具", name: "时间戳", description: "Unix 时间戳互转", workspace: "dev", keywords: ["timestamp", "时间戳"] },
  { id: "utility.radix", module: "utility", tab: "radix", group: "实用工具", name: "进制转换", description: "二/八/十/十六进制", workspace: "dev", keywords: ["radix", "进制", "hex", "bin"] },

  // crypto — hash
  { id: "hash.all", module: "hash", tab: "all", group: "哈希摘要", name: "哈希大全", description: "一次计算多种哈希", workspace: "crypto", keywords: ["md5", "sha256", "hash"] },
  { id: "hash.hmac", module: "hash", tab: "hmac", group: "哈希摘要", name: "HMAC", description: "HMAC-SHA 计算", workspace: "crypto", keywords: ["hmac"] },
  { id: "hash.ntlm", module: "hash", tab: "ntlm", group: "哈希摘要", name: "NTLM", description: "NTLM 哈希", workspace: "crypto", keywords: ["ntlm", "windows"] },
  { id: "hash.id", module: "hash", tab: "id", group: "哈希摘要", name: "哈希识别", description: "识别哈希类型", workspace: "crypto", keywords: ["identify", "识别"] },
  { id: "hash.cmp", module: "hash", tab: "cmp", group: "哈希摘要", name: "哈希比对", description: "比较两个哈希", workspace: "crypto", keywords: ["compare", "比对"] },
  { id: "hash.hashcat", module: "hash", tab: "hashcat", group: "哈希摘要", name: "Hashcat", description: "Mode 提示与行生成", workspace: "crypto", keywords: ["hashcat", "crack"] },

  // crypto — crypto module
  { id: "crypto.aes", module: "crypto", tab: "aes", group: "加解密", name: "AES", description: "ECB / CBC / GCM", workspace: "crypto", keywords: ["aes", "加密"] },
  { id: "crypto.sm4", module: "crypto", tab: "sm4", group: "加解密", name: "SM4 国密", description: "国密 SM4 加解密", workspace: "crypto", keywords: ["sm4", "国密"] },
  { id: "crypto.rsa", module: "crypto", tab: "rsa", group: "加解密", name: "RSA", description: "密钥生成、加解密、签名", workspace: "crypto", keywords: ["rsa", "pem"] },

  // crypto — auth
  { id: "auth.jwt", module: "auth", tab: "jwt", group: "认证令牌", name: "JWT 解析", description: "解析 Header / Payload", workspace: "crypto", keywords: ["jwt", "token"] },
  { id: "auth.jwt-sec", module: "auth", tab: "jwt-sec", group: "认证令牌", name: "JWT 审计", description: "JWT 安全检查", workspace: "crypto", keywords: ["jwt", "security", "审计"] },
  { id: "auth.jwt-crack", module: "auth", tab: "jwt-crack", group: "认证令牌", name: "JWT 破解", description: "弱密钥字典爆破", workspace: "crypto", keywords: ["jwt", "crack"] },
  { id: "auth.shiro", module: "auth", tab: "shiro", group: "认证令牌", name: "Shiro", description: "rememberMe 加解密", workspace: "crypto", keywords: ["shiro", "rememberme"] },
  { id: "auth.cookie", module: "auth", tab: "cookie", group: "认证令牌", name: "Cookie", description: "Cookie 解析与构建", workspace: "crypto", keywords: ["cookie"] },
  { id: "auth.cert", module: "auth", tab: "cert", group: "认证令牌", name: "X.509 证书", description: "PEM 证书解析", workspace: "crypto", keywords: ["x509", "cert", "证书"] },
  { id: "auth.basic", module: "auth", tab: "basic", group: "认证令牌", name: "Basic Auth", description: "HTTP Basic 认证", workspace: "crypto", keywords: ["basic", "auth"] },

  // network
  { id: "network.url", module: "network", tab: "url", group: "网络工具", name: "URL 解析", description: "拆解 URL 组成部分", workspace: "network", keywords: ["url", "parse"] },
  { id: "network.query", module: "network", tab: "query", group: "网络工具", name: "Query 参数", description: "Query 解析与构建", workspace: "network", keywords: ["query", "参数"] },
  { id: "network.ip", module: "network", tab: "ip", group: "网络工具", name: "IP 地址", description: "IP 解析与进制转换", workspace: "network", keywords: ["ip", "ipv4"] },
  { id: "network.cidr", module: "network", tab: "cidr", group: "网络工具", name: "CIDR", description: "子网计算", workspace: "network", keywords: ["cidr", "子网"] },
  { id: "network.mac", module: "network", tab: "mac", group: "网络工具", name: "MAC 地址", description: "MAC 格式化", workspace: "network", keywords: ["mac"] },
  { id: "network.port", module: "network", tab: "port", group: "网络工具", name: "端口查询", description: "常见端口服务", workspace: "network", keywords: ["port", "端口"] },
  { id: "network.sec", module: "network", tab: "sec", group: "网络工具", name: "安全头审计", description: "HTTP 安全响应头评分", workspace: "network", keywords: ["security headers", "csp"] },
  { id: "utility.http", module: "utility", tab: "http", group: "HTTP 工具", name: "HTTP 解析", description: "Raw HTTP 请求解析", workspace: "network", keywords: ["http", "raw"] },
  { id: "utility.curl", module: "utility", tab: "curl", group: "HTTP 工具", name: "转 cURL", description: "HTTP 请求转 cURL", workspace: "network", keywords: ["curl"] },
  { id: "utility.subdomain", module: "utility", tab: "subdomain", group: "HTTP 工具", name: "子域名生成", description: "前缀字典生成子域名", workspace: "network", keywords: ["subdomain", "子域名"] },

  // security — dashboard
  {
    id: "dashboard.home",
    module: "dashboard",
    tab: "home",
    group: "渗透首页",
    name: "渗透首页",
    description: "工作台总览 · 阶段导航与快捷入口",
    workspace: "security",
    keywords: ["dashboard", "首页", "工作台", "渗透"],
  },

  {
    id: "wiki.home",
    module: "wiki",
    tab: "home",
    group: "知识 Wiki",
    name: "渗透 Wiki",
    description: "本地渗透知识库 · 76 篇专题文章",
    workspace: "security",
    keywords: ["wiki", "知识", "学习", "渗透流程", "sqli", "xss", "java"],
  },

  // security — launcher
  { id: "launcher.home", module: "launcher", tab: "all", group: "工具集成", name: "工具集成", description: "启动 TscanPlus、Burp 等外部工具", workspace: "security", keywords: ["launcher", "tscanplus", "burp", "集成"] },

  // security — pentest
  { id: "pentest.builder", module: "pentest", tab: "builder", group: "漏洞利用", name: "Payload 构造", description: "SQLi / XSS / XXE 等", workspace: "security", keywords: ["sqli", "xss", "payload"] },
  { id: "pentest.payload", module: "pentest", tab: "payload", group: "漏洞利用", name: "Payload 库", description: "常见漏洞 Payload", workspace: "security", keywords: ["payload", "库"] },
  { id: "pentest.bypass", module: "pentest", tab: "bypass", group: "漏洞利用", name: "编码绕过", description: "WAF 绕过变体", workspace: "security", keywords: ["bypass", "waf"] },
  { id: "pentest.wordlist", module: "pentest", tab: "wordlist", group: "漏洞利用", name: "内置字典", description: "子域名、路径字典", workspace: "security", keywords: ["wordlist", "字典"] },

  // security — recon
  { id: "recon.js", module: "recon", tab: "js", group: "信息搜集", name: "JsFinder", description: "提取 JS / API / URL", workspace: "security", keywords: ["js", "finder"] },
  { id: "recon.asset", module: "recon", tab: "asset", group: "信息搜集", name: "资产分拣", description: "日志/扫描结果分类", workspace: "security", keywords: ["asset", "资产"] },
  { id: "recon.fp", module: "recon", tab: "fp", group: "信息搜集", name: "指纹识别", description: "Web 指纹匹配", workspace: "security", keywords: ["fingerprint", "指纹"] },
  { id: "recon.secret", module: "recon", tab: "secret", group: "信息搜集", name: "敏感信息", description: "密钥、Token 扫描", workspace: "security", keywords: ["secret", "敏感"] },
  { id: "recon.host", module: "recon", tab: "host", group: "信息搜集", name: "Host 碰撞", description: "虚拟主机碰撞", workspace: "security", keywords: ["host", "vhost"] },
  { id: "recon.404", module: "recon", tab: "404", group: "信息搜集", name: "404 Bypass", description: "路径绕过变体", workspace: "security", keywords: ["404", "bypass"] },
  { id: "recon.dir", module: "recon", tab: "dir", group: "信息搜集", name: "目录 Fuzz", description: "目录爆破路径生成", workspace: "security", keywords: ["dir", "fuzz"] },

  // security — redteam
  { id: "redteam.shell", module: "redteam", tab: "shell", group: "后渗透", name: "反弹 Shell", description: "多平台反弹命令", workspace: "security", keywords: ["reverse shell", "反弹"] },
  { id: "redteam.download", module: "redteam", tab: "download", group: "后渗透", name: "下载命令", description: "跨平台文件下载", workspace: "security", keywords: ["download", "wget"] },
  { id: "redteam.msf", module: "redteam", tab: "msf", group: "后渗透", name: "MSF", description: "Metasploit 命令", workspace: "security", keywords: ["msf", "metasploit"] },
  { id: "redteam.cs", module: "redteam", tab: "cs", group: "后渗透", name: "Cobalt Strike", description: "CS 上线命令", workspace: "security", keywords: ["cobalt", "cs"] },
  { id: "redteam.cheat", module: "redteam", tab: "cheat", group: "后渗透", name: "命令速查", description: "红队常用命令", workspace: "security", keywords: ["cheatsheet", "速查"] },
  { id: "redteam.av", module: "redteam", tab: "av", group: "后渗透", name: "杀软 / 提权", description: "杀软识别与提权提示", workspace: "security", keywords: ["av", "privesc"] },

  // security — java
  { id: "java.unicode", module: "java", tab: "unicode", group: "Java 安全", name: "Java Unicode", description: "Java Unicode 编码", workspace: "security", keywords: ["java", "unicode"] },
  { id: "java.charcode", module: "java", tab: "charcode", group: "Java 安全", name: "CharCode", description: "Java 字符码拼接", workspace: "security", keywords: ["charcode", "java"] },
  { id: "java.serial", module: "java", tab: "serial", group: "Java 安全", name: "反序列化检测", description: "Java 序列化数据识别", workspace: "security", keywords: ["deserialize", "serial"] },
  { id: "java.gadget", module: "java", tab: "gadget", group: "Java 安全", name: "Gadget 链", description: "反序列化 Gadget 提示", workspace: "security", keywords: ["gadget", "ysoserial"] },
  { id: "java.log4j", module: "java", tab: "log4j", group: "Java 安全", name: "Log4j", description: "Log4j JNDI Payload", workspace: "security", keywords: ["log4j", "jndi"] },
];

export function getTool(id: string): ToolDef | undefined {
  return TOOLS.find((t) => t.id === id);
}

export function getToolsByWorkspace(workspace: WorkspaceId): ToolDef[] {
  return TOOLS.filter((t) => t.workspace === workspace);
}

const GROUP_ORDER: Record<WorkspaceId, string[]> = {
  security: ["信息搜集", "漏洞利用", "后渗透", "Java 安全"],
  crypto: ["哈希摘要", "加解密", "认证令牌"],
  network: ["网络工具", "HTTP 工具"],
  dev: ["编解码", "文本处理", "生成器", "实用工具"],
};

const MODE_ONLY_GROUPS = new Set(["渗透首页", "知识 Wiki", "工具集成"]);

export function getToolGroup(tool: ToolDef): string {
  return tool.group;
}

export function getGroupedTools(
  workspace: WorkspaceId,
  options?: { operationalOnly?: boolean },
): { group: string; tools: ToolDef[] }[] {
  const map = new Map<string, ToolDef[]>();
  for (const tool of getToolsByWorkspace(workspace)) {
    if (options?.operationalOnly && !isOperationalModule(tool.module)) continue;
    const group = getToolGroup(tool);
    map.set(group, [...(map.get(group) ?? []), tool]);
  }
  return GROUP_ORDER[workspace]
    .filter((group) => map.has(group) && !(options?.operationalOnly && MODE_ONLY_GROUPS.has(group)))
    .map((group) => ({ group, tools: map.get(group)! }));
}

export function findToolGroup(workspace: WorkspaceId, group: string): ToolDef | undefined {
  return getGroupedTools(workspace, { operationalOnly: true })
    .find((g) => g.group === group)
    ?.tools[0];
}

export function searchTools(query: string, showAuxTools: boolean): ToolDef[] {
  const q = query.trim().toLowerCase();
  const pool = (showAuxTools ? TOOLS : TOOLS.filter((t) => t.workspace !== "dev")).filter((t) =>
    isOperationalModule(t.module),
  );
  if (!q) return pool;
  return pool.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.description.toLowerCase().includes(q) ||
      t.keywords.some((k) => k.toLowerCase().includes(q)),
  );
}

export function searchWikiArticles(query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return WIKI_ARTICLES.filter(
    (a) =>
      a.title.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.tags.some((t) => t.toLowerCase().includes(q)),
  ).slice(0, 8);
}

export type SearchResult =
  | { kind: "tool"; tool: ToolDef }
  | { kind: "wiki"; articleId: string; title: string; summary: string; category: string };

export function searchAll(query: string, showAuxTools: boolean): SearchResult[] {
  const tools = searchTools(query, showAuxTools).slice(0, 10).map((tool) => ({ kind: "tool" as const, tool }));
  const wiki = searchWikiArticles(query).map((a) => ({
    kind: "wiki" as const,
    articleId: a.id,
    title: a.title,
    summary: a.summary,
    category: a.category,
  }));
  return [...tools, ...wiki].slice(0, 14);
}

export const DEFAULT_TOOL_ID = "dashboard.home";
