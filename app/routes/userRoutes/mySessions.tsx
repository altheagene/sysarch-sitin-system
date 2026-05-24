import { useEffect, useState } from "react";
import Navbar from "~/components/navbar";
import SERVER from "../../config";
import Header from "~/components/userHeader";

export default function MySessions() {
    const [sessions, setSessions] = useState<any[]>([]);

    // MODAL STATES
    const [openModal, setOpenModal] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [feedbackText, setFeedbackText] = useState("");
    const [rating, setRating] = useState(0);

    const endedSessions = sessions.filter((s) => s.created_at && s.ended_at);

    const totalMinutes = endedSessions.reduce((acc, s) => {
        const start = new Date(s.created_at).getTime();
        const end = new Date(s.ended_at).getTime();
        return acc + (end - start) / (1000 * 60);
    }, 0);

    const totalHours = (totalMinutes / 60).toFixed(1);

    const averageMinutes =
        endedSessions.length > 0 ? totalMinutes / endedSessions.length : 0;

    const longestMinutes = endedSessions.reduce((max, s) => {
        const start = new Date(s.created_at).getTime();
        const end = new Date(s.ended_at).getTime();
        const duration = (end - start) / (1000 * 60);
        return duration > max ? duration : max;
    }, 0);

    function formatDuration(minutes: number) {
        const hrs = Math.floor(minutes / 60);
        const mins = Math.round(minutes % 60);
        if (hrs <= 0) return `${mins} mins`;
        return `${hrs}h ${mins}m`;
    }

    useEffect(() => {
        fetch(`${SERVER}/api/mysessions`, { credentials: "include" })
            .then(res => res.json())
            .then(data => {
                setSessions(Array.isArray(data.sessions) ? data.sessions : []);
            })
            .catch(err => {
                console.error(err);
                setSessions([]);
            });
    }, []);

    function openFeedbackModal(sitin_id: number) {
        setSelectedId(sitin_id);
        setFeedbackText("");
        setRating(0);
        setOpenModal(true);
    }

    async function submitFeedback() {

        if (!feedbackText?.trim()) {
            alert("Please input some text!");
            return;
        }

        if (rating === 0) {
            alert("Please select a rating!");
            return;
        }

        const response = await fetch(`${SERVER}/api/feedback`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include",
            body: JSON.stringify({
                feedback: feedbackText,
                rating: rating,
                id: selectedId
            }),
        });

        if (response.ok) {

            alert("Feedback successfully added!");

            setOpenModal(false);

            fetch(`${SERVER}/api/mysessions`, {
                credentials: "include"
            })
                .then(res => res.json())
                .then(data => {
                    setSessions(Array.isArray(data.sessions) ? data.sessions : []);
                });

        } else {
            alert("Feedback failed");
        }
    }

    const statCards = [
        {
            label: "Total Sit-in Hours",
            value: `${totalHours} hrs`,
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6l4 2m6-2a10 10 0 11-20 0 10 10 0 0120 0z" />
                </svg>
            ),
        },
        {
            label: "Total Sessions",
            value: sessions.length,
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 17h6m-7 3h8M3 5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5z" />
                </svg>
            ),
        },
        {
            label: "Avg Session Duration",
            value: formatDuration(averageMinutes),
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
            ),
        },
        {
            label: "Longest Session",
            value: formatDuration(longestMinutes),
            icon: (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
            ),
        },
    ];

    return (
    <div className="main-div dm-font bg-page ">
        <Navbar chosen="mysessions" />

        <div className="w-full">
             <div className="bg-card border-b border-default h-[55px] flex items-center px-6">
                
                <p className="font-semibold text-lg text-primary">My Sessions</p>
           </div>

            <div className=" h-[calc(100vh-55px)] p-6 overflow-auto">

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
                    {statCards.map((card) => (
                        <div
                            key={card.label}
                            className="bg-card border border-default rounded-2xl p-5 shadow-sm flex items-center gap-4"
                        >
                            <div className="w-10 h-10 rounded-xl bg-violet-500/10 text-violet-500 flex items-center justify-center shrink-0">
                                {card.icon}
                            </div>

                            <div>
                                <p className="text-xs text-secondary font-medium mb-0.5">
                                    {card.label}
                                </p>

                                <p className="text-2xl font-bold text-primary">
                                    {card.value}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Table Card */}
                <div className="bg-card border border-default rounded-2xl shadow-sm overflow-hidden">

                    {/* Table Header */}
                    <div className="px-5 py-4 border-b border-default flex items-center justify-between">
                        <div>
                            <h2 className="text-sm font-bold text-primary">
                                Session History
                            </h2>

                            <p className="text-xs text-secondary mt-0.5">
                                {sessions.length} session{sessions.length !== 1 ? "s" : ""} recorded
                            </p>
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-surface border-b border-default text-left">
                                    {[
                                        "Session ID",
                                        "Lab Room",
                                        "Status",
                                        "Date",
                                        "Time Started",
                                        "Time Ended",
                                        "Feedback"
                                    ].map(col => (
                                        <th
                                            key={col}
                                            className="px-5 py-3 text-xs font-semibold text-secondary uppercase tracking-wider whitespace-nowrap"
                                        >
                                            {col}
                                        </th>
                                    ))}
                                </tr>
                            </thead>

                            <tbody>
                                {sessions.length === 0 ? (
                                    <tr>
                                        <td colSpan={8}>
                                            <div className="flex flex-col items-center justify-center py-16 gap-2 text-secondary">
                                                <div className="text-4xl">🖥️</div>

                                                <p className="text-sm font-medium text-primary">
                                                    No sessions found
                                                </p>

                                                <p className="text-xs">
                                                    Your sit-in sessions will appear here
                                                </p>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    sessions.map((s, i) => {
                                        const started = s.created_at
                                            ? new Date(s.created_at + "Z")
                                            : null;

                                        const ended = s.ended_at
                                            ? new Date(s.ended_at + "Z")
                                            : null;

                                        return (
                                            <tr
                                                key={s.sit_in_id}
                                                className={`
                                                    border-b border-default
                                                    hover:bg-surface transition-colors
                                                    ${i === sessions.length - 1 ? "border-b-0" : ""}
                                                `}
                                            >
                                                {/* Session ID */}
                                                <td className="px-5 py-4 text-xs font-mono text-secondary">
                                                    #{s.sit_in_id}
                                                </td>

                                                {/* Lab Room */}
                                                <td className="px-5 py-4 text-sm text-primary">
                                                    {s.lab_room}
                                                </td>

                                                {/* Status */}
                                                <td className="px-5 py-4">
                                                    <span
                                                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                            s.status === "Active"
                                                                ? `
                                                                    bg-emerald-500/10
                                                                    text-emerald-500
                                                                    border border-emerald-500/20
                                                                `
                                                                : s.status === "Ended"
                                                                ? `
                                                                    bg-slate-500/10
                                                                    text-secondary
                                                                    border border-default
                                                                `
                                                                : `
                                                                    bg-red-500/10
                                                                    text-red-400
                                                                    border border-red-500/20
                                                                `
                                                        }`}
                                                    >
                                                        <span
                                                            className={`w-1.5 h-1.5 rounded-full ${
                                                                s.status === "Active"
                                                                    ? "bg-emerald-500"
                                                                    : s.status === "Ended"
                                                                    ? "bg-slate-400"
                                                                    : "bg-red-400"
                                                            }`}
                                                        />

                                                        {s.status}
                                                    </span>
                                                </td>

                                                {/* Date */}
                                                <td className="px-5 py-4 text-sm text-primary whitespace-nowrap">
                                                    {started
                                                        ? started.toLocaleDateString("en-PH", {
                                                            timeZone: "Asia/Manila"
                                                        })
                                                        : "—"}
                                                </td>

                                                {/* Time Started */}
                                                <td className="px-5 py-4 text-sm text-primary whitespace-nowrap">
                                                    {started
                                                        ? started.toLocaleTimeString("en-PH", {
                                                            timeZone: "Asia/Manila",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            hour12: true,
                                                        })
                                                        : "—"}
                                                </td>

                                                {/* Time Ended */}
                                                <td className="px-5 py-4 text-sm text-primary whitespace-nowrap">
                                                    {ended
                                                        ? ended.toLocaleTimeString("en-PH", {
                                                            timeZone: "Asia/Manila",
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            hour12: true,
                                                        })
                                                        : "—"}
                                                </td>

                                                {/* Feedback */}
                                                <td className="px-5 py-4 text-sm">
                                                    {s.status === "Ended" ? (
                                                        s.feedback ? (
                                                            <span
                                                                className="
                                                                    text-xs text-primary
                                                                    bg-surface border border-default
                                                                    rounded-lg px-3 py-1.5 block
                                                                    max-w-[180px] truncate
                                                                "
                                                                title={s.feedback}
                                                            >
                                                                {s.feedback}
                                                            </span>
                                                        ) : (
                                                            <button
                                                                onClick={() => openFeedbackModal(s.sit_in_id)}
                                                                className="
                                                                    inline-flex items-center gap-1.5
                                                                    px-3 py-1.5
                                                                    bg-violet-700 hover:bg-violet-800
                                                                    text-white text-xs font-semibold
                                                                    rounded-lg transition-colors duration-150
                                                                "
                                                            >
                                                                <svg
                                                                    className="w-3 h-3"
                                                                    fill="none"
                                                                    viewBox="0 0 24 24"
                                                                    stroke="currentColor"
                                                                    strokeWidth={2.5}
                                                                >
                                                                    <path
                                                                        strokeLinecap="round"
                                                                        strokeLinejoin="round"
                                                                        d="M12 4v16m8-8H4"
                                                                    />
                                                                </svg>

                                                                Give Feedback
                                                            </button>
                                                        )
                                                    ) : (
                                                        <span className="text-xs text-secondary italic">
                                                            Not available
                                                        </span>
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>

        {/* MODAL */}
        {openModal && (
            <div
                className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
                onClick={e => {
                    if (e.target === e.currentTarget) setOpenModal(false);
                }}
            >
                <div className="bg-card border border-default rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

                    {/* Modal Header */}
                    <div className="px-6 pt-6 pb-4 border-b border-default flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-primary">
                                Leave Feedback
                            </h2>

                            <p className="text-xs text-secondary mt-0.5">
                                Session #{selectedId}
                            </p>
                        </div>

                        <button
                            onClick={() => setOpenModal(false)}
                            className="
                                w-8 h-8 rounded-lg
                                flex items-center justify-center
                                text-secondary
                                hover:bg-surface hover:text-primary
                                transition-colors
                            "
                        >
                            <svg
                                className="w-4 h-4"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth={2}
                            >
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>

                    {/* Modal Body */}
                    <div className="px-6 py-5">

                        {/* RATING */}
                        <div className="mb-5">

                            <label className="block text-xs font-semibold text-secondary mb-2">
                                Session Rating <span className="text-red-400">*</span>
                            </label>

                            <div className="flex items-center gap-2">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        key={star}
                                        type="button"
                                        onClick={() => setRating(star)}
                                        className="transition-transform hover:scale-110"
                                    >
                                        <svg
                                            className={`w-8 h-8 ${
                                                star <= rating
                                                    ? "text-yellow-400"
                                                    : "text-slate-500"
                                            }`}
                                            fill="currentColor"
                                            viewBox="0 0 20 20"
                                        >
                                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.176 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81H7.03a1 1 0 00.95-.69l1.07-3.292z" />
                                        </svg>
                                    </button>
                                ))}
                            </div>

                            <p className="text-xs text-secondary mt-2">
                                {rating === 0 && "Select a rating"}
                                {rating === 1 && "Poor"}
                                {rating === 2 && "Fair"}
                                {rating === 3 && "Good"}
                                {rating === 4 && "Very Good"}
                                {rating === 5 && "Excellent"}
                            </p>
                        </div>

                        <label className="block text-xs font-semibold text-secondary mb-1.5">
                            Your Feedback <span className="text-red-400">*</span>
                        </label>

                        <textarea
                            rows={4}
                            className="
                                w-full border border-default bg-surface
                                rounded-xl px-3 py-2.5
                                text-sm text-primary
                                placeholder:text-secondary
                                focus:outline-none
                                focus:ring-2 focus:ring-violet-400
                                focus:border-transparent
                                resize-none transition
                            "
                            value={feedbackText}
                            onChange={e => setFeedbackText(e.target.value)}
                            placeholder="Share your experience during this session..."
                        />
                    </div>

                    {/* Modal Footer */}
                    <div className="px-6 pb-6 flex gap-2 justify-end">
                        <button
                            onClick={() => setOpenModal(false)}
                            className="
                                px-4 py-2 rounded-lg
                                text-sm font-medium
                                text-secondary
                                hover:bg-surface
                                transition-colors
                            "
                        >
                            Cancel
                        </button>

                        <button
                            onClick={submitFeedback}
                            disabled={!feedbackText.trim()}
                            className="
                                flex items-center gap-2
                                px-5 py-2
                                bg-violet-700 hover:bg-violet-800
                                disabled:opacity-50
                                text-white text-sm font-semibold
                                rounded-lg transition-colors duration-150
                            "
                        >
                            Submit Feedback
                        </button>
                    </div>
                </div>
            </div>
        )}
    </div>
);
}