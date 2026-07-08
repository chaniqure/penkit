import { useState } from "react";
import {
  Actions,
  Field,
  ModulePanel,
  OutputBox,
  RunPanel,
  SelectField,
} from "../../components/ui";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

export function NetworkModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[
      { id: "url", label: "URL" }, { id: "query", label: "Query" }, { id: "ip", label: "IP" },
      { id: "cidr", label: "CIDR" }, { id: "mac", label: "MAC" }, { id: "port", label: "端口" }, { id: "sec", label: "安全头" },
    ]} defaultTab="url" activeTab={activeTab} hideTabs={hideTabs} render={(tab) => {
      if (tab === "url") return <RunPanel inputLabel="URL" buttonLabel="解析" outputLabel="组成部分" onRun={async (i) => {
        const r = await api.parseUrl(i);
        return Object.entries(r).map(([k, v]) => `${k}: ${v || "(empty)"}`).join("\n");
      }} rows={2} />;
      if (tab === "query") return <QueryPanel />;
      if (tab === "ip") return <IpPanel />;
      if (tab === "cidr") return <RunPanel inputLabel="CIDR" buttonLabel="计算" outputLabel="子网" onRun={(i) => api.cidrCalc(i)} rows={1} />;
      if (tab === "mac") return <RunPanel inputLabel="MAC" buttonLabel="格式化" outputLabel="变体" onRun={(i) => api.macFormat(i)} rows={1} />;
      if (tab === "port") return <RunPanel inputLabel="端口号" buttonLabel="查询" outputLabel="服务" onRun={(i) => api.portLookup(i)} rows={1} />;
      return <RunPanel inputLabel="HTTP 响应头 / Raw HTTP" buttonLabel="审计" outputLabel="安全头评分" onRun={(i) => api.securityHeadersAudit(i)} rows={8} />;
    }} />
  );
}

function QueryPanel() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="Query（a=1&b=2 或每行 key=value）" value={input} onChange={setInput} rows={4} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.queryParse(input))}>解析</button>
        <button type="button" onClick={async () => setOutput(await api.queryBuild(input))}>构建</button>
      </Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function IpPanel() {
  const [mode, setMode] = useState("parse");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <SelectField label="模式" value={mode} onChange={setMode} options={[
        { value: "parse", label: "解析 IP" }, { value: "ip2dec", label: "IPv4→十进制" }, { value: "dec2ip", label: "十进制→IPv4" },
      ]} />
      <Field label="输入" value={input} onChange={setInput} rows={2} />
      <Actions><button type="button" onClick={async () => {
        if (mode === "parse") setOutput(await api.ipParse(input));
        else if (mode === "dec2ip") setOutput(await api.ipConvert(input, "decimal-ipv4"));
        else setOutput(await api.ipConvert(input, "ipv4-decimal"));
      }}>转换</button></Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

