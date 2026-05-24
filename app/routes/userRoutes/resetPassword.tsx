import { useState } from "react";
import Navbar from "~/components/navbar";
import { Link } from "react-router";
import { useNavigate } from "react-router";
import SERVER from "../../config";

export default function ResetPassword() {
    const navigate = useNavigate();
    const server = import.meta.env.REACT_APP_SERVER;
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const [message, setMessage] = useState("");
    
    async function handleChangePassword() {
        if (newPassword !== confirmPassword) {
            setMessage("New password and confirm password do not match");
            return;
        }

        const response = await fetch(`${SERVER}/resetpassword`, {
            method: "POST",
            credentials: 'include',
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                current_password: currentPassword,
                new_password: newPassword,
            }),
        });

        const data = await response.json();

        if(response.ok){
            alert('Password updated successfully!');
            navigate('/myprofile')
        }
        setMessage(data.message);
    }

    return (
        <div className="main-div h-dvh w-full bg-white flex dm-font">
            <Navbar chosen="my-profile" />

            <div className="w-full">
                <div className="bg-card h-[55px] border-b border-default flex items-center px-[1rem] text-primary">
                    <Link to="/myprofile">
                        <span className="bi bi-arrow-left text-xl"></span>
                    </Link>
                </div>

                <div className="bg-page h-[calc(100vh-55px)] p-[2rem]">
                    <div className="w-full bg-card rounded-[20px] border border-default overflow-hidden text-primary">
                        {/* HEADER */}
                        <div className="border-b border-[#E5E7EB] p-[1rem] flex items-center">
                            <div className="flex w-[40px] h-[40px]">
                                <span className="bi bi-lock text-xl"></span>
                            </div>
                            <div className="flex flex-col">
                                <p className="text-xl font-semibold">Change Password</p>
                                <p>Your password details</p>
                            </div>
                        </div>

                        {/* INPUT FIELDS */}
                        <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                            <div className="inputs-div flex-1 relative">
                                <label>Current Password <span className="text-red-500">*</span></label>
                                <input
                                    type={showCurrent ? "text" : "password"}
                                    className="log-reg-input pr-10"
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    required
                                />
                                <span
                                    onClick={() => setShowCurrent(!showCurrent)}
                                    className={`bi ${showCurrent ? "bi-eye-slash" : "bi-eye"} absolute right-3 top-[35px] cursor-pointer`}
                                ></span>
                            </div>

                            <div className="flex gap-[0.9rem]">
                                <div className="inputs-div flex-1 relative">
                                    <label>New Password <span className="text-red-500">*</span></label>
                                    <input
                                        type={showNew ? "text" : "password"}
                                        className="log-reg-input pr-10"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        required
                                    />
                                    <span
                                        onClick={() => setShowNew(!showNew)}
                                        className={`bi ${showNew ? "bi-eye-slash" : "bi-eye"} absolute right-3 top-[35px] cursor-pointer`}
                                    ></span>
                                </div>

                                <div className="inputs-div flex-1 relative">
                                    <label>Confirm Password <span className="text-red-500">*</span></label>
                                    <input
                                        type={showConfirm ? "text" : "password"}
                                        className="log-reg-input pr-10"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        required
                                    />
                                    <span
                                        onClick={() => setShowConfirm(!showConfirm)}
                                        className={`bi ${showConfirm ? "bi-eye-slash" : "bi-eye"} absolute right-3 top-[35px] cursor-pointer`}
                                    ></span>
                                </div>
                            </div>

                            {message && <p className="text-red-500">{message}</p>}

                            <button
                                onClick={handleChangePassword}
                                className="bg-[#2D1B69] text-white py-2 rounded-[10px] mt-2"
                            >
                                Save Changes
                            </button>
                            <Link
                                to={'/myprofile'}
                                className="
                                    text-center
                                    border border-default
                                    bg-card
                                    text-primary
                                    py-2
                                    rounded-[10px]
                                    mt-2
                                    hover:bg-surface
                                    
                                "
                            >
                                Cancel
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}