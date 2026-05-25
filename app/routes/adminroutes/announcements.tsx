import AdminNavbar from "~/components/adminNavbar";
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
import { useState, useEffect } from "react";
import SERVER from "../../config";

type Announcement = {
    id: number;
    title: string;
    body: string;
    created_at: string;
};

export default function Announcements() {
    const [data, setData] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(false);

    const [showModal, setShowModal] = useState(false);
    const [editItem, setEditItem] = useState<Announcement | null>(null);

    const [title, setTitle] = useState("");
    const [body, setBody] = useState("");

    // ================= SEARCH MODAL STATE =================
    const [showSearchModal, setShowSearchModal] = useState(false);

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    async function fetchAnnouncements() {
        const res = await fetch(`${SERVER}/api/announcements`);
        const json = await res.json();
        setData(json.announcements || []);
    }

    function openCreate() {
        setEditItem(null);
        setTitle("");
        setBody("");
        setShowModal(true);
    }

    function openEdit(item: Announcement) {
        setEditItem(item);
        setTitle(item.title);
        setBody(item.body);
        setShowModal(true);
    }

    async function handleSave() {
        setLoading(true);

        const url = editItem
            ? `${SERVER}/api/announcements/${editItem.id}`
            : `${SERVER}/api/admin/announcement`;

        const method = editItem ? "PUT" : "POST";

        await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify({ title, body }),
        });

        setShowModal(false);
        setLoading(false);
        fetchAnnouncements();
    }

    async function handleDelete(id: number) {
        if (!confirm("Delete this announcement?")) return;

        await fetch(`${SERVER}/api/announcements/${id}`, {
            method: "DELETE",
            credentials: "include",
        });

        fetchAnnouncements();
    }

    function formatDate(dateStr: string) {
        const d = new Date(dateStr);
        return d.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
        });
    }

    function formatTime(dateStr: string) {
        const d = new Date(dateStr);
        return d.toLocaleTimeString("en-US", {
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        });
    }

    return (
        <div className="main-div dm-font flex">

            {/* LEFT NAV */}
            <AdminNavbar chosen="announcements" />

            {/* SEARCH MODAL (same pattern as SitIn) */}
            {showSearchModal && (
                <SearchModal
                    show={showSearchModal}
                    close={() => setShowSearchModal(false)}
                    data={data.map(a => ({
                        id: a.id,
                        title: a.title,
                        subtitle: a.body,
                    }))}
                    onSelect={(item: any) => {
                        const found = data.find(a => a.id === item.id);
                        if (found) openEdit(found);
                        setShowSearchModal(false);
                    }}
                />
            )}

            {/* RIGHT CONTENT */}
            <div className="w-full bg-page min-h-screen overflow-auto flex flex-col">

                {/* ADMIN SEARCH BAR (same component as SitIn) */}
                <AdminSearchBar openModal={() => setShowSearchModal(true)} />

                <main className="p-6 w-full">

                    {/* HEADER */}
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h1 className="text-xl font-bold text-primary">
                                Announcements
                            </h1>
                            <p className="text-sm text-secondary mt-0.5">
                                {data.length} announcement{data.length !== 1 ? "s" : ""} posted
                            </p>
                        </div>

                        <button
                            onClick={openCreate}
className="flex items-center gap-2 px-4 py-2.5 bg-violet-100 text-violet-700 hover:bg-violet-200 text-sm font-semibold rounded-xl transition"                  >
                        
                            + New Announcement
                        </button>
                    </div>

                    {/* EMPTY STATE */}
                    {data.length === 0 && (
                        <div className="text-center py-20 text-sm text-secondary">
                            No announcements yet
                        </div>
                    )}

                    {/* LIST (CENTERED SAME STYLE AS BEFORE) */}
                    <div className="space-y-3 flex flex-col items-center">
                        {data.map((a, idx) => (
                            <div
                                key={a.id}
                                className="w-full max-w-4xl group bg-card border border-default rounded-2xl p-5"
                            >
                                <div className="flex justify-between mb-3">
                                    <span className="text-xs text-secondary">
                                        #{data.length - idx}
                                    </span>

                                    <span className="text-xs text-secondary">
                                        {formatDate(a.created_at)} • {formatTime(a.created_at)}
                                    </span>
                                </div>

                                <h2 className="font-bold text-primary">
                                    {a.title}
                                </h2>

                                <p className="text-sm text-secondary mt-1 whitespace-pre-wrap">
                                    {a.body}
                                </p>

                                <div className="mt-4 flex justify-end gap-2 opacity-0 group-hover:opacity-100">
                                    <button
                                        onClick={() => openEdit(a)}
                                        className="px-3 py-1 text-xs bg-amber-100 text-amber-700 rounded-lg"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(a.id)}
                                        className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-lg"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>

                </main>
            </div>

            {/* MODAL (UNCHANGED LOGIC) */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
                    <div className="bg-white w-[420px] p-5 rounded-xl">

                        <h2 className="font-bold mb-3">
                            {editItem ? "Edit Announcement" : "New Announcement"}
                        </h2>

                        <input
                            className="w-full border p-2 rounded mb-2"
                            placeholder="Title"
                            value={title}
                            onChange={e => setTitle(e.target.value)}
                        />

                        <textarea
                            className="w-full border p-2 rounded mb-3"
                            placeholder="Body"
                            value={body}
                            onChange={e => setBody(e.target.value)}
                        />

                        <div className="flex justify-end gap-2">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-3 py-1 text-sm"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={handleSave}
                                disabled={loading}
                                className="px-3 py-1 bg-violet-600 text-white rounded text-sm"
                            >
                                Save
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}