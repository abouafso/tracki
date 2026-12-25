import { redirect } from "next/navigation";
import { hasAuthenticatedUser } from "@/lib/supabase/auth";

export default async function HomePage() {
  if (!(await hasAuthenticatedUser())) redirect("/login");

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 px-6 text-center">
      <h1 className="text-3xl font-semibold">Tracki</h1>
      <p>Projet en préparation.</p>
    </main>
  );
}
