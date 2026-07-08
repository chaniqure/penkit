import { useCallback, useEffect, useState, type ReactNode } from "react";
import { IconClear, IconExpand, IconSwap } from "./Icons";
import { useToast } from "./Toast";
import { JsonHighlight, looksLikeJson } from "../utils/jsonHighlight";

export async function copyText(text: string) {
  if (!text) return;
  await navigator.clipboard.writeText(text);
}

export function useCopy() {
  const toast = useToast();
  return useCallback(
    async (text: string) => {
      if (!text) return;
      await navigator.clipboard.writeText(text);
      toast("已复制到剪贴板");
    },
    [toast],
  );
}

export function ToolPanel({ children, layout = "default" }: { children: ReactNode; layout?: "default" | "converter" | "analyzer" | "generator" }) {
  return <section className={`tool-panel layout-${layout}`}>{children}</section>;
}

export function Field({
  label,
  value,
  onChange,
  placeholder,
  rows = 3,
  mono = true,
  hint,
}: {
  label: string;
  value: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  rows?: number;
  mono?: boolean;
  hint?: string;
}) {
  return (
    <label className="field">
      <span className="field-label-row">
        <span>{label}</span>
        {hint && <small className="field-hint">{hint}</small>}
      </span>
      <textarea
        className={mono ? "mono" : undefined}
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange?.(event.target.value)}
        readOnly={!onChange}
      />
    </label>
  );
}

export function OutputBox({
  label,
  value,
  onCopy,
  expanded: controlledExpanded,
  highlightJson = false,
}: {
  label: string;
  value: string;
  onCopy?: () => void;
  expanded?: boolean;
  highlightJson?: boolean;
}) {
  const [expanded, setExpanded] = useState(false);
  const copy = useCopy();
  const isExpanded = controlledExpanded ?? expanded;
  const showJson = highlightJson && looksLikeJson(value);

  return (
    <div className={isExpanded ? "output-box expanded" : "output-box"}>
      <div className="output-header">
        <span>{label}</span>
        <div className="output-actions">
          <button type="button" className="ghost" onClick={() => setExpanded((v) => !v)} title="展开/收起">
            <IconExpand className="icon-sm" />
          </button>
          <button
            type="button"
            className="ghost"
            onClick={() => (onCopy ? onCopy() : copy(value))}
            disabled={!value}
          >
            复制
          </button>
        </div>
      </div>
      <pre className={showJson ? "has-highlight" : undefined}>
        {showJson ? <JsonHighlight text={value} /> : value || "等待输出…"}
      </pre>
    </div>
  );
}

export function ErrorBox({ error }: { error: string }) {
  if (!error) return null;
  return <div className="error">{error}</div>;
}

export function Actions({ children }: { children: ReactNode }) {
  return <div className="actions">{children}</div>;
}

export function SelectField({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="field compact">
      <span>{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function TabBar({
  tabs,
  active,
  onChange,
}: {
  tabs: { id: string; label: string }[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="tab-bar">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          className={active === tab.id ? "tab-item active" : "tab-item"}
          onClick={() => onChange(tab.id)}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function ModulePanel({
  tabs,
  defaultTab,
  activeTab: controlledTab,
  onTabChange,
  hideTabs = false,
  layout = "default",
  render,
}: {
  tabs: { id: string; label: string }[];
  defaultTab: string;
  activeTab?: string;
  onTabChange?: (id: string) => void;
  hideTabs?: boolean;
  layout?: "default" | "converter" | "analyzer" | "generator";
  render: (tabId: string) => ReactNode;
}) {
  const [internalTab, setInternalTab] = useState(defaultTab);
  const activeTab = controlledTab ?? internalTab;

  useEffect(() => {
    if (controlledTab) setInternalTab(controlledTab);
  }, [controlledTab]);

  function setActiveTab(id: string) {
    if (!controlledTab) setInternalTab(id);
    onTabChange?.(id);
  }

  return (
    <ToolPanel layout={layout}>
      {!hideTabs && <TabBar tabs={tabs} active={activeTab} onChange={setActiveTab} />}
      <div className="tab-content">{render(activeTab)}</div>
    </ToolPanel>
  );
}

const LIVE_ENCODE_TABS = new Set(["b64", "b64url", "b32", "url", "hex", "bin", "html", "unicode"]);

export function isLiveEncodeTab(tab: string) {
  return LIVE_ENCODE_TABS.has(tab);
}

export function EncodePanel({
  onEncode,
  onDecode,
  encodeLabel = "编码",
  decodeLabel = "解码",
  live = false,
}: {
  onEncode: (input: string) => Promise<string>;
  onDecode: (input: string) => Promise<string>;
  encodeLabel?: string;
  decodeLabel?: string;
  live?: boolean;
}) {
  const [input, setInput] = useState("");
  const [encoded, setEncoded] = useState("");
  const [decoded, setDecoded] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = useCopy();

  const runEncode = useCallback(
    async (src = input) => {
      if (!src) {
        setEncoded("");
        return;
      }
      try {
        setError("");
        setBusy(true);
        setEncoded(await onEncode(src));
      } catch (err) {
        setError(String(err));
      } finally {
        setBusy(false);
      }
    },
    [input, onEncode],
  );

  const runDecode = useCallback(
    async (src = input) => {
      if (!src) {
        setDecoded("");
        return;
      }
      try {
        setError("");
        setBusy(true);
        setDecoded(await onDecode(src));
      } catch (err) {
        setError(String(err));
      } finally {
        setBusy(false);
      }
    },
    [input, onDecode],
  );

  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(() => {
      void runEncode();
      void runDecode();
    }, 280);
    return () => clearTimeout(timer);
  }, [input, live, runEncode, runDecode]);

  function swap() {
    const next = encoded || decoded;
    if (!next) return;
    setInput(next);
    setEncoded("");
    setDecoded("");
  }

  function clear() {
    setInput("");
    setEncoded("");
    setDecoded("");
    setError("");
  }

  return (
    <>
      <div className="converter-grid">
        <div className="converter-input">
          <Field
            label="输入"
            value={input}
            onChange={setInput}
            placeholder="输入文本…"
            rows={8}
            hint={live ? "实时计算" : undefined}
          />
          <Actions>
            {live ? (
              <>
                <span className={`live-badge${busy ? " busy" : ""}`}>{busy ? "计算中…" : "实时"}</span>
                <button type="button" className="ghost" onClick={swap} title="输出填入输入">
                  <IconSwap className="icon-sm" />
                </button>
                <button type="button" className="ghost" onClick={clear} title="清空">
                  <IconClear className="icon-sm" />
                </button>
              </>
            ) : (
              <>
                <button type="button" onClick={() => runEncode()}>{encodeLabel}</button>
                <button type="button" onClick={() => runDecode()}>{decodeLabel}</button>
                <button type="button" className="ghost" onClick={swap} title="输出填入输入">
                  <IconSwap className="icon-sm" />
                </button>
                <button type="button" className="ghost" onClick={clear} title="清空">
                  <IconClear className="icon-sm" />
                </button>
              </>
            )}
          </Actions>
        </div>
        <div className="converter-output">
          <OutputBox label="编码结果" value={encoded} onCopy={() => copy(encoded)} />
          <OutputBox label="解码结果" value={decoded} onCopy={() => copy(decoded)} />
        </div>
      </div>
      <ErrorBox error={error} />
    </>
  );
}

export function RunPanel({
  inputLabel,
  inputPlaceholder,
  buttonLabel,
  outputLabel,
  onRun,
  rows = 3,
  extra,
  live = false,
  highlightJson = false,
}: {
  inputLabel: string;
  inputPlaceholder?: string;
  buttonLabel: string;
  outputLabel: string;
  onRun: (input: string) => Promise<string>;
  rows?: number;
  extra?: ReactNode;
  live?: boolean;
  highlightJson?: boolean;
}) {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  const copy = useCopy();

  const run = useCallback(async () => {
    if (!input) {
      setOutput("");
      return;
    }
    try {
      setError("");
      setOutput(await onRun(input));
    } catch (err) {
      setError(String(err));
    }
  }, [input, onRun]);

  useEffect(() => {
    if (!live) return;
    const timer = setTimeout(() => void run(), 320);
    return () => clearTimeout(timer);
  }, [input, live, run]);

  return (
    <>
      {extra}
      <Field label={inputLabel} value={input} onChange={setInput} placeholder={inputPlaceholder} rows={rows} hint={live ? "实时计算" : undefined} />
      {!live && (
        <Actions>
          <button type="button" onClick={run}>{buttonLabel}</button>
        </Actions>
      )}
      <ErrorBox error={error} />
      <OutputBox label={outputLabel} value={output} onCopy={() => copy(output)} highlightJson={highlightJson} />
    </>
  );
}
