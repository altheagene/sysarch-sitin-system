import Side from "~/components/logregside"
import { Link } from "react-router"

export default function Login(){
    return(
        <div className="flex">
            <Side />
            <div className="flex-[1.5] bg-white flex flex-col h-screen items-center">
                <div className=" max-w-[700px] w-full pt-[3rem] px-[2rem] relative">
                    <div className="bg-gray-100 rounded-[50%] h-[40px] w-[40px]  absolute right-[2rem] top-[3rem] flex items-center justify-center">
                        <Link to={'/'} className="text-[#85409D] font-bold">x</Link>
                    </div>
                    <div className="mb-[2.5rem]">
                        <ul className="flex gap-[2rem] text-xl font-semibold">
                            <li className="border-b-[5px] border-[#FFD150]">
                                <Link to={'/login'}>Login</Link>
                            </li>
                            <li>
                                <Link to={'/register'}>Register</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="mb-[2.5rem]">
                        <h3 className="text-2xl font-bold">Welcome Back!</h3>
                        <p>Please enter your credentials to log in.</p>
                    </div>

                    <form method="POST" className="flex flex-col gap-[1.5rem]">
                        <div className="flex flex-col gap-1">
                            <label htmlFor="email">Email</label>
                            <input type="email" id="email" name="email" className="log-reg-input"/>
                        </div>

                        <div  className="flex flex-col gap-1">
                            <label htmlFor="password">Password</label>
                            <input type="password" id="password" name="password" className="log-reg-input" />
                        </div>

                        <div className="flex flex-col gap-[1rem]">
                            <button type="button" className="w-full h-[45px] bg-[#85409D] text-white py-2 rounded-[25px]">Login</button>
                            <button type="button" className="w-full h-[45px] border-1 border-gray-500  py-2 rounded-[25px]">Register</button>
                        </div>
                    </form>
                </div>  
            </div>
        </div>
    )
}