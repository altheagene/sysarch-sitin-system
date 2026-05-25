import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import SERVER from "../../config";
import AdminSearchBar from "~/components/adminSearchbar";
import SearchModal from "~/components/searchModal";

type Reservation = {
    reservation_id: number;
    student_name?: string;
    account_id: number;
    lab_id: number;
    lab_room?: string;
    pc_num: number;
    time_slot: string;
    reason: string;
    status: string;
    created_at: string;
};

type Lab = {
    lab_id: number;
    lab_room: string;
};

const statusConfig: Record<string, { label: string; dot: string; badge: string; text: string }> = {
    pending:   { label: "Pending",   dot: "bg-amber-400",   badge: "bg-amber-50 border-amber-200",     text: "text-amber-700"   },
    approved:  { label: "Approved",  dot: "bg-emerald-400", badge: "bg-emerald-50 border-emerald-200", text: "text-emerald-700" },
    rejected:  { label: "Rejected",  dot: "bg-red-400",     badge: "bg-red-50 border-red-200",         text: "text-red-700"     },
    completed: { label: "Completed", dot: "bg-sky-400",     badge: "bg-sky-50 border-sky-200",         text: "text-sky-700"     },
    cancelled: {
    label: "Cancelled",
    dot: "bg-slate-400",
    badge: "bg-slate-100 border-slate-200",
    text: "text-slate-600"
},
};

const statusTabs = [
    { value: "pending",   label: "Pending"   },
    { value: "approved",  label: "Approved"  },
    { value: "completed", label: "Completed" },
    { value: "rejected",  label: "Rejected"  },
    { value: "cancelled", label: "Cancelled" },
    { value: "",          label: "All"       },
];

export default function AdminReservations() {
    const [showModal, setShowModal]         = useState(false);
    const [reservations, setReservations]   = useState<Reservation[]>([]);
    const [labs, setLabs]                   = useState<Lab[]>([]);
    const [selectedLab, setSelectedLab]     = useState<string>("");
    const [selectedStatus, setSelectedStatus] = useState("pending");
    const [loading, setLoading]             = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);
    const [search, setSearch] = useState("");

    // ── fetch with filters sent to backend ──────────────────────────────
    async function fetchReservations() {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (selectedStatus) params.set("status", selectedStatus);
            if (selectedLab)    params.set("lab_id", selectedLab);

            const res  = await fetch(`${SERVER}/api/admin/reservations?${params}`, { credentials: "include" });
            const data = await res.json();
            if (data.success) setReservations(data.reservations);
        } finally {
            setLoading(false);
        }
    }

    async function fetchLabs() {
        const res  = await fetch(`${SERVER}/api/laboratories`);
        const data = await res.json();
        setLabs(data);
    }

    const filteredReservations = reservations.filter(r => {
        const keyword = search.toLowerCase();

        return (
            r.student_name?.toLowerCase().includes(keyword) ||
            String(r.account_id).includes(keyword) ||
            r.lab_room?.toLowerCase().includes(keyword) ||
            String(r.pc_num).includes(keyword) ||
            r.reason.toLowerCase().includes(keyword)
        );
    });

    useEffect(() => { fetchLabs(); }, []);
    useEffect(() => { fetchReservations(); }, [selectedLab, selectedStatus]);

    // ── actions ──────────────────────────────────────────────────────────
    async function handleApprove(id: number) {
        setActionLoading(id);
        const res  = await fetch(`${SERVER}/api/admin/reservations/${id}/approve`, { method: "POST", credentials: "include" });
        const data = await res.json();
        if (data.success) fetchReservations();
        setActionLoading(null);
    }

    async function handleReject(id: number) {
        setActionLoading(id);
        const res  = await fetch(`${SERVER}/api/admin/reservations/${id}/reject`, { method: "POST", credentials: "include" });
        const data = await res.json();
        if (data.success) fetchReservations();
        setActionLoading(null);
    }

  async function handleStartSession(id: number) {
    setActionLoading(id);

    const res = await fetch(
        `${SERVER}/api/admin/reservations/${id}/start-session`,
        {
            method: "POST",
            credentials: "include"
        }
    );

    const data = await res.json();

    if (data.success) {
        // 🔥 force immediate UI update (no waiting for filter reload bugs)
        setReservations(prev =>
            prev.map(r =>
                r.reservation_id === id
                    ? { ...r, status: "completed" }
                    : r
            )
        );
    }

    setActionLoading(null);
}

    const pendingCount = reservations.filter(
        r => r.status.toLowerCase() === "pending"
    ).length;

    return (
        <div className="main-div flex min-h-screen bg-slate-50 dm-font">
            <AdminNavbar chosen="reservations" />
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} />}

            <div className="main-div flex flex-col overflow-hidden">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <main className="bg-page flex-1 p-6 overflow-auto">

                    {/* Page title */}
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-xl font-bold text-primary tracking-tight">Reservations</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Review and manage student lab requests</p>
                        </div>
                        {pendingCount > 0 && (
                            <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 text-amber-700 text-sm font-medium px-4 py-2 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse inline-block" />
                                {pendingCount} awaiting review
                            </div>
                        )}
                    </div>
                    <div className="mb-4 flex items-center justify-between">
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search student, lab, PC, reason..."
                            className="w-full max-w-md px-4 py-2 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500"
                        />
                    </div>

                    {/* Filters */}
                    <div className="bg-card border border-default rounded-2xl p-4 mb-5 shadow-sm">
                        <div className="flex flex-wrap gap-4 items-center justify-between">

                            {/* Status tabs */}
                            <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
                                {statusTabs.map(tab => (
                                    <button
                                        key={tab.value}
                                        onClick={() => setSelectedStatus(tab.value)}
                                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition ${
                                            selectedStatus === tab.value
                                                ? "bg-white dark:bg-slate-900 text-primary shadow"
                                                : "text-slate-500 hover:text-primary"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>

                            {/* Lab filter */}
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Lab</span>
                                <div className="flex gap-1.5 flex-wrap">
                                    <button
                                        onClick={() => setSelectedLab("")}
                                        className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                                            selectedLab === ""
                                                ? "bg-slate-800 text-white border-slate-800"
                                                : "bg-white text-secondary border-slate-200 hover:border-slate-300"
                                        }`}
                                    >
                                        All
                                    </button>
                                    {labs.map(lab => (
                                        <button
                                            key={lab.lab_id}
                                            onClick={() => setSelectedLab(String(lab.lab_id))}
                                            className={`px-3 py-1.5 rounded-lg text-sm font-medium border transition-all ${
                                                selectedLab === String(lab.lab_id)
                                                    ? "bg-violet-700 text-white border-violet-700"
                                                    : "bg-white text-secondary border-slate-200 hover:border-slate-300"
                                            }`}
                                        >
                                            {lab.lab_room}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Table */}
                    <div className="bg-card border border-default rounded-2xl shadow-sm overflow-hidden">

                        <div className="grid grid-cols-12 px-6 py-3 bg-surface border-b border-default text-xs font-semibold text-slate-500 uppercase tracking-wider">
                            <div className="col-span-2">Student</div>
                            <div className="col-span-1">Lab</div>
                            <div className="col-span-1">PC</div>
                            <div className="col-span-2">Time Slot</div>
                            <div className="col-span-3">Reason</div>
                            <div className="col-span-1">Status</div>
                            <div className="col-span-2 text-right">Actions</div>
                        </div>

                        {loading ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-3">
                                <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
                                <p className="text-sm text-slate-400">Loading reservations…</p>
                            </div>
                        ) : reservations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-20 gap-2">
                                <div className="text-4xl"></div>
                                <p className="text-sm font-medium text-secondary">No reservations found</p>
                                <p className="text-xs text-slate-400">Try adjusting the filters above</p>
                            </div>
                        ) : (
                            filteredReservations.map((r, i) => {
                                const normalizedStatus = r.status.toLowerCase();

                                const sc =
                                    statusConfig[normalizedStatus] ??
                                    {
                                        label: r.status,
                                        dot: "bg-slate-400",
                                        badge: "bg-slate-100 border-slate-200",
                                        text: "text-slate-600"
                                    };
                                const isLast = i === reservations.length - 1;

                                return (
                                    <div
                                        key={r.reservation_id}
                                        className={`grid grid-cols-12 px-6 py-4 items-center hover-surface transition-colors duration-100 ${!isLast ? "border-b border-default" : ""}`}
                                    >
                                        {/* Student */}
                                        <div className="col-span-2 flex items-center gap-2.5">
                                            <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                                                {(r.student_name || `U${r.account_id}`).charAt(0).toUpperCase()}
                                            </div>
                                            <span className="text-sm font-medium text-primary truncate">
                                                {r.student_name || `User #${r.account_id}`}
                                            </span>
                                        </div>

                                        {/* Lab */}
                                        <div className="col-span-1 text-sm text-secondary">
                                            {r.lab_room || `Lab ${r.lab_id}`}
                                        </div>

                                        {/* PC */}
                                        <div className="col-span-1">
                                            
                                            <span className="text-xs font-semibold bg-slate-100 text-secondary px-2 py-1 rounded-md">
                                                PC {r.pc_num}
                                            </span>
                                        </div>

                                        {/* Time */}
                                        <div className="col-span-2 text-sm text-secondary">{r.time_slot}</div>

                                        {/* Reason */}
                                        <div className="col-span-3 text-sm text-slate-500 truncate pr-4">{r.reason}</div>

                                        {/* Status badge */}
                                        <div className="col-span-1">
                                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${sc.badge} ${sc.text}`}>
                                                <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`} />
                                                {sc.label}
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        <div className="col-span-2 flex gap-2 justify-end">

                                            {normalizedStatus === "pending" && (
                                                <>
                                                    <button
                                                        onClick={() => handleApprove(r.reservation_id)}
                                                        disabled={actionLoading === r.reservation_id}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold rounded-lg transition"
                                                    >
                                                        {actionLoading === r.reservation_id
                                                            ? <span className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                                                            : "✓"
                                                        }
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleReject(r.reservation_id)}
                                                        disabled={actionLoading === r.reservation_id}
                                                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white hover:bg-red-50 border border-slate-200 hover:border-red-300 text-secondary hover:text-red-600 text-xs font-semibold rounded-lg transition"
                                                    >
                                                        ✕ Reject
                                                    </button>
                                                </>
                                            )}

                                            {/* Only approved (not completed) shows Start Session */}
                                            {normalizedStatus === "approved" && (
                                                <button
                                                    onClick={() => handleStartSession(r.reservation_id)}
                                                    disabled={actionLoading === r.reservation_id}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-sky-100 hover:bg-sky-200 disabled:opacity-50 text-sky-700 text-xs font-semibold rounded-lg transition"
                                                >
                                                    {actionLoading === r.reservation_id
                                                        ? <span className="w-3 h-3 border border-sky-700 border-t-transparent rounded-full animate-spin" />
                                                        : "▶"
                                                    }
                                                    Start Session
                                                </button>
                                            )}

                                            {/* Completed / Rejected — no actions */}
                                            {(normalizedStatus === "completed" || normalizedStatus === "rejected" || normalizedStatus === "cancelled") && (
                                                <span className="text-xs text-slate-300 dark:text-slate-600 italic">—</span>
                                            )}

                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {!loading && reservations.length > 0 && (
                        <p className="text-xs text-slate-400 mt-3 text-right">
                            Showing {reservations.length} reservation{reservations.length !== 1 ? "s" : ""}
                        </p>
                    )}

                </main>
            </div>
        </div>
    );
}