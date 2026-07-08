import type { WikiCategory } from "./types";

export const WIKI_CATEGORIES: WikiCategory[] = [
  { id: "basics", name: "入门与方法论", icon: "📋", description: "渗透流程、授权与测试规范" },
  { id: "recon", name: "信息收集", icon: "🔍", description: "资产、子域、端口、指纹、OSINT" },
  { id: "sqli", name: "SQL 注入", icon: "💉", description: "MySQL/MSSQL/PG/Oracle/NoSQL" },
  { id: "xss", name: "XSS 与前端", icon: "🌐", description: "XSS、CSRF、CORS、点击劫持" },
  { id: "file", name: "文件与路径", icon: "📁", description: "上传、LFI/RFI、目录遍历" },
  { id: "rce", name: "命令与模板注入", icon: "⚡", description: "RCE、CMDi、SSTI" },
  { id: "ssrf", name: "SSRF 与 XXE", icon: "🔗", description: "服务端请求、XML 外部实体" },
  { id: "auth", name: "认证与授权", icon: "🔐", description: "JWT、Session、越权、OAuth" },
  { id: "api", name: "API 与业务逻辑", icon: "🔌", description: "GraphQL、REST、逻辑漏洞" },
  { id: "java", name: "Java 安全", icon: "☕", description: "反序列化、Shiro、Fastjson、Log4j" },
  { id: "middleware", name: "框架与中间件", icon: "🏗", description: "Spring、Struts2、ThinkPHP、Weblogic" },
  { id: "service", name: "服务与组件", icon: "🗄", description: "Redis、MongoDB、Elasticsearch 等" },
  { id: "cloud", name: "云与容器", icon: "☁", description: "Docker、K8s、云元数据" },
  { id: "internal", name: "内网渗透", icon: "🏢", description: "隧道、横向移动、域渗透" },
  { id: "redteam", name: "后渗透与红队", icon: "🎯", description: "反弹 Shell、持久化、痕迹处理" },
  { id: "tools", name: "工具实战", icon: "🛠", description: "Burp、Nuclei、Sqlmap、TscanPlus 等" },
];

export const WIKI_CATEGORY_NAMES = WIKI_CATEGORIES.map((c) => c.name);

export function getCategoryByName(name: string) {
  return WIKI_CATEGORIES.find((c) => c.name === name);
}
