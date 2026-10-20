import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

export const dynamic = "force-dynamic";

export default async function Home() {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Panel de Vida</h1>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <form action={signOut}><Button variant="ghost" size="sm">Salir</Button></form>
        </div>
      </header>
      <p className="text-sm text-muted-foreground">Hola, {session.user.email}.</p>
    </main>
  );
}
