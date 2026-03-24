import Navbar from "~/components/navbar"
import { Link } from "react-router"
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import SERVER from "../config";

export default function EditProfile(){
    const server = import.meta.env.REACT_APP_SERVER;
    const user = JSON.parse(sessionStorage.getItem('user'));
    const navigate = useNavigate();
    const [userInfo, setUserInfo] = useState(null);

    // Form state to control inputs
    const [form, setForm] = useState({
        first_name: "",
        middle_name: "",
        last_name: "",
        email: "",
        address: "",
        id_num: "",
        course: "",
        level: "",
        photo:null
    });

    async function saveChanges() {
        const formData = new FormData();
        
        for (let key in form) {
            if (form[key] !== null) {
                formData.append(key, form[key]);
            }
        }

        const response = await fetch(`${SERVER}/updateaccinfo`, {
            method: 'POST',
            body: formData, // do NOT set Content-Type, browser will set it automatically
        });
        
        const data = await response.json();
        
        if (data.success) {
            navigate('/myprofile');
        } else {
            console.error(data.message);
        }
    }
    // Fetch account info on mount
    useEffect(() => {
        if (!user) return;

        fetch(`${SERVER}/getaccinfo`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: user.email })  // send email to backend
        })
        .then(res => res.json())
        .then(data => {
            setUserInfo(data);
            setForm({
                first_name: data.first_name || "",
                middle_name: data.middle_name || "",
                last_name: data.last_name || "",
                email: data.email || "",
                address: data.address || "",
                id_num: data.id_num || "",
                course: data.course || "",
                level: data.level || "",
                photo: data.photo || ""
            });
        })
        .catch(err => console.error(err));
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    }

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
                                <p className="text-xl font-semibold">Account Information</p>
                                <p>Your basic identity details</p>
                            </div>
                        </div>

                        {/* INPUT FIELDS */}
                        <div className="px-[1.5rem] py-[1rem] flex flex-col gap-[1rem]">
                            <div className="inputs-div flex-1 flex flex-col gap-2">
                                <label>Profile Photo</label>
                                {/* Show current photo if available */}
                                <div className="h-[80px] w-[80px] rounded-full overflow-hidden mb-2 border border-gray-200">
                                    <img
                                        src={
                                            form.photo
                                                ? URL.createObjectURL(form.photo) // preview new photo
                                                : userInfo?.photo_path
                                                    ? `http://127.0.0.1:5000/static/${userInfo.photo_path}` // current photo
                                                    : "/default-profile.png" // fallback
                                        }
                                        alt="Profile Preview"
                                        className="h-full w-full object-cover"
                                    />
                                </div>

                                <input 
                                    type="file" 
                                    accept="image/*"
                                    onChange={(e) => setForm(prev => ({ ...prev, photo: e.target.files[0] }))}
                                />
                            </div>

                            <div className="flex gap-[0.9rem]">
                                <div className="inputs-div flex-1">
                                    <label>First Name <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input"
                                        name="first_name"
                                        value={form.first_name}
                                        onChange={handleChange}
                                        required/>
                                </div>

                                <div className="inputs-div flex-1">
                                    <label>Middle Name <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input" 
                                        name="middle_name"
                                        value={form.middle_name}
                                        onChange={handleChange}
                                        required/>
                                </div>  

                                <div className="inputs-div flex-1">
                                    <label>Last Name <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input"
                                        name="last_name"
                                        value={form.last_name}
                                        onChange={handleChange}
                                        required/>
                                </div>
                            </div> 

                            <div className="flex gap-[0.9rem]">
                                <div className="inputs-div flex-1">
                                    <label>Email <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input"
                                        name="email"
                                        value={form.email}
                                        onChange={handleChange}
                                        required/>
                                </div>

                                <div className="inputs-div flex-1">
                                    <label>Home Address <span className="text-red-500">*</span></label>
                                    <input 
                                        className="log-reg-input" 
                                        name="address"
                                        value={form.address}
                                        onChange={handleChange}
                                        required/>
                                </div>  
                            </div> 
                            

                            <div className="inputs-div flex-1">
                                <label>ID Number <span className="text-red-500">*</span></label>
                                <input 
                                    type="number"
                                    className="log-reg-input" 
                                    name="id_num"
                                    value={form.id_num}
                                    onChange={handleChange}
                                    required/>
                            </div>

                            <div className="flex gap-[0.9rem]">
                                <div className="inputs-div flex-1">
                                    <label>Course <span className="text-red-500">*</span></label>
                                    <select 
                                        className="log-reg-input" 
                                        name="course"
                                        value={form.course}
                                        onChange={handleChange}
                                        required>
                                        <option value="" disabled hidden>Select your course</option>
                                        <option value='BSIT'>BS in Information Technology</option>
                                        <option value="BSCS">BS in Computer Science</option>
                                        <option value="ACT">Associate in Computer Technology</option>
                                    </select>
                                </div>

                                <div className="inputs-div flex-1">
                                    <label>Level <span className="text-red-500">*</span></label>
                                    <select 
                                        className="log-reg-input" 
                                        name="level"
                                        value={form.level}
                                        onChange={handleChange}
                                        required>
                                        <option value="" disabled hidden>Year Level</option>
                                        <option value='1'>1</option>
                                        <option value="2">2</option>
                                        <option value="3">3</option>
                                        <option value="4">4</option>
                                    </select>
                                </div>  
                            </div> 
                        </div>
                        
                    </div>
                    <div className="flex justify-end gap-[1rem] mt-[1.5rem]">
                        <button 
                            onClick={() => navigate('/myprofile')}
                            className="px-5 py-2 rounded-[10px] border border-[#E5E7EB] font-medium hover:bg-[#F3F4F6] transition"
                        >
                            <span className="bi bi-x-circle mr-2"></span>
                            Cancel
                        </button>

                        <button 
                            onClick={() => saveChanges()}
                            className="px-5 py-2 rounded-[10px] bg-[#4A2C8F] text-white font-medium hover:bg-[#3b2372] transition"
                        >
                            <span className="bi bi-check-circle mr-2"></span>
                            Save Changes
                        </button>
                    </div>   
                </div>
            </div>
        </div>
    )
}