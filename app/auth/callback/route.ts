import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  if (!code) return NextResponse.redirect(new URL("/login?error=sin_codigo", origin));

  const supabase = await createClient();
  const { data, error } = await supabase.auth.exchangeCodeForSession(code);
  if (error || !data.user) return NextResponse.redirect(new URL("/login?error=auth", origin));

  const allowed = process.env.ALLOWED_EMAIL?.toLowerCase();
  if (data.user.email?.toLowerCase() !== allowed) {
    await supabase.auth.signOut();
    return NextResponse.redirect(new URL("/acceso-denegado", origin));
  }
  return NextResponse.redirect(new URL("/", origin));
}
