import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
import SERVER from "../../config";

export default function AllSitInRecords() {
    const server = import.meta.env.REACT_APP_SERVER;
    const [records, setRecords] = useState<any[]>([]);
    const [showModal , setShowModal] = useState(false);
    const [selectedFeedback, setSelectedFeedback] = useState<any>(null);
    const [selectedStudent, setSelectedStudent] = useState<any>(null);
    const [addingPoints, setAddingPoints] = useState(false);
    const pointOptions = [5, 10, 15, 20, 50];
    useEffect(() => {
        fetch(`${SERVER}/api/getsitinrecords`,
            {
                credentials: 'include'
            }
        )
            .then(res => res.json())
            .then(data => {
                setRecords(Array.isArray(data.records) ? data.records : []);
            })
            .catch(err => {
                console.error(err);
                setRecords([]);
            });
    }, []);

    console.log(selectedFeedback)

    async function handleAddPoints(points: number) {
        if (!selectedStudent) return;

        setAddingPoints(true);

        try {
            const res = await fetch(
                `${SERVER}/api/students/${selectedStudent.id_num}/add-points`,
                {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    credentials: "include",
                    body: JSON.stringify({ points: points, sit_in_id: selectedStudent.sit_in_id }),
                }
            );

            const data = await res.json();

            if (data.success) {
                alert(`+${points} points added to ${selectedStudent.first_name}`);
                setSelectedStudent(null);
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.log(err);
        }

        setAddingPoints(false);
    }

    async function handleDeleteRecord(sit_in_id: number) {
        const confirmDelete = window.confirm(
            "⚠️ Are you sure you want to delete this sit-in record?\nThis action cannot be undone."
        );

        if (!confirmDelete) return;

        try {
            const res = await fetch(`${SERVER}/api/deletesitin/${sit_in_id}`, {
                method: "DELETE",
                credentials: "include",
            });

            const data = await res.json();

            if (data.success) {
                setRecords(prev => prev.filter(r => r.sit_in_id !== sit_in_id));
            } else {
                alert(data.message);
            }
        } catch (err) {
            console.error(err);
            alert("Failed to delete record");
        }
    }

    return (
        <div className="main-div dm-font">
            <AdminNavbar chosen="records"/>
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)}/>}
            <div className="w-full">
                <AdminSearchBar openModal={() => setShowModal(true)} />
                <div className="bg-page h-[calc(100vh-60px)] p-[2rem]">
                    <div className="mb-6">
                        <h1 className="text-xl font-bold text-primary tracking-tight">Sit-In Records</h1>
                        <p className="text-sm text-secondary mt-0.5">View Sit-In records </p>
                    </div>

                   <div className="bg-card rounded-2xl border border-default shadow-sm overflow-hidden">
                        {/* HEADER */}
                        {/* <div className="px-6 py-4 border-b border-[#F3F4F6] flex items-center justify-between">
                            <div>
                                
                                <p className="text-xs text-gray-400">
                                    {records.length} total records
                                </p>
                            </div>
                        </div> */}

                        {/* TABLE */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">

                            <thead className="bg-surface text-left">
                                <tr className="text-xs text-gray-500 uppercase tracking-wider">
                                <th className="px-6 py-3 font-semibold">Sit-In ID</th>
                                <th className="px-6 py-3 font-semibold">Student</th>
                                <th className="px-6 py-3 font-semibold">Lab</th>
                                <th className="px-6 py-3 font-semibold">PC</th>
                                <th className="px-6 py-3 font-semibold">Status</th>
                                <th className="px-6 py-3 font-semibold">Date</th>
                                <th className="px-6 py-3 font-semibold text-right">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[#F3F4F6]">

                                {records.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-14 text-gray-400">
                                    No sit-in records found
                                    </td>
                                </tr>
                                ) : (
                                records.map((rec) =>  (
                                    <tr
                                    key={rec.sit_in_id}
                                    className="hover-surface transition border-b border-default"
                                    >

                                    {/* ID */}
                                    <td className="px-6 py-4 font-mono text-xs text-gray-500">
                                        #{rec.sit_in_id}
                                    </td>

                                    {/* STUDENT */}
                                    <td className="px-6 py-4">
                                        <div>
                                        <p className="font-medium text-primary">
                                            {rec.first_name} {rec.last_name}
                                        </p>
                                        <p className="text-xs text-secondary">{rec.id_num}</p>
                                        </div>
                                    </td>

                                    {/* LAB */}
                                    <td className="px-6 py-4">
                                        <span className="px-3 py-1 rounded-full bg-[#EDE9FB] text-[#4A2C8F] text-xs font-semibold">
                                        {rec.lab_room}
                                        </span>
                                    </td>

                                    {/* PC */}
                                    <td className="px-6 py-4 text-gray-600">
                                        PC {rec.pc_num}
                                    </td>

                                    {/* STATUS */}
                                    <td className="px-6 py-4">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${
                                                rec.status === "Active"
                                                    ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300"
                                                    : rec.status === "Ended"
                                                    ? "bg-sky-100 text-sky-700 dark:bg-sky-900 dark:text-sky-300"
                                                    : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-300"
                                            }`}>
                                        {rec.status}
                                        </span>
                                    </td>

                                    {/* DATE */}
                                    <td className="px-6 py-4 text-gray-500 text-xs">
                                        {new Date(rec.created_at).toLocaleString()}
                                    </td>

                                    {/* ACTION */}
                                    <td className="px-6 py-4 text-right">
                                        <button
                                        onClick={() => setSelectedFeedback(rec)}
                                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold
                                        bg-[#F5F3FF] text-[#4A2C8F] hover:bg-[#EDE9FB] transition"
                                        >
                                        <span className="bi bi-eye" />
                                        View
                                        </button>
                                            {rec.POINTS_GIVEN !== 1  && (
                                                
                                                <button
                                                
                                                
                                                    onClick={() => setSelectedStudent(rec)}
                                                    className="ml-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold
                                                    bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition"
                                                >
                                                    <span className="bi bi-plus-circle" />
                                                    Add Points
                                                </button>
                                            )}
                                        <button
    onClick={() => handleDeleteRecord(rec.sit_in_id)}
    className="ml-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-semibold
    bg-red-50 text-red-700 hover:bg-red-100 transition"
>
    <span className="bi bi-trash" />
    Delete
</button>
                                    </td>

                                    </tr>
                                ))
                                )}

                            </tbody>
                            </table>
                        </div>
                        </div>
                    {selectedFeedback && (
                        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

                            <div className="bg-white w-[520px] rounded-[20px] shadow-lg p-[1.5rem] relative max-h-[80vh] overflow-auto">

                                {/* CLOSE */}
                                <button
                                    onClick={() => setSelectedFeedback(null)}
                                    className="absolute top-3 right-3 text-gray-500 hover:text-black"
                                >
                                    ✕
                                </button>

                                {/* HEADER */}
                                <div className="flex items-center gap-[0.5rem] mb-[1rem]">
                                    <span className="bi bi-chat-left-text text-[#4A2C8F] text-xl"></span>
                                    <p className="text-lg font-semibold">Session Details</p>
                                </div>

                                {/* USER INFO */}
                                <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[12px] p-[1rem] mb-[1rem]">
                                    <p className="text-sm font-semibold text-[#2D1B69] mb-1">
                                        Student Information
                                    </p>
                                    <p className="text-sm">
                                        {selectedFeedback.first_name} {selectedFeedback.last_name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        ID: {selectedFeedback.id_num}
                                    </p>
                                </div>

                                {/* SIT-IN INFO */}
                                <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[12px] p-[1rem] mb-[1rem]">
                                    <p className="text-sm font-semibold text-[#2D1B69] mb-2">
                                        Sit-In Details
                                    </p>

                                    <div className="grid grid-cols-2 gap-2 text-sm">

                                        <p>
                                            <span className="text-gray-500">Purpose:</span>{" "}
                                            {selectedFeedback.purpose}
                                        </p>

                                        <p>
                                            <span className="text-gray-500">Lab Room:</span>{" "}
                                            {selectedFeedback.lab_room}
                                        </p>

                                        <p>
                                            <span className="text-gray-500">PC Number:</span>{" "}
                                            PC {selectedFeedback.pc_num}
                                        </p>
                                        <p>
                                            <span className="text-gray-500">Status:</span>{" "}
                                            {selectedFeedback.status}
                                        </p>

                                        <p>
                                            <span className="text-gray-500">Session:</span>{" "}
                                            {selectedFeedback.sessions}
                                        </p>

                                    {/* DATE + TIME ROW */}
                                        {selectedFeedback && (
                                            <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

                                                <div className="bg-white w-[540px] rounded-[20px] shadow-lg p-[1.5rem] relative max-h-[80vh] overflow-auto">

                                                    {/* CLOSE */}
                                                    <button
                                                        onClick={() => setSelectedFeedback(null)}
                                                        className="absolute top-3 right-3 text-gray-500 hover:text-black"
                                                    >
                                                        ✕
                                                    </button>

                                                    {/* HEADER */}
                                                    <div className="flex items-center gap-[0.6rem] mb-[1.2rem]">
                                                        <span className="bi bi-chat-left-text text-[#4A2C8F] text-xl"></span>
                                                        <p className="text-lg font-semibold">Session Details</p>
                                                    </div>

                                                    {/* USER INFO */}
                                                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[12px] p-[1rem] mb-[1rem]">
                                                        <p className="text-sm font-semibold text-[#2D1B69] mb-2">
                                                            Student Information
                                                        </p>

                                                        <p className="text-sm font-medium">
                                                            {selectedFeedback.first_name} {selectedFeedback.last_name}
                                                        </p>

                                                        <p className="text-xs text-gray-500 mt-1">
                                                            ID: {selectedFeedback.id_num}
                                                        </p>
                                                    </div>

                                                    {/* SESSION INFO */}
                                                    <div className="bg-[#F9FAFB] border border-[#E5E7EB] rounded-[12px] p-[1rem] mb-[1rem]">

                                                        <p className="text-sm font-semibold text-[#2D1B69] mb-3">
                                                            Sit-In Details
                                                        </p>

                                                        {/* BASIC INFO GRID */}
                                                        <div className="grid grid-cols-2 gap-3 text-sm mb-3">

                                                            <p><span className="text-gray-500">Purpose:</span> {selectedFeedback.purpose}</p>

                                                            <p><span className="text-gray-500">Lab Room:</span> {selectedFeedback.lab_room}</p>

                                                            <p><span className="text-gray-500">Status:</span> {selectedFeedback.status}</p>

                                                            <p><span className="text-gray-500">Session:</span> {selectedFeedback.sessions}</p>
                                                        </div>

                                                        {/* TIME ROW (CLEANER LAYOUT) */}
                                                        <div className="grid grid-cols-3 gap-3 text-sm border-t border-[#E5E7EB] pt-3">

                                                            <p>
                                                                <span className="text-gray-500 block text-xs">Date</span>
                                                                {selectedFeedback.created_at
                                                                    ? new Date(selectedFeedback.created_at + "Z").toLocaleDateString("en-PH", {
                                                                        timeZone: "Asia/Manila"
                                                                    })
                                                                    : "—"}
                                                            </p>

                                                            <p>
                                                                <span className="text-gray-500 block text-xs">Start Time</span>
                                                                {selectedFeedback.created_at
                                                                    ? new Date(selectedFeedback.created_at + "Z").toLocaleTimeString("en-PH", {
                                                                        timeZone: "Asia/Manila",
                                                                        hour: "2-digit",
                                                                        minute: "2-digit",
                                                                        hour12: true
                                                                    })
                                                                    : "—"}
                                                            </p>

                                                            <p>
                                                                <span className="text-gray-500 block text-xs">End Time</span>
                                                                {selectedFeedback.ended_at
                                                                    ? new Date(selectedFeedback.ended_at + "Z").toLocaleTimeString("en-PH", {
                                                                        timeZone: "Asia/Manila",
                                                                        hour: "2-digit",
                                                                        minute: "2-digit",
                                                                        hour12: true
                                                                    })
                                                                    : "—"}
                                                            </p>

                                                        </div>
                                                    </div>

                                                    {/* FEEDBACK */}
                                                    <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[1rem]">

                                                        <p className="text-sm font-semibold text-[#2D1B69] mb-2">
                                                            Feedback
                                                        </p>

                                                        {selectedFeedback.feedback ? (
                                                            <p className="text-sm text-gray-700 leading-relaxed">
                                                                {selectedFeedback.feedback}
                                                            </p>
                                                        ) : (
                                                            <p className="text-sm text-gray-400 italic">
                                                                No feedback provided yet.
                                                            </p>
                                                        )}
                                                    </div>

                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* FEEDBACK */}
                                <div className="bg-white border border-[#E5E7EB] rounded-[12px] p-[1rem]">
                                    <p className="text-sm font-semibold text-[#2D1B69] mb-2">
                                        Feedback
                                    </p>

                                    {selectedFeedback.feedback ? (
                                        <p className="text-sm text-gray-700 leading-relaxed">
                                            {selectedFeedback.feedback}
                                        </p>
                                    ) : (
                                        <p className="text-sm text-gray-400 italic">
                                            No feedback provided yet.
                                        </p>
                                    )}
                                </div>

                            </div>
                        </div>
                    )}
                </div>
            </div>
            {selectedStudent && (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        <div className="bg-white w-[420px] rounded-2xl shadow-lg p-6 relative">

            {/* close */}
            <button
                onClick={() => setSelectedStudent(null)}
                className="absolute top-3 right-3 text-gray-500 hover:text-black"
            >
                ✕
            </button>

            <h2 className="text-lg font-semibold mb-1">Give Points</h2>
            <p className="text-xs text-gray-500 mb-4">
                {selectedStudent.first_name} {selectedStudent.last_name}
            </p>

            <div className="grid grid-cols-3 gap-2">
                {pointOptions.map((p) => (
                    <button
                        key={p}
                        onClick={() => handleAddPoints(p)}
                        disabled={addingPoints}
                        className="px-3 py-2 rounded-lg text-sm font-semibold
                        bg-violet-50 text-violet-700 hover:bg-violet-100 transition disabled:opacity-50"
                    >
                        +{p}
                    </button>
                ))}
            </div>

            <button
                onClick={() => setSelectedStudent(null)}
                className="mt-4 w-full px-3 py-2 text-sm rounded-lg border border-gray-200 hover:bg-gray-50"
            >
                Cancel
            </button>
        </div>
    </div>
)}
        </div>
    );
}