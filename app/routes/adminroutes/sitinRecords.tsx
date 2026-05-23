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

    return (
        <div className="main-div dm-font">
            <AdminNavbar chosen="records"/>
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)}/>}
            <div className="w-full">
                <AdminSearchBar openModal={() => setShowModal(true)} />
                <div className="bg-[#F9FAFB] h-[calc(100vh-60px)] p-[2rem]">
                    <p className="text-2xl font-bold mb-4">Sit-In Records</p>

                    <table className="w-full bg-white rounded-[20px] overflow-hidden border border-[#E5E7EB]">
                        <thead className="bg-[#F3F4F6]">
                            <tr className="text-left">
                                <th className="px-6 py-3 text-sm font-semibold">Sit-In ID</th>
                                <th className="px-6 py-3 text-sm font-semibold">Student ID</th>
                                <th className="px-6 py-3 text-sm font-semibold">Name</th>
                                
                                <th className="px-6 py-3 text-sm font-semibold">Lab Room</th>
                                <th className="px-6 py-3 text-sm font-semibold">PC #</th>
                                <th className="px-6 py-3 text-sm font-semibold">Status</th>
                                <th className="px-6 py-3 text-sm font-semibold">Date</th>
                                <th className="px-6 py-3 text-sm font-semibold">Feedback</th>
                            </tr>
                        </thead>

                        <tbody>
                            {records.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-6 text-gray-500">
                                        No sit-in records found.
                                    </td>
                                </tr>
                            ) : (
                                records.map((rec) => (
                                    <tr
                                        key={rec.sit_in_id}
                                        className="border-t border-[#E5E7EB] hover:bg-[#F9FAFB] transition"
                                    >
                                        <td className="px-6 py-4 text-sm">{rec.sit_in_id}</td>
                                        <td className="px-6 py-4 text-sm">{rec.id_num}</td>
                                        <td className="px-6 py-4 text-sm font-medium">
                                            {rec.first_name} {rec.last_name}
                                        </td>
                                        
                                        <td className="px-6 py-4 text-sm">{rec.lab_room}</td>
                                        <td className="px-6 py-4 text-sm font-medium">
                                            PC {rec.pc_num}
                                        </td>
                                        
                                        <td className="px-6 py-4 text-sm">
                                            <span className={`px-3 py-1 rounded-full text-xs font-semibold
                                                ${rec.status === "Active" ? "bg-green-100 text-green-700" :
                                                  rec.status === "Ended" ? "bg-gray-200 text-gray-700" :
                                                  "bg-red-100 text-red-700"}`}>
                                                {rec.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            {new Date(rec.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm">
                                            <button
                                                onClick={() => setSelectedFeedback(rec)}
                                                className="text-[#4A2C8F] font-semibold hover:underline"
                                            >
                                                View Details
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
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
        </div>
    );
}