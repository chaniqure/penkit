import { wiki } from "../build";

export const BASICS_ARTICLES = [
  wiki("pentest-flow", "渗透测试 · 标准流程", "入门与方法论", ["流程", "方法论", "PTES"], "从前期交互到报告输出的完整渗透测试阶段划分。", [
    { title: "① 前期交互", description: "明确目标、范围、规则、应急联系人。", payloads: ["签署授权书/测试授权邮件", "界定 IP/域名/系统清单", "约定测试窗口与禁止动作（如 DoS）"] },
    { title: "② 信息收集", description: "被动+主动收集资产与攻击面。", payloads: ["子域名、端口、指纹、人员信息", "历史漏洞、泄露凭证、供应链"] },
    { title: "③ 威胁建模", description: "根据业务梳理高价值入口。", payloads: ["登录/支付/上传/后台/API", "第三方组件与默认口令面"] },
    { title: "④ 漏洞分析利用", description: "验证并升级漏洞影响。", payloads: ["手工+扫描器", "PoC 验证 → 演示危害 → 控制边界评估"] },
    { title: "⑤ 后渗透", description: "仅在授权范围内评估横向与数据可达性。", payloads: ["权限维持评估", "敏感数据抽样", "域/内网可达性（如授权）"] },
    { title: "⑥ 报告", description: "可复现、可修复、分优先级。", payloads: ["漏洞描述+复现步骤+修复建议", "风险评级与业务影响"] },
  ], { chain: ["授权", "信息收集", "漏洞验证", "后渗透", "报告"] }),
  wiki("scope-rules", "测试边界 · 授权要点", "入门与方法论", ["授权", "合规", "范围"], "避免越权测试的法律与操作红线。", [
    { title: "必须明确", description: "书面授权是唯一依据。", payloads: ["测试目标资产列表（精确到 URL/IP）", "禁止测试项：生产数据删除、拒绝服务、社会工程学（除非另授权）"] },
    { title: "证据留存", description: "全程记录便于审计。", payloads: ["Burp 项目文件、关键截图时间戳", "扫描器原始输出", "操作时间线与命令记录"] },
  ]),
  wiki("vuln-rating", "漏洞评级 · 快速参考", "入门与方法论", ["CVSS", "评级", "修复"], "结合可利用性与业务影响的优先级判断。", [
    { title: "严重", description: "无需复杂交互即可重大影响。", payloads: ["未授权 RCE", "全库 SQLi 拖取", "任意用户登录"] },
    { title: "高危", description: "需一定条件但危害大。", payloads: ["后台 SQLi", "存储型 XSS 影响管理员", "SSRF 打内网核心"] },
    { title: "中低危", description: "信息泄露或需用户交互。", payloads: ["反射 XSS", "目录 listing", "版本信息泄露"] },
  ]),
];

export const RECON_ARTICLES = [
  wiki("recon-flow", "信息收集 · 标准流程", "信息收集", ["recon", "资产", "子域名"], "由外到内的渗透信息收集 checklist。", [
    { title: "① 资产发现", description: "子域名、证书、空间测绘。", payloads: ["subfinder -d target.com -all", "amass enum -d target.com", "fofa/hunter/shodan 语法"] },
    { title: "② 存活与端口", description: "探测开放服务。", payloads: ["httpx -l domains.txt -status-code -title", "nmap -sV -T4 target.com", "masscan -p1-65535 --rate=2000"] },
    { title: "③ Web 指纹", description: "技术栈、WAF、CDN。", payloads: ["whatweb url", "wafw00f url", "指纹识别 → PentKit 指纹模块"] },
    { title: "④ 目录与敏感文件", description: "路径爆破与泄露。", payloads: ["dirsearch / feroxbuster / ffuf", ".git .env backup.sql swagger"] },
    { title: "⑤ 敏感信息", description: "JS、接口、历史、代码泄露。", payloads: ["JsFinder / 提取 API Key", "GitHub dork / Wayback", "邮箱/手机号/凭证泄露库"] },
  ], { chain: ["资产", "端口", "指纹", "目录", "漏洞面"] }),
  wiki("subdomain", "子域名收集 · 手法大全", "信息收集", ["子域名", "subfinder", "被动"], "被动+主动子域名枚举常用命令。", [
    { title: "被动源", description: "聚合第三方数据源。", payloads: ["subfinder -d target.com -all", "amass enum -passive -d target.com", "证书透明度 crt.sh"] },
    { title: "主动爆破", description: "字典+泛解析判断。", payloads: ["puredns bruteforce wordlist.txt target.com", "ffuf -w wordlist -u http://FUZZ.target.com"] },
  ]),
  wiki("osint", "OSINT · 开源情报", "信息收集", ["osint", "社工", "情报"], "人员、邮箱、代码、文档泄露检索。", [
    { title: "搜索引擎语法", description: "Google/Hacking 语法。", payloads: ['site:target.com filetype:pdf', 'site:github.com "target.com" api_key', 'inurl:admin site:target.com'] },
    { title: "人员与邮箱", description: "钓鱼面与密码喷洒面。", payloads: ["theHarvester -d target.com -b all", "LinkedIn 组织架构 → 邮箱格式推测"] },
  ]),
  wiki("port-scan", "端口扫描 · 实战参数", "信息收集", ["nmap", "端口", "服务"], "Nmap/Masscan 常用组合。", [
    { title: "快速扫描", description: "Top 端口与服务版本。", payloads: ["nmap -sS -sV -T4 --top-ports 1000 target", "nmap -sC -sV -p 80,443,8080,8443 target"] },
    { title: "全端口", description: "Masscan + Nmap 二次识别。", payloads: ["masscan -p1-65535 target --rate=5000 -oL out.txt", "nmap -sV -p $(ports) target"] },
  ]),
  wiki("fingerprint", "Web 指纹识别", "信息收集", ["指纹", "waf", "cms"], "识别 CMS、框架、中间件与 WAF。", [
    { title: "自动化", description: "工具批量识别。", payloads: ["whatweb -a 3 url", "httpx -tech-detect -status-code", "EHole / Wappalyzer"] },
    { title: "手工特征", description: "响应头、Cookie、页面特征。", payloads: ["Server / X-Powered-By", "Set-Cookie: PHPSESSID / JSESSIONID", "特有路径 /favicon.ico hash"] },
  ]),
  wiki("weak-password", "弱口令 · 爆破与字典", "信息收集", ["弱口令", "爆破", "hydra"], "常见服务默认口令与爆破流程。", [
    { title: "目标", description: "SSH/RDP/Redis/MySQL/后台登录等。", payloads: ["admin/admin123", "root/toor", "tomcat/tomcat"] },
    { title: "工具", description: "Hydra / 御剑 / TscanPlus 弱口令模块。", payloads: ["hydra -L users.txt -P pass.txt ssh://target", "medusa -h target -U users -P pass -M ssh"] },
    { title: "策略", description: "结合泄露用户名与社工字典。", payloads: ["公司名+123456", "姓名拼音+年份", "PentKit 字典变异模块"] },
  ]),
];
