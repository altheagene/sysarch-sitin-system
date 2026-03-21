import AdminNavbar from "~/components/adminNavbar"
import SearchModal from "~/components/searchModal"
import { useState, useEffect } from "react";

export default function CurrentSitIn(){
    const [showModal , setShowModal] = useState(false);
    const [sitIns, setSitIns] = useState([]);
    const [rowsPerPage, setRowsPerPage] = useState(10);

   
    useEffect(() => {
        fetch("http://127.0.0.1:5000/api/getsitins")
            .then(res => res.json())
            .then(data => {
                // If backend returns { success: true, sit_ins: [...] }
                setSitIns(data.sit_ins || []); 
            })
            .catch(err => {
                console.error(err);
                setSitIns([]); // fallback to empty array
            });
    }, []);

    async function handleEndSitIn(sitInId: number, idNum: string) {
        try {
            const res = await fetch(`http://127.0.0.1:5000/api/endsitin/${sitInId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_num: idNum }) // subtract session from user
            });

            const data = await res.json();

            if (res.ok) {
            alert("Sit-In ended successfully!");
            // Refresh sit-ins list
            setSitIns(prev => prev.filter(s => s.sit_in_id !== sitInId));
            } else {
            alert("Error: " + data.message);
            }
        } catch (err) {
            alert("Error connecting to server");
        }
        }

    console.log(sitIns)
    return(
        <div className="main-div dm-font">
            <AdminNavbar chosen="sit-in"/>
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} />}

            <div className="w-full">
                {/* SEARCH */}
                <div className="bg-white h-[60px] border-b-[#E5E7EB] border flex items-center px-[1.5rem]">
                    <div className="relative flex items-center w-[50%] max-w-[700px] h-[70%]">
                        <span className="absolute bi bi-search top-[0.5rem] left-[0.5rem] opacity-60"></span>
                        <input
                            onClick={() => setShowModal(true)}
                            className="h-full w-full bg-[#F3F4F6] border-[#D1D5DB]  border rounded-[10px] pl-[2rem]"
                            placeholder="Search student"
                        />
                    </div>
                </div>

                {/* TABLE */}
                <div className="bg-white p-6 rounded-[20px] border-[#E5E7EB] mt-4">
                    <div className="flex justify-between items-center mb-4">
                        <p className="text-2xl font-bold">Current Sit-In</p>
                        <div className="flex items-center gap-2 text-sm">
                            <label>Rows per page:</label>
                            <select
                                value={rowsPerPage}
                                onChange={(e) => setRowsPerPage(Number(e.target.value))}
                                className="border border-gray-300 rounded px-2 py-1"
                            >
                                <option value={10}>10</option>
                                <option value={25}>25</option>
                                <option value={50}>50</option>
                            </select>
                        </div>
                    </div>

                    <table className="w-full overflow-hidden border border-gray-200">
                        <thead className="bg-[#F3F4F6]">
                            <tr className="text-left">
                                <th className="px-6 py-3 text-sm font-semibold">Sit-In ID</th>
                                <th className="px-6 py-3 text-sm font-semibold">Name</th>
                                <th className="px-6 py-3 text-sm font-semibold">Student ID</th>
                                <th className="px-6 py-3 text-sm font-semibold">Purpose</th>
                                <th className="px-6 py-3 text-sm font-semibold">Lab/Room</th>
                                <th className="px-6 py-3 text-sm font-semibold">Sessions</th>
                                <th className="px-6 py-3 text-sm font-semibold">Status</th>
                                <th className="px-6 py-3 text-sm font-semibold">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {sitIns.length === 0 ? (
                                <tr>
                                <td colSpan={8} className="text-center py-6 text-gray-500">
                                    No sit-in entries available.
                                </td>
                                </tr>
                            ) : (
                                sitIns.slice(0, rowsPerPage).map((sit) => (
                                <tr key={sit.sit_in_id} className="border-t">
                                    <td className="px-6 py-3">{sit.sit_in_id}</td>
                                    <td className="px-6 py-3">{`${sit.first_name} ${sit.middle_name} ${sit.last_name}`}</td>
                                    <td className="px-6 py-3">{sit.id_num}</td>
                                    <td className="px-6 py-3">{sit.purpose}</td>
                                    <td className="px-6 py-3">{sit.lab_room}</td>
                                    <td className="px-6 py-3">{sit.remaining_sessions}</td>
                                    <td className="px-6 py-3">{sit.status}</td>
                                    <td className="px-6 py-3">
                                     <button
                                            onClick={() => handleEndSitIn(sit.sit_in_id, sit.id_num)}
                                            className="px-3 py-1 bg-red-600 text-white rounded text-sm"
                                        >
                                            End
                                    </button>
                                    </td>
                                </tr>
                                ))
                            )}
                            </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}