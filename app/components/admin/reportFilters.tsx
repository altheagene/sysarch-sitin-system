/* Date range + lab filter and CSV/PDF export, shared by Sit-In Reports and Feedback Reports. */
import { useEffect, useState } from "react";
import { Button, Card, FormField, SelectField, inputCls, labName } from "~/components/admin/ui";
import SERVER from "~/config";

export type ReportFilterValues = { start: string; end: string; lab: string };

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

export function ReportFilters({ value, onChange, onApply, labs, loading }: {
  value: ReportFilterValues;
  onChange: (v: ReportFilterValues) => void;
  onApply: () => void;
  labs: { lab_id: number; lab_room: string }[];
  loading?: boolean;
}) {
  const { start, end, lab } = value;
  const set = (patch: Partial<ReportFilterValues>) => onChange({ ...value, ...patch });

  return (
    <Card>
      <form className="flex flex-wrap items-end gap-4" onSubmit={e => { e.preventDefault(); onApply(); }}>
        <div className="w-full sm:w-[180px]"><FormField label="From"><input type="date" className={inputCls} value={start} max={end || undefined} onChange={e => set({ start: e.target.value })} /></FormField></div>
        <div className="w-full sm:w-[180px]"><FormField label="To"><input type="date" className={inputCls} value={end} min={start || undefined} onChange={e => set({ end: e.target.value })} /></FormField></div>
        <div className="w-full sm:w-[200px]">
          <FormField label="Laboratory">
            <SelectField label="Laboratory" value={lab} onChange={v => set({ lab: v })}>
              <option value="">All laboratories</option>
              {labs.map(l => <option key={l.lab_id} value={String(l.lab_id)}>{labName(l.lab_room)}</option>)}
            </SelectField>
          </FormField>
        </div>
        <div className="flex gap-2">
          <Button type="submit" variant="primary" disabled={loading}>{loading ? "Loading…" : "Apply filters"}</Button>
          {(start || end || lab) && <Button variant="ghost" onClick={() => onChange({ start: "", end: "", lab: "" })}>Clear</Button>}
        </div>
      </form>
      <p className="m-0 mt-3 text-[0.84rem] text-secondary">Leave the dates empty to include every session. Exports use these filters too.</p>
    </Card>
  );
}
