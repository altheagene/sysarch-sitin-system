import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import AdminSearchBar from "~/components/adminSearchbar";
import SearchModal from "~/components/searchModal";
import SERVER from "../../config";

type Software = {
    software_id: number;
    name: string;
    version: string;
    publisher: string;
};

type Lab = {
    lab_id: number;
    lab_room: string;
};

type PC = {
    pc_id: number;
    pc_num: number;
    status: string;
    lab_id: number;
};

type Tab = "pcs" | "software";

export default function SoftwareManagement() {

    const [showModal, setShowModal] = useState(false);

    const [activeTab, setActiveTab] = useState<Tab>("pcs");

    const [labs, setLabs] = useState<Lab[]>([]);
    const [selectedLab, setSelectedLab] = useState<number | null>(null);

    const [pcs, setPcs] = useState<PC[]>([]);
    const [pcLoading, setPcLoading] = useState(false);

    const [softwareList, setSoftwareList] = useState<Software[]>([]);

    const [name, setName] = useState("");
    const [version, setVersion] = useState("");
    const [publisher, setPublisher] = useState("");

    const [adding, setAdding] = useState(false);

    const [selectedPCs, setSelectedPCs] = useState<number[]>([]);
    const [bulkUpdating, setBulkUpdating] = useState(false);

    const [editingSoftware, setEditingSoftware] = useState<number | null>(null);

    const [editName, setEditName] = useState("");
    const [editVersion, setEditVersion] = useState("");
    const [editPublisher, setEditPublisher] = useState("");

    const [updatingSoftware, setUpdatingSoftware] = useState<number | null>(null);

    // ================= EDIT SOFTWARE =================

function startEditSoftware(software: Software) {
    setEditingSoftware(software.software_id);

    setEditName(software.name || "");
    setEditVersion(software.version || "");
    setEditPublisher(software.publisher || "");
}

function cancelEditSoftware() {
    setEditingSoftware(null);

    setEditName("");
    setEditVersion("");
    setEditPublisher("");
}

// ================= UPDATE SOFTWARE =================

async function updateSoftware(software_id: number) {

    if (!editName.trim()) return;

    setUpdatingSoftware(software_id);

    try {

        const res = await fetch(
            `${SERVER}/api/software/${software_id}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name: editName,
                    version: editVersion,
                    publisher: editPublisher
                })
            }
        );

        const data = await res.json();

        if (data.success) {

            setSoftwareList(prev =>
                prev.map(software =>
                    software.software_id === software_id
                        ? {
                            ...software,
                            name: editName,
                            version: editVersion,
                            publisher: editPublisher
                        }
                        : software
                )
            );

            cancelEditSoftware();
        }

    } catch (err) {
        console.log(err);
    }

    setUpdatingSoftware(null);
}
    // ================= FETCH LABS =================

    useEffect(() => {
        async function fetchLabs() {
            const res = await fetch(`${SERVER}/api/laboratories`);
            const data = await res.json();
            setLabs(data);
            if (data.length > 0) {
                setSelectedLab(data[0].lab_id);
            }
        }
        fetchLabs();
    }, []);

    // ================= FETCH PCS =================

    useEffect(() => {
        if (!selectedLab) return;

        async function fetchPcs() {
            setPcLoading(true);
            try {
                const res = await fetch(`${SERVER}/api/pcs/${selectedLab}`);
                const data = await res.json();
                setPcs(data.pcs || []);
            } catch (err) {
                console.log(err);
            }
            setPcLoading(false);
        }

        fetchPcs();
    }, [selectedLab]);

    // ================= FETCH SOFTWARE =================

    useEffect(() => {
        if (!selectedLab) return;

        async function fetchSoftware() {
            const res = await fetch(`${SERVER}/api/software/${selectedLab}`);
            const data = await res.json();
            setSoftwareList(data.software || []);
        }

        fetchSoftware();
    }, [selectedLab]);

    // ================= ADD SOFTWARE =================

    async function addSoftware() {
        if (!name.trim() || !selectedLab) return;
        setAdding(true);
        try {
            const res = await fetch(`${SERVER}/api/software/${selectedLab}`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, version, publisher }),
            });
            const data = await res.json();
            if (data.success) {
                setName("");
                setVersion("");
                setPublisher("");
                setSoftwareList(prev => [...prev, data.software]);
            }
        } catch (err) {
            console.log(err);
        }
        setAdding(false);
    }

    // ================= DELETE SOFTWARE =================

    async function deleteSoftware(software_id: number) {
        const confirmed = confirm("Delete this software?");
        if (!confirmed) return;
        try {
            const res = await fetch(`${SERVER}/api/software/${software_id}`, {
                method: "DELETE",
            });
            const data = await res.json();
            if (data.success) {
                setSoftwareList(prev =>
                    prev.filter(s => s.software_id !== software_id)
                );
            }
        } catch (err) {
            console.log(err);
        }
    }

    // ================= UPDATE PC STATUS =================

    async function updatePcStatus(pc_id: number, status: string) {
        try {
            const res = await fetch(`${SERVER}/api/pcs/${pc_id}/${status}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
            });
            const data = await res.json();
            if (data.success) {
                setPcs(prev =>
                    prev.map(pc => (pc.pc_id === pc_id ? { ...pc, status } : pc))
                );
            }
        } catch (err) {
            console.log(err);
        }
    }

    // ================= SELECT PC =================

    function togglePC(pc_id: number) {
        setSelectedPCs(prev =>
            prev.includes(pc_id)
                ? prev.filter(id => id !== pc_id)
                : [...prev, pc_id]
        );
    }

    // ================= SELECT ALL PCS =================

    function toggleSelectAll() {
        if (selectedPCs.length === pcs.length) {
            setSelectedPCs([]);
            return;
        }
        setSelectedPCs(pcs.map(pc => pc.pc_id));
    }

    // ================= BULK UPDATE =================

    async function bulkUpdatePCs(status: string) {
        if (!selectedLab) return;
        setBulkUpdating(true);
        try {
            const res = await fetch(`${SERVER}/api/pcs/bulk-status`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ pc_ids: selectedPCs, status }),
            });
            const data = await res.json();
            if (data.success) {
                setPcs(prev =>
                    prev.map(pc =>
                        selectedPCs.includes(pc.pc_id) ? { ...pc, status } : pc
                    )
                );
                setSelectedPCs([]);
            }
        } catch (err) {
            console.log(err);
        }
        setBulkUpdating(false);
    }

    // ================= UPDATE ALL PCS =================

    async function updateAllPCs(status: string) {
        if (!selectedLab) return;
        setBulkUpdating(true);
        try {
            const res = await fetch(
                `${SERVER}/api/labs/${selectedLab}/pcs/status`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ status }),
                }
            );
            const data = await res.json();
            if (data.success) {
                setPcs(prev => prev.map(pc => ({ ...pc, status })));
                setSelectedPCs([]);
            }
        } catch (err) {
            console.log(err);
        }
        setBulkUpdating(false);
    }

    // ================= STATS =================

    const selectedLabName = labs.find(l => l.lab_id === selectedLab)?.lab_room;

    const pcStatusCounts = {
        available: pcs.filter(p => p.status === "available").length,
        unavailable: pcs.filter(p => p.status === "unavailable").length,
        maintenance: pcs.filter(p => p.status === "under maintenance").length,
    };

    return (
        <div className="main-div dm-font">
            <AdminNavbar chosen="laboratories" />

            <SearchModal
                show={showModal}
                close={() => setShowModal(false)}
            />

            <div className="w-full overflow-auto">

                <AdminSearchBar
                    openModal={() => setShowModal(true)}
                />

                <main className="bg-page min-h-[calc(100vh-60px)] p-6 overflow-y-auto">

                    {/* PAGE TITLE */}
                    <div className="mb-6">
                        <h1 className="text-xl font-bold text-primary tracking-tight">
                            Laboratory Management
                        </h1>
                        <p className="text-sm text-secondary mt-1">
                            Manage laboratory PCs and software
                        </p>
                    </div>

                    {/* LAB SELECTOR */}
                    <div className="bg-card border border-default rounded-2xl p-5 shadow-sm mb-6">
                        <h2 className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                            Select Laboratory
                        </h2>

                        <div className="flex flex-wrap gap-2">
                            {labs.map(lab => (
                                <button
                                    key={lab.lab_id}
                                    onClick={() => setSelectedLab(lab.lab_id)}
                                    className={`px-4 py-2 rounded-xl border text-sm font-medium transition ${
                                        selectedLab === lab.lab_id
                                            ? "bg-violet-700 text-white border-violet-700"
                                            : "bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-violet-300 hover:text-violet-700 dark:hover:text-violet-400"
                                    }`}
                                >
                                    {lab.lab_room}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* CONTENT */}
                    {selectedLab && (
                        <div className="bg-card border border-default rounded-2xl shadow-sm overflow-hidden">

                            {/* ================= TAB HEADER ================= */}
                            <div className="px-5 pt-4 border-b border-slate-100 dark:border-slate-800">

                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                            {selectedLabName}
                                        </p>
                                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                            {pcs.length} PCs · {softwareList.length} software
                                        </p>
                                    </div>

                                    {/* Status counts — shown only on PCs tab */}
                                    {activeTab === "pcs" && (
                                        <div className="flex items-center gap-3 text-xs font-medium">
                                            <span className="flex items-center gap-1.5">
                                                <span className="w-2.5 h-2.5 rounded-full bg-green-400 inline-block" />
                                                <span className="text-slate-500 dark:text-slate-400">
                                                    {pcStatusCounts.available}
                                                </span>
                                            </span>

                                            <span className="flex items-center gap-1.5">
                                                <span className="w-2.5 h-2.5 rounded-full bg-red-400 inline-block" />
                                                <span className="text-slate-500 dark:text-slate-400">
                                                    {pcStatusCounts.unavailable}
                                                </span>
                                            </span>

                                            <span className="flex items-center gap-1.5">
                                                <span className="w-2.5 h-2.5 rounded-full bg-yellow-400 inline-block" />
                                                <span className="text-slate-500 dark:text-slate-400">
                                                    {pcStatusCounts.maintenance}
                                                </span>
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* TABS */}
                                <div className="flex gap-0">
                                    <button
                                        onClick={() => setActiveTab("pcs")}
                                        className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                                            activeTab === "pcs"
                                                ? "border-violet-700 text-violet-700 dark:text-violet-400"
                                                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                        }`}
                                    >
                                         PC Management
                                    </button>

                                    <button
                                        onClick={() => setActiveTab("software")}
                                        className={`px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                                            activeTab === "software"
                                                ? "border-violet-700 text-violet-700 dark:text-violet-400"
                                                : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                                        }`}
                                    >
                                         Software
                                    </button>
                                </div>
                            </div>

                           {/* ================= PC MANAGEMENT TAB ================= */}
                            {activeTab === "pcs" && (
                                <div className="p-5">

                                    {/* BULK ACTIONS */}
                                    <div className="mb-5 flex items-center justify-between flex-wrap gap-3">

                                        {/* LEFT */}
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={toggleSelectAll}
                                                className="px-3 py-2 text-xs rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300"
                                            >
                                                {selectedPCs.length === pcs.length ? "Unselect All" : "Select All"}
                                            </button>

                                            {selectedPCs.length > 0 && (
                                                <span className="text-xs text-slate-400 dark:text-slate-500">
                                                    {selectedPCs.length} selected
                                                </span>
                                            )}
                                        </div>

                                        {/* RIGHT - ACTION BUTTONS */}
                                        {selectedPCs.length > 0 && (
                                            <div className="flex items-center gap-2">

                                                <button
                                                    disabled={bulkUpdating}
                                                    onClick={() => bulkUpdatePCs("available")}
                                                    className="px-3 py-2 text-xs rounded-xl bg-green-600 hover:bg-green-700 text-white disabled:opacity-50"
                                                >
                                                    Available
                                                </button>

                                                <button
                                                    disabled={bulkUpdating}
                                                    onClick={() => bulkUpdatePCs("unavailable")}
                                                    className="px-3 py-2 text-xs rounded-xl bg-red-600 hover:bg-red-700 text-white disabled:opacity-50"
                                                >
                                                    Unavailable
                                                </button>

                                                <button
                                                    disabled={bulkUpdating}
                                                    onClick={() => bulkUpdatePCs("under maintenance")}
                                                    className="px-3 py-2 text-xs rounded-xl bg-amber-500 hover:bg-amber-600 text-white disabled:opacity-50"
                                                >
                                                    Maintenance
                                                </button>

                                            </div>
                                        )}
                                    </div>

                                    {/* PC CARDS */}
                                    {pcLoading ? (
                                        <div className="flex items-center justify-center py-10">
                                            <span className="w-5 h-5 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
                                            <span className="ml-3 text-sm text-slate-400 dark:text-slate-500">
                                                Loading PCs...
                                            </span>
                                        </div>
                                    ) : pcs.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-10 gap-2">
                                            <div className="text-3xl">🖥️</div>
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                                No PCs found in this lab.
                                            </p>
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-[repeat(10,minmax(0,1fr))] gap-3">

                                            {pcs.map(pc => {
                                                const selected = selectedPCs.includes(pc.pc_id);

                                                return (
                                                    <div
                                                        key={pc.pc_id}
                                                        onClick={() => togglePC(pc.pc_id)}
                                                        className={`rounded-xl p-3 border cursor-pointer transition-all relative ${
                                                            selected ? "ring-2 ring-violet-500" : ""
                                                        } ${
                                                            pc.status === "available"
                                                                ? "bg-green-100 border-green-300 text-green-800 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300"
                                                                : pc.status === "unavailable"
                                                                ? "bg-red-100 border-red-300 text-red-800 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300"
                                                                : "bg-yellow-100 border-yellow-300 text-yellow-800 dark:bg-yellow-900/30 dark:border-yellow-700 dark:text-yellow-300"
                                                        }`}
                                                    >

                                                        <div className="flex items-center justify-center justify-between mb-2 relative">
                                                            <div className="flex flex-col items-center gap-2">
                                                                <svg className={`w-5 h-5 `} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17h6m-7 3h8M3 5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5z" />
                                                                </svg>
                                                                <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                                                                    PC {pc.pc_num}
                                                                </p>
                                                            </div>
                                                            

                                                            {/* NEW: simple selection dot instead of checkbox */}
                                                            <div
                                                                className={`w-2.5 h-2.5 rounded-full absolute top-[0.2rem] right-[0.2rem] ${
                                                                    selected ? "bg-violet-600" : "bg-slate-300"
                                                                }`}
                                                            />
                                                        </div>

                                                    </div>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* ================= SOFTWARE TAB ================= */}
                            {activeTab === "software" && (
                                <div className="p-5">
                                    <div className="flex flex-col lg:flex-row gap-6">

                                        {/* LEFT — ADD SOFTWARE FORM */}
                                        <div className="lg:w-72 shrink-0">
                                            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl p-5 space-y-4 sticky top-4">

                                                {/* Form header */}
                                                <div className="flex items-center gap-2.5 pb-1">
                                                    <div className="w-7 h-7 bg-violet-100 dark:bg-violet-900/40 rounded-lg flex items-center justify-center text-base">
                                                        <span className="bi bi-plus text-primary"></span>
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-bold text-slate-700 dark:text-slate-200 leading-none">
                                                            Add Software
                                                        </p>
                                                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                            Install to {selectedLabName}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="h-px bg-slate-200 dark:bg-slate-700" />

                                                {/* Fields */}
                                                <div className="space-y-3">
                                                    <div className="space-y-1">
                                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                            Name <span className="text-violet-500">*</span>
                                                        </label>
                                                        <input
                                                            placeholder="e.g. Visual Studio Code"
                                                            value={name}
                                                            onChange={e => setName(e.target.value)}
                                                            className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder:text-slate-300 dark:placeholder:text-slate-600 transition"
                                                        />
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                            Version
                                                        </label>
                                                        <input
                                                            placeholder="e.g. 1.85.0"
                                                            value={version}
                                                            onChange={e => setVersion(e.target.value)}
                                                            className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder:text-slate-300 dark:placeholder:text-slate-600 transition"
                                                        />
                                                    </div>

                                                    <div className="space-y-1">
                                                        <label className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                            Publisher
                                                        </label>
                                                        <input
                                                            placeholder="e.g. Microsoft"
                                                            value={publisher}
                                                            onChange={e => setPublisher(e.target.value)}
                                                            className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder:text-slate-300 dark:placeholder:text-slate-600 transition"
                                                        />
                                                    </div>
                                                </div>

                                                <button
                                                    onClick={addSoftware}
                                                    disabled={adding || !name.trim()}
                                                    className="w-full bg-violet-500 hover:bg-violet-600 disabled:opacity-40 disabled:cursor-not-allowed text-white py-2.5 rounded-xl text-sm font-semibold transition flex items-center justify-center gap-2"
                                                >
                                                    {adding ? (
                                                        <>
                                                            <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                                            Adding...
                                                        </>
                                                    ) : (
                                                        <>
                                                            <span className="text-base leading-none">+</span>
                                                            Add Software
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </div>

                                        {/* RIGHT — SOFTWARE LIST */}
                                        <div className="flex-1 min-w-0">

                                            {/* List header */}
                                            <div className="flex items-center justify-between mb-3">
                                                <p className="text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                                                    Installed Software
                                                </p>
                                                {softwareList.length > 0 && (
                                                    <span className="text-xs bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 font-semibold px-2.5 py-0.5 rounded-full">
                                                        {softwareList.length} total
                                                    </span>
                                                )}
                                            </div>

                                            {softwareList.length === 0 ? (
                                                <div className="flex flex-col items-center justify-center py-20 gap-3 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl">
                                                    <div className="text-4xl"></div>
                                                    <div className="text-center">
                                                        <p className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                                                            No software yet
                                                        </p>
                                                        <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                                                            Add software using the form
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="space-y-2">
                                                   {softwareList.map((s, idx) => {

    const isEditing = editingSoftware === s.software_id;

    return (
        <div
            key={s.software_id}
            className="group px-4 py-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl hover:border-violet-200 dark:hover:border-violet-800 hover:shadow-sm transition-all"
        >

            {!isEditing ? (

                <div className="flex items-center justify-between">

                    <div className="flex items-center gap-3 min-w-0">

                        {/* index */}
                        <div className="w-8 h-8 shrink-0 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center text-xs font-bold text-slate-400 dark:text-slate-500">
                            {String(idx + 1).padStart(2, "0")}
                        </div>

                        <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">
                                {s.name}
                            </p>

                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">

                                {s.version && (
                                    <span className="text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-1.5 py-0.5 rounded font-mono">
                                        v{s.version}
                                    </span>
                                )}

                                {s.publisher && (
                                    <span className="text-xs text-slate-400 dark:text-slate-500">
                                        {s.publisher}
                                    </span>
                                )}

                            </div>
                        </div>
                    </div>

                    {/* ACTIONS */}
                    <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all">

                        <button
                            onClick={() => startEditSoftware(s)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-violet-600 hover:border-violet-300 hover:bg-violet-50 dark:hover:bg-violet-900/20 transition"
                        >
                            Edit
                        </button>

                        <button
                            onClick={() => deleteSoftware(s.software_id)}
                            className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-transparent text-slate-400 dark:text-slate-500 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-200 dark:hover:border-red-800 transition-all"
                        >
                            Remove
                        </button>

                    </div>
                </div>

            ) : (

                <div className="space-y-3">

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">

                        <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            placeholder="Software name"
                            className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />

                        <input
                            value={editVersion}
                            onChange={(e) => setEditVersion(e.target.value)}
                            placeholder="Version"
                            className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />

                        <input
                            value={editPublisher}
                            onChange={(e) => setEditPublisher(e.target.value)}
                            placeholder="Publisher"
                            className="w-full border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-violet-400"
                        />

                    </div>

                    <div className="flex items-center justify-end gap-2">

                        <button
                            onClick={cancelEditSoftware}
                            className="px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={() => updateSoftware(s.software_id)}
                            disabled={updatingSoftware === s.software_id}
                            className="px-4 py-2 text-xs font-semibold rounded-xl bg-violet-600 hover:bg-violet-700 text-white disabled:opacity-50 flex items-center gap-2"
                        >
                            {updatingSoftware === s.software_id && (
                                <span className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            )}

                            Save Changes
                        </button>

                    </div>

                </div>
            )}
        </div>
    );
})}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                </main>
            </div>
        </div>
    );
}