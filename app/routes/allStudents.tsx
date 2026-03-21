import { useEffect, useState } from "react"
import AdminNavbar from "~/components/adminNavbar"
import SearchModal from "~/components/searchModal";

export default function AllStudents(){
    const user = JSON.parse(sessionStorage.getItem('user'));
    const [students, setStudents] = useState(null);
    const [showModal, setShowModal] = useState(false);

    useEffect(() => {
        fetch('http://127.0.0.1:5000/api/getstudents', {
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
                <div className="bg-white h-[60px] border-b-[#E5E7EB] border flex items-center px-[1.5rem]">
                    <div className="relative flex items-center w-[50%] max-w-[700px] h-[70%]">
                        <span className="absolute bi bi-search top-[0.5rem] left-[0.5rem] opacity-60"></span>
                        <input 
                            onClick={() => setShowModal(true)}
                            className="h-full w-full bg-[#F3F4F6] border-[#D1D5DB] border rounded-[10px] pl-[2rem]"
                            placeholder="Search student"
                        />
                    </div>
                </div>

                <div className="bg-[#F9FAFB] h-[calc(100vh-60px)] p-[2rem]">
                    <p className="text-2xl font-bold mb-4">Students</p>

                    <table className="w-full bg-white rounded-lg overflow-hidden">
                        <thead className="bg-gray-100">
                            <tr>
                                <th>ID Number</th>
                                <th>Name</th>
                                <th>Course</th>
                                <th>Year</th>
                                <th>Remaining Sessions</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {studentsList}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}