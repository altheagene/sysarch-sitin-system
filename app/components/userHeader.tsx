export default function Header({text} : any){
    return(
         <div className="bg-white h-[55px] border-b-[#E5E7EB] border flex items-center px-[1rem]">
                    <p className="font-semibold text-xl">{text}</p>
        </div>

    )
}