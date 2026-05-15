import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import Header from "~/components/userHeader";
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

export default function SoftwareManagement() {
    const [tab, setTab] = useState<"library" | "assign">("library");
    const [softwareList, setSoftwareList] = useState<Software[]>([]);
    const [labs, setLabs] = useState<Lab[]>([]);
    const [selectedLab, setSelectedLab] = useState<number | null>(null);
    const [assigned, setAssigned] = useState<number[]>([]);
    const [name, setName] = useState("");
    const [version, setVersion] = useState("");
    const [publisher, setPublisher] = useState("");
    const [saving, setSaving] = useState(false);
    const [adding, setAdding] = useState(false);
    const [saveSuccess, setSaveSuccess] = useState(false);

    useEffect(() => {
        async function fetchSoftware() {
            const res = await fetch(`${SERVER}/api/software`);
            const data = await res.json();
            setSoftwareList(data.software);
        }
        fetchSoftware();
    }, []);

    useEffect(() => {
        async function fetchLabs() {
            const res = await fetch(`${SERVER}/api/laboratories`);
            const data = await res.json();
            setLabs(data);
            if (data.length > 0) setSelectedLab(data[0].lab_id);
        }
        fetchLabs();
    }, []);

    useEffect(() => {
        if (!selectedLab) return;

        async function fetchAssigned() {
            const res = await fetch(`${SERVER}/api/lab-software/${selectedLab}`);
            const data = await res.json();

            setAssigned(data.software.map((s: any) => s.software_id)); // FIX HERE
        }

        fetchAssigned();
    }, [selectedLab]);

    async function addSoftware() {
        if (!name.trim()) return;
        setAdding(true);
        const res = await fetch(`${SERVER}/api/software`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, version, publisher }),
        });
        const data = await res.json();
        if (data.success) {
            setName(""); setVersion(""); setPublisher("");
            setSoftwareList(prev => [...prev, data.software]);
        }
        setAdding(false);
    }

    function toggleSoftware(id: number) {
        setAssigned(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    }

    async function saveAssignment() {
        if (!selectedLab) return;
        setSaving(true);
        await fetch(`${SERVER}/api/lab-software`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lab_id: selectedLab, software_ids: assigned }),
        });
        setSaving(false);
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 2500);
    }

    const selectedLabName = labs.find(l => l.lab_id === selectedLab)?.lab_room;

    return (
        <div className="main-div dm-font">
            <AdminNavbar chosen="laboratories" />

            <div className="w-full">
                <Header text="Software Management" />

                <main className="flex-1 p-6 overflow-auto">

                    {/* Page title */}
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-xl font-bold text-slate-800 tracking-tight">Software Management</h1>
                            <p className="text-sm text-slate-500 mt-0.5">Manage the software library and assign apps to labs</p>
                        </div>
                        <div className="text-sm text-slate-400">
                            {softwareList.length} software{softwareList.length !== 1 ? "s" : ""} in library
                        </div>
                    </div>

                    {/* Tabs */}
                    <div className="flex gap-1 bg-white border border-slate-200 rounded-xl p-1 w-fit mb-6 shadow-sm">
                        {[
                            { key: "library", label: " Software Library" },
                            { key: "assign",  label: " Assign to Lab" },
                        ].map(t => (
                            <button
                                key={t.key}
                                onClick={() => setTab(t.key as "library" | "assign")}
                                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                                    tab === t.key
                                        ? "bg-violet-700 text-white shadow-sm"
                                        : "text-slate-500 hover:text-slate-700"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    {/* ── TAB 1: Library ── */}
                    {tab === "library" && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                            {/* Add software form */}
                            <div className="lg:col-span-1">
                                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                    <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">Add Software</h2>

                                    <div className="space-y-3">
                                        {[
                                            { label: "Name *", value: name, set: setName, placeholder: "e.g. Visual Studio Code" },
                                            { label: "Version", value: version, set: setVersion, placeholder: "e.g. 1.85.0" },
                                            { label: "Publisher", value: publisher, set: setPublisher, placeholder: "e.g. Microsoft" },
                                        ].map(field => (
                                            <div key={field.label}>
                                                <label className="block text-xs font-semibold text-slate-500 mb-1">{field.label}</label>
                                                <input
                                                    className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-800 placeholder:text-slate-300 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent transition"
                                                    placeholder={field.placeholder}
                                                    value={field.value}
                                                    onChange={e => field.set(e.target.value)}
                                                />
                                            </div>
                                        ))}

                                        <button
                                            onClick={addSoftware}
                                            disabled={adding || !name.trim()}
                                            className="w-full mt-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-violet-700 hover:bg-violet-800 disabled:opacity-50 text-white text-sm font-semibold rounded-lg transition-colors duration-150"
                                        >
                                            {adding ? (
                                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            ) : "+ Add Software"}
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Software list */}
                            <div className="lg:col-span-2">
                                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                                    {/* List header */}
                                    <div className="grid grid-cols-12 px-5 py-3 bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                                        <div className="col-span-5">Name</div>
                                        <div className="col-span-3">Version</div>
                                        <div className="col-span-4">Publisher</div>
                                    </div>

                                    {softwareList.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-16 gap-2">
                                            <div className="text-3xl"></div>
                                            <p className="text-sm font-medium text-slate-500">No software added yet</p>
                                        </div>
                                    ) : softwareList.map((s, i) => (
                                        <div
                                            key={s.software_id}
                                            className={`grid grid-cols-12 px-5 py-3.5 items-center hover:bg-slate-50 transition-colors ${i !== softwareList.length - 1 ? "border-b border-slate-100" : ""}`}
                                        >
                                            <div className="col-span-5 flex items-center gap-2.5">
                                                <div className="w-7 h-7 rounded-md bg-violet-100 text-violet-700 text-xs font-bold flex items-center justify-center shrink-0">
                                                    {s.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="text-sm font-medium text-slate-800">{s.name}</span>
                                            </div>
                                            <div className="col-span-3">
                                                <span className="text-xs font-semibold bg-slate-100 text-slate-600 px-2 py-1 rounded-md">
                                                    v{s.version || "—"}
                                                </span>
                                            </div>
                                            <div className="col-span-4 text-sm text-slate-500">{s.publisher || "—"}</div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ── TAB 2: Assign ── */}
                    {tab === "assign" && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                            {/* Lab selector */}
                            <div className="lg:col-span-1">
                                <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
                                    <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-4">Select Lab</h2>
                                    <div className="flex flex-col gap-2">
                                        {labs.map(lab => (
                                            <button
                                                key={lab.lab_id}
                                                onClick={() => setSelectedLab(lab.lab_id)}
                                                className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all duration-150 text-left ${
                                                    selectedLab === lab.lab_id
                                                        ? "bg-violet-700 text-white border-violet-700 shadow-sm"
                                                        : "bg-white text-slate-600 border-slate-200 hover:border-violet-300 hover:text-violet-700"
                                                }`}
                                            >
                                                <span className="text-base"></span>
                                                {lab.lab_room}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Software checklist */}
                            <div className="lg:col-span-2">
                                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">

                                    <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                                        <div>
                                            <p className="text-sm font-bold text-slate-700">
                                                {selectedLabName ? `Assigning to ${selectedLabName}` : "Select a lab"}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-0.5">{assigned.length} software selected</p>
                                        </div>
                                        <button
                                            onClick={saveAssignment}
                                            disabled={saving || !selectedLab}
                                            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                                                saveSuccess
                                                    ? "bg-emerald-600 text-white"
                                                    : "bg-violet-700 hover:bg-violet-800 text-white"
                                            } disabled:opacity-50`}
                                        >
                                            {saving ? (
                                                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                                            ) : saveSuccess ? "✓ Saved!" : "Save to Lab"}
                                        </button>
                                    </div>

                                    {softwareList.length === 0 ? (
                                        <div className="flex flex-col items-center justify-center py-16 gap-2">
                                            <div className="text-3xl"></div>
                                            <p className="text-sm text-slate-500">No software in library yet</p>
                                        </div>
                                    ) : softwareList.map((s, i) => {
                                        const checked = assigned.includes(s.software_id);
                                        return (
                                            <label
                                                key={s.software_id}
                                                className={`flex items-center gap-4 px-5 py-3.5 cursor-pointer transition-colors hover:bg-slate-50 ${
                                                    checked ? "bg-violet-50" : ""
                                                } ${i !== softwareList.length - 1 ? "border-b border-slate-100" : ""}`}
                                            >
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center shrink-0 transition-all ${
                                                    checked
                                                        ? "bg-violet-700 border-violet-700"
                                                        : "border-slate-300"
                                                }`}>
                                                    {checked && (
                                                        <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                                        </svg>
                                                    )}
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    className="sr-only"
                                                    checked={checked}
                                                    onChange={() => toggleSoftware(s.software_id)}
                                                />
                                                <div className="w-7 h-7 rounded-md bg-slate-100 text-slate-600 text-xs font-bold flex items-center justify-center shrink-0">
                                                    {s.name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-sm font-medium text-slate-800">{s.name}</p>
                                                    <p className="text-xs text-slate-400">{s.version ? `v${s.version}` : ""}{s.publisher ? ` · ${s.publisher}` : ""}</p>
                                                </div>
                                                {checked && (
                                                    <span className="text-xs font-semibold text-violet-600 bg-violet-100 px-2 py-0.5 rounded-full">
                                                        Assigned
                                                    </span>
                                                )}
                                            </label>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}
                </main>
            </div>
        </div>
    );
}