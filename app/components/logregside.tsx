export default function Side(){
    return(
        <div className="flex-1 bg-linear-to-b from-[#2D1B69] to-[#4A2C8F]
                        h-screen bg-cover bg-center
                        hidden sm:block relative justify-center items-center">
            {/* <div className="absolute h-screen w-full bg-black opacity-70"></div> */}
            <img src="/images/ccs_logo.png" alt="CCS logo" className="absolute h-[60px] w-auto top-[1.5rem] left-[1rem]"/>
            <div className="absolute bg-white rounded-[50%] top-[1.5rem] left-[6rem] h-[65px] w-[65px] flex items-center justify-center ">
                <img src="/images/uc_logo.png" alt="UC logo" className="h-[80%] w-auto"/>
            </div>

            <div className="p-[2rem] md:p-[5.5rem] flex flex-col gap-[1.8rem] mt-[7rem]">
                <div className="bg-[#F5C518]/20 w-fit py-[0.2rem] px-[0.6rem] rounded-[20px] border border-[#F5C518]/50">
                <p className="text-[0.8rem] text-[#E8B400] font-semibold dm-font tracking-wide">LABORATORY SIT-IN MANAGEMENT</p>
                </div>

                <h1 className="text-5xl text-white flex flex-col font-semibold">Manage Labs, <span className="text-[#F5C518]">Maximize Learning.</span> </h1>
                <p className="dm-font text-[1rem] text-white font-light">Request, manage, and track laboratory sit-in sessions seamlessly. Designed for students, faculty, and department administrators.</p>
            </div>
           
           
            
        </div>
    )
}

// bg-[url('/images/comp_lab.jpg')] 