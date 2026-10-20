import "server-only";
import { z } from "zod";
import { config, prioritySenders } from "@/lib/config";
import type { CategoriaCorreo, Db } from "@/lib/db";
import { pedirJson } from "@/lib/anthropic";
import { buscarHilos, type HiloCorreo } from "@/lib/google/gmail";
import { ymdInTz } from "@/lib/time";

export interface CorreoClasificado {
  threadId: string;
  asunto: string;
  remitente: string;
  enlace: string;
  fecha: string;
  categoria: CategoriaCorreo;
  resumen: string;
  fechaLimite: string | null;
  prioritario: boolean;
}

export interface Correos {
  responderHoy: CorreoClasificado[];
  esperando: CorreoClasificado[];
  informativos: number;
  informativosLista: CorreoClasificado[]; // para alertas cruzadas; la UI solo muestra el conteo
}

const Clasificacion = z.object({
  hilos: z.array(
    z.object({
      id: z.string(),
      categoria: z.enum(["responder_hoy", "informativo"]),
      resumen_una_linea: z.string(),
      fecha_limite: z.string().nullable(),
    }),
  ),
});

function esPrioritario(email: string, lista: string[]) {
  return lista.some((p) => (p.startsWith("@") ? email.endsWith(p) : email === p));
}

async function clasificar(hilos: (HiloCorreo & { prioritario: boolean })[]) {
  const c = config();
  const hoy = ymdInTz(new Date(), c.APP_TIMEZONE);
  const entrada = hilos.map((h) => ({
    id: h.threadId,
    asunto: h.asunto,
    remitente: h.remitente,
    remitente_prioritario: h.prioritario,
    fragmento: h.fragmento,
  }));
  const r = await pedirJson({
    schema: Clasificacion,
    effort: "low",
    maxTokens: 8000,
    system: `Clasificas correos de la bandeja de una persona. Hoy es ${hoy}, zona horaria ${c.APP_TIMEZONE}.
Para cada hilo devuelve:
- categoria "responder_hoy" si hay una pregunta directa para la persona, una solicitud con fecha, o el remitente es prioritario y escribe una persona (no un sistema automático).
- categoria "informativo" para boletines, promociones, notificaciones automáticas y avisos que no piden nada.
- resumen_una_linea: qué pide o informa, en español, máximo 15 palabras.
- fecha_limite: si el correo menciona una fecha u hora concreta (entrega, reunión, vencimiento), en ISO 8601 con zona (ej. 2026-10-22T15:00:00-05:00); si no, null.
Solo tienes asunto, remitente y fragmento: no inventes detalles. Devuelve un elemento por cada id recibido.`,
    user: JSON.stringify(entrada),
  });
  return new Map(r.hilos.map((h) => [h.id, h]));
}

export async function cargarCorreos(db: Db, userId: string): Promise<Correos> {
  const prio = prioritySenders();
  const { porClasificar, esperando } = await buscarHilos(db, userId, prio);
  const candidatos = porClasificar.map((h) => ({ ...h, prioritario: esPrioritario(h.remitenteEmail, prio) }));

  // Caché: no se reclasifica un hilo si su último mensaje no cambió.
  const ids = [...candidatos, ...esperando].map((h) => h.threadId);
  const { data: previas, error } = ids.length
    ? await db
        .from("email_classifications")
        .select("gmail_thread_id, ultimo_mensaje_id, categoria, resumen_una_linea, fecha_limite_detectada")
        .eq("user_id", userId)
        .in("gmail_thread_id", ids)
    : { data: [], error: null };
  if (error) throw new Error(error.message);
  const cache = new Map((previas ?? []).map((p) => [p.gmail_thread_id as string, p]));

  const nuevos = candidatos.filter((h) => cache.get(h.threadId)?.ultimo_mensaje_id !== h.ultimoMensajeId);
  const resultado = nuevos.length ? await clasificar(nuevos) : new Map();

  const filas = [
    ...nuevos.map((h) => {
      const r = resultado.get(h.threadId);
      return {
        user_id: userId,
        gmail_thread_id: h.threadId,
        ultimo_mensaje_id: h.ultimoMensajeId,
        categoria: (r?.categoria ?? "informativo") as CategoriaCorreo,
        resumen_una_linea: r?.resumen_una_linea ?? h.asunto,
        fecha_limite_detectada: r?.fecha_limite && !isNaN(Date.parse(r.fecha_limite)) ? r.fecha_limite : null,
        updated_at: new Date().toISOString(),
      };
    }),
    // "Esperando respuesta" se decide sin IA: yo mandé el último mensaje hace más de 3 días.
    ...esperando
      .filter((h) => cache.get(h.threadId)?.ultimo_mensaje_id !== h.ultimoMensajeId)
      .map((h) => ({
        user_id: userId,
        gmail_thread_id: h.threadId,
        ultimo_mensaje_id: h.ultimoMensajeId,
        categoria: "esperando_respuesta" as CategoriaCorreo,
        resumen_una_linea: h.asunto,
        fecha_limite_detectada: null,
        updated_at: new Date().toISOString(),
      })),
  ];
  if (filas.length) {
    const { error: e } = await db.from("email_classifications").upsert(filas, { onConflict: "user_id,gmail_thread_id" });
    if (e) throw new Error(e.message);
    filas.forEach((f) => cache.set(f.gmail_thread_id, f));
  }

  const vista = (h: HiloCorreo, prioritario: boolean): CorreoClasificado => {
    const f = cache.get(h.threadId)!;
    return {
      threadId: h.threadId,
      asunto: h.asunto,
      remitente: h.remitente,
      enlace: h.enlace,
      fecha: h.fecha,
      categoria: f.categoria as CategoriaCorreo,
      resumen: (f.resumen_una_linea as string) ?? h.asunto,
      fechaLimite: (f.fecha_limite_detectada as string | null) ?? null,
      prioritario,
    };
  };

  const clasificados = candidatos.map((h) => vista(h, h.prioritario));
  const porFecha = (a: CorreoClasificado, b: CorreoClasificado) => +new Date(b.fecha) - +new Date(a.fecha);
  const informativosLista = clasificados.filter((c) => c.categoria === "informativo");
  return {
    responderHoy: clasificados
      .filter((c) => c.categoria === "responder_hoy")
      .sort((a, b) => Number(b.prioritario) - Number(a.prioritario) || porFecha(a, b)),
    esperando: esperando.map((h) => vista(h, esPrioritario(h.remitenteEmail, prio))).sort(porFecha),
    informativos: informativosLista.length,
    informativosLista,
  };
}
