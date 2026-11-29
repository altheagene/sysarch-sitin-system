/* Dot-matrix charts for the admin dashboard.
   Every dot stands for real data; unfilled positions are drawn as faint "empty" dots
   so the grid keeps its shape. */
import { useEffect, useRef, type ReactNode } from "react";

const EMPTY = "bg-[#E7E5EE] dark:bg-white/[0.08]";

/* small sparkline: one column per value, filled from the bottom in proportion to the max */
export function DotSpark({ values, color, rows = 6, label }: { values: number[]; color: string; rows?: number; label: string }) {
  const max = Math.max(1, ...values);
  return (
    <div role="img" aria-label={label} className="flex items-end gap-[3px] shrink-0">
      {values.map((v, i) => {
        const filled = v > 0 ? Math.max(1, Math.round((v / max) * rows)) : 0;
        return (
          <span key={i} className="flex flex-col-reverse gap-[3px]">
            {Array.from({ length: rows }, (_, r) => (
              <span key={r} className={`block w-[4px] h-[4px] rounded-full ${r < filled ? "" : EMPTY}`} style={r < filled ? { background: color } : undefined} />
            ))}
          </span>
        );
      })}
    </div>
  );
}

export type StackColumn = { key: string; label: string; title: string; segments: { key: string; value: number }[]; strong?: boolean };

/* stacked dot blocks: each day is a block `width` dots wide, filled bottom-up and left to right,
   coloured by segment and scaled so the busiest day fits */
export function DotStack({ columns, colors, rows: maxRows = 10, minRows = 6, width = 3, label, axis }: {
  columns: StackColumn[];
  colors: Record<string, string>;
  rows?: number;
  minRows?: number;
  width?: number;
  label: string;
  axis?: ReactNode;
}) {
  const totals = columns.map(c => c.segments.reduce((n, s) => n + s.value, 0));
  // grow the grid with the busiest day, between minRows and maxRows; beyond that each dot counts for more
  const busiest = Math.max(0, ...totals);
  const rows = Math.min(maxRows, Math.max(minRows, Math.ceil(busiest / width)));
  const cap = rows * width;
  const unit = Math.max(1, Math.ceil(busiest / cap));
  // when it scrolls, start at the most recent day
  const scroller = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollLeft = el.scrollWidth;
  }, [columns.length]);
  return (
    // on narrow screens the chart scrolls sideways rather than squeezing dots together
    <div ref={scroller} className="admin-scroll overflow-x-auto">
      <div style={{ minWidth: columns.length * (width * 10 + 7) }}>
      <div role="img" aria-label={label} className="grid gap-x-[7px]" style={{ gridTemplateColumns: `repeat(${columns.length}, minmax(0, 1fr))` }}>
        {columns.map((c, ci) => {
          // turn each segment into whole dots, keeping the day's total right
          const want = totals[ci] > 0 ? Math.max(1, Math.round(totals[ci] / unit)) : 0;
          const dots: string[] = [];
          let acc = 0;
          c.segments.forEach(s => {
            acc += s.value;
            const upto = totals[ci] ? Math.round((acc / totals[ci]) * want) : 0;
            while (dots.length < upto) dots.push(colors[s.key]);
          });
          // dots[] is bottom-up, left to right; the grid is drawn top-down
          const cells = Array.from({ length: cap }, (_, k) => {
            const row = rows - 1 - Math.floor(k / width);
            return dots[row * width + (k % width)];
          });
          return (
            <span key={c.key} title={c.title} className="grid justify-center gap-[4px] py-1.5 rounded-md hover:bg-[var(--surface)]" style={{ gridTemplateColumns: `repeat(${width}, 6px)` }}>
              {cells.map((color, k) => (
                <span key={k} className={`block w-[6px] h-[6px] rounded-full ${color ? "" : EMPTY}`} style={color ? { background: color } : undefined} />
              ))}
            </span>
          );
        })}
      </div>
      {axis}
      </div>
      {unit > 1 && <p className="m-0 mt-2 text-[11px] text-tertiary">Each dot is about {unit} sit-ins.</p>}
    </div>
  );
}

/* one dot per PC, laid out 10 to a row */
export function DotGrid({ dots, label }: { dots: { key: string | number; color?: string; title: string }[]; label: string }) {
  return (
    <div role="img" aria-label={label} className="grid grid-cols-10 gap-[4px] w-fit">
      {dots.map(d => (
        <span key={d.key} title={d.title} className={`block w-[7px] h-[7px] rounded-full ${d.color ? "" : EMPTY}`} style={d.color ? { background: d.color } : undefined} />
      ))}
    </div>
  );
}
