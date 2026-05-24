import { useEffect, useMemo, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import AdminSearchBar from "~/components/adminSearchbar";
import SearchModal from "~/components/searchModal";
import SERVER from "../../config";

// ================= PIE CHART =================

const PIE_COLORS = [
    "#6D28D9",
    "#0EA5E9",
    "#10B981",
    "#F59E0B",
    "#EF4444",
    "#EC4899",
    "#14B8A6",
    "#8B5CF6",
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
                <span className="bi bi-pie-chart text-5xl text-slate-600 dark:text-slate-600" />
                <p className="text-sm text-secondary">No data available</p>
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
            <svg viewBox="0 0 200 200" width={190} height={190}>
                <circle
                    cx={CX}
                    cy={CY}
                    r={R}
                    fill="none"
                    stroke="var(--border-default)"
                    strokeWidth={STROKE}
                />

                {slices.map((s, i) => {
                    const dash = s.pct * circumference;
                    const gap = circumference - dash;
                    const offset = circumference * (1 - s.startPct);

                    return (
                        <circle
                            key={i}
                            cx={CX}
                            cy={CY}
                            r={R}
                            fill="none"
                            stroke={s.color}
                            strokeWidth={STROKE - 2}
                            strokeDasharray={`${dash} ${gap}`}
                            strokeDashoffset={offset}
                            style={{
                                transform: "rotate(-90deg)",
                                transformOrigin: `${CX}px ${CY}px`,
                            }}
                        />
                    );
                })}

                <text
                    x={CX}
                    y={CY - 7}
                    textAnchor="middle"
                    fill="currentColor"
                    className="text-primary"
                    style={{ fontSize: 26, fontWeight: 800 }}
                >
                    {total}
                </text>

                <text
                    x={CX}
                    y={CY + 11}
                    textAnchor="middle"
                    fill="currentColor"
                    className="text-secondary"
                    style={{ fontSize: 8, fontWeight: 600, letterSpacing: 1.5 }}
                >
                    {(centerLabel ?? "TOTAL").toUpperCase()}
                </text>
            </svg>

            <div className="flex flex-col gap-3 flex-1 w-full">
                {slices.map((s, i) => (
                    <div key={i} className="flex items-center gap-3">
                        <span
                            className="w-2.5 h-2.5 rounded-full"
                            style={{ background: s.color }}
                        />
                        <p className="text-xs text-secondary flex-1 truncate">
                            {s.label}
                        </p>
                        <span className="text-xs font-bold text-primary">
                            {s.value}
                        </span>
                        <span className="text-[11px] text-secondary w-10 text-right">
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
}: any) {
    return (
        <div className="bg-card border border-default rounded-2xl p-5 shadow-sm flex items-center gap-4">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${iconBg}`}>
                <span className={`bi ${icon} text-lg ${iconColor}`} />
            </div>
            <div>
                <p className="text-xs font-medium text-secondary mb-0.5">{label}</p>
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
    const [labs, setLabs] = useState<any[]>([]);
    const [selectedLab, setSelectedLab] = useState("");

    async function downloadCSV() {
        try {
           const query = new URLSearchParams();

            if (selectedLab) query.append("lab_id", selectedLab);
            if (startDate) query.append("start", startDate);
            if (endDate) query.append("end", endDate);

            const res = await fetch(`${SERVER}/api/reports/download/csv?${query.toString()}`, {
                credentials: "include",
            });

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = "sitin_report.csv";
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (err) {
            console.error(err);
            alert("Failed to download CSV");
        }
    }

    async function downloadPDF() {
        try {
            const query = new URLSearchParams();

            if (selectedLab) query.append("lab_id", selectedLab);
            if (startDate) query.append("start", startDate);
            if (endDate) query.append("end", endDate);
            query.append("orientation", pdfOrientation);

            const res = await fetch(`${SERVER}/api/reports/download/pdf?${query.toString()}`, {
                credentials: "include",
            });

            const blob = await res.blob();
            const url = window.URL.createObjectURL(blob);

            const a = document.createElement("a");
            a.href = url;
            a.download = "sitin_report.pdf";
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (err) {
            console.error(err);
            alert("Failed to download PDF");
        }
    }

    async function fetchReports() {
        setLoading(true);
        try {
           const query = new URLSearchParams();

            if (startDate) query.append("start", startDate);
            if (endDate) query.append("end", endDate);
            if (selectedLab) query.append("lab_id", selectedLab);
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

        useEffect(() => {
        async function fetchLabs() {
            try {
                const res = await fetch(`${SERVER}/api/laboratories`);
                const data = await res.json();
                setLabs(data);
            } catch (err) {
                console.log(err);
            }
        }

        fetchLabs();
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
        <div className="main-div dm-font bg-page min-h-screen flex">
            <AdminNavbar chosen="reports" />
            <SearchModal show={showModal} close={() => setShowModal(false)} />

            <div className="w-full overflow-y-auto">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <div className="bg-page min-h-[calc(100vh-60px)] p-6">

                    {/* HEADER */}
                    <div className="flex items-start justify-between mb-6 gap-4">
                        <div>
                            <h1 className="text-xl font-bold text-primary">
                                Sit-In Reports
                            </h1>
                            <p className="text-sm text-secondary">
                                Analytics, trends, and downloadable reports
                            </p>
                        </div>

                        <div className="flex gap-2 items-center">
                            <button className="px-4 py-2 rounded-xl bg-emerald-600 text-white text-sm font-semibold"
                                onClick={downloadCSV}>
                                CSV
                            </button>

                            <select
                                value={pdfOrientation}
                                onChange={(e) => setPdfOrientation(e.target.value)}
                                className="px-3 py-2 rounded-xl border border-default bg-card text-sm text-primary"
                            >
                                <option value="landscape">Landscape</option>
                                <option value="portrait">Portrait</option>
                            </select>

                            <button className="px-4 py-2 rounded-xl bg-red-500 text-white text-sm font-semibold"
                                onClick={downloadPDF}>
                                PDF
                            </button>
                        </div>
                    </div>

                    {/* FILTERS */}
                    <div className="bg-card border border-default rounded-2xl p-5 mb-6">
                        <p className="text-xs font-bold text-secondary uppercase mb-3">
                            Filter by Date Range
                        </p>

                        <div className="flex flex-wrap gap-3 items-end">
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="border border-default bg-page text-primary rounded-xl px-3 py-2 text-sm"
                            />

                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="border border-default bg-page text-primary rounded-xl px-3 py-2 text-sm"
                            />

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
                                className="px-5 py-2.5 rounded-xl bg-violet-700 text-white text-sm font-semibold"
                            >
                                Generate
                            </button>
                        </div>
                    </div>

                    {/* STAT CARDS */}
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                        <StatCard label="Total Sit-Ins" value={stats?.total_sitins ?? 0} icon="bi-people-fill" iconBg="bg-violet-100" iconColor="text-violet-700" valueColor="text-primary" />
                        <StatCard label="Active Sessions" value={stats?.active_sessions ?? 0} icon="bi-circle-fill" iconBg="bg-emerald-100" iconColor="text-emerald-600" valueColor="text-primary" />
                        <StatCard label="Completed" value={stats?.ended_sessions ?? 0} icon="bi-check-circle-fill" iconBg="bg-sky-100" iconColor="text-sky-600" valueColor="text-primary" />
                        <StatCard label="Unique Students" value={stats?.unique_students ?? 0} icon="bi-person-badge-fill" iconBg="bg-amber-100" iconColor="text-amber-600" valueColor="text-primary" />
                    </div>

                    {/* CHARTS */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">

                        <div className="bg-card border border-default rounded-2xl p-6">
                            <p className="text-sm font-bold text-primary mb-2">
                                Laboratory Usage
                            </p>
                            <p className="text-xs text-secondary mb-5">
                                Sit-ins per lab room
                            </p>
                            <PieChart data={labPieData} centerLabel="SIT-INS" />
                        </div>

                        <div className="bg-card border border-default rounded-2xl p-6">
                            <p className="text-sm font-bold text-primary mb-2">
                                Session Status
                            </p>
                            <p className="text-xs text-secondary mb-5">
                                Distribution by status
                            </p>
                            <PieChart data={statusPieData} centerLabel="SESSIONS" />
                        </div>

                    </div>

                    {/* RECENT */}
                    <div className="bg-card border border-default rounded-2xl overflow-hidden">
                        <div className="px-6 py-4 border-b border-default flex justify-between">
                            <p className="font-bold text-primary">Recent Sit-In Records</p>
                        </div>

                        <table className="w-full">
                            <thead className="bg-surface">
                                <tr>
                                    {["Student", "Lab", "PC", "Purpose", "Status", "Date"].map((h) => (
                                        <th key={h} className="px-5 py-3 text-xs text-secondary uppercase text-left">
                                            {h}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {stats?.recent_records?.length > 0 ? (
                                    stats.recent_records.map((r: any) => (
                                        <tr key={r.sit_in_id} className="border-t border-default hover:bg-surface">
                                            <td className="px-5 py-3 text-primary">
                                                {r.first_name} {r.last_name}
                                            </td>
                                            <td className="px-5 py-3 text-secondary">{r.lab_room}</td>
                                            <td className="px-5 py-3 text-secondary">PC {r.pc_num}</td>
                                            <td className="px-5 py-3 text-secondary">{r.purpose}</td>
                                            <td className="px-5 py-3">
                                                <span className="text-xs px-2 py-1 rounded-full bg-surface text-primary">
                                                    {r.status}
                                                </span>
                                            </td>
                                            <td className="px-5 py-3 text-secondary">
                                                {new Date(r.created_at).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={6} className="text-center py-16 text-secondary">
                                            No records found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                </div>
            </div>
        </div>
    );
}