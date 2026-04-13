import Navbar from "~/components/navbar"
import UserUI from "./userHome"
import { Link } from "react-router"
import { useEffect, useState } from "react";
import SERVER from "../config";

export default function MyProfile(){
        const server = import.meta.env.REACT_APP_SERVER;
        const [userInfo, setUserInfo] = useState(null); 
        const user = JSON.parse(sessionStorage.getItem('user'));
        useEffect(() => {
    
            const token = sessionStorage.getItem('token')
            fetch(`${SERVER}/getaccinfo`,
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
        <div className="h-dvh w-full bg-white flex dm-font">
            <Navbar chosen='my-profile'></Navbar>
            <div className="w-full">
                <div className="bg-white h-[55px] border-b-[#E5E7EB] border flex items-center px-[1rem]">
                    <p className="font-semibold text-xl"></p>
                </div>
                <div className="bg-[#F9FAFB] h-[calc(100vh-55px)] p-[2rem] overflow-auto">

                    <p className="text-2xl font-bold mb-[1rem]">My Profile</p>
                    <div className="w-[full] bg-white rounded-[20px] border-[#E5E7EB] border  overflow-hidden">
                        <div className="h-[30px] bg-[#4A2C8F]"></div>
                        <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                             <div className="h-[80px] w-[80px] rounded-full overflow-hidden bg-[#2D1B69]">
                                <img
                                    className="h-full w-full object-cover"
                                    src={`${SERVER}/static/${userInfo?.photo_path}`}
                                    alt="Profile"
                                />
                            </div>
                            <div className="">
                                <p className="text-xl font-semibold">{userInfo?.first_name} {userInfo?.middle_name} {userInfo?.last_name}</p>
                                <p className="opacity-60 font-medium text-sm">Student ID: {userInfo?.id_num}</p>
                                <p className="">Remaining Sessions: {userInfo?.sessions}</p>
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

                    <div className="flex justify-end gap-[1rem] mt-[1.5rem]">
                        <Link 
                            to={'/editprofile'}
                            className="px-5 py-2 rounded-[10px] bg-[#4A2C8F] text-white font-medium hover:bg-[#3b2372] transition"
                        >
                            <span className="bi bi-pencil-square mr-2"></span>
                            Edit Profile
                        </Link>

                        <Link 
                            to={'/resetpassword'}
                            className="px-5 py-2 rounded-[10px] border border-[#E5E7EB] font-medium hover:bg-[#F3F4F6] transition"
                        >
                            <span className="bi bi-key mr-2"></span>
                            Reset Password
                        </Link>
                    </div> 
                </div>   
            </div>
        </div>
    )
}