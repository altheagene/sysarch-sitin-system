import Side from "~/components/logregside"
import { Link } from "react-router"
import { use, useState } from "react"
import { useEffect } from "react";
import { useNavigate } from "react-router";
import SERVER from "../config";

export default function Register(){
    const server = import.meta.env.REACT_APP_SERVER;
    const navigate = useNavigate();
    const [origPassShow, setOrigPassShow] = useState(false);
    const [confirmPassShow, setConfirmPassShow] = useState(false);
    const [passwordMatch, setPasswordMatch] = useState(false);
    const [invalidEmail, setInvalidEmail] = useState(false);
    const [missingFields, setMissingFields] = useState(false);

    const [registerInfo, setRegisterInfo] = useState({
        firstName: '',
        middleName: '',
        lastName: '',
        email: '',
        address: '',
        idNum : 0,
        course: '',
        level: '',
        password: ''
    });

    const [confirmPass, setConfirmPass] = useState('');
    const [password, setPassword] = useState('')

    useEffect(() => {
       if(password != confirmPass){
        setPasswordMatch(false)
       }else{
        setPasswordMatch(true)
       }
    }, [ confirmPass])

    useEffect(() => {
       if(password == confirmPass){
        setPasswordMatch(true)
       }else{
        setPasswordMatch(false);
       }
       setRegisterInfo(prev => ({...prev, password: password}))
    }, [password]);

    
    useEffect(() => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        
        if (!emailRegex.test(registerInfo.email) && registerInfo.email != '') {
            setInvalidEmail(true)
        }else{
            setInvalidEmail(false)
        }
    }, [registerInfo.email])

    function checkFields(){
        //loop thru input fields and check validity
        
        Object.keys(registerInfo).forEach( key => {
            
        })

        for(const key of Object.keys(registerInfo) as (keyof typeof registerInfo)[]){
            const value = registerInfo[key as keyof typeof registerInfo];
            
            if(typeof(value) == "string"){
                if(value.trim().length == 0){
                    setMissingFields(true)
                    return false;
                }
            }
            
            if(key == 'email'){
                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

                if (!emailRegex.test(registerInfo.email)) {
                    setInvalidEmail(true)
                    return false;
                }
            }

            if(!passwordMatch){
                return false;
            }

            
        }

        setMissingFields(false)
        return true;
    }

    async function submitForm(){
        const check = checkFields();

        if(check){
            const res = await fetch(`${SERVER}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type' : 'application/json'
                },
                body: JSON.stringify(registerInfo)
            });

            const data = await res.json();

            if(!res.ok){
                alert(data.message); // Email exists or ID exists
                return;
            }

            alert("Registered successfully!");
            navigate('/login');
        }
    }
    

    return(
        <div className="flex bg-white h-screen">
            <Side />
            <div className="flex-[1.2] bg-white flex flex-col  h-screen items-center pb-[2rem] overflow-auto">
   
                <div className=" max-w-[600px] w-full pt-[3rem] px-[2rem]">
                    <div className="bg-gray-100 rounded-[50%] h-[40px] w-[40px]  absolute right-[3rem] top-[2rem] flex items-center justify-center">
                        <Link to={'/'} className="bi bi-close text-[#85409D] font-bold w-full block text-center">X</Link>
                    </div>
                    <div className="mb-[2.5rem] border border-[#E5E7EB] dm-font bg-[#F9FAFB] rounded-[5px]">
                        <ul className="flex text-md font-semibold p-[0.3rem] text-center">
                            <li className="flex-1 p-[0.4rem] opacity-25">
                                <Link to={'/login'} className="block w-full">Login</Link>
                            </li>
                            <li className=" bg-[#2D1B69] text-white flex-1 rounded-[5px] p-[0.4rem]">
                                <Link to={'/register'} className="block w-full">Register</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="mb-[2.5rem] dm-font text-[#1A1033]">
                        <h3 className="text-2xl font-bold"> Create an Account</h3>
                        <p className="opacity-75">Please input the needed information to create your account</p>
                    </div>
                    
                    <form action="" onSubmit={(e) => {e.preventDefault(); submitForm()}} className="flex flex-col gap-[1.3rem]">
                      {missingFields && <p className="text-red-500">Please fill out all required fields!</p>}
                        <div className="flex gap-[0.9rem]">
                            <div className="inputs-div flex-1">
                                <label htmlFor="">First Name <span className="text-red-500">*</span></label>
                                <input 
                                    className="log-reg-input"
                                    value={registerInfo.firstName}
                                    onChange={(e) => setRegisterInfo(prev => ({...prev, firstName: e.target.value.trim()}))}
                                    required/>
                            </div>

                            <div className="inputs-div flex-1">
                                <label htmlFor="">Middle Name <span className="text-red-500">*</span></label>
                                <input 
                                    className="log-reg-input" 
                                    onChange={(e) => setRegisterInfo(prev => ({...prev, middleName: e.target.value.trim()}))}
                                    required/>
                            </div>  
                        </div> 
                        

                        <div className="inputs-div flex-1">
                            <label htmlFor="">Last Name<span className="text-red-500">*</span></label>
                            <input 
                                className="log-reg-input" 
                                onChange={(e) => setRegisterInfo(prev => ({...prev, lastName : e.target.value.trim()}))}
                                required/>
                        </div> 

                        <div className="inputs-div flex-1">
                            <label htmlFor="">Address <span className="text-red-500">*</span></label>
                            <input 
                                className="log-reg-input" 
                                onChange={(e) => setRegisterInfo(prev => ({...prev, address: e.target.value.trim()}))}
                                required/>
                        </div> 

                        <div className="inputs-div flex-1">
                            <label htmlFor="">ID Number <span className="text-red-500">*</span></label>
                            <input 
                                type="number"
                                className="log-reg-input" 
                                onChange={(e) => setRegisterInfo(prev => ({...prev, idNum: Number(e.target.value)}))}
                                required/>
                        </div>

                        <div className="flex gap-[0.9rem]">
                            <div className="inputs-div flex-1">
                                <label htmlFor="">Course <span className="text-red-500">*</span></label>
                                <select 
                                    className="log-reg-input" 
                                    onChange={(e) => setRegisterInfo(prev => ({...prev, course: e.target.value.trim()}))}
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
                                    onChange={(e) => setRegisterInfo(prev => ({...prev, level: e.target.value.trim()}))}
                                    required>
                                    <option value="" className="disabled selected hidden">Year Level</option>
                                    <option value='1'>1</option>
                                    <option value="2">2</option>
                                    <option value="3">3</option>
                                    <option value="4">4</option>
                                </select>
                            </div>  
                        </div> 
                        <div className="inputs-div flex-1">
                            <label htmlFor="">Email <span className="text-red-500">*</span></label>
                            <input 
                                type="email" 
                                className="log-reg-input" 
                                onChange={(e) => setRegisterInfo(prev => ({...prev, email: e.target.value.trim()}))}
                                required/>

                                {
                                    invalidEmail && <span className="text-red-500">Invalid email!</span>
                                }
                                
                        </div>
                         <div className="flex gap-[0.9rem]">
                            <div className="inputs-div flex-1">
                                <label htmlFor="">Password <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input 
                                        className="log-reg-input w-full"
                                        type={origPassShow ? 'text' : 'password'}
                                         onChange={(e) => setPassword(e.target.value)}
                                        required></input>
                                    <span
                                        onClick={() => setOrigPassShow(!origPassShow)}
                                        className={`bi ${ origPassShow ? 'bi-eye-slash' : 'bi-eye'} absolute right-[1rem] top-[0.6rem] hover:cursor-pointer`}></span> 
                                </div>
                            </div>

                            <div className="inputs-div flex-1">
                                <label htmlFor="">Confirm Password <span className="text-red-500">*</span></label>
                                <div className="relative">
                                    <input 
                                        onChange={(e) => setConfirmPass(e.target.value)}
                                        className="log-reg-input w-full" 
                                        type={confirmPassShow ? 'text' : "password"} 
                                        required></input>

                                    <span 
                                        onClick={() => setConfirmPassShow(!confirmPassShow)}
                                        className={`bi ${ confirmPassShow ? 'bi-eye-slash' : 'bi-eye'} absolute right-[1rem] top-[0.6rem] hover:cursor-pointer`}></span> 
                                </div>

                                  {/* Check if passwords match! */}
                                {
                                    
                                    !passwordMatch && confirmPass != '' ?
                                    <span className="text-red-500 ">Passwords do not match!</span> :
                                    passwordMatch && confirmPass != '' ?
                                    <span className="text-green-500 ">Passwords match!</span>  : null
                                    
                                }
                            </div>  
                        </div> 

                        <div className="mt-[2rem] flex flex-col gap-[1rem]">
                            <button 
                                type="submit"
                                className="w-full rounded-[10px] text-white bg-[#2D1B69] h-[45px]">
                                Register
                            </button>

                            <button type="button" className="w-full rounded-[10px] border h-[45px]" onClick={() => navigate('/login')}>
                                Log In
                            </button>
                        </div>
                        
                    </form>
                </div>
            </div>
        </div>
    )
}

