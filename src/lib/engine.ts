import type { Answer, AskRequest } from "./types";

/**
 * Sample engine.
 *
 * Answers the demo's example questions with the same copy, figures and checks
 * the live demo produces, so the replica can be shown before the model on the
 * operator's machine exists. It is not a language model: it matches the question
 * against a fixed catalogue. Anything outside the catalogue is refused with a
 * plain explanation instead of a guessed number.
 */

const started = () => performance.now();

const fieldRows = [
  { Region: "Midwest", calls: 540, hcps: 38, freq: 14 },
  { Region: "Northeast", calls: 560, hcps: 40, freq: 13.73 },
  { Region: "Southeast", calls: 573, hcps: 38, freq: 14.87 },
  { Region: "Unaligned", calls: 35, hcps: 2, freq: 17.5 },
  { Region: "West", calls: 609, hcps: 39, freq: 15.23 },
];

const attainmentRows = [
  { Region: "Midwest", trx: 1124, goal: 1180, pct: 95.3 },
  { Region: "Northeast", trx: 1387, goal: 1340, pct: 103.5 },
  { Region: "Southeast", trx: 1189, goal: 1210, pct: 98.3 },
  { Region: "West", trx: 1206, goal: 1290, pct: 93.5 },
];

const mappingNote =
  "Standard pipeline, approved by system standard. 24 of 24 mapping rows are proposed, awaiting approval (0 approved). The answer does not read the proposed rows; approval of mappings is a decision for a person.";

function reachAnswer(ms: number): Answer {
  return {
    status: "ok",
    understood: [
      { label: "Call volume", kind: "metric" },
      { label: "Unique HCP reach", kind: "metric" },
      { label: "Call frequency", kind: "metric" },
      { label: "by Region", kind: "dimension" },
    ],
    interpreted: "How many calls did we make and how many HCPs did we reach in each region?",
    columns: [
      { key: "Region", label: "Region" },
      { key: "calls", label: "Call volume", unit: "(calls)", numeric: true },
      { key: "hcps", label: "Unique HCP reach", unit: "(HCPs)", numeric: true },
      { key: "freq", label: "Call frequency", unit: "(calls per HCP)", numeric: true },
    ],
    rows: fieldRows,
    charts: [
      { metric: "Call volume", rows: fieldRows.map((r) => ({ label: r.Region, value: r.calls })) },
      { metric: "Unique HCP reach", rows: fieldRows.map((r) => ({ label: r.Region, value: r.hcps })) },
      { metric: "Call frequency", rows: fieldRows.map((r) => ({ label: r.Region, value: r.freq })) },
    ],
    how: {
      summary:
        "Call volume, Unique HCP reach, Call frequency split by Region, read from Field calls (fct_interaction).",
      grain: "One row is: One row per call (a rep meeting one HCP).",
      checks: "4 of 5 safety checks passed, 1 with a caution.",
    },
    notes: [
      "Call volume: Call volume is not the number of HCPs reached.",
      "Unique HCP reach: A distinct count. Do not add rows together — an HCP reached in two months is still one HCP for the quarter.",
      "Call frequency: A ratio — recomputed at every level, never averaged from lower levels.",
      mappingNote,
    ],
    checks: [
      {
        label: "Understand the question",
        state: "pass",
        detail: "Call volume, Unique HCP reach, Call frequency by Region",
      },
      { label: "Check data governance", state: "pass", detail: "Commercial data only" },
      {
        label: "Check grain: Field calls",
        state: "pass",
        detail: "One row per call (a rep meeting one HCP). Can be summarised to the requested level.",
      },
      {
        label: "Check how measures add up",
        state: "caution",
        detail: "Unique HCP reach, Call frequency are recalculated at the requested level — rows must not be summed.",
      },
      { label: "Plan approved", state: "pass", detail: "Read-only query generated from approved contracts." },
    ],
    lineage:
      "Measures: field.call_volume, field.reach_hcps, field.reach_frequency · Table: pd.fct_interaction · Dimensions: pd.dim_territory.region · Contract version 0.5.0 · Synthetic data at 0.15 scale.",
    sql: `select t.region,
       count(*) as call_volume,
       count(distinct f.hcp_id) as unique_hcp_reach,
       round(count(*)::numeric / nullif(count(distinct f.hcp_id), 0), 2) as call_frequency
from pd.fct_interaction f
left join pd.dim_territory t on t.territory_id = f.territory_id
where f.occurred_at >= :period_start
group by t.region
order by call_volume desc;`,
    meta: { ms, engine: "sample" },
  };
}

function attainmentAnswer(ms: number): Answer {
  return {
    status: "ok",
    understood: [
      { label: "Sales goal", kind: "metric" },
      { label: "TRx", kind: "metric" },
      { label: "Goal attainment", kind: "metric" },
      { label: "by Region", kind: "dimension" },
    ],
    interpreted: "How is each region doing against its sales goal, for the primary sales team?",
    columns: [
      { key: "Region", label: "Region" },
      { key: "trx", label: "TRx", numeric: true },
      { key: "goal", label: "Sales goal", numeric: true },
      { key: "pct", label: "Attainment", unit: "(%)", numeric: true },
    ],
    rows: attainmentRows,
    charts: [
      { metric: "Goal attainment", rows: attainmentRows.map((r) => ({ label: r.Region, value: r.pct })) },
      { metric: "TRx", rows: attainmentRows.map((r) => ({ label: r.Region, value: r.trx })) },
    ],
    how: {
      summary: "Sales goal, TRx and Goal attainment split by Region, read from Position credit (fct_position_credit).",
      grain: "One row is: one position's credit for the period.",
      checks: "5 of 5 safety checks passed.",
    },
    notes: [
      "Goal attainment: A ratio — recomputed from summed TRx and summed goal, never averaged from territory ratios.",
      "Sales goal: Goals belong to positions. A territory without an open position has no goal and is excluded.",
      "Unaligned activity is not part of attainment and is excluded rather than folded into another region.",
      mappingNote,
    ],
    checks: [
      { label: "Understand the question", state: "pass", detail: "Sales goal, TRx, Goal attainment by Region" },
      { label: "Check data governance", state: "pass", detail: "Commercial data only" },
      {
        label: "Check grain: Position credit",
        state: "pass",
        detail: "One row per position per period. Can be summarised to region.",
      },
      {
        label: "Check how measures add up",
        state: "pass",
        detail: "Attainment recomputed from totals; TRx and goal summed before dividing.",
      },
      { label: "Plan approved", state: "pass", detail: "Read-only query generated from approved contracts." },
    ],
    lineage:
      "Measures: credit.goal_trx, credit.actual_trx, credit.goal_attainment · Table: pd.fct_position_credit · Dimensions: pd.dim_territory.region · Contract version 0.5.0.",
    sql: `select t.region,
       sum(c.actual_trx) as trx,
       sum(c.goal_trx) as goal,
       round(sum(c.actual_trx)::numeric / nullif(sum(c.goal_trx), 0) * 100, 1) as attainment_pct
from pd.fct_position_credit c
join pd.dim_territory t on t.territory_id = c.territory_id
where c.team = 'primary_sales'
  and c.period between :period_start and :period_end
group by t.region
order by attainment_pct asc;`,
    meta: { ms, engine: "sample" },
  };
}

function blockedBrand(ms: number): Answer {
  return {
    status: "blocked",
    understood: [
      { label: "Call volume", kind: "metric" },
      { label: "by Brand", kind: "dimension" },
    ],
    interpreted: "How many calls did we make per brand?",
    blocked: {
      headline: "Blocked to protect you from a misleading number",
      body: "No number was produced. This is the system working as intended, not an error.",
      why: 'Calls are counted once per call, but products live on the detail lines inside a call (a call can cover several products). Splitting a call count by product would count the same call more than once. Use "Calls with product detail" or "Product detail lines" instead.',
      rule: "G02",
      altHeading: "Call volume overall",
      altQuestions: [
        "How many calls did we make and how many HCPs did we reach in each region?",
        "By region, how do calls compare with TRx?",
      ],
    },
    meta: { ms, engine: "sample" },
  };
}

const otherRefusals: Record<string, Omit<NonNullable<Answer["blocked"]>, "altHeading" | "altQuestions">> = {
  "media impressions by hcp segment": {
    headline: "Blocked to protect you from a misleading number",
    body: "No number was produced. This is the system working as intended, not an error.",
    why: "Media impressions are counted per placement, not per professional. A segment rate cannot be divided out of an impression count without double-counting the professionals who saw more than one placement. Use the delivered impressions by placement, or the reach measured in the panel.",
    rule: "G07",
  },
  "total patients this year": {
    headline: "Blocked to protect you from a misleading number",
    body: "No number was produced. This is the system working as intended, not an error.",
    why: "A patient is counted once per brand and month in the ledger, so adding months together counts the same patient several times. \"Total patients this year\" would overstate the population. Ask for patients in a single month, or for the distinct count at the level you need.",
    rule: "G04",
  },
  "msl interactions next to sales calls": {
    headline: "Blocked to protect you from a misleading number",
    body: "No number was produced. This is the system working as intended, not an error.",
    why: "MSL interactions and sales calls are owned by different teams and have no shared key at the interaction level. Placing them side by side would imply a relationship the data does not carry. Ask for each team's activity separately, or for engagement at the HCP level where both are aligned.",
    rule: "G09",
  },
  "daily prescriptions": {
    headline: "Blocked to protect you from a misleading number",
    body: "No number was produced. This is the system working as intended, not an error.",
    why: "The dispense ledger is monthly. A daily figure would be a monthly count divided by an arbitrary number of days, which is not a measurement. Ask for prescriptions by month.",
    rule: "G03",
  },
};

function refusalFor(question: string, ms: number): Answer | null {
  const q = question.toLowerCase();
  for (const [key, blocked] of Object.entries(otherRefusals)) {
    if (q.includes(key)) {
      return {
        status: "blocked",
        understood: [],
        interpreted: question,
        blocked: {
          ...blocked,
          altHeading: "Ask instead",
          altQuestions: ["Field reach by region", "Goal attainment by region for the primary sales team"],
        },
        meta: { ms, engine: "sample" },
      };
    }
  }
  return null;
}

export function answerLocally(request: AskRequest): Answer {
  const t0 = started();
  const q = request.question.toLowerCase();
  const done = (a: Answer): Answer => ({ ...a, meta: { ...a.meta, ms: Math.round(started() - t0) } });

  if (q.includes("brand") && q.includes("call")) return done(blockedBrand(Math.round(started() - t0)));

  const refusal = refusalFor(request.question, 0);
  if (refusal) return done(refusal);

  if (q.includes("goal") || q.includes("attainment") || q.includes("sales team")) {
    return done(attainmentAnswer(0));
  }

  if (q.includes("reach") || q.includes("calls") || q.includes("hcp")) {
    return done(reachAnswer(0));
  }

  // Outside the sample catalogue: refuse honestly rather than invent a number.
  return done({
    status: "blocked",
    understood: [],
    interpreted: request.question,
    blocked: {
      headline: "Not in this replica yet",
      body: "No number was produced. This replica answers the demo's example questions from a fixed catalogue; the model on your own machine will answer everything else.",
      why: "The sample engine has no contract for this question, so it will not guess one. Pick one of the example questions, or run the same question once the local model is connected.",
      rule: "G00",
      altHeading: "Ask this instead",
      altQuestions: [
        "How many calls did we make and how many HCPs did we reach in each region?",
        "Goal attainment by region for the primary sales team",
      ],
    },
    meta: { ms: 0, engine: "sample" },
  });
}
