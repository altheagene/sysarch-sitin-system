import { useEffect, useState } from "react";
import { BarList, ColumnChart, LineSpark, SegmentedBar, type Bucket } from "~/components/admin/charts";
import { FilterChip, Metric, change } from "~/components/admin/metric";
import { DAY, ExportButtons, PeriodBar, downloadFile, filterQuery, startOfDay, useReportPeriod, type ReportFilterValues } from "~/components/admin/reportFilters";
import { AdminPage, Card, Empty, Notice, fmtDate, heading, labName, parseDate } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Feedback Reports | CCS Sit-In Admin" }];
}

type Feedback = {
  sit_in_id: number;
  feedback?: string | null;
  rating?: number | null;
  created_at?: string;
  ended_at?: string | null;
  first_name?: string;
  last_name?: string;
  id_num?: string | number;
  lab_room?: string;
  pc_num?: number;
};

type Summary = {
  total: number;
  average: number | null;
  distribution: Record<number, number>;
  sentiment: { positive: number; neutral: number; negative: number };
  recent: Feedback[];
};

/* sit-in record: no rating here, but it has the comment and the dates for volume and response rate */
type Rec = { sit_in_id: number; lab_room: string; status: string; created_at: string; ended_at?: string | null; feedback?: string | null };

const EMPTY: Summary = { total: 0, average: null, distribution: {}, sentiment: { positive: 0, neutral: 0, negative: 0 }, recent: [] };
const SENTIMENT = { Positive: "var(--c2)", Neutral: "var(--cOther)", Negative: "#B4443A" };
const short = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
const hasComment = (r: { feedback?: string | null }) => !!r.feedback && r.feedback.trim() !== "";

async function loadSummary(f: ReportFilterValues): Promise<Summary> {
  const res = await fetch(`${SERVER}/api/feedback/reports?${filterQuery(f)}`, { credentials: "include" });
  const d = await res.json();
  if (!res.ok || d.success === false) throw new Error(d.message);
  const distribution: Record<number, number> = {};
  (Array.isArray(d.rating_distribution) ? d.rating_distribution : []).forEach((x: { rating: number; total: number }) => { distribution[x.rating] = x.total; });
  return {
    total: Number(d.total_feedback || 0),
    average: d.average_rating == null ? null : Number(d.average_rating),
    distribution,
    sentiment: { positive: 0, neutral: 0, negative: 0, ...(d.sentiment || {}) },
    recent: Array.isArray(d.recent_feedback) ? d.recent_feedback : [],
  };
}

function Stars({ rating }: { rating: number }) {
  const r = Math.round(rating);
  return (
    <span className="inline-flex gap-0.5 text-[12px]" role="img" aria-label={`${r} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(s => <i key={s} className={`bi ${s <= r ? "bi-star-fill text-[var(--c3)]" : "bi-star text-[var(--borderStrong)]"}`} aria-hidden />)}
    </span>
  );
}

function Panel({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <Card>
      <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>{title}</h2>
      {subtitle && <p className="m-0 mt-0.5 text-[12px] text-tertiary">{subtitle}</p>}
      <div className="mt-4">{children}</div>
    </Card>
  );
}

export default function FeedbackReports() {
  const [records, setRecords] = useState<Rec[]>([]);
  const [recordsLoaded, setRecordsLoaded] = useState(false);
  const [cur, setCur] = useState<Summary>(EMPTY);
  const [prev, setPrev] = useState<Summary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stars, setStars] = useState<"all" | "low" | number>("all");
  const [pdfOrientation, setPdfOrientation] = useState("portrait");
  const [downloading, setDownloading] = useState<"csv" | "pdf" | null>(null);

  useEffect(() => {
    fetch(`${SERVER}/api/getsitinrecords`, { credentials: "include" })
      .then(res => res.json())
      .then(d => setRecords(Array.isArray(d.records) ? d.records : []))
      .catch(() => setRecords([]))
      .finally(() => setRecordsLoaded(true));
  }, []);

  const earliest = records.reduce<Date | null>((m, r) => { const d = startOfDay(parseDate(r.created_at)); return !m || d < m ? d : m; }, null);
  const period = useReportPeriod(earliest);
  const { start, end, days, prevStart, prevEnd, comparable, against } = period;

  /* ratings come from the feedback summary, fetched for this period and the one before it */
  const q = filterQuery(period.query()).toString();
  const pq = comparable ? filterQuery(period.prevQuery()).toString() : "";
  useEffect(() => {
    if (!start) return;
    let live = true;
    setLoading(true);
    setError(null);
    Promise.all([loadSummary(period.query()), comparable ? loadSummary(period.prevQuery()) : Promise.resolve(null)])
      .then(([c, p]) => { if (live) { setCur(c); setPrev(p); } })
      .catch(() => live && setError("Couldn't load feedback."))
      .finally(() => live && setLoading(false));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, pq, !!start]);

  async function exportReport(kind: "csv" | "pdf") {
    setDownloading(kind);
    setError(null);
    const query = filterQuery(period.query());
    if (kind === "pdf") query.append("orientation", pdfOrientation);
    try {
      await downloadFile(`${SERVER}/api/feedback/reports/download/${kind}?${query}`, `feedback_report.${kind}`);
    } catch {
      setError(`Couldn't download the ${kind.toUpperCase()}. Try again.`);
    } finally {
      setDownloading(null);
    }
  }

  /* ───── from records: volume, response rate, labs ───── */
  const inPeriod = (r: Rec, a: Date | null, b: Date | null) => period.inLab(r.lab_room) && period.within(parseDate(r.created_at), a, b);
  const rows = records.filter(r => inPeriod(r, start, end));
  const withComment = rows.filter(hasComment);
  const finished = rows.filter(r => r.status !== "Active");
  const responded = finished.filter(hasComment).length;
  const responseRate = finished.length ? Math.round((responded / finished.length) * 100) : 0;
  const prevFinished = records.filter(r => inPeriod(r, prevStart, prevEnd) && r.status !== "Active");
  const prevRate = prevFinished.length ? Math.round((prevFinished.filter(hasComment).length / prevFinished.length) * 100) : null;

  const weekly = days > 45;
  const buckets: Bucket[] = start && end ? Array.from({ length: Math.ceil(days / (weekly ? 7 : 1)) }, (_, i) => {
    const step = weekly ? 7 : 1;
    const a = new Date(start.getTime() + i * step * DAY);
    const b = new Date(Math.min(a.getTime() + (step - 1) * DAY, end.getTime()));
    const n = withComment.filter(r => period.within(parseDate(r.created_at), a, b)).length;
    return {
      key: String(i),
      label: short(a),
      title: weekly ? `Week of ${short(a)}` : a.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" }),
      segments: [{ key: "Feedback", value: n }],
    };
  }) : [];
  const spark = buckets.slice(-12).map(b => b.segments[0].value);

  const labCount: Record<string, number> = {};
  withComment.forEach(r => { const k = labName(r.lab_room); labCount[k] = (labCount[k] ?? 0) + 1; });
  const byLab = Object.entries(labCount).sort((a, b) => b[1] - a[1]);

  /* ───── from the summary: ratings ───── */
  const s = cur.sentiment;
  const rated = s.positive + s.neutral + s.negative;
  const positivePct = rated ? Math.round((s.positive / rated) * 100) : 0;
  const prevRated = prev ? prev.sentiment.positive + prev.sentiment.neutral + prev.sentiment.negative : 0;
  const avgDiff = cur.average != null && prev?.average != null && prevRated ? cur.average - prev.average : null;
  const ratingRows: [string, number][] = [5, 4, 3, 2, 1].map(n => [`${n} star${n === 1 ? "" : "s"}`, Number(cur.distribution[n] || 0)]);
  const sentimentRows: [string, number][] = [["Positive", s.positive], ["Neutral", s.neutral], ["Negative", s.negative]];

  const shown = cur.recent.filter(f => stars === "all" || (stars === "low" ? (f.rating ?? 0) > 0 && (f.rating ?? 0) <= 2 : f.rating === stars));
  const dash = (x: string) => (loading ? "—" : x);

  return (
    <AdminPage
      title="Feedback Reports"
      subtitle="How students rate their lab sessions, and what they say."
      actions={<ExportButtons onExport={exportReport} orientation={pdfOrientation} setOrientation={setPdfOrientation} busy={downloading} />}
    >
      {error && <Notice tone="error">{error}</Notice>}

      <PeriodBar period={period} />

      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
        <Metric
          icon="bi-star" chip="gold" title="Average rating"
          value={loading ? "—" : cur.average != null && rated ? <>{cur.average.toFixed(1)}<span className="text-[0.5em] font-medium text-tertiary"> / 5</span></> : "—"}
          delta={loading ? null : avgDiff != null && Math.abs(avgDiff) >= 0.05
            ? <span className={avgDiff > 0 ? "text-[#2F7A5B] dark:text-[#5FC79B]" : "text-[#B4443A] dark:text-[#E8877D]"}>{avgDiff > 0 ? "▲" : "▼"} {Math.abs(avgDiff).toFixed(1)} <span className="text-tertiary">{against}</span></span>
            : <span className="text-tertiary">{rated ? `From ${rated.toLocaleString()} rating${rated === 1 ? "" : "s"}` : "No ratings in this period"}</span>}
        />
        <Metric
          icon="bi-chat-square-text" chip="violet" title="Feedback received"
          value={dash(cur.total.toLocaleString())}
          delta={loading ? null : comparable && prev ? change(cur.total, prev.total, against) : <span className="text-tertiary">Comments left after a session</span>}
          spark={<LineSpark values={spark} label={`Feedback per ${weekly ? "week" : "day"}, most recent ${spark.length}`} />}
        />
        <Metric
          to="/sitinrecords" icon="bi-reply" chip="violet" title="Response rate"
          value={recordsLoaded ? (finished.length ? `${responseRate}%` : "—") : "—"}
          delta={recordsLoaded
            ? (prevRate != null && finished.length && comparable && responseRate !== prevRate
              ? <span className={responseRate > prevRate ? "text-[#2F7A5B] dark:text-[#5FC79B]" : "text-[#B4443A] dark:text-[#E8877D]"}>{responseRate > prevRate ? "▲" : "▼"} {Math.abs(responseRate - prevRate)} pts <span className="text-tertiary">{against}</span></span>
              : <span className="text-tertiary">{responded} of {finished.length} finished sessions</span>)
            : null}
        />
        <Metric
          icon="bi-hand-thumbs-up" chip="green" title="Rated 4 or 5 stars"
          value={dash(rated ? `${positivePct}%` : "—")}
          delta={loading ? null : <span className="text-tertiary">{rated ? `${s.positive} of ${rated} ratings` : "No ratings in this period"}</span>}
        />
      </div>

      <div className="grid lg:grid-cols-2 gap-3.5 items-start">
        <Panel title="Ratings" subtitle="Sessions by star rating">
          {loading ? <p className="m-0 text-[13px] text-tertiary">Loading…</p> : rated ? (
            <>
              <BarList rows={ratingRows} total={rated} color="var(--c3)" />
              <div className="mt-5 pt-4 border-t border-default">
                <p className="m-0 mb-3 text-[12px] font-semibold text-secondary">Overall feeling <span className="font-normal text-tertiary">· positive is 4–5 stars, neutral 3, negative 1–2</span></p>
                <SegmentedBar rows={sentimentRows} colors={SENTIMENT} total={rated} />
              </div>
            </>
          ) : <p className="m-0 text-[13px] text-tertiary">No ratings in this period.</p>}
        </Panel>

        <div className="grid gap-3.5">
          <Panel title={`Feedback per ${weekly ? "week" : "day"}`} subtitle="Sessions that ended with a comment">
            {withComment.length || !recordsLoaded ? (
              <ColumnChart buckets={buckets} colors={{ Feedback: "var(--c1)" }} height={170} unit={["comment", "comments"]} label={`Feedback per ${weekly ? "week" : "day"}`} />
            ) : <p className="m-0 text-[13px] text-tertiary">No feedback in this period.</p>}
          </Panel>
          <Panel title="By lab" subtitle="Where the feedback came from">
            {byLab.length ? <BarList rows={byLab} total={withComment.length} color="var(--c1)" /> : <p className="m-0 text-[13px] text-tertiary">No feedback in this period.</p>}
          </Panel>
        </div>
      </div>

      {/* ───── comments ───── */}
      <Card padded={false}>
        <div className="flex flex-wrap items-start justify-between gap-3 px-[18px] pt-4 pb-3">
          <div>
            <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>What students said</h2>
            <p className="m-0 mt-0.5 text-[12px] text-tertiary">{cur.recent.length < cur.total ? `The ${cur.recent.length} most recent of ${cur.total.toLocaleString()} comments. Export for the full list.` : "Every comment in this period"}</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <FilterChip label="All" active={stars === "all"} onClick={() => setStars("all")} />
            {[5, 4, 3].map(n => (
              <FilterChip key={n} label={`${n}★`} count={cur.recent.filter(f => f.rating === n).length} active={stars === n} onClick={() => setStars(n)} />
            ))}
            <FilterChip label="1–2★" count={cur.recent.filter(f => (f.rating ?? 0) > 0 && (f.rating ?? 0) <= 2).length} active={stars === "low"} onClick={() => setStars("low")} />
          </div>
        </div>
        {!shown.length ? (
          <div className="border-t border-default">
            <Empty icon="bi-chat-square-text" title={loading ? "Loading…" : cur.recent.length ? "No comments with this rating" : "No feedback in this period"} text={loading ? undefined : "Try another period, lab or rating."} />
          </div>
        ) : (
          <ul className="list-none m-0 p-0">
            {shown.map(f => (
              <li key={f.sit_in_id} className="px-[18px] py-3.5 border-t border-default flex flex-col sm:flex-row sm:items-start gap-x-6 gap-y-1.5">
                <div className="sm:w-[200px] shrink-0 leading-tight">
                  <span className="block text-[13px] font-semibold text-primary truncate">{`${f.first_name ?? ""} ${f.last_name ?? ""}`.trim() || "Student"}</span>
                  <span className="block mt-0.5 text-[11.5px] text-tertiary">{labName(f.lab_room)}{f.pc_num ? ` · PC ${f.pc_num}` : ""} · {fmtDate(f.ended_at || f.created_at)}</span>
                </div>
                <div className="min-w-0 flex-1">
                  {f.rating ? <Stars rating={f.rating} /> : <span className="text-[11.5px] text-tertiary">Not rated</span>}
                  <p className="m-0 mt-1 text-[13px] text-secondary leading-relaxed whitespace-pre-wrap break-words">{f.feedback}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </AdminPage>
  );
}
