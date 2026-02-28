export default function Side(){
    return(
        <div className="flex-1 bg-[url('/images/comp_lab.jpg')] 
                        h-screen bg-cover bg-center
                        hidden sm:block relative">
            <div className="absolute h-screen w-full bg-black opacity-70"></div>
            <img src="/images/ccs_logo.png" alt="CCS logo" className="absolute h-[60px] w-auto top-[1.5rem] left-[1rem]"/>
            <div className="absolute bg-white rounded-[50%] top-[1.5rem] left-[6rem] h-[65px] w-[65px] flex items-center justify-center ">
                <img src="/images/uc_logo.png" alt="UC logo" className="h-[80%] w-auto"/>
            </div>
            
        </div>
    )
}