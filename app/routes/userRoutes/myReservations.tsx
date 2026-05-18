import { useState, useEffect } from "react";
import Navbar from "~/components/navbar";
import Header from "~/components/userHeader";
import SERVER from "../../config";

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
    const [tab, setTab] = useState<"reserve" | "history">("reserve");

    const [lab, setLab] = useState<number | null>(null);
    const [timeSlot, setTimeSlot] = useState("08:00-10:00");
    const [reservationDate, setReservationDate] = useState("");

    const [labs, setLabs] = useState<Lab[]>([]);
    const [reservations, setReservations] = useState<any[]>([]);
    const [myReservations, setMyReservations] = useState<any[]>([]);

    const [selectedPC, setSelectedPC] = useState<PC | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [reason, setReason] = useState("");

    const selectedLab = labs.find(l => l.lab_id === lab);
    const isPastDate = (dateStr: string) => {
        if (!dateStr) return false;
        const today = new Date();
        const selected = new Date(dateStr);

        // reset time so only date matters
        today.setHours(0, 0, 0, 0);
        selected.setHours(0, 0, 0, 0);

        return selected < today;
    };

    // FIXED TIME SLOTS
    const timeSlots = [
        "08:00-10:00",
        "10:00-12:00",
        "12:00-02:00",
        "02:00-04:00",
        "04:00-06:00"
    ];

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

    pcs.forEach(pc => {
        grid[pc.row - 1][pc.col - 1] = pc;
    });

    // FETCH LABS
    useEffect(() => {
        async function fetchLabs() {
            const res = await fetch(`${SERVER}/api/laboratories`);
            const data = await res.json();
            setLabs(data);

            if (data.length > 0) {
                setLab(data[0].lab_id);
            }
        }
        fetchLabs();
    }, []);

    // FETCH RESERVATIONS
    useEffect(() => {
        if (!lab || !reservationDate || !timeSlot) return;

        async function fetchReservations() {
            const res = await fetch(
                `${SERVER}/getreservations?lab_id=${lab}&reservation_date=${reservationDate}&time_slot=${timeSlot}`
            );
            const data = await res.json();

            if (data.success) {
                setReservations(data.reservations);
            }
        }

        fetchReservations();
    }, [lab, reservationDate, timeSlot]);

    // HISTORY
    useEffect(() => {
        if (tab !== "history") return;

        async function fetchHistory() {
            const res = await fetch(`${SERVER}/api/myreservations`, {
                credentials: "include",
            });

            const data = await res.json();

            if (data.success) {
                setMyReservations(data.reservations);
            }
        }

        fetchHistory();
    }, [tab]);

    // RESERVE
    async function handleReserve() {
        if (!selectedPC || !lab || !reason.trim()) return;

        const res = await fetch(`${SERVER}/api/reserve`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                lab_id: lab,
                pc_num: selectedPC.pcNumber,
                reservation_date: reservationDate,
                time_slot: timeSlot,
                reason,
            }),
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.message);
            return;
        }

        alert("Reserved!");
        setSelectedPC(null);
        setShowModal(false);
        setReason("");
    }

    return (
        <div className="main-div dm-font">
            <Navbar chosen="myreservations" />

            <div className="w-full overflow-auto pb-[2rem]">
                <Header text="Reservations" />

                {/* TABS */}
                <div className="flex gap-2 px-6 py-6">
                    <button
                        onClick={() => setTab("reserve")}
                        className={`px-4 py-2 rounded-md text-sm ${
                            tab === "reserve"
                                ? "bg-[#4A2C8F] text-white"
                                : "bg-gray-100 text-gray-600"
                        }`}
                    >
                        Make Reservation
                    </button>

                    <button
                        onClick={() => setTab("history")}
                        className={`px-4 py-2 rounded-md text-sm ${
                            tab === "history"
                                ? "bg-[#4A2C8F] text-white"
                                : "bg-gray-100 text-gray-600"
                        }`}
                    >
                        My Reservations
                    </button>
                </div>

                {tab === "reserve" && (
                    <div className="p-6">

                        {/* TITLE */}
                        <h1 className="text-3xl font-bold text-center mb-4">
                            LAB {selectedLab?.lab_room}
                        </h1>

                        {/* FILTERS */}
                        <div className="flex gap-3 mb-6">
                            <select
                                value={lab ?? ""}
                                onChange={(e) => setLab(Number(e.target.value))}
                                className="border p-2 rounded"
                            >
                                {labs.map(l => (
                                    <option key={l.lab_id} value={l.lab_id}>
                                        Lab {l.lab_room}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={timeSlot}
                                onChange={(e) => setTimeSlot(e.target.value)}
                                className="border p-2 rounded"
                            >
                                {timeSlots.map(t => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>

                            <input
                                type="date"
                                value={reservationDate}
                                onChange={(e) => setReservationDate(e.target.value)}
                                className="border p-2 rounded"
                            />
                        </div>

                        {/* GRID */}
                        <div className="grid grid-cols-10 gap-2 bg-gray-50 p-3 rounded-xl">

                            {grid.map((row, i) =>
                                row.map((pc, j) => {

                                    const reservation = reservations.find(
                                        r =>
                                            r.pc_num === pc?.pcNumber &&
                                            r.reservation_date === reservationDate &&
                                            r.time_slot === timeSlot
                                    );

                                   const isBlocked = reservations.some(
                                            r =>
                                                r.pc_num === pc?.pcNumber &&
                                                r.reservation_date === reservationDate &&
                                                r.time_slot === timeSlot &&
                                                (r.status === "pending" || r.status === "approved")
                                        );

                                    return (
                                        <div key={`${i}-${j}`} className="h-14 flex items-center justify-center">
                                            {pc && (
                                                <div
                                                   onClick={() => {
                                                        if (!lab) {
                                                            alert("Please select a laboratory first.");
                                                            return;
                                                       }

                                                        if (!reservationDate) {
                                                            alert("Please select a date first.");
                                                            return;
                                                        }

                                                        if (isPastDate(reservationDate)) {
                                                            alert("You cannot select a past date.");
                                                            return;
                                                        }

                                                        if (!timeSlot) {
                                                            alert("Please select a time slot first.");
                                                            return;
                                                        }

                                                        if (isBlocked) return;

                                                        setSelectedPC(pc);
                                                        setShowModal(true);
                                                    }}
                                                   className={`w-20 h-12 flex items-center justify-center rounded border text-sm font-medium transition ${
                                                        isBlocked
                                                            ? "bg-red-100 border-red-400 cursor-not-allowed opacity-60"
                                                            : "bg-green-100 border-green-400 hover:bg-green-200 cursor-pointer"
                                                    }`}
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
                )}

                {/* HISTORY */}
                {tab === "history" && (
                    <div className="p-6">
                        <h2 className="text-lg font-semibold mb-4">
                            My Reservations
                        </h2>

                        {myReservations.map(r => (
                            <div key={r.reservation_id} className="p-4 border rounded mb-2">
                                <p>Lab {r.lab_room} - PC {r.pc_num}</p>
                                <p>{r.time_slot} | {r.reservation_date}</p>
                                <p>Status: {r.status}</p>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* MODAL */}
            {showModal && selectedPC && (
                <div className="fixed inset-0 bg-black/40 flex items-center justify-center">
                    <div className="bg-white p-6 rounded w-[400px]">
                        
                        <h2 className="text-lg font-bold mb-4">
                            Confirm Reservation
                        </h2>

                        {/* DETAILS */}
                        <div className="mb-4 space-y-1 text-sm bg-gray-50 p-3 rounded">
                            <p><strong>PC Number:</strong> {selectedPC.pcNumber}</p>
                            <p><strong>Lab:</strong> {selectedLab?.lab_room}</p>
                            <p><strong>Date:</strong> {reservationDate || "Not selected"}</p>
                            <p><strong>Time Slot:</strong> {timeSlot}</p>
                        </div>

                        <textarea
                            className="w-full border p-2 rounded"
                            placeholder="Reason for reservation"
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                        />

                        <div className="flex justify-end gap-2 mt-3">
                            <button onClick={() => setShowModal(false)}>
                                Cancel
                            </button>

                            <button
                                onClick={handleReserve}
                                className="bg-purple-600 text-white px-4 py-2 rounded"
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