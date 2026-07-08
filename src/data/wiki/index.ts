import { BASICS_ARTICLES, RECON_ARTICLES } from "./articles/basics-recon";
import { SQLI_ARTICLES, XSS_ARTICLES } from "./articles/sqli-xss";
import { FILE_RCE_ARTICLES, SSRF_AUTH_ARTICLES, API_ARTICLES } from "./articles/file-auth-api";
import {
  JAVA_ARTICLES,
  MIDDLEWARE_ARTICLES,
  SERVICE_CLOUD_ARTICLES,
  INTERNAL_REDTEAM_ARTICLES,
  TOOLS_ARTICLES,
} from "./articles/java-cloud-tools";
import { WIKI_CATEGORIES } from "./categories";
import type { WikiArticle } from "./types";

export type { WikiArticle, WikiStep, WikiCategory } from "./types";
export { WIKI_CATEGORIES, WIKI_CATEGORY_NAMES, getCategoryByName } from "./categories";

export const WIKI_ARTICLES: WikiArticle[] = [
  ...BASICS_ARTICLES,
  ...RECON_ARTICLES,
  ...SQLI_ARTICLES,
  ...XSS_ARTICLES,
  ...FILE_RCE_ARTICLES,
  ...SSRF_AUTH_ARTICLES,
  ...API_ARTICLES,
  ...JAVA_ARTICLES,
  ...MIDDLEWARE_ARTICLES,
  ...SERVICE_CLOUD_ARTICLES,
  ...INTERNAL_REDTEAM_ARTICLES,
  ...TOOLS_ARTICLES,
];

export function getWikiArticle(id: string) {
  return WIKI_ARTICLES.find((a) => a.id === id);
}

export function getWikiByCategory(category: string) {
  return WIKI_ARTICLES.filter((a) => a.category === category);
}

export function getWikiStats() {
  return {
    total: WIKI_ARTICLES.length,
    categories: WIKI_CATEGORIES.map((c) => ({
      ...c,
      count: WIKI_ARTICLES.filter((a) => a.category === c.name).length,
    })),
  };
}
