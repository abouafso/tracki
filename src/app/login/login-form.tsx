"use client";

import { useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import styles from "./login.module.css";

type FieldErrors = { email?: string; password?: string };

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);
  const submitting = useRef(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;

    const nextErrors: FieldErrors = {};
    const cleanEmail = email.trim();
    if (!cleanEmail) nextErrors.email = "Enter your email.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    setAuthError("");
    if (Object.keys(nextErrors).length) return;

    submitting.current = true;
    setLoading(true);
    let signedIn = false;
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) {
        if (error.code === "email_not_confirmed") setAuthError("Confirm your email before logging in.");
        else if (error.code === "invalid_credentials") setAuthError("Incorrect email or password.");
        else if (error.status === 429) setAuthError("Too many attempts. Please try again later.");
        else setAuthError("Unable to log in right now. Please try again.");
        return;
      }
      signedIn = true;
      router.replace("/home");
      router.refresh();
    } catch {
      setAuthError("Unable to connect. Check your internet and try again.");
    } finally {
      if (!signedIn) {
        submitting.current = false;
        setLoading(false);
      }
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <div className={styles.field}>
        <label htmlFor="email">Email</label>
        <div className={`${styles.inputWrap} ${errors.email ? styles.inputError : ""}`}>
          <svg className={styles.fieldIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="1.5" />
            <path d="m4 7 8 6 8-6" />
          </svg>
          <input id="email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="Enter your email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} required />
        </div>
        {errors.email && <p className={styles.error} id="email-error" role="alert">{errors.email}</p>}
      </div>

      <div className={styles.field}>
        <label htmlFor="password">Password</label>
        <div className={`${styles.inputWrap} ${errors.password ? styles.inputError : ""}`}>
          <svg className={styles.fieldIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="4" y="10" width="16" height="11" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
          </svg>
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} required />
          <button className={styles.visibility} type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" />{showPassword && <path d="M4 4 20 20" />}</svg>
          </button>
        </div>
        {errors.password && <p className={styles.error} id="password-error" role="alert">{errors.password}</p>}
      </div>

      <div className={styles.forgotRow}>
        <button type="button" className={styles.forgot} disabled title="Password recovery is not available yet">Forgot password?</button>
      </div>

      {authError && <p className={styles.authError} role="alert">{authError}</p>}

      <button type="submit" className={styles.submit} disabled={loading}>
        <span>{loading ? "Logging in…" : "Log in"}</span>
        {!loading && <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h17M14 5l7 7-7 7" /></svg>}
      </button>

      <div className={styles.divider} aria-hidden="true"><span /> <span>or</span> <span /></div>
      <button type="button" className={styles.createAccount} disabled title="Account creation is not available yet">Create account</button>
    </form>
  );
}
