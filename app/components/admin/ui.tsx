/* Shared building blocks for admin pages, modelled on the HolyApp super-admin console:
   light grey page, white panels with hairline borders and a header strip, compact 12–14px type,
   uppercase table headers, plain status pills, one purple primary action. */
import { useEffect, useMemo, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Link } from "react-router";

export const heading = "font-['Plus_Jakarta_Sans',sans-serif]";

/* ───────────── page ───────────── */
export function AdminPage({ title, subtitle, actions, children }: {
  title: ReactNode;
  subtitle?: ReactNode;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="admin-scroll h-full overflow-y-auto">
      <div className="max-w-[1400px] px-8 py-[26px]">
        <header className="flex flex-wrap items-end justify-between gap-3 mb-[22px]">
          <div className="min-w-0">
            <h1 className={`${heading} m-0 text-[21px] font-extrabold leading-tight text-primary`}>{title}</h1>
            {subtitle && <p className="m-0 mt-[3px] text-[12.8px] text-secondary">{subtitle}</p>}
          </div>
          {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
        </header>
        <div className="flex flex-col gap-[18px]">{children}</div>
      </div>
    </div>
  );
}

/* ───────────── panels ───────────── */
export function Card({ children, className = "", padded = true }: { children: ReactNode; className?: string; padded?: boolean }) {
  return <section className={`bg-card border border-default rounded-xl min-w-0 overflow-hidden ${padded ? "p-[18px]" : ""} ${className}`}>{children}</section>;
}

export function CardHeader({ title, subtitle, action, className = "" }: { title: ReactNode; subtitle?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <h2 className={`${heading} m-0 text-[14.5px] font-bold text-primary`}>{title}</h2>
        {subtitle && <p className="m-0 mt-0.5 text-[11.5px] text-tertiary">{subtitle}</p>}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

const TONES = {
  violet: "text-[var(--accent)]",
  blue: "text-[#2F6FD6] dark:text-[#8DB3F5]",
  green: "text-[#2F7D4F] dark:text-[#6FD39A]",
  gold: "text-[#C99400] dark:text-[#F5D46A]",
  rose: "text-[#C0392F] dark:text-[#F29A92]",
};
/* white stat panel: label + icon on top, the number, a short note */
export function StatCard({ tone, icon, label, value, note, to }: { tone: keyof typeof TONES; icon: string; label: string; value: ReactNode; note?: ReactNode; to?: string }) {
  const body = (
    <>
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <p className="m-0 text-[11.5px] font-semibold text-secondary truncate">{label}</p>
        <i className={`bi ${icon} text-[1.1rem] leading-none ${TONES[tone]}`} aria-hidden />
      </div>
      <p className={`${heading} m-0 text-2xl font-extrabold leading-none tabular-nums text-primary`}>{value}</p>
      {note && <p className="m-0 mt-1.5 text-[10.8px] font-semibold text-tertiary truncate">{note}</p>}
    </>
  );
  const cls = "block bg-card border border-default rounded-xl px-4 pt-4 pb-3.5 min-w-0";
  return to
    ? <Link to={to} className={`${cls} no-underline transition-colors hover:border-[var(--borderStrong)] hover:bg-[var(--surface)]/50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--accent)]/20`}>{body}</Link>
    : <section className={cls}>{body}</section>;
}

/* ───────────── buttons ───────────── */
const BTN = {
  primary: "!bg-[var(--accent)] hover:!bg-[#3D2570] dark:hover:!bg-[#8A75B8] !text-white !border-transparent",
  secondary: "!bg-card hover:!bg-[var(--surface)] !text-secondary hover:!text-primary !border-default",
  soft: "!bg-[var(--accentPale)] hover:!bg-[#E6E1EF] dark:hover:!bg-[#2E2840] !text-[var(--accentDeep)] !border-transparent",
  danger: "!bg-card hover:!bg-red-50 dark:hover:!bg-red-500/10 !text-[#C0392F] dark:!text-red-400 !border-default",
  success: "!bg-card hover:!bg-emerald-50 dark:hover:!bg-emerald-500/10 !text-[#2F7D4F] dark:!text-emerald-400 !border-default",
  ghost: "!bg-transparent hover:!bg-[var(--surface)] !text-secondary hover:!text-primary !border-transparent",
};
export function Button({ variant = "secondary", size = "md", icon, children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof BTN; size?: "sm" | "md"; icon?: string;
}) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border font-bold whitespace-nowrap transition-colors hover:!scale-100 disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-[var(--accent)]/20 ${
        size === "sm" ? "h-[30px] px-2.5 text-[12px]" : "h-9 px-3.5 text-[12.5px]"
      } ${BTN[variant]} ${className}`}
    >
      {icon && <i className={`bi ${icon} text-[0.85em]`} />}
      {children}
    </button>
  );
}

export function ButtonLink({ to, icon, children }: { to: string; icon?: string; children: ReactNode }) {
  return (
    <Link to={to} className={`inline-flex items-center justify-center gap-1.5 h-9 px-3.5 rounded-lg border text-[12.5px] font-bold no-underline transition-colors ${BTN.secondary}`}>
      {icon && <i className={`bi ${icon} text-[0.85em]`} />}
      {children}
    </Link>
  );
}

/* small icon button for table rows (view / edit / delete) */
export function IconAction({ icon, label, onClick, tone = "default", disabled }: { icon: string; label: string; onClick: () => void; tone?: "default" | "danger"; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={`w-[30px] h-[30px] rounded-md !bg-transparent border-0 inline-flex items-center justify-center text-[0.9rem] hover:!scale-100 transition-colors disabled:opacity-40 ${
        tone === "danger" ? "!text-[#C0392F] dark:!text-red-400 hover:!bg-red-50 dark:hover:!bg-red-500/10" : "!text-tertiary hover:!text-[var(--accentDeep)] hover:!bg-[var(--accentPale)]"
      }`}
    >
      <i className={`bi ${icon}`} />
    </button>
  );
}

/* bold text link for panel headers ("View all") */
export function Pill({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="shrink-0 text-xs font-bold text-[var(--accent)] hover:text-[var(--accentDeep)] no-underline">
      {children}
    </Link>
  );
}

/* ───────────── form controls ───────────── */
export const inputCls =
  "w-full h-[38px] rounded-lg !bg-card !border !border-default px-2.5 text-[13px] font-normal !text-primary placeholder:text-[var(--tertiary)] focus:outline-none focus:!border-[var(--accent)] transition-colors";
export const textareaCls = inputCls.replace("h-[38px]", "min-h-[110px] py-2 resize-y");
export const selectCls = `${inputCls} pr-8 appearance-none cursor-pointer`;

export function SearchField({ value, onChange, placeholder, className = "" }: { value: string; onChange: (v: string) => void; placeholder: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <i className="bi bi-search absolute left-2.5 top-1/2 -translate-y-1/2 text-tertiary text-[0.8rem] pointer-events-none" />
      <input type="search" aria-label={placeholder} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className={`${inputCls} !h-[34px] pl-8 !text-[12.5px]`} />
    </div>
  );
}

export function SelectField({ value, onChange, children, label, className = "" }: { value: string; onChange: (v: string) => void; children: ReactNode; label: string; className?: string }) {
  return (
    <div className={`relative ${className}`}>
      <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} className={`${selectCls} !h-[34px] !text-[12.5px]`}>{children}</select>
      <i className="bi bi-chevron-down absolute right-2.5 top-1/2 -translate-y-1/2 text-tertiary pointer-events-none text-[0.65rem]" />
    </div>
  );
}

export function FormField({ label, children, hint }: { label: string; children: ReactNode; hint?: ReactNode }) {
  return (
    <label className="flex flex-col gap-[5px] !normal-case !tracking-normal !text-[11.5px] !font-bold !text-secondary">
      {label}
      {children}
      {hint && <span className="text-[11px] font-normal text-tertiary">{hint}</span>}
    </label>
  );
}

/* segmented filter, e.g. Pending / Approved / All */
export function Tabs<T extends string>({ options, value, onChange, label }: { options: { value: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; label: string }) {
  return (
    <div role="tablist" aria-label={label} className="self-start inline-flex flex-wrap gap-0.5 p-[3px] rounded-lg border border-default bg-[var(--surface)]">
      {options.map(o => {
        const active = o.value === value;
        return (
          <button
            key={o.value}
            role="tab"
            aria-selected={active}
            onClick={() => onChange(o.value)}
            className={`h-7 px-2.5 rounded-md border-0 text-[12px] hover:!scale-100 transition-colors inline-flex items-center gap-1.5 ${
              active ? "!bg-card !text-primary font-bold shadow-[0_1px_2px_rgba(20,15,40,0.08)]" : "!bg-transparent !text-secondary font-medium hover:!text-primary"
            }`}
          >
            {o.label}
            {o.count !== undefined && <span className="text-[11px] tabular-nums text-tertiary">{o.count}</span>}
          </button>
        );
      })}
    </div>
  );
}

/* ───────────── status + empty ───────────── */
const BADGE = {
  green: "bg-[#E5F3EA] text-[#1F5A36] dark:bg-emerald-500/15 dark:text-emerald-300",
  gray: "bg-[var(--surface)] text-secondary",
  amber: "bg-[var(--goldPale)] text-[var(--goldInk)]",
  red: "bg-[#FBE4E2] text-[#A8322A] dark:bg-red-500/15 dark:text-red-300",
  violet: "bg-[var(--accentPale)] text-[var(--accentDeep)]",
  blue: "bg-[#E3EDFB] text-[#24589F] dark:bg-blue-500/15 dark:text-blue-300",
};
export type BadgeTone = keyof typeof BADGE;
export function Badge({ tone = "gray", dot, children }: { tone?: BadgeTone; dot?: boolean; children: ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-[3px] text-[11px] font-bold whitespace-nowrap ${BADGE[tone]}`}>
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" aria-hidden />}
      {children}
    </span>
  );
}

/* maps the backend's status words to badge colours */
export function statusTone(status = ""): BadgeTone {
  const s = status.toLowerCase();
  if (["active", "approved", "available", "completed"].includes(s)) return "green";
  if (["pending", "maintenance", "reserved"].includes(s)) return "amber";
  if (["rejected", "cancelled", "canceled", "unavailable", "inactive", "occupied"].includes(s)) return "red";
  return "gray";
}

export function Empty({ icon, title, text }: { icon: string; title: string; text?: string }) {
  return (
    <div className="px-[18px] py-[30px] flex flex-col items-center text-center gap-1">
      <i className={`bi ${icon} text-[1.25rem] text-tertiary mb-1`} aria-hidden />
      <p className="m-0 text-[13px] font-semibold text-primary">{title}</p>
      {text && <p className="m-0 text-[12px] text-tertiary max-w-[320px]">{text}</p>}
    </div>
  );
}

export function Loading({ text = "Loading…" }: { text?: string }) {
  return <p className="m-0 px-[18px] py-[26px] text-center text-[12.5px] text-tertiary">{text}</p>;
}

/* inline result message after an action */
export function Notice({ tone, children }: { tone: "ok" | "error"; children: ReactNode }) {
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`m-0 flex items-center gap-2 rounded-lg border px-3.5 py-2.5 text-[12.8px] font-semibold ${
      tone === "ok" ? "bg-[#E5F3EA] border-[#C7E3D1] text-[#1F5A36] dark:bg-emerald-500/10 dark:border-emerald-500/25 dark:text-emerald-300" : "bg-[#FBE4E2] border-[#F2C7C3] text-[#A8322A] dark:bg-red-500/10 dark:border-red-500/25 dark:text-red-300"
    }`}>
      <i className={`bi ${tone === "ok" ? "bi-check-circle" : "bi-exclamation-circle"}`} aria-hidden />
      {children}
    </p>
  );
}

/* ───────────── tables ───────────── */
export const table = {
  wrap: "overflow-x-auto border-t border-default",
  table: "w-full text-left text-[13px] border-collapse",
  headRow: "bg-[var(--surface)] border-b border-default",
  th: "px-[18px] py-2.5 text-[11px] font-bold uppercase tracking-[0.04em] text-secondary whitespace-nowrap",
  row: "border-b last:border-0 border-default hover:bg-[var(--accentPale)]/60 transition-colors",
  td: "px-[18px] py-3 align-middle",
};

/* client-side paging for long tables; goes back to page 1 when the list changes length */
export function usePagination<T>(items: T[], initialSize = 10) {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(initialSize);
  const pages = Math.max(1, Math.ceil(items.length / size));
  useEffect(() => { setPage(1); }, [items.length, size]);
  const current = Math.min(page, pages);
  const rows = useMemo(() => items.slice((current - 1) * size, current * size), [items, current, size]);
  return { rows, page: current, pages, size, setPage, setSize, total: items.length };
}

export function Pagination({ page, pages, size, total, setPage, setSize }: ReturnType<typeof usePagination<unknown>>) {
  if (total === 0) return null;
  const from = (page - 1) * size + 1;
  const to = Math.min(page * size, total);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 px-[18px] py-3 border-t border-default text-[12px] text-tertiary">
      <div className="flex items-center gap-2">
        <span className="tabular-nums">{from}–{to} of {total}</span>
        <span aria-hidden>·</span>
        <label className="inline-flex items-center gap-1.5 !normal-case !tracking-normal !text-[12px] !font-normal !text-tertiary">
          Rows
          <span className="relative">
            <select value={size} onChange={e => setSize(Number(e.target.value))} className="h-7 pl-2 pr-6 rounded-md !bg-card !border !border-default !text-primary text-[12px] appearance-none cursor-pointer">
              {[10, 25, 50].map(n => <option key={n} value={n}>{n}</option>)}
            </select>
            <i className="bi bi-chevron-down absolute right-1.5 top-1/2 -translate-y-1/2 text-[0.6rem] pointer-events-none" />
          </span>
        </label>
      </div>
      {pages > 1 && (
        <div className="flex items-center gap-2">
          <span className="tabular-nums">Page {page} of {pages}</span>
          <Button size="sm" onClick={() => setPage(page - 1)} disabled={page === 1} aria-label="Previous page" icon="bi-chevron-left" />
          <Button size="sm" onClick={() => setPage(page + 1)} disabled={page === pages} aria-label="Next page" icon="bi-chevron-right" />
        </div>
      )}
    </div>
  );
}

/* ───────────── modal ───────────── */
export function Modal({ open, title, subtitle, onClose, children, footer, width = "max-w-[480px]" }: {
  open: boolean; title: string; subtitle?: ReactNode; onClose: () => void; children?: ReactNode; footer?: ReactNode; width?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-[rgba(20,15,35,0.38)]" onMouseDown={e => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`admin-theme w-full ${width} max-h-[90dvh] flex flex-col overflow-hidden rounded-xl bg-card text-primary shadow-[0_20px_50px_rgba(0,0,0,0.2)] font-['DM_Sans',sans-serif]`}>
        <div className="flex items-start justify-between gap-4 border-b border-default px-5 py-4">
          <div className="min-w-0">
            <h3 className={`${heading} m-0 text-[15px] font-bold`}>{title}</h3>
            {subtitle && <p className="m-0 mt-1 text-[12.3px] text-secondary">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="w-7 h-7 shrink-0 rounded !bg-transparent border-0 !text-tertiary hover:!text-primary hover:!scale-100 flex items-center justify-center">
            <i className="bi bi-x-lg text-[0.85rem]" />
          </button>
        </div>
        {children && <div className="px-5 py-[18px] overflow-y-auto">{children}</div>}
        {footer && <div className="flex justify-end gap-2 border-t border-default px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}

/* lab rooms are stored as bare numbers ("524"); show them as "Lab 524" */
export const labName = (room?: string | number | null) => {
  if (room === undefined || room === null || room === "") return "—";
  const r = String(room).trim();
  return /^lab\b/i.test(r) ? r : `Lab ${r}`;
};

/* the backend stores "YYYY-MM-DD HH:MM:SS" in UTC (SQLite datetime('now')), so zone-less values are read as UTC */
export const parseDate = (s?: string | null) => {
  if (!s) return new Date(NaN); // missing timestamps read as "invalid" instead of crashing the page
  const iso = s.trim().replace(" ", "T");
  return new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(iso) || !iso.includes("T") ? iso : iso + "Z");
};
export const fmtDate = (s?: string | null) =>
  s ? parseDate(s).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
export const fmtTime = (s?: string | null) =>
  s ? parseDate(s).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" }) : "—";
