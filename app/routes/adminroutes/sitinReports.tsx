import { useEffect, useState } from "react";
import { BarList, ColumnChart, Legend, LineSpark, OTHER, SERIES, SegmentedBar, type Bucket } from "~/components/admin/charts";
import { CornerLink, Metric, change } from "~/components/admin/metric";
import { DAY, ExportButtons, PeriodBar, downloadFile, filterQuery, startOfDay, useReportPeriod } from "~/components/admin/reportFilters";
import { AdminPage, Badge, Card, Empty, Notice, fmtDate, fmtTime, heading, labName, parseDate, table } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Sit-In Reports | CCS Sit-In Admin" }];
}

type Rec = {
  sit_in_id: number;
  id_num: string | number;
  purpose: string;
  lab_room: string;
  pc_num?: number;
  status: string;
  created_at: string;
  ended_at?: string | null;
  first_name?: string;
  last_name?: string;
  course?: string;
};

const short = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const hourLabel = (h: number) => `${h % 12 || 12}${h < 12 ? "a" : "p"}`;
function fmtMinutes(m: number) {
  if (!m) return "—";
  const h = Math.floor(m / 60), r = Math.round(m % 60);
  return h ? `${h}h ${r}m` : `${r}m`;
}

function Breakdown({ title, subtitle, empty, children }: { title: string; subtitle?: string; empty: boolean; children: React.ReactNode }) {
  return (
    <Card>
      <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>{title}</h2>
      {subtitle && <p className="m-0 mt-0.5 text-[12px] text-tertiary">{subtitle}</p>}
      <div className="mt-4">{empty ? <p className="m-0 text-[13px] text-tertiary">No sit-ins in this period.</p> : children}</div>
    </Card>
  );
}

function countBy(rows: Rec[], key: (r: Rec) => string, limit = 6): [string, number][] {
  const c: Record<string, number> = {};
  rows.forEach(r => { const k = key(r); c[k] = (c[k] ?? 0) + 1; });
  const sorted = Object.entries(c).sort((a, b) => b[1] - a[1]);
  if (sorted.length <= limit) return sorted;
  const rest = sorted.slice(limit - 1).reduce((n, [, v]) => n + v, 0);
  return [...sorted.slice(0, limit - 1), ["Other", rest]];
}

export default function Reports() {
  const [records, setRecords] = useState<Rec[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfOrientation, setPdfOrientation] = useState("landscape");
  const [downloading, setDownloading] = useState<"csv" | "pdf" | null>(null);

  useEffect(() => {
    fetch(`${SERVER}/api/getsitinrecords`, { credentials: "include" })
      .then(res => res.json())
      .then(d => setRecords(Array.isArray(d.records) ? d.records : []))
      .catch(() => setError("Couldn't load sit-in records."))
      .finally(() => setLoaded(true));
  }, []);

  /* ───── period ───── */
  const day = (r: Rec) => startOfDay(parseDate(r.created_at));
  const earliest = records.reduce<Date | null>((m, r) => { const d = day(r); return !m || d < m ? d : m; }, null);
  const period = useReportPeriod(earliest);
  const { start, end, days, prevStart, prevEnd, comparable, against } = period;
  const between = (r: Rec, a: Date | null, b: Date | null) => period.within(parseDate(r.created_at), a, b);
  const rows = records.filter(r => period.inLab(r.lab_room) && between(r, start, end));
  const prevRows = records.filter(r => period.inLab(r.lab_room) && between(r, prevStart, prevEnd));

  /* ───── metrics ───── */
  const students = new Set(rows.map(r => String(r.id_num))).size;
  const prevStudents = new Set(prevRows.map(r => String(r.id_num))).size;
  const durations = rows
    .filter(r => r.ended_at)
    .map(r => (parseDate(r.ended_at).getTime() - parseDate(r.created_at).getTime()) / 60000)
    .filter(m => m > 0 && m < 24 * 60);
  const avg = durations.length ? durations.reduce((a, b) => a + b, 0) / durations.length : 0;
  const totalHours = durations.reduce((a, b) => a + b, 0) / 60;
  const active = rows.filter(r => r.status === "Active").length;

  const byLab = countBy(rows, r => labName(r.lab_room), 8);
  const byPurpose = countBy(rows, r => r.purpose || "Other");
  const byCourse = countBy(rows, r => r.course || "Unknown");
  const busiestLab = byLab[0];

  /* ───── activity: per day, or per week for long ranges ───── */
  const weekly = days > 45;
  const purposeKeys = countBy(records, r => r.purpose || "Other", 99).map(([k]) => k).filter(k => k !== "Other").slice(0, SERIES.length);
  const seriesOf = (p: string) => (purposeKeys.includes(p) ? p : "Other");
  const colors: Record<string, string> = { Other: OTHER };
  purposeKeys.forEach((p, i) => (colors[p] = SERIES[i]));
  const legend = [...purposeKeys.filter(k => rows.some(r => (r.purpose || "Other") === k)), ...(rows.some(r => seriesOf(r.purpose || "Other") === "Other") ? ["Other"] : [])];
  const purposeRows = legend.map(k => [k, rows.filter(r => seriesOf(r.purpose || "Other") === k).length] as [string, number]).sort((a, b) => (a[0] === "Other" ? 1 : b[0] === "Other" ? -1 : b[1] - a[1]));

  const columns: Bucket[] = start && end ? (() => {
    const step = weekly ? 7 : 1;
    const n = Math.ceil(days / step);
    return Array.from({ length: n }, (_, i) => {
      const a = new Date(start!.getTime() + i * step * DAY);
      const b = new Date(Math.min(a.getTime() + (step - 1) * DAY, end!.getTime()));
      const inBucket = rows.filter(r => between(r, a, b));
      const label = weekly ? `${short(a)}–${short(b)}` : short(a);
      return {
        key: String(i),
        label: short(a),
        title: weekly ? `Week of ${short(a)}` : a.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
        segments: legend.map(k => ({ key: k, value: inBucket.filter(r => seriesOf(r.purpose || "Other") === k).length })),
      };
    });
  })() : [];
  const spark = columns.slice(-12).map(c => c.segments.reduce((s, x) => s + x.value, 0));

  /* ───── when: hour of day + weekday ───── */
  const hours = Array.from({ length: 24 }, (_, h) => rows.filter(r => parseDate(r.created_at).getHours() === h).length);
  const used = hours.map((v, h) => (v ? h : -1)).filter(h => h >= 0);
  const firstH = Math.min(7, ...used), lastH = Math.max(20, ...used);
  const hourCols: Bucket[] = Array.from({ length: lastH - firstH + 1 }, (_, i) => {
    const h = firstH + i;
    return { key: String(h), label: hourLabel(h), title: `${hourLabel(h)}m – ${hourLabel((h + 1) % 24)}m`, segments: [{ key: "Sit-ins", value: hours[h] }] };
  });
  const peakHour = hours.indexOf(Math.max(...hours));
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const perWeekday = weekdays.map((_, i) => rows.filter(r => parseDate(r.created_at).getDay() === i).length);
  const peakDay = perWeekday.indexOf(Math.max(...perWeekday));

  /* ───── export uses the same period and lab ───── */
  async function exportReport(kind: "csv" | "pdf") {
    setDownloading(kind);
    setError(null);
    const query = filterQuery(period.query());
    if (kind === "pdf") query.append("orientation", pdfOrientation);
    try {
      await downloadFile(`${SERVER}/api/reports/download/${kind}?${query}`, `sitin_report.${kind}`);
    } catch {
      setError(`Couldn't download the ${kind.toUpperCase()}. Try again.`);
    } finally {
      setDownloading(null);
    }
  }

  const v = (n: number) => (loaded ? n.toLocaleString() : "—");
  const recent = rows.slice(0, 8);

  return (
    <AdminPage
      title="Sit-In Reports"
      subtitle="How the labs are being used, with exports for the department."
      actions={<ExportButtons onExport={exportReport} orientation={pdfOrientation} setOrientation={setPdfOrientation} busy={downloading} />}
    >
      {error && <Notice tone="error">{error}</Notice>}

      <PeriodBar period={period} />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Metric
          to="/sitinrecords" icon="bi-journal-check" chip="violet" title="Sit-ins"
          value={v(rows.length)}
          delta={loaded ? (comparable ? change(rows.length, prevRows.length, against) : <span className="text-tertiary">{active} still in the lab</span>) : null}
          spark={<LineSpark values={spark} label={`Sit-ins per ${weekly ? "week" : "day"}, most recent ${spark.length}`} />}
        />
        <Metric
          to="/students" icon="bi-people" chip="green" title="Students"
          value={v(students)}
          delta={loaded ? (comparable ? change(students, prevStudents, against) : <span className="text-tertiary">Different students who sat in</span>) : null}
        />
        <Metric
          icon="bi-stopwatch" chip="gold" title="Average session"
          value={loaded ? fmtMinutes(avg) : "—"}
          delta={loaded ? <span className="text-tertiary">{Math.round(totalHours).toLocaleString()} hours in total</span> : null}
        />
        <Metric
          to="/labmanagement" icon="bi-pc-display" chip="violet" title="Busiest lab"
          value={loaded ? (busiestLab ? busiestLab[0] : "—") : "—"}
          delta={loaded ? <span className="text-tertiary">{busiestLab ? `${Math.round((busiestLab[1] / rows.length) * 100)}% of sit-ins` : "No sit-ins in this period"}</span> : null}
        />
      </div>

      {/* ───── activity ───── */}
      <Card>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>Sit-ins per {weekly ? "week" : "day"}</h2>
            <p className="m-0 mt-0.5 text-[12px] text-tertiary">Coloured by purpose</p>
          </div>
          <Legend items={legend} colors={colors} />
        </div>
        <div className="mt-5">
          {rows.length || !loaded ? (
            <ColumnChart
              buckets={columns}
              colors={colors}
              height={220}
              label={`Sit-ins per ${weekly ? "week" : "day"}, by purpose`}
            />
          ) : <Empty icon="bi-bar-chart" title="No sit-ins in this period" text="Try a longer period or another lab." />}
        </div>
      </Card>

      {/* ───── breakdowns ───── */}
      <div className="grid md:grid-cols-2 gap-3.5 items-start">
        <Breakdown title="By purpose" subtitle="Share of sit-ins" empty={!rows.length}>
          <SegmentedBar rows={purposeRows} colors={colors} total={rows.length} />
        </Breakdown>
        <Breakdown title="When students come in" subtitle="Sit-ins by time of day" empty={!rows.length}>
          <ColumnChart buckets={hourCols} colors={{ "Sit-ins": "var(--c4)" }} height={150} label="Sit-ins by hour of the day" maxLabels={8} />
          <dl className="m-0 mt-4 grid grid-cols-2 gap-3 border-t border-default pt-3">
            <div><dt className="text-[11.5px] text-tertiary">Busiest hour</dt><dd className="m-0 text-[14px] font-semibold text-primary">{hourLabel(peakHour)}m – {hourLabel((peakHour + 1) % 24)}m</dd></div>
            <div><dt className="text-[11.5px] text-tertiary">Busiest day</dt><dd className="m-0 text-[14px] font-semibold text-primary">{weekdays[peakDay]}</dd></div>
          </dl>
        </Breakdown>
        <Breakdown title="By lab" empty={!rows.length}>
          <BarList rows={byLab} total={rows.length} color="var(--c1)" />
        </Breakdown>
        <Breakdown title="By course" empty={!rows.length}>
          <BarList rows={byCourse} total={rows.length} color="var(--c1)" />
        </Breakdown>
      </div>

      {/* ───── recent ───── */}
      <Card padded={false}>
        <div className="flex items-start justify-between gap-3 px-[18px] pt-4 pb-3">
          <div>
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>Latest in this period</h2>
            <p className="m-0 mt-0.5 text-[12px] text-tertiary">{rows.length > recent.length ? `${recent.length} of ${rows.length.toLocaleString()}. The rest are in Sit-In Records.` : "Every sit-in in this period"}</p>
          </div>
          <CornerLink to="/sitinrecords" label="Open Sit-In Records" />
        </div>
        {!recent.length ? (
          <div className="border-t border-default"><Empty icon="bi-journal" title={loaded ? "No sit-ins in this period" : "Loading…"} /></div>
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr className={table.headRow}>
                  {["Student", "Lab · PC", "Purpose", "Date", "Status"].map(h => <th key={h} className={table.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {recent.map(r => (
                  <tr key={r.sit_in_id} className={table.row}>
                    <td className={`${table.td} whitespace-nowrap`}>
                      <span className="block font-semibold text-primary">{r.first_name} {r.last_name}</span>
                      <span className="block text-[11.5px] text-tertiary">{r.id_num}{r.course ? ` · ${r.course}` : ""}</span>
                    </td>
                    <td className={`${table.td} whitespace-nowrap`}>{labName(r.lab_room)}{r.pc_num ? <span className="text-secondary"> · PC {r.pc_num}</span> : null}</td>
                    <td className={`${table.td} text-secondary max-w-[220px] truncate`}>{r.purpose}</td>
                    <td className={`${table.td} text-secondary whitespace-nowrap`}>{fmtDate(r.created_at)} <span className="text-tertiary">· {fmtTime(r.created_at)}</span></td>
                    <td className={table.td}><Badge tone={r.status === "Active" ? "green" : "gray"} dot>{r.status === "Active" ? "In lab" : r.status}</Badge></td>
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
