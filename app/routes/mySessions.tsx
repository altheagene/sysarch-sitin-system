import { useEffect, useState } from "react";
import Navbar from "~/components/navbar";
import SERVER from "../config";

export default function MySessions() {
    const [sessions, setSessions] = useState<any[]>([]);

    useEffect(() => {
        fetch(`${SERVER}/api/mysessions?idnum=23827876`)
            .then(res => res.json())
            .then(data => {
                setSessions(data.sessions || []);
            })
            .catch(err => {
                console.error(err);
                setSessions([]);
            });
    }, []);

    async function writeFeedback(sitin_id:number){
        const feedback = prompt('Input feedback')
        console.log(feedback)

        if(!feedback?.trim()){
           alert('Please input some text!')
           return;
        }

         const response = await fetch(`${SERVER}/api/feedback`, 
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type' : 'application/json'
                    },
                    body: JSON.stringify({feedback: feedback, id: sitin_id})
                }
            )

            if(response.ok){
                alert('Feedback successfully added!')
                fetch(`${SERVER}/api/mysessions?idnum=23827876`)
                    .then(res => res.json())
                    .then(data => {
                        setSessions(data.sessions || []);
                    })
                    .catch(err => {
                        console.error(err);
                        setSessions([]);
                    });
            }else{
                alert('Feedback failed')
            }
    }

    return (
        <div className="main-div dm-font">
            <Navbar chosen="sessions" />

            <div className="w-full">

                {/* HEADER */}
                <div className="bg-white h-[55px] border-b border-[#E5E7EB] flex items-center px-[1rem]">
                    <p className="text-xl font-semibold">My Sit-In Sessions</p>
                </div>

                {/* CONTENT */}
                <div className="bg-[#F9FAFB] h-[calc(100vh-55px)] p-[2rem] overflow-auto">

                    <table className="w-full bg-white rounded-[20px] overflow-hidden border border-[#E5E7EB]">
                        <thead className="bg-[#F3F4F6]">
                            <tr className="text-left">
                                <th className="px-6 py-3 text-sm font-semibold">Session ID</th>
                                <th className="px-6 py-3 text-sm font-semibold">Purpose</th>
                                <th className="px-6 py-3 text-sm font-semibold">Lab Room</th>
                                <th className="px-6 py-3 text-sm font-semibold">Status</th>

                                {/* NEW DATE/TIME COLUMNS */}
                                <th className="px-6 py-3 text-sm font-semibold">Date</th>
                                <th className="px-6 py-3 text-sm font-semibold">Time Started</th>
                                <th className="px-6 py-3 text-sm font-semibold">Time Ended</th>

                                <th className="px-6 py-3 text-sm font-semibold text-center">
                                    Feedback
                                </th>
                            </tr>
                        </thead>

                        <tbody>
                            {sessions.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="text-center py-6 text-gray-500">
                                        No sessions found.
                                    </td>
                                </tr>
                            ) : (
                                sessions.map((s) => {
                                    const started = new Date(s.created_at);

                                    return (
                                        <tr
                                            key={s.sit_in_id}
                                            className="border-t border-[#E5E7EB] hover:bg-[#F9FAFB] transition"
                                        >
                                            <td className="px-6 py-4 text-sm">
                                                {s.sit_in_id}
                                            </td>

                                            <td className="px-6 py-4 text-sm font-medium">
                                                {s.purpose}
                                            </td>

                                            <td className="px-6 py-4 text-sm">
                                                {s.lab_room}
                                            </td>

                                            <td className="px-6 py-4 text-sm">
                                                <span className={`px-3 py-1 rounded-full text-xs font-semibold
                                                    ${s.status === "Active"
                                                        ? "bg-green-100 text-green-700"
                                                        : s.status === "Ended"
                                                        ? "bg-gray-200 text-gray-700"
                                                        : "bg-red-100 text-red-700"
                                                    }`}>
                                                    {s.status}
                                                </span>
                                            </td>

                                            {/* DATE STARTED */}
                                            <td className="px-6 py-4 text-sm">
                                                {started.toLocaleDateString()}
                                            </td>

                                            {/* TIME STARTED */}
                                            <td className="px-6 py-4 text-sm">
                                                {started.toLocaleTimeString([], {
                                                    hour: "2-digit",
                                                    minute: "2-digit"
                                                })}
                                            </td>

                                            {/* TIME ENDED */}
                                            <td className="px-6 py-4 text-sm">
                                                {s.status === "Ended" && s.ended_at
                                                    ? new Date(s.ended_at).toLocaleTimeString([], {
                                                        hour: "2-digit",
                                                        minute: "2-digit"
                                                    })
                                                    : "—"}
                                            </td>

                                            {/* FEEDBACK */}
                                            <td className="px-6 py-4 text-sm text-center">
                                                {s.status === "Ended" ? (
                                                    s.feedback ? (
                                                        <span className="text-green-600 text-xs font-semibold">
                                                            Submitted
                                                        </span>
                                                    ) : (
                                                        <button className="bg-[#4A2C8F] text-white px-3 py-1 rounded-md text-xs hover:opacity-90" onClick={() => writeFeedback(s.sit_in_id)}>
                                                            Give Feedback
                                                        </button>
                                                    )
                                                ) : (
                                                    <span className="text-gray-400 text-xs">
                                                        Not available
                                                    </span>
                                                )}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>

                </div>
            </div>
        </div>
    );
}