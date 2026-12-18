import "server-only";
import { Resend } from "resend";
import { config } from "@/lib/config";
import type { Db } from "@/lib/db";
import { cargarTodo } from "@/lib/dashboard";
import { pedirTexto } from "@/lib/anthropic";
import { plantillaResumen } from "@/lib/email/brief-template";
import { formatDia, formatHora, ymdInTz } from "@/lib/time";
import { MACROS, perfil, saludDeHoy } from "@/lib/salud";

const SYSTEM = `Eres el asistente personal de una persona y le escribes su resumen matutino en español, tono directo y cercano.
Usa solo los datos que recibes; no inventes eventos, correos ni tareas. Si una sección no tiene datos, dilo en una línea.
Debe leerse en menos de 90 segundos (unas 220 palabras como máximo). Formato markdown con exactamente estas secciones:

## Prioridades del día
1. a 3. — cada una con el motivo en la misma línea.
## Agenda
Lista corta con hora y título; menciona choques y el bloque libre más largo.
## Correos para responder hoy
Máximo 5, cada uno con remitente y qué piden.
## Alertas
Las alertas recibidas, una por línea.
## Salud de hoy
Una o dos líneas con el gimnasio o la caminata, el almuerzo y la cena del plan, y el meal prep si toca.
## Sugerencia
Solo si el día está sobrecargado (poco tiempo libre, choques o muchas tareas para hoy): una propuesta concreta para reorganizarlo. Si no, una línea diciendo que el día se ve manejable.`;

export async function generarResumen(db: Db, userId: string, ahora = new Date()) {
  const c = config();
  const tz = c.APP_TIMEZONE;
  const todo = await cargarTodo(db, userId);
  const hoy = todo.agenda.ok ? todo.agenda.data[0] : null;

  // Solo lo necesario, ya formateado en hora local, para que el resumen no tenga que convertir zonas.
  const datos = {
    fecha: formatDia(ymdInTz(ahora, tz), tz),
    linea: todo.linea,
    agenda_hoy: hoy
      ? {
          eventos: hoy.eventos.map((e) => ({
            hora: `${formatHora(e.inicio, tz)} - ${formatHora(e.fin, tz)}`,
            titulo: e.titulo,
            choca: hoy.conflictos.includes(e.id),
          })),
          todo_el_dia: hoy.todoElDia.map((e) => e.titulo),
          bloques_libres: hoy.huecos.map((h) => `${formatHora(h.inicio, tz)} - ${formatHora(h.fin, tz)} (${h.minutos} min)`),
          minutos_libres: hoy.minutosLibres,
        }
      : "no disponible (Google no conectado)",
    correos_responder_hoy: todo.correos.ok
      ? todo.correos.data.responderHoy.slice(0, 8).map((m) => ({ de: m.remitente, asunto: m.asunto, resumen: m.resumen, prioritario: m.prioritario }))
      : "no disponible",
    esperando_respuesta: todo.correos.ok ? todo.correos.data.esperando.length : null,
    tareas: todo.tareas.ok
      ? {
          vencidas: todo.tareas.data.vencidas.map((t) => ({ titulo: t.titulo, prioridad: t.prioridad })),
          hoy: todo.tareas.data.hoy.map((t) => ({ titulo: t.titulo, prioridad: t.prioridad })),
          proximos_3_dias: todo.tareas.data.proximas.slice(0, 6).map((t) => ({ titulo: t.titulo, prioridad: t.prioridad })),
        }
      : "no disponible",
    alertas: todo.alertas.map((a) => a.texto),
    salud_hoy: (() => {
      const s = saludDeHoy(ymdInTz(ahora, tz));
      return {
        actividad: s.gimnasio ? `Gimnasio ${s.gimnasio.dia} (${s.gimnasio.foco}): ${s.gimnasio.ejercicios.join(", ")}` : s.actividad,
        almuerzo: s.almuerzo,
        cena: s.cena,
        meal_prep: s.mealPrep,
        metas: `${perfil.kcal} kcal · P ${MACROS.proteina} g · C ${MACROS.carbos} g · G ${MACROS.grasa} g · agua ${perfil.agua}`,
      };
    })(),
  };

  const markdown = await pedirTexto({ system: SYSTEM, user: JSON.stringify(datos), effort: "medium", maxTokens: 6000 });
  return { markdown, titulo: `Tu día · ${datos.fecha}` };
}

export async function enviarResumen(db: Db, userId: string, opts: { soloSiNoEnviado: boolean; urlApp?: string }) {
  const c = config();
  const fecha = ymdInTz(new Date(), c.APP_TIMEZONE);

  if (opts.soloSiNoEnviado) {
    const { data } = await db
      .from("daily_briefs")
      .select("enviado")
      .eq("user_id", userId)
      .eq("fecha", fecha)
      .maybeSingle();
    if (data?.enviado) return { enviado: false, motivo: "ya se envió hoy" };
  }

  const { markdown, titulo } = await generarResumen(db, userId);

  const { error: e1 } = await db
    .from("daily_briefs")
    .upsert({ user_id: userId, fecha, contenido_markdown: markdown, enviado: false }, { onConflict: "user_id,fecha" });
  if (e1) throw new Error(`No se pudo guardar el resumen: ${e1.message}`);

  const { error } = await new Resend(c.RESEND_API_KEY).emails.send({
    from: c.RESEND_FROM,
    to: c.BRIEF_TO,
    subject: titulo,
    html: plantillaResumen({ titulo, markdown, urlApp: opts.urlApp }),
    text: markdown,
  });
  if (error) throw new Error(`Resend: ${error.message}`);

  await db.from("daily_briefs").update({ enviado: true }).eq("user_id", userId).eq("fecha", fecha);
  return { enviado: true };
}
