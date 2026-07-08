import { useEffect, useMemo, useRef, useState } from "react";
import { IconSearch } from "./Icons";
import { searchAll, getToolGroup, getWorkspaceLabel, WIKI_TOOL_ID, type SearchResult } from "../tools";
import { modeFromToolId, type NavigateTarget } from "../navigation/modes";

export function SearchModal({
  open,
  onClose,
  onNavigate,
  showAuxTools,
}: {
  open: boolean;
  onClose: () => void;
  onNavigate: (target: NavigateTarget) => void;
  showAuxTools: boolean;
}) {
  const [query, setQuery] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => searchAll(query, showAuxTools), [query, showAuxTools]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setIndex(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  useEffect(() => {
    setIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
      if (e.key === "ArrowDown") {
        e.preventDefault();
        setIndex((i) => Math.min(i + 1, results.length - 1));
      }
      if (e.key === "ArrowUp") {
        e.preventDefault();
        setIndex((i) => Math.max(i - 1, 0));
      }
      if (e.key === "Enter" && results[index]) {
        e.preventDefault();
        pickResult(results[index]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, results, index, onClose]);

  function pickResult(result: SearchResult) {
    if (result.kind === "tool") {
      onNavigate({ mode: modeFromToolId(result.tool.id), toolId: result.tool.id });
    } else {
      onNavigate({ mode: "wiki", toolId: WIKI_TOOL_ID, wikiArticleId: result.articleId });
    }
    onClose();
  }

  if (!open) return null;

  return (
    <div className="search-overlay" onClick={onClose}>
      <div className="search-modal" onClick={(e) => e.stopPropagation()}>
        <div className="search-input-wrap">
          <IconSearch className="search-input-icon" />
          <input
            ref={inputRef}
            className="search-input"
            placeholder="搜索工具与 Wiki… 如 payload、jwt、sqli"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <kbd className="search-kbd">ESC</kbd>
        </div>
        <div className="search-results">
          {results.length === 0 ? (
            <div className="search-empty">未找到匹配内容</div>
          ) : (
            results.map((result, i) => (
              <button
                key={result.kind === "tool" ? result.tool.id : `wiki-${result.articleId}`}
                type="button"
                className={i === index ? "search-result active" : "search-result"}
                onMouseEnter={() => setIndex(i)}
                onClick={() => pickResult(result)}
              >
                {result.kind === "tool" ? (
                  <>
                    <div>
                      <strong>{result.tool.name}</strong>
                      <span>{result.tool.description}</span>
                    </div>
                    <div className="search-result-meta">
                      <kbd>{getToolGroup(result.tool)}</kbd>
                      <kbd>{getWorkspaceLabel(result.tool.workspace)}</kbd>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <strong>{result.title}</strong>
                      <span>{result.summary}</span>
                    </div>
                    <div className="search-result-meta">
                      <kbd>Wiki</kbd>
                      <kbd>{result.category}</kbd>
                    </div>
                  </>
                )}
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
