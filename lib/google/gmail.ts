import "server-only";
import type { Db } from "@/lib/db";
import { googleGet } from "@/lib/google/oauth";

export interface HiloCorreo {
  threadId: string;
  ultimoMensajeId: string;
  asunto: string;
  remitente: string; // "Nombre <correo>" del último mensaje que no es mío
  remitenteEmail: string;
  fragmento: string;
  fecha: string; // ISO del último mensaje
  noLeido: boolean;
  ultimoEsMio: boolean;
  enlace: string;
}

interface GMessage {
  id: string;
  internalDate: string;
  labelIds?: string[];
  snippet?: string;
  payload?: { headers?: { name: string; value: string }[] };
}

const BASE = "https://gmail.googleapis.com/gmail/v1/users/me";

function header(m: GMessage, name: string) {
  return m.payload?.headers?.find((h) => h.name.toLowerCase() === name.toLowerCase())?.value ?? "";
}

export function emailDe(from: string): string {
  const m = from.match(/<([^>]+)>/);
  return (m ? m[1] : from).trim().toLowerCase();
}

function decodeEntities(s: string) {
  return s.replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
}

async function listarIds(db: Db, userId: string, q: string, max: number): Promise<string[]> {
  const params = new URLSearchParams({ q, maxResults: String(max) });
  const data = await googleGet<{ threads?: { id: string }[] }>(db, userId, `${BASE}/threads?${params}`);
  return (data.threads ?? []).map((t) => t.id);
}

async function leerHilo(db: Db, userId: string, id: string): Promise<HiloCorreo | null> {
  const params = new URLSearchParams({ format: "metadata" });
  ["From", "Subject"].forEach((h) => params.append("metadataHeaders", h));
  const t = await googleGet<{ id: string; messages?: GMessage[] }>(db, userId, `${BASE}/threads/${id}?${params}`);
  const msgs = t.messages ?? [];
  if (!msgs.length) return null;
  const ultimo = msgs[msgs.length - 1];
  const ultimoEsMio = !!ultimo.labelIds?.includes("SENT");
  const ajeno = [...msgs].reverse().find((m) => !m.labelIds?.includes("SENT")) ?? ultimo;
  const remitente = header(ajeno, "From");
  return {
    threadId: t.id,
    ultimoMensajeId: ultimo.id,
    asunto: header(msgs[0], "Subject") || "(sin asunto)",
    remitente,
    remitenteEmail: emailDe(remitente),
    fragmento: decodeEntities(ultimo.snippet ?? "").slice(0, 300),
    fecha: new Date(Number(ultimo.internalDate)).toISOString(),
    noLeido: msgs.some((m) => m.labelIds?.includes("UNREAD")),
    ultimoEsMio,
    enlace: `https://mail.google.com/mail/u/0/#all/${t.id}`,
  };
}

async function leerHilos(db: Db, userId: string, ids: string[]): Promise<HiloCorreo[]> {
  const out: HiloCorreo[] = [];
  // De 8 en 8 para no chocar con los límites de la API.
  for (let i = 0; i < ids.length; i += 8) {
    const lote = await Promise.all(ids.slice(i, i + 8).map((id) => leerHilo(db, userId, id)));
    out.push(...lote.filter((h): h is HiloCorreo => !!h));
  }
  return out;
}

// Candidatos de la sección Correos. Solo lectura (scope gmail.readonly).
export async function buscarHilos(db: Db, userId: string, prioritarios: string[]) {
  const filtroPrio = prioritarios.length
    ? `from:(${prioritarios.map((p) => (p.startsWith("@") ? p.slice(1) : p)).join(" OR ")})`
    : null;

  const [recientes, prio, enviados] = await Promise.all([
    listarIds(db, userId, "in:inbox newer_than:2d -in:chats", 40),
    filtroPrio ? listarIds(db, userId, `in:inbox newer_than:7d ${filtroPrio}`, 20) : Promise.resolve([]),
    // Hilos donde yo escribí al final hace más de 3 días (y menos de 21)
    listarIds(db, userId, "in:sent older_than:3d newer_than:21d", 25),
  ]);

  const ids = [...new Set([...recientes, ...prio, ...enviados])];
  const hilos = await leerHilos(db, userId, ids);
  const prioSet = new Set(prio);
  const hace3d = Date.now() - 3 * 86400_000;

  const esperando = hilos.filter((h) => h.ultimoEsMio && +new Date(h.fecha) < hace3d);
  // "No leído o sin respuesta": si el último mensaje no es mío, el hilo espera algo de mí.
  const recientesSet = new Set(recientes);
  const porClasificar = hilos.filter((h) => !h.ultimoEsMio && (prioSet.has(h.threadId) || recientesSet.has(h.threadId)));
  return { porClasificar, esperando, prioritarios: prioSet };
}
