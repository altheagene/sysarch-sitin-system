import { use, useEffect, useState } from "react";
import Navbar from "~/components/navbar";
import SERVER from "../../config";

type Announcement = {
  id: number | string;
  title: string;
  body: string;
  created_at: string;
};

export default function Announcement() {
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [unread, setUnread] = useState<(number | string)[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch(`${SERVER}/api/announcements`)
            .then(res => res.json())
            .then(data => {
                setAnnouncements(data.announcements || []);
            })
            .catch(err => console.log(err))
            .finally(() => setLoading(false));

            fetch(`${SERVER}/api/getunread`,
                {
                    method: 'GET',
                    credentials: 'include'
                }
            )
            .then(res => res.json())
            .then(data => {
                console.log(data)
                setUnread(data.unread || []);
            })
            .catch(err => console.log(err))
            .finally(() => setLoading(false));
        
           setTimeout(() => {
                fetch(`${SERVER}/api/mark-as-read`, {
                    method: "POST",
                    credentials: "include"
                });
            }, 3000);
          
     }, []);



    return (
        <div className="main-div dm-font ">
            <Navbar chosen="announcements" />

            <div className="w-full pb-[2rem]">

                {/* HEADER */}
                <div className="bg-card h-[55px] border-b border-default flex items-center px-[1rem]">
                    <p className="font-semibold text-xl text-primary">
                        Notifications
                    </p>
                </div>

                {/* CONTENT */}
                <div className="bg-page h-[calc(100vh-55px)] p-[2rem] overflow-auto">

                    {/* CARD */}
                    <div className="bg-card rounded-[20px] border border-default overflow-hidden">

                        <div className="px-[1.5rem] py-[1.2rem] flex flex-col gap-[1rem]">

                            {/* TITLE */}
                            <div className="flex items-center gap-[0.7rem]">
                                <span className="bi bi-megaphone text-violet-500 text-xl"></span>

                                <p className="text-xl font-semibold text-primary">
                                    Latest Announcements
                                </p>
                            </div>

                            {/* CONTENT */}
                            {loading ? (

                                <p className="text-sm text-secondary">
                                    Loading announcements...
                                </p>

                            ) : announcements.length === 0 ? (

                                <p className="text-sm text-secondary">
                                    No new announcements for now.
                                </p>

                            ) : (

                                <div className="flex flex-col gap-[1rem]">

                                    {announcements.map((item) => (

                                        <div
                                            key={item.id}
                                            className={`
                                                border border-default
                                                ${
                                                    unread.includes(item.id)
                                                        ? "bg-violet-500/10"
                                                        : "bg-surface"
                                                }
                                                rounded-[15px]
                                                p-[1rem]
                                                hover:bg-surface
                                                transition
                                                relative
                                            `}
                                        >

                                            {/* UNREAD DOT */}
                                            {unread.includes(item.id) && (
                                                <span className="absolute top-2 right-3 w-2 h-2 bg-red-500 rounded-full"></span>
                                            )}

                                            {/* TOP */}
                                            <div className="flex justify-between items-start gap-4">

                                                <p className="font-semibold text-[1rem] text-primary">
                                                    {item.title}
                                                </p>

                                                <p className="text-[0.75rem] text-secondary whitespace-nowrap">
                                                    {new Date(item.created_at).toLocaleString()}
                                                </p>

                                            </div>

                                            {/* BODY */}
                                            <p className="text-sm text-secondary mt-2 leading-relaxed">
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