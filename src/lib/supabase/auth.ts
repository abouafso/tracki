import { createClient } from "@/lib/supabase/server";

export async function hasAuthenticatedUser() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  return !error && !!data?.claims?.sub && data.claims.is_anonymous !== true;
}
