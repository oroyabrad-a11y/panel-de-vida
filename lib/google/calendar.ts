import "server-only";
import type { Db } from "@/lib/db";
import { googleGet } from "@/lib/google/oauth";

export interface CalEvent {
  id: string;
  titulo: string;
  inicio: string; // ISO
  fin: string; // ISO
  todoElDia: boolean;
  enlaceVideo: string | null;
  descripcion: string | null;
  ubicacion: string | null;
  htmlLink: string | null;
  asistentes: number;
}

interface GEvent {
  id: string;
  status?: string;
  summary?: string;
  description?: string;
  location?: string;
  htmlLink?: string;
  hangoutLink?: string;
  start?: { dateTime?: string; date?: string };
  end?: { dateTime?: string; date?: string };
  transparency?: string;
  attendees?: { self?: boolean; responseStatus?: string }[];
  conferenceData?: { entryPoints?: { entryPointType?: string; uri?: string }[] };
}

const URL_VIDEO = /(https:\/\/[^\s"<>]*(zoom\.us|meet\.google\.com|teams\.microsoft\.com|teams\.live\.com)[^\s"<>]*)/i;

function enlaceVideo(e: GEvent): string | null {
  if (e.hangoutLink) return e.hangoutLink;
  const ep = e.conferenceData?.entryPoints?.find((p) => p.entryPointType === "video" && p.uri);
  if (ep?.uri) return ep.uri;
  const m = `${e.location ?? ""} ${e.description ?? ""}`.match(URL_VIDEO);
  return m ? m[1] : null;
}

// Eventos del calendario principal entre dos instantes. Solo lectura.
export async function listEvents(db: Db, userId: string, desde: Date, hasta: Date): Promise<CalEvent[]> {
  const out: CalEvent[] = [];
  let pageToken: string | undefined;
  do {
    const params = new URLSearchParams({
      timeMin: desde.toISOString(),
      timeMax: hasta.toISOString(),
      singleEvents: "true",
      orderBy: "startTime",
      maxResults: "250",
    });
    if (pageToken) params.set("pageToken", pageToken);
    const data = await googleGet<{ items?: GEvent[]; nextPageToken?: string }>(
      db,
      userId,
      `https://www.googleapis.com/calendar/v3/calendars/primary/events?${params}`,
    );
    for (const e of data.items ?? []) {
      if (e.status === "cancelled") continue;
      if (e.attendees?.some((a) => a.self && a.responseStatus === "declined")) continue;
      const todoElDia = !e.start?.dateTime;
      out.push({
        id: e.id,
        titulo: e.summary?.trim() || "(sin título)",
        inicio: e.start?.dateTime ?? `${e.start?.date}T00:00:00`,
        fin: e.end?.dateTime ?? `${e.end?.date}T00:00:00`,
        todoElDia,
        enlaceVideo: enlaceVideo(e),
        descripcion: e.description?.trim() || null,
        ubicacion: e.location?.trim() || null,
        htmlLink: e.htmlLink ?? null,
        asistentes: e.attendees?.length ?? 0,
      });
    }
    pageToken = data.nextPageToken;
  } while (pageToken);
  return out;
}
