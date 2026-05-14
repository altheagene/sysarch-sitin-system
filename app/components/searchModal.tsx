import { useState, useRef, useEffect } from "react";
import SERVER from "../config";

interface Props {
    show: boolean;
    close: () => void;
}

export default function SearchModal({ show, close }: Props) {
    const server = import.meta.env.REACT_APP_SERVER;
    const [id, setId] = useState("");
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");
    const [selectedPurpose, setSelectedPurpose] = useState("");
    const [selectedLabRoom, setSelectedLabRoom] = useState("");
    const [labs, setLabs] = useState<any[]>([]);
    const [selectedSession, setSelectedSession] = useState("Morning");
    const inputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (show) {
            setTimeout(() => {
                inputRef.current?.focus();
            }, 100);
        }
    }, [show]);
    // Search for student by ID
    async function handleSearch() {
        setError("");
        setResult(null);

        try {
            const res = await fetch(`${SERVER}/api/searchstudent`, {
                method: "POST",
                credentials: 'include',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_num: id })
            });

            const data = await res.json();

            if (res.ok) {
                setResult(data);
            } else {
                setError(data.message);
            }
        } catch (err: any) {
            setError("Error connecting to server");
        }
    }

    useEffect(() => {
        async function fetchLabs() {
            try {
                const res = await fetch(`${SERVER}/api/laboratories`);
                const data = await res.json();
                setLabs(data);
            } catch (err) {
                console.log("Failed to fetch labs");
            }
        }

        fetchLabs();
    }, []);

    async function handleSitIn() {
        if (!result) return;
        if (!selectedPurpose || !selectedLabRoom) {
            alert("Please select purpose and lab room");
            return;
        }

        const sitInData = {
            id_num: result.id_num,
            purpose: selectedPurpose,
            lab_id: Number(selectedLabRoom), // IMPORTANT
            session: selectedSession || "Morning",
            status: "Active"
        };

        try {
            const res = await fetch(`${SERVER}/api/createsitin`, {
                method: "POST",
                credentials: 'include',
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(sitInData)
            });

            const data = await res.json();

            
        } catch (err: any) {
            alert("Error connecting to server");
        }
    }
    if (!show) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={close}
        >
            <div 
                className="bg-white rounded-[15px] p-[2rem] max-w-[500px] w-full"
                onClick={(e) => e.stopPropagation()}
            >
                <p className="text-xl font-semibold mb-2">Search Student</p>
                <p className="text-sm opacity-70 mb-4">Enter Student ID Number</p>

                <input
                    ref={inputRef}
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    className="log-reg-input w-full mb-4"
                    placeholder="Enter ID Number"
                />

                <div className="flex justify-end gap-2 mb-4">
                    <button 
                        onClick={close}
                        className="px-4 py-2 border rounded-lg"
                    >
                        Cancel
                    </button>

                    <button 
                        onClick={handleSearch}
                        className="px-4 py-2 bg-[#2D1B69] text-white rounded-lg"
                    >
                        Search
                    </button>
                </div>

                {result && (
                    <div className="border-t border-[#E5E7EB] pt-4">
                        <p className="text-sm font-semibold mb-3 text-gray-500">Student Information</p>

                        <div className="flex flex-col gap-4 bg-[#F9FAFB] p-4 rounded-[15px] border border-[#E5E7EB]">
                            
                            {/* TOP INFO */}
                            <div className="flex items-center gap-4">
                                <div className="h-[60px] w-[60px] rounded-full overflow-hidden bg-[#2D1B69]">
                                    {result.photo_path ? (
                                        <img
                                            src={`http://127.0.0.1:5000/static/${result.photo_path}`}
                                            className="h-full w-full object-cover"
                                        />
                                    ) : (
                                        <div className="h-full w-full flex items-center justify-center text-white font-bold">
                                            {result.first_name?.charAt(0)}
                                        </div>
                                    )}
                                </div>

                                <div className="flex flex-col">
                                    <p className="font-semibold text-lg">
                                        {result.first_name} {result.middle_name} {result.last_name}
                                    </p>
                                    <p className="text-sm opacity-70">ID: {result.id_num}</p>

                                    <div className="flex gap-2 mt-1">
                                        <span className="px-3 py-1 rounded-full bg-[#EDE9FB] text-[#4A2C8F] text-xs font-semibold">
                                            {result.course}
                                        </span>
                                        <span className="px-3 py-1 rounded-full bg-[#F5C518]/20 text-[#E8B400] text-xs font-semibold">
                                            Year {result.level}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* PURPOSE + LAB */}
                            <div className="flex gap-3">
                                <div className="flex-1">
                                    <label className="text-sm">Purpose</label>
                                    <select
                                        className="log-reg-input w-full"
                                        value={selectedPurpose}
                                        onChange={e => setSelectedPurpose(e.target.value)}
                                    >
                                        <option value="">Select Purpose</option>
                                        <option value="C Programming">C Programming</option>
                                        <option value="Java Programming">Java Programming</option>
                                        <option value="Python Programming">Python Programming</option>
                                        <option value="C# Programming">C# Programming</option>
                                    </select>
                                </div>

                                <div className="flex-1">
                                    <label className="text-sm">Lab Room</label>
                                    <select
                                        className="log-reg-input w-full"
                                        value={selectedLabRoom}
                                        onChange={(e) => setSelectedLabRoom(e.target.value)}
                                    >
                                        <option value="">Select Lab Room</option>

                                        {labs.map((lab) => (
                                            <option key={lab.lab_id} value={lab.lab_id}>
                                                Lab {lab.lab_room}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* SESSIONS */}
                            <div className="flex justify-between items-center">
                                <p className="text-sm">
                                    Remaining Sessions: 
                                    <span className="font-semibold ml-1">
                                        {result.sessions || 0}
                                    </span>
                                </p>

                                <button
                                    onClick={handleSitIn}
                                    className="bg-[#2D1B69] text-white px-4 py-2 rounded-lg text-sm"
                                >
                                    Sit In
                                </button>
                            </div>

                        </div>
                    </div>
                )}

                {error && <p className="text-red-500">{error}</p>}
            </div>
        </div>
    );
}