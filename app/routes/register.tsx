import Side from "~/components/logregside"
import { Link } from "react-router"
import { useState } from "react"

export default function Register(){

    const [origPassShow, setOrigPassShow] = useState(false);
    const [confirmPassShow, setConfirmPassShow] = useState(false);
    return(
        <div className="flex bg-white h-screen">
            <Side />
            <div className="flex-[1.2] bg-white flex flex-col  h-screen items-center pb-[2rem] overflow-auto">
   
                <div className=" max-w-[600px] w-full pt-[3rem] px-[2rem] relative">
                    <div className="bg-gray-100 rounded-[50%] h-[40px] w-[40px]  absolute right-[1rem] top-[2rem] flex items-center justify-center">
                        <Link to={'/'} className="text-[#85409D] font-bold">x</Link>
                    </div>
                    <div className="mb-[2.5rem] border border-[#E5E7EB] dm-font bg-[#F9FAFB] rounded-[5px]">
                        <ul className="flex text-md font-semibold p-[0.3rem] text-center">
                            <li className="flex-1 p-[0.4rem] opacity-25">
                                <Link to={'/login'} className="w-full">Login</Link>
                            </li>
                            <li className=" bg-[#2D1B69] text-white flex-1 rounded-[5px] p-[0.4rem]">
                                <Link to={'/register'} className="w-full">Register</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="mb-[2.5rem] dm-font text-[#1A1033]">
                        <h3 className="text-2xl font-bold"> Create an Account</h3>
                        <p className="opacity-75">Please input the needed information to create your account</p>
                    </div>
                    
                    <form action="" className="flex flex-col gap-[1.3rem]">
                      
                        <div className="flex gap-[0.9rem]">
                            <div className="inputs-div flex-1">
                                <label htmlFor="">First Name</label>
                                <input className="log-reg-input" required/>
                            </div>

                            <div className="inputs-div flex-1">
                                <label htmlFor="">Middle Name</label>
                                <input className="log-reg-input" required/>
                            </div>  
                        </div> 
                        

                        <div className="inputs-div flex-1">
                            <label htmlFor="">Last Name</label>
                            <input className="log-reg-input" required/>
                        </div> 

                        <div className="inputs-div flex-1">
                            <label htmlFor="">Address</label>
                            <input className="log-reg-input" required/>
                        </div> 

                        <div className="inputs-div flex-1">
                            <label htmlFor="">ID Number</label>
                            <input className="log-reg-input" required/>
                        </div>

                        <div className="flex gap-[0.9rem]">
                            <div className="inputs-div flex-1">
                                <label htmlFor="">Course</label>
                                <select className="log-reg-input" required>
                                    <option value="" className="disabled selected hidden">Select your course</option>
                                    <option value='BSIT'>Information Technology</option>
                                    <option value="BSCS">Computer Science</option>
                                </select>
                            </div>

                            <div className="inputs-div flex-1">
                                <label htmlFor="">Level</label>
                                <select className="log-reg-input" required>
                                    <option value="" className="disabled selected hidden">Year Level</option>
                                    <option value='1'>1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4</option>
                                </select>
                            </div>  
                        </div> 
                        <div className="inputs-div flex-1">
                            <label htmlFor="">Email</label>
                            <input type="email" className="log-reg-input" required/>
                        </div>
                         <div className="flex gap-[0.9rem]">
                            <div className="inputs-div flex-1">
                                <label htmlFor="">Password</label>
                                <div className="relative">
                                    <input className="log-reg-input w-full" type={origPassShow ? 'text' : 'password'} required></input>
                                    <span
                                        onClick={() => setOrigPassShow(!origPassShow)}
                                        className={`bi ${ origPassShow ? 'bi-eye-slash' : 'bi-eye'} absolute right-[1rem] top-[0.6rem] hover:cursor-pointer`}></span> 
                                </div>
                            </div>

                            <div className="inputs-div flex-1">
                                <label htmlFor="">Confirm Password</label>
                                <div className="relative">
                                    <input className="log-reg-input w-full" type={confirmPassShow ? 'text' : "password"} required></input>
                                    <span 
                                        onClick={() => setConfirmPassShow(!confirmPassShow)}
                                        className={`bi ${ confirmPassShow ? 'bi-eye-slash' : 'bi-eye'} absolute right-[1rem] top-[0.6rem] hover:cursor-pointer`}></span> 
                                </div>
                            </div>  
                        </div> 

                        <div className="mt-[2rem] flex flex-col gap-[1rem]">
                            <button type="submit" className="w-full rounded-[10px] text-white bg-[#2D1B69] h-[45px]">
                                Register
                            </button>

                            <button type="button" className="w-full rounded-[10px] border h-[45px]">
                                Log In
                            </button>
                        </div>
                        
                    </form>
                </div>
            </div>
        </div>
    )
}

