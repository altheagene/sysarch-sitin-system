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
    const endedSessions = sessions.filter(
        (s) => s.created_at && s.ended_at
    );

    const totalMinutes = endedSessions.reduce((acc, s) => {
        const start = new Date(s.created_at).getTime();
        const end = new Date(s.ended_at).getTime();

        return acc + (end - start) / (1000 * 60);
    }, 0);

    const totalHours = (totalMinutes / 60).toFixed(1);

    const averageMinutes =
        endedSessions.length > 0
            ? totalMinutes / endedSessions.length
            : 0;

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
    console.log(sessions);
    useEffect(() => {
        fetch(`${SERVER}/api/mysessions`, {
            credentials: "include"
        })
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
        setOpenModal(true);
    }

    async function submitFeedback() {
        if (!feedbackText?.trim()) {
            alert("Please input some text!");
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
                id: selectedId
            })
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
                });;
        } else {
            alert("Feedback failed");
        }
    }

    return (
        <div className="main-div dm-font">
            <Navbar chosen="mysessions" />

            <div className="w-full">

                {/* HEADER */}
                 <Header text={'My Sessions'} />
                {/* CONTENT */}
                <div className="bg-[#F9FAFB] h-[calc(100vh-55px)] p-[2rem] overflow-auto">
                    {/* STATS CARDS */}
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">

                        <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-5">
                            <p className="text-sm text-gray-500 mb-1">
                                Total Sit-in Hours
                            </p>

                            <h2 className="text-3xl font-bold text-[#4A2C8F]">
                                {totalHours} hrs
                            </h2>
                        </div>

                        <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-5">
                            <p className="text-sm text-gray-500 mb-1">
                                Number of Sessions
                            </p>

                            <h2 className="text-3xl font-bold text-[#4A2C8F]">
                                {sessions.length}
                            </h2>
                        </div>

                        <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-5">
                            <p className="text-sm text-gray-500 mb-1">
                                Avg Session Duration
                            </p>

                            <h2 className="text-3xl font-bold text-[#4A2C8F]">
                                {formatDuration(averageMinutes)}
                            </h2>
                        </div>

                        <div className="bg-white border border-[#E5E7EB] rounded-[20px] p-5">
                            <p className="text-sm text-gray-500 mb-1">
                                Longest Session
                            </p>

                            <h2 className="text-3xl font-bold text-[#4A2C8F]">
                                {formatDuration(longestMinutes)}
                            </h2>
                        </div>

                    </div>
                    <table className="w-full bg-white rounded-[20px] overflow-hidden border border-[#E5E7EB]">
                        <thead className="bg-[#F3F4F6]">
                            <tr className="text-left">
                                <th className="px-6 py-3 text-sm font-semibold">Session ID</th>
                                <th className="px-6 py-3 text-sm font-semibold">Purpose</th>
                                <th className="px-6 py-3 text-sm font-semibold">Lab Room</th>
                                <th className="px-6 py-3 text-sm font-semibold">Status</th>
                                <th className="px-6 py-3 text-sm font-semibold">Date</th>
                                <th className="px-6 py-3 text-sm font-semibold">Time Started</th>
                                <th className="px-6 py-3 text-sm font-semibold">Time Ended</th>
                                <th className="px-6 py-3 text-sm font-semibold text-center">
                                    Your Feedback
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {sessions.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-6 text-gray-500">
                                        No sessions found.
                                    </td>
                                </tr>
                            ) : (
                                sessions.map((s) => {
                                    const started = s.created_at ? new Date(s.created_at) : null;
                                    const ended = s.ended_at ? new Date(s.ended_at) : null;

                                    return (
                                        <tr
                                            key={s.sit_in_id}
                                            className="border-t border-[#E5E7EB] hover:bg-[#F9FAFB] transition"
                                        >
                                            <td className="px-6 py-4 text-sm">
                                                {s.sit_in_id}
                                            </td>

                                            <td className="px-6 py-4 text-sm font-medium">
                                                {s.purpose}
                                            </td>

                                            <td className="px-6 py-4 text-sm">
                                                {s.lab_room}
                                            </td>

                                            <td className="px-6 py-4 text-sm">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold
                                                    ${s.status === "Active"
                                                        ? "bg-green-100 text-green-700"
                                                        : s.status === "Ended"
                                                        ? "bg-gray-200 text-gray-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}>
                                                    {s.status}
                                                </span>
                                            </td>

                                            <td className="px-6 py-4 text-sm">
                                                {started ? started.toLocaleDateString() : "—"}
                                            </td>

                                            <td className="px-6 py-4 text-sm">
                                                {started
                                                    ? started.toLocaleTimeString([], {
                                                        hour: "2-digit",
                                                        minute: "2-digit"
                                                    })
                                                    : "—"}
                                            </td>

                                            <td className="px-6 py-4 text-sm">
                                                {ended
                                                    ? ended.toLocaleTimeString([], {
                                                        hour: "2-digit",
                                                        minute: "2-digit"
                                                    })
                                                    : "—"}
                                            </td>

                                            <td className="px-6 py-4 text-sm text-center">
                                                {s.status === "Ended" ? (
                                                    s.feedback ? (
                                                        // <span className="text-green-600 text-xs font-semibold">
                                                        //     Submitted
                                                        // </span>
                                                        <div className="text-left">{s.feedback}</div>
                                                    ) : (
                                                        <button
                                                            onClick={() => openFeedbackModal(s.sit_in_id)}
                                                            className="bg-[#4A2C8F] text-white px-3 py-1 rounded-md text-xs hover:opacity-90"
                                                        >
                                                            Give Feedback
                                                        </button>
                                                    )
                                                ) : (
                                                    <span className="text-gray-400 text-xs">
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

            {/* MODAL */}
            {openModal && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
                    <div className="bg-white p-[1.5rem] rounded-[15px] w-[400px]">

                        <p className="text-lg font-semibold mb-[1rem]">
                            Input Feedback
                        </p>

                        <textarea
                            className="w-full border p-2 rounded-md text-sm h-[120px]"
                            value={feedbackText}
                            onChange={(e) => setFeedbackText(e.target.value)}
                            placeholder="Write your feedback..."
                        />

                        <div className="flex justify-end gap-2 mt-3">
                            <button
                                onClick={() => setOpenModal(false)}
                                className="px-3 py-1 text-sm bg-gray-200 rounded-md"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={submitFeedback}
                                className="px-3 py-1 text-sm bg-[#4A2C8F] text-white rounded-md"
                            >
                                Submit
                            </button>
                        </div>

                    </div>
                </div>
            )}

        </div>
    );
}