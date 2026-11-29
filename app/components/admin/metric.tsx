/* Pieces shared by the dashboard-style admin pages: metric cards, corner links, change deltas. */
import type { ReactNode } from "react";
import { Link } from "react-router";
import { heading } from "~/components/admin/ui";

export function change(cur: number, prev: number, against: string) {
  if (!prev) return <span className="text-tertiary">{against.replace("vs ", "None in the ")}</span>;
  const pct = ((cur - prev) / prev) * 100;
  const up = pct >= 0;
  return (
    <span className="text-tertiary">
      <span className={`font-bold ${up ? "text-[#2F7D4F] dark:text-[#6FD39A]" : "text-[#B4443A] dark:text-[#F29A92]"}`}>
        <i className={`bi ${up ? "bi-caret-up-fill" : "bi-caret-down-fill"} text-[0.65rem]`} /> {up ? "+" : ""}{pct.toFixed(Math.abs(pct) >= 10 ? 0 : 1)}%
      </span>{" "}{against}
    </span>
  );
}

export const CHIPS = {
  violet: "bg-[var(--accentPale)] text-[var(--accent)]",
  green: "bg-[#E8F3EE] text-[#2F7D4F] dark:bg-[#1F3A2E] dark:text-[#6FD39A]",
  gold: "bg-[var(--goldPale)] text-[var(--goldInk)]",
};

export function CornerLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} aria-label={label} title={label} className="w-7 h-7 shrink-0 rounded-md border border-default flex items-center justify-center text-tertiary hover:text-primary hover:bg-[var(--surface)] no-underline">
      <i className="bi bi-arrow-up-right text-[0.75rem]" />
    </Link>
  );
}

export function Metric({ to, icon, chip, title, value, delta, spark }: {
  to?: string; icon: string; chip: keyof typeof CHIPS; title: string; value: ReactNode; delta: ReactNode; spark?: ReactNode;
}) {
  return (
    <section className="bg-card border border-default rounded-xl p-3.5 lg:p-[18px] min-w-0">
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-2.5 min-w-0">
          <span className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${CHIPS[chip]}`}><i className={`bi ${icon} text-[0.85rem]`} /></span>
          <span className={`${heading} text-[13px] lg:text-[14.5px] font-semibold leading-tight text-primary line-clamp-2`}>{title}</span>
        </span>
        {to && <CornerLink to={to} label={`Open ${title.toLowerCase()}`} />}
      </div>
      <div className="flex items-end justify-between gap-3 mt-3 lg:mt-5">
        <div className="min-w-0">
          <p className={`${heading} m-0 text-[24px] lg:text-[32px] font-semibold leading-none tabular-nums whitespace-nowrap text-primary`}>{value}</p>
          <p className="m-0 mt-2 text-[11.5px] truncate min-h-[17px]">{delta}</p>
        </div>
        {/* the dot chart only shows when the card has room for it */}
        {spark && <div className="hidden lg:block shrink-0">{spark}</div>}
      </div>
    </section>
  );
}

export function Figure({ value, label, divided }: { value: string; label: string; divided?: boolean }) {
  return (
    <div className={`min-w-0 ${divided ? "pl-4 border-l border-default" : ""}`}>
      <p className={`${heading} m-0 text-[17px] font-semibold tabular-nums text-primary`}>{value}</p>
      <p className="m-0 mt-0.5 text-[11.5px] text-tertiary">{label}</p>
    </div>
  );
}

/* rounded filter chip with an optional count, used above tables */
export function FilterChip({ label, count, active, onClick }: { label: string; count?: number; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`shrink-0 inline-flex items-center gap-1.5 h-[30px] px-3 rounded-full border text-[12px] font-semibold whitespace-nowrap hover:!scale-100 transition-colors ${
        active
          ? "!bg-[var(--accent)] !border-[var(--accent)] !text-white dark:!text-[#17132B]"
          : "!bg-[var(--card)] !border-[var(--borderColor)] !text-secondary hover:!text-primary hover:!bg-[var(--surface)]"
      }`}
    >
      {label}
      {count !== undefined && <span className={`tabular-nums text-[11px] ${active ? "opacity-80" : "text-tertiary"}`}>{count}</span>}
    </button>
  );
}
