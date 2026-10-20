import type { CalEvent } from "@/lib/google/calendar";
import { addDaysYmd, startOfDay, ymdInTz, zonedTime } from "@/lib/time";

export const MIN_HUECO = 45; // minutos para contar como "tiempo disponible"
export const MIN_SEPARACION = 15; // menos que esto entre eventos es "muy pegado"

export interface Hueco {
  inicio: string;
  fin: string;
  minutos: number;
}

export interface DiaAgenda {
  fecha: string; // YYYY-MM-DD
  eventos: CalEvent[]; // con hora, ordenados
  todoElDia: CalEvent[];
  conflictos: string[]; // ids que se solapan con otro
  pegados: string[]; // ids con < 15 min de separación con el siguiente o anterior
  huecos: Hueco[];
  minutosEventos: number;
  minutosLibres: number;
}

const min = (a: number, b: number) => Math.round((b - a) / 60000);

export function analizarDia(
  todos: CalEvent[],
  fecha: string,
  tz: string,
  opts: { diaInicio: string; diaFin: string; ahora?: Date },
): DiaAgenda {
  const ini = startOfDay(fecha, tz).getTime();
  const fin = startOfDay(addDaysYmd(fecha, 1), tz).getTime();

  const todoElDia = todos.filter((e) => e.todoElDia && e.inicio.slice(0, 10) <= fecha && e.fin.slice(0, 10) > fecha);
  const eventos = todos
    .filter((e) => !e.todoElDia && new Date(e.inicio).getTime() < fin && new Date(e.fin).getTime() > ini)
    .sort((a, b) => +new Date(a.inicio) - +new Date(b.inicio));

  const conflictos = new Set<string>();
  const pegados = new Set<string>();
  for (let i = 0; i < eventos.length; i++) {
    const a = eventos[i];
    const aFin = +new Date(a.fin);
    for (let j = i + 1; j < eventos.length; j++) {
      const b = eventos[j];
      const bIni = +new Date(b.inicio);
      if (bIni < aFin) {
        conflictos.add(a.id);
        conflictos.add(b.id);
      } else {
        if (j === i + 1 && min(aFin, bIni) < MIN_SEPARACION) {
          pegados.add(a.id);
          pegados.add(b.id);
        }
        break;
      }
    }
  }

  // Huecos libres dentro de la jornada (desde "ahora" si es hoy).
  let cursor = zonedTime(fecha, opts.diaInicio, tz).getTime();
  const finJornada = zonedTime(fecha, opts.diaFin, tz).getTime();
  const ahora = opts.ahora ?? new Date();
  if (ymdInTz(ahora, tz) === fecha) cursor = Math.max(cursor, ahora.getTime());

  const huecos: Hueco[] = [];
  let minutosLibres = 0;
  const pushHueco = (a: number, b: number) => {
    const m = min(a, b);
    if (m > 0) minutosLibres += m;
    if (m > MIN_HUECO) huecos.push({ inicio: new Date(a).toISOString(), fin: new Date(b).toISOString(), minutos: m });
  };
  for (const e of eventos) {
    const s = +new Date(e.inicio);
    const f = +new Date(e.fin);
    if (s > cursor) pushHueco(cursor, Math.min(s, finJornada));
    cursor = Math.max(cursor, f);
    if (cursor >= finJornada) break;
  }
  if (cursor < finJornada) pushHueco(cursor, finJornada);

  // Minutos ocupados como unión de intervalos, para no contar dos veces los solapes.
  let minutosEventos = 0;
  let finOcupado = ini;
  for (const e of eventos) {
    const s = Math.max(+new Date(e.inicio), finOcupado);
    const f = Math.min(+new Date(e.fin), fin);
    if (f > s) minutosEventos += min(s, f);
    finOcupado = Math.max(finOcupado, f);
  }

  return {
    fecha,
    eventos,
    todoElDia,
    conflictos: [...conflictos],
    pegados: [...pegados],
    huecos,
    minutosEventos,
    minutosLibres,
  };
}

// "Reunión" = evento con otras personas o con videollamada (no bloques personales como gym o estudio).
export function esReunion(e: CalEvent): boolean {
  return e.asistentes >= 2 || !!e.enlaceVideo;
}

export function minutosReuniones(dia: DiaAgenda): number {
  return dia.eventos
    .filter(esReunion)
    .reduce((acc, e) => acc + Math.round((+new Date(e.fin) - +new Date(e.inicio)) / 60000), 0);
}
