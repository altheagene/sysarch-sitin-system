import Side from "~/components/logregside"
import { Link } from "react-router"
import { use, useState } from "react";
import { useNavigate } from "react-router";
import SERVER from "../config";

export default function Login(){
    const server = import.meta.env.REACT_APP_SERVER;
    const navigate = useNavigate();
    const [showPass, setShowPass] = useState(false);
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [invalid, setInvalid] = useState(false);

    async function submitLogin(){
         const response = await fetch(`${SERVER}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type' : 'application/json'
                },
                body: JSON.stringify({id: id, password:password})
            })

            const data = await response.json();

            console.log(data)

            if(data.success){
                sessionStorage.setItem('token', data.token);
                sessionStorage.setItem('id', data.id);
                sessionStorage.setItem('idnum', data.id_num);
                sessionStorage.setItem('user', JSON.stringify({
                    email: data.user.email,
                    role: data.role
                }));
            }

            if(data.success && data.role == 'student'){
                navigate('/user', { state: { email: data.user.email, password: password, role: data.role } })
            }else if(data.success && data.role == 'admin'){
                navigate('/admin', {state: {email: data.user.email, password: password, role: data.role}})
            }else{
                setInvalid(true);
            }
    }
    return(
        <div className="flex">
            <Side />
            <div className="flex-[1.2] bg-white flex flex-col h-screen items-center">
                <div className=" max-w-[600px] w-full pt-[3rem] px-[2rem]">
                    <div className="bg-gray-100 rounded-[50%] h-[40px] w-[40px]  absolute right-[3rem] top-[2rem] flex items-center justify-center">
                        <Link to={'/'} className="bi bi-close text-[#85409D] font-bold w-full block text-center">X</Link>
                    </div>
                    <div  className="mb-[2.5rem] border border-[#E5E7EB] dm-font bg-[#F9FAFB] rounded-[5px]">
                        <ul className="flex text-md font-semibold p-[0.3rem] text-center">
                            <li className=" bg-[#2D1B69] text-white flex-1 rounded-[5px] p-[0.4rem]">
                                <Link to={'/login'} className="block w-full">Login</Link>
                            </li>
                            <li className="flex-1 p-[0.4rem] opacity-25">
                                <Link to={'/register'} className="block w-full">Register</Link>
                            </li>
                        </ul>
                    </div>

                    <div className="mb-[2.5rem] dm-font text-[#1A1033]">
                        <h3 className="text-2xl font-bold">Welcome Back!</h3>
                        <p className="opacity-75">Please enter your credentials to log in.</p>
                    </div>

                    <form method="POST" onSubmit={(e) => {e.preventDefault(); submitLogin()}} className="flex flex-col gap-[1.5rem]">
                        {
                            invalid && <p className="text-red-500">Invalid Credentials!</p>
                        }
                        
                        <div className="flex flex-col gap-1">
                            <label htmlFor="email">ID Number</label>
                            <input 
                                onChange={(e) => setId(e.target.value)}
                                type="number" id="id" name="id" className="log-reg-input"  required/>
                        </div>

                        <div  className="flex flex-col gap-1">
                            <label htmlFor="password">Password</label>
                            <div className="relative">
                                <input type={showPass ? 'text' : 'password'} 
                                        id="password"
                                         onChange={(e) => setPassword(e.target.value)} 
                                        name="password" 
                                        className="log-reg-input w-full" required/>
                                <span
                                    onClick={() => setShowPass(!showPass)}
                                    className={`bi ${showPass ? 'bi-eye-slash' : 'bi-eye'} absolute right-[1rem] top-[0.7rem] hover:cursor-pointer`}></span>
                            </div>
                        </div>

                        <div className="flex flex-col gap-[1rem] mt-[3rem]">
                            <button 
                                
                                type="submit" 
                                className="w-full h-[45px] bg-[#2D1B69] text-white py-2 rounded-[10px]">Login</button>
                            <button 
                                onClick={() => navigate('/register')}
                                type="button" 
                                className="w-full h-[45px] border-1 border-gray-500  py-2 rounded-[10px]">Register</button>
                        </div>
                    </form>
                </div>  
            </div>
        </div>
    )
}

// purple = #85409D