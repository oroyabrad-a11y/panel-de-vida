import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";
import { config } from "@/lib/config";
import { cargarAgenda, cargarIntegraciones, seccion } from "@/lib/dashboard";
import { cargarCorreos } from "@/lib/correos";
import { Correos } from "@/components/panel/correos";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { EstadoError, SeccionCard } from "@/components/panel/seccion";
import { Agenda } from "@/components/panel/agenda";
import { Conexiones } from "@/components/panel/conexiones";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  const { supabase: db, user } = session;
  const tz = config().APP_TIMEZONE;
  const { google } = await searchParams;

  const [agenda, correos, integraciones] = await Promise.all([
    seccion(() => cargarAgenda(db, user.id)),
    seccion(() => cargarCorreos(db, user.id)),
    seccion(() => cargarIntegraciones(db, user.id)),
  ]);

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold tracking-tight">Panel de Vida</h1>
        <div className="flex items-center gap-1">
          <ThemeToggle />
          <form action={signOut}>
            <Button variant="ghost" size="sm">Salir</Button>
          </form>
        </div>
      </header>

      {google && (
        <p className="rounded-md border px-3 py-2 text-sm">
          {google === "conectado" ? "Google quedó conectado." : `Google: ${google}`}
        </p>
      )}

      <SeccionCard titulo="Agenda">
        {agenda.ok ? <Agenda dias={agenda.data} tz={tz} /> : <EstadoError s={agenda} />}
      </SeccionCard>

      <SeccionCard titulo="Correos">
        {correos.ok ? <Correos data={correos.data} tz={tz} /> : <EstadoError s={correos} />}
      </SeccionCard>

      <SeccionCard titulo="Conexiones">
        {integraciones.ok ? <Conexiones integraciones={integraciones.data} tz={tz} /> : <EstadoError s={integraciones} />}
      </SeccionCard>
    </main>
  );
}
