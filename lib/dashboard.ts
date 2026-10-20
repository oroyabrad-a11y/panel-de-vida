import "server-only";
import { config } from "@/lib/config";
import type { Db, Integration } from "@/lib/db";
import { analizarDia, type DiaAgenda } from "@/lib/agenda";
import { listEvents } from "@/lib/google/calendar";
import { GoogleNotConnectedError, markSynced } from "@/lib/google/oauth";
import { addDaysYmd, startOfDay, ymdInTz } from "@/lib/time";
import { cargarCorreos } from "@/lib/correos";
import { cargarTareas } from "@/lib/tareas";
import { calcularAlertas, hoyEnUnaLinea } from "@/lib/alertas";

export type Seccion<T> = { ok: true; data: T } | { ok: false; noConectado: boolean; error: string };

export async function seccion<T>(fn: () => Promise<T>): Promise<Seccion<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    const noConectado = e instanceof GoogleNotConnectedError;
    if (!noConectado) console.error(e);
    return { ok: false, noConectado, error: e instanceof Error ? e.message : String(e) };
  }
}

export const DIAS_AGENDA = 7;

// Los 7 días desde hoy, ya analizados (conflictos, huecos, etc.).
export async function cargarAgenda(db: Db, userId: string, ahora = new Date()): Promise<DiaAgenda[]> {
  const c = config();
  const hoy = ymdInTz(ahora, c.APP_TIMEZONE);
  const eventos = await listEvents(
    db,
    userId,
    startOfDay(hoy, c.APP_TIMEZONE),
    startOfDay(addDaysYmd(hoy, DIAS_AGENDA), c.APP_TIMEZONE),
  );
  await markSynced(db, userId);
  return Array.from({ length: DIAS_AGENDA }, (_, i) =>
    analizarDia(eventos, addDaysYmd(hoy, i), c.APP_TIMEZONE, { diaInicio: c.DIA_INICIO, diaFin: c.DIA_FIN, ahora }),
  );
}

export async function cargarIntegraciones(db: Db, userId: string) {
  const { data, error } = await db
    .from("integrations")
    .select("proveedor, refresh_token_cifrado, ultima_sincronizacion")
    .eq("user_id", userId);
  if (error) throw new Error(error.message);
  const filas = (data ?? []) as Pick<Integration, "proveedor" | "refresh_token_cifrado" | "ultima_sincronizacion">[];
  // Nunca se manda el token al navegador: solo si está conectado o no.
  return filas.map((f) => ({
    proveedor: f.proveedor,
    conectado: !!f.refresh_token_cifrado,
    ultimaSincronizacion: f.ultima_sincronizacion,
  }));
}

export type IntegracionVista = Awaited<ReturnType<typeof cargarIntegraciones>>[number];

// Todo lo que muestra la página (y usa el resumen matutino), cada sección independiente de las demás.
export async function cargarTodo(db: Db, userId: string) {
  const [agenda, correos, tareas, integraciones] = await Promise.all([
    seccion(() => cargarAgenda(db, userId)),
    seccion(() => cargarCorreos(db, userId)),
    seccion(() => cargarTareas(db, userId)),
    seccion(() => cargarIntegraciones(db, userId)),
  ]);
  const datos = {
    agenda: agenda.ok ? agenda.data : null,
    correos: correos.ok ? correos.data : null,
    tareas: tareas.ok ? tareas.data : null,
  };
  return {
    agenda,
    correos,
    tareas,
    integraciones,
    alertas: calcularAlertas({ ...datos, tz: config().APP_TIMEZONE }),
    linea: hoyEnUnaLinea(datos),
  };
}
