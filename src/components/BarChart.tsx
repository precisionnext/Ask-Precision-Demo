/** Horizontal bar chart, matching the demo's svg bar list. */

export interface BarRow {
  label: string;
  value: number;
}

export default function BarChart({ rows }: { rows: BarRow[] }) {
  if (rows.length === 0) return null;

  const rowH = 30;
  const labelW = 180;
  const valueW = 60;
  const height = rows.length * rowH;
  const maxValue = Math.max(...rows.map((r) => Math.abs(r.value)), 1);
  const plotW = 1180;
  const barMax = plotW - labelW - valueW;
  const scale = (v: number) => (Math.abs(v) / maxValue) * barMax;

  return (
    <div className="chart">
      <svg viewBox={`0 0 ${plotW} ${height}`} role="img" aria-label="Bar chart. The same values are in the table.">
        <line className="grid" x1={labelW} x2={labelW} y1="0" y2={height} />
        {rows.map((r, i) => {
          const y = i * rowH;
          const w = Math.max(scale(r.value), 2);
          return (
            <g key={r.label}>
              <title>{`${r.label}: ${r.value}`}</title>
              <text className="label" x={labelW - 10} y={y + 19} textAnchor="end">
                {r.label}
              </text>
              <rect className="bar" x={labelW} y={y + 8} width={w} height={14} rx={4} />
              <text className="value" x={labelW + w + 8} y={y + 19}>
                {r.value.toLocaleString("en-US")}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
