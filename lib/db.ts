import type { SupabaseClient } from "@supabase/supabase-js";

// Cliente de Supabase: el de sesión (respeta RLS) o el admin (cron). Siempre se filtra por userId.
export type Db = SupabaseClient;

export type Prioridad = "alta" | "media" | "baja";
export type EstadoTarea = "pendiente" | "en_progreso" | "hecha";
export type CategoriaCorreo = "responder_hoy" | "esperando_respuesta" | "informativo";

export interface Task {
  id: string;
  user_id: string;
  titulo: string;
  descripcion: string | null;
  fecha_limite: string | null;
  prioridad: Prioridad;
  estado: EstadoTarea;
  proyecto: string | null;
  created_at: string;
}

export interface Integration {
  id: string;
  user_id: string;
  proveedor: string;
  refresh_token_cifrado: string | null;
  ultima_sincronizacion: string | null;
}
