"use client";

import { useEffect, useRef, useState } from "react";
import { TrackiIcon } from "@/components/ui/TrackiIcon";
import { createClient } from "@/lib/supabase/client";
import { animateAuthExit } from "@/lib/auth-transition";
import styles from "./today.module.css";

export function LogoutButton() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const submitting = useRef(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  async function signOut() {
    if (submitting.current) return;
    submitting.current = true;
    setLoading(true);
    setError("");
    try {
      const { error: signOutError } = await createClient().auth.signOut({ scope: "local" });
      if (signOutError) throw signOutError;
      await animateAuthExit(buttonRef.current?.closest("main") ?? null, "back");
      window.location.replace("/login");
    } catch {
      setError("Could not log out. Please try again.");
      submitting.current = false;
      setLoading(false);
    }
  }

  return <div className={styles.logout}>
    <button ref={buttonRef} className={styles.logoutButton} type="button" onClick={signOut} disabled={loading} aria-label={loading ? "Logging out" : "Log out"} title="Log out">{loading ? <span className={styles.motionMark} aria-hidden="true"><i /><i /><i /></span> : <TrackiIcon name="logout" />}</button>
    <span className={styles.srOnly} aria-live="polite">{loading ? "Logging out…" : ""}</span>
    {error && <p className={styles.logoutError} role="alert">{error}</p>}
  </div>;
}

export function TodayDate() {
  const [date, setDate] = useState("");
  useEffect(() => {
    const update = () => setDate(new Intl.DateTimeFormat("en-US", { weekday: "long", month: "short", day: "numeric" }).format(new Date()));
    update();
    const timer = window.setInterval(update, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  return <p className={styles.date}>{date || "\u00a0"}</p>;
}

export function WorkoutChoice() {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button className={styles.start} type="button" onClick={() => dialog.current?.showModal()}><TrackiIcon name="play" /> Start workout</button>
    <dialog ref={dialog} className={styles.dialog} aria-labelledby="workout-choice-title">
      <div className={styles.dialogHeader}><h2 id="workout-choice-title">Choose your workout</h2><button type="button" onClick={() => dialog.current?.close()} aria-label="Close workout choice"><TrackiIcon name="close" /></button></div>
      <p>Workout selection will be available when training is ready.</p>
      <button type="button" className={styles.dialogClose} onClick={() => dialog.current?.close()}>Close</button>
    </dialog>
  </>;
}
