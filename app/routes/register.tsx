import Side from "~/components/logregside"
import { Link } from "react-router"

export default function Register(){
    return(
        <div className="flex bg-white h-screen">
            <Side />
            <div className="flex-[1.5] bg-white flex flex-col  h-screen items-center">
   
                <div className=" max-w-[700px] w-full pt-[3rem] px-[2rem] relative">
                    <div className="bg-gray-100 rounded-[50%] h-[40px] w-[40px]  absolute right-[2rem] top-[3rem] flex items-center justify-center">
                        <Link to={'/'} className="text-[#85409D] font-bold">x</Link>
                    </div>
                    <div className="mb-[2.5rem]">
                        <ul className="flex gap-[2rem] text-xl font-semibold">
                            <li>
                                <Link to={'/login'}>Login</Link>
                            </li>
                            <li className="border-b-[5px] border-[#FFD150]">
                                <Link to={'/register'}>Register</Link>
                            </li>
                        </ul>
                    </div>

                </div>
            </div>
        </div>
    )
}

