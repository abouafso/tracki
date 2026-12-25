import type { Metadata } from "next";
import Image from "next/image";
import localFont from "next/font/local";
import { redirect } from "next/navigation";
import { hasAuthenticatedUser } from "@/lib/supabase/auth";
import { LoginForm } from "./login-form";
import styles from "./login.module.css";

const headlineFont = localFont({
  src: "../../styles/fonts/NotoSansDisplay-CondensedBlackItalic-latin.woff2",
  weight: "900",
  style: "italic",
  display: "block",
  preload: true,
});

export const metadata: Metadata = {
  title: "Log in | Tracki",
};

export default async function LoginPage() {
  if (await hasAuthenticatedUser()) redirect("/home");

  return (
    <main className={styles.page} lang="en">
      <div className={styles.canvas}>
        <div className={styles.backgroundArt} aria-hidden="true">
          <svg className={styles.outline} viewBox="0 0 260 365" fill="none">
            <path d="M260 3 105 103c-9 6-14 12-17 23L49 286c-3 11-1 19 9 27l87 65 115-72" />
          </svg>
          <Image
            className={styles.backgroundRhino}
            src="/brand/symbol-rhino.png"
            width={178}
            height={145}
            alt=""
            priority
          />
        </div>

        <div className={styles.content}>
          <div className={styles.brand} role="img" aria-label="Tracki">
            <Image src="/brand/symbol-hex.png" alt="" width={343} height={378} className={styles.brandSymbol} priority />
            <Image src="/brand/wordmark-dark.png" alt="" width={711} height={165} className={styles.wordmark} priority />
          </div>

          <div className={styles.hero}>
            <h1 className={`${headlineFont.className} ${styles.headline}`}>
              <span>Track</span>
              <span>Train</span>
              <span>Progress</span>
            </h1>
            <span className={styles.slash} aria-hidden="true" />
          </div>

          <LoginForm />
        </div>

        <div className={styles.cornerArt} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    </main>
  );
}
