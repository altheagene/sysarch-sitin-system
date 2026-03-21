import { Outlet } from "react-router";
import AdminNavbar from "~/components/adminNavbar";
import { useEffect, useState } from "react";
import SearchModal from "~/components/searchModal";

export default function UserUI(){

    const user = JSON.parse(sessionStorage.getItem('user'));
        const [userInfo, setUserInfo] = useState(null); 
        const [showModal , setShowModal] = useState(false);

        useEffect(() => {
    
            const token = sessionStorage.getItem('token')
            console.log(token)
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

        console.log(showModal)
    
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
                    {/* PROFILE CARD */}
                    <div className="w-[full] bg-white rounded-[20px] border-[#E5E7EB] border  overflow-hidden">
                        <div className="h-[30px] bg-[#4A2C8F]"></div>
                        <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                            <div className="h-[60px] w-[60px] rounded-[50%] bg-[#2D1B69]">
                                <img></img>
                            </div>
                            <div className="">
                                <p className="text-xl font-semibold">Juan Dela Cruz</p>
                                <p className="opacity-60 font-medium text-sm">Student ID: 23827876</p>
                                <div className="flex gap-[0.7rem] font-semibold text-[0.8rem] mt-[0.7rem]">
                                    <p className="flex items-center justify-center h-[30px] text-[#4A2C8F] bg-[#EDE9FB] px-[0.8rem] rounded-[20px]">Computer Science</p>
                                    <p className="flex items-center justify-center h-[30px] text-[#E8B400] bg-[#F5C518]/20 px-[0.8rem] rounded-[20px]">3rd Year</p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-[0.7rem]">
                                <div className="flex h-[50px] gap-[0.5rem]">
                                    <div className="flex items-center justify-center w-[40px] h-[40px] bg-[#EDE9FB] rounded-[10px]">
                                        <span className="bi bi-envelope text-[#4A2C8F]"></span>
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-xs">Email</p>
                                        <p className="font-medium">juandelacruz@gmail.com</p>
                                    </div>
                                </div>

                                <div className="flex h-[50px] gap-[0.8rem]">
                                    <div className="flex items-center justify-center w-[40px] h-[40px] bg-[#EDE9FB] rounded-[10px]">
                                        <span className="bi bi-house text-[#4A2C8F]"></span>
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-xs">Address</p>
                                        <p className="font-medium">Paris, Texas</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                    </div>
                    <div>
                        {/* ANNOUNCEMENTS */}
                        <div>

                        </div>

                        {/* IDK WHAT GOES HERE */}
                        <div>
                            
                        </div>
                    </div>
                </div>                
            </div>
            
        </div>
    )
}