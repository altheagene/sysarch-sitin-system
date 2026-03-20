import Navbar from "~/components/navbar"
import { Link } from "react-router"
export default function EditProfile(){

    return(
        <div className="h-dvh w-full bg-white flex dm-font">
            <Navbar chosen='my-profile'></Navbar>
            <div className="w-full">
                <div className="bg-white h-[55px] border-b-[#E5E7EB] border flex items-center px-[1rem]">
                    <p className="font-semibold text-xl"></p>
                    <Link to='/myprofile'><span className="bi bi-arrow-left"></span></Link>
                </div>
                <div className="bg-[#F9FAFB] h-[calc(100vh-55px)] p-[2rem] overflow-auto">
                    <p className="text-2xl font-bold mb-[1rem]">Edit Profile</p>

                    {/* EDIT PROFILE CARD */}
                    <div className="w-[full] bg-white rounded-[20px] border-[#E5E7EB] border  overflow-hidden mb-[2rem]">

                        {/* HEADER */}
                        <div className=" border-b border-[#E5E7EB] p-[1rem] flex items-center">
                            <div className="flex w-[40px] h-[40px]">
                                <span className="bi bi-person text-xl"></span>
                            </div>

                            <div className="flex flex-col">
                                <p className="text-xl font-semibold">Personal Information</p>
                                <p>Your basic identity details</p>
                            </div>
                        </div>

                        {/* INPUT FIELDS */}
                        <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                            <div className="flex gap-[0.9rem]">
                                <div className="inputs-div flex-1">
                                    <label htmlFor="">First Name <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input"
                                        required/>
                                </div>

                                <div className="inputs-div flex-1">
                                    <label htmlFor="">Middle Name <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input" 
                                        required/>
                                </div>  

                                <div className="flex gap-[0.9rem] flex-1">
                                    <div className="inputs-div flex-1">
                                        <label htmlFor="">Last Name <span className="text-red-500">*</span></label>
                                        <input 
                                            className="log-reg-input"
                                            required/>
                                    </div>
                                </div> 
                            </div> 

                            <div className="flex gap-[0.9rem]">
                                <div className="inputs-div flex-1">
                                    <label htmlFor="">Email <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input"
                                        required/>
                                </div>

                                <div className="inputs-div flex-1">
                                    <label htmlFor="">Home Address <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input" 
                                        required/>
                                </div>  
                            </div> 
                            

                            <div className="inputs-div flex-1">
                                <label htmlFor="">ID Number <span className="text-red-500">*</span></label>
                                <input 
                                    type="number"
                                    className="log-reg-input" 
                                    required/>
                            </div>

                            <div className="flex gap-[0.9rem]">
                                <div className="inputs-div flex-1">
                                    <label htmlFor="">Course <span className="text-red-500">*</span></label>
                                    <select 
                                        className="log-reg-input" 
                                        required>
                                        <option value="" className="disabled selected hidden opacity-75">Select your course</option>
                                        <option value='BSIT'>BS in Information Technology</option>
                                        <option value="BSCS">BS in Computer Science</option>
                                        <option value="ACT">Associate in Computer Technology</option>
                                    </select>
                                </div>

                                <div className="inputs-div flex-1">
                                    <label htmlFor="">Level <span className="text-red-500">*</span></label>
                                    <select 
                                        className="log-reg-input" 
                                        required>
                                        <option value="" className="disabled selected hidden">Year Level</option>
                                        <option value='1'>1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                    </select>
                                </div>  
                            </div> 
                        </div>
                        
                    </div>
                </div>
                
                
            </div>
        </div>
    )
}