import { useEffect, useState } from "react";
import Navbar from "~/components/navbar";
import SERVER from "../config";

export default function Announcement() {
    const [announcements, setAnnouncements] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${SERVER}/api/announcements`)
            .then(res => res.json())
            .then(data => {
                setAnnouncements(data.announcements || []);
            })
            .catch(err => console.log(err))
            .finally(() => setLoading(false));
    }, []);

    return (
        <div className="main-div dm-font">
            <Navbar chosen="announcements" />

            <div className="w-full pb-[2rem]">
                {/* HEADER */}
                <div className="bg-white h-[55px] border-b-[#E5E7EB] border flex items-center px-[1rem]">
                    <p className="font-semibold text-xl">Announcements</p>
                </div>

                {/* CONTENT */}
                <div className="bg-[#F9FAFB] h-[calc(100vh-55px)] p-[2rem] overflow-auto">
                    
                    {/* CARD */}
                    <div className="bg-white rounded-[20px] border border-[#E5E7EB] overflow-hidden">
                        
                        <div className="px-[1.5rem] py-[1.2rem] flex flex-col gap-[1rem]">
                            
                            <div className="flex items-center gap-[0.7rem]">
                                <span className="bi bi-megaphone text-[#4A2C8F] text-xl"></span>
                                <p className="text-xl font-semibold">Latest Announcements</p>
                            </div>

                            {/* CONTENT */}
                            {loading ? (
                                <p className="text-sm opacity-70">Loading announcements...</p>
                            ) : announcements.length === 0 ? (
                                <p className="text-sm opacity-70">
                                    No new announcements for now.
                                </p>
                            ) : (
                                <div className="flex flex-col gap-[1rem]">
                                    {announcements.map((item) => (
                                        <div
                                            key={item.id}
                                            className="border border-[#E5E7EB] rounded-[15px] p-[1rem] hover:bg-gray-50 transition"
                                        >
                                            <div className="flex justify-between items-start">
                                                <p className="font-semibold text-[1rem] text-[#2D1B69]">
                                                    {item.title}
                                                </p>

                                                <p className="text-[0.75rem] opacity-50">
                                                    {new Date(item.created_at).toLocaleString()}
                                                </p>
                                            </div>

                                            <p className="text-sm opacity-80 mt-2 leading-relaxed">
                                                {item.body}
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
}