import { redirect } from "next/navigation";
import { hasAuthenticatedUser } from "@/lib/supabase/auth";

export default async function IndexPage() {
  const authenticated = await hasAuthenticatedUser();
  redirect(authenticated ? "/home" : "/login");
}
