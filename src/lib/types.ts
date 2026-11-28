/**
 * The shape Ask Precision's UI renders.
 *
 * This is also the contract for the model that will run on the operator's own
 * machine (Ollama + qwen behind cloudflared): the website posts a question and
 * receives exactly this object.
 */

export type Status = "ok" | "blocked";

export interface Chip {
  label: string;
  kind: "metric" | "dimension";
}

export interface Column {
  key: string;
  label: string;
  unit?: string;
  numeric?: boolean;
}

export interface BarRow {
  label: string;
  value: number;
}

export interface ChartSeries {
  metric: string;
  rows: BarRow[];
}

export interface Check {
  label: string;
  state: "pass" | "caution";
  detail: string;
}

export interface Answer {
  status: Status;

  /** What the system understood: measures and the dimensions it split by. */
  understood: Chip[];

  /** The question as the system restated it before running. */
  interpreted: string;

  /** Answered state. */
  rows?: Record<string, string | number>[];
  columns?: Column[];
  charts?: ChartSeries[];
  how?: { summary: string; grain: string; checks: string };
  notes?: string[];
  checks?: Check[];
  lineage?: string;
  sql?: string;

  /** Blocked state. */
  blocked?: {
    headline: string;
    body: string;
    why: string;
    rule: string;
    altHeading: string;
    altQuestions: string[];
  };

  meta: { ms: number; engine: "sample" | "remote" };
}

export interface AskRequest {
  question: string;
  tenant?: string;
}
