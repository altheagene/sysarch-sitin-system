import { Outlet, useLocation } from "react-router";
import Navbar from "~/components/navbar";
import { studentLoader } from "~/loaders/studentLoader";

/* Wraps every student page: checks the session once (in the browser, where the
   backend's cookie lives) and renders the sidebar once. */
export async function clientLoader() {
  return studentLoader();
}

// shown while the session check runs on first load
export function HydrateFallback() {
  return <div className="h-dvh w-full bg-page" />;
}

// which sidebar item to highlight for each URL
const ACTIVE: Record<string, string> = {
  "/user": "dashboard",
  "/myreservations": "myreservations",
  "/mysessions": "mysessions",
  "/announcements": "announcements",
  "/laboratories": "laboratories",
  "/myprofile": "my-profile",
  "/editprofile": "my-profile",
  "/resetpassword": "my-profile",
};

export default function StudentLayout() {
  const { pathname } = useLocation();
  return (
    <div className="flex h-dvh w-full">
      <Navbar chosen={ACTIVE[pathname.toLowerCase()] ?? ""} />
      <div className="flex-1 min-w-0">
        <Outlet />
      </div>
    </div>
  );
}
