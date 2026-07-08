export type ExternalTool = {
  id: string;
  name: string;
  category: string;
  description: string;
  version?: string;
  interface: "GUI" | "CLI";
  hot?: boolean;
  macPaths: string[];
  launchCmd?: string;
  docUrl?: string;
  tags: string[];
};

export const TOOL_CATEGORIES = [
  "全部",
  "综合工具",
  "信息收集",
  "漏洞扫描",
  "漏洞利用",
  "代理调试",
  "密码爆破",
  "网络工具",
] as const;

export const EXTERNAL_TOOLS: ExternalTool[] = [
  {
    id: "tscanplus",
    name: "TscanPlus",
    category: "综合工具",
    description: "集信息收集、端口扫描、弱口令、POC 于一体的综合渗透平台。",
    version: "v3.x",
    interface: "GUI",
    hot: true,
    macPaths: ["/Applications/TscanPlus.app", "~/Applications/TscanPlus.app"],
    docUrl: "https://github.com/TideSec/TscanPlus",
    tags: ["综合", "国产", "推荐"],
  },
  {
    id: "burp",
    name: "Burp Suite",
    category: "代理调试",
    description: "Web 安全测试标准代理工具，抓包改包、扫描与插件生态。",
    interface: "GUI",
    hot: true,
    macPaths: [
      "/Applications/Burp Suite Professional.app",
      "/Applications/Burp Suite Community Edition.app",
    ],
    docUrl: "https://portswigger.net/burp/documentation",
    tags: ["代理", "Web"],
  },
  {
    id: "yakit",
    name: "Yakit",
    category: "综合工具",
    description: "国产安全平台，集成 MITM、扫描、反连与插件市场。",
    interface: "GUI",
    hot: true,
    macPaths: ["/Applications/Yakit.app"],
    docUrl: "https://github.com/yaklang/yakit",
    tags: ["综合", "国产"],
  },
  {
    id: "nmap",
    name: "Nmap",
    category: "信息收集",
    description: "网络发现与安全审计，端口扫描与服务识别。",
    interface: "CLI",
    macPaths: ["/opt/homebrew/bin/nmap", "/usr/local/bin/nmap"],
    launchCmd: "nmap --help",
    docUrl: "https://nmap.org/book/man.html",
    tags: ["端口", "扫描"],
  },
  {
    id: "nuclei",
    name: "Nuclei",
    category: "漏洞扫描",
    description: "基于 YAML 模板的大规模 POC 验证引擎。",
    interface: "CLI",
    hot: true,
    macPaths: ["/opt/homebrew/bin/nuclei", "/usr/local/bin/nuclei", "~/go/bin/nuclei"],
    launchCmd: "nuclei -h",
    docUrl: "https://github.com/projectdiscovery/nuclei",
    tags: ["POC", "扫描"],
  },
  {
    id: "sqlmap",
    name: "Sqlmap",
    category: "漏洞利用",
    description: "自动化 SQL 注入检测与利用框架。",
    interface: "CLI",
    macPaths: ["/opt/homebrew/bin/sqlmap", "/usr/local/bin/sqlmap"],
    launchCmd: "sqlmap -h",
    docUrl: "https://github.com/sqlmapproject/sqlmap/wiki",
    tags: ["SQLi"],
  },
  {
    id: "afrog",
    name: "Afrog",
    category: "漏洞扫描",
    description: "高性能 POC 扫描器，适合批量资产漏洞巡检。",
    interface: "CLI",
    macPaths: ["~/go/bin/afrog"],
    launchCmd: "afrog -h",
    docUrl: "https://github.com/zan8in/afrog",
    tags: ["POC"],
  },
  {
    id: "httpx",
    name: "httpx",
    category: "信息收集",
    description: "快速 HTTP 探测，标题、状态码、技术栈提取。",
    interface: "CLI",
    macPaths: ["/opt/homebrew/bin/httpx", "~/go/bin/httpx"],
    launchCmd: "httpx -h",
    docUrl: "https://github.com/projectdiscovery/httpx",
    tags: ["探测"],
  },
  {
    id: "subfinder",
    name: "Subfinder",
    category: "信息收集",
    description: "被动子域名收集，多数据源聚合。",
    interface: "CLI",
    macPaths: ["~/go/bin/subfinder", "/opt/homebrew/bin/subfinder"],
    launchCmd: "subfinder -h",
    docUrl: "https://github.com/projectdiscovery/subfinder",
    tags: ["子域名"],
  },
  {
    id: "netcat",
    name: "Netcat",
    category: "网络工具",
    description: "网络瑞士军刀，端口探测与反弹 Shell 调试。",
    interface: "CLI",
    macPaths: ["/usr/bin/nc", "/opt/homebrew/bin/nc"],
    launchCmd: "nc -h",
    tags: ["网络"],
  },
  {
    id: "msf",
    name: "Metasploit",
    category: "漏洞利用",
    description: "渗透测试框架，漏洞利用与后渗透模块。",
    interface: "CLI",
    macPaths: ["/opt/metasploit-framework/bin/msfconsole"],
    launchCmd: "msfconsole -h",
    docUrl: "https://docs.metasploit.com/",
    tags: ["利用", "后渗透"],
  },
  {
    id: "wireshark",
    name: "Wireshark",
    category: "网络工具",
    description: "网络协议分析，流量审计与取证。",
    interface: "GUI",
    macPaths: ["/Applications/Wireshark.app"],
    docUrl: "https://www.wireshark.org/docs/",
    tags: ["流量"],
  },
];

export type CustomTool = ExternalTool & { custom?: boolean };
