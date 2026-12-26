import Image from "next/image";
import localFont from "next/font/local";
import { TrackiIcon, type TrackiIconName } from "@/components/ui/TrackiIcon";
import { LogoutButton, WorkoutChoice, TodayDate } from "./today-interactions";
import styles from "./today.module.css";

const clash = localFont({
  src: "../../styles/fonts/tracki-local/ClashGrotesk-Variable.woff2",
  weight: "200 700",
  display: "swap",
});

type Profile = { display_name: string | null; avatar_url: string | null } | null;

const navigation: { label: string; icon: TrackiIconName }[] = [
  { label: "Today", icon: "today-filled" },
  { label: "Training", icon: "training" },
  { label: "Nutrition", icon: "nutrition" },
  { label: "Progress", icon: "progress" },
  { label: "Crew", icon: "crew" },
];
const macros: { label: string; icon: TrackiIconName; style: string }[] = [
  { label: "Protein", icon: "protein", style: "protein" },
  { label: "Carbs", icon: "carbs", style: "carbs" },
  { label: "Fats", icon: "fats", style: "fats" },
];

export function TodayView({ profile, profileError = false }: { profile: Profile; profileError?: boolean }) {
  const name = profile?.display_name?.trim();
  let avatar: string | null = null;
  try {
    const url = new URL(profile?.avatar_url ?? "");
    if (url.protocol === "https:") avatar = url.href;
  } catch { /* No usable avatar yet. */ }

  return (
    <main className={`${clash.className} ${styles.page}`} lang="en">
      <div className={styles.canvas}>
        <header className={styles.header}>
          <div className={styles.brand} aria-label="Tracki">
            <Image src="/brand/wordmark-light.png" alt="" width={711} height={165} className={styles.logoLight} priority />
            <Image src="/brand/wordmark-dark.png" alt="" width={711} height={165} className={styles.logoDark} priority />
          </div>
          <div className={styles.headerActions}>
            <LogoutButton />
            <button className={styles.iconButton} type="button" disabled aria-label="Notifications, coming soon"><TrackiIcon name="bell" /></button>
            <div className={styles.avatar} aria-label={name ? `Profile: ${name}` : "Profile"} title={name || "Profile"}>
              {avatar ? <Image src={avatar} alt="" fill unoptimized sizes="44px" /> : name ? name.slice(0, 1).toUpperCase() : <TrackiIcon name="profile" />}
            </div>
          </div>
        </header>

        <section className={styles.intro} aria-labelledby="today-title">
          <TodayDate />
          <h1 id="today-title">Ready to train?</h1>
          {profileError && <p className={styles.profileError} role="status">Your profile could not be loaded. <a href="/home">Try again</a></p>}
        </section>

        <section className={styles.training} aria-labelledby="training-title">
          <div><p className={styles.trainingLabel}>Training</p><h2 id="training-title">Choose your<br />workout</h2></div>
          <WorkoutChoice />
        </section>

        <section className={styles.week} aria-labelledby="week-title">
          <h2 id="week-title">This week</h2>
          <div className={styles.weekContent}>
            <div><p className={styles.metric}>— <span>kg</span></p><p className={styles.muted}>—% vs last week</p><p className={styles.srOnly}>No training data yet</p></div>
            <div className={styles.chart} aria-label="Weekly training volume: no data yet">
              <div className={styles.chartBars} aria-hidden="true">{["M", "T", "W", "T", "F", "S", "S"].map((day, index) => <div className={styles.chartDay} key={index}><i /><span>{day}</span></div>)}</div>
            </div>
          </div>
        </section>

        <section className={styles.nutrition} aria-labelledby="nutrition-title">
          <div className={styles.sectionHeading}><h2 id="nutrition-title">Nutrition</h2><button type="button" disabled className={styles.logMeal} aria-label="Log meal, coming soon"><TrackiIcon name="plus" /> Log meal</button></div>
          <p className={styles.calories}>— <span>/ — kcal</span></p>
          <p className={styles.nutritionEmpty}>No nutrition data yet</p>
          <div className={styles.progressTrack} aria-hidden="true" />
          <div className={styles.macros}>{macros.map((macro) => <div key={macro.label} className={`${styles.macro} ${styles[macro.style]}`}><TrackiIcon name={macro.icon} /><p>{macro.label}</p><strong>— <span>/ — g</span></strong><div className={styles.macroTrack} aria-hidden="true" /></div>)}</div>
        </section>
      </div>
      <nav className={styles.nav} aria-label="Main navigation"><div className={styles.navInner}>{navigation.map((item, index) => index === 0 ? <a key={item.label} href="/home" aria-current="page" className={styles.navActive}><TrackiIcon name={item.icon} /><span>{item.label}</span></a> : <button key={item.label} type="button" disabled aria-label={`${item.label}, coming soon`}><TrackiIcon name={item.icon} /><span>{item.label}</span></button>)}</div></nav>
    </main>
  );
}
