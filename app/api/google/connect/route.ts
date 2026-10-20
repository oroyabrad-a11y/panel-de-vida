import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";
import { buildAuthUrl } from "@/lib/google/oauth";
import { getSessionUser } from "@/lib/supabase/server";

export async function GET() {
  const session = await getSessionUser();
  if (!session) return NextResponse.json({ error: "no autenticado" }, { status: 401 });

  // state anti-CSRF: se guarda en cookie y se compara en el callback.
  const state = randomBytes(24).toString("base64url");
  const res = NextResponse.redirect(buildAuthUrl(state));
  res.cookies.set("g_oauth_state", state, { httpOnly: true, secure: true, sameSite: "lax", path: "/", maxAge: 600 });
  return res;
}
