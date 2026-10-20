// Utilidades de fecha en la zona horaria de la app, sin dependencias.

function parts(date: Date, tz: string) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });
  const p = Object.fromEntries(f.formatToParts(date).map((x) => [x.type, x.value]));
  return { y: +p.year, m: +p.month, d: +p.day, h: +p.hour, min: +p.minute, s: +p.second };
}

// Minutos que la zona está adelantada respecto a UTC en ese instante (Lima = -300).
export function tzOffsetMinutes(date: Date, tz: string): number {
  const p = parts(date, tz);
  const asUtc = Date.UTC(p.y, p.m - 1, p.d, p.h, p.min, p.s);
  return Math.round((asUtc - date.getTime()) / 60000);
}

// "YYYY-MM-DD" del día actual (o de `date`) en la zona.
export function ymdInTz(date: Date, tz: string): string {
  const p = parts(date, tz);
  return `${p.y}-${String(p.m).padStart(2, "0")}-${String(p.d).padStart(2, "0")}`;
}

export function addDaysYmd(ymd: string, days: number): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().slice(0, 10);
}

// Instante UTC que corresponde a `ymd` a las hh:mm en la zona.
export function zonedTime(ymd: string, hhmm: string, tz: string): Date {
  const [y, m, d] = ymd.split("-").map(Number);
  const [h, min] = hhmm.split(":").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, h, min));
  return new Date(guess.getTime() - tzOffsetMinutes(guess, tz) * 60000);
}

export function startOfDay(ymd: string, tz: string): Date {
  return zonedTime(ymd, "00:00", tz);
}

export function formatHora(iso: string | Date, tz: string): string {
  return new Intl.DateTimeFormat("es-PE", { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }).format(
    typeof iso === "string" ? new Date(iso) : iso,
  );
}

export function formatDia(ymd: string, tz: string): string {
  return new Intl.DateTimeFormat("es-PE", { timeZone: tz, weekday: "long", day: "numeric", month: "short" }).format(
    zonedTime(ymd, "12:00", tz),
  );
}

export function formatDuracion(min: number): string {
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60);
  const m = min % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}
