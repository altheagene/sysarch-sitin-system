import NavListItem from './navListItem';
import { useEffect, useState } from "react";
import SERVER from "../config";

interface NavbarProps {
  chosen: string;
}

export default function AdminNavbar({ chosen }: NavbarProps) {
  const [isDark, setIsDark] = useState(false);

  // load saved theme
  useEffect(() => {
    const saved = localStorage.getItem("theme");

    if (saved === "dark") {
      document.documentElement.classList.add("dark");
      setIsDark(true);
    }
  }, []);

  function toggleTheme() {
    const html = document.documentElement;

    html.classList.toggle("dark");

    const darkEnabled = html.classList.contains("dark");

    localStorage.setItem("theme", darkEnabled ? "dark" : "light");

    setIsDark(darkEnabled);
  }

  // end the server session before leaving, otherwise the admin stays signed in
  async function handleLogout() {
    try {
      await fetch(`${SERVER}/logout`, { method: "POST", credentials: "include" });
    } finally {
      window.location.href = "/login";
    }
  }

  return (
    <nav className="custom-scrollbar  w-[350px] border-r border-white/20 dark:border-white/10 flex flex-col text-white min-h-screen relative overflow-y-auto shadow-xl transition-colors duration-300">

      {/* GRID */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:28px_28px] pointer-events-none" />

      {/* BRAND */}
      <div className="relative z-10 px-5 pt-6 pb-5 border-b border-white/10 dark:border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center shadow-[0_0_0_3px_rgba(245,197,24,0.25)]">
            <img src="/images/ccs_logo.png" className="h-[22px]" />
          </div>

          <div className="flex flex-col leading-tight">
            <span className="font-bold text-white text-[1.1rem]">
              CCS <span className="text-[#F5C518]">Sit-In</span>
            </span>
            <span className="text-[0.68rem] text-white/40 uppercase tracking-widest">
              System
            </span>
          </div>
        </div>
      </div>

      {/* ROLE */}
      <div className="relative z-10 mx-5 mt-4 mb-2 bg-white/5 border border-white/20 dark:border-white/10 rounded-lg py-2 px-3 flex items-center gap-2">
        <div className="w-2 h-2 rounded-full bg-[#F5C518]" />
        <div className="text-[0.7rem] font-bold text-[#F5C518] uppercase">
          Admin Access
        </div>
      </div>

      {/* NAV */}
      <div className="relative z-10 flex-1 px-3 py-4 flex flex-col gap-6">

        <div>
          <div className="text-[0.65rem] font-bold uppercase text-white/30 px-2 mb-1.5">
            Main
          </div>

          <ul className="flex flex-col gap-0.5">
            <NavListItem iconClass="bi bi-grid" label="Home" name="home" chosen={chosen} link='/admin' />
            <NavListItem iconClass="bi bi-people" label="Students" name="students" chosen={chosen} link='/students' />
            <NavListItem iconClass="bi bi-clock-history" label="Current Sit-In" name="sit-in" chosen={chosen} link='/sitin' />
            <NavListItem iconClass="bi bi-calendar-check" label="Reservations" name="reservations" chosen={chosen} link='/reservations' />
            <NavListItem iconClass="bi bi-pc-display" label="Laboratories" name="laboratories" chosen={chosen} link='/labManagement' />
            <NavListItem iconClass="bi bi-chat-quote" label="Testimonials" name="testimonials" chosen={chosen} link='/testimonials' />
            <NavListItem iconClass="bi bi-bell" label="Announcements" name="announcements" chosen={chosen} link='/admin-announcements' />
          </ul>
        </div>

        <div>
          <div className="text-[0.65rem] font-bold uppercase text-white/30 px-2 mb-1.5">
            Records
          </div>

          <ul className="flex flex-col gap-0.5">
            <NavListItem iconClass="bi bi-archive" label="Sit-In Records" name="records" chosen={chosen} link='/sitinrecords' />
            <NavListItem iconClass="bi bi-bar-chart-steps" label="Sit-In Reports" name="reports" chosen={chosen} link='/sitinreports' />
            <NavListItem iconClass="bi bi-chat-square-text" label="Feedback Reports" name="feedbacks" chosen={chosen} link='/feedbackreports' />
          </ul>
        </div>

        <div>
          <div className="text-[0.65rem] font-bold uppercase text-white/30 px-2 mb-1.5">
            Account
          </div>

          <ul className="flex flex-col gap-0.5">
            <NavListItem iconClass="bi bi-person-circle" label="My Profile" name="my-profile" chosen={chosen} link='/admin' />
          </ul>
        </div>
      </div>

      {/* THEME TOGGLE (NEW) */}
      <div className="relative z-10 px-5 pb-3">
        <button
          onClick={toggleTheme}
          className="text-white w-full flex items-center justify-center gap-2 rounded-lg bg-white/10 hover:bg-white/20 transition py-2 text-sm font-medium"
        >
          <i className={`bi ${isDark ? "bi-sun-fill" : "bi-moon-fill"}`} />
          {isDark ? "Light Mode" : "Dark Mode"}
        </button>
      </div>

      {/* FOOTER */}
      <div className="relative z-10 mt-auto px-5 py-4 border-t border-white/10 dark:border-white/5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <div className="text-[0.8rem] font-semibold">Signed in</div>
            <div className="text-[0.67rem] text-white/40">Administrator</div>
          </div>

          <button
            onClick={handleLogout}
            className="w-9 h-9 rounded-lg bg-white/10 hover:bg-red-500/20 transition flex items-center justify-center"
          >
            <i className="text-white bi bi-box-arrow-right" />
          </button>
        </div>
      </div>
    </nav>
  );
}