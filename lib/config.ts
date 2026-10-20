import "server-only";
import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  ALLOWED_EMAIL: z.string().email(),
  OWNER_USER_ID: z.string().uuid().optional(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  GOOGLE_REDIRECT_URI: z.string().url(),
  TOKEN_ENCRYPTION_KEY: z.string().min(1),
  ANTHROPIC_API_KEY: z.string().min(1),
  ANTHROPIC_MODEL: z.string().default("claude-sonnet-5-5"),
  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM: z.string().default("Panel de Vida <onboarding@resend.dev>"),
  BRIEF_TO: z.string().email(),
  CRON_SECRET: z.string().min(16),
  APP_TIMEZONE: z.string().default("America/Lima"),
  PRIORITY_SENDERS: z.string().default(""),
  // Jornada usada para calcular el tiempo libre (hora local)
  DIA_INICIO: z.string().regex(/^\d{2}:\d{2}$/).default("06:00"),
  DIA_FIN: z.string().regex(/^\d{2}:\d{2}$/).default("22:00"),
});

export type Config = z.infer<typeof schema>;

let cached: Config | null = null;

// Se valida al primer uso (no al importar) para que `next build` funcione sin variables cargadas.
export function config(): Config {
  if (cached) return cached;
  const parsed = schema.safeParse(process.env);
  if (!parsed.success) {
    const faltan = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    throw new Error(`Variables de entorno inválidas o faltantes: ${faltan}`);
  }
  cached = parsed.data;
  return cached;
}

export function prioritySenders(): string[] {
  return config()
    .PRIORITY_SENDERS.split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedEmail(email: string | null | undefined): boolean {
  return !!email && email.toLowerCase() === config().ALLOWED_EMAIL.toLowerCase();
}
