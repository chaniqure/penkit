export type WikiStep = {
  title: string;
  description: string;
  payloads: string[];
  tips?: string;
};

export type WikiArticle = {
  id: string;
  title: string;
  category: string;
  tags: string[];
  summary: string;
  prerequisites: string[];
  steps: WikiStep[];
  chain?: string[];
  references?: { label: string; url: string }[];
};

export type WikiCategory = {
  id: string;
  name: string;
  icon: string;
  description: string;
};
