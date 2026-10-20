import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/supabase/server";
import { cargarTodo } from "@/lib/dashboard";

export async function GET() {
  const s = await getSessionUser();
  if (!s) return NextResponse.json({ error: "no autenticado" }, { status: 401 });
  const todo = await cargarTodo(s.supabase, s.user.id);
  return NextResponse.json({ alertas: todo.alertas });
}
