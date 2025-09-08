export type Dream = {
  id: string;
  text: string;
  createdAt: number; // ms
  tags: string[];
  lang?: string;
};

export type Analysis = {
  dreamId: string;
  summary: string;
  themes: string[];
  emotions: string[];
  advice?: string;
  model?: string;
  createdAt: number;
};
