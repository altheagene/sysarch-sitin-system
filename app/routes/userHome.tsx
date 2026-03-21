import { useEffect, useState } from "react";
import { Outlet } from "react-router";
import Navbar from "~/components/navbar";
import { useLocation } from "react-router";


export default function UserUI(){
    const location = useLocation();
    const user = JSON.parse(sessionStorage.getItem('user'));
    const [userInfo, setUserInfo] = useState(null); 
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

    console.log(userInfo?.photo_path)

    return(
        <div className="main-div dm-font">
            <Navbar chosen="dashboard"/>
            <div className="w-full">
                <div className="bg-white h-[55px] border-b-[#E5E7EB] border flex items-center px-[1rem]">
                    <p className="font-semibold text-xl">Student Dashboard</p>
                </div>
                <div className="bg-[#F9FAFB] h-[calc(100vh-55px)] p-[2rem]">
                    {/* PROFILE CARD */}
                    <div className="w-[full] bg-white rounded-[20px] border-[#E5E7EB] border  overflow-hidden">
                        <div className="h-[30px] bg-[#4A2C8F]"></div>
                        <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                            <div className="h-[80px] w-[80px] rounded-full overflow-hidden bg-[#2D1B69]">
                                <img
                                    className="h-full w-full object-cover"
                                    src={`http://127.0.0.1:5000/static/${userInfo?.photo_path}`}
                                    alt="Profile"
                                />
                            </div>
                            <div className="">
                                <p className="text-xl font-semibold">{userInfo?.first_name} {userInfo?.middle_name} {userInfo?.last_name}</p>
                                <p className="opacity-60 font-medium text-sm">Student ID: {userInfo?.id_num}</p>
                                <div className="flex gap-[0.7rem] font-semibold text-[0.8rem] mt-[0.7rem]">
                                    <p className="flex items-center justify-center h-[30px] text-[#4A2C8F] bg-[#EDE9FB] px-[0.8rem] rounded-[20px]">{userInfo?.course}</p>
                                    <p className="flex items-center justify-center h-[30px] text-[#E8B400] bg-[#F5C518]/20 px-[0.8rem] rounded-[20px]">Year {userInfo?.level}</p>
                                </div>
                            </div>
                            <div className="flex flex-col gap-[0.7rem]">
                                <div className="flex h-[50px] gap-[0.5rem]">
                                    <div className="flex items-center justify-center w-[40px] h-[40px] bg-[#EDE9FB] rounded-[10px]">
                                        <span className="bi bi-envelope text-[#4A2C8F]"></span>
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-xs">Email</p>
                                        <p className="font-medium">{userInfo?.email}</p>
                                    </div>
                                </div>

                                <div className="flex h-[50px] gap-[0.8rem]">
                                    <div className="flex items-center justify-center w-[40px] h-[40px] bg-[#EDE9FB] rounded-[10px]">
                                        <span className="bi bi-house text-[#4A2C8F]"></span>
                                    </div>
                                    <div className="flex flex-col">
                                        <p className="text-xs">Address</p>
                                        <p className="font-medium">{userInfo?.address}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        
                    </div>
                    <div className="flex flex-col md:flex-row gap-4 mt-4">
                        {/* ANNOUNCEMENTS */}
                        <div className="flex-1 bg-white rounded-[20px] border border-[#E5E7EB] overflow-hidden">
                            <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                            <p className="text-xl font-semibold flex gap-[1rem]"><span className="bi bi-megaphone"></span>Announcements</p>
                            <p className="text-sm opacity-70">No new announcements for now.</p>
                            {/* Example announcement item */}
                            <div className="border-t pt-2">
                                <p className="font-semibold">Orientation Schedule</p>
                                <p className="text-sm opacity-70">Orientation starts on March 25, 2026.</p>
                            </div>
                            </div>
                        </div>

                        {/* RULES */}
                        <div className="flex-1 bg-white rounded-[20px] border border-[#E5E7EB] overflow-hidden">
                            <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                            <p className="text-xl font-semibold">Rules</p>
                            <p className="text-sm opacity-70">Important guidelines for students.</p>
                            {/* Example rule item */}
                            <div className="border-t pt-2">
                                <p className="text-sm">1. Attendance is mandatory for all classes.</p>
                                <p className="text-sm">2. Students must follow the dress code.</p>
                                <p className="text-sm">3. No use of mobile phones in class.</p>
                            </div>
                            </div>
                        </div>
                        </div>
                </div>                
            </div>
            
        </div>
    )
}