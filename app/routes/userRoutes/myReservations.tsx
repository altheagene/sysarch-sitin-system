import { useState, useEffect } from "react";
import Navbar from "~/components/navbar";
import Header from "~/components/userHeader";
import SERVER from "../../config";

type PC = {
    pc_id: number;
    pc_num: number;
    status: string;
};

type Lab = {
    lab_id: number;
    lab_room: string;
    software?: string;
};

type Software = {
    software_id: number;
    name: string;
    version: string;
    publisher: string;
};

const STATUS_COLORS: Record<string, string> = {
    approved: "bg-emerald-100 text-emerald-700 border border-emerald-200",
    pending:  "bg-amber-100 text-amber-700 border border-amber-200",
    rejected: "bg-red-100 text-red-600 border border-red-200",
    cancelled:"bg-slate-100 text-slate-500 border border-slate-200",
};

export default function Reservations() {
    const [tab, setTab] = useState<"reserve" | "history">("reserve");

    const [lab, setLab] = useState<number | null>(null);
    const [timeSlot, setTimeSlot] = useState("08:00-10:00");
    const getTodayDate = () => {
        const now = new Date();
        const offset = now.getTimezoneOffset();
        const local = new Date(now.getTime() - offset * 60000);
        return local.toISOString().split("T")[0];
    };

    const [reservationDate, setReservationDate] = useState(getTodayDate());

    const [labs, setLabs] = useState<Lab[]>([]);
    const [pcs, setPcs] = useState<PC[]>([]);
    const [reservations, setReservations] = useState<any[]>([]);
    const [myReservations, setMyReservations] = useState<any[]>([]);

    const [selectedPC, setSelectedPC] = useState<PC | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [reason, setReason] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const selectedLab = labs.find(l => l.lab_id === lab);
    const [software, setSoftware] = useState<Software[]>([]);
    const [loadingSoftware, setLoadingSoftware] = useState(false);

    const isPastDate = (dateStr: string) => {
        if (!dateStr) return false;
        const today = new Date();
        const selected = new Date(dateStr);
        today.setHours(0, 0, 0, 0);
        selected.setHours(0, 0, 0, 0);
        return selected < today;
    };

    const allTimeSlots = [
        "08:00-10:00",
        "10:00-12:00",
        "12:00-14:00",
        "14:00-16:00",
        "17:00-20:00",
    ];

    function getAvailableTimeSlots() {
        if (!reservationDate) return allTimeSlots;
        const nowPH = new Date(new Date().toLocaleString("en-US", { timeZone: "Asia/Manila" }));
        const todayPH = nowPH.toISOString().split("T")[0];
        if (reservationDate !== todayPH) return allTimeSlots;
        const currentTime = nowPH.getHours() + nowPH.getMinutes() / 60;
        return allTimeSlots.filter(slot => {
            const [, end] = slot.split("-");
            const [endHour, endMinute] = end.split(":").map(Number);
            return endHour + endMinute / 60 > currentTime;
        });
    }

    const timeSlots = getAvailableTimeSlots();

    useEffect(() => {
        async function fetchLabs() {
            const res = await fetch(`${SERVER}/api/laboratories`);
            const data = await res.json();
            setLabs(data);
            if (data.length > 0) setLab(data[0].lab_id);
        }
        fetchLabs();
    }, []);

    useEffect(() => {
        if (!lab) return;

        async function fetchSoftware() {
            try {
                setLoadingSoftware(true);

                const res = await fetch(`${SERVER}/api/software/${lab}`);
                const data = await res.json();

                setSoftware(data.software || []);
            } catch (err) {
                console.error(err);
                setSoftware([]);
            } finally {
                setLoadingSoftware(false);
            }
        }

        fetchSoftware();
    }, [lab]);

    useEffect(() => {
        if (!lab) return;
        async function fetchPCs() {
            const res = await fetch(`${SERVER}/api/pcs/${lab}`);
            const data = await res.json();
            setPcs(data.pcs || []);
        }
        fetchPCs();
    }, [lab]);

    useEffect(() => {
        if (!lab || !reservationDate || !timeSlot) return;
        async function fetchReservations() {
            const res = await fetch(
                `${SERVER}/getreservations?lab_id=${lab}&reservation_date=${reservationDate}&time_slot=${timeSlot}`
            );
            const data = await res.json();
            if (data.success) setReservations(data.reservations);
        }
        fetchReservations();
    }, [lab, reservationDate, timeSlot]);

    useEffect(() => {
        if (timeSlots.length > 0) setTimeSlot(timeSlots[0]);
    }, [reservationDate]);

    useEffect(() => {
        if (tab !== "history") return;
        async function fetchHistory() {
            const res = await fetch(`${SERVER}/api/myreservations`, { credentials: "include" });
            const data = await res.json();
            if (data.success) setMyReservations(data.reservations);
        }
        fetchHistory();
    }, [tab]);

    function isPCBlocked(pc: PC) {
        const isUnavailableStatus = pc.status === "unavailable" || pc.status === "under maintenance";
        const isReserved = reservations.some(r =>
            r.pc_id === pc.pc_id &&
            Number(r.lab_id) === Number(lab) &&
            r.reservation_date === reservationDate &&
            r.time_slot === timeSlot &&
            r.status === "approved"
        );
        return isUnavailableStatus || isReserved;
    }

    async function handleReserve() {
        if (!selectedPC || !lab || !reason.trim()) return;
        setSubmitting(true);
        const res = await fetch(`${SERVER}/api/reserve`, {
            method: "POST",
            credentials: "include",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                lab_id: lab,
                pc_id: selectedPC.pc_id,
                reservation_date: reservationDate,
                time_slot: timeSlot,
                reason,
            }),
        });
        const data = await res.json();
        setSubmitting(false);
        if (!res.ok) { alert(data.message); return; }
        alert("Reserved!");
        setSelectedPC(null);
        setShowModal(false);
        setReason("");
    }

    async function handleCancel(reservation_id: number) {
        const confirmCancel = confirm("Cancel this reservation?");
        if (!confirmCancel) return;

        const res = await fetch(`${SERVER}/api/reservations/${reservation_id}/cancel`, {
            method: "POST",
            credentials: "include",
        });

        const data = await res.json();

        if (res.ok && data.success) {
            setMyReservations(prev =>
                prev.map(r =>
                    r.reservation_id === reservation_id
                        ? { ...r, status: "cancelled" }
                        : r
                )
            );
        } else {
            alert(data.message || "Failed to cancel reservation");
        }
    }

    const availableCount = pcs.filter(pc => !isPCBlocked(pc)).length;
    const totalCount = pcs.length;

    return (
        <div className="main-div dm-font bg-page ">
            <Navbar chosen="myreservations" />

            <div className="w-full overflow-auto pb-10">
                 <div className="bg-card border-b border-default h-[55px] flex items-center px-6">
          
                    <p className="font-semibold text-lg text-primary">Reservations</p>
                </div>
                {/* ── Tab Bar ── */}
                <div className="px-6 pt-6 pb-0">
                    <div className="flex gap-1 bg-card border border-default rounded-xl p-1 w-fit shadow-sm">
                        {[
                            { key: "reserve", label: "Make a Reservation" },
                            { key: "history", label: "My Reservations" },
                        ].map(t => (
                            <button
                                key={t.key}
                                onClick={() => setTab(t.key as "reserve" | "history")}
                                className={`px-5 py-2 rounded-lg text-sm font-medium transition-all duration-150 ${
                                    tab === t.key
                                        ? "bg-[#4A2C8F] text-white shadow-sm"
                                        : "text-slate-500 hover:text-primary"
                                }`}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* ── RESERVATION TAB ── */}
                {tab === "reserve" && (
                    <div className="p-6 flex flex-col gap-6">

                        {/* Filter Card */}
                        <div className="bg-card border border-default rounded-2xl p-5 shadow-sm">
                            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4">Filter</h2>
                            <div className="flex flex-wrap gap-3 items-end">

                                {/* Lab */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-500">Laboratory</label>
                                    <select
                                        value={lab ?? ""}
                                        onChange={e => setLab(Number(e.target.value))}
                                        className="border border-default bg-surface rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
                                    >
                                        {labs.map(l => (
                                            <option key={l.lab_id} value={l.lab_id}>Lab {l.lab_room}</option>
                                        ))}
                                    </select>
                                </div>

                                {/* Date */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-500">Date</label>
                                    <input
                                        type="date"
                                        value={reservationDate}
                                        onChange={e => setReservationDate(e.target.value)}
                                        className="border border-default bg-surface rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
                                    />
                                </div>

                                {/* Time Slot */}
                                <div className="flex flex-col gap-1">
                                    <label className="text-xs font-semibold text-slate-500">Time Slot</label>
                                    <select
                                        value={timeSlot}
                                        onChange={e => setTimeSlot(e.target.value)}
                                        className="border border-default bg-surface rounded-lg px-3 py-2 text-sm text-primary focus:outline-none focus:ring-2 focus:ring-violet-400 bg-white"
                                    >
                                        {timeSlots.map(t => (
                                            <option key={t} value={t}>{t}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* PC Grid Card */}
                        <div className="bg-card border border-default rounded-2xl shadow-sm overflow-hidden">

                            {/* Card Header */}
                            <div className="flex items-center justify-between px-5 py-4 border-b border-default border-slate-100">
                                <div>
                                    <h2 className="text-sm font-bold text-primary">
                                        {selectedLab ? `Lab ${selectedLab.lab_room}` : "Select a Lab"}
                                    </h2>
                                    <div className="flex flex-col gap-2 mt-1">
                                    {reservationDate && (
                                        <p className="text-xs text-slate-400">
                                            {reservationDate} · {timeSlot}
                                        </p>
                                    )}

                                   <div className="mt-2">
    <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-2">
        Available Software
    </p>

    {loadingSoftware ? (
        <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-3 h-3 border-2 border-slate-300 border-t-transparent rounded-full animate-spin" />
            Loading software...
        </div>
    ) : software.length === 0 ? (
        <p className="text-xs text-slate-400">
            No software installed in this laboratory.
        </p>
    ) : (
        <div className="flex flex-wrap gap-2">
            {software.map(s => (
                <div
                    key={s.software_id}
                    className="
                        px-3 py-2 rounded-xl
                        bg-violet-50
                        dark:bg-violet-500/10
                        border border-violet-200
                        dark:border-violet-500/20
                        min-w-[120px]
                    "
                >
                    <p className="text-[11px] font-semibold text-violet-700 dark:text-violet-300">
                        {s.name}
                    </p>

                    <p className="text-[10px] text-slate-500 mt-0.5">
                        {s.version || "No version"}
                    </p>
                </div>
            ))}
        </div>
    )}
</div>
                                </div>
                                                                </div>

                                {/* Legend + count */}
                               <div className="flex items-center gap-4 text-xs font-medium text-secondary">
                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 dark:bg-emerald-300 inline-block" />
                                        Available
                                    </span>

                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-sm bg-red-400 dark:bg-red-300 inline-block" />
                                        Unavailable
                                    </span>

                                    <span className="flex items-center gap-1.5">
                                        <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 dark:bg-amber-300 inline-block" />
                                        Maintenance
                                    </span>
                                </div>
                            </div>

                            {/* Grid */}
                            <div className="p-5">
                                {pcs.length === 0 ? (
                                    <div className="flex flex-col items-center justify-center py-16 gap-2 text-slate-400">
                                        <div className="text-4xl">🖥️</div>
                                        <p className="text-sm">No PCs found in this lab.</p>
                                    </div>
                                ) : (
                                    <>
                                        {!reservationDate && (
                                            <p className="text-xs text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-4 py-2 mb-4 w-fit">
                                                Select a date to check availability
                                            </p>
                                        )}
                                        <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2">
                                            {pcs.map(pc => {
                                                const blocked = isPCBlocked(pc);
                                                const invalidDate = isPastDate(reservationDate);
                                                const disabled = blocked || !lab || !reservationDate || invalidDate;

                                                const isMaintenance = pc.status === "under maintenance";

                                                const pcClasses = disabled
                                                    ? isMaintenance
                                                        ? `
                                                            bg-amber-50 border-amber-200 text-amber-600
                                                            dark:bg-amber-500/10 dark:border-amber-500/20 dark:text-amber-300
                                                            cursor-not-allowed opacity-80
                                                        `
                                                        : `
                                                            bg-red-50 border-red-200 text-red-500
                                                            dark:bg-red-500/10 dark:border-red-500/20 dark:text-red-300
                                                            cursor-not-allowed opacity-80
                                                        `
                                                    : `
                                                        bg-emerald-50 border-emerald-200 text-emerald-700
                                                        dark:bg-emerald-500/10 dark:border-emerald-500/20 dark:text-emerald-300
                                                        hover:bg-emerald-100 dark:hover:bg-emerald-500/20
                                                        hover:border-emerald-400 dark:hover:border-emerald-400
                                                        hover:shadow-sm active:scale-95 cursor-pointer
                                                    `;

                                                const iconClasses = disabled
                                                    ? isMaintenance
                                                        ? "text-amber-500 dark:text-amber-300"
                                                        : "text-red-400 dark:text-red-300"
                                                    : "text-emerald-500 dark:text-emerald-300";

                                                return (
                                                    <button
                                                        key={pc.pc_id}
                                                        disabled={disabled}
                                                        onClick={() => {
                                                            if (!lab) { alert("Please select a laboratory first."); return; }
                                                            if (!reservationDate) { alert("Please select a date first."); return; }
                                                            if (isPastDate(reservationDate)) { alert("You cannot select a past date."); return; }
                                                            if (blocked) { alert("This PC is not available for reservation."); return; }
                                                            setSelectedPC(pc);
                                                            setShowModal(true);
                                                        }}
                                                        className={`
                                                            relative flex flex-col items-center justify-center gap-1
                                                            rounded-xl border py-3 px-1 text-xs font-semibold
                                                            transition-all duration-150
                                                            ${pcClasses}
                                                        `}
                                                    >
                                                        {/* Monitor icon */}
                                                        <svg className={`w-5 h-5 ${iconClasses}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 17h6m-7 3h8M3 5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5z" />
                                                        </svg>
                                                        <span>{pc.pc_num}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* ── HISTORY TAB ── */}
                {tab === "history" && (
                    <div className="p-6 flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-sm font-bold text-primary">My Reservations</h2>
                            <span className="text-xs text-slate-400">{myReservations.length} total</span>
                        </div>

                        {myReservations.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-24 gap-3 text-slate-400 bg-white border border-slate-200 rounded-2xl">
                                <div className="text-5xl"></div>
                                <p className="text-sm font-medium">No reservations yet</p>
                                <p className="text-xs text-slate-400">Your reservation history will appear here</p>
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3">
                                {myReservations.map(r => (
                                    <div
                                        key={r.reservation_id}
                                        className="bg-card border border-default rounded-2xl px-5 py-4 shadow-sm flex items-center gap-4 hover:border-slate-300 transition-colors"
                                    >
                                        {/* Icon */}
                                        <div className="w-10 h-10 rounded-xl bg-violet-100 text-violet-700 flex items-center justify-center shrink-0">
                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17h6m-7 3h8M3 5a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V5z" />
                                            </svg>
                                        </div>

                                        {/* Info */}
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-semibold text-primary">
                                                Lab {r.lab_room} &mdash; PC {r.pc_num}
                                            </p>
                                            <p className="text-xs text-slate-400 mt-0.5">
                                                {r.reservation_date} · {r.time_slot}
                                            </p>
                                        </div>

                                        {/* Status Badge */}
                                        <div className="flex items-center gap-2">
                                            <span className={`text-xs font-semibold px-3 py-1 rounded-full capitalize shrink-0 ${STATUS_COLORS[r.status] ?? "bg-slate-100 text-slate-500"}`}>
                                                {r.status}
                                            </span>

                                            {(r.status === "pending" || r.status === "approved") && (
                                                <button
                                                    onClick={() => handleCancel(r.reservation_id)}
                                                    className="text-xs px-3 py-1 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 transition"
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ── MODAL ── */}
{showModal && selectedPC && (
    <div
        className="fixed inset-0 bg-black/40  flex items-center justify-center z-50 p-4"
        onClick={e => {
            if (e.target === e.currentTarget) setShowModal(false);
        }}
    >
        <div className="bg-card border border-default rounded-2xl shadow-xl w-full max-w-md overflow-hidden">

            {/* Modal Header */}
            <div className="px-6 pt-6 pb-4 border-b border-default">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-base font-bold text-primary">
                            Confirm Reservation
                        </h2>
                        <p className="text-xs text-secondary mt-1">
                            Review your reservation details
                        </p>
                    </div>

                    <button
                        onClick={() => setShowModal(false)}
                        className="
                            w-8 h-8 rounded-lg flex items-center justify-center
                            text-secondary hover:bg-surface hover:text-primary
                            transition-colors
                        "
                    >
                        <svg
                            className="w-4 h-4"
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                            strokeWidth={2}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Modal Body */}
            <div className="px-6 py-5 space-y-4">

                {/* Detail Tiles */}
                <div className="grid grid-cols-2 gap-3">
                    {[
                        {
                            label: "Laboratory",
                            value: `Lab ${selectedLab?.lab_room}`,
                        },
                        {
                            label: "PC Number",
                            value: `PC ${selectedPC.pc_num}`,
                        },
                        {
                            label: "Date",
                            value: reservationDate,
                        },
                        {
                            label: "Time Slot",
                            value: timeSlot,
                        },
                    ].map(d => (
                        <div
                            key={d.label}
                            className="
                                bg-surface border border-default
                                rounded-xl px-4 py-3
                            "
                        >
                            <p className="text-xs text-secondary font-medium mb-1">
                                {d.label}
                            </p>

                            <p className="text-sm font-semibold text-primary">
                                {d.value}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Reason */}
                <div>
                    <label className="block text-xs font-semibold text-secondary mb-1.5">
                        Reason for Reservation{" "}
                        <span className="text-red-400">*</span>
                    </label>

                    <select
                        className="log-reg-input w-full"
                        value={reason}
                        onChange={e => setReason(e.target.value)}
                    >
                        <option value="">Select Reason</option>

                        <option value="C Programming">C Programming</option>
                        <option value="Java Programming">Java Programming</option>
                        <option value="Python Programming">Python Programming</option>
                        <option value="C# Programming">C# Programming</option>
                    </select>
                </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 pb-6 flex gap-2 justify-end">
                <button
                    onClick={() => setShowModal(false)}
                    className="
                        px-4 py-2 rounded-lg text-sm font-medium
                        bg-surface border border-default
                        text-secondary hover:text-primary
                        hover:bg-card transition-colors
                    "
                >
                    Cancel
                </button>

                <button
                    onClick={handleReserve}
                    disabled={submitting || !reason.trim()}
                    className="
                        flex items-center gap-2
                        px-5 py-2 rounded-lg
                        bg-[#4A2C8F] hover:bg-violet-800
                        disabled:opacity-50
                        text-white text-sm font-semibold
                        transition-colors duration-150
                    "
                >
                    {submitting ? (
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                        "Submit Reservation"
                    )}
                </button>
            </div>
        </div>
    </div>
)}
        </div>
    );
}