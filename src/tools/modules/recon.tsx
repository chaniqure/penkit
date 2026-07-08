import { useState } from "react";
import { Actions, Field, ModulePanel, OutputBox, RunPanel } from "../../components/ui";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

export function ReconModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[
      { id: "js", label: "JsFinder" }, { id: "asset", label: "资产分拣" },
      { id: "fp", label: "指纹识别" }, { id: "secret", label: "敏感信息" },
      { id: "host", label: "Host 碰撞" }, { id: "404", label: "404 Bypass" }, { id: "dir", label: "目录 Fuzz" },
    ]} defaultTab="js" activeTab={activeTab} hideTabs={hideTabs} layout="analyzer" render={(tab) => {
      if (tab === "js") return <RunPanel inputLabel="HTML / JS / 响应体" buttonLabel="提取" outputLabel="Script/URL/API" onRun={(i) => api.jsFinder(i)} rows={8} />;
      if (tab === "asset") return <RunPanel inputLabel="混合文本（日志/扫描结果）" buttonLabel="分拣" outputLabel="分类资产" onRun={(i) => api.assetClassify(i)} rows={8} />;
      if (tab === "fp") return <FingerprintPanel />;
      if (tab === "secret") return <RunPanel inputLabel="配置文件 / 源码 / 响应" buttonLabel="扫描" outputLabel="敏感信息" onRun={(i) => api.secretScan(i)} rows={8} />;
      if (tab === "host") return <HostPanel />;
      if (tab === "404") return <RunPanel inputLabel="路径（如 admin）" buttonLabel="生成 Bypass" outputLabel="路径变体" onRun={(i) => api.bypass404Build(i)} rows={1} />;
      return <DirFuzzPanel />;
    }} />
  );
}

function FingerprintPanel() {
  const [headers, setHeaders] = useState("");
  const [body, setBody] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="HTTP 响应头" value={headers} onChange={setHeaders} rows={4} placeholder="Server: nginx&#10;X-Powered-By: PHP" />
      <Field label="HTML/Body 片段" value={body} onChange={setBody} rows={4} />
      <Actions><button type="button" onClick={async () => setOutput(await api.fingerprintDetect(headers, body))}>识别</button></Actions>
      <OutputBox label="指纹匹配" value={output} />
    </>
  );
}

function HostPanel() {
  const [domain, setDomain] = useState("internal.example.com");
  const [ip, setIp] = useState("192.168.1.1");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="split-fields">
        <Field label="域名" value={domain} onChange={setDomain} rows={1} />
        <Field label="IP（可选）" value={ip} onChange={setIp} rows={1} />
      </div>
      <Actions><button type="button" onClick={async () => setOutput(await api.hostCollisionBuild(domain, ip))}>生成</button></Actions>
      <OutputBox label="Host 碰撞" value={output} />
    </>
  );
}

function DirFuzzPanel() {
  const [base, setBase] = useState("https://target.com");
  const [wordlist, setWordlist] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="Base URL" value={base} onChange={setBase} rows={1} />
      <Field label="自定义字典（每行一个，留空用内置）" value={wordlist} onChange={setWordlist} rows={5} />
      <Actions><button type="button" onClick={async () => setOutput(await api.dirFuzzBuild(base, wordlist))}>生成路径</button></Actions>
      <OutputBox label="目录列表" value={output} />
    </>
  );
}
