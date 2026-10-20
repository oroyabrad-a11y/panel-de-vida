import { NextResponse, type NextRequest } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { config } from "@/lib/config";
import { createAdminClient } from "@/lib/supabase/admin";
import { enviarResumen } from "@/lib/brief";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function autorizado(request: NextRequest) {
  const esperado = Buffer.from(`Bearer ${config().CRON_SECRET}`);
  const recibido = Buffer.from(request.headers.get("authorization") ?? "");
  return recibido.length === esperado.length && timingSafeEqual(recibido, esperado);
}

async function idDelDueno(db: ReturnType<typeof createAdminClient>) {
  const c = config();
  if (c.OWNER_USER_ID) return c.OWNER_USER_ID;
  // Sin OWNER_USER_ID: se busca al usuario permitido entre los usuarios de Auth.
  const { data, error } = await db.auth.admin.listUsers({ perPage: 200 });
  if (error) throw new Error(error.message);
  const u = data.users.find((x) => x.email?.toLowerCase() === c.ALLOWED_EMAIL.toLowerCase());
  if (!u) throw new Error("El usuario permitido todavía no ha iniciado sesión");
  return u.id;
}

// Vercel Cron llama con GET y "Authorization: Bearer <CRON_SECRET>".
export async function GET(request: NextRequest) {
  if (!autorizado(request)) return NextResponse.json({ error: "no autorizado" }, { status: 401 });
  try {
    const db = createAdminClient();
    const userId = await idDelDueno(db);
    const r = await enviarResumen(db, userId, { soloSiNoEnviado: true, urlApp: request.nextUrl.origin });
    return NextResponse.json(r);
  } catch (e) {
    console.error("cron daily-brief", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "error" }, { status: 500 });
  }
}
