import AdminProfileMenu from "./adminProfileMenu";

interface Props{
    openModal : () => void
}

export default function AdminSearchBar({openModal} : Props){
    return(
        <div className="bg-card h-[60px] border-b border-default  flex items-center px-[1.5rem]">
            <div className="relative flex items-center w-[50%] max-w-[700px] h-[70%]">
                <span className="absolute bi bi-search top-[0.5rem] left-[0.5rem] opacity-60"></span>
                <input
                    onClick={openModal}
                    className="h-full w-full  border-[#D1D5DB]  border border-default rounded-[10px] pl-[2rem]"
                    placeholder="Search student"></input>
            </div>
            <div className="ml-auto">
                <AdminProfileMenu compact />
            </div>
        </div>
        )
}