/* Report charts: columns (optionally stacked), horizontal bars, a segmented whole and a line sparkline.
   Colours come from the --c1…--c4 / --cOther tokens in app.css; text always stays in text colours. */
import { useState, type ReactNode } from "react";

export const SERIES = ["var(--c1)", "var(--c2)", "var(--c3)", "var(--c4)"];
export const OTHER = "var(--cOther)";
/* label ink for text printed inside a coloured block */
const INK: Record<string, string> = { "var(--c3)": "#1D1A2B", "var(--cOther)": "#1D1A2B" };

/** a round axis maximum and its ticks (0 and 3–4 steps) */
function niceScale(max: number) {
  if (max <= 0) return { top: 4, ticks: [0, 1, 2, 3, 4] };
  // the smallest round step that covers max in at most 5 steps
  const mag = 10 ** Math.floor(Math.log10(max / 4));
  const step = [1, 2, 2.5, 5, 10, 20].map(m => m * mag).find(s => Math.ceil(max / s) <= 5) ?? 20 * mag;
  const s = Math.max(1, Math.round(step));
  const top = Math.ceil(max / s) * s;
  return { top, ticks: Array.from({ length: Math.round(top / s) + 1 }, (_, i) => i * s) };
}

export type Bucket = { key: string; label: string; title: string; segments: { key: string; value: number }[] };

/* vertical columns from one baseline; several segments stack with a 2px gap */
export function ColumnChart({ buckets, colors, height = 200, unit = ["sit-in", "sit-ins"], label, maxLabels = 7 }: {
  buckets: Bucket[];
  colors: Record<string, string>;
  height?: number;
  unit?: [string, string];
  label: string;
  maxLabels?: number;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const totals = buckets.map(b => b.segments.reduce((n, s) => n + s.value, 0));
  const { top, ticks } = niceScale(Math.max(0, ...totals));
  const n = buckets.length;
  const every = Math.max(1, Math.ceil(n / maxLabels));
  const px = (v: number) => (v / top) * height;
  const word = (v: number) => `${v.toLocaleString()} ${v === 1 ? unit[0] : unit[1]}`;

  return (
    <div className="flex gap-2" role="img" aria-label={label}>
      {/* y axis */}
      <div className="relative shrink-0 w-7 text-right text-[11px] tabular-nums text-tertiary" style={{ height }}>
        {ticks.map(t => (
          <span key={t} className="absolute right-0 -translate-y-1/2 leading-none" style={{ bottom: px(t) - 0 }}>{t.toLocaleString()}</span>
        ))}
      </div>
      <div className="relative flex-1 min-w-0">
        {/* grid */}
        <div className="absolute inset-x-0 top-0 pointer-events-none" style={{ height }}>
          {ticks.map(t => (
            <span key={t} className="absolute inset-x-0 h-px" style={{ bottom: px(t), background: t === 0 ? "var(--borderStrong)" : "var(--grid)" }} />
          ))}
        </div>
        {/* columns */}
        <div className="relative flex" style={{ height }} onMouseLeave={() => setHover(null)}>
          {buckets.map((b, i) => {
            const segs = b.segments.filter(s => s.value > 0);
            return (
              <div
                key={b.key}
                className={`relative flex-1 min-w-0 flex flex-col-reverse items-center rounded-t-md ${hover === i ? "bg-[var(--surface)]" : ""}`}
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                tabIndex={0}
                aria-label={`${b.title}: ${word(totals[i])}`}
              >
                <div className="flex flex-col-reverse gap-[2px] w-[68%] max-w-[24px]">
                  {segs.map((s, k) => (
                    <span
                      key={s.key}
                      className={`block ${k === segs.length - 1 ? "rounded-t-[4px]" : ""}`}
                      style={{ height: Math.max(2, px(s.value) - (k ? 2 : 0)), background: colors[s.key] }}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        {/* x labels */}
        <div className="relative flex mt-1.5 h-4">
          {buckets.map((b, i) => {
            const wide = (i % every === 0 || i === n - 1) && (n - 1 - i >= every || i === n - 1);
            // phones get only the first, middle and last label
            const narrow = i === 0 || i === n - 1 || (n > 4 && i === Math.floor((n - 1) / 2));
            if (!wide && !narrow) return <div key={b.key} className="flex-1 min-w-0" />;
            return (
              <div key={b.key} className="relative flex-1 min-w-0">
                <span className={`absolute top-0 whitespace-nowrap text-[11px] text-tertiary tabular-nums ${i === 0 ? "left-0" : i === n - 1 ? "right-0" : "left-1/2 -translate-x-1/2"} ${!narrow ? "hidden sm:block" : !wide ? "sm:hidden" : ""}`}>{b.label}</span>
              </div>
            );
          })}
        </div>
        {/* tooltip */}
        {hover !== null && buckets[hover] && (
          <div
            className="absolute z-10 pointer-events-none min-w-[150px] rounded-lg border border-default bg-[var(--card)] shadow-lg px-3 py-2 text-[12px]"
            style={{
              bottom: Math.min(height - 20, px(totals[hover]) + 26),
              ...(hover / n < 0.2 ? { left: `${(hover / n) * 100}%` } : hover / n > 0.8 ? { right: `${((n - hover - 1) / n) * 100}%` } : { left: `${((hover + 0.5) / n) * 100}%`, transform: "translateX(-50%)" }),
            }}
          >
            <p className="m-0 font-bold text-primary whitespace-nowrap">{buckets[hover].title}</p>
            {buckets[hover].segments.length > 1 && (
              <ul className="list-none m-0 mt-1 p-0 flex flex-col gap-0.5">
                {buckets[hover].segments.filter(s => s.value > 0).reverse().map(s => (
                  <li key={s.key} className="flex items-center gap-1.5 text-secondary whitespace-nowrap">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ background: colors[s.key] }} />
                    <span className="flex-1">{s.key}</span>
                    <span className="tabular-nums font-semibold text-primary pl-3">{s.value}</span>
                  </li>
                ))}
              </ul>
            )}
            <p className="m-0 mt-1 text-secondary whitespace-nowrap">{word(totals[hover])}</p>
          </div>
        )}
      </div>
    </div>
  );
}

/* ranked horizontal bars, scaled to the largest row, value and share at the end */
export function BarList({ rows, total, color = "var(--c1)" }: { rows: [string, number][]; total: number; color?: string }) {
  const max = Math.max(1, ...rows.map(r => r[1]));
  return (
    <ul className="list-none m-0 p-0 flex flex-col gap-3">
      {rows.map(([k, v]) => (
        <li key={k} title={`${k}: ${v.toLocaleString()} (${total ? Math.round((v / total) * 100) : 0}%)`}>
          <div className="flex items-baseline justify-between gap-3 text-[13px]">
            <span className="font-medium text-primary truncate">{k}</span>
            <span className="shrink-0 tabular-nums text-secondary"><b className="font-semibold text-primary">{v.toLocaleString()}</b> · {total ? Math.round((v / total) * 100) : 0}%</span>
          </div>
          <div className="mt-1.5 h-2.5">
            {v > 0 && <div className="h-full rounded-r-[4px]" style={{ width: `${Math.max(1.5, (v / max) * 100)}%`, background: color }} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

/* one whole split into parts: a 28px bar with 2px gaps, shares printed where they fit, legend below */
export function SegmentedBar({ rows, colors, total }: { rows: [string, number][]; colors: Record<string, string>; total: number }) {
  const parts = rows.filter(r => r[1] > 0);
  return (
    <div>
      <div className="flex gap-[2px] h-7" role="img" aria-label={parts.map(([k, v]) => `${k} ${Math.round((v / total) * 100)}%`).join(", ")}>
        {parts.map(([k, v]) => {
          const pct = (v / total) * 100;
          return (
            <span
              key={k}
              title={`${k}: ${v.toLocaleString()} (${Math.round(pct)}%)`}
              className="flex items-center rounded-[4px] px-2 text-[11.5px] font-bold overflow-hidden min-w-[3px]"
              style={{ flexGrow: v, flexBasis: 0, background: colors[k], color: INK[colors[k]] ?? "#fff" }}
            >
              {pct >= 9 ? `${Math.round(pct)}%` : ""}
            </span>
          );
        })}
      </div>
      <ul className="list-none m-0 p-0 mt-4 flex flex-col gap-2">
        {parts.map(([k, v]) => (
          <li key={k} className="flex items-center gap-2 text-[13px]">
            <span className="w-2.5 h-2.5 rounded-[3px] shrink-0" style={{ background: colors[k] }} />
            <span className="flex-1 min-w-0 truncate text-primary">{k}</span>
            <span className="tabular-nums font-semibold text-primary">{v.toLocaleString()}</span>
            <span className="tabular-nums text-tertiary w-10 text-right">{Math.round((v / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* small trend line for a metric card: 2px line, faint area, dot on the latest value */
export function LineSpark({ values, color = "var(--c1)", label }: { values: number[]; color?: string; label: string }) {
  if (values.length < 2) return null;
  const W = 96, H = 40, P = 5;
  const max = Math.max(1, ...values);
  const pts = values.map((v, i) => [P + (i / (values.length - 1)) * (W - 2 * P), H - P - (v / max) * (H - 2 * P)] as const);
  const line = pts.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [lx, ly] = pts[pts.length - 1];
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label} className="block">
      <path d={`${line} L${lx},${H - P} L${P},${H - P} Z`} fill={color} opacity={0.1} />
      <path d={line} fill="none" stroke={color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />
      <circle cx={lx} cy={ly} r={4} fill={color} stroke="var(--card)" strokeWidth={2} />
    </svg>
  );
}

export function Legend({ items, colors }: { items: string[]; colors: Record<string, string> }): ReactNode {
  return (
    <ul className="list-none m-0 p-0 flex flex-wrap gap-x-3.5 gap-y-1">
      {items.map(p => (
        <li key={p} className="flex items-center gap-1.5 text-[12px] font-medium text-secondary">
          <span className="w-2.5 h-2.5 rounded-[3px]" style={{ background: colors[p] }} />{p}
        </li>
      ))}
    </ul>
  );
}
