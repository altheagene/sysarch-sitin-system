import { Link } from "react-router";
import { createContext, useContext, useId, useState, type InputHTMLAttributes, type ReactNode } from "react";
import Side from "./logregside";

export const heading = "font-['Plus_Jakarta_Sans',sans-serif] tracking-[-0.01em]";

/* 16px text so iPhones don't zoom in on focus; `auth-field` hooks the autofill override in app.css */
const fieldBase =
  "auth-field w-full h-12 rounded-lg !bg-white dark:!bg-white/[0.04] !border !border-gray-300 dark:!border-white/15 " +
  "text-[1rem] font-normal text-[#160D38] dark:text-white placeholder:text-gray-400 " +
  "hover:!border-gray-400 dark:hover:!border-white/30 focus:outline-none focus:!border-[#5523B5] focus:ring-4 focus:ring-[#5523B5]/12 transition";

const invalidRing = "!border-red-500 dark:!border-red-400 focus:!border-red-500 focus:ring-red-500/15";

/* ───────────── page shell ───────────── */
export function AuthLayout({ title, subtitle, children }: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-dvh lg:h-dvh flex font-['DM_Sans',sans-serif] bg-white dark:bg-[#0E0A1F]">
      <Side />

      <main className="flex-1 lg:overflow-y-auto flex flex-col">
        <div className="flex items-center justify-between px-6 sm:px-10 pt-6 sm:pt-8">
          {/* school + department marks sit directly on the white surface */}
          <Link to="/" className="flex items-center gap-3.5 no-underline">
            <span className="flex items-center gap-3 dark:bg-white dark:rounded-xl dark:px-2.5 dark:py-1.5">
              <img src="/images/uc_logo.png" alt="University of Cebu logo" className="h-10 sm:h-12 w-auto" />
              <span className="w-px h-8 bg-gray-200" />
              <img src="/images/ccs_logo.png" alt="College of Computer Studies logo" className="h-10 sm:h-12 w-auto" />
            </span>
            <span className="hidden sm:block leading-tight">
              <span className="block text-[0.92rem] font-bold text-[#160D38] dark:text-white">University of Cebu</span>
              <span className="block text-[0.82rem] text-gray-500 dark:text-gray-400">College of Computer Studies</span>
            </span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-gray-500 dark:text-gray-400 no-underline hover:text-[#160D38] dark:hover:text-white transition-colors">
            <i className="bi bi-arrow-left" /> Home
          </Link>
        </div>

        {/* sits a little above centre: the eye lands on the title, not on empty space */}
        <div className="w-full max-w-[440px] mx-auto px-6 pt-10 sm:pt-[9vh] pb-12">
          <h1 className={`${heading} text-[1.9rem] font-bold text-[#160D38] dark:text-white m-0`}>{title}</h1>
          <p className="text-[1rem] text-gray-600 dark:text-gray-400 leading-relaxed mt-2 mb-8">{subtitle}</p>
          {children}
        </div>

        <p className="mt-auto text-center text-[0.78rem] text-gray-400 m-0 pb-6 lg:hidden">
          © {new Date().getFullYear()} College of Computer Studies, University of Cebu
        </p>
      </main>
    </div>
  );
}

/* ───────────── form pieces ───────────── */
function ErrorText({ children }: { children: ReactNode }) {
  return (
    <p className="m-0 text-[0.85rem] text-red-600 dark:text-red-400 flex items-center gap-1.5">
      <i className="bi bi-exclamation-circle-fill text-[0.8rem]" />{children}
    </p>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return <p className="m-0 text-[0.85rem] text-gray-500 dark:text-gray-400">{children}</p>;
}

/* Field hands its generated id to the input inside it, so the label/hint/error are linked by id
   (wrapping in <label> would fold the password "Show" button into the field's name). */
const FieldCtx = createContext<{ id?: string; describedBy?: string }>({});

export function Field({ label, optional, error, hint, children }: {
  label: string; optional?: boolean; error?: string | null; hint?: ReactNode; children: ReactNode;
}) {
  const id = useId();
  const noteId = `${id}-note`;
  const note = error ? <ErrorText>{error}</ErrorText> : hint ? (typeof hint === "string" ? <Hint>{hint}</Hint> : hint) : null;
  return (
    <div className="flex flex-col gap-2 min-w-0">
      <label htmlFor={id} className="!normal-case !tracking-normal !text-[0.92rem] !font-semibold !text-[#160D38] dark:!text-gray-100">
        {label}
        {optional && <span className="font-normal text-gray-500 dark:text-gray-400 ml-1">(optional)</span>}
      </label>
      <FieldCtx.Provider value={{ id, describedBy: note ? noteId : undefined }}>{children}</FieldCtx.Provider>
      {note && <div id={noteId} className="-mt-0.5">{note}</div>}
    </div>
  );
}

export function TextInput({ invalid, ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const { id, describedBy } = useContext(FieldCtx);
  return <input id={id} aria-describedby={describedBy} {...props} aria-invalid={invalid || undefined} className={`${fieldBase} px-4 ${invalid ? invalidRing : ""}`} />;
}

export function PasswordInput({ invalid, ...props }: InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }) {
  const [show, setShow] = useState(false);
  const { id, describedBy } = useContext(FieldCtx);
  return (
    <div className="relative">
      <input id={id} aria-describedby={describedBy} {...props} aria-invalid={invalid || undefined} type={show ? "text" : "password"} className={`${fieldBase} pl-4 pr-[4.5rem] ${invalid ? invalidRing : ""}`} />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-1.5 top-1/2 -translate-y-1/2 h-9 px-3 rounded-md text-[0.85rem] font-semibold !text-gray-600 dark:!text-gray-300 hover:!text-[#160D38] dark:hover:!text-white hover:!bg-gray-100 dark:hover:!bg-white/10 bg-transparent border-0 hover:!scale-100 transition-colors"
      >
        {show ? "Hide" : "Show"}
      </button>
    </div>
  );
}

/* ───────────── one-tap choices (radio inputs styled as buttons/cards) ───────────── */
export function ChoiceGroup({ legend, error, columns, children }: {
  legend: string; error?: string | null; columns: string; children: ReactNode;
}) {
  return (
    <fieldset className="m-0 p-0 border-0 min-w-0 flex flex-col gap-2">
      <legend className="p-0 mb-2 text-[0.92rem] font-semibold text-[#160D38] dark:text-gray-100">{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>{children}</div>
      {error && <ErrorText>{error}</ErrorText>}
    </fieldset>
  );
}

export function Choice({ name, value, checked, onChange, title, detail, invalid }: {
  name: string; value: string; checked: boolean; onChange: (value: string) => void;
  title: string; detail?: string; invalid?: boolean;
}) {
  return (
    <label
      className={`relative flex items-center gap-3 rounded-lg border cursor-pointer transition-colors !normal-case !tracking-normal !font-normal
        ${detail ? "px-4 py-3" : "h-12 justify-center px-2"}
        ${checked
          ? "!border-[#5523B5] bg-[#5523B5]/[0.06] dark:bg-[#5523B5]/20 ring-1 ring-[#5523B5]"
          : `${invalid ? "!border-red-500 dark:!border-red-400" : "border-gray-300 dark:border-white/15"} bg-white dark:bg-white/[0.04] hover:border-gray-400 dark:hover:border-white/30`}
        has-[:focus-visible]:ring-4 has-[:focus-visible]:ring-[#5523B5]/20`}
    >
      <input type="radio" name={name} value={value} checked={checked} onChange={() => onChange(value)} className="sr-only" />
      {detail && (
        <span className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center ${checked ? "border-[#5523B5]" : "border-gray-300 dark:border-white/25"}`}>
          {checked && <span className="w-2.5 h-2.5 rounded-full bg-[#5523B5]" />}
        </span>
      )}
      <span className="flex flex-col">
        <span className={`text-[0.95rem] font-semibold ${checked ? "text-[#160D38] dark:text-white" : "text-gray-800 dark:text-gray-200"}`}>{title}</span>
        {detail && <span className="text-[0.85rem] text-gray-500 dark:text-gray-400">{detail}</span>}
      </span>
    </label>
  );
}

export function Alert({ tone, children }: { tone: "error" | "success"; children: ReactNode }) {
  const styles = tone === "error"
    ? "bg-red-50 border-red-200 text-red-700 dark:bg-red-500/10 dark:border-red-500/30 dark:text-red-300"
    : "bg-emerald-50 border-emerald-200 text-emerald-700 dark:bg-emerald-500/10 dark:border-emerald-500/30 dark:text-emerald-300";
  return (
    <div role="alert" className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-[0.92rem] ${styles}`}>
      <i className={`bi ${tone === "error" ? "bi-exclamation-triangle-fill" : "bi-check-circle-fill"} mt-0.5`} />
      <div>{children}</div>
    </div>
  );
}

/* Always looks active: a greyed button reads as "broken"; validation explains what's missing instead. */
export function SubmitButton({ loading, children }: { loading: boolean; children: ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full h-12 rounded-lg bg-[#5523B5] hover:bg-[#6430C7] !text-white font-semibold text-[1rem] border-0 hover:!scale-100 transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-wait focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#5523B5]/30"
    >
      {loading && <span className="w-4 h-4 rounded-full border-2 border-white/40 border-t-white animate-spin" />}
      {children}
    </button>
  );
}

/* neutral text link used under the forms */
export const textLink = "font-semibold text-[#160D38] dark:text-white underline underline-offset-4 decoration-gray-300 dark:decoration-white/30 hover:decoration-[#160D38] dark:hover:decoration-white";
