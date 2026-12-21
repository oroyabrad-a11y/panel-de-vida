import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

const PUBLIC_PATHS = ["/login", "/acceso-denegado", "/auth/callback", "/api/cron/"];

// La app "Mi Plan" es pública (la usan varios perfiles); su API de fotos pide su propio código.
const OPEN_PATHS = ["/mi-plan", "/api/foto"];

export async function middleware(request: NextRequest) {
  if (OPEN_PATHS.some((p) => request.nextUrl.pathname === p || request.nextUrl.pathname.startsWith(p + "/"))) {
    return NextResponse.next();
  }
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          list.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const { data } = await supabase.auth.getUser();
  const user = data.user;
  const path = request.nextUrl.pathname;

  if (PUBLIC_PATHS.some((p) => path.startsWith(p))) return response;

  if (!user) {
    if (path.startsWith("/api/")) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
    return NextResponse.redirect(new URL("/login", request.url));
  }

  const allowed = process.env.ALLOWED_EMAIL?.toLowerCase();
  if (!allowed || user.email?.toLowerCase() !== allowed) {
    if (path.startsWith("/api/")) return NextResponse.json({ error: "acceso denegado" }, { status: 403 });
    return NextResponse.redirect(new URL("/acceso-denegado", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico)$).*)"],
};
