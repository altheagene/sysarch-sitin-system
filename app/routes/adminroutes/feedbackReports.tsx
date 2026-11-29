import { useEffect, useState } from "react";
import { AdminPage, Card, CardHeader, Empty, Loading, StatCard, fmtDate, table, Notice, labName } from "~/components/admin/ui";
import { ExportButtons, ReportFilters, downloadFile, filterQuery, useLabs, type ReportFilterValues } from "~/components/admin/reportFilters";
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

type FeedbackStats = {
  total: number;
  average: number;
  distribution: Record<number, number>;
  sentiment: { positive: number; neutral: number; negative: number };
};

const EMPTY_STATS: FeedbackStats = { total: 0, average: 0, distribution: {}, sentiment: { positive: 0, neutral: 0, negative: 0 } };

function Stars({ rating, size = "text-[0.85rem]" }: { rating: number; size?: string }) {
  const r = Math.round(Number(rating || 0));
  return (
    <span className={`inline-flex gap-0.5 ${size}`} role="img" aria-label={`${r} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map(s => (
        <i key={s} className={`bi ${s <= r ? "bi-star-fill text-[#E0A800] dark:text-[#F5C424]" : "bi-star text-tertiary"}`} aria-hidden />
      ))}
    </span>
  );
}

export default function FeedbackReports() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [stats, setStats] = useState<FeedbackStats>(EMPTY_STATS);
  const [filters, setFilters] = useState<ReportFilterValues>({ start: "", end: "", lab: "" });
  const [loading, setLoading] = useState(true);
  const [pdfOrientation, setPdfOrientation] = useState("portrait");
  const [downloading, setDownloading] = useState<"csv" | "pdf" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const labs = useLabs();

  async function fetchReports() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${SERVER}/api/feedback/reports?${filterQuery(filters)}`, { credentials: "include" });
      const data = await res.json();
      setFeedbacks(Array.isArray(data.recent_feedback) ? data.recent_feedback : []);
      const distribution: Record<number, number> = {};
      (Array.isArray(data.rating_distribution) ? data.rating_distribution : []).forEach((d: { rating: number; total: number }) => {
        distribution[d.rating] = d.total;
      });
      setStats({
        total: Number(data.total_feedback || 0),
        average: Number(data.average_rating || 0),
        distribution,
        sentiment: { positive: 0, neutral: 0, negative: 0, ...(data.sentiment || {}) },
      });
    } catch {
      setError("Couldn't load feedback.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { fetchReports(); }, []);

  async function exportReport(kind: "csv" | "pdf") {
    setDownloading(kind);
    setError(null);
    const query = filterQuery(filters);
    if (kind === "pdf") query.append("orientation", pdfOrientation);
    try {
      await downloadFile(`${SERVER}/api/feedback/reports/download/${kind}?${query}`, `feedback_report.${kind}`);
    } catch {
      setError(`Couldn't download the ${kind.toUpperCase()}. Try again.`);
    } finally {
      setDownloading(null);
    }
  }

  const rated = stats.sentiment.positive + stats.sentiment.neutral + stats.sentiment.negative;
  const positivePct = rated ? Math.round((stats.sentiment.positive / rated) * 100) : 0;
  const distMax = Math.max(1, ...Object.values(stats.distribution));
  const filtered = !!(filters.start || filters.end || filters.lab);
  const v = (x: string | number) => (loading ? "—" : x);

  return (
    <AdminPage
      title="Feedback Reports"
      subtitle="How students rate their lab sessions."
      actions={<ExportButtons onExport={exportReport} orientation={pdfOrientation} setOrientation={setPdfOrientation} busy={downloading} />}
    >
      {error && <Notice tone="error">{error}</Notice>}

      <ReportFilters value={filters} onChange={setFilters} onApply={fetchReports} labs={labs} loading={loading} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <StatCard tone="violet" icon="bi-chat-square-text" label="Feedback received" value={v(stats.total.toLocaleString())} />
        <StatCard
          tone="gold"
          icon="bi-star"
          label="Average rating"
          value={v(rated ? stats.average.toFixed(1) : "—")}
          note={!loading && rated ? `out of 5, from ${rated} rating${rated === 1 ? "" : "s"}` : undefined}
        />
        <StatCard
          tone="green"
          icon="bi-hand-thumbs-up"
          label="Rated 4 stars or more"
          value={v(rated ? `${positivePct}%` : "—")}
          note={!loading && rated ? `${stats.sentiment.positive} of ${rated} ratings` : undefined}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-[18px]">
        <Card className="lg:col-span-3">
          <CardHeader title="Rating breakdown" subtitle="Number of sessions by star rating" className="mb-4" />
          {loading ? <Loading /> : rated === 0 ? (
            <Empty icon="bi-star" title="No ratings yet" text={filtered ? "Try a wider date range or another lab." : "Ratings appear once students rate a session."} />
          ) : (
            <ul className="list-none m-0 p-0 flex flex-col gap-3.5">
              {[5, 4, 3, 2, 1].map(star => {
                const count = Number(stats.distribution[star] || 0);
                return (
                  <li key={star} className="flex items-center gap-3 text-[13px]">
                    <span className="w-14 shrink-0 font-medium tabular-nums">{star} star{star === 1 ? "" : "s"}</span>
                    <div className="flex-1 h-2.5 rounded-full bg-[var(--surface)] overflow-hidden">
                      <div className="h-full rounded-full bg-[#E0A800] dark:bg-[#F5C424]" style={{ width: `${(count / distMax) * 100}%` }} />
                    </div>
                    <span className="w-8 text-right font-semibold tabular-nums">{count}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader title="Sentiment" subtitle="Grouped by rating" className="mb-4" />
          {loading ? <Loading /> : rated === 0 ? (
            <Empty icon="bi-emoji-neutral" title="Nothing to group yet" />
          ) : (
            <>
              <div className="flex h-3 rounded-full overflow-hidden bg-[var(--surface)]" aria-hidden>
                <div className="bg-emerald-500" style={{ width: `${(stats.sentiment.positive / rated) * 100}%` }} />
                <div className="bg-gray-300 dark:bg-gray-500" style={{ width: `${(stats.sentiment.neutral / rated) * 100}%` }} />
                <div className="bg-red-400" style={{ width: `${(stats.sentiment.negative / rated) * 100}%` }} />
              </div>
              <ul className="list-none m-0 mt-5 p-0 flex flex-col gap-3 text-[13px]">
                {[
                  ["Positive", "4–5 stars", stats.sentiment.positive, "bg-emerald-500"],
                  ["Neutral", "3 stars", stats.sentiment.neutral, "bg-gray-300 dark:bg-gray-500"],
                  ["Negative", "1–2 stars", stats.sentiment.negative, "bg-red-400"],
                ].map(([label, hint, count, color]) => (
                  <li key={label as string} className="flex items-center gap-3">
                    <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${color}`} />
                    <span className="flex-1">{label} <span className="text-secondary">· {hint}</span></span>
                    <span className="font-semibold tabular-nums">{count}</span>
                    <span className="w-11 text-right text-secondary tabular-nums">{Math.round((Number(count) / rated) * 100)}%</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </Card>
      </div>

      <Card padded={false}>
        <div className="px-[18px] py-4">
          <CardHeader title="Recent feedback" subtitle={loading ? "Loading…" : `Latest ${feedbacks.length} entr${feedbacks.length === 1 ? "y" : "ies"}`} />
        </div>
        {loading ? <Loading /> : feedbacks.length === 0 ? (
          <Empty
            icon={filtered ? "bi-search" : "bi-chat-square-text"}
            title={filtered ? "No feedback matches these filters" : "No feedback yet"}
            text={filtered ? "Try a wider date range or another lab." : "Feedback appears here once students respond after a session."}
          />
        ) : (
          <div className={table.wrap}>
            <table className={table.table}>
              <thead>
                <tr className={table.headRow}>
                  {["Student", "Lab", "Rating", "Comment", "Date"].map(h => <th key={h} className={table.th}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {feedbacks.map(fb => (
                  <tr key={fb.sit_in_id} className={table.row}>
                    <td className={table.td}>
                      <span className="block font-semibold whitespace-nowrap">{fb.first_name} {fb.last_name}</span>
                      {fb.id_num && <span className="block text-[0.8rem] text-secondary tabular-nums">{fb.id_num}</span>}
                    </td>
                    <td className={`${table.td} whitespace-nowrap`}>{labName(fb.lab_room)}{fb.pc_num ? <span className="text-secondary"> · PC {fb.pc_num}</span> : null}</td>
                    <td className={table.td}>{fb.rating ? <Stars rating={fb.rating} /> : <span className="text-secondary">Not rated</span>}</td>
                    <td className={`${table.td} max-w-[360px]`}>
                      {fb.feedback ? <span className="line-clamp-2">{fb.feedback}</span> : <span className="text-secondary">No comment</span>}
                    </td>
                    <td className={`${table.td} text-secondary whitespace-nowrap`}>{fmtDate(fb.ended_at || fb.created_at)}</td>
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
