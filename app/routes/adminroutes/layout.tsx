import { Outlet, useLocation } from "react-router";
import AdminNavbar from "~/components/adminNavbar";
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
};

export default function AdminLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex h-dvh w-full">
      <AdminNavbar chosen={ACTIVE[pathname.toLowerCase()] ?? ""} />
      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
