import { useEffect, useState } from "react"
import AdminNavbar from "~/components/adminNavbar"
import SearchModal from "~/components/searchModal";
import AdminSearchBar from "~/components/adminSearchbar";
import SERVER from "../../config";

export default function AllStudents(){
    const server = import.meta.env.REACT_APP_SERVER;
    const user = JSON.parse(sessionStorage.getItem('user'));
    const [students, setStudents] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetch(`${SERVER}/api/getstudents`, {
            method: 'POST',
            headers: {
                'Content-Type' : 'application/json'
            },
            body: JSON.stringify({ role: user.role })
        })
        .then(res => res.json())
        .then(data => setStudents(data.students))
    }, [])

    console.log(students)

    const studentsList = students?.map((stud) => {
        return (
            <tr key={stud.email}>
                <td>{stud.id_num}</td>
                <td>{stud.first_name} {stud.last_name}</td>
                <td>{stud.course}</td>
                <td>{stud.level}</td>
                <td>{stud.sessions || 0}</td>
                <td>
                    <button className="text-blue-500">Edit</button>
                    <button className="text-red-500 ml-2">Delete</button>
                </td>
            </tr>
        )
    })

    return(
        <div className="main-div dm-font">
            <AdminNavbar chosen="students"/>
            <SearchModal show={showModal} close={() => setShowModal(false)} />
            <div className="w-full">
                <AdminSearchBar openModal={() => setShowModal(true)} />

                <div className="bg-[#F9FAFB] h-[calc(100vh-60px)] p-[2rem]">
                    <p className="text-2xl font-bold mb-4">Students</p>

                    <table className="w-full bg-white rounded-[20px] overflow-hidden border border-[#E5E7EB]">
                        <thead className="bg-[#F3F4F6]">
                            <tr className="text-left">
                                <th className="px-6 py-3 text-sm font-semibold">ID Number</th>
                                <th className="px-6 py-3 text-sm font-semibold">Name</th>
                                <th className="px-6 py-3 text-sm font-semibold">Course</th>
                                <th className="px-6 py-3 text-sm font-semibold">Year</th>
                                <th className="px-6 py-3 text-sm font-semibold">Remaining Sessions</th>
                                <th className="px-6 py-3 text-sm font-semibold">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {students?.map((stud, index) => (
                                <tr 
                                    key={stud.email}
                                    className="border-t border-[#E5E7EB] hover:bg-[#F9FAFB] transition"
                                >
                                    <td className="px-6 py-4 text-sm">{stud.id_num}</td>
                                    <td className="px-6 py-4 text-sm font-medium">
                                        {stud.first_name} {stud.last_name}
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className="px-3 py-1 rounded-full bg-[#EDE9FB] text-[#4A2C8F] text-xs font-semibold">
                                            {stud.course}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm">
                                        <span className="px-3 py-1 rounded-full bg-[#F5C518]/20 text-[#E8B400] text-xs font-semibold">
                                            Year {stud.level}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm">{stud.sessions || 0}</td>
                                    <td className="px-6 py-4 text-sm">
                                        <button className="text-blue-600 hover:underline font-medium">
                                            Edit
                                        </button>
                                        <button className="text-red-500 hover:underline font-medium ml-3">
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}