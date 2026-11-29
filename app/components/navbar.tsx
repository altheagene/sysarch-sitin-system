// Navbar.tsx
import NavListItem from './navListItem';
import { useEffect, useState } from "react";
import SERVER from "../config";

interface NavbarProps {
  chosen: string;
}

export default function Navbar({ chosen }: NavbarProps) {
  const [notifications, setNotifications] = useState(0);

  // sync current theme state with UI
  const [isDark, setIsDark] = useState(false);

useEffect(() => {
  const savedTheme = localStorage.getItem("theme");

  if (savedTheme === "dark") {
    document.documentElement.classList.add("dark");
    setIsDark(true);
  }
}, []);

  function handleLogout() {
    fetch(`${SERVER}/logout`, {
      method: 'POST',
      credentials: 'include'
    });

    window.location.href = "/login";
  }

  function toggleTheme() {
    const html = document.documentElement;

    html.classList.toggle("dark");

    const darkEnabled = html.classList.contains("dark");

    localStorage.setItem(
      "theme",
      darkEnabled ? "dark" : "light"
    );

    setIsDark(darkEnabled);
  }

  useEffect(() => {
    fetch(`${SERVER}/api/getunread`, {
      method: 'GET',
      credentials: "include"
    })
      .then(res => res.json())
      .then(data => {
        console.log(data);
        setNotifications(data.unread.length);
      });
  }, [chosen]); // the sidebar now stays mounted, so refresh the badge on each page change

  return (
    <nav className="custom-scrollbar  w-[350px] border-r border-white/20 flex flex-col text-white min-h-screen relative overflow-y-auto shadow-xl transition-colors duration-300">
      
      {/* Subtle grid pattern overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

      {/* Brand Section */}
      <div className="relative z-10 px-5 pt-6 pb-4 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-[0_0_0_3px_rgba(245,197,24,0.25)]">
            <img
              src="/images/ccs_logo.png"
              alt="CCS logo"
              className="h-[22px] w-auto"
            />
          </div>

          <div className="flex flex-col leading-tight">
            <span className="font-['Playfair_Display',serif] font-bold text-[1.1rem] text-white leading-none tracking-wide">
              CCS <span className="text-[#F5C518]">Sit-In</span>
            </span>

            <span className="text-[0.68rem] text-white/40 tracking-widest uppercase mt-1 font-medium">
              Student Access
            </span>
          </div>
        </div>
      </div>

      {/* Role Badge */}
      <div className="relative z-10 mx-5 mt-4 mb-2 bg-white/5 border border-white/20 rounded-lg py-2 px-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-[#F5C518] flex-shrink-0" />

        <div className="text-[0.7rem] font-bold text-[#F5C518] tracking-wider uppercase">
          Student Account
        </div>
      </div>

      {/* Navigation Items */}
      <div className="relative z-10 flex-1 px-3 py-4 flex flex-col gap-6">

        {/* MAIN Section */}
        <div>
          <div className="text-[0.65rem] font-bold tracking-[0.14em] uppercase text-white/30 px-2 mb-1.5">
            Main
          </div>

          <ul className="flex flex-col gap-0.5">
            <NavListItem
              iconClass="bi bi-grid"
              label="Dashboard"
              name="dashboard"
              chosen={chosen}
              link='/user'
            />

            <NavListItem
              iconClass="bi bi-file-earmark-plus"
              label="Reservations"
              name="myreservations"
              chosen={chosen}
              link='/myreservations'
            />

            <NavListItem
              iconClass="bi bi-calendar"
              label="My Sessions"
              name="mysessions"
              chosen={chosen}
              link='/mysessions'
            />

            <div className="relative">
              <NavListItem
                iconClass="bi bi-megaphone"
                label="Notifications"
                name="announcements"
                chosen={chosen}
                link='/announcements'
              />

              {notifications > 0 && chosen !== "announcements" && (
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center justify-center bg-red-500 text-white text-[0.65rem] font-bold h-5 min-w-[20px] px-1 rounded-full shadow-sm">
                  {notifications}
                </div>
              )}
            </div>
          </ul>
        </div>

        {/* LABORATORIES Section */}
        {/* <div>
          <div className="text-[0.65rem] font-bold tracking-[0.14em] uppercase text-white/30 px-2 mb-1.5">
            Laboratories
          </div>

          <ul className="flex flex-col gap-0.5">
            <NavListItem
              iconClass="bi bi-laptop"
              label="Laboratories"
              name="laboratories"
              chosen={chosen}
              link='/laboratories'
            /> */}

            {/* <NavListItem
              iconClass="bi bi-calendar-week"
              label="Lab Schedule"
              name="lab-schedule"
              chosen={chosen}
              link='/user'
            /> */}
          {/* </ul>
        </div> */}

        {/* ACCOUNT Section */}
        <div>
          <div className="text-[0.65rem] font-bold tracking-[0.14em] uppercase text-white/30 px-2 mb-1.5">
            Account
          </div>

          <ul className="flex flex-col gap-0.5">
            <NavListItem
              iconClass="bi bi-person"
              label="My Profile"
              name="my-profile"
              chosen={chosen}
              link='/myprofile'
            />

            {/* <NavListItem
              iconClass="bi bi-gear"
              label="Settings"
              name="settings"
              chosen={chosen}
              link='/user'
            /> */}
          </ul>
        </div>
      </div>

      {/* Theme Toggle */}
      <div className="relative z-10 px-5 pb-3">
        <button
          onClick={toggleTheme}
          className=" text-white w-full flex items-center justify-center gap-2 rounded-lg bg-white/10 hover:bg-white/20 transition-all duration-200 py-2 text-sm font-medium"
        >
          <i className={`bi ${isDark ? "bi-sun-fill" : "bi-moon-fill"}`} />

          {isDark ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      {/* Footer / Logout Section */}
      <div className="relative z-10 mt-auto px-5 py-4 border-t border-white/10">
        <div className="flex items-center justify-between gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-[0.8rem] font-semibold text-white truncate">
              Signed in
            </div>

            <div className="text-[0.67rem] text-white/40 truncate">
              Student Account
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-red-500/20 hover:text-red-300 transition-all duration-200 flex items-center justify-center flex-shrink-0 group"
            title="Sign out"
          >
            <i className="text-white bi bi-box-arrow-right text-[1rem]" />
          </button>
        </div>
      </div>
    </nav>
  );
}