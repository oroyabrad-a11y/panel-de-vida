import { NextResponse, type NextRequest } from "next/server";
import { exchangeCodeAndStore } from "@/lib/google/oauth";
import { getSessionUser } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const session = await getSessionUser();
  if (!session) return NextResponse.redirect(new URL("/login", origin));

  const state = searchParams.get("state");
  const expected = request.cookies.get("g_oauth_state")?.value;
  const code = searchParams.get("code");
  const back = (msg: string) => {
    const res = NextResponse.redirect(new URL(`/?google=${encodeURIComponent(msg)}`, origin));
    res.cookies.delete("g_oauth_state");
    return res;
  };

  if (searchParams.get("error")) return back("cancelado");
  if (!code || !state || state !== expected) return back("estado_invalido");

  try {
    await exchangeCodeAndStore(session.supabase, session.user.id, code);
    return back("conectado");
  } catch (e) {
    console.error("google callback", e);
    return back(e instanceof Error ? e.message : "error");
  }
}
