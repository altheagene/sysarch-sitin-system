import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";
import AdminNavbar, { AdminTopbar } from "~/components/adminNavbar";
import { adminLoader } from "~/loaders/adminLoader";

/* Wraps every admin page: checks the session and the admin role once (in the browser,
   where the backend's cookie lives) and renders the sidebar once. */
export async function clientLoader() {
  return adminLoader();
}

// shown while the session check runs on first load
export function HydrateFallback() {
  return <div className="h-dvh w-full bg-page" />;
}

// which sidebar item to highlight for each URL
const ACTIVE: Record<string, string> = {
  "/admin": "home",
  "/students": "students",
  "/sitin": "sit-in",
  "/reservations": "reservations",
  "/labmanagement": "laboratories",
  "/testimonials": "testimonials",
  "/admin-announcements": "announcements",
  "/sitinrecords": "records",
  "/sitinreports": "reports",
  "/feedbackreports": "feedbacks",
  "/admin-settings": "",
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  // apply the saved theme (the switch lives in the profile menu) and sidebar state
  useEffect(() => {
    if (localStorage.getItem("theme") === "dark") document.documentElement.classList.add("dark");
    // phones always start collapsed so the page gets the width; the saved choice applies on wider screens
    setCollapsed(window.innerWidth < 768 || localStorage.getItem("adminSidebar") === "collapsed");
    // and collapse again whenever the window narrows to phone width
    const phone = window.matchMedia("(max-width: 767px)");
    const onChange = (e: MediaQueryListEvent) => { if (e.matches) setCollapsed(true); };
    // the Settings page can change the saved choice; apply it right away on wider screens
    const onPref = (e: Event) => { if (!phone.matches) setCollapsed((e as CustomEvent<boolean>).detail); };
    window.addEventListener("adminsidebar", onPref);
    phone.addEventListener("change", onChange);
    return () => {
      phone.removeEventListener("change", onChange);
      window.removeEventListener("adminsidebar", onPref);
    };
  }, []);

  function toggleSidebar() {
    setCollapsed(c => {
      localStorage.setItem("adminSidebar", c ? "expanded" : "collapsed");
      return !c;
    });
  }

  // `admin-theme` maps the shared colour tokens (bg-page, bg-card, …) to the dashboard palette
  return (
    <div className="admin-theme flex flex-col h-dvh w-full bg-page text-primary font-['DM_Sans',sans-serif]">
      <AdminTopbar collapsed={collapsed} onToggle={toggleSidebar} />
      <div className="flex flex-1 min-h-0">
        <AdminNavbar chosen={ACTIVE[pathname.toLowerCase()] ?? ""} collapsed={collapsed} />
        <div className="flex-1 min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
