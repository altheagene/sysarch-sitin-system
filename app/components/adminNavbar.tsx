/* Admin chrome, modelled on the HolyApp super-admin console:
   a full-width top bar (sidebar toggle, brand, Admin badge, profile menu)
   above a plain white sidebar with small uppercase section labels. */
import type { ReactNode } from "react";
import { Link } from "react-router";
import AdminProfileMenu from "~/components/adminProfileMenu";

const SECTIONS = [
  {
    title: "Overview",
    items: [{ name: "home", label: "Dashboard", icon: "bi-grid-1x2", link: "/admin" }],
  },
  {
    title: "Sit-ins",
    items: [
      { name: "sit-in", label: "Current Sit-In", icon: "bi-person-workspace", link: "/sitin" },
      { name: "reservations", label: "Reservations", icon: "bi-calendar-check", link: "/reservations" },
      { name: "records", label: "Sit-In Records", icon: "bi-archive", link: "/sitinrecords" },
    ],
  },
  {
    title: "Management",
    items: [
      { name: "students", label: "Students", icon: "bi-people", link: "/students" },
      { name: "laboratories", label: "Laboratories", icon: "bi-pc-display", link: "/labmanagement" },
      { name: "announcements", label: "Announcements", icon: "bi-megaphone", link: "/admin-announcements" },
      { name: "testimonials", label: "Testimonials", icon: "bi-chat-quote", link: "/testimonials" },
    ],
  },
  {
    title: "Reports",
    items: [
      { name: "reports", label: "Sit-In Reports", icon: "bi-bar-chart", link: "/sitinreports" },
      { name: "feedbacks", label: "Feedback Reports", icon: "bi-chat-square-text", link: "/feedbackreports" },
    ],
  },
];

export function AdminTopbar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  return (
    <header className="h-16 shrink-0 flex items-center justify-between gap-3 border-b border-default bg-card pl-2 pr-5">
      <div className="flex items-center min-w-0">
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="w-10 h-9 shrink-0 rounded-lg !bg-transparent border-0 !text-secondary hover:!bg-[var(--surface)] hover:!text-primary hover:!scale-100 flex items-center justify-center transition-colors"
        >
          <i className={`bi ${collapsed ? "bi-layout-sidebar-inset" : "bi-layout-sidebar"} text-[1rem]`} />
        </button>

        <Link to="/admin" className="flex items-center gap-2.5 min-w-0 no-underline ml-1">
          <img src="/images/ccs_logo.png" alt="" className="h-[34px] w-[34px] object-contain shrink-0" />
          <span className="min-w-0 leading-tight">
            <span className="block truncate text-[13.5px] font-extrabold tracking-[0.2px] text-primary">CCS Sit-In</span>
            <span className="block truncate text-[10.5px] text-tertiary">Laboratory Control Center</span>
          </span>
        </Link>
        <span className="hidden sm:inline-block ml-2.5 shrink-0 rounded-full border border-[var(--gold)] bg-[var(--goldPale)] px-[7px] py-0.5 text-[9.5px] font-bold uppercase tracking-[0.06em] text-[var(--accentDeep)] dark:text-[var(--goldInk)]">
          Admin
        </span>
      </div>

      <AdminProfileMenu />
    </header>
  );
}

export default function AdminNavbar({ chosen, collapsed }: { chosen: string; collapsed: boolean }) {
  return (
    <aside
      className={`h-full shrink-0 flex flex-col border-r border-default bg-card transition-[width] duration-200 ${
        collapsed ? "w-14" : "w-[230px]"
      }`}
    >
      {/* the global `nav` style paints a background and border, so both are reset here */}
      <nav aria-label="Admin" className="admin-scroll flex-1 overflow-y-auto overflow-x-hidden px-2 py-2.5 !bg-transparent !border-0">
        {SECTIONS.map((section, i) => (
          <NavSection key={section.title} label={section.title} collapsed={collapsed} first={i === 0}>
            {section.items.map(item => (
              <SidebarLink key={item.name} {...item} active={chosen === item.name} collapsed={collapsed} />
            ))}
          </NavSection>
        ))}
      </nav>
    </aside>
  );
}

function NavSection({ label, collapsed, first, children }: { label: string; collapsed: boolean; first: boolean; children: ReactNode }) {
  return (
    <div>
      {collapsed
        ? !first && <div className="mx-2 my-2 h-px bg-[var(--borderColor)]" aria-hidden />
        : <p className={`m-0 mb-1.5 px-2 text-[10.5px] font-bold tracking-[0.08em] uppercase text-tertiary ${first ? "mt-1" : "mt-3.5"}`}>{label}</p>}
      <ul className="list-none m-0 p-0">{children}</ul>
    </div>
  );
}

function SidebarLink({ label, icon, link, active, collapsed }: { label: string; icon: string; link: string; active: boolean; collapsed: boolean }) {
  return (
    <li>
      <Link
        to={link}
        aria-current={active ? "page" : undefined}
        aria-label={collapsed ? label : undefined}
        className={`group relative mb-0.5 flex items-center gap-2.5 whitespace-nowrap rounded-lg text-[13.3px] no-underline ${
          collapsed ? "justify-center py-2.5" : "px-2.5 py-[9px]"
        } ${
          active
            ? "bg-[var(--accentPale)] font-bold text-[var(--accentDeep)]"
            : "font-medium text-secondary hover:bg-[var(--accentPale)] hover:text-primary"
        }`}
      >
        <i className={`bi ${icon} text-[15px] leading-none w-[17px] text-center shrink-0 ${active ? "" : "opacity-80"}`} />
        {!collapsed && <span className="overflow-hidden">{label}</span>}
        {collapsed && (
          <span className="pointer-events-none absolute left-[calc(100%+10px)] top-1/2 z-[100] -translate-y-1/2 whitespace-nowrap rounded-[7px] bg-[#1D1A2B] px-2.5 py-[5px] text-xs font-semibold text-white opacity-0 shadow-[0_2px_8px_rgba(0,0,0,0.2)] transition-opacity group-hover:opacity-100">
            {label}
          </span>
        )}
      </Link>
    </li>
  );
}
