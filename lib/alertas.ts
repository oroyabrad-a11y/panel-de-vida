import { esReunion, minutosReuniones, type DiaAgenda } from "@/lib/agenda";
import type { Correos } from "@/lib/correos";
import { ordenTareas, type GruposTareas } from "@/lib/tareas";
import { addDaysYmd, formatDia, formatDuracion, formatHora, startOfDay, ymdInTz } from "@/lib/time";

export interface Alerta {
  tipo: "correo_sin_evento" | "reunion_sin_detalles" | "tarea_sin_tiempo" | "dia_sobrecargado";
  texto: string;
  enlace?: string;
}

export const MIN_POR_TAREA = 45; // tiempo que se asume por tarea al ver si "entra" en el día
const VENTANA_MATCH = 90 * 60000; // un evento a ±90 min de la fecha del correo cuenta como agendado

export function calcularAlertas(opts: {
  agenda: DiaAgenda[] | null;
  correos: Correos | null;
  tareas: GruposTareas | null;
  tz: string;
}): Alerta[] {
  const { agenda, correos, tareas, tz } = opts;
  const out: Alerta[] = [];

  // 1. Correos con fecha o reunión que no está en el calendario (solo dentro de los 7 días visibles).
  if (agenda && correos) {
    const eventos = agenda.flatMap((d) => d.eventos);
    const hasta = +startOfDay(addDaysYmd(agenda[agenda.length - 1].fecha, 1), tz);
    for (const c of [...correos.responderHoy, ...correos.informativosLista]) {
      if (!c.fechaLimite) continue;
      const f = +new Date(c.fechaLimite);
      if (f < Date.now() || f >= hasta) continue;
      const agendado = eventos.some((e) => Math.abs(+new Date(e.inicio) - f) <= VENTANA_MATCH || (+new Date(e.inicio) <= f && f < +new Date(e.fin)));
      if (!agendado) {
        out.push({
          tipo: "correo_sin_evento",
          texto: `"${c.asunto}" menciona ${formatDia(ymdInTz(new Date(f), tz), tz)} ${formatHora(c.fechaLimite, tz)} y no está en tu calendario.`,
          enlace: c.enlace,
        });
      }
    }
  }

  if (agenda?.length) {
    const hoy = agenda[0];

    // 2. Reuniones de hoy sin enlace ni descripción.
    for (const e of hoy.eventos) {
      if (e.asistentes >= 2 && !e.enlaceVideo && !e.descripcion && !e.ubicacion) {
        out.push({
          tipo: "reunion_sin_detalles",
          texto: `La reunión "${e.titulo}" (${formatHora(e.inicio, tz)}) no tiene enlace ni descripción.`,
          enlace: e.htmlLink ?? undefined,
        });
      }
    }

    // 3. Tareas que vencen hoy sin tiempo libre suficiente.
    if (tareas) {
      const pendientesHoy = tareas.hoy.filter((t) => !t.fecha_limite || +new Date(t.fecha_limite) > Date.now());
      const necesario = pendientesHoy.length * MIN_POR_TAREA;
      if (pendientesHoy.length && hoy.minutosLibres < necesario) {
        out.push({
          tipo: "tarea_sin_tiempo",
          texto: `Te vencen ${pendientesHoy.length} tarea(s) hoy y solo te quedan ${formatDuracion(hoy.minutosLibres)} libres (calculo ~${MIN_POR_TAREA} min por tarea).`,
        });
      }
    }

    // 4. Días con más de 6 horas de reuniones.
    for (const d of agenda) {
      const m = minutosReuniones(d);
      if (m > 6 * 60) {
        out.push({
          tipo: "dia_sobrecargado",
          texto: `El ${formatDia(d.fecha, tz)} tiene ${formatDuracion(m)} de reuniones (${d.eventos.filter(esReunion).length}).`,
        });
      }
    }
  }
  return out;
}

export function hoyEnUnaLinea(opts: { agenda: DiaAgenda[] | null; tareas: GruposTareas | null }): string {
  const partes: string[] = [];
  const hoy = opts.agenda?.[0];
  if (hoy) {
    const reuniones = hoy.eventos.filter(esReunion).length;
    partes.push(
      `Hoy tienes ${hoy.eventos.length} ${hoy.eventos.length === 1 ? "evento" : "eventos"}` +
        (reuniones ? ` (${reuniones} ${reuniones === 1 ? "reunión" : "reuniones"})` : "") +
        ` y ${formatDuracion(hoy.minutosLibres)} libres`,
    );
  }
  const top = opts.tareas
    ? [...opts.tareas.vencidas, ...opts.tareas.hoy].sort(ordenTareas)[0] ?? opts.tareas.proximas[0]
    : undefined;
  if (top) partes.push(`lo más importante: ${top.titulo}`);
  if (!partes.length) return "Conecta Google y agrega tareas para ver tu día aquí.";
  return partes.join("; ") + ".";
}
