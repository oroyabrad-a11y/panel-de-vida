import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { getSessionUser } from "@/lib/supabase/server";
import { interpretarTarea } from "@/lib/tareas";

// Crea una tarea a partir de una frase en lenguaje natural.
export async function POST(request: NextRequest) {
  const s = await getSessionUser();
  if (!s) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
  const body = z.object({ texto: z.string().trim().min(1).max(500) }).safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "escribe la tarea" }, { status: 400 });

  try {
    const tarea = await interpretarTarea(body.data.texto);
    const { data, error } = await s.supabase
      .from("tasks")
      .insert({ ...tarea, user_id: s.user.id })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return NextResponse.json(data, { status: 201 });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "error" }, { status: 500 });
  }
}
