import { useState } from "react";
import { Actions, Field, ModulePanel, OutputBox, SelectField } from "../../components/ui";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

export function RedteamModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[
      { id: "shell", label: "反弹 Shell" }, { id: "download", label: "下载命令" },
      { id: "msf", label: "MSF" }, { id: "cs", label: "CS 上线" },
      { id: "cheat", label: "命令速查" }, { id: "av", label: "杀软/提权" },
    ]} defaultTab="shell" activeTab={activeTab} hideTabs={hideTabs} layout="generator" render={(tab) => {
      if (tab === "shell") return <ReverseShellPanel />;
      if (tab === "download") return <DownloadPanel />;
      if (tab === "msf") return <MsfPanel />;
      if (tab === "cs") return <CsPanel />;
      if (tab === "cheat") return <CheatPanel />;
      return <AvPanel />;
    }} />
  );
}

function ReverseShellPanel() {
  const [shell, setShell] = useState("bash");
  const [os, setOs] = useState("linux");
  const [host, setHost] = useState("10.0.0.1");
  const [port, setPort] = useState(4444);
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="inline-fields">
        <SelectField label="Shell" value={shell} onChange={setShell} options={[
          { value: "all", label: "全部" }, { value: "bash", label: "Bash" }, { value: "nc", label: "Netcat" },
          { value: "python", label: "Python" }, { value: "php", label: "PHP" }, { value: "powershell", label: "PowerShell" },
        ]} />
        <SelectField label="系统" value={os} onChange={setOs} options={[
          { value: "linux", label: "Linux" }, { value: "windows", label: "Windows" }, { value: "all", label: "全部" },
        ]} />
        <Field label="监听 IP" value={host} onChange={setHost} rows={1} />
        <label className="field compact"><span>端口</span><input type="number" value={port} onChange={(e) => setPort(Number(e.target.value))} /></label>
      </div>
      <Actions><button type="button" onClick={async () => setOutput(await api.reverseShellBuild(shell, os, host, port))}>生成</button></Actions>
      <OutputBox label="反弹 Shell" value={output} />
    </>
  );
}

function DownloadPanel() {
  const [os, setOs] = useState("all");
  const [url, setUrl] = useState("http://attacker.com/payload");
  const [method, setMethod] = useState("all");
  const [output, setOutput] = useState("");
  return (
    <>
      <SelectField label="系统" value={os} onChange={setOs} options={[
        { value: "linux", label: "Linux" }, { value: "windows", label: "Windows" }, { value: "all", label: "全部" },
      ]} />
      <Field label="下载 URL" value={url} onChange={setUrl} rows={1} />
      <SelectField label="方式" value={method} onChange={setMethod} options={[
        { value: "all", label: "全部" }, { value: "wget", label: "wget" }, { value: "curl", label: "curl" },
        { value: "certutil", label: "certutil" }, { value: "powershell", label: "PowerShell" }, { value: "bitsadmin", label: "bitsadmin" },
      ]} />
      <Actions><button type="button" onClick={async () => setOutput(await api.downloadCmdBuild(os, url, method))}>生成</button></Actions>
      <OutputBox label="下载命令" value={output} />
    </>
  );
}

function MsfPanel() {
  const [payload, setPayload] = useState("windows/x64/meterpreter/reverse_tcp");
  const [lhost, setLhost] = useState("10.0.0.1");
  const [lport, setLport] = useState(4444);
  const [format, setFormat] = useState("raw");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="Payload" value={payload} onChange={setPayload} rows={1} />
      <div className="inline-fields">
        <Field label="LHOST" value={lhost} onChange={setLhost} rows={1} />
        <label className="field compact"><span>LPORT</span><input type="number" value={lport} onChange={(e) => setLport(Number(e.target.value))} /></label>
        <SelectField label="格式" value={format} onChange={setFormat} options={[
          { value: "raw", label: "raw" }, { value: "exe", label: "exe" }, { value: "elf", label: "elf" }, { value: "python", label: "python" },
        ]} />
      </div>
      <Actions><button type="button" onClick={async () => setOutput(await api.msfCmdBuild(payload, lhost, lport, format))}>生成</button></Actions>
      <OutputBox label="MSF 命令" value={output} />
    </>
  );
}

function CsPanel() {
  const [host, setHost] = useState("10.0.0.1");
  const [port, setPort] = useState(80);
  const [arch, setArch] = useState("x64");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="inline-fields">
        <Field label="TeamServer" value={host} onChange={setHost} rows={1} />
        <label className="field compact"><span>端口</span><input type="number" value={port} onChange={(e) => setPort(Number(e.target.value))} /></label>
        <SelectField label="架构" value={arch} onChange={setArch} options={[{ value: "x64", label: "x64" }, { value: "x86", label: "x86" }]} />
      </div>
      <Actions><button type="button" onClick={async () => setOutput(await api.csCmdBuild(host, port, arch))}>生成</button></Actions>
      <OutputBox label="CS 上线" value={output} />
    </>
  );
}

function CheatPanel() {
  const [cat, setCat] = useState("win_cred");
  const [output, setOutput] = useState("");
  return (
    <>
      <SelectField label="分类" value={cat} onChange={setCat} options={[
        { value: "win_cred", label: "Windows 凭证" }, { value: "win_lat", label: "Windows 横向" },
        { value: "win_persist", label: "Windows 持久化" }, { value: "linux_priv", label: "Linux 提权" },
        { value: "linux_persist", label: "Linux 持久化" }, { value: "ad", label: "AD 域" }, { value: "k8s", label: "K8s" },
      ]} />
      <Actions><button type="button" onClick={async () => setOutput(await api.redteamCheatsheet(cat))}>加载</button></Actions>
      <OutputBox label="命令速查" value={output} />
    </>
  );
}

function AvPanel() {
  const [process, setProcess] = useState("MsMpEng");
  const [os, setOs] = useState("windows");
  const [detail, setDetail] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="进程名（杀软查询）" value={process} onChange={setProcess} rows={1} />
      <Actions><button type="button" onClick={async () => setOutput(await api.avLookup(process))}>查询杀软</button></Actions>
      <div className="inline-fields">
        <SelectField label="提权 OS" value={os} onChange={setOs} options={[{ value: "windows", label: "Windows" }, { value: "linux", label: "Linux" }]} />
        <Field label="备注" value={detail} onChange={setDetail} rows={1} />
        <button type="button" onClick={async () => setOutput(await api.privescHint(os, detail))}>提权排查</button>
      </div>
      <OutputBox label="结果" value={output} />
    </>
  );
}
