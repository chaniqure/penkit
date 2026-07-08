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

export function GeneratorModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  const [pwLen, setPwLen] = useState(16);
  const [upper, setUpper] = useState(true);
  const [digits, setDigits] = useState(true);
  const [symbols, setSymbols] = useState(true);
  const [randLen, setRandLen] = useState(32);
  const [randMode, setRandMode] = useState("hex");
  const [output, setOutput] = useState("");

  return (
    <ModulePanel tabs={[
      { id: "pw", label: "密码" }, { id: "rand", label: "随机串" }, { id: "uuid", label: "UUID" },
      { id: "hex", label: "随机 Hex" }, { id: "dict", label: "字典变异" },
    ]} defaultTab="pw" activeTab={activeTab} hideTabs={hideTabs} layout="generator" render={(tab) => {
      if (tab === "pw") return (
        <>
          <div className="inline-fields">
            <label className="field compact"><span>长度</span><input type="number" value={pwLen} onChange={(e) => setPwLen(Number(e.target.value))} /></label>
            <label className="check-field"><input type="checkbox" checked={upper} onChange={(e) => setUpper(e.target.checked)} />大写</label>
            <label className="check-field"><input type="checkbox" checked={digits} onChange={(e) => setDigits(e.target.checked)} />数字</label>
            <label className="check-field"><input type="checkbox" checked={symbols} onChange={(e) => setSymbols(e.target.checked)} />符号</label>
          </div>
          <Actions><button type="button" onClick={async () => setOutput(await api.passwordGenerate(pwLen, upper, digits, symbols))}>生成</button></Actions>
          <OutputBox label="密码" value={output} />
        </>
      );
      if (tab === "rand") return (
        <>
          <div className="inline-fields">
            <label className="field compact"><span>长度</span><input type="number" value={randLen} onChange={(e) => setRandLen(Number(e.target.value))} /></label>
            <SelectField label="类型" value={randMode} onChange={setRandMode} options={[
              { value: "hex", label: "Hex" }, { value: "alnum", label: "字母数字" }, { value: "ascii", label: "ASCII" }, { value: "base64", label: "Base64字符" },
            ]} />
            <button type="button" onClick={async () => setOutput(await api.randomString(randLen, randMode))}>生成</button>
          </div>
          <OutputBox label="结果" value={output} />
        </>
      );
      if (tab === "uuid") return (
        <>
          <Actions><button type="button" onClick={async () => setOutput(await api.uuidGenerate())}>生成 UUID</button></Actions>
          <OutputBox label="UUID" value={output} />
        </>
      );
      if (tab === "dict") return <DictMutatePanel />;
      return (
        <>
          <div className="inline-fields">
            <SelectField label="字节数" value="16" onChange={async (v) => setOutput(await api.generateRandomHex(Number(v)))} options={[
              { value: "16", label: "16 bytes" }, { value: "32", label: "32 bytes" }, { value: "64", label: "64 bytes" },
            ]} />
            <button type="button" onClick={async () => setOutput(await api.generateRandomHex(16))}>生成 16 字节</button>
          </div>
          <OutputBox label="Hex Key" value={output} />
        </>
      );
    }} />
  );
}

function DictMutatePanel() {
  const [base, setBase] = useState("admin");
  const [rules, setRules] = useState("all");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="基础词" value={base} onChange={setBase} rows={1} />
      <Field label="规则 (all/cap/suffix/prefix/leet/year，逗号分隔)" value={rules} onChange={setRules} rows={1} />
      <Actions><button type="button" onClick={async () => setOutput(await api.dictMutate(base, rules))}>生成字典</button></Actions>
      <OutputBox label="变异字典" value={output} />
    </>
  );
}

