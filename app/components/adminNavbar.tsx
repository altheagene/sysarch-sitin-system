import { Link } from "react-router";

interface NavbarProps {
  chosen: string;
}

const SECTIONS = [
  {
    title: "Main",
    items: [
      { name: "home", label: "Dashboard", icon: "bi-grid-1x2", link: "/admin" },
      { name: "students", label: "Students", icon: "bi-people", link: "/students" },
      { name: "sit-in", label: "Current Sit-In", icon: "bi-clock-history", link: "/sitin" },
      { name: "reservations", label: "Reservations", icon: "bi-calendar-check", link: "/reservations" },
      { name: "laboratories", label: "Laboratories", icon: "bi-pc-display", link: "/labmanagement" },
      { name: "testimonials", label: "Testimonials", icon: "bi-chat-quote", link: "/testimonials" },
      { name: "announcements", label: "Announcements", icon: "bi-megaphone", link: "/admin-announcements" },
    ],
  },
  {
    title: "Records",
    items: [
      { name: "records", label: "Sit-In Records", icon: "bi-archive", link: "/sitinrecords" },
      { name: "reports", label: "Sit-In Reports", icon: "bi-bar-chart", link: "/sitinreports" },
      { name: "feedbacks", label: "Feedback Reports", icon: "bi-chat-square-text", link: "/feedbackreports" },
    ],
  },
];

export default function AdminNavbar({ chosen }: NavbarProps) {
  return (
    <aside className="w-[260px] shrink-0 h-dvh flex flex-col bg-white dark:bg-[#140E2B] border-r border-gray-100 dark:border-white/[0.06] font-['DM_Sans',sans-serif]">
      {/* brand */}
      <Link to="/admin" className="flex items-center gap-3 px-7 pt-8 pb-8 no-underline">
        <img src="/images/ccs_logo.png" alt="CCS logo" className="h-10 w-auto" />
        <span className="leading-tight">
          <span className="block font-['Plus_Jakarta_Sans',sans-serif] font-extrabold text-[1.15rem] text-[#160D38] dark:text-white">CCS Sit-In</span>
          <span className="block text-[0.72rem] text-gray-500 dark:text-gray-400">Admin console</span>
        </span>
      </Link>

      {/* the global `nav` style paints a background and border, so both are reset here */}
      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-4 pb-6 flex flex-col gap-6 !bg-transparent !border-0">
        {SECTIONS.map(section => (
          <div key={section.title}>
            <p className="m-0 px-3 mb-2 text-[0.72rem] font-semibold uppercase tracking-[0.12em] text-gray-400 dark:text-gray-500">{section.title}</p>
            <ul className="list-none m-0 p-0 flex flex-col gap-1">
              {section.items.map(item => {
                const active = chosen === item.name;
                return (
                  <li key={item.name}>
                    <Link
                      to={item.link}
                      aria-current={active ? "page" : undefined}
                      className={`flex items-center gap-3 h-11 px-3 rounded-xl text-[0.92rem] no-underline transition-colors ${
                        active
                          ? "bg-[#F5C424] text-[#160D38] font-semibold"
                          : "text-gray-600 dark:text-gray-300 font-medium hover:bg-gray-100 dark:hover:bg-white/[0.06] hover:text-[#160D38] dark:hover:text-white"
                      }`}
                    >
                      <i className={`bi ${item.icon} text-[1.05rem]`} />
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

    </aside>
  );
}
