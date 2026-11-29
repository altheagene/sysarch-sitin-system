import { useEffect, useState, type ReactNode } from "react";
import { isDarkTheme, setTheme } from "~/components/adminProfileMenu";
import { AdminPage, Button, Card, Notice, heading, inputCls } from "~/components/admin/ui";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Settings | CCS Sit-In Admin" }];
}

type Account = { first_name?: string; last_name?: string; id_num?: string | number; email?: string; role?: string };

const SECTIONS = [
  { id: "account", label: "Account", icon: "bi-person" },
  { id: "appearance", label: "Appearance", icon: "bi-palette" },
  { id: "password", label: "Password", icon: "bi-key" },
];
const MIN_LENGTH = 8;

export default function AdminSettings() {
  const [account, setAccount] = useState<Account | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [dark, setDark] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [active, setActive] = useState("account");

  useEffect(() => {
    setDark(isDarkTheme());
    try { setSidebarCollapsed(localStorage.getItem("adminSidebar") === "collapsed"); } catch { /* storage blocked */ }
    const onTheme = (e: Event) => setDark((e as CustomEvent<boolean>).detail);
    window.addEventListener("themechange", onTheme);

    fetch(`${SERVER}/getaccinfo`, { method: "POST", credentials: "include" })
      .then(res => (res.ok ? res.json() : null))
      // keep only what the page shows
      .then(d => setAccount(d ? { first_name: d.first_name, last_name: d.last_name, id_num: d.id_num, email: d.email, role: d.role } : null))
      .catch(() => {})
      .finally(() => setLoaded(true));
    return () => window.removeEventListener("themechange", onTheme);
  }, []);

  // highlight the section in view
  useEffect(() => {
    const els = SECTIONS.map(s => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(entries => {
      const top = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (top) setActive(top.target.id);
    }, { rootMargin: "-20% 0px -60% 0px" });
    els.forEach(el => io.observe(el));
    return () => io.disconnect();
  }, []);

  function setSidebar(collapsed: boolean) {
    setSidebarCollapsed(collapsed);
    try { localStorage.setItem("adminSidebar", collapsed ? "collapsed" : "expanded"); } catch { /* storage blocked */ }
    window.dispatchEvent(new CustomEvent("adminsidebar", { detail: collapsed }));
  }

  const name = account ? `${account.first_name ?? ""} ${account.last_name ?? ""}`.trim() : "";
  const initials = (name || "Admin").split(/\s+/).map(w => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <AdminPage title="Settings" subtitle="Your account, how the console looks, and your password.">
      <div className="grid lg:grid-cols-[200px_minmax(0,1fr)] gap-6 items-start max-w-[1080px]">
        {/* ───── section nav ───── */}
        <div role="navigation" aria-label="Settings sections" className="lg:sticky lg:top-0 flex lg:flex-col gap-1 overflow-x-auto admin-scroll -mx-1 px-1">
          {SECTIONS.map(s => (
            <a
              key={s.id}
              href={`#${s.id}`}
              onClick={e => { e.preventDefault(); setActive(s.id); document.getElementById(s.id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}
              className={`flex items-center gap-2.5 shrink-0 rounded-lg px-3 py-2 text-[13px] font-semibold no-underline transition-colors ${
                active === s.id ? "bg-[var(--accentPale)] text-[var(--accent)]" : "text-secondary hover:bg-[var(--surface)] hover:text-primary"
              }`}
            >
              <i className={`bi ${s.icon} text-[15px]`} aria-hidden />{s.label}
            </a>
          ))}
        </div>

        <div className="flex flex-col gap-3.5 min-w-0">
          {/* ───── account ───── */}
          <Section id="account" title="Account" description="The administrator account you're signed in with.">
            <div className="flex items-center gap-4">
              <span className={`${heading} w-14 h-14 rounded-full bg-[var(--accentPale)] text-[var(--accent)] text-[18px] font-semibold flex items-center justify-center shrink-0`}>{initials}</span>
              <div className="min-w-0">
                <p className={`${heading} m-0 text-[17px] font-semibold text-primary truncate`}>{loaded ? name || "Administrator" : "Loading…"}</p>
                <p className="m-0 mt-0.5 inline-flex items-center gap-1.5 text-[12px] text-tertiary"><i className="bi bi-shield-check text-[var(--c2)]" aria-hidden />Administrator</p>
              </div>
            </div>
            <dl className="m-0 mt-5 grid sm:grid-cols-2 border border-default rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-[var(--borderColor)]">
              <Detail label="ID number" value={account?.id_num?.toString()} />
              <Detail label="Email" value={account?.email} />
            </dl>
            <p className="m-0 mt-3 text-[12px] text-tertiary">To change these details, ask whoever manages the CCS admin accounts.</p>
          </Section>

          {/* ───── appearance ───── */}
          <Section id="appearance" title="Appearance" description="Saved on this device only.">
            <p className="m-0 mb-2.5 text-[12px] font-semibold text-secondary">Theme</p>
            <div role="radiogroup" aria-label="Theme" className="grid grid-cols-2 gap-3 max-w-[460px]">
              <ThemeOption label="Light" active={!dark} onSelect={() => setTheme(false)} preview="bg-[#F6F6F9]" panel="bg-white" bar="bg-[#E7E6EE]" accent="bg-[#4B2E83]" />
              <ThemeOption label="Dark" active={dark} onSelect={() => setTheme(true)} preview="bg-[#0F0B1F]" panel="bg-[#17122C]" bar="bg-white/10" accent="bg-[#9D88CC]" />
            </div>

            <div className="mt-5 pt-4 border-t border-default flex items-center justify-between gap-4">
              <div>
                <p className="m-0 text-[13px] font-semibold text-primary">Start with the sidebar collapsed</p>
                <p className="m-0 mt-0.5 text-[12px] text-tertiary">Shows icons only, leaving more room for tables. Phones always start collapsed.</p>
              </div>
              <Switch checked={sidebarCollapsed} onChange={setSidebar} label="Start with the sidebar collapsed" />
            </div>
          </Section>

          {/* ───── password ───── */}
          <Section id="password" title="Password" description="Use a password you don't use anywhere else.">
            <PasswordForm />
          </Section>
        </div>
      </div>
    </AdminPage>
  );
}

/* ───────────── pieces ───────────── */
function Section({ id, title, description, children }: { id: string; title: string; description: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-4">
      <Card className="!p-0">
        <div className="px-5 sm:px-6 py-4 border-b border-default">
          <h2 className={`${heading} m-0 text-[15.5px] font-semibold text-primary`}>{title}</h2>
          <p className="m-0 mt-0.5 text-[12.5px] text-tertiary">{description}</p>
        </div>
        <div className="px-5 sm:px-6 py-5">{children}</div>
      </Card>
    </section>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="px-4 py-3 min-w-0">
      <dt className="text-[11.5px] text-tertiary">{label}</dt>
      <dd className="m-0 mt-0.5 font-semibold text-[13.5px] text-primary truncate">{value || <span className="text-tertiary font-normal">Not set</span>}</dd>
    </div>
  );
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative shrink-0 w-10 h-6 rounded-full border-0 p-0 transition-colors hover:!scale-100 ${checked ? "!bg-[var(--accent)]" : "!bg-[var(--borderStrong)]"}`}
    >
      <span className={`absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow transition-transform ${checked ? "translate-x-4" : ""}`} />
    </button>
  );
}

function ThemeOption({ label, active, onSelect, preview, panel, bar, accent }: {
  label: string; active: boolean; onSelect: () => void; preview: string; panel: string; bar: string; accent: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={`text-left rounded-xl p-2.5 !bg-transparent border hover:!scale-100 transition-colors ${
        active ? "!border-[var(--accent)] ring-1 ring-[var(--accent)]" : "!border-default hover:!border-[var(--borderStrong)]"
      }`}
    >
      {/* mini preview of the console */}
      <span className={`flex gap-1.5 h-[74px] rounded-lg p-2 ${preview}`} aria-hidden>
        <span className={`w-1/4 rounded-md ${panel} p-1.5 flex flex-col gap-1`}>
          <span className={`h-1.5 rounded-sm ${accent} opacity-80`} />
          <span className={`h-1.5 rounded-sm ${bar}`} />
          <span className={`h-1.5 rounded-sm ${bar}`} />
        </span>
        <span className="flex-1 flex flex-col gap-1.5">
          <span className="flex gap-1.5 h-5">
            <span className={`flex-1 rounded ${panel}`} />
            <span className={`flex-1 rounded ${panel}`} />
          </span>
          <span className={`flex-1 rounded-md ${panel} flex items-end gap-1 p-1.5`}>
            {[40, 70, 55, 85].map((h, i) => <span key={i} className={`flex-1 rounded-t-sm ${accent} opacity-70`} style={{ height: `${h}%` }} />)}
          </span>
        </span>
      </span>
      <span className="flex items-center justify-between mt-2.5 px-1">
        <span className="font-semibold text-[13px] text-primary">{label}</span>
        <span className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center ${active ? "border-[var(--accent)]" : "border-[var(--borderStrong)]"}`}>
          {active && <span className="w-2 h-2 rounded-full bg-[var(--accent)]" />}
        </span>
      </span>
    </button>
  );
}

function PasswordField({ label, value, onChange, error, autoComplete }: {
  label: string; value: string; onChange: (v: string) => void; error: string | null; autoComplete: string;
}) {
  const [show, setShow] = useState(false);
  const id = `pw-${label.toLowerCase().replace(/\W+/g, "-")}`;
  return (
    <div className="flex flex-col gap-[5px]">
      <label htmlFor={id} className="!normal-case !tracking-normal !text-[11.5px] !font-bold !text-secondary">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={show ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          onChange={e => onChange(e.target.value)}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          className={`${inputCls} pr-14 ${error ? "!border-[#B4443A]" : ""}`}
        />
        <button
          type="button"
          onClick={() => setShow(v => !v)}
          aria-label={show ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          className="absolute right-1.5 top-1/2 -translate-y-1/2 !bg-transparent border-0 px-2 py-1 text-[11.5px] font-bold !text-[var(--accent)] hover:!scale-100"
        >
          {show ? "Hide" : "Show"}
        </button>
      </div>
      {error && <span id={`${id}-err`} className="text-[11.5px] text-[#B4443A] dark:text-[#E8877D]">{error}</span>}
    </div>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const currentError = tried && !current ? "Enter your current password." : null;
  const nextError = !tried ? null
    : !next ? "Enter a new password."
    : next.length < MIN_LENGTH ? `Use at least ${MIN_LENGTH} characters.`
    : next === current ? "Choose a password different from your current one."
    : null;
  const confirmError = tried && next && confirm !== next ? "The two new passwords don't match." : null;

  const checks = [
    { ok: next.length >= MIN_LENGTH, text: `At least ${MIN_LENGTH} characters` },
    { ok: /[a-z]/i.test(next) && /\d/.test(next), text: "Letters and numbers" },
    { ok: !!next && next !== current, text: "Different from your current password" },
  ];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    setStatus(null);
    if (!current || !next || next.length < MIN_LENGTH || next === current || confirm !== next) return;

    setSaving(true);
    try {
      const res = await fetch(`${SERVER}/resetpassword`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current_password: current, new_password: next }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.success) {
        setStatus({ tone: "error", text: data.message === "Wrong password" ? "Your current password is incorrect." : data.message || "Couldn't update your password." });
        return;
      }
      setCurrent("");
      setNext("");
      setConfirm("");
      setTried(false);
      setStatus({ tone: "ok", text: "Password updated. Use the new one next time you sign in." });
    } catch {
      setStatus({ tone: "error", text: "Can't reach the server right now. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="grid md:grid-cols-[minmax(0,1fr)_220px] gap-x-8 gap-y-4">
      <div className="flex flex-col gap-3.5 max-w-[380px]">
        <PasswordField label="Current password" autoComplete="current-password" value={current} onChange={setCurrent} error={currentError} />
        <PasswordField label="New password" autoComplete="new-password" value={next} onChange={setNext} error={nextError} />
        <PasswordField label="Confirm new password" autoComplete="new-password" value={confirm} onChange={setConfirm} error={confirmError} />
        {status && <Notice tone={status.tone}>{status.text}</Notice>}
        <div>
          <Button type="submit" variant="primary" icon="bi-check-lg" disabled={saving}>{saving ? "Updating…" : "Update password"}</Button>
        </div>
      </div>

      <div className="md:pt-6">
        <p className="m-0 mb-2 text-[12px] font-semibold text-secondary">A good password has</p>
        <ul className="list-none m-0 p-0 flex flex-col gap-1.5">
          {checks.map(c => (
            <li key={c.text} className={`flex items-center gap-2 text-[12.5px] ${c.ok ? "text-primary" : "text-tertiary"}`}>
              <i className={`bi ${c.ok ? "bi-check-circle-fill text-[var(--c2)]" : "bi-circle"} text-[13px]`} aria-hidden />{c.text}
            </li>
          ))}
        </ul>
      </div>
    </form>
  );
}
