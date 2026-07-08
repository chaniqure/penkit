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

export function TextModule({ activeTab, hideTabs = true }: ModuleViewProps) {
  return (
    <ModulePanel tabs={[
      { id: "json", label: "JSON" }, { id: "regex", label: "正则" }, { id: "transform", label: "转换" },
      { id: "lines", label: "行处理" }, { id: "stats", label: "统计" }, { id: "extract", label: "提取" },
      { id: "diff", label: "Diff" }, { id: "xml", label: "XML" },
    ]} defaultTab="json" activeTab={activeTab} hideTabs={hideTabs} render={(tab) => {
      if (tab === "json") return <JsonPanel />;
      if (tab === "regex") return <RegexPanel />;
      if (tab === "transform") return <TransformPanel />;
      if (tab === "lines") return <LinesPanel />;
      if (tab === "stats") return <RunPanel inputLabel="文本" buttonLabel="统计" outputLabel="信息" onRun={(i) => api.textStats(i)} rows={5} />;
      if (tab === "extract") return <RunPanel inputLabel="文本" buttonLabel="提取 IOC" outputLabel="URL/Email/IP" onRun={(i) => api.extractIocs(i)} rows={5} />;
      if (tab === "diff") return <DiffPanel />;
      return <RunPanel inputLabel="XML" buttonLabel="校验" outputLabel="结果" onRun={(i) => api.xmlValidate(i)} rows={6} />;
    }} />
  );
}

function JsonPanel() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const [mode, setMode] = useState<"format" | "minify" | "validate">("format");

  const run = useCallback(async () => {
    if (!input.trim()) {
      setOutput("");
      setError("");
      return;
    }
    try {
      const cmd = mode === "format" ? "json_format" : mode === "minify" ? "json_minify" : "json_validate";
      setOutput(await api[cmd === "json_format" ? "jsonFormat" : cmd === "json_minify" ? "jsonMinify" : "jsonValidate"](input));
      setError("");
    } catch (e) {
      setError(String(e));
    }
  }, [input, mode]);

  useEffect(() => {
    const timer = setTimeout(() => void run(), 350);
    return () => clearTimeout(timer);
  }, [run]);

  return (
    <div className="json-workspace">
      <div className="json-editor-pane">
        <Field label="JSON 输入" value={input} onChange={setInput} rows={14} hint="实时格式化" />
        <Actions>
          <button type="button" className={mode === "format" ? "tab-item active" : "tab-item"} onClick={() => setMode("format")}>格式化</button>
          <button type="button" className={mode === "minify" ? "tab-item active" : "tab-item"} onClick={() => setMode("minify")}>压缩</button>
          <button type="button" className={mode === "validate" ? "tab-item active" : "tab-item"} onClick={() => setMode("validate")}>校验</button>
        </Actions>
        <ErrorBox error={error} />
      </div>
      <div className="json-preview-pane">
        <OutputBox label={mode === "validate" ? "校验结果" : "预览"} value={output} highlightJson={mode !== "validate"} />
      </div>
    </div>
  );
}

function RegexPanel() {
  const [pattern, setPattern] = useState("");
  const [input, setInput] = useState("");
  const [replacement, setReplacement] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="正则" value={pattern} onChange={setPattern} rows={1} />
      <Field label="文本" value={input} onChange={setInput} rows={4} />
      <Field label="替换（可选）" value={replacement} onChange={setReplacement} rows={1} />
      <Actions><button type="button" onClick={async () => setOutput(await api.regexTest(pattern, input, replacement))}>测试</button></Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function TransformPanel() {
  const [mode, setMode] = useState("upper");
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <SelectField label="模式" value={mode} onChange={setMode} options={[
        "upper", "lower", "title", "snake", "camel", "pascal", "kebab", "reverse", "trim-lines",
      ].map((m) => ({ value: m, label: m }))} />
      <Field label="输入" value={input} onChange={setInput} rows={4} />
      <Actions><button type="button" onClick={async () => setOutput(await api.textTransform(input, mode))}>转换</button></Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function LinesPanel() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <Field label="输入" value={input} onChange={setInput} rows={6} />
      <Actions>
        <button type="button" onClick={async () => setOutput(await api.textSortLines(input, false))}>升序</button>
        <button type="button" onClick={async () => setOutput(await api.textSortLines(input, true))}>降序</button>
        <button type="button" onClick={async () => setOutput(await api.textDeduplicateLines(input))}>去重</button>
      </Actions>
      <OutputBox label="结果" value={output} />
    </>
  );
}

function DiffPanel() {
  const [left, setLeft] = useState("");
  const [right, setRight] = useState("");
  const [output, setOutput] = useState("");
  return (
    <>
      <div className="split-fields">
        <Field label="文本 A" value={left} onChange={setLeft} rows={5} />
        <Field label="文本 B" value={right} onChange={setRight} rows={5} />
      </div>
      <Actions><button type="button" onClick={async () => setOutput(await api.textDiff(left, right))}>对比</button></Actions>
      <OutputBox label="Diff" value={output} />
    </>
  );
}

