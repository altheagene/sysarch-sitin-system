import { useState, useRef, useEffect } from "react";
import SERVER from "../config";

interface Props {
    show: boolean;
    close: () => void;
}

export default function SearchModal({ show, close }: Props) {
    const [id, setId] = useState("");
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");

    const [selectedPurpose, setSelectedPurpose] = useState("");
    const [selectedLabRoom, setSelectedLabRoom] = useState("");
    const [selectedPC, setSelectedPC] = useState("");

    const [labs, setLabs] = useState<any[]>([]);
    const [pcs, setPcs] = useState<any[]>([]);
    const [selectedSession, setSelectedSession] = useState("Morning");

    const inputRef = useRef<HTMLInputElement>(null);

    // focus input when modal opens
    useEffect(() => {
        if (show) {
            setTimeout(() => inputRef.current?.focus(), 100);
        }
    }, [show]);

    // reset modal when closed
    useEffect(() => {
        if (!show) {
            setId("");
            setResult(null);
            setError("");
            setSelectedPurpose("");
            setSelectedLabRoom("");
            setSelectedPC("");
        }
    }, [show]);

    // SEARCH STUDENT
    async function handleSearch() {
        setError("");
        setResult(null);

        try {
            const res = await fetch(`${SERVER}/api/searchstudent`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_num: id })
            });

            const data = await res.json();

            if (res.ok) {
                setResult(data);
            } else {
                setError(data.message);
            }
        } catch {
            setError("Error connecting to server");
        }
    }

    // FETCH LABS
    useEffect(() => {
        async function fetchLabs() {
            try {
                const res = await fetch(`${SERVER}/api/laboratories`);
                const data = await res.json();
                setLabs(data);
            } catch {
                console.log("Failed to fetch labs");
            }
        }

        fetchLabs();
    }, []);

    // FETCH PCS WHEN LAB CHANGES
    useEffect(() => {
        if (!selectedLabRoom) return;

        async function fetchPCs() {
            try {
                const res = await fetch(`${SERVER}/api/pcs/${selectedLabRoom}`);
                const data = await res.json();
                setPcs(data.pcs || []);
            } catch {
                console.log("Failed to fetch PCs");
            }
        }

        fetchPCs();
        setSelectedPC(""); // reset PC when lab changes
    }, [selectedLabRoom]);

    // ONLY AVAILABLE PCS
    const availablePCs = pcs.filter(pc =>
        pc.status === "available"
    );

    // SIT-IN ACTION
    async function handleSitIn() {
        if (!result) return;

        if (!selectedPurpose || !selectedLabRoom || !selectedPC) {
            alert("Please select purpose, lab room, and PC");
            return;
        }

        const sitInData = {
            id_num: result.id_num,
            purpose: selectedPurpose,
            lab_id: Number(selectedLabRoom),
            pc_id: Number(selectedPC),
            session: selectedSession || "Morning",
            status: "Active"
        };

        try {
            const res = await fetch(`${SERVER}/api/createsitin`, {
                method: "POST",
                credentials: "include",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(sitInData)
            });

            const data = await res.json();

            if (res.ok) {
                alert("Sit-in created successfully!");
                close();
            } else {
                alert(data.message || "Failed to create sit-in");
            }

        } catch {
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
                className="bg-card border border-default rounded-[15px] p-[2rem] max-w-[500px] w-full"
                onClick={(e) => e.stopPropagation()}
            >
                <p className="text-xl font-semibold mb-2 text-primary">Search Student</p>
                <p className="text-sm opacity-70 mb-4 text-primary">
                    Enter Student ID Number
                </p>

                {/* SEARCH INPUT */}
                <input
                    ref={inputRef}
                    value={id}
                    onChange={(e) => setId(e.target.value)}
                    className="log-reg-input w-full mb-4"
                    placeholder="Enter ID Number"
                />

                <div className="flex justify-end gap-2 mb-4">
                    <button onClick={close} className="px-4 py-2 border rounded-lg">
                        Cancel
                    </button>

                    <button
                        onClick={handleSearch}
                        className="px-4 py-2 bg-[#2D1B69] text-white rounded-lg"
                    >
                        Search
                    </button>
                </div>

                {/* ERROR */}
                {error && (
                    <p className="text-red-500 text-sm mb-3">{error}</p>
                )}

                {/* RESULT */}
                {result && (
                    <div className="border-t border-[#E5E7EB] pt-4">
                        <p className="text-sm font-semibold mb-3 text-primary">
                            Student Information
                        </p>

                        <div className="flex flex-col gap-4 bg-card border border-default p-4 rounded-[15px] border">

                            {/* INFO */}
                            <div className="flex items-center gap-4">
                                <div className="h-[60px] w-[60px] rounded-full overflow-hidden bg-[#2D1B69] text-primary">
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

                                <div className='text-primary'>
                                    <p className="font-semibold text-lg">
                                        {result.first_name} {result.last_name}
                                    </p>
                                    <p className="text-sm opacity-70">
                                        ID: {result.id_num}
                                    </p>
                                </div>
                            </div>

                            {/* PURPOSE + LAB + PC */}
                            <div className="flex flex-col gap-3">

                                {/* PURPOSE */}
                                <div>
                                    <label className="text-sm">Purpose</label>
                                    <select
                                        className="log-reg-input w-full"
                                        value={selectedPurpose}
                                        onChange={e => setSelectedPurpose(e.target.value)}
                                    >
                                        <option value="">Select Reason</option>

                                        <option value="C Programming">C Programming</option>
                                        <option value="Java Programming">Java Programming</option>
                                        <option value="Python Programming">Python Programming</option>
                                        <option value="C# Programming">C# Programming</option>

                                    </select>
                                </div>

                                {/* LAB */}
                                <div>
                                    <label className="text-sm">Lab Room</label>
                                    <select
                                        className="log-reg-input w-full"
                                        value={selectedLabRoom}
                                        onChange={e => setSelectedLabRoom(e.target.value)}
                                    >
                                        <option value="">Select Lab</option>

                                        {labs.map(lab => (
                                            <option key={lab.lab_id} value={lab.lab_id}>
                                                Lab {lab.lab_room}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* PC */}
                                <div>
                                    <label className="text-sm">PC</label>
                                    <select
                                        className="log-reg-input w-full"
                                        value={selectedPC}
                                        onChange={e => setSelectedPC(e.target.value)}
                                        disabled={!selectedLabRoom}
                                    >
                                        <option value="">Select PC</option>

                                        {availablePCs.map(pc => (
                                            <option key={pc.pc_id} value={pc.pc_id}>
                                                PC {pc.pc_num}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            {/* SESSIONS + ACTION */}
                            <div className="flex justify-between items-center mt-2">

                                <p className="text-sm text-secondary">
                                    Remaining Sessions:
                                    <span className="font-semibold ml-1 text-primary">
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
            </div>
        </div>
    );
}