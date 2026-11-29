/* Period + lab controls and CSV/PDF export, shared by Sit-In Reports and Feedback Reports. */
import { useEffect, useState } from "react";
import { FilterChip } from "~/components/admin/metric";
import { Button, SelectField, fmtDate, inputCls, labName } from "~/components/admin/ui";
import SERVER from "~/config";

export type ReportFilterValues = { start: string; end: string; lab: string };
export type Range = "7" | "30" | "month" | "all" | "custom";

export const DAY = 86_400_000;
export const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
export const ymd = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function filterQuery({ start, end, lab }: ReportFilterValues) {
  const q = new URLSearchParams();
  if (lab) q.append("lab_id", lab);
  if (start) q.append("start", start);
  if (end) q.append("end", end);
  return q;
}

export function useLabs() {
  const [labs, setLabs] = useState<{ lab_id: number; lab_room: string }[]>([]);
  useEffect(() => {
    fetch(`${SERVER}/api/laboratories`, { credentials: "include" })
      .then(res => res.json())
      .then(data => setLabs(Array.isArray(data) ? data : []))
      .catch(() => setLabs([]));
  }, []);
  return labs;
}

/** The selected period (inclusive local days), the same-length period before it, and the lab.
    `earliest` is the first day with data, used for "All time" and an open-ended custom range. */
export function useReportPeriod(earliest: Date | null, initial: Range = "30") {
  const [today, setToday] = useState<Date | null>(null);
  const [range, setRange] = useState<Range>(initial);
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [lab, setLab] = useState("");
  const labs = useLabs();
  useEffect(() => setToday(startOfDay(new Date())), []);

  let start: Date | null = null, end: Date | null = today;
  if (today) {
    if (range === "7") start = new Date(today.getTime() - 6 * DAY);
    else if (range === "30") start = new Date(today.getTime() - 29 * DAY);
    else if (range === "month") start = new Date(today.getFullYear(), today.getMonth(), 1);
    else if (range === "all") start = earliest ?? today;
    else {
      start = from ? new Date(from + "T00:00:00") : earliest ?? today;
      end = to ? new Date(to + "T00:00:00") : today;
    }
  }
  const days = start && end ? Math.max(1, Math.round((end.getTime() - start.getTime()) / DAY) + 1) : 0;
  const prevStart = start ? new Date(start.getTime() - days * DAY) : null;
  const prevEnd = start ? new Date(start.getTime() - DAY) : null;
  const labRoom = labs.find(l => String(l.lab_id) === lab)?.lab_room;

  return {
    range, setRange, from, setFrom, to, setTo, lab, setLab, labs, labRoom, today,
    start, end, days, prevStart, prevEnd,
    comparable: range !== "all",
    against: range === "month" ? "vs last month" : `vs prior ${days}d`,
    /** is this date (any time of day) inside [a, b]? */
    within: (d: Date, a: Date | null, b: Date | null) => { const x = startOfDay(d); return !!a && !!b && x >= a && x <= b; },
    inLab: (room?: string | number | null) => !lab || String(room) === String(labRoom),
    /** filters for the backend: no dates for "All time" */
    query: (): ReportFilterValues => ({ start: start && range !== "all" ? ymd(start) : "", end: end && range !== "all" ? ymd(end) : "", lab }),
    prevQuery: (): ReportFilterValues => ({ start: prevStart ? ymd(prevStart) : "", end: prevEnd ? ymd(prevEnd) : "", lab }),
    text: start && end
      ? (range === "all" ? `All time · since ${fmtDate(ymd(start))}` : `${fmtDate(ymd(start))} – ${fmtDate(ymd(end))} · ${days} ${days === 1 ? "day" : "days"}`)
      : "",
  };
}
export type ReportPeriod = ReturnType<typeof useReportPeriod>;

export function PeriodBar({ period: p }: { period: ReportPeriod }) {
  return <>
    <div className="flex flex-wrap items-center gap-2">
      {([["7", "Last 7 days"], ["30", "Last 30 days"], ["month", "This month"], ["all", "All time"], ["custom", "Custom"]] as [Range, string][]).map(([k, l]) => (
        <FilterChip key={k} label={l} active={p.range === k} onClick={() => p.setRange(k)} />
      ))}
      {p.range === "custom" && (
        <span className="flex items-center gap-2 w-full sm:w-auto">
          <input type="date" aria-label="From" className={`${inputCls} sm:!w-[150px] !h-[34px]`} value={p.from} max={p.to || undefined} onChange={e => p.setFrom(e.target.value)} />
          <span className="text-tertiary text-[12px]">to</span>
          <input type="date" aria-label="To" className={`${inputCls} sm:!w-[150px] !h-[34px]`} value={p.to} min={p.from || undefined} onChange={e => p.setTo(e.target.value)} />
        </span>
      )}
      <SelectField label="Laboratory" value={p.lab} onChange={p.setLab} className="w-full sm:w-[180px] sm:ml-auto">
        <option value="">All laboratories</option>
        {p.labs.map(l => <option key={l.lab_id} value={String(l.lab_id)}>{labName(l.lab_room)}</option>)}
      </SelectField>
    </div>
    <p className="m-0 -mt-1.5 text-[12px] text-tertiary">{p.text}{p.lab && p.labRoom ? ` · ${labName(p.labRoom)}` : ""} · Exports use this period and lab.</p>
  </>;
}

/* fetches the file with the session cookie and saves it under `filename` */
export async function downloadFile(url: string, filename: string) {
  const res = await fetch(url, { credentials: "include" });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const href = window.URL.createObjectURL(await res.blob());
  const a = document.createElement("a");
  a.href = href;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(href);
}

export function ExportButtons({ onExport, orientation, setOrientation, busy }: {
  onExport: (kind: "csv" | "pdf") => void;
  orientation: string;
  setOrientation: (v: string) => void;
  busy: "csv" | "pdf" | null;
}) {
  return <>
    <Button icon="bi-filetype-csv" disabled={busy !== null} onClick={() => onExport("csv")}>{busy === "csv" ? "Preparing…" : "Export CSV"}</Button>
    <div className="inline-flex items-center gap-2">
      <SelectField label="PDF orientation" value={orientation} onChange={setOrientation} className="w-[150px]">
        <option value="portrait">Portrait</option>
        <option value="landscape">Landscape</option>
      </SelectField>
      <Button icon="bi-filetype-pdf" disabled={busy !== null} onClick={() => onExport("pdf")}>{busy === "pdf" ? "Preparing…" : "Export PDF"}</Button>
    </div>
  </>;
}
