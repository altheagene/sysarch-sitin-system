import { useState, useEffect } from "react";
import Navbar from "~/components/navbar";
import Header from "~/components/userHeader";
import SERVER from "../config";

type LabType = "Lab 1" | "Lab 2" | "Lab 3";

type PC = {
    pcNumber: number;
    row: number;
    col: number;
};

type Lab = {
    lab_id: number;
    lab_room: string;
};

export default function Reservations() {
    const [lab, setLab] = useState<number | null>(null);
    const [time, setTime] = useState<string>("8:00 AM");
    const [labs, setLabs] = useState<Lab[]>([]);
    const selectedLab = labs.find(l => l.lab_id === lab);
    const [reservations, setReservations] = useState<any[]>([]);
    const [selectedPC, setSelectedPC] = useState<PC | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [reason, setReason] = useState("");

    const timeSlots: string[] = Array.from({ length: 13 }, (_, i) => {
        const hour = i + 8;
        const period = hour >= 12 ? "PM" : "AM";
        const displayHour = hour > 12 ? hour - 12 : hour;
        return `${displayHour}:00 ${period}`;
    });

    const pcLayout = [
        { start: 1, col: 1 },
        { start: 8, col: 3 },
        { start: 15, col: 4 },
        { start: 22, col: 6 },
        { start: 29, col: 7 },
        { start: 36, col: 9 },
        { start: 43, col: 10 },
    ];

    const pcs: PC[] = pcLayout.flatMap(({ start, col }) =>
        Array.from({ length: 7 }, (_, i) => ({
            pcNumber: start + i,
            row: i + 1,
            col,
        }))
    );

    const grid: (PC | null)[][] = Array.from({ length: 7 }, () =>
        Array(10).fill(null)
    );

    pcs.forEach((pc) => {
        grid[pc.row - 1][pc.col - 1] = pc;
    });

   useEffect(() => {
        async function fetchLabs() {
            try {
                const res = await fetch(`${SERVER}/api/laboratories`);
                const data = await res.json();
                setLabs(data);

            
                if (data.length > 0) {
                    setLab(data[0].lab_id);
                }

            } catch (err) {
                console.error("Failed to fetch labs:", err);
            }
        }

        fetchLabs();
    }, []);

    useEffect(() => {
        if (!lab || !time) return;

        async function fetchReservations() {
            try {
                const res = await fetch(
                    `${SERVER}/getreservations?lab_id=${lab}&time_slot=${time}`
                );
                const data = await res.json();

                if (data.success) {
                    setReservations(data.reservations);
                }
            } catch (err) {
                console.error("Failed to fetch reservations", err);
            }
        }

        fetchReservations();
    }, [lab, time]);

    async function handleReserve() {
        if (!selectedPC || !lab || !reason.trim()) {
            alert("Please fill in all fields");
            return;
        }

        try {
            const res = await fetch(`${SERVER}/api/reserve`, {
                method: "POST",
                credentials: "include",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    lab_id: lab,
                    pc_num: selectedPC.pcNumber,
                    time_slot: time,
                    reason: reason
                })
            });

            const data = await res.json();

            if (!res.ok) {
                alert(data.message);
                return;
            }

            // ✅ SUCCESS UI UPDATE
            alert("Reservation successful!");

            // reset modal
            setShowModal(false);
            setSelectedPC(null);
            setReason("");

        } catch (err) {
            console.error(err);
            alert("Something went wrong");
        }
    }

    return (
        <div className="main-div dm-font">
            <Navbar chosen="myreservations" />

            <div className="w-full pb-[2rem]">
                <Header text={"Reservations"} />
                
            {/* Controls */}
            <div className="p-[2rem]">
                 <div className="flex gap-4 px-6 mb-6 items-center">
                    <select
                        className="border px-3 py-2 rounded-md bg-white shadow-sm focus:outline-none"
                        value={lab}
                        onChange={(e) => setLab(Number(e.target.value))}
                    >
                        {labs.map((labItem) => (
                            <option key={labItem.lab_id} value={labItem.lab_id}>
                                Lab {labItem.lab_room}
                            </option>
                        ))}
                    </select>

                    <select
                        className="border px-3 py-2 rounded-md bg-white shadow-sm focus:outline-none"
                        value={time}
                        onChange={(e) => setTime(e.target.value)}
                    >
                        {timeSlots.map((slot) => (
                            <option key={slot} value={slot}>
                                {slot}
                            </option>
                        ))}
                    </select>

                    <div className="ml-auto text-sm text-gray-500">
                        Select a PC to reserve
                    </div>
                </div>
                
                {selectedLab && (
                    <div className="text-center mb-6">
                        <h1 className="text-4xl font-bold text-[#2D1B69] tracking-wide">
                            LAB {selectedLab.lab_room}
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Computer Laboratory
                        </p>
                    </div>
                )}

                {/* LAB GRID */}
               {/* LAB GRID */}
<div className="w-full px-10">
    <div className="grid grid-cols-10 gap-2 bg-gray-50 p-3 rounded-xl w-full max-w-6xl mx-auto">

        {grid.map((row, rowIndex) =>
            row.map((pc, colIndex) => {

                // ✅ FAST lookup
                const reservedSet = new Set(reservations.map(r => r.pc_num));
                const isReserved = pc ? reservedSet.has(pc.pcNumber) : false;

                return (
                    <div
                        key={`${rowIndex}-${colIndex}`}
                        className="flex items-center justify-center h-16"
                    >
                        {pc && (
                            <div
                                onClick={() => {
                                    if (isReserved) return; // 🚫 block reserved

                                    setSelectedPC(pc);
                                    setShowModal(true);
                                }}
                                className={`
                                    w-20 h-14
                                    border rounded-lg
                                    flex items-center justify-center
                                    text-sm font-medium
                                    shadow-sm transition
                                    ${isReserved
                                        ? "bg-red-100 border-red-400 cursor-not-allowed opacity-60"
                                        : "bg-green-100 border-green-400 hover:bg-green-200 cursor-pointer"
                                    }
                                `}
                            >
                                {pc.pcNumber}
                            </div>
                        )}
                    </div>
                );
            })
        )}

    </div>
</div>
            </div>
               
            </div>

            {showModal && selectedPC && (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
        
        <div className="bg-white rounded-xl w-[400px] p-6 shadow-lg">

            <h2 className="text-xl font-semibold mb-4 text-[#2D1B69]">
                Reserve PC
            </h2>

            {/* DETAILS */}
            <div className="text-sm space-y-2 mb-4">
                <p><strong>PC:</strong> #{selectedPC.pcNumber}</p>
                <p><strong>Lab:</strong> {selectedLab?.lab_room}</p>
                <p><strong>Time:</strong> {time}</p>
            </div>

            {/* INPUT */}
            <div className="mb-4">
                <label className="text-sm font-medium">Reason</label>
                <textarea
                    className="w-full border rounded-md p-2 mt-1 text-sm"
                    rows={3}
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                />
            </div>

            {/* BUTTONS */}
            <div className="flex justify-end gap-2">
                <button
                    onClick={() => {
                        setShowModal(false);
                        setReason("");
                        setSelectedPC(null);
                    }}
                    className="px-4 py-2 border rounded-md"
                >
                    Cancel
                </button>

                <button
                    onClick={handleReserve}
                    disabled={!reason.trim()}
                    className={`px-4 py-2 rounded-md text-white ${
                        reason.trim()
                            ? "bg-[#4A2C8F]"
                            : "bg-gray-400 cursor-not-allowed"
                    }`}
                >
                    Submit
                </button>
            </div>

        </div>
    </div>
)}
        </div>
        
    );
}