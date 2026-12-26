import styles from "./today.module.css";
export default function Loading() {
  return <main className={styles.loading} aria-busy="true" role="status">Loading Today…</main>;
}
