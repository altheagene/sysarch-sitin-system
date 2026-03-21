import AdminNavbar from "~/components/adminNavbar"
import SearchModal from "~/components/searchModal"
import { useState } from "react";

export default function CurrentSitIn(){
     const [showModal , setShowModal] = useState(false);
    

    return(
        <div className="main-div dm-font">
            <AdminNavbar chosen="sit-in"/>
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)} />}
            
            <div className="w-full">
                <div className="bg-white h-[60px] border-b-[#E5E7EB] border flex items-center px-[1.5rem]">
                    <div className="relative flex items-center w-[50%] max-w-[700px] h-[70%]">
                        <span className="absolute bi bi-search top-[0.5rem] left-[0.5rem] opacity-60"></span>
                        <input
                            onClick={() => setShowModal(true)}
                            className="h-full w-full bg-[#F3F4F6] border-[#D1D5DB]  border rounded-[10px] pl-[2rem]"
                            placeholder="Search student"></input>
                    </div>
                </div>
                <div className="bg-[#F9FAFB] h-[calc(100vh-60px)] p-[2rem]">
                    <p className="text-2xl font-bold">Ongoing Sit-In</p>
                    <table>
                        <tr>
                            <td>Sit-In ID</td>
                            <td>Name</td>
                            <td>Student ID</td>
                            <td>Purpose</td>
                            <td>Lab/Room</td>
                            <td>Session</td>
                            <td>Status</td>
                            <td>Actions</td>

                        </tr>
                    </table>
                </div>
            </div>
        </div>
    )
}