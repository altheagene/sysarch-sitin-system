import { useState } from "react";

interface Props {
    show: boolean;
    close: () => void;
}

export default function SearchModal({ show, close }: Props) {
    const [id, setId] = useState("");
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState("");

    async function handleSearch() {
        setError("");
        setResult(null);

        const res = await fetch("http://127.0.0.1:5000/api/searchstudent", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ id_num: id })
        });

        const data = await res.json();

        if (res.ok) {
            setResult(data);
        } else {
            setError(data.message);
        }
    }

    if (!show) return null;

    return (
        <div 
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50"
            onClick={close}
        >
            <div 
                className="bg-white rounded-[15px] p-[2rem] w-[400px]"
                onClick={(e) => e.stopPropagation()}
            >
                <p className="text-xl font-semibold mb-2">Search Student</p>
                <p className="text-sm opacity-70 mb-4">Enter Student ID Number</p>

                <input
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
                    <div className="border-t pt-3">
                        <p className="font-semibold">
                            {result.first_name} {result.last_name}
                        </p>
                        <p className="text-sm opacity-70">
                            {result.course} - Year {result.level}
                        </p>
                        <p className="text-sm">{result.email}</p>
                    </div>
                )}

                {error && <p className="text-red-500">{error}</p>}
            </div>
        </div>
    );
}