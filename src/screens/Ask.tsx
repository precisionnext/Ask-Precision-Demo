import { useRef, useState } from "react";
import { AskError, askPrecision } from "../lib/client";
import type { Answer } from "../lib/types";
import BarChart from "../components/BarChart";
import { AlertTriangle, ChevronDown, ShieldAlert, Sliders, Sparkles } from "../components/Icons";

interface Example {
  title: string;
  question: string;
}

const exampleGroups: { group: string; items: Example[]; more?: Example[] }[] = [
  {
    group: "Field",
    items: [
      {
        title: "Field reach by region",
        question: "How many calls did we make and how many HCPs did we reach in each region?",
      },
      { title: "Field activity next to prescriptions", question: "By region, how do calls compare with TRx?" },
      { title: "Calls where each brand was detailed", question: "In how many calls was each brand discussed?" },
    ],
  },
  {
    group: "Marketing",
    items: [
      { title: "Media efficiency by publisher", question: "What did each publisher deliver and at what cost?" },
      { title: "Email engagement by campaign", question: "How did each email campaign perform?" },
      {
        title: "Omnichannel engagement next to calls and new prescriptions",
        question:
          "Per brand and month, how many professionals did we engage across all channels, how many valid calls discussed the brand, and what were NRx?",
      },
    ],
    more: [{ title: "Channel mix by month", question: "How did spend split across channels each month?" }],
  },
  {
    group: "Sales",
    items: [
      {
        title: "Prescriptions vs distribution by brand",
        question: "How do prescriptions compare with distribution units by brand?",
      },
      { title: "Patients by brand and month", question: "How many patients were on each brand each month?" },
      {
        title: "Paid and rejected claims by payer channel",
        question: "How many claims were paid and rejected for each brand by payer channel?",
      },
    ],
    more: [{ title: "NRx vs TRx by brand", question: "How do new prescriptions compare with total prescriptions by brand?" }],
  },
  {
    group: "More",
    items: [
      {
        title: "Goal attainment by region for the primary sales team",
        question: "How is each region doing against its sales goal?",
      },
      {
        title: "Specialty pharmacy fill rate by pharmacy",
        question: "Which specialty pharmacies fill referrals best?",
      },
      {
        title: "Copay assistance by payer channel",
        question: "What share of paid claims used the copay card, by payer channel?",
      },
    ],
  },
];

const refusals = [
  "Call volume by brand",
  "Media impressions by HCP segment",
  "Total patients this year",
  "MSL interactions next to sales calls",
  "Daily prescriptions",
];

interface RecentRow {
  q: string;
  status: "ok" | "blocked";
  rows?: number;
  who: string;
  when: string;
}

const seedRecent: RecentRow[] = [
  {
    q: "How many calls did we make and how many HCPs did we reach in each region?",
    status: "ok",
    rows: 5,
    who: "Ajay Kunnumal",
    when: "1h ago",
  },
  {
    q: "Which regions are behind their sales goal, and how many calls did we make there?",
    status: "blocked",
    who: "Ajay Kunnumal",
    when: "1h ago",
  },
  {
    q: "How many calls did we make and how many HCPs did we reach in each region?",
    status: "ok",
    rows: 5,
    who: "Ajay Kunnumal",
    when: "1h ago",
  },
  {
    q: "How many calls did we make and how many HCPs did we reach in each region?",
    status: "ok",
    rows: 5,
    who: "Pre Nex",
    when: "6d ago",
  },
  { q: "Assisted claims by out-of-pocket band", status: "blocked", who: "Pre Nex", when: "6d ago" },
];

export default function Ask() {
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const [answer, setAnswer] = useState<Answer | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [recent, setRecent] = useState<RecentRow[]>(seedRecent);
  const [metric, setMetric] = useState(0);
  const [tab, setTab] = useState<"checks" | "lineage" | "sql">("checks");
  const [openMore, setOpenMore] = useState<Record<string, boolean>>({});
  const inputRef = useRef<HTMLInputElement>(null);

  async function run(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    setBusy(true);
    setError("");
    setAsked(q);
    setQuestion(q);
    try {
      const a = await askPrecision({ question: q });
      setAnswer(a);
      setMetric(0);
      setTab("checks");
      setRecent((rows) => [
        {
          q,
          status: a.status,
          rows: a.rows?.length,
          who: "Ajay Kunnumal",
          when: "just now",
        },
        ...rows,
      ]);
    } catch (err) {
      setError(err instanceof AskError ? err.message : "Something went wrong asking the machine.");
    } finally {
      setBusy(false);
    }
  }

  const reset = () => {
    setAnswer(null);
    setQuestion("");
    setAsked("");
    setError("");
    inputRef.current?.focus();
  };

  return (
    <div className="canvas">
      <div className="dh-head">
        <div>
          <h1>Ask</h1>
          <p>
            Ask in plain words. Answers come only from checked models, and anything that would mislead is blocked with a
            safe alternative.
          </p>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {answer && (
            <button className="btn" type="button" onClick={reset}>
              New question
            </button>
          )}
          <button className="btn" type="button">
            <Sliders size={15} />
            Build a question
          </button>
        </div>
      </div>

      <div className="card askbox">
        <form
          className="askform"
          onSubmit={(e) => {
            e.preventDefault();
            run(question);
          }}
        >
          <span className="askform__icon">
            <Sparkles size={18} />
          </span>
          <input
            ref={inputRef}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="For example: calls by region last quarter"
            aria-label="Your question"
          />
          <button className="btn btn--primary" type="submit" disabled={busy || question.trim().length === 0}>
            {busy ? (
              <span className="dots">
                <i />
                <i />
                <i />
              </span>
            ) : (
              <>
                <span aria-hidden="true">→</span> Ask
              </>
            )}
          </button>
        </form>
      </div>

      {error && <div className="errorbox">{error}</div>}

      {answer && (
        <div className="card understood">
          <span className="understood__label">Understood as</span>
          {answer.understood.map((c) => (
            <span className={`chip ${c.kind === "metric" ? "chip--metric" : ""}`} key={c.label}>
              {c.label}
              <span className="chip__x" aria-hidden="true">
                ×
              </span>
            </span>
          ))}
          <button className="link" type="button" onClick={reset}>
            + Change
          </button>
        </div>
      )}

      {!answer && (
        <>
          <section className="ex">
            <h2 className="dh-h2">Start with a question people ask</h2>
            <div className="ex__cols">
              {exampleGroups.map((g) => {
                const expanded = Boolean(openMore[g.group]);
                const items = expanded && g.more ? [...g.items, ...g.more] : g.items;
                return (
                  <div className="ex__col" key={g.group}>
                    <h3>{g.group}</h3>
                    <ul>
                      {items.map((ex) => (
                        <li key={ex.title}>
                          <button className="ex__item" type="button" onClick={() => run(ex.question)}>
                            <strong>{ex.title}</strong>
                            <span>{ex.question}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                    {g.more && (
                      <button
                        className="btn btn--ghost btn--sm showmore"
                        type="button"
                        onClick={() => setOpenMore((s) => ({ ...s, [g.group]: !expanded }))}
                      >
                        <ChevronDown size={14} />
                        {expanded ? "Show less" : "Show more"}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          <section className="guard">
            <div className="guard__head">
              <ShieldAlert size={16} />
              See what the models refuse to answer
            </div>
            <p>These questions would produce a number that looks right but is wrong. Each one is blocked and explained.</p>
            <div className="guard__chips">
              {refusals.map((r) => (
                <button key={r} className="chip chip--danger" type="button" onClick={() => run(r)}>
                  {r}
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {answer && (
        <section className="card result">
          {answer.status === "ok" ? (
            <Answered answer={answer} asked={asked} metric={metric} setMetric={setMetric} tab={tab} setTab={setTab} />
          ) : (
            <BlockedView answer={answer} onAsk={run} />
          )}
        </section>
      )}

      <section className="recent">
        <h2 className="dh-h2">Recent questions</h2>
        <div className="card card--flush">
          <ul className="recent__list">
            {recent.map((r, i) => (
              <li key={`${r.q}-${i}`}>
                <button className="recent__row" type="button" onClick={() => run(r.q)}>
                  <span className="recent__q">{r.q}</span>
                  <span className={`pill ${r.status === "ok" ? "pill--ok" : "pill--warn"}`}>
                    {r.status === "ok" ? "Answered" : "Blocked"}
                  </span>
                  <span className="dh-sub">
                    {r.status === "ok" && r.rows ? `${r.rows} rows · ` : ""}
                    {r.who} · {r.when}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

function Answered({
  answer,
  asked,
  metric,
  setMetric,
  tab,
  setTab,
}: {
  answer: Answer;
  asked: string;
  metric: number;
  setMetric: (n: number) => void;
  tab: "checks" | "lineage" | "sql";
  setTab: (t: "checks" | "lineage" | "sql") => void;
}) {
  const charts = answer.charts ?? [];
  const series = charts[Math.min(metric, charts.length - 1)];

  return (
    <>
      <header className="result__head">
        <div>
          <h2>{answer.interpreted || asked}</h2>
          <p className="dh-sub">
            {answer.rows?.length ?? 0} rows · {answer.meta.ms} ms
          </p>
        </div>
        {charts.length > 1 && (
          <select
            className="select"
            aria-label="Metric shown in the chart"
            value={metric}
            onChange={(e) => setMetric(Number(e.target.value))}
          >
            {charts.map((c, i) => (
              <option key={c.metric} value={i}>
                {c.metric}
              </option>
            ))}
          </select>
        )}
      </header>

      {answer.how && (
        <div className="how">
          <strong>How this was answered</strong>
          <span>{answer.how.summary}</span>
          <span>{answer.how.grain}</span>
          <span>{answer.how.checks}</span>
          <button className="link" type="button" onClick={() => setTab("checks")}>
            See the checks
          </button>
        </div>
      )}

      {series && <BarChart rows={series.rows} />}

      {answer.rows && answer.columns && (
        <div className="tablewrap">
          <table className="dh-table">
            <thead>
              <tr>
                {answer.columns.map((c) => (
                  <th key={c.key} className={c.numeric ? "num" : undefined}>
                    {c.label}
                    {c.unit ? <span className="unit"> {c.unit}</span> : null}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {answer.rows.map((row, i) => (
                <tr key={i}>
                  {answer.columns!.map((c) => (
                    <td key={c.key} className={c.numeric ? "num" : undefined}>
                      {formatCell(row[c.key])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {answer.notes && answer.notes.length > 0 && (
        <div className="notes">
          <AlertTriangle size={16} />
          <ul>
            {answer.notes.map((n) => {
              const [head, ...rest] = n.split(": ");
              const hasHead = rest.length > 0 && head.length < 40;
              return (
                <li key={n}>
                  {hasHead ? (
                    <>
                      <b>{head}:</b> {rest.join(": ")}
                    </>
                  ) : (
                    n
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <div className="tabs" role="tablist">
        {(
          [
            ["checks", "Safety checks"],
            ["lineage", "Definitions & lineage"],
            ["sql", "SQL"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            className={tab === id ? "is-on" : ""}
            type="button"
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "checks" && (
        <div className="checks">
          {(answer.checks ?? []).map((c) => (
            <div className="check" key={c.label}>
              <span className={`check__icon ${c.state}`}>
                {c.state === "pass" ? <PassIcon /> : <AlertTriangle size={16} />}
              </span>
              <div>
                <div className="check__label">
                  {c.label}
                  <span className="check__state">{c.state === "pass" ? "Passed" : "Caution"}</span>
                </div>
                <div className="check__detail">{c.detail}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === "lineage" && <div className="lineage">{answer.lineage}</div>}
      {tab === "sql" && <pre className="code">{answer.sql}</pre>}
    </>
  );
}

function PassIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12 2.5 2.5 4.5-5" />
    </svg>
  );
}

function BlockedView({ answer, onAsk }: { answer: Answer; onAsk: (q: string) => void }) {
  const b = answer.blocked;
  if (!b) return null;
  return (
    <div className="blocked">
      <div className="blocked__head">
        <ShieldAlert size={18} />
        {b.headline}
      </div>

      <div className="note note--warn">{b.body}</div>

      <div className="blocked__section">
        <h3>You asked</h3>
        <p className="blocked__question">{answer.interpreted}</p>
      </div>

      <div className="blocked__section">
        <h3>Why it was blocked</h3>
        <p className="note">{b.why}</p>
        <p className="blocked__rule">Rule: {b.rule}</p>
      </div>

      <div className="blocked__section blocked__alts">
        <h3>Ask this instead</h3>
        <div className="alt-head">{b.altHeading}</div>
        <div className="guard__chips">
          {b.altQuestions.map((q) => (
            <button className="chip" type="button" key={q} onClick={() => onAsk(q)}>
              {q}
            </button>
          ))}
        </div>
        <p className="dh-sub">Each one is checked again before it runs.</p>
      </div>
    </div>
  );
}

function formatCell(v: string | number | undefined) {
  if (v === undefined) return "—";
  if (typeof v === "number") return Number.isInteger(v) ? v.toLocaleString("en-US") : v.toFixed(2);
  return v;
}
