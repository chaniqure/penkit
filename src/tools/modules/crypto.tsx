import { useState } from "react";
import {
  Actions,
  Field,
  ModulePanel,
  OutputBox,
  SelectField,
} from "../../components/ui";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

export function CryptoModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[{ id: "aes", label: "AES" }, { id: "sm4", label: "SM4" }, { id: "rsa", label: "RSA" }]} defaultTab="aes" activeTab={activeTab} hideTabs={hideTabs} layout="generator" render={(tab) => {
      if (tab === "aes") return <AesPanel />;
      if (tab === "sm4") return <Sm4Panel />;
      return <RsaPanel />;
    }} />
  );
}

function AesPanel() {
  const [mode, setMode] = useState("CBC");
  const [keyHex, setKeyHex] = useState("00112233445566778899aabbccddeeff");
  const [ivHex, setIvHex] = useState("0102030405060708090a0b0c0d0e0f10");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="inline-fields">
        <SelectField label="模式" value={mode} onChange={setMode} options={[{ value: "ECB", label: "ECB" }, { value: "CBC", label: "CBC" }, { value: "GCM", label: "GCM" }]} />
        <button type="button" className="ghost" onClick={async () => setKeyHex(await api.generateRandomHex(16))}>随机 Key</button>
        <button type="button" className="ghost" onClick={async () => setIvHex(await api.generateRandomHex(mode === "GCM" ? 12 : 16))}>随机 IV</button>
      </div>
      <div className="split-fields">
        <Field label="Key" value={keyHex} onChange={setKeyHex} rows={2} />
        <Field label={mode === "GCM" ? "Nonce" : "IV"} value={ivHex} onChange={setIvHex} rows={2} />
      </div>
      <Field label="输入" value={input} onChange={setInput} rows={3} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.aesEncrypt(mode, keyHex, ivHex, input))}>加密</button>
        <button type="button" onClick={async () => setOutput(await api.aesDecrypt(mode, keyHex, ivHex, input))}>解密</button>
      </Actions>
      <OutputBox label="输出" value={output} />
    </>
  );
}

function Sm4Panel() {
  const [mode, setMode] = useState("CBC");
  const [keyHex, setKeyHex] = useState("00112233445566778899aabbccddeeff");
  const [ivHex, setIvHex] = useState("0102030405060708090a0b0c0d0e0f10");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="inline-fields">
        <SelectField label="模式" value={mode} onChange={setMode} options={[{ value: "ECB", label: "ECB" }, { value: "CBC", label: "CBC" }]} />
        <button type="button" className="ghost" onClick={async () => setKeyHex(await api.generateRandomHex(16))}>随机 Key</button>
        {mode === "CBC" && (
          <button type="button" className="ghost" onClick={async () => setIvHex(await api.generateRandomHex(16))}>随机 IV</button>
        )}
      </div>
      <div className="split-fields">
        <Field label="Key (16 bytes hex)" value={keyHex} onChange={setKeyHex} rows={2} />
        {mode === "CBC" && <Field label="IV" value={ivHex} onChange={setIvHex} rows={2} />}
      </div>
      <Field label="输入" value={input} onChange={setInput} rows={3} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.sm4Encrypt(mode, keyHex, ivHex, input))}>加密</button>
        <button type="button" onClick={async () => setOutput(await api.sm4Decrypt(mode, keyHex, ivHex, input))}>解密</button>
      </Actions>
      <OutputBox label="输出 (Base64)" value={output} />
    </>
  );
}

function RsaPanel() {
  const [bits, setBits] = useState("2048");
  const [publicKey, setPublicKey] = useState("");
  const [privateKey, setPrivateKey] = useState("");
  const [input, setInput] = useState("");
  const [signature, setSignature] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="inline-fields">
        <SelectField label="位数" value={bits} onChange={setBits} options={[{ value: "2048", label: "2048" }, { value: "4096", label: "4096" }]} />
        <button type="button" onClick={async () => { const r = await api.rsaGenerateKeypair(Number(bits)); setPublicKey(r.public_key); setPrivateKey(r.private_key); }}>生成密钥</button>
      </div>
      <div className="split-fields">
        <Field label="Public Key" value={publicKey} onChange={setPublicKey} rows={4} />
        <Field label="Private Key" value={privateKey} onChange={setPrivateKey} rows={4} />
      </div>
      <Field label="输入" value={input} onChange={setInput} rows={2} />
      <Field label="Signature" value={signature} onChange={setSignature} rows={2} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.rsaEncrypt(publicKey, input))}>加密</button>
        <button type="button" onClick={async () => setOutput(await api.rsaDecrypt(privateKey, input))}>解密</button>
        <button type="button" onClick={async () => { const v = await api.rsaSign(privateKey, input); setSignature(v); setOutput(v); }}>签名</button>
        <button type="button" onClick={async () => setOutput((await api.rsaVerify(publicKey, input, signature)) ? "验签成功" : "验签失败")}>验签</button>
      </Actions>
      <OutputBox label="输出" value={output} />
    </>
  );
}

