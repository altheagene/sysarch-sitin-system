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
export default function AdminProfileMenu() {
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

  const initials = name ? name.split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase() : "A";
  const item = "w-full flex items-center gap-2.5 h-9 px-2.5 rounded-lg !bg-transparent border-0 text-left text-[13px] font-medium hover:!scale-100 transition-colors focus-visible:outline-none";

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(o => !o)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        className="flex items-center gap-2 h-10 pl-1 pr-2 rounded-lg !bg-transparent border-0 !text-primary hover:!bg-[var(--surface)] hover:!scale-100 transition-colors"
      >
        <span className="w-8 h-8 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] text-xs font-bold flex items-center justify-center shrink-0">
          {initials}
        </span>
        <span className="hidden sm:block text-left leading-tight">
          <span className="block text-[12.5px] font-semibold">{name || "Administrator"}</span>
          <span className="block text-[10.5px] text-tertiary">Administrator</span>
        </span>
        <i className={`bi bi-chevron-down text-[0.65rem] text-tertiary transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Account"
          className="absolute right-0 top-[calc(100%+6px)] z-50 w-[240px] rounded-xl bg-card border border-default shadow-[0_12px_32px_rgba(20,15,40,0.14)] p-1.5"
        >
          <div className="flex items-center gap-2.5 px-2.5 py-2.5 mb-1 border-b border-default">
            <span className="w-8 h-8 rounded-full bg-[var(--accentPale)] text-[var(--accentDeep)] font-bold text-xs flex items-center justify-center shrink-0">{initials}</span>
            <span className="min-w-0 leading-tight">
              <span className="block text-[13px] font-semibold text-primary truncate">{name || "Administrator"}</span>
              <span className="block text-[11px] text-tertiary">Administrator</span>
            </span>
          </div>

          <Link
            ref={firstItemRef}
            to="/admin-settings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className={`${item} no-underline !text-primary hover:!bg-[var(--surface)] focus-visible:!bg-[var(--surface)]`}
          >
            <i className="bi bi-gear text-[0.95rem] text-secondary" />
            Settings
          </Link>

          <button
            role="menuitemcheckbox"
            aria-checked={isDark}
            onClick={toggleTheme}
            className={`${item} !text-primary hover:!bg-[var(--surface)] focus-visible:!bg-[var(--surface)]`}
          >
            <i className={`bi ${isDark ? "bi-moon-fill" : "bi-moon"} text-[0.95rem] text-secondary`} />
            <span className="flex-1">Dark mode</span>
            {/* switch */}
            <span className={`w-9 h-5 rounded-full p-0.5 transition-colors ${isDark ? "bg-[#5523B5]" : "bg-gray-300"}`}>
              <span className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${isDark ? "translate-x-4" : ""}`} />
            </span>
          </button>

          <div className="h-px bg-[var(--borderColor)] my-1 mx-1" role="separator" />

          <button
            role="menuitem"
            onClick={logout}
            className={`${item} !text-red-600 dark:!text-red-400 hover:!bg-red-50 dark:hover:!bg-red-500/10 focus-visible:!bg-red-50 dark:focus-visible:!bg-red-500/10`}
          >
            <i className="bi bi-box-arrow-right text-[0.95rem]" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
