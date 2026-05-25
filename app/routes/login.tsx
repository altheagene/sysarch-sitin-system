import Side from "~/components/logregside";
import { Link, useNavigate } from "react-router";
import { useState } from "react";
import SERVER from "../config";

export default function Login() {
    const navigate = useNavigate();

    const [showPass, setShowPass] = useState(false);
    const [id, setId] = useState("");
    const [password, setPassword] = useState("");
    const [invalid, setInvalid] = useState(false);
    const [loading, setLoading] = useState(false);

    async function submitLogin() {
        setLoading(true);
        setInvalid(false);

        const response = await fetch(`${SERVER}/login`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            credentials: "include", // 🔥 IMPORTANT for Flask session
            body: JSON.stringify({
                id,
                password
            })
        });

        const data = await response.json();
        setLoading(false);

        console.log(data);

        if (data.success) {
            // ❌ NO token storage anymore

            const role = data.user.role;

            if (role === "student") {
                navigate("/user");
            } else if (role === "admin") {
                navigate("/admin");
            }
        } else {
            setInvalid(true);
        }
    }

    return (
        <div className="flex">
            <Side />

            <div className="bg-page flex-[1.2] bg-white flex flex-col h-screen items-center">
                <div className="max-w-[600px] w-full pt-[3rem] px-[2rem]">

                    {/* close button */}
                    <div className="bg-gray-100 rounded-[50%] h-[40px] w-[40px] absolute right-[3rem] top-[2rem] flex items-center justify-center">
                        <Link to="/" className="text-[#85409D] font-bold">X</Link>
                    </div>

                    {/* tabs */}
                    <div className="mb-[2.5rem] border border-[#E5E7EB] dm-font bg-[#F9FAFB] rounded-[5px]">
                        <ul className="flex text-md font-semibold p-[0.3rem] text-center">
                            <li className="bg-[#2D1B69] text-white flex-1 rounded-[5px] p-[0.4rem]">
                                <Link to="/login" className="block w-full">Login</Link>
                            </li>
                            <li className="flex-1 p-[0.4rem] opacity-25">
                                <Link to="/register" className="block w-full">Register</Link>
                            </li>
                        </ul>
                    </div>

                    {/* header */}
                    <div className="mb-[2.5rem] dm-font text-[#1A1033]">
                        <h3 className="text-2xl font-bold">Welcome Back!</h3>
                        <p className="opacity-75">Please enter your credentials to log in.</p>
                    </div>

                    {/* form */}
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            submitLogin();
                        }}
                        className="flex flex-col gap-[1.5rem]"
                    >
                        {invalid && (
                            <p className="text-red-500">Invalid Credentials!</p>
                        )}

                        {/* ID */}
                        <div className="flex flex-col gap-1">
                            <label className="text-secondary">ID Number</label>
                            <input
                                type="number"
                                className="log-reg-input"
                                value={id}
                                onChange={(e) => setId(e.target.value)}
                                required
                            />
                        </div>

                        {/* PASSWORD */}
                        <div className="flex flex-col gap-1">
                            <label className="text-secondary">Password</label>

                            <div className="relative">
                                <input
                                    type={showPass ? "text" : "password"}
                                    className="log-reg-input w-full"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />

                                <span
                                    onClick={() => setShowPass(!showPass)}
                                    className={`bi ${showPass ? "bi-eye-slash" : "bi-eye"} absolute right-[1rem] top-[0.7rem] cursor-pointer`}
                                />
                            </div>
                        </div>

                        {/* BUTTONS */}
                        <div className="flex flex-col gap-[1rem] mt-[3rem]">
                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full h-[45px] bg-[#2D1B69] text-white rounded-[10px]"
                            >
                                {loading ? "Logging in..." : "Login"}
                            </button>

                            <button
                                type="button"
                                onClick={() => navigate("/register")}
                                className="w-full h-[45px] border border-gray-500 rounded-[10px]"
                            >
                                Register
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}