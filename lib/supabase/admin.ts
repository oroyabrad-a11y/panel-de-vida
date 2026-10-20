import "server-only";
import { createClient } from "@supabase/supabase-js";
import { config } from "@/lib/config";

// Service role: salta RLS. Solo para el cron, que no tiene sesión de usuario.
// Toda consulta hecha con este cliente debe filtrar por user_id explícitamente.
export function createAdminClient() {
  const c = config();
  return createClient(c.NEXT_PUBLIC_SUPABASE_URL, c.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
