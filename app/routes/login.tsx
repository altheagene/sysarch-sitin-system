import { Link, useLocation, useNavigate } from "react-router";
import { useState } from "react";
import SERVER from "../config";
import { Alert, AuthLayout, Field, PasswordInput, SubmitButton, TextInput, textLink } from "~/components/authLayout";

export function meta() {
  return [{ title: "Sign in | CCS Sit-In Monitoring System" }];
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const registered = (location.state as { registered?: boolean } | null)?.registered;

  const [id, setId] = useState("");
  const [password, setPassword] = useState("");
  const [touched, setTouched] = useState({ id: false, password: false });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // field errors appear once the user leaves a field (or tries to submit)
  const idError = touched.id && !id ? "Enter your ID number." : null;
  const passwordError = touched.password && !password ? "Enter your password." : null;

  async function submitLogin() {
    setTouched({ id: true, password: true });
    if (!id || !password) return;

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`${SERVER}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include", // needed for the Flask session cookie
        body: JSON.stringify({ id, password }),
      });
      const data = await response.json();

      if (!data.success) {
        setError("That ID number and password don't match our records. Check both and try again.");
        return;
      }

      navigate(data.user.role === "admin" ? "/admin" : "/user");
    } catch {
      setError("Can't reach the server right now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to reserve a seat and manage your lab sessions.">
      <form onSubmit={e => { e.preventDefault(); submitLogin(); }} noValidate className="flex flex-col gap-5">
        {registered && !error && <Alert tone="success">Account created. Sign in with your ID number and new password.</Alert>}
        {error && <Alert tone="error">{error}</Alert>}

        <Field label="ID number" error={idError} hint="The number on your UC student ID.">
          <TextInput
            inputMode="numeric"
            autoComplete="username"
            value={id}
            onChange={e => { setId(e.target.value.replace(/\D/g, "")); setError(null); }}
            onBlur={() => setTouched(t => ({ ...t, id: true }))}
            invalid={!!idError || !!error}
            autoFocus
          />
        </Field>

        <div className="flex flex-col gap-2">
          <Field label="Password" error={passwordError}>
            <PasswordInput
              autoComplete="current-password"
              value={password}
              onChange={e => { setPassword(e.target.value); setError(null); }}
              onBlur={() => setTouched(t => ({ ...t, password: true }))}
              invalid={!!passwordError || !!error}
            />
          </Field>
          <details className="group text-[0.88rem]">
            <summary className="list-none cursor-pointer w-fit font-medium text-gray-600 dark:text-gray-300 hover:text-[#160D38] dark:hover:text-white [&::-webkit-details-marker]:hidden">
              Forgot your password?
            </summary>
            <p className="m-0 mt-2 rounded-lg bg-gray-50 dark:bg-white/[0.05] px-4 py-3 text-gray-600 dark:text-gray-300 leading-relaxed">
              Ask a CCS lab administrator to set a new password for your account. Bring your student ID.
            </p>
          </details>
        </div>

        <div className="mt-1">
          <SubmitButton loading={loading}>{loading ? "Signing in…" : "Sign in"}</SubmitButton>
        </div>

        <p className="text-center text-[0.95rem] text-gray-600 dark:text-gray-400 m-0">
          New to the CCS labs?{" "}
          <Link to="/register" className={textLink}>Create an account</Link>
        </p>
      </form>
    </AuthLayout>
  );
}
