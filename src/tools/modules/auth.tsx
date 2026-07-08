import { useState } from "react";
import {
  Actions,
  Field,
  ModulePanel,
  OutputBox,
  RunPanel,
} from "../../components/ui";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

export function AuthModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[
      { id: "jwt", label: "JWT" }, { id: "jwt-sec", label: "JWT 审计" }, { id: "jwt-crack", label: "JWT 破解" },
      { id: "shiro", label: "Shiro" }, { id: "cookie", label: "Cookie" },
      { id: "cert", label: "X.509" }, { id: "basic", label: "Basic Auth" },
    ]} defaultTab="jwt" activeTab={activeTab} hideTabs={hideTabs} layout="analyzer" render={(tab) => {
      if (tab === "jwt") return <JwtPanel />;
      if (tab === "jwt-sec") return <RunPanel inputLabel="JWT" buttonLabel="安全检查" outputLabel="审计结果" onRun={(i) => api.jwtSecurityCheck(i)} rows={4} />;
      if (tab === "jwt-crack") return <JwtCrackPanel />;
      if (tab === "shiro") return <ShiroPanel />;
      if (tab === "cookie") return <CookiePanel />;
      if (tab === "cert") return <RunPanel inputLabel="PEM 证书" buttonLabel="解析" outputLabel="证书信息" onRun={(i) => api.certInfoDisplay(i)} rows={8} />;
      return <BasicAuthPanel />;
    }} />
  );
}

function JwtPanel() {
  const [token, setToken] = useState("");
  const [header, setHeader] = useState("");
  const [payload, setPayload] = useState("");
  const [signature, setSignature] = useState("");
  return (
    <>
      <Field label="JWT" value={token} onChange={setToken} rows={3} />
      <Actions><button type="button" onClick={async () => { const r = await api.jwtDecode(token); setHeader(r.header); setPayload(r.payload); setSignature(r.signature); }}>解析</button></Actions>
      <div className="split">
        <OutputBox label="Header" value={header} />
        <OutputBox label="Payload" value={payload} />
      </div>
      <OutputBox label="Signature" value={signature} />
    </>
  );
}

function BasicAuthPanel() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="split-fields">
        <Field label="Username" value={username} onChange={setUsername} rows={1} />
        <Field label="Password" value={password} onChange={setPassword} rows={1} />
      </div>
      <Field label="Basic Token" value={input} onChange={setInput} rows={2} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.basicAuthEncode(username, password))}>生成</button>
        <button type="button" onClick={async () => setOutput(await api.basicAuthDecode(input))}>解码</button>
      </Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function CookiePanel() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="Cookie 字符串或 name=value 列表" value={input} onChange={setInput} rows={5} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.cookieParse(input))}>解析</button>
        <button type="button" onClick={async () => setOutput(await api.cookieBuild(input))}>构建</button>
      </Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function JwtCrackPanel() {
  const [token, setToken] = useState("");
  const [wordlist, setWordlist] = useState("secret\npassword\n123456\nadmin\njwt");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="JWT (HS256/384/512)" value={token} onChange={setToken} rows={3} />
      <Field label="密钥字典（每行一个）" value={wordlist} onChange={setWordlist} rows={5} />
      <Actions><button type="button" onClick={async () => setOutput(await api.jwtCrackSecrets(token, wordlist))}>弱密钥爆破</button></Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function ShiroPanel() {
  const [cookie, setCookie] = useState("");
  const [key, setKey] = useState("kPH+bIxk5D2deZiIxc/aXA==");
  const [payload, setPayload] = useState('{"@type":"java.net.URL","val":"http://dnslog.cn"}');
  const [extraKeys, setExtraKeys] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="rememberMe Cookie" value={cookie} onChange={setCookie} rows={3} />
      <Field label="Key" value={key} onChange={setKey} rows={1} />
      <Field label="额外 Key 字典（爆破，每行一个）" value={extraKeys} onChange={setExtraKeys} rows={3} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.shiroDecrypt(cookie, key))}>解密</button>
        <button type="button" onClick={async () => setOutput(await api.shiroKeyBruteforce(cookie, extraKeys))}>爆破 Key</button>
        <button type="button" className="ghost" onClick={async () => setOutput(await api.shiroCommonKeys())}>常用 Key</button>
      </Actions>
      <Field label="加密 Payload" value={payload} onChange={setPayload} rows={2} />
      <Actions><button type="button" onClick={async () => setOutput(await api.shiroEncrypt(payload, key))}>生成 rememberMe</button></Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

