// Navbar.jsx
import NavListItem from './navListItem';
import { useEffect, useState } from "react";
import SERVER from "../config";

interface NavbarProps {
  chosen: string;
}
export default function Navbar({ chosen } : NavbarProps) {
  const spanStyle = 'text-[0.72rem] opacity-55 text-white';
  const [notifications, setNotifications] = useState(0);
  

    function handleLogout() {
      fetch(`${SERVER}/logout`,
        {
          method: 'POST',
          credentials: 'include'
        }
      )
        window.location.href = "/login";
    }
    
    useEffect(() => {
       fetch(`${SERVER}/api/getunread`, {
        method: 'GET',
        credentials: "include"
       })
                  .then(res => res.json())
                  .then(data => {console.log(data); setNotifications(data.unread.length)})
    }, [])
  return (
    <nav className="w-[350px] bg-[#2D1B69] flex flex-col text-white">

      <div className="h-[15%] flex flex-col justify-center px-[1.25rem] border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-[10px] bg-white/10 flex items-center justify-center flex-shrink-0">
            <img src="/images/ccs_logo.png" alt="CCS logo" className="h-[28px] w-auto" />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-[1rem] text-white leading-none">
              CCS <span className="text-[#F5C518]">Sit-In System</span>
            </span>
            <span className="text-[0.68rem] text-white/50 tracking-widest uppercase mt-[3px]">Student Access</span>
          </div>
        </div>
        <div className="mt-3 h-[2px] rounded-full bg-gradient-to-r from-[#6B46C1] via-[#F5C518] to-transparent opacity-60" />
      </div>

      <div className="h-[70%] flex flex-col gap-[0.8rem] px-[1rem]">
        <div>
          <span className={spanStyle}>MAIN</span>
          <ul className="mt-2 flex flex-col gap-[0.5rem]">
            <NavListItem iconClass="bi bi-grid" label="Dashboard" name="dashboard" chosen={chosen} link='/user'/>
            <NavListItem iconClass="bi bi-file-earmark-plus" label="Resesrvations" name="myreservations" chosen={chosen} link='/myreservations' />
            <NavListItem iconClass="bi bi-calendar" label="My Sessions" name="mysessions" chosen={chosen} link='/mysessions' />
            <div className='relative'>
              <NavListItem iconClass="bi bi-megaphone" label="Notifications" name="announcements" chosen={chosen} link='/announcements' />
              <div className="absolute right-[1rem] top-[0.5rem]">
                  {notifications > 0 && chosen !== "announcements" && (
                      <span className="flex items-center justify-center bg-red-500 text-white text-xs h-5 w-5 rounded-full">
                          {notifications}
                      </span>
                  )}
              </div>            
            </div>
          </ul>
        </div>

        <div>
          <span className={spanStyle}>LABORATORIES</span>
          <ul className="mt-2 flex flex-col gap-[0.5rem]">
            {/* <NavListItem iconClass="bi bi-laptop" label="Lab Reservations" name="myreservations" chosen={chosen} link='/myreservations'/> */}
            <NavListItem iconClass="bi bi-laptop" label="Laboratories" name="laboratories" chosen={chosen} link='/laboratories'/>
            <NavListItem iconClass="bi bi-calendar" label="Lab Schedule" name="lab-schedule" chosen={chosen} link='/user'/>
          </ul>
        </div>

        <div>
          <span className={spanStyle}>ACCOUNT</span>
          <ul className="mt-2 flex flex-col gap-[0.5rem]">
            <NavListItem iconClass="bi bi-person" label="My Profile" name="my-profile" chosen={chosen} link='/myprofile'/>
            <NavListItem iconClass="bi bi-gear" label="Settings" name="settings" chosen={chosen} link='/user'/>
          </ul>
        </div>
      </div>


      <div className="h-[15%] flex items-center px-[1.25rem] border-t border-white/10">
        <div className="w-full flex items-center justify-between">
          <div className="flex flex-col leading-tight">
            <span className="text-[0.8rem] font-semibold text-white">Signed in</span>
            <span className="text-[0.68rem] text-white/40">Student Account</span>
          </div>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3 py-2 rounded-[10px] bg-white/10 hover:bg-[#F5C518]/20 hover:text-[#F5C518] transition-all duration-200 group"
          >
            <i className="bi bi-box-arrow-right text-[1rem]" />
            <span className="text-[0.75rem] font-semibold">Logout</span>
          </button>
        </div>
      </div>

    </nav>
  );
}