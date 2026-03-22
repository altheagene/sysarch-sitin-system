interface Props{
    openModal : () => void
}

export default function AdminSearchBar({openModal} : Props){
    return(
        <div className="bg-white h-[60px] border-b-[#E5E7EB] border flex items-center px-[1.5rem]">
            <div className="relative flex items-center w-[50%] max-w-[700px] h-[70%]">
                <span className="absolute bi bi-search top-[0.5rem] left-[0.5rem] opacity-60"></span>
                <input
                    onClick={openModal}
                    className="h-full w-full bg-[#F3F4F6] border-[#D1D5DB]  border rounded-[10px] pl-[2rem]"
                    placeholder="Search student"></input>
            </div>
        </div>
        )
}