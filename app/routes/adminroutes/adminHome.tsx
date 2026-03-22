import AdminNavbar from "~/components/adminNavbar";
import { useEffect, useState } from "react";
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";

export default function UserUI(){
    const [userInfo, setUserInfo] = useState(null); 
    const [showModal , setShowModal] = useState(false);
    const [purposeData, setPurposeData] = useState([]);

    const user = JSON.parse(sessionStorage.getItem('user'));

    useEffect(() => {
        const token = sessionStorage.getItem('token');

        fetch('http://127.0.0.1:5000/getaccinfo', {
            method: 'POST',
            headers: {
                'Content-Type' : 'application/json',
                'Authorization' : `Bearer ${token}`
            },
            body: JSON.stringify({email: user.email, role: user.role})
        })
        .then(res => res.json())
        .then(data => setUserInfo(data));

        // FETCH PIE CHART DATA
        fetch("http://127.0.0.1:5000/api/sitin-purpose-stats")
            .then(res => res.json())
            .then(data => setPurposeData(data.stats || []));
    }, []);

    const COLORS = ["#4F46E5", "#22C55E", "#F59E0B", "#EF4444", "#06B6D4"];

    return(
        <div className="main-div dm-font">
            <AdminNavbar chosen="home"/>
            {showModal && <SearchModal show={showModal} close={() => setShowModal(false)}/>}

            <div className="w-full">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <div className="bg-[#F9FAFB] h-[calc(100vh-60px)] p-[2rem] overflow-auto">
                    <p className="font-semibold text-2xl mb-[1rem]">Admin Dashboard</p>

                    {/* FLEX CONTAINER */}
                    <div className="flex flex-wrap gap-6">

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

                        {/* PIE CHART */}
                        <div className="bg-white rounded-[20px] border border-[#E5E7EB] p-6 w-full max-w-[500px]">
                            <p className="text-xl font-semibold mb-4">
                                Sit-In Purpose Distribution
                            </p>

                            <ResponsiveContainer width="100%" height={300}>
                                <PieChart>
                                    <Pie
                                        data={purposeData}
                                        dataKey="total"
                                        nameKey="purpose"
                                        cx="50%"
                                        cy="50%"
                                        outerRadius={100}
                                        label
                                    >
                                        {purposeData.map((entry, index) => (
                                            <Cell key={index} fill={COLORS[index % COLORS.length]} />
                                        ))}
                                    </Pie>
                                    <Tooltip />
                                    <Legend />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>

                    </div>
                </div>                
            </div>
        </div>
    )
}