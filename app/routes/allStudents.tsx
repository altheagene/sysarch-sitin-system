import { useEffect, useState } from "react"
import AdminNavbar from "~/components/adminNavbar"

export default function AllStudents(){

    const [students, setStudents] = useState(null)
    useEffect(() => {
        fetch('http://127.0.0.1:5000/api/getstudents', 
            {
                method: 'GET',
                
            }
        )
    }, [])
    return(
        <div className="main-div dm-font">
            <AdminNavbar chosen="students"/>
            <div className="w-full">
                <div className="bg-white h-[60px] border-b-[#E5E7EB] border flex items-center px-[1.5rem]">
                    <div className="relative flex items-center w-[50%] max-w-[700px] h-[70%]">
                        <span className="absolute bi bi-search top-[0.5rem] left-[0.5rem] opacity-60"></span>
                        <input 
                            className="h-full w-full bg-[#F3F4F6] border-[#D1D5DB]  border rounded-[10px] pl-[2rem]"
                            placeholder="Search student"></input>
                    </div>
                </div>
                <div className="bg-[#F9FAFB] h-[calc(100vh-60px)] p-[2rem]">
                    <p className="text-2xl font-bold">Students</p>
                    <table>
                        <tr>
                            <td>ID Number</td>
                            <td>Name</td>
                            <td>Course</td>
                            <td>Year</td>
                            <td>Remaining Sessions</td>
                            <td>Actions</td>
                        </tr>
                    </table>
                </div>
            </div>
        </div>
    )
}