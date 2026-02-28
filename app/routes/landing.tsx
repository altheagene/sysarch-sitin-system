import { Link } from "react-router"

export default function Landing(){
    return(
        <div className="bg-white h-screen">
            <nav className="bg-white flex justify-between h-[60px] items-center px-[1.5rem]">
                <p>Sit-In Monitoring System</p>
                <ul className="flex gap-[1rem]">
                    <li> <Link to={'/login'}>Login</Link></li>
                    <li><Link to={'/register'}>Register</Link></li>
                </ul>
            </nav>
            <div>

            </div>
        </div>
    )
}