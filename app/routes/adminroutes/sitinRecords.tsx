import { useEffect, useState } from "react";
import AdminNavbar from "~/components/adminNavbar";
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
import SERVER from "../../config";

export default function AllSitInRecords() {
    const server = import.meta.env.REACT_APP_SERVER;
    const [records, setRecords] = useState<any[]>([]);
    const [showModal , setShowModal] = useState(false);
    useEffect(() => {
        fetch(`${SERVER}/api/getsitinrecords`)
            .then(res => res.json())
            .then(data => {
                setRecords(Array.isArray(data.records) ? data.records : []);
            })
            .catch(err => {
                console.error(err);
                setRecords([]);
            });
    }, []);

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
                                <th className="px-6 py-3 text-sm font-semibold">Purpose</th>
                                <th className="px-6 py-3 text-sm font-semibold">Lab Room</th>
                                <th className="px-6 py-3 text-sm font-semibold">Session</th>
                                <th className="px-6 py-3 text-sm font-semibold">Status</th>
                                <th className="px-6 py-3 text-sm font-semibold">Date</th>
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
                                        <td className="px-6 py-4 text-sm">{rec.purpose}</td>
                                        <td className="px-6 py-4 text-sm">{rec.lab_room}</td>
                                        <td className="px-6 py-4 text-sm">{rec.sessions}</td>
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
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}