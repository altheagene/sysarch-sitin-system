import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import SERVER from "../config";

/* Theme is shared by the menu switch and the Settings page; a window event keeps both in sync. */
export function setTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  localStorage.setItem("theme", dark ? "dark" : "light");
  window.dispatchEvent(new CustomEvent("themechange", { detail: dark }));
}
export const isDarkTheme = () =>
  typeof document !== "undefined" &&
  (document.documentElement.classList.contains("dark") || localStorage.getItem("theme") === "dark");

/* Upper-right profile button for admin pages. Opens a small menu with the
   account, the dark-mode switch and log out. */
export default function AdminProfileMenu({ compact = false }: { compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [isDark, setIsDark] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const firstItemRef = useRef<HTMLAnchorElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // child effects run before the layout applies the saved theme, so check storage too
    setIsDark(isDarkTheme());
    const onTheme = (e: Event) => setIsDark((e as CustomEvent<boolean>).detail);
    window.addEventListener("themechange", onTheme);
    fetch(`${SERVER}/getaccinfo`, { method: "POST", credentials: "include" })
      .then(res => (res.ok ? res.json() : null))
      .then(data => data && setName(`${data.first_name ?? ""} ${data.last_name ?? ""}`.trim()))
      .catch(() => {});
    return () => window.removeEventListener("themechange", onTheme);
  }, []);

  // close on outside click or Escape; focus the first item when opening
  useEffect(() => {
    if (!open) return;
    firstItemRef.current?.focus();
    const onClick = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggleTheme = () => setTheme(!isDark);

  // end the server session before leaving, otherwise the admin stays signed in
  async function logout() {
    try {
      await fetch(`${SERVER}/logout`, { method: "POST", credentials: "include" });
    } finally {
      window.location.href = "/login";
    }
  }

  const first = name.split(/\s+/)[0];
  const initials = name ? name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase() : "A";
  const item = "w-full flex items-center gap-3 h-10 px-3 rounded-lg !bg-transparent border-0 text-left text-[0.9rem] font-medium hover:!scale-100 transition-colors focus-visible:outline-none";

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className={`flex items-center gap-3 rounded-xl !bg-transparent border-0 !text-[#160D38] dark:!text-white hover:!bg-black/[0.04] dark:hover:!bg-white/[0.06] hover:!scale-100 transition-colors ${compact ? "h-11 pl-1 pr-2" : "h-12 pl-1.5 pr-2.5"}`}
      >
        <span className={`rounded-full bg-[#EDE7FB] dark:bg-[#5523B5]/30 text-[#5523B5] dark:text-[#C9B6F7] font-bold flex items-center justify-center shrink-0 ${compact ? "w-9 h-9 text-[0.8rem]" : "w-11 h-11"}`}>
          {initials}
        </span>
        <span className="hidden sm:block text-left leading-tight">
          <span className={`block font-semibold ${compact ? "text-[0.88rem]" : ""}`}>{first ? `Hi, ${first}` : "Administrator"}</span>
          <span className={`block text-gray-500 dark:text-gray-400 ${compact ? "text-[0.74rem]" : "text-[0.8rem]"}`}>Lab administrator</span>
        </span>
        <i className={`bi bi-chevron-down text-[0.75rem] text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[260px] rounded-2xl bg-white dark:bg-[#1A1338] border border-gray-100 dark:border-white/10 shadow-[0_16px_40px_rgba(22,13,56,0.16)] p-2"
        >
          <div className="flex items-center gap-3 px-3 py-3 mb-1 border-b border-gray-100 dark:border-white/10">
            <span className="w-10 h-10 rounded-full bg-[#EDE7FB] dark:bg-[#5523B5]/30 text-[#5523B5] dark:text-[#C9B6F7] font-bold text-[0.85rem] flex items-center justify-center shrink-0">{initials}</span>
            <span className="min-w-0 leading-tight">
              <span className="block text-[0.92rem] font-semibold text-[#160D38] dark:text-white truncate">{name || "Administrator"}</span>
              <span className="block text-[0.78rem] text-gray-500 dark:text-gray-400">Administrator</span>
            </span>
          </div>

          <Link
            ref={firstItemRef}
            to="/admin-settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={`${item} no-underline !text-gray-700 dark:!text-gray-200 hover:!bg-gray-100 dark:hover:!bg-white/[0.06] focus-visible:!bg-gray-100 dark:focus-visible:!bg-white/[0.06]`}
          >
            <i className="bi bi-gear text-[1rem]" />
            Settings
          </Link>

          <button
            role="menuitemcheckbox"
            aria-checked={isDark}
            onClick={toggleTheme}
            className={`${item} !text-gray-700 dark:!text-gray-200 hover:!bg-gray-100 dark:hover:!bg-white/[0.06] focus-visible:!bg-gray-100 dark:focus-visible:!bg-white/[0.06]`}
          >
            <i className={`bi ${isDark ? "bi-moon-fill" : "bi-moon"} text-[1rem]`} />
            <span className="flex-1">Dark mode</span>
            {/* switch */}
            <span className={`w-9 h-5 rounded-full p-0.5 transition-colors ${isDark ? "bg-[#5523B5]" : "bg-gray-300"}`}>
              <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${isDark ? "translate-x-4" : ""}`} />
            </span>
          </button>

          <div className="h-px bg-gray-100 dark:bg-white/10 my-1.5 mx-1" role="separator" />

          <button
            role="menuitem"
            onClick={logout}
            className={`${item} !text-red-600 dark:!text-red-400 hover:!bg-red-50 dark:hover:!bg-red-500/10 focus-visible:!bg-red-50 dark:focus-visible:!bg-red-500/10`}
          >
            <i className="bi bi-box-arrow-right text-[1rem]" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
