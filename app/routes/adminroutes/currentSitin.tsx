import AdminNavbar from "~/components/adminNavbar"
import SearchModal from "~/components/searchModal"
import AdminSearchBar from "~/components/adminSearchbar";
import { useState, useEffect } from "react";
import SERVER from "../../config";

type SitIn = {
    lab_id: number,
    sit_in_id: number;
    first_name: string;
    middle_name: string;
    last_name: string;
    id_num: string;
    purpose: string;
    lab_room: string;
    remaining_sessions: number;
    status: string;
    time_in?: string;
    pc_num?: number;
};

export default function CurrentSitIn() {
    const [showModal, setShowModal] = useState(false);
    const [sitIns, setSitIns] = useState<SitIn[]>([]);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<number | null>(null);

    useEffect(() => {
        fetchSitIns();
    }, []);

    async function fetchSitIns() {
        setLoading(true);
        try {
            const res = await fetch(`${SERVER}/api/getsitins`, {
                credentials: 'include'
            });
            const data = await res.json();
            setSitIns(data.sit_ins || []);
        } catch (err) {
            console.error(err);
            setSitIns([]);
        } finally {
            setLoading(false);
        }
    }

    async function handleEndSitIn(sitInId: number, idNum: string) {
        setActionLoading(sitInId);
        try {
            const res = await fetch(`${SERVER}/api/endsitin/${sitInId}`, {
                method: "PUT",
                credentials: 'include',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_num: idNum })
            });

            const data = await res.json();

            if (res.ok) {
                alert("Sit-In ended successfully!");
                setSitIns(prev => prev.filter(s => s.sit_in_id !== sitInId));
            } else {
                alert("Error: " + data.message);
            }
        } catch (err) {
            alert("Error connecting to server");
        } finally {
            setActionLoading(null);
        }
    }

    // Filter sit-ins based on search
    const filteredSitIns = sitIns.filter(sit => 
        `${sit.first_name} ${sit.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sit.id_num.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
        sit.lab_room?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const displayedSitIns = filteredSitIns.slice(0, rowsPerPage);
    const activeCount = sitIns.filter(s => s.status === "Active").length;

    return (
        <div className="main-div min-h-screen bg-page dm-font text-primary">
            <AdminNavbar chosen="sit-in" />
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} />}

            <div className="w-full flex flex-col overflow-auto">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <main className="flex-1 p-6 overflow-auto">
                    {/* Page Header */}
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-xl font-bold text-primary tracking-tight">Current Sit-In</h1>
                            <p className="text-sm text-secondarymt-0.5">Monitor and manage active laboratory sessions</p>
                        </div>
                        {activeCount > 0 && (
                            <div className="flex items-center gap-2 bg-soft border border-default text-primary text-sm font-medium px-4 py-2 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse inline-block" />
                                {activeCount} active session{activeCount !== 1 ? "s" : ""}
                            </div>
                        )}
                            <button
                            onClick={() => setShowModal(true)}
className="flex items-center gap-2 px-4 py-2.5 bg-violet-100 text-violet-700 hover:bg-violet-200 text-sm font-semibold rounded-xl transition"                  >
                            
                            <span className="bi bi-plus-lg" />
                            Log Sit-In
                            </button>
                        </div>

                    {/* Search Bar */}
                    <div className="mb-5">
                        <div className="relative max-w-md">
                            <svg className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <circle cx="11" cy="11" r="8" />
                                <line x1="21" y1="21" x2="16.65" y2="16.65" />
                            </svg>
                            <input
                                type="text"
                                placeholder="Search by name, ID, or lab..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full max-w-md py-2.5 pl-10 pr-4 border border-default rounded-xl bg-surface text-sm focus:border-violet-500 focus:ring-2 focus:ring-violet-100 outline-none transition-all"
                            />
                        </div>
                    </div>

                    {/* Table Card */}
                    <div className="bg-card border border-default rounded-2xl shadow-sm overflow-hidden">
                        {/* Table Header with Rows Per Page */}
                        {/* <div className="flex justify-between items-center px-6 py-3 bg-card border-b border-default">
                            <p className="text-sm font-semibold text-secondary">Active Sessions</p>
                            <div className="flex items-center gap-2 text-sm ">
                                <label className="text-slate-500">Rows per page:</label>
                                <select
                                    value={rowsPerPage}
                                    onChange={(e) => setRowsPerPage(Number(e.target.value))}
                                    className="border border-default rounded-lg px-2 py-1 text-sm bg-surface focus:outline-none focus:border-violet-500"
                                >
                                    <option value={10}>10</option>
                                    <option value={25}>25</option>
                                    <option value={50}>50</option>
                                </select>
                            </div>
                        </div> */}

                        {/* Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-surface border-b border-default">
                                    <tr className="text-left">
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sit-In ID</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Student ID</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Purpose</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Lab/Room</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">PC #</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Sessions Left</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                                        <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={9} className="text-center py-12">
                                                <div className="flex flex-col items-center gap-3">
                                                    <div className="w-8 h-8 border-2 border-violet-600 border-t-transparent rounded-full animate-spin" />
                                                    <p className="text-sm text-slate-400">Loading sit-in records...</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : displayedSitIns.length === 0 ? (
                                        <tr>
                                            <td colSpan={9} className="text-center py-12">
                                                <div className="flex flex-col items-center gap-2">
                                                    <div className="text-4xl"><span className="bi bi-chair"></span></div>
                                                    <p className="text-sm font-medium text-slate-600">No active sit-ins found</p>
                                                    <p className="text-xs text-slate-400">Click "Log Sit-In" to start a new session</p>
                                                </div>
                                            </td>
                                        </tr>
                                    ) : (
                                        displayedSitIns.map((sit, idx) => (
                                            <tr key={sit.sit_in_id} className={`border-b border-slate-100 hover:bg-slate-50 transition-colors ${idx === displayedSitIns.length - 1 ? "border-b-0" : ""}`}>
                                                <td className="px-6 py-4">
                                                    <span className="text-xs font-mono text-slate-500 bg-slate-100 px-2 py-1 rounded-md">
                                                        #{sit.sit_in_id}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2.5">
                                                        <div className="w-8 h-8 rounded-full bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                                                            {sit.first_name?.charAt(0)}{sit.last_name?.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <div className="text-sm font-medium text-slate-800">
                                                                {sit.first_name} {sit.middle_name ? sit.middle_name.charAt(0) + ". " : ""}{sit.last_name}
                                                            </div>
                                                            
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-mono text-slate-600">{sit.id_num}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm text-slate-600 max-w-xs truncate block">{sit.purpose}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-blue-700">
                                                        <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                            <rect x="3" y="3" width="18" height="18" rx="2" />
                                                            <path d="M3 9h18" />
                                                        </svg>
                                                        {sit.lab_room || `Lab ${sit.lab_id}`}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="text-sm font-semibold text-slate-700">PC {sit.pc_num || "—"}</span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold ${
                                                        sit.remaining_sessions > 5 
                                                            ? "bg-emerald-50 text-emerald-700" 
                                                            : sit.remaining_sessions > 0 
                                                                ? "bg-amber-50 text-amber-700"
                                                                : "bg-red-50 text-red-700"
                                                    }`}>
                                                        {sit.remaining_sessions} session{sit.remaining_sessions !== 1 ? "s" : ""}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                                        {sit.status || "Active"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => handleEndSitIn(sit.sit_in_id, sit.id_num)}
                                                        disabled={actionLoading === sit.sit_in_id}
                                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 hover:bg-red-100 border border-red-200 text-red-600 hover:text-red-700 text-xs font-semibold rounded-lg transition-all duration-150 disabled:opacity-50"
                                                    >
                                                        {actionLoading === sit.sit_in_id ? (
                                                            <span className="w-3 h-3 border border-red-600 border-t-transparent rounded-full animate-spin" />
                                                        ) : (
                                                            <svg className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                                                <circle cx="12" cy="12" r="10" />
                                                                <line x1="15" y1="9" x2="9" y2="15" />
                                                                <line x1="9" y1="9" x2="15" y2="15" />
                                                            </svg>
                                                        )}
                                                        End
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>

                        {/* Footer Stats */}
                        {!loading && filteredSitIns.length > 0 && (
                            <div className="px-6 py-3 bg-slate-50 border-t border-slate-200">
                                <p className="text-xs text-slate-400">
                                    Showing {displayedSitIns.length} of {filteredSitIns.length} active session{filteredSitIns.length !== 1 ? "s" : ""}
                                    {searchTerm && ` (filtered from ${sitIns.length} total)`}
                                </p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
}