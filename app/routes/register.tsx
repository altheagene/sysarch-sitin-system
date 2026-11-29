import { Link, useNavigate } from "react-router";
import { useState } from "react";
import SERVER from "../config";
import { Alert, AuthLayout, Choice, ChoiceGroup, Field, PasswordInput, SubmitButton, TextInput, textLink } from "~/components/authLayout";

export function meta() {
  return [{ title: "Create account | CCS Sit-In Monitoring System" }];
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const EMPTY = {
  firstName: "",
  middleName: "",
  lastName: "",
  address: "",
  idNum: "",
  course: "",
  level: "",
  email: "",
  password: "",
};
type Form = typeof EMPTY;
type Errors = Partial<Record<keyof Form, string>>;

const STEPS: { title: string; subtitle: string; fields: (keyof Form)[] }[] = [
  { title: "Personal", subtitle: "Tell us who you are.", fields: ["firstName", "middleName", "lastName", "address"] },
  { title: "Academic", subtitle: "Your UC student details.", fields: ["idNum", "course", "level"] },
  { title: "Account", subtitle: "How you'll sign in.", fields: ["email", "password"] },
];

const COURSES = [
  { value: "BSIT", title: "BSIT", detail: "BS in Information Technology" },
  { value: "BSCS", title: "BSCS", detail: "BS in Computer Science" },
  { value: "ACT", title: "ACT", detail: "Associate in Computer Technology" },
];
const YEARS = [
  { value: "1", title: "1st year" },
  { value: "2", title: "2nd year" },
  { value: "3", title: "3rd year" },
  { value: "4", title: "4th year" },
];

function validate(f: Form): Errors {
  const e: Errors = {};
  if (!f.firstName.trim()) e.firstName = "Enter your first name.";
  if (!f.lastName.trim()) e.lastName = "Enter your last name.";
  if (!f.address.trim()) e.address = "Enter your address.";
  if (!f.idNum) e.idNum = "Enter your ID number.";
  if (!f.course) e.course = "Choose your course.";
  if (!f.level) e.level = "Choose your year level.";
  if (!f.email.trim()) e.email = "Enter your email address.";
  else if (!EMAIL_RE.test(f.email.trim())) e.email = "Enter a valid email address, like name@example.com.";
  if (!f.password) e.password = "Create a password.";
  return e;
}

/* errors limited to one step's fields */
function stepErrors(f: Form, step: number): Errors {
  const all = validate(f);
  return Object.fromEntries(STEPS[step].fields.filter(k => all[k]).map(k => [k, all[k]]));
}

function Stepper({ step }: { step: number }) {
  return (
    <ol className="list-none m-0 p-0 grid grid-cols-3 gap-2 mb-7" aria-label="Registration progress">
      {STEPS.map((s, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={s.title} aria-current={current ? "step" : undefined} className="flex flex-col gap-2">
            <span className={`h-1 rounded-full transition-colors ${done || current ? "bg-[#160D38] dark:bg-white" : "bg-gray-200 dark:bg-white/10"}`} />
            <span className={`flex items-center gap-1.5 text-[0.85rem] font-semibold ${current ? "text-[#160D38] dark:text-white" : done ? "text-gray-600 dark:text-gray-300" : "text-gray-400 dark:text-gray-500"}`}>
              {done
                ? <i className="bi bi-check-circle-fill text-emerald-600 dark:text-emerald-400" />
                : <span className="tabular-nums">{i + 1}.</span>}
              {s.title}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState<Form>(EMPTY);
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState<boolean[]>([false, false, false]); // pressed Continue on that step
  const [touched, setTouched] = useState<Partial<Record<keyof Form, boolean>>>({}); // left the field
  const [serverError, setServerError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // a field shows its error once the user has left it, or after Continue on its step
  const all = stepErrors(form, step);
  const errors: Errors = Object.fromEntries(
    (Object.keys(all) as (keyof Form)[]).filter(k => tried[step] || touched[k]).map(k => [k, all[k]]),
  );

  const set = (key: keyof Form) => (e: { target: { value: string } }) =>
    setForm(prev => ({ ...prev, [key]: e.target.value }));
  const blur = (key: keyof Form) => () => setTouched(t => ({ ...t, [key]: true }));
  const pick = (key: keyof Form) => (value: string) => setForm(prev => ({ ...prev, [key]: value }));

  const isLast = step === STEPS.length - 1;

  function next() {
    setTried(t => t.map((v, i) => (i === step ? true : v)));
    if (Object.keys(stepErrors(form, step)).length) return;
    if (isLast) submitForm();
    else setStep(step + 1);
  }

  async function submitForm() {
    setServerError(null);
    const payload = {
      firstName: form.firstName.trim(),
      middleName: form.middleName.trim(),
      lastName: form.lastName.trim(),
      email: form.email.trim(),
      address: form.address.trim(),
      idNum: Number(form.idNum),
      course: form.course,
      level: form.level,
      password: form.password,
    };

    setLoading(true);
    try {
      const res = await fetch(`${SERVER}/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setServerError(data.message || "We couldn't create your account. Please try again.");
        return;
      }
      navigate("/login", { state: { registered: true } });
    } catch {
      setServerError("Can't reach the server right now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Create your account" subtitle="Three short steps and you're ready to reserve a seat in the CCS labs.">
      <Stepper step={step} />

      <form onSubmit={e => { e.preventDefault(); next(); }} noValidate className="flex flex-col gap-5">
        <h2 className="m-0 text-[1.05rem] font-semibold text-[#160D38] dark:text-white">
          {STEPS[step].subtitle}
        </h2>

        {serverError && <Alert tone="error">{serverError}</Alert>}

        {/* keyed by step so the first field of each step gets focus */}
        <div key={step} className="flex flex-col gap-5">
          {step === 0 && <>
            <Field label="First name" error={errors.firstName}>
              <TextInput autoFocus autoComplete="given-name" value={form.firstName} onChange={set("firstName")} onBlur={blur("firstName")} invalid={!!errors.firstName} />
            </Field>
            <Field label="Middle name" optional>
              <TextInput autoComplete="additional-name" value={form.middleName} onChange={set("middleName")} />
            </Field>
            <Field label="Last name" error={errors.lastName}>
              <TextInput autoComplete="family-name" value={form.lastName} onChange={set("lastName")} onBlur={blur("lastName")} invalid={!!errors.lastName} />
            </Field>
            <Field label="Address" error={errors.address} hint="City or municipality and province is enough.">
              <TextInput autoComplete="address-level2" value={form.address} onChange={set("address")} onBlur={blur("address")} invalid={!!errors.address} />
            </Field>
          </>}

          {step === 1 && <>
            <Field label="ID number" error={errors.idNum} hint="The number on your UC student ID.">
              <TextInput autoFocus inputMode="numeric" value={form.idNum}
                onChange={e => setForm(prev => ({ ...prev, idNum: e.target.value.replace(/\D/g, "") }))}
                onBlur={blur("idNum")} invalid={!!errors.idNum} />
            </Field>
            <ChoiceGroup legend="Course" error={errors.course} columns="grid-cols-1">
              {COURSES.map(c => (
                <Choice key={c.value} name="course" {...c} checked={form.course === c.value} onChange={pick("course")} invalid={!!errors.course} />
              ))}
            </ChoiceGroup>
            <ChoiceGroup legend="Year level" error={errors.level} columns="grid-cols-2 sm:grid-cols-4">
              {YEARS.map(y => (
                <Choice key={y.value} name="level" {...y} checked={form.level === y.value} onChange={pick("level")} invalid={!!errors.level} />
              ))}
            </ChoiceGroup>
          </>}

          {step === 2 && <>
            <Field label="Email address" error={errors.email}>
              <TextInput autoFocus type="email" autoComplete="email" value={form.email} onChange={set("email")} onBlur={blur("email")} invalid={!!errors.email} />
            </Field>
            <Field label="Password" error={errors.password} hint='Use "Show" to check what you typed.'>
              <PasswordInput autoComplete="new-password" value={form.password} onChange={set("password")} onBlur={blur("password")} invalid={!!errors.password} />
            </Field>
          </>}
        </div>

        <div className="mt-1 flex gap-3">
          {step > 0 && (
            <button
              type="button"
              onClick={() => { setServerError(null); setStep(step - 1); }}
              className="h-12 px-5 rounded-lg !bg-white dark:!bg-transparent !border !border-gray-300 dark:!border-white/15 !text-[#160D38] dark:!text-white font-semibold text-[1rem] hover:!bg-gray-50 dark:hover:!bg-white/[0.05] hover:!scale-100 transition-colors inline-flex items-center gap-1.5"
            >
              <i className="bi bi-arrow-left" /> Back
            </button>
          )}
          <div className="flex-1">
            <SubmitButton loading={loading}>
              {isLast ? (loading ? "Creating account…" : "Create account") : <>Continue <i className="bi bi-arrow-right" /></>}
            </SubmitButton>
          </div>
        </div>

        <p className="text-center text-[0.95rem] text-gray-600 dark:text-gray-400 m-0">
          Already have an account?{" "}
          <Link to="/login" className={textLink}>Sign in</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
