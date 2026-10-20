import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { enviarResumen } from "@/lib/brief";

export const maxDuration = 60;

// Botón "Enviar resumen ahora": siempre envía, aunque ya haya salido el de hoy.
export async function POST(request: NextRequest) {
  const s = await getSessionUser();
  if (!s) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
  try {
    const r = await enviarResumen(s.supabase, s.user.id, { soloSiNoEnviado: false, urlApp: request.nextUrl.origin });
    return NextResponse.json(r);
  } catch (e) {
    console.error("send-now", e);
    return NextResponse.json({ error: e instanceof Error ? e.message : "error" }, { status: 500 });
  }
}
