import "server-only";
import { z } from "zod";
import { config } from "@/lib/config";
import type { Db, Prioridad, Task } from "@/lib/db";
import { pedirJson } from "@/lib/anthropic";
import { addDaysYmd, formatDia, startOfDay, ymdInTz } from "@/lib/time";

export interface GruposTareas {
  vencidas: Task[];
  hoy: Task[];
  proximas: Task[]; // próximos 3 días
  sinFecha: Task[];
}

const PESO: Record<Prioridad, number> = { alta: 0, media: 1, baja: 2 };
export const ordenTareas = (a: Task, b: Task) =>
  PESO[a.prioridad] - PESO[b.prioridad] ||
  (a.fecha_limite ? +new Date(a.fecha_limite) : Infinity) - (b.fecha_limite ? +new Date(b.fecha_limite) : Infinity);

export async function cargarTareas(db: Db, userId: string, ahora = new Date()): Promise<GruposTareas> {
  const tz = config().APP_TIMEZONE;
  const hoy = ymdInTz(ahora, tz);
  const iniHoy = +startOfDay(hoy, tz);
  const iniManana = +startOfDay(addDaysYmd(hoy, 1), tz);
  const limite = +startOfDay(addDaysYmd(hoy, 4), tz);

  const { data, error } = await db
    .from("tasks")
    .select("*")
    .eq("user_id", userId)
    .neq("estado", "hecha")
    .order("fecha_limite", { ascending: true, nullsFirst: false })
    .limit(200);
  if (error) throw new Error(error.message);
  const tareas = (data ?? []) as Task[];

  const g: GruposTareas = { vencidas: [], hoy: [], proximas: [], sinFecha: [] };
  for (const t of tareas) {
    if (!t.fecha_limite) g.sinFecha.push(t);
    else {
      const f = +new Date(t.fecha_limite);
      if (f < iniHoy) g.vencidas.push(t);
      else if (f < iniManana) g.hoy.push(t);
      else if (f < limite) g.proximas.push(t);
    }
  }
  g.vencidas.sort(ordenTareas);
  g.hoy.sort(ordenTareas);
  g.sinFecha.sort(ordenTareas);
  return g;
}

export const TareaInput = z.object({
  titulo: z.string().trim().min(1).max(300),
  descripcion: z.string().max(5000).nullable().optional(),
  fecha_limite: z.string().datetime({ offset: true }).nullable().optional(),
  prioridad: z.enum(["alta", "media", "baja"]).optional(),
  estado: z.enum(["pendiente", "en_progreso", "hecha"]).optional(),
  proyecto: z.string().max(100).nullable().optional(),
});

const Parseo = z.object({
  titulo: z.string(),
  fecha_limite: z.string().nullable(),
  prioridad: z.enum(["alta", "media", "baja"]),
  proyecto: z.string().nullable(),
});

// "pagar luz el viernes" → { titulo: "Pagar luz", fecha_limite: viernes 23:59, ... }
export async function interpretarTarea(texto: string, ahora = new Date()) {
  const tz = config().APP_TIMEZONE;
  const hoy = ymdInTz(ahora, tz);
  const r = await pedirJson({
    schema: Parseo,
    effort: "low",
    maxTokens: 1000,
    system: `Conviertes una frase en una tarea. Hoy es ${formatDia(hoy, tz)} (${hoy}), zona horaria ${tz}.
- titulo: la acción, corta, empezando con mayúscula, sin la fecha.
- fecha_limite: ISO 8601 con offset de la zona (ej. ${hoy}T23:59:00-05:00). Si dice un día sin hora, usa las 23:59 de ese día. "El viernes" es el próximo viernes (hoy si hoy es viernes). Si no hay fecha, null.
- prioridad: "alta" si dice urgente/importante/ya, "baja" si dice cuando pueda/algún día; si no, "media".
- proyecto: si menciona un curso, negocio o proyecto (ej. GIORY, UPC, inglés), ese nombre; si no, null.`,
    user: texto,
  });
  const fecha = r.fecha_limite && !isNaN(Date.parse(r.fecha_limite)) ? new Date(r.fecha_limite).toISOString() : null;
  return { titulo: r.titulo.trim() || texto, fecha_limite: fecha, prioridad: r.prioridad, proyecto: r.proyecto };
}
