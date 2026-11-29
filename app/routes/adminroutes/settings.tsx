import { useEffect, useState, type ReactNode } from "react";
import AdminProfileMenu, { isDarkTheme, setTheme } from "~/components/adminProfileMenu";
import { Field, PasswordInput } from "~/components/authLayout";
import SERVER from "../../config";

export function meta() {
  return [{ title: "Settings | CCS Sit-In Admin" }];
}

type Account = { first_name?: string; last_name?: string; id_num?: string | number; email?: string };

const heading = "font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.01em]";

export default function AdminSettings() {
  const [account, setAccount] = useState<Account | null>(null);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    setDark(isDarkTheme());
    const onTheme = (e: Event) => setDark((e as CustomEvent<boolean>).detail);
    window.addEventListener("themechange", onTheme);

    fetch(`${SERVER}/getaccinfo`, { method: "POST", credentials: "include" })
      .then(res => (res.ok ? res.json() : null))
      .then(setAccount)
      .catch(() => {});
    return () => window.removeEventListener("themechange", onTheme);
  }, []);

  return (
    <div className="h-dvh overflow-y-auto bg-[#F3F2F7] dark:bg-[#0E0A1F] font-['DM_Sans',sans-serif] text-[#160D38] dark:text-white">
      <div className="max-w-[860px] mx-auto px-6 lg:px-10 py-8">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h1 className={`${heading} text-[1.9rem] font-bold m-0`}>Settings</h1>
            <p className="m-0 mt-1 text-[0.92rem] text-gray-500 dark:text-gray-400">Your account, appearance and password.</p>
          </div>
          <AdminProfileMenu />
        </header>

        <div className="flex flex-col gap-6">
          {/* account */}
          <Section title="Account" description="The details on your administrator account.">
            <dl className="m-0 grid sm:grid-cols-3 gap-4">
              <Detail label="Name" value={account ? `${account.first_name ?? ""} ${account.last_name ?? ""}`.trim() : undefined} />
              <Detail label="ID number" value={account?.id_num?.toString()} />
              <Detail label="Email" value={account?.email} />
            </dl>
          </Section>

          {/* appearance */}
          <Section title="Appearance" description="Choose how the admin console looks on this device.">
            <div role="radiogroup" aria-label="Theme" className="grid sm:grid-cols-2 gap-3 max-w-[520px]">
              <ThemeOption label="Light" active={!dark} onSelect={() => setTheme(false)} preview="bg-[#F3F2F7]" panel="bg-white" bar="bg-gray-200" />
              <ThemeOption label="Dark" active={dark} onSelect={() => setTheme(true)} preview="bg-[#0E0A1F]" panel="bg-[#17112F]" bar="bg-white/15" />
            </div>
          </Section>

          {/* security */}
          <Section title="Password" description="Use a password you don't use anywhere else.">
            <PasswordForm />
          </Section>
        </div>
      </div>
    </div>
  );
}

/* ───────────── pieces ───────────── */
function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="bg-white dark:bg-[#17112F] rounded-2xl p-6 sm:p-7">
      <h2 className={`${heading} m-0 text-[1.15rem] font-bold`}>{title}</h2>
      <p className="m-0 mt-1 mb-5 text-[0.9rem] text-gray-500 dark:text-gray-400">{description}</p>
      {children}
    </section>
  );
}

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div className="rounded-xl bg-[#F6F5FA] dark:bg-white/[0.04] px-4 py-3 min-w-0">
      <dt className="text-[0.8rem] text-gray-500 dark:text-gray-400">{label}</dt>
      <dd className="m-0 mt-0.5 font-semibold truncate">{value || <span className="text-gray-400 font-normal">Not set</span>}</dd>
    </div>
  );
}

function ThemeOption({ label, active, onSelect, preview, panel, bar }: {
  label: string; active: boolean; onSelect: () => void; preview: string; panel: string; bar: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={active}
      onClick={onSelect}
      className={`text-left rounded-xl p-3 !bg-transparent border-2 hover:!scale-100 transition-colors ${
        active ? "!border-[#5523B5]" : "!border-gray-200 dark:!border-white/10 hover:!border-gray-300 dark:hover:!border-white/25"
      }`}
    >
      {/* mini preview of the console */}
      <span className={`flex gap-1.5 h-20 rounded-lg p-2 ${preview}`} aria-hidden>
        <span className={`w-1/4 rounded-md ${panel}`} />
        <span className="flex-1 flex flex-col gap-1.5">
          <span className={`h-3 w-2/3 rounded ${bar}`} />
          <span className={`flex-1 rounded-md ${panel}`} />
        </span>
      </span>
      <span className="flex items-center justify-between mt-3 px-1">
        <span className="font-semibold text-[0.92rem] text-[#160D38] dark:text-white">{label}</span>
        <span className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${active ? "border-[#5523B5]" : "border-gray-300 dark:border-white/25"}`}>
          {active && <span className="w-2.5 h-2.5 rounded-full bg-[#5523B5]" />}
        </span>
      </span>
    </button>
  );
}

function PasswordForm() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [tried, setTried] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  const currentError = tried && !current ? "Enter your current password." : null;
  const nextError = tried && !next ? "Enter a new password." : tried && next === current ? "Choose a password different from your current one." : null;

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setTried(true);
    setStatus(null);
    if (!current || !next || next === current) return;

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
      setTried(false);
      setStatus({ tone: "ok", text: "Password updated. Use the new one next time you sign in." });
    } catch {
      setStatus({ tone: "error", text: "Can't reach the server right now. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} noValidate className="flex flex-col gap-4 max-w-[420px]">
      <Field label="Current password" error={currentError}>
        <PasswordInput autoComplete="current-password" value={current} onChange={e => setCurrent(e.target.value)} invalid={!!currentError} />
      </Field>
      <Field label="New password" error={nextError} hint='Use "Show" to check what you typed.'>
        <PasswordInput autoComplete="new-password" value={next} onChange={e => setNext(e.target.value)} invalid={!!nextError} />
      </Field>
      {status && (
        <p role="status" className={`m-0 text-[0.88rem] flex items-center gap-1.5 ${status.tone === "ok" ? "text-emerald-600 dark:text-emerald-400" : "text-red-600 dark:text-red-400"}`}>
          <i className={`bi ${status.tone === "ok" ? "bi-check-circle-fill" : "bi-exclamation-circle-fill"}`} />{status.text}
        </p>
      )}
      <div>
        <button type="submit" disabled={saving} className="h-11 px-6 rounded-xl !bg-[#5523B5] hover:!bg-[#6430C7] !text-white font-semibold text-[0.92rem] border-0 hover:!scale-100 disabled:opacity-60 transition-colors">
          {saving ? "Updating…" : "Update password"}
        </button>
      </div>
    </form>
  );
}
