import {
  EncodePanel,
  ModulePanel,
  RunPanel,
  isLiveEncodeTab,
} from "../../components/ui";
import { api } from "../api/commands";
import type { ModuleViewProps } from "../types";

const ENCODE_TABS = [
  { id: "b64", label: "Base64" },
  { id: "b64url", label: "Base64URL" },
  { id: "b32", label: "Base32" },
  { id: "url", label: "URL" },
  { id: "hex", label: "Hex" },
  { id: "bin", label: "Binary" },
  { id: "html", label: "HTML" },
  { id: "unicode", label: "Unicode" },
  { id: "rot13", label: "ROT13" },
  { id: "ascii", label: "ASCII" },
  { id: "pwsh", label: "PowerShell" },
  { id: "docker", label: "Docker Auth" },
  { id: "ldap", label: "LDAP" },
];

function encodePanel(tab: string, encode: (i: string) => Promise<string>, decode: (i: string) => Promise<string>, labels?: { encode?: string; decode?: string }) {
  return (
    <EncodePanel
      live={isLiveEncodeTab(tab)}
      onEncode={encode}
      onDecode={decode}
      encodeLabel={labels?.encode}
      decodeLabel={labels?.decode}
    />
  );
}

export function EncodeModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={ENCODE_TABS} defaultTab="b64" activeTab={activeTab} hideTabs={hideTabs} layout="converter" render={(currentTab) => {
      switch (currentTab) {
        case "b64": return encodePanel(currentTab, (i) => api.base64Encode(i), (i) => api.base64Decode(i));
        case "b64url": return encodePanel(currentTab, (i) => api.base64urlEncode(i), (i) => api.base64urlDecode(i));
        case "b32": return encodePanel(currentTab, (i) => api.base32Encode(i), (i) => api.base32Decode(i));
        case "url": return encodePanel(currentTab, (i) => api.urlEncode(i), (i) => api.urlDecode(i));
        case "hex": return encodePanel(currentTab, (i) => api.hexEncode(i), (i) => api.hexDecode(i));
        case "bin": return encodePanel(currentTab, (i) => api.binaryEncode(i), (i) => api.binaryDecode(i), { encode: "转二进制", decode: "转文本" });
        case "html": return encodePanel(currentTab, (i) => api.htmlEncode(i), (i) => api.htmlDecode(i));
        case "unicode": return encodePanel(currentTab, (i) => api.unicodeEscape(i), (i) => api.unicodeUnescape(i));
        case "rot13": return <RunPanel inputLabel="输入" buttonLabel="ROT13" outputLabel="结果" onRun={async (i) => api.rot13(i)} live />;
        case "ascii": return <RunPanel inputLabel="文本" buttonLabel="分析" outputLabel="字符信息" onRun={(i) => api.asciiAnalyze(i)} live />;
        case "pwsh": return <RunPanel inputLabel="PowerShell 命令" buttonLabel="生成 -EncodedCommand" outputLabel="Base64 (UTF-16LE)" onRun={async (i) => api.powershellEncode(i)} />;
        case "docker": return <RunPanel inputLabel="Docker Auth Base64" buttonLabel="解码 JSON" outputLabel="认证信息" onRun={(i) => api.dockerAuthDecode(i)} />;
        case "ldap": return <RunPanel inputLabel="LDAP 字符串" buttonLabel="转义" outputLabel="转义结果" onRun={(i) => api.ldapEscape(i)} live />;
        default: return null;
      }
    }} />
  );
}
