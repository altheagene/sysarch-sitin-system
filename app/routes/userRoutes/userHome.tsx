import { useEffect, useState } from "react";
import { redirect } from "react-router";
import Navbar from "~/components/navbar";
import { useLocation } from "react-router";
import SERVER from "../../config";


export default function UserUI(){
    
    const location = useLocation();
    const server = import.meta.env.REACT_APP_SERVER;
    
    const [userInfo, setUserInfo] = useState(null); 
    const [announcements, setAnnouncements] = useState([]);
    const [notifications, setNotifications] = useState(0);
    const [unread, setUnread] = useState([]);

    useEffect(() => {
        fetch(`${SERVER}/api/me`, {
            credentials: "include"
        })
        .then(res => {
            if (!res.ok) {
                window.location.href = "/login";
            }
            return res.json();
        })
        .then(data => {
            if (!data.loggedIn) {
                window.location.href = "/login";
            }
        });
    }, []);
    useEffect(() => {
        
        fetch(`${SERVER}/getaccinfo`, {
                method: 'POST',
                credentials: 'include'
            })
                .then(res => res.json())
                .then(data => setUserInfo(data));

        fetch(`${SERVER}/api/announcements`)
            .then(res => res.json())
            .then(data => setAnnouncements(data.announcements))

        fetch(`${SERVER}/api/getunread`, {
            credentials: "include"
        })
        .then(res => res.json())
        .then(data => setUnread(data.unread));
    }, []);

    console.log(userInfo?.photo_path)
    console.log(announcements)
    console.log(notifications)
    console.log(unread)

    return(
        <div className="main-div dm-font">
            <Navbar chosen="dashboard"/>
            <div className="w-full pb-[2rem]">
                <div className="bg-white h-[55px] border-b-[#E5E7EB] border flex items-center px-[1rem]">
                    <p className="font-semibold text-xl">Student Dashboard</p>
                </div>
                <div className="bg-[#F9FAFB] h-[calc(100vh-55px)] p-[2rem] overflow-auto">
                    {/* PROFILE CARD */}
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
                                <p className="opacity-60 font-medium text-sm">Remaining sessions: {userInfo?.sessions}</p>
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
                        <div className="flex-1 bg-white rounded-[20px] border border-[#E5E7EB] overflow-hidden shadow-sm">
    <div className="px-[1.5rem] py-[1.2rem] flex flex-col gap-[1rem]">

        {/* HEADER */}
        <div className="flex items-center gap-[0.6rem]">
            <span className="bi bi-megaphone text-[#4A2C8F] text-lg"></span>
            <p className="text-lg font-semibold text-[#2D1B69]">
                Announcements
            </p>
        </div>

        {/* CONTENT */}
        {announcements.length === 0 ? (
            <p className="text-sm text-gray-500 italic">
                No new announcements for now.
            </p>
        ) : (
            <div className="flex flex-col gap-[0.8rem]">

                {announcements.map((item) => (
                    <div
                        key={item.id}
                        className={`p-[0.9rem] rounded-[12px] ${unread.includes(item.id) ? "bg-purple-50" : "bg-white"}  border border-[#E5E7EB] hover:bg-[#F9FAFB] transition`}
                    >

                        {/* TITLE */}
                        <p className="font-semibold text-[#2D1B69] text-sm">
                            {item.title}
                        </p>

                        {/* BODY */}
                        <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                            {item.body}
                        </p>

                        {/* DATE */}
                        <p className="text-xs text-gray-400 mt-2">
                            {new Date(item.created_at).toLocaleString()}
                        </p>

                    </div>
                ))}

            </div>
        )}
    </div>
</div>

                        {/* RULES */}
                       <div className="flex-1 bg-white rounded-[20px] border border-[#E5E7EB] overflow-hidden shadow-sm">
    <div className="px-[1.5rem] py-[1.2rem] flex flex-col gap-[1rem]">

        {/* HEADER */}
        <div className="border-b pb-3">
            <p className="text-xl font-semibold text-[#111827]">
                College of Information & Computer Studies
            </p>
            <p className="text-sm text-gray-500">
                Laboratory Rules and Regulations
            </p>
        </div>

        {/* CONTENT */}
        <div className="text-sm leading-relaxed flex flex-col gap-3 max-h-[420px] overflow-auto pr-2 text-gray-700">

            <p className="text-gray-600">
                To avoid embarrassment and maintain camaraderie with your friends and superiors at our laboratories, please observe the following:
            </p>

            <ol className="list-decimal pl-5 flex flex-col gap-2">
                <li>Maintain silence, proper decorum, and discipline inside the laboratory. Mobile phones and other personal equipment must be switched off.</li>
                <li>Games are not allowed inside the lab. This includes computer-related games, card games and other games that may disturb the operation of the lab.</li>
                <li>Surfing the Internet is allowed only with the permission of the instructor. Downloading and installing of software are strictly prohibited.</li>
                <li>Getting access to other websites not related to the course is not allowed.</li>
                <li>Deleting computer files, programs, and applications is strictly prohibited.</li>
                <li>Observe computer time usage carefully. A fifteen-minute allowance is given for each use. Otherwise, the unit will be given to those who wish to sit-in.</li>

                <li>
                    Observe proper decorum while inside the laboratory:
                    <ul className="list-disc pl-5 mt-2 space-y-1 text-gray-600">
                        <li>Do not enter the lab unless the instructor is present.</li>
                        <li>All bags and knapsacks must be deposited at the counter.</li>
                        <li>Follow the seating arrangement of your instructor.</li>
                        <li>At the end of class, all software programs must be closed.</li>
                        <li>Return all chairs to their proper places after using.</li>
                    </ul>
                </li>

                <li>Chewing gum, eating, drinking, smoking, and vandalism are prohibited inside the lab.</li>
                <li>Anyone causing a continual disturbance will be asked to leave the lab.</li>
                <li>Persons exhibiting hostile or threatening behavior will be asked to leave the lab.</li>
                <li>For serious offense, the lab personnel may call the Civil Security Office (CSU).</li>
                <li>Any technical problem must be reported to the laboratory supervisor or instructor immediately.</li>
            </ol>

            {/* DISCIPLINARY SECTION */}
            <div className="border-t pt-3 mt-2">
                <p className="font-semibold text-red-600">
                    Disciplinary Action
                </p>
                <p className="text-sm text-gray-600">
                    Students who violate the laboratory rules may be subject to disciplinary action,
                    including suspension of laboratory privileges depending on the severity of the offense.
                </p>
            </div>

        </div>
    </div>
</div>
                    </div>
                </div>                
            </div>
            
        </div>
    )
}