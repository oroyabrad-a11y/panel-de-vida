import { NextResponse, type NextRequest } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { TareaInput } from "@/lib/tareas";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Ctx) {
  const s = await getSessionUser();
  if (!s) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
  const { id } = await params;
  const parsed = TareaInput.partial().safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "datos inválidos" }, { status: 400 });
  const { data, error } = await s.supabase
    .from("tasks")
    .update(parsed.data)
    .eq("id", id)
    .eq("user_id", s.user.id)
    .select()
    .maybeSingle();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "no existe" }, { status: 404 });
  return NextResponse.json(data);
}

export async function DELETE(_request: NextRequest, { params }: Ctx) {
  const s = await getSessionUser();
  if (!s) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
  const { id } = await params;
  const { error } = await s.supabase.from("tasks").delete().eq("id", id).eq("user_id", s.user.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return new NextResponse(null, { status: 204 });
}
