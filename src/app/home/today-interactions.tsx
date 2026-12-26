"use client";

import { useEffect, useRef, useState } from "react";
import { TrackiIcon } from "@/components/ui/TrackiIcon";
import styles from "./today.module.css";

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
