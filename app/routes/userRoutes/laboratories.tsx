import { useEffect, useState } from "react";
import Navbar from "~/components/navbar";
import Header from "~/components/userHeader";
import SERVER from "../../config";

type Lab = {
    lab_id: number;
    lab_room: string;
    software?: Software[];
};

type Software = {
    software_id: number;
    name: string;
    version: string;
    publisher: string;
};

export default function StudentLaboratories() {
    const [labs, setLabs] = useState<Lab[]>([]);
    const [selectedLab, setSelectedLab] = useState<number | null>(null);
    const [software, setSoftware] = useState<Software[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetch(`${SERVER}/api/laboratories`)
            .then(res => res.json())
            .then(data => {
                setLabs(data || []);
                if (data?.length > 0) setSelectedLab(data[0].lab_id);
            });
    }, []);

    useEffect(() => {
        if (!selectedLab) return;

        setLoading(true);

        fetch(`${SERVER}/api/software/${selectedLab}`)
            .then(res => res.json())
            .then(data => {
                setSoftware(data.software || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [selectedLab]);

    const selectedLabName =
        labs.find(l => l.lab_id === selectedLab)?.lab_room;

    return (
    <div className="main-div dm-font">
        <Navbar chosen="laboratories" />

        <div className="w-full">

            {/* HEADER */}
            <div className="bg-card border-b border-default h-[55px] flex items-center px-6">
          
                <p className="font-semibold text-lg text-primary">Laboratories</p>
            </div>

            <div className="bg-page h-[calc(100vh-55px)] p-[2rem] overflow-auto">

                {/* TOP SECTION */}
                <div className="bg-card border border-default rounded-[20px] p-5 mb-6">

                    <p className="text-sm text-secondary mb-1">
                        Select a laboratory to view installed software
                    </p>

                    <div className="flex flex-wrap gap-2 mt-3">

                        {labs.map(lab => (

                            <button
                                key={lab.lab_id}
                                onClick={() => setSelectedLab(lab.lab_id)}
                                className={`
                                    px-4 py-2 rounded-md text-sm border transition
                                    ${
                                        selectedLab === lab.lab_id
                                            ? "bg-[#4A2C8F] text-white border-[#4A2C8F]"
                                            : `
                                                bg-card text-secondary border-default
                                                hover:border-slate-400
                                                dark:hover:border-slate-500
                                            `
                                    }
                                `}
                            >
                                {lab.lab_room}
                            </button>

                        ))}

                    </div>
                </div>

                {/* SOFTWARE TABLE */}
                <div className="bg-card border border-default rounded-[20px] overflow-hidden">

                    {/* HEADER */}
                    <div className="grid grid-cols-12 bg-surface border-b border-default px-6 py-3 text-sm font-semibold text-primary">

                        <div className="col-span-4">
                            Software Name
                        </div>

                        <div className="col-span-3">
                            Version
                        </div>

                        <div className="col-span-3">
                            Publisher
                        </div>

                        <div className="col-span-2 text-right">
                            Status
                        </div>

                    </div>

                    {/* BODY */}
                    {loading ? (

                        <div className="p-10 text-center text-sm text-secondary">
                            Loading software...
                        </div>

                    ) : software.length === 0 ? (

                        <div className="p-10 text-center text-sm text-secondary">
                            No software installed in this laboratory.
                        </div>

                    ) : (

                        software.map((s, i) => (

                            <div
                                key={s.software_id}
                                className={`
                                    grid grid-cols-12 px-6 py-4 text-sm
                                    hover:bg-surface transition
                                    ${
                                        i !== software.length - 1
                                            ? "border-b border-default"
                                            : ""
                                    }
                                `}
                            >

                                {/* NAME */}
                                <div className="col-span-4 font-medium text-primary">
                                    {s.name}
                                </div>

                                {/* VERSION */}
                                <div className="col-span-3 text-secondary">
                                    {s.version || "—"}
                                </div>

                                {/* PUBLISHER */}
                                <div className="col-span-3 text-secondary">
                                    {s.publisher || "—"}
                                </div>

                                {/* STATUS */}
                                <div className="col-span-2 text-right">

                                    <span
                                        className="
                                            text-xs px-2 py-1 rounded-md
                                            bg-emerald-500/10
                                            text-emerald-500
                                            border border-emerald-500/20
                                        "
                                    >
                                        Available
                                    </span>

                                </div>
                            </div>

                        ))
                    )}
                </div>

                {/* FOOTER INFO */}
                {!loading && software.length > 0 && (

                    <p className="text-xs text-secondary mt-3 text-right">
                        Showing {software.length} software in{" "}
                        {selectedLabName || "selected lab"}
                    </p>

                )}
            </div>
        </div>
    </div>
);
}