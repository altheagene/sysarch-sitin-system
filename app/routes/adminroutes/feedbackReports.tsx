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
                    className={`w-3.5 h-3.5 ${star <= safe ? "text-amber-400" : "text-muted"}`}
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
            <span className="text-xs font-semibold text-muted w-4 text-right flex-shrink-0">
                {label}
            </span>

            <svg className="w-3 h-3 text-amber-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.95-.69l1.07-3.292z" />
            </svg>

            <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-500"
                    style={{ width: `${pct}%` }}
                />
            </div>

            <span className="text-xs text-muted w-6 text-right flex-shrink-0">
                {count}
            </span>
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
    const [labs, setLabs] = useState<any[]>([]);
    const [selectedLab, setSelectedLab] = useState("");
    const [pdfOrientation, setPdfOrientation] = useState("portrait");

    async function fetchReports() {
        setLoading(true);

        try {
            const query = new URLSearchParams();

            if (startDate) query.append("start", startDate);
            if (endDate) query.append("end", endDate);
            if (selectedLab) query.append("lab_id", selectedLab);
            

           const res = await fetch(
                `${SERVER}/api/feedback/reports?${query.toString()}`,
                { credentials: "include" }
            );

            const data = await res.json();

            setFeedbacks(Array.isArray(data.recent_feedback) ? data.recent_feedback : []);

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

    useEffect(() => {
        async function fetchLabs() {
            try {
                const res = await fetch(`${SERVER}/api/laboratories`, {
                    credentials: "include",
                });

                const data = await res.json();
                setLabs(data || []);
            } catch (err) {
                console.error(err);
            }
        }

        fetchLabs();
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
        avg >= 4 ? "text-emerald-500" : avg >= 3 ? "text-sky-500" : "text-red-500";

    const sentimentBg =
        avg >= 4
            ? "bg-emerald-50 border-emerald-200 dark:bg-emerald-950/30 dark:border-emerald-900"
            : avg >= 3
            ? "bg-sky-50 border-sky-200 dark:bg-sky-950/30 dark:border-sky-900"
            : "bg-red-50 border-red-200 dark:bg-red-950/30 dark:border-red-900";

    async function downloadCSV() {
        try {
            const query = new URLSearchParams();

            if (startDate) query.append("start", startDate);
            if (endDate) query.append("end", endDate);
            if (selectedLab) query.append("lab_id", selectedLab);
            const res = await fetch(
                `${SERVER}/api/feedback/reports/download/csv?${query.toString()}`,
                { credentials: "include" }
            );

            if (!res.ok) throw new Error();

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

            if (startDate) query.append("start", startDate);
            if (endDate) query.append("end", endDate);
            if (selectedLab) query.append("lab_id", selectedLab);
            query.append("orientation", pdfOrientation);
            const res = await fetch(
                `${SERVER}/api/feedback/reports/download/pdf?${query.toString()}`,
                { credentials: "include" }
            );

            if (!res.ok) throw new Error();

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
        <div className="main-div dm-font bg-page text-primary">
            <AdminNavbar chosen="feedbacks" />
            <SearchModal show={showModal} close={() => setShowModal(false)} />

            <div className="w-full overflow-y-auto">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <div className="bg-page min-h-[calc(100vh-60px)] p-6">

                    {/* HEADER */}
                    <div className="flex items-start justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-xl font-bold text-primary">
                                Feedback Reports
                            </h1>
                            <p className="text-sm text-muted">
                                Student feedback and laboratory satisfaction analytics
                            </p>
                        </div>

                        <div className="flex gap-2 flex-shrink-0">
                            <button
                                onClick={downloadCSV}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold"
                            >
                                <span className="bi bi-filetype-csv" />
                                CSV
                            </button>
                            
                            <select
                                value={pdfOrientation}
                                onChange={(e) => setPdfOrientation(e.target.value)}
                                className="border border-default bg-page text-primary rounded-xl px-3 py-2 text-sm"
                            >
                                <option value="portrait">Portrait PDF</option>
                                <option value="landscape">Landscape PDF</option>
                            </select>
                            
                            <button
                                onClick={downloadPDF}
                                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold"
                            >
                                <span className="bi bi-filetype-pdf" />
                                PDF
                            </button>
                        </div>
                    </div>

                    {/* FILTERS */}
                    <div className="bg-card border border-default rounded-2xl p-5 mb-6 shadow-sm">
                        <p className="text-xs font-bold text-muted uppercase tracking-wider mb-3">
                            Filter by Date Range
                        </p>

                        <div className="flex flex-wrap gap-3 items-end">

                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-muted">Start Date</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="bg-card border border-default rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-violet-400"
                                />
                            </div>

                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-muted">End Date</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="bg-card border border-default rounded-xl px-3 py-2 text-sm focus:ring-2 focus:ring-violet-400"
                                />
                            </div>

                            <select
                                value={selectedLab}
                                onChange={(e) => setSelectedLab(e.target.value)}
                                className="border border-default bg-page text-primary rounded-xl px-3 py-2 text-sm"
                            >
                                <option value="">All Laboratories</option>

                                {labs.map((lab) => (
                                    <option key={lab.lab_id} value={lab.lab_id}>
                                        {lab.lab_room}
                                    </option>
                                ))}
                            </select>

                            <button
                                onClick={fetchReports}
                                disabled={loading}
                                className="px-5 py-2.5 rounded-xl bg-violet-700 hover:bg-violet-800 text-white text-sm font-semibold disabled:opacity-60"
                            >
                                {loading ? "Loading..." : "Generate"}
                            </button>

                            {(startDate || endDate || selectedLab) &&  (
                                <button
                                    onClick={() => {
                                        setStartDate("");
                                        setEndDate("");
                                        setSelectedLab("");
                                    }}
                                    className="text-xs text-muted hover:text-primary underline"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {/* CONTENT stays SAME LOGIC */}
                    {/* (kept unchanged below except replacing slate colors with theme tokens) */}

                    {/* TOP ROW */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mb-6">

                        {/* STATS */}
                        <div className="flex flex-col gap-4">

                            <div className="bg-card border border-default rounded-2xl p-5 shadow-sm flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-violet-100 dark:bg-violet-950/30 flex items-center justify-center">
                                    <span className="bi bi-chat-square-text-fill text-violet-600" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted">Total Feedbacks</p>
                                    <p className="text-2xl font-bold text-primary">
                                        {stats.total_feedbacks || 0}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-card border border-default rounded-2xl p-5 shadow-sm flex items-center gap-4">
                                <div className="w-11 h-11 rounded-xl bg-amber-100 dark:bg-amber-950/30 flex items-center justify-center">
                                    <span className="bi bi-star-fill text-amber-500" />
                                </div>
                                <div>
                                    <p className="text-xs text-muted">Average Rating</p>
                                    <div className="flex items-center gap-2">
                                        <p className="text-2xl font-bold text-primary">
                                            {avg.toFixed(1)}
                                        </p>
                                        <Stars rating={Math.round(avg)} />
                                    </div>
                                </div>
                            </div>

                            <div className={`bg-card border rounded-2xl p-5 shadow-sm flex items-center gap-4 ${sentimentBg}`}>
                                <div className="w-11 h-11 rounded-xl flex items-center justify-center">
                                    <span className={`bi text-lg ${
                                        avg >= 4 ? "bi-emoji-smile-fill text-emerald-500"
                                        : avg >= 3 ? "bi-emoji-neutral-fill text-sky-500"
                                        : "bi-emoji-frown-fill text-red-500"
                                    }`} />
                                </div>
                                <div>
                                    <p className="text-xs text-muted">Satisfaction</p>
                                    <p className={`text-xl font-bold ${sentimentColor}`}>
                                        {sentimentLabel}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* RATING DISTRIBUTION */}
                        <div className="bg-card border border-default rounded-2xl p-6 shadow-sm lg:col-span-2">
                            <div className="flex items-center gap-2.5 mb-5">
                                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/30 flex items-center justify-center">
                                    <span className="bi bi-bar-chart-fill text-amber-500" />
                                </div>
                                <div>
                                    <p className="font-bold text-primary text-sm">
                                        Rating Distribution
                                    </p>
                                    <p className="text-xs text-muted">
                                        Breakdown by star rating
                                    </p>
                                </div>
                            </div>

                            {Object.keys(dist).length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
                                    <div className="w-14 h-14 rounded-2xl bg-surface flex items-center justify-center">
                                        <span className="bi bi-funnel text-2xl text-muted" />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-primary">
                                            No ratings found
                                        </p>

                                        <p className="text-xs text-muted mt-1">
                                            {startDate || endDate || selectedLab
                                                ? "Try adjusting your filters or selecting another laboratory."
                                                : "No feedback data available yet."}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col gap-3.5">
                                    {[5, 4, 3, 2, 1].map((star) => (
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

                    {/* TABLE */}
                    <div className="bg-card border border-default rounded-2xl shadow-sm overflow-hidden">

                        <div className="px-5 py-4 border-b border-default flex items-center justify-between">
                            <div>
                                <p className="text-sm font-bold text-primary">
                                    Recent Feedback
                                </p>
                                <p className="text-xs text-muted">
                                    {feedbacks.length} entries
                                </p>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-surface">
                                    <tr>
                                        {["Student", "Lab", "Rating", "Feedback", "Date"].map((col) => (
                                            <th
                                                key={col}
                                                className="px-5 py-3 text-left text-xs font-bold text-muted uppercase"
                                            >
                                                {col}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {feedbacks.length === 0 ? (
                                        <tr>
                                        <td colSpan={5} className="py-16">
                                            <div className="flex flex-col items-center justify-center gap-3 text-center">
                                                
                                                <div className="w-16 h-16 rounded-2xl bg-surface flex items-center justify-center">
                                                    <span className={`bi text-2xl ${
                                                        startDate || endDate || selectedLab
                                                            ? "bi-search"
                                                            : "bi-chat-square-text"
                                                    } text-muted`} />
                                                </div>

                                                <div>
                                                    <p className="text-sm font-semibold text-primary">
                                                        {startDate || endDate || selectedLab
                                                            ? "No feedback matches your filters"
                                                            : "No feedback yet"}
                                                    </p>

                                                    <p className="text-xs text-muted mt-1">
                                                        {startDate || endDate || selectedLab
                                                            ? "Try changing the selected date range or laboratory."
                                                            : "Feedback submissions will appear here once students respond."}
                                                    </p>
                                                </div>

                                                {(startDate || endDate || selectedLab) && (
                                                    <button
                                                        onClick={() => {
                                                            setStartDate("");
                                                            setEndDate("");
                                                            setSelectedLab("");
                                                            fetchReports();
                                                        }}
                                                        className="mt-1 px-4 py-2 rounded-xl border border-default bg-card hover:bg-surface text-sm font-medium"
                                                    >
                                                        Clear Filters
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                    ) : (
                                        feedbacks.map((fb) => (
                                            <tr key={fb.sit_in_id} className="border-t border-default hover:bg-surface">
                                                <td className="px-5 py-3.5 text-primary">
                                                    {fb.first_name} {fb.last_name}
                                                </td>
                                                <td className="px-5 py-3.5 text-muted">
                                                    {fb.lab_room}
                                                </td>
                                                <td className="px-5 py-3.5">
                                                    <Stars rating={fb.rating} />
                                                </td>
                                                <td className="px-5 py-3.5 text-muted">
                                                    {fb.feedback || "No comment"}
                                                </td>
                                                <td className="px-5 py-3.5 text-muted">
                                                    {fb.created_at
                                                        ? new Date(fb.created_at + "Z").toLocaleDateString()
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