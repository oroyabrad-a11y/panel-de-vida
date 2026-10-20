import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { cargarTareas, TareaInput } from "@/lib/tareas";

export async function GET() {
  const s = await getSessionUser();
  if (!s) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
  return NextResponse.json(await cargarTareas(s.supabase, s.user.id));
}

export async function POST(request: NextRequest) {
  const s = await getSessionUser();
  if (!s) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
  const parsed = TareaInput.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "datos inválidos" }, { status: 400 });
  const { data, error } = await s.supabase
    .from("tasks")
    .insert({ ...parsed.data, user_id: s.user.id })
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
