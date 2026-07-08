import type { ReactNode } from "react";

type Token = { type: "key" | "string" | "number" | "boolean" | "null" | "punct"; value: string };

function tokenizeJson(text: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    if (/\s/.test(ch)) {
      i += 1;
      continue;
    }

    if (ch === '"') {
      let j = i + 1;
      while (j < text.length) {
        if (text[j] === "\\") {
          j += 2;
          continue;
        }
        if (text[j] === '"') {
          j += 1;
          break;
        }
        j += 1;
      }
      const slice = text.slice(i, j);
      let k = j;
      while (k < text.length && /\s/.test(text[k])) k += 1;
      const isKey = text[k] === ":";
      tokens.push({ type: isKey ? "key" : "string", value: slice });
      i = j;
      continue;
    }

    if (/[-0-9]/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /[0-9eE+.\-]/.test(text[j])) j += 1;
      tokens.push({ type: "number", value: text.slice(i, j) });
      i = j;
      continue;
    }

    if (text.startsWith("true", i) || text.startsWith("false", i)) {
      const word = text.startsWith("true", i) ? "true" : "false";
      tokens.push({ type: "boolean", value: word });
      i += word.length;
      continue;
    }

    if (text.startsWith("null", i)) {
      tokens.push({ type: "null", value: "null" });
      i += 4;
      continue;
    }

    tokens.push({ type: "punct", value: ch });
    i += 1;
  }

  return tokens;
}

export function JsonHighlight({ text }: { text: string }): ReactNode {
  if (!text) {
    return <span className="json-placeholder">等待输出…</span>;
  }

  const tokens = tokenizeJson(text);
  return (
    <code className="json-highlight mono">
      {tokens.map((token, index) => (
        <span key={`${index}-${token.value}`} className={`json-${token.type}`}>
          {token.value}
        </span>
      ))}
    </code>
  );
}

export function looksLikeJson(text: string): boolean {
  const trimmed = text.trim();
  return (trimmed.startsWith("{") && trimmed.endsWith("}")) || (trimmed.startsWith("[") && trimmed.endsWith("]"));
}
