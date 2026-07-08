import { useCallback, useEffect, useState } from "react";
import {
  Actions,
  ErrorBox,
  Field,
  ModulePanel,
  OutputBox,
  RunPanel,
  SelectField,
} from "../../components/ui";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

function HashAllPanel() {
  const [input, setInput] = useState("");
  const [results, setResults] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const compute = useCallback(async () => {
    if (!input) {
      setResults({});
      return;
    }
    try {
      setError("");
      setBusy(true);
      const r = await Promise.all([
        api.hashMd5(input), api.hashSha1(input),
        api.hashSha256(input), api.hashSha512(input),
        api.hashSha3_256(input), api.hashSha3_512(input),
        api.hashBlake2b(input), api.hashBlake2s(input),
        api.hashCrc32(input), api.hashSm3(input),
      ]);
      setResults({ MD5: r[0], SHA1: r[1], SHA256: r[2], SHA512: r[3], "SHA3-256": r[4], "SHA3-512": r[5], BLAKE2b: r[6], BLAKE2s: r[7], CRC32: r[8], SM3: r[9] });
    } catch (e) {
      setError(String(e));
    } finally {
      setBusy(false);
    }
  }, [input]);

  useEffect(() => {
    const timer = setTimeout(() => void compute(), 300);
    return () => clearTimeout(timer);
  }, [compute]);

  return (
    <>
      <Field label="输入" value={input} onChange={setInput} rows={3} hint={busy ? "计算中…" : "实时计算"} />
      <ErrorBox error={error} />
      <div className="hash-grid">
        {Object.entries(results).map(([k, v]) => (
          <OutputBox key={k} label={k} value={v} />
        ))}
      </div>
    </>
  );
}

export function HashModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[
      { id: "all", label: "全部哈希" },
      { id: "hmac", label: "HMAC" },
      { id: "ntlm", label: "NTLM" },
      { id: "id", label: "识别" },
      { id: "cmp", label: "比对" },
      { id: "hashcat", label: "Hashcat" },
    ]} defaultTab="all" activeTab={activeTab} hideTabs={hideTabs} render={(tab) => {
      if (tab === "all") return <HashAllPanel />;
      if (tab === "hmac") return <HmacPanel />;
      if (tab === "ntlm") return <RunPanel inputLabel="密码" buttonLabel="NTLM Hash" outputLabel="结果" onRun={(i) => api.hashNthash(i)} />;
      if (tab === "id") return <RunPanel inputLabel="哈希值" buttonLabel="识别" outputLabel="推测" onRun={(i) => api.hashIdentify(i)} rows={2} />;
      if (tab === "hashcat") return <HashcatPanel />;
      return <HashComparePanel />;
    }} />
  );
}

function HmacPanel() {
  const [algorithm, setAlgorithm] = useState("sha256");
  const [key, setKey] = useState("");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <SelectField label="算法" value={algorithm} onChange={setAlgorithm} options={[
        { value: "sha1", label: "SHA1" }, { value: "sha256", label: "SHA256" }, { value: "sha512", label: "SHA512" },
      ]} />
      <div className="split-fields">
        <Field label="密钥" value={key} onChange={setKey} rows={2} />
        <Field label="消息" value={input} onChange={setInput} rows={2} />
      </div>
      <Actions><button type="button" onClick={async () => setOutput(await api.hmacCompute(algorithm, key, input))}>计算</button></Actions>
      <OutputBox label="HMAC" value={output} />
    </>
  );
}

function HashComparePanel() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="split-fields">
        <Field label="哈希 A" value={left} onChange={setLeft} rows={2} />
        <Field label="哈希 B" value={right} onChange={setRight} rows={2} />
      </div>
      <Actions><button type="button" onClick={async () => setOutput(await api.hashCompare(left, right))}>比对</button></Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function HashcatPanel() {
  const [hash, setHash] = useState("");
  const [password, setPassword] = useState("");
  const [hashType, setHashType] = useState("md5");
  const [modeHint, setModeHint] = useState("");
  const [line, setLine] = useState("");

  return (
    <>
      <Field label="哈希值（识别 Mode）" value={hash} onChange={setHash} rows={2} />
      <Actions><button type="button" onClick={async () => setModeHint(await api.hashcatModeHint(hash))}>识别 Hashcat Mode</button></Actions>
      <OutputBox label="Mode 提示" value={modeHint} />
      <div className="split-fields">
        <Field label="明文" value={password} onChange={setPassword} rows={2} />
        <SelectField label="类型" value={hashType} onChange={setHashType} options={[
          { value: "md5", label: "MD5" }, { value: "sha1", label: "SHA1" },
          { value: "sha256", label: "SHA256" }, { value: "sha512", label: "SHA512" }, { value: "ntlm", label: "NTLM" },
        ]} />
      </div>
      <Actions><button type="button" onClick={async () => setLine(await api.hashcatLine(password, hashType))}>生成 hash:pass 行</button></Actions>
      <OutputBox label="Hashcat 行" value={line} />
    </>
  );
}

