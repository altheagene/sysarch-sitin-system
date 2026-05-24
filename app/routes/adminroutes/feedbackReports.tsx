import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import AdminSearchBar from "~/components/adminSearchbar";
import SearchModal from "~/components/searchModal";
import SERVER from "../../config";

function Stars({ rating }: { rating: number }) {
    const safe = Number(rating || 0);
    return (
        <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
                <svg
                    key={star}
                    className={`w-3.5 h-3.5 ${star <= safe ? "text-amber-400" : "text-slate-200"}`}
                    fill="currentColor"
                    viewBox="0 0 20 20"
                >
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.95-.69l1.07-3.292z" />
                </svg>
            ))}
        </div>
    );
}

function RatingBar({ label, count, max }: { label: string; count: number; max: number }) {
    const pct = max === 0 ? 0 : (count / max) * 100;
    return (
        <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-slate-500 w-4 text-right flex-shrink-0">{label}</span>
            <svg className="w-3 h-3 text-amber-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.95-.69l1.07-3.292z" />
            </svg>
            <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                />
            </div>
            <span className="text-xs text-slate-400 w-6 text-right flex-shrink-0">{count}</span>
        </div>
    );
}

export default function FeedbackReports() {
    const [feedbacks, setFeedbacks] = useState<any[]>([]);
    const [stats, setStats] = useState<any>({});
    const [showModal, setShowModal] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [loading, setLoading] = useState(false);

    async function fetchReports() {

        setLoading(true);

        try {

            const query = new URLSearchParams();

            if (startDate) {
                query.append("start", startDate);
            }

            if (endDate) {
                query.append("end", endDate);
            }

            const res = await fetch(
                `${SERVER}/api/feedback/reports?${query.toString()}`,
                {
                    credentials: "include"
                }
            );

            const data = await res.json();

            setFeedbacks(
                Array.isArray(data.recent_feedback)
                    ? data.recent_feedback
                    : []
            );

            setStats({
                total_feedbacks: data.total_feedback,
                average_rating: data.average_rating,
                sentiment: data.sentiment,
                rating_distribution: data.rating_distribution,
            });

        } catch (err) {

            console.error(err);

        } finally {

            setLoading(false);
        }
    }

    useEffect(() => {
        fetchReports();
    }, []);

    const avg = Number(stats.average_rating || 0);
    const distArray = Array.isArray(stats.rating_distribution)
        ? stats.rating_distribution
        : [];

    const dist: Record<number, number> = {};

    distArray.forEach((item: any) => {
        dist[item.rating] = item.total;
    });

const distMax = Math.max(...Object.values(dist), 1);

    const sentimentLabel =
        avg >= 4 ? "Excellent" : avg >= 3 ? "Good" : avg > 0 ? "Needs Improvement" : "—";
    const sentimentColor =
        avg >= 4 ? "text-emerald-600" : avg >= 3 ? "text-sky-600" : "text-red-500";
    const sentimentBg =
        avg >= 4 ? "bg-emerald-50 border-emerald-100" : avg >= 3 ? "bg-sky-50 border-sky-100" : "bg-red-50 border-red-100";

async function downloadCSV() {

    try {

        const query = new URLSearchParams();

        if (startDate) {
            query.append("start", startDate);
        }

        if (endDate) {
            query.append("end", endDate);
        }

        const res = await fetch(
            `${SERVER}/api/feedback/reports/download/csv?${query.toString()}`,
            {
                method: "GET",
                credentials: "include",
            }
        );

        if (!res.ok) {
            throw new Error("CSV download failed");
        }

        const blob = await res.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;
        a.download = "feedback_report.csv";

        document.body.appendChild(a);

        a.click();

        a.remove();

        window.URL.revokeObjectURL(url);

    } catch (err) {

        console.error(err);
        alert("Failed to download CSV");
    }
}

async function downloadPDF() {

    try {

        const query = new URLSearchParams();

        if (startDate) {
            query.append("start", startDate);
        }

        if (endDate) {
            query.append("end", endDate);
        }

        const res = await fetch(
            `${SERVER}/api/feedback/reports/download/pdf?${query.toString()}`,
            {
                method: "GET",
                credentials: "include",
            }
        );

        if (!res.ok) {
            throw new Error("PDF download failed");
        }

        const blob = await res.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;
        a.download = "feedback_report.pdf";

        document.body.appendChild(a);

        a.click();

        a.remove();

        window.URL.revokeObjectURL(url);

    } catch (err) {

        console.error(err);
        alert("Failed to download PDF");
    }
}
    return (
        <div className="main-div dm-font">
            <AdminNavbar chosen="feedbacks" />
            <SearchModal show={showModal} close={() => setShowModal(false)} />

            <div className="w-full overflow-y-auto">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <div className="bg-[#F4F3FF] min-h-[calc(100vh-60px)] p-6 overflow-auto">

                    {/* HEADER */}
                    <div className="flex align-items-center space-between">
                        <div className="mb-6">
                            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                                Feedback Reports
                            </h1>
                            <p className="text-sm text-slate-500 mt-0.5">
                                Student feedback and laboratory satisfaction analytics
                            </p>
                        </div>  
                        <div className="flex gap-2 flex-shrink-0">
                            <button
                                onClick={downloadCSV}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
                            >
                                <span className="bi bi-filetype-csv text-base" />
                                CSV
                            </button>

                            <button
                                onClick={downloadPDF}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition"
                            >
                                <span className="bi bi-filetype-pdf text-base" />
                                PDF
                            </button>
                        </div>
                    </div>
                    

                    {/* FILTERS */}
                    <div className="bg-white border border-slate-200 rounded-2xl p-5 mb-6 shadow-sm">

                        <p className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
                            Filter by Date Range
                        </p>

                        <div className="flex flex-wrap gap-3 items-end">

                            {/* START DATE */}
                            <div className="flex flex-col gap-1">

                                <label className="text-xs font-medium text-slate-500">
                                    Start Date
                                </label>

                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                                />
                            </div>

                            {/* END DATE */}
                            <div className="flex flex-col gap-1">

                                <label className="text-xs font-medium text-slate-500">
                                    End Date
                                </label>

                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                                />
                            </div>

                            {/* GENERATE */}
                            <button
                                onClick={fetchReports}
                                disabled={loading}
                                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold transition disabled:opacity-60"
                            >

                                {loading ? (
                                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                ) : (
                                    <span className="bi bi-arrow-clockwise" />
                                )}

                                Generate

                            </button>

                            {/* CLEAR */}
                            {(startDate || endDate) && (
                                <button
                                    onClick={() => {
                                        setStartDate("");
                                        setEndDate("");
                                    }}
                                    className="text-xs text-slate-400 hover:text-slate-600 underline"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>
                                        {/* TOP ROW: stat cards + rating breakdown */}

                   <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">

                        {/* Stat cards (stacked 3) */}
                        <div className="flex flex-col gap-4">

                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-violet-100 flex items-center justify-center flex-shrink-0">
                                    <span className="bi bi-chat-square-text-fill text-violet-700 text-lg" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-slate-500">Total Feedbacks</p>
                                    <p className="text-2xl font-bold text-slate-800 mt-0.5">
                                        {stats.total_feedbacks || 0}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                                    <span className="bi bi-star-fill text-amber-500 text-lg" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-slate-500">Average Rating</p>
                                    <div className="flex items-center gap-2 mt-0.5">
                                        <p className="text-2xl font-bold text-slate-800">
                                            {avg.toFixed(1)}
                                        </p>
                                        <Stars rating={Math.round(avg)} />
                                    </div>
                                </div>
                            </div>

                            <div className={`bg-white border rounded-2xl p-5 shadow-sm flex items-center gap-4 ${sentimentBg}`}>
                                <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${
                                    avg >= 4 ? "bg-emerald-100" : avg >= 3 ? "bg-sky-100" : "bg-red-100"
                                }`}>
                                    <span className={`bi text-lg ${
                                        avg >= 4 ? "bi-emoji-smile-fill text-emerald-600"
                                        : avg >= 3 ? "bi-emoji-neutral-fill text-sky-600"
                                        : "bi-emoji-frown-fill text-red-500"
                                    }`} />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-slate-500">Satisfaction</p>
                                    <p className={`text-xl font-bold mt-0.5 ${sentimentColor}`}>
                                        {sentimentLabel}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Rating distribution */}
                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm lg:col-span-2">
                            <div className="flex items-center gap-2.5 mb-5">
                                <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                                    <span className="bi bi-bar-chart-fill text-amber-500 text-sm" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-slate-800">Rating Distribution</p>
                                    <p className="text-xs text-slate-400">Breakdown by star rating</p>
                                </div>
                            </div>

                            {Object.keys(dist).length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 gap-2">
                                    <span className="bi bi-bar-chart text-4xl text-slate-200" />
                                    <p className="text-sm text-slate-400">No rating data yet</p>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3.5">
                                    {[5, 4, 3, 2, 1].map(star => (
                                        <RatingBar
                                            key={star}
                                            label={String(star)}
                                            count={Number(dist[star] || 0)}
                                            max={distMax}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* FEEDBACK TABLE */}
                    <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                                    <span className="bi bi-chat-left-text-fill text-violet-700 text-sm" />
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-slate-700">Recent Feedback</p>
                                    <p className="text-xs text-slate-400 mt-0.5">
                                        {feedbacks.length} entries
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-100">
                                        {["Student", "Lab", "Rating", "Feedback", "Date"].map(col => (
                                            <th
                                                key={col}
                                                className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider"
                                            >
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {feedbacks.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="py-16 text-center">
                                                <div className="flex flex-col items-center gap-2">
                                                    <span className="bi bi-chat-square text-4xl text-slate-200" />
                                                    <p className="text-sm text-slate-400">No feedback yet</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        feedbacks.map((fb) => (
                                            <tr
                                                key={fb.sit_in_id}
                                                className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                                            >
                                                {/* Student */}
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-8 h-8 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                                                            <span className="text-[11px] font-bold text-violet-700">
                                                                {fb.first_name?.[0]}{fb.last_name?.[0]}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-semibold text-slate-800">
                                                                {fb.first_name} {fb.last_name}
                                                            </p>
                                                            <p className="text-xs text-slate-400">{fb.id_num}</p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Lab */}
                                                <td className="px-5 py-3.5">
                                                    <span className="px-2.5 py-1 rounded-full bg-[#EDE9FB] text-[#4A2C8F] text-xs font-semibold">
                                                        {fb.lab_room}
                                                    </span>
                                                </td>

                                                {/* Rating */}
                                                <td className="px-5 py-3.5">
                                                    <Stars rating={fb.rating} />
                                                    <p className="text-xs text-slate-400 mt-0.5">
                                                        {fb.rating || 0}/5
                                                    </p>
                                                </td>

                                                {/* Feedback */}
                                                <td className="px-5 py-3.5 text-sm text-slate-600 max-w-[300px]">
                                                    {fb.feedback ? (
                                                        <p className="line-clamp-2 leading-relaxed">
                                                            {fb.feedback}
                                                        </p>
                                                    ) : (
                                                        <span className="text-slate-300 italic text-xs">No comment</span>
                                                    )}
                                                </td>

                                                {/* Date */}
                                                <td className="px-5 py-3.5 text-sm text-slate-400">
                                                    {fb.created_at
                                                        ? new Date(fb.created_at + "Z").toLocaleDateString("en-PH", {
                                                            timeZone: "Asia/Manila",
                                                            month: "short",
                                                            day: "numeric",
                                                            year: "numeric",
                                                          })
                                                        : "—"}
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}