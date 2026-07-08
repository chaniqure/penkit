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

export function UtilityModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[
      { id: "ts", label: "时间戳" }, { id: "http", label: "HTTP 解析" },
      { id: "curl", label: "cURL" }, { id: "subdomain", label: "子域名" }, { id: "radix", label: "进制" },
    ]} defaultTab="ts" activeTab={activeTab} hideTabs={hideTabs} render={(tab) => {
      if (tab === "ts") return <TimestampPanel />;
      if (tab === "http") return <RunPanel inputLabel="Raw HTTP 请求" buttonLabel="解析" outputLabel="结构" onRun={(i) => api.parseHttpRaw(i)} rows={8} />;
      if (tab === "curl") return <RunPanel inputLabel="Raw HTTP 请求" buttonLabel="转 cURL" outputLabel="cURL 命令" onRun={(i) => api.httpToCurl(i)} rows={8} />;
      if (tab === "subdomain") return <SubdomainPanel />;
      return <RadixPanel />;
    }} />
  );
}

function SubdomainPanel() {
  const [domain, setDomain] = useState("example.com");
  const [prefixes, setPrefixes] = useState("www\napi\ndev\nadmin\ntest");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="域名" value={domain} onChange={setDomain} rows={1} />
      <Field label="前缀列表（每行一个）" value={prefixes} onChange={setPrefixes} rows={6} />
      <Actions><button type="button" onClick={async () => setOutput(await api.subdomainGenerate(domain, prefixes))}>生成</button></Actions>
      <OutputBox label="子域名" value={output} />
    </>
  );
}

function TimestampPanel() {
  const [timestamp, setTimestamp] = useState("");
  const [datetime, setDatetime] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="split-fields">
        <Field label="Timestamp" value={timestamp} onChange={setTimestamp} rows={2} />
        <Field label="Datetime" value={datetime} onChange={setDatetime} rows={2} />
      </div>
      <Actions>
        <button type="button" className="ghost" onClick={async () => setTimestamp(await api.currentTimestamp())}>现在</button>
        <button type="button" onClick={async () => setOutput(await api.timestampToDatetime(timestamp))}>→ 日期</button>
        <button type="button" onClick={async () => setOutput(await api.datetimeToTimestamp(datetime))}>→ 时间戳</button>
      </Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function RadixPanel() {
  const [input, setInput] = useState("");
  const [fromBase, setFromBase] = useState("10");
  const [toBase, setToBase] = useState("16");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="inline-fields">
        <SelectField label="从" value={fromBase} onChange={setFromBase} options={[
          { value: "2", label: "Bin" }, { value: "8", label: "Oct" }, { value: "10", label: "Dec" }, { value: "16", label: "Hex" },
        ]} />
        <SelectField label="到" value={toBase} onChange={setToBase} options={[
          { value: "2", label: "Bin" }, { value: "8", label: "Oct" }, { value: "10", label: "Dec" }, { value: "16", label: "Hex" },
        ]} />
      </div>
      <Field label="数值" value={input} onChange={setInput} rows={2} />
      <Actions><button type="button" onClick={async () => setOutput(await api.radixConvert(input, Number(fromBase), Number(toBase)))}>转换</button></Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

