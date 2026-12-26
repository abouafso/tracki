import Image from "next/image";
import styles from "./today.module.css";

export default function Loading() {
  return (
    <main className={styles.loading} lang="en">
      <div className={styles.loadingContent} role="status">
        <span className={styles.srOnly}>Loading Tracki</span>
        <Image src="/brand/symbol-rhino.png" alt="" width={178} height={145} className={styles.loadingRhino} priority />
        <div className={styles.loadingBrand} aria-hidden="true">
          <Image src="/brand/wordmark-light.png" alt="" width={711} height={165} className={styles.logoLight} priority />
          <Image src="/brand/wordmark-dark.png" alt="" width={711} height={165} className={styles.logoDark} priority />
        </div>
        <span className={styles.motionMark} aria-hidden="true"><i /><i /><i /></span>
      </div>
    </main>
  );
}
