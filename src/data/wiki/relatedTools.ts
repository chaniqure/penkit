/** Wiki 文章 → PentKit 内置工具 ID 映射（用于正文区「打开工具」快捷入口） */
export const WIKI_RELATED_TOOLS: Record<string, string[]> = {
  "pentest-flow": ["pentest.builder", "recon.js"],
  "recon-flow": ["recon.js", "recon.fp", "recon.secret", "recon.asset"],
  "subdomain": ["recon.asset"],
  "port-scan": ["network.port"],
  "jwt-attacks": ["auth.jwt-sec", "auth.jwt"],
  "mysql-sqli": ["pentest.builder"],
  "mysql-blind": ["pentest.builder"],
  "sqli-waf": ["pentest.bypass", "pentest.builder"],
  "xss-bypass": ["pentest.bypass"],
  "rce-cmdi": ["pentest.builder", "redteam.shell"],
  "ssti-jinja": ["pentest.builder"],
  "ssrf-basic": ["pentest.builder"],
  "log4j": ["java.log4j"],
  "java-deser": ["java.gadget", "java.serial"],
  "reverse-shell": ["redteam.shell"],
  "msf": ["redteam.msf"],
  "av-bypass-intro": ["redteam.av"],
  "sqlmap": ["pentest.builder"],
};

export function getWikiRelatedTools(articleId: string): string[] {
  return WIKI_RELATED_TOOLS[articleId] ?? [];
}

/** 内置工具 → 相关 Wiki 文章（正文区「查看 Wiki」入口） */
export const TOOL_RELATED_WIKI: Record<string, { articleId: string; label: string }[]> = {
  "pentest.builder": [
    { articleId: "mysql-sqli", label: "MySQL 注入" },
    { articleId: "pentest-flow", label: "渗透流程" },
  ],
  "pentest.bypass": [{ articleId: "sqli-waf", label: "WAF 绕过" }],
  "recon.js": [{ articleId: "recon-flow", label: "信息收集流程" }],
  "auth.jwt-sec": [{ articleId: "jwt-attacks", label: "JWT 攻击面" }],
  "java.log4j": [{ articleId: "log4j", label: "Log4j JNDI" }],
  "redteam.shell": [{ articleId: "reverse-shell", label: "反弹 Shell" }],
  "redteam.msf": [{ articleId: "msf", label: "Metasploit" }],
};

export function getToolRelatedWiki(toolId: string) {
  return TOOL_RELATED_WIKI[toolId] ?? [];
}
