import { Outlet } from "react-router";
import AdminNavbar from "~/components/adminNavbar";
import { useEffect, useState } from "react";
import SearchModal from "~/components/searchModal";

export default function UserUI(){
    const [userInfo, setUserInfo] = useState(null); 
    const API_URL = import.meta.env.VITE_API_URL;
    const user = JSON.parse(sessionStorage.getItem('user'));
    const [showModal , setShowModal] = useState(false);

    useEffect(() => {
    
            const token = sessionStorage.getItem('token')
            fetch('http://127.0.0.1:5000/getaccinfo',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type' : 'application/json',
                        'Authorization' : `Bearer ${token}`
                    },
                    body: JSON.stringify({email: user.email, role: user.role})
                }
            ).then(res => res.json()).then(data => setUserInfo(data));
        }, []);
    
    return(
        <div className="main-div dm-font">
            <AdminNavbar chosen="home"/>
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)}/>}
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
                    <p className="font-semibold text-2xl mb-[1rem]">Admin Dashboard</p>
                    

                    {/* ANNOUNCEMENTS */}
    
                    <div className="bg-white rounded-[20px] border border-[#E5E7EB] p-6 w-full max-w-[700px]">
                        <p className="text-xl font-semibold mb-2 flex items-center gap-2">
                            <span className="bi bi-megaphone"></span>
                            Post Announcement
                        </p>
                        <p className="text-sm opacity-70 mb-4">
                            Announcements will be visible to all students on their dashboard.
                        </p>

                        <div className="flex flex-col gap-3">
                            <input
                                className="log-reg-input"
                                placeholder="Announcement Title"
                            />

                            <textarea
                                className="log-reg-input h-[120px] resize-none"
                                placeholder="Write your announcement here..."
                            ></textarea>

                            <div className="flex justify-end">
                                <button className="bg-[#2D1B69] text-white px-5 py-2 rounded-lg">
                                    Post Announcement
                                </button>
                            </div>
                        </div>
                    </div>

                </div>                
            </div>
            
        </div>
    )
}