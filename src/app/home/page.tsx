import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { TodayView } from "./today-view";

export default async function HomePage() {
  const supabase = await createClient();
  const { data: auth, error: authError } = await supabase.auth.getClaims();
  if (authError || !auth?.claims?.sub || auth.claims.is_anonymous === true) redirect("/login");

  const { data: profile, error } = await supabase
    .from("users")
    .select("display_name, avatar_url")
    .eq("id", auth.claims.sub)
    .maybeSingle();

  return <TodayView profile={profile} profileError={Boolean(error)} />;
}
