import { useEffect, useMemo, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import AdminSearchBar from "~/components/adminSearchbar";
import SearchModal from "~/components/searchModal";
import SERVER from "../../config";

// ================= PIE CHART =================

const PIE_COLORS = [
    "#6D28D9", // violet
    "#0EA5E9", // sky
    "#10B981", // emerald
    "#F59E0B", // amber
    "#EF4444", // red
    "#EC4899", // pink
    "#14B8A6", // teal
    "#8B5CF6", // purple-light
];

function PieChart({
    data,
    centerLabel,
}: {
    data: { label: string; value: number }[];
    centerLabel?: string;
}) {
    const total = data.reduce((s, d) => s + d.value, 0);

    const slices = useMemo(() => {
        let startPct = 0;
        return data.map((d, i) => {
            const pct = total === 0 ? 0 : d.value / total;
            const result = {
                pct,
                startPct,
                color: PIE_COLORS[i % PIE_COLORS.length],
                label: d.label,
                value: d.value,
            };
            startPct += pct;
            return result;
        });
    }, [data, total]);

    if (total === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
                <span className="bi bi-pie-chart text-5xl text-slate-200" />
                <p className="text-sm text-slate-400">No data available</p>
            </div>
        );
    }

    const R = 72;
    const STROKE = 30;
    const CX = 100;
    const CY = 100;
    const circumference = 2 * Math.PI * R;

    return (
        <div className="flex flex-col sm:flex-row items-center gap-8">
            {/* SVG donut using stroke-dasharray */}
            <div className="flex-shrink-0">
                <svg viewBox="0 0 200 200" width={190} height={190}>
                    {/* Track */}
                    <circle
                        cx={CX} cy={CY} r={R}
                        fill="none"
                        stroke="#F1F5F9"
                        strokeWidth={STROKE}
                    />

                    {slices.map((s, i) => {
                        const dash = s.pct * circumference;
                        const gap = circumference - dash;
                        // dashoffset rotates: circumference * (1 - startPct) puts start at top
                        const offset = circumference * (1 - s.startPct);

                        return (
                            <circle
                                key={i}
                                cx={CX} cy={CY} r={R}
                                fill="none"
                                stroke={s.color}
                                strokeWidth={STROKE - 2}
                                strokeDasharray={`${dash} ${gap}`}
                                strokeDashoffset={offset}
                                style={{
                                    transform: "rotate(-90deg)",
                                    transformOrigin: `${CX}px ${CY}px`,
                                    transition: "stroke-dasharray 0.5s ease",
                                }}
                            />
                        );
                    })}

                    {/* Separator lines between slices */}
                    {slices.map((s, i) => {
                        const angleDeg = s.startPct * 360 - 90;
                        const rad = (angleDeg * Math.PI) / 180;
                        const inner = R - STROKE / 2;
                        const outer = R + STROKE / 2;
                        return (
                            <line
                                key={i}
                                x1={CX + inner * Math.cos(rad)}
                                y1={CY + inner * Math.sin(rad)}
                                x2={CX + outer * Math.cos(rad)}
                                y2={CY + outer * Math.sin(rad)}
                                stroke="white"
                                strokeWidth="2.5"
                            />
                        );
                    })}

                    {/* Center */}
                    <text
                        x={CX} y={CY - 7}
                        textAnchor="middle"
                        fill="#1e293b"
                        style={{ fontSize: 26, fontWeight: 800, fontFamily: "inherit" }}
                    >
                        {total}
                    </text>
                    <text
                        x={CX} y={CY + 11}
                        textAnchor="middle"
                        fill="#94a3b8"
                        style={{ fontSize: 8, fontWeight: 600, fontFamily: "inherit", letterSpacing: 1.5 }}
                    >
                        {(centerLabel ?? "TOTAL").toUpperCase()}
                    </text>
                </svg>
            </div>

            {/* Legend */}
            <div className="flex flex-col gap-3 flex-1 min-w-0 w-full">
                {slices.map((s, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <span
                            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                            style={{ background: s.color }}
                        />
                        <p className="text-xs text-slate-600 flex-1 truncate font-medium">
                            {s.label}
                        </p>
                        <span className="text-xs font-bold text-slate-800 flex-shrink-0">
                            {s.value}
                        </span>
                        <span className="text-[11px] text-slate-400 w-10 text-right flex-shrink-0">
                            {(s.pct * 100).toFixed(1)}%
                        </span>
                    </div>
                ))}
            </div>
        </div>
    );
}

// ================= STAT CARD =================

function StatCard({
    label,
    value,
    icon,
    iconBg,
    iconColor,
    valueColor,
}: {
    label: string;
    value: number | string;
    icon: string;
    iconBg: string;
    iconColor: string;
    valueColor: string;
}) {
    return (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${iconBg}`}>
                <span className={`bi ${icon} text-lg ${iconColor}`} />
            </div>
            <div>
                <p className="text-xs font-medium text-slate-500 mb-0.5">{label}</p>
                <p className={`text-2xl font-bold ${valueColor}`}>{value ?? 0}</p>
            </div>
        </div>
    );
}

// ================= MAIN =================

export default function Reports() {
    const [showModal, setShowModal] = useState(false);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(false);
    const [pdfOrientation, setPdfOrientation] = useState("landscape");

async function downloadCSV() {
    try {

        const query = new URLSearchParams();

        if (startDate) query.append("start", startDate);
        if (endDate) query.append("end", endDate);

        const res = await fetch(
            `${SERVER}/api/reports/download/csv?${query.toString()}`,
            {
                method: "GET",
                credentials: "include",
            }
        );

        if (!res.ok) throw new Error("CSV download failed");

        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;
        a.download = "sitin_report.csv";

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

        query.append("orientation", pdfOrientation);

        const res = await fetch(
            `${SERVER}/api/reports/download/pdf?${query.toString()}`,
            {
                method: "GET",
                credentials: "include",
            }
        );

        if (!res.ok) throw new Error("PDF download failed");

        const blob = await res.blob();

        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");

        a.href = url;
        a.download = "sitin_report.pdf";

        document.body.appendChild(a);

        a.click();
        a.remove();

        window.URL.revokeObjectURL(url);

    } catch (err) {

        console.error(err);
        alert("Failed to download PDF");
    }
}
    async function fetchReports() {
        setLoading(true);
        try {
            const query = new URLSearchParams({ start: startDate, end: endDate });
            const res = await fetch(`${SERVER}/api/reports/summary?${query}`, {
                credentials: "include",
            });
            const data = await res.json();
            setStats(data);
        } catch (err) {
            console.log(err);
        }
        setLoading(false);
    }

    useEffect(() => {
        fetchReports();
    }, []);

    const labPieData = useMemo(
        () => (stats?.lab_usage ?? []).map((l: any) => ({ label: l.lab_room, value: l.total })),
        [stats]
    );

    const statusPieData = useMemo(
        () => (stats?.status_distribution ?? []).map((s: any) => ({ label: s.status, value: s.total })),
        [stats]
    );

    return (
        <div className="main-div dm-font">
            <AdminNavbar chosen="reports" />
            <SearchModal show={showModal} close={() => setShowModal(false)} />

            <div className="w-full overflow-y-auto">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <div className="bg-[#F4F3FF] min-h-[calc(100vh-60px)] p-6">

                    {/* HEADER */}
                    <div className="flex items-start justify-between mb-6 gap-4">
                        <div>
                            <h1 className="text-xl font-bold text-slate-800 tracking-tight">
                                Sit-In Reports
                            </h1>
                            <p className="text-sm text-slate-500 mt-0.5">
                                Analytics, trends, and downloadable reports
                            </p>
                        </div>
                      <div className="flex gap-2 flex-shrink-0 items-center">

    <button
        onClick={downloadCSV}
        className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition"
    >
        <span className="bi bi-filetype-csv text-base" />
        CSV
    </button>

    <select
        value={pdfOrientation}
        onChange={(e) => setPdfOrientation(e.target.value)}
        className="px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-violet-400"
    >
        <option value="landscape">Landscape</option>
        <option value="portrait">Portrait</option>
    </select>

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
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-slate-500">Start Date</label>
                                <input
                                    type="date"
                                    value={startDate}
                                    onChange={(e) => setStartDate(e.target.value)}
                                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-medium text-slate-500">End Date</label>
                                <input
                                    type="date"
                                    value={endDate}
                                    onChange={(e) => setEndDate(e.target.value)}
                                    className="border border-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                                />
                            </div>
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
                            {(startDate || endDate) && (
                                <button
                                    onClick={() => { setStartDate(""); setEndDate(""); }}
                                    className="text-xs text-slate-400 hover:text-slate-600 underline"
                                >
                                    Clear
                                </button>
                            )}
                        </div>
                    </div>

                    {/* STAT CARDS */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <StatCard
                            label="Total Sit-Ins"
                            value={stats?.total_sitins ?? 0}
                            icon="bi-people-fill"
                            iconBg="bg-violet-100"
                            iconColor="text-violet-700"
                            valueColor="text-slate-800"
                        />
                        <StatCard
                            label="Active Sessions"
                            value={stats?.active_sessions ?? 0}
                            icon="bi-circle-fill"
                            iconBg="bg-emerald-100"
                            iconColor="text-emerald-600"
                            valueColor="text-emerald-600"
                        />
                        <StatCard
                            label="Completed"
                            value={stats?.ended_sessions ?? 0}
                            icon="bi-check-circle-fill"
                            iconBg="bg-sky-100"
                            iconColor="text-sky-600"
                            valueColor="text-sky-600"
                        />
                        <StatCard
                            label="Unique Students"
                            value={stats?.unique_students ?? 0}
                            icon="bi-person-badge-fill"
                            iconBg="bg-amber-100"
                            iconColor="text-amber-600"
                            valueColor="text-amber-600"
                        />
                    </div>

                    {/* CHARTS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">

                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <div className="flex items-center gap-2.5 mb-5">
                                <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                                    <span className="bi bi-pie-chart-fill text-violet-700 text-sm" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-slate-800">Laboratory Usage</p>
                                    <p className="text-xs text-slate-400">Sit-ins per lab room</p>
                                </div>
                            </div>
                            <PieChart data={labPieData} centerLabel="SIT-INS" />
                        </div>

                        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
                            <div className="flex items-center gap-2.5 mb-5">
                                <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                                    <span className="bi bi-bar-chart-fill text-violet-700 text-sm" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-slate-800">Session Status</p>
                                    <p className="text-xs text-slate-400">Distribution by status</p>
                                </div>
                            </div>
                            <PieChart data={statusPieData} centerLabel="SESSIONS" />
                        </div>

                    </div>

                    {/* RECENT RECORDS */}
                    <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
                        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-violet-100 flex items-center justify-center">
                                    <span className="bi bi-clock-history text-violet-700 text-sm" />
                                </div>
                                <div>
                                    <p className="font-bold text-sm text-slate-800">Recent Sit-In Records</p>
                                    <p className="text-xs text-slate-400">
                                        {stats?.recent_records?.length ?? 0} records
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead>
                                    <tr className="border-b border-slate-100 bg-slate-50">
                                        {["Student", "Lab", "PC", "Purpose", "Status", "Date"].map((h) => (
                                            <th
                                                key={h}
                                                className="px-5 py-3 text-left text-xs font-bold text-slate-500 uppercase tracking-wider"
                                            >
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {stats?.recent_records?.length > 0 ? (
                                        stats.recent_records.map((r: any) => (
                                            <tr
                                                key={r.sit_in_id}
                                                className="border-t border-slate-100 hover:bg-slate-50 transition-colors"
                                            >
                                                <td className="px-5 py-3.5">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-7 h-7 rounded-full bg-violet-100 flex items-center justify-center flex-shrink-0">
                                                            <span className="text-[10px] font-bold text-violet-700">
                                                                {r.first_name?.[0]}{r.last_name?.[0]}
                                                            </span>
                                                        </div>
                                                        <p className="text-sm font-medium text-slate-800">
                                                            {r.first_name} {r.last_name}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-5 py-3.5 text-sm text-slate-600">{r.lab_room}</td>
                                                <td className="px-5 py-3.5 text-sm text-slate-500">PC {r.pc_num}</td>
                                                <td className="px-5 py-3.5 text-sm text-slate-600">{r.purpose}</td>
                                                <td className="px-5 py-3.5">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                        r.status === "Active"
                                                            ? "bg-emerald-100 text-emerald-700"
                                                            : r.status === "Ended"
                                                            ? "bg-sky-100 text-sky-700"
                                                            : "bg-red-100 text-red-600"
                                                    }`}>
                                                        {/* <span className={`w-1.5 h-1.5 rounded-full ${
                                                            r.status === "Active" ? "bg-emerald-500"
                                                            : r.status === "Ended" ? "bg-sky-500"
                                                            : "bg-red-500"
                                                        }`} /> */}
                                                        {r.status}
                                                    </span>
                                                </td>
                                                <td className="px-5 py-3.5 text-sm text-slate-400">
                                                    {new Date(r.created_at).toLocaleDateString("en-US", {
                                                        month: "short", day: "numeric", year: "numeric",
                                                    })}
                                                </td>
                                            </tr>
                                        ))
                                    ) : (
                                        <tr>
                                            <td colSpan={6} className="py-16 text-center">
                                                <div className="flex flex-col items-center gap-2">
                                                    <span className="bi bi-inbox text-4xl text-slate-200" />
                                                    <p className="text-sm text-slate-400">No records found</p>
                                                </div>
                                            </td>
                                        </tr>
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