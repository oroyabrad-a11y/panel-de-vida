import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/supabase/server";
import { signOut } from "@/app/actions";
import { config } from "@/lib/config";
import { cargarTodo } from "@/lib/dashboard";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { EstadoError, SeccionCard } from "@/components/panel/seccion";
import { Agenda } from "@/components/panel/agenda";
import { Correos } from "@/components/panel/correos";
import { Tareas } from "@/components/panel/tareas";
import { Alertas } from "@/components/panel/alertas";
import { Conexiones } from "@/components/panel/conexiones";
import { EnviarResumen } from "@/components/panel/enviar-resumen";
import { Salud } from "@/components/panel/salud";
import { saludDeHoy } from "@/lib/salud";
import { ymdInTz } from "@/lib/time";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export default async function Home({ searchParams }: { searchParams: Promise<{ google?: string }> }) {
  const session = await getSessionUser();
  if (!session) redirect("/login");
  const tz = config().APP_TIMEZONE;
  const { google } = await searchParams;
  const { agenda, correos, tareas, integraciones, alertas, linea } = await cargarTodo(session.supabase, session.user.id);

  return (
    <main className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <header className="flex items-center justify-between gap-2">
        <h1 className="text-xl font-semibold tracking-tight">Panel de Vida</h1>
        <div className="flex items-center gap-1">
          <EnviarResumen />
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

      {/* hoy_en_una_linea */}
      <p className="text-base leading-relaxed">{linea}</p>

      <SeccionCard titulo="Agenda">
        {agenda.ok ? <Agenda dias={agenda.data} tz={tz} /> : <EstadoError s={agenda} />}
      </SeccionCard>

      <SeccionCard titulo="Correos">
        {correos.ok ? <Correos data={correos.data} tz={tz} /> : <EstadoError s={correos} />}
      </SeccionCard>

      <SeccionCard titulo="Tareas">
        {tareas.ok ? <Tareas grupos={tareas.data} tz={tz} /> : <EstadoError s={tareas} />}
      </SeccionCard>

      <SeccionCard titulo="Alertas cruzadas">
        <Alertas alertas={alertas} />
      </SeccionCard>

      <SeccionCard titulo="Salud y comidas">
        <Salud hoy={saludDeHoy(ymdInTz(new Date(), tz))} />
      </SeccionCard>

      <SeccionCard titulo="Conexiones">
        {integraciones.ok ? <Conexiones integraciones={integraciones.data} tz={tz} /> : <EstadoError s={integraciones} />}
      </SeccionCard>
    </main>
  );
}
