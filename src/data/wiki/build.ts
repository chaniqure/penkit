import type { WikiArticle, WikiStep } from "./types";

const DEFAULT_PREREQ = ["已获得书面或口头授权", "测试范围与时间窗口已明确"];

type StepInput = { title: string; description: string; payloads: string[]; tips?: string };

export function wiki(
  id: string,
  title: string,
  category: string,
  tags: string[],
  summary: string,
  steps: StepInput[],
  opts?: {
    prerequisites?: string[];
    chain?: string[];
    references?: { label: string; url: string }[];
  },
): WikiArticle {
  return {
    id,
    title,
    category,
    tags,
    summary,
    prerequisites: opts?.prerequisites ?? DEFAULT_PREREQ,
    steps: steps as WikiStep[],
    chain: opts?.chain,
    references: opts?.references,
  };
}

export const PAT = {
  sqli: { label: "PayloadAllTheThings - SQLi", url: "https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/SQL%20Injection" },
  xss: { label: "PayloadAllTheThings - XSS", url: "https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/XSS%20Injection" },
  ssrf: { label: "PayloadAllTheThings - SSRF", url: "https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/Server%20Side%20Request%20Forgery" },
  xxe: { label: "PayloadAllTheThings - XXE", url: "https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/XXE%20Injection" },
  lfi: { label: "PayloadAllTheThings - LFI", url: "https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/File%20Inclusion" },
  ssti: { label: "PayloadAllTheThings - SSTI", url: "https://github.com/swisskyrepo/PayloadsAllTheThings/tree/master/Server%20Side%20Template%20Injection" },
};
