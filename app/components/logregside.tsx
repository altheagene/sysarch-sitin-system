export default function Side() {
    return (
        <div className="flex-1 bg-gradient-to-b from-[#2D1B69] to-[#4A2C8F] h-screen bg-cover bg-center hidden lg:block relative overflow-hidden">
            
            {/* Subtle grid pattern overlay */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />
            
        
            {/* Logos */}
            <img src="/images/ccs_logo.png" alt="CCS logo" className="absolute h-[50px] w-auto top-6 left-6 z-10" />
            <div className="absolute bg-white rounded-full top-6 left-[5.5rem] h-[55px] w-[55px] flex items-center justify-center shadow-lg z-10">
                <img src="/images/uc_logo.png" alt="UC logo" className="h-[70%] w-auto" />
            </div>

            {/* Hero Content */}
            <div className="relative z-10 p-8 md:p-12 lg:p-14 flex flex-col gap-6 mt-32 lg:mt-40">
                <div className="bg-[#F5C518]/20 w-fit py-1.5 px-3 rounded-full border border-[#F5C518]/50">
                    <p className="text-[0.75rem] text-[#F5C518] font-semibold font-['DM_Sans',sans-serif] tracking-wide uppercase">
                        LABORATORY SIT-IN MANAGEMENT
                    </p>
                </div>

                <h1 className="text-4xl lg:text-5xl text-white flex flex-col font-bold font-['Playfair_Display',serif] leading-tight">
                    Manage Labs, <span className="text-[#F5C518]">Maximize Learning.</span>
                </h1>
                
                <p className="font-['DM_Sans',sans-serif] text-[0.95rem] text-white/75 font-light leading-relaxed max-w-md">
                    Request, manage, and track laboratory sit-in sessions seamlessly. Designed for students, faculty, and department administrators.
                </p>
            </div>
            
            {/* Stats at bottom */}
            <div className="absolute bottom-10 left-8 right-8 z-10 flex gap-6 lg:gap-8">
                <div>
                    <div className="font-['Playfair_Display',serif] text-[#F5C518] text-2xl lg:text-[1.75rem] font-bold">5+</div>
                    <div className="text-white/50 text-[0.7rem] tracking-wide uppercase font-medium">Active Labs</div>
                </div>
                <div className="w-px bg-white/20" />
                <div>
                    <div className="font-['Playfair_Display',serif] text-[#F5C518] text-2xl lg:text-[1.75rem] font-bold">340</div>
                    <div className="text-white/50 text-[0.7rem] tracking-wide uppercase font-medium">Students</div>
                </div>
                <div className="w-px bg-white/20" />
                <div>
                    <div className="font-['Playfair_Display',serif] text-[#F5C518] text-2xl lg:text-[1.75rem] font-bold">98%</div>
                    <div className="text-white/50 text-[0.7rem] tracking-wide uppercase font-medium">Approval Rate</div>
                </div>
            </div>
        </div>
    );
}