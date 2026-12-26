"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { animateAuthExit } from "@/lib/auth-transition";
import { LogIn } from "lucide-react";
import styles from "./login.module.css";

type FieldErrors = { email?: string; password?: string };

const subscribeToHydration = () => () => {};
const isHydrated = () => true;
const isServerRendering = () => false;

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [authError, setAuthError] = useState("");
  const [loading, setLoading] = useState(false);
  const ready = useSyncExternalStore(subscribeToHydration, isHydrated, isServerRendering);
  const submitting = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const form = formRef.current;
    const page = form?.closest("main");
    const content = form?.parentElement;
    const viewport = window.visualViewport;
    if (!form || !page) return;
    let focusFrame = 0;
    let layoutAnimation: Animation | undefined;

    const updateViewport = () => {
      const fieldFocused = document.activeElement instanceof HTMLInputElement && form.contains(document.activeElement);
      const availableHeight = Math.round(viewport?.height ?? window.innerHeight);
      const previousMode = page.dataset.keyboard;

      if (fieldFocused) {
        page.style.setProperty("--login-visible-height", `${availableHeight}px`);
        page.style.setProperty("--login-viewport-top", `${Math.max(0, viewport?.offsetTop ?? 0)}px`);
        page.dataset.keyboard = availableHeight <= 390 ? "compact" : "open";
        page.toggleAttribute("data-keyboard-tiny", availableHeight <= 300);
      } else {
        page.style.removeProperty("--login-visible-height");
        page.style.removeProperty("--login-viewport-top");
        delete page.dataset.keyboard;
        page.removeAttribute("data-keyboard-tiny");
      }

      if (previousMode !== page.dataset.keyboard && content && !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches && typeof content.animate === "function") {
        layoutAnimation?.cancel();
        layoutAnimation = content.animate([{ opacity: 0.72 }, { opacity: 1 }], {
          duration: 180,
          easing: "ease-out",
        });
      }
    };
    const onFocusIn = () => {
      cancelAnimationFrame(focusFrame);
      updateViewport();
    };
    const onFocusOut = () => {
      cancelAnimationFrame(focusFrame);
      focusFrame = requestAnimationFrame(updateViewport);
    };

    viewport?.addEventListener("resize", updateViewport);
    viewport?.addEventListener("scroll", updateViewport);
    window.addEventListener("resize", updateViewport);
    form.addEventListener("focusin", onFocusIn);
    form.addEventListener("focusout", onFocusOut);
    updateViewport();
    return () => {
      cancelAnimationFrame(focusFrame);
      layoutAnimation?.cancel();
      viewport?.removeEventListener("resize", updateViewport);
      viewport?.removeEventListener("scroll", updateViewport);
      window.removeEventListener("resize", updateViewport);
      form.removeEventListener("focusin", onFocusIn);
      form.removeEventListener("focusout", onFocusOut);
      page.style.removeProperty("--login-visible-height");
      page.style.removeProperty("--login-viewport-top");
      delete page.dataset.keyboard;
      page.removeAttribute("data-keyboard-tiny");
    };
  }, []);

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
      await animateAuthExit(formRef.current?.closest("main") ?? null, "forward");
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
    <form ref={formRef} className={styles.form} method="post" onSubmit={handleSubmit} aria-busy={loading} noValidate>
      <h2 className={styles.formTitle}>Log in</h2>
      <div className={styles.field}>
        <label htmlFor="email">Email</label>
        <div className={`${styles.inputWrap} ${errors.email ? styles.inputError : ""}`}>
          <svg className={styles.fieldIcon} viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <rect x="3" y="5" width="18" height="14" rx="1.5" />
            <path d="m4 7 8 6 8-6" />
          </svg>
          <input id="email" name="email" type="email" autoComplete="email" autoCapitalize="none" spellCheck={false} placeholder="Email address" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? "email-error" : undefined} required />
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
          <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Password" value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={!!errors.password} aria-describedby={errors.password ? "password-error" : undefined} required />
          <button className={styles.visibility} type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" /><circle cx="12" cy="12" r="2.5" />{showPassword && <path d="M4 4 20 20" />}</svg>
          </button>
        </div>
        {errors.password && <p className={styles.error} id="password-error" role="alert">{errors.password}</p>}
      </div>

      <div className={styles.forgotRow}>
        {authError ? (
          <p className={styles.authError} role="alert">{authError}</p>
        ) : (
          <button type="button" className={styles.forgot} disabled title="Password recovery is not available yet">Forgot password?</button>
        )}
      </div>

      <button type="submit" className={styles.submit} disabled={!ready || loading}>
        {loading ? <span className={styles.motionMark} aria-hidden="true"><i /><i /><i /></span> : <LogIn size={23} strokeWidth={2.25} aria-hidden="true" />}
        <span aria-live="polite">{loading ? "Logging in…" : "Log in"}</span>
      </button>

      <p className={styles.signup}>New to Tracki? <button type="button" className={styles.createAccount} disabled title="Account creation is not available yet">Create account</button></p>
    </form>
  );
}
