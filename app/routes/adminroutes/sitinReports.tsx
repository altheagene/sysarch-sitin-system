import { useEffect, useMemo, useState } from "react";
import { AdminPage, Badge, Card, CardHeader, Empty, Loading, StatCard, fmtDate, table, Notice, labName } from "~/components/admin/ui";
import { ExportButtons, ReportFilters, downloadFile, filterQuery, useLabs, type ReportFilterValues } from "~/components/admin/reportFilters";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Sit-In Reports | CCS Sit-In Admin" }];
}

type Summary = {
  total_sitins?: number;
  active_sessions?: number;
  ended_sessions?: number;
  unique_students?: number;
  lab_usage?: { lab_room: string; total: number }[];
  status_distribution?: { status: string; total: number }[];
  recent_records?: {
    sit_in_id: number; first_name: string; last_name: string; lab_room: string;
    pc_num?: number; purpose: string; status: string; created_at: string;
  }[];
};

/* one calm series colour per status; labs share the brand violet */
const STATUS_COLORS: Record<string, string> = { Active: "#3F9473", Ended: "#4B2E83" };
const FALLBACK = ["#5F7FAE", "#C4A13A", "#94A3B8", "#A96C88"];

function Donut({ data, label }: { data: { label: string; value: number }[]; label: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <Empty icon="bi-pie-chart" title="No sessions in this range" />;

  const R = 70, W = 22, C = 2 * Math.PI * R;
  let start = 0;
  return (
    <div className="flex flex-col sm:flex-row items-center gap-8">
      <svg viewBox="0 0 200 200" width={180} height={180} role="img" aria-label={`${total} ${label}`}>
        <circle cx={100} cy={100} r={R} fill="none" stroke="var(--surface)" strokeWidth={W} />
        {data.map((d, i) => {
          const pct = d.value / total;
          const el = (
            <circle
              key={d.label}
              cx={100} cy={100} r={R} fill="none"
              stroke={STATUS_COLORS[d.label] ?? FALLBACK[i % FALLBACK.length]}
              strokeWidth={W}
              strokeDasharray={`${pct * C} ${C}`}
              strokeDashoffset={-start * C}
              transform="rotate(-90 100 100)"
            />
          );
          start += pct;
          return el;
        })}
        <text x={100} y={98} textAnchor="middle" fill="currentColor" style={{ fontSize: 28, fontWeight: 800, fontFamily: "Plus Jakarta Sans, sans-serif" }}>{total}</text>
        <text x={100} y={118} textAnchor="middle" fill="var(--secondary)" style={{ fontSize: 11 }}>{label}</text>
      </svg>
      <ul className="list-none m-0 p-0 flex flex-col gap-3 flex-1 w-full">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-3 text-[13px]">
            <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ background: STATUS_COLORS[d.label] ?? FALLBACK[i % FALLBACK.length] }} />
            <span className="flex-1 truncate">{d.label}</span>
            <span className="font-semibold tabular-nums">{d.value}</span>
            <span className="text-secondary tabular-nums w-12 text-right">{Math.round((d.value / total) * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function LabBars({ data }: { data: { label: string; value: number }[] }) {
  const max = Math.max(0, ...data.map(d => d.value));
  if (max === 0) return <Empty icon="bi-bar-chart" title="No lab usage in this range" />;
  return (
    <ul className="list-none m-0 p-0 flex flex-col gap-4">
      {[...data].sort((a, b) => b.value - a.value).map(d => (
        <li key={d.label}>
          <div className="flex justify-between text-[13px] mb-1.5">
            <span className="font-medium">{d.label}</span>
            <span className="font-semibold tabular-nums">{d.value}</span>
          </div>
          <div className="h-2.5 rounded-full bg-[var(--surface)] overflow-hidden">
            <div className="h-full rounded-full bg-[#4B2E83] dark:bg-[#9D88CC]" style={{ width: `${(d.value / max) * 100}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function Reports() {
  const [filters, setFilters] = useState<ReportFilterValues>({ start: "", end: "", lab: "" });
  const [stats, setStats] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [pdfOrientation, setPdfOrientation] = useState("landscape");
  const [downloading, setDownloading] = useState<"csv" | "pdf" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const labs = useLabs();

  async function exportReport(kind: "csv" | "pdf") {
    setDownloading(kind);
    setError(null);
    const query = filterQuery(filters);
    if (kind === "pdf") query.append("orientation", pdfOrientation);
    try {
      await downloadFile(`${SERVER}/api/reports/download/${kind}?${query}`, `sitin_report.${kind}`);
    } catch {
      setError(`Couldn't download the ${kind.toUpperCase()}. Try again.`);
    } finally {
      setDownloading(null);
    }
  }

  async function fetchReports() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${SERVER}/api/reports/summary?${filterQuery(filters)}`, { credentials: "include" });
      setStats(await res.json());
    } catch {
      setError("Couldn't load the report.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchReports(); }, []);

  const labData = useMemo(() => (stats?.lab_usage ?? []).map(l => ({ label: labName(l.lab_room), value: l.total })), [stats]);
  const statusData = useMemo(() => (stats?.status_distribution ?? []).map(s => ({ label: s.status, value: s.total })), [stats]);
  const recent = stats?.recent_records ?? [];
  const n = (v?: number) => (loading ? "—" : (v ?? 0).toLocaleString());

  return (
    <AdminPage
      title="Sit-In Reports"
      subtitle="Usage across labs, with exports for the department."
      actions={<ExportButtons onExport={exportReport} orientation={pdfOrientation} setOrientation={setPdfOrientation} busy={downloading} />}
    >
      {error && <Notice tone="error">{error}</Notice>}

      <ReportFilters value={filters} onChange={setFilters} onApply={fetchReports} labs={labs} loading={loading} />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <StatCard tone="violet" icon="bi-journal-check" label="Total sit-ins" value={n(stats?.total_sitins)} />
        <StatCard tone="green" icon="bi-person-workspace" label="Active now" value={n(stats?.active_sessions)} />
        <StatCard tone="blue" icon="bi-check2-circle" label="Ended" value={n(stats?.ended_sessions)} />
        <StatCard tone="gold" icon="bi-people" label="Unique students" value={n(stats?.unique_students)} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-[18px]">
        <Card>
          <CardHeader title="Lab usage" subtitle="Sit-ins per laboratory" className="mb-4" />
          {loading ? <Loading /> : <LabBars data={labData} />}
        </Card>
        <Card>
          <CardHeader title="Session status" subtitle="Active vs. ended sessions" className="mb-4" />
          {loading ? <Loading /> : <Donut data={statusData} label="sessions" />}
        </Card>
      </div>

      <Card padded={false}>
        <div className="px-[18px] py-4"><CardHeader title="Recent sit-ins" subtitle="Latest sessions in this range" /></div>
        {loading ? <Loading /> : recent.length === 0 ? <Empty icon="bi-journal" title="No sit-ins in this range" /> : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr className={table.headRow}>
                  {["Student", "Lab · PC", "Purpose", "Status", "Date"].map(h => <th key={h} className={table.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {recent.map(r => (
                  <tr key={r.sit_in_id} className={table.row}>
                    <td className={`${table.td} font-semibold whitespace-nowrap`}>{r.first_name} {r.last_name}</td>
                    <td className={`${table.td} whitespace-nowrap`}>{labName(r.lab_room)}{r.pc_num ? <span className="text-secondary"> · PC {r.pc_num}</span> : null}</td>
                    <td className={`${table.td} text-secondary max-w-[240px] truncate`}>{r.purpose}</td>
                    <td className={table.td}><Badge tone={r.status === "Active" ? "green" : "gray"} dot>{r.status}</Badge></td>
                    <td className={`${table.td} text-secondary whitespace-nowrap`}>{fmtDate(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </AdminPage>
  );
}
