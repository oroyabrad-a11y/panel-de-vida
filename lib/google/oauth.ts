import "server-only";
import { config } from "@/lib/config";
import { decrypt, encrypt } from "@/lib/crypto";
import type { Db } from "@/lib/db";

export const GOOGLE_SCOPES = [
  "https://www.googleapis.com/auth/calendar.readonly",
  "https://www.googleapis.com/auth/gmail.readonly",
];

const PROVEEDOR = "google";

export class GoogleNotConnectedError extends Error {
  constructor(msg = "Google no está conectado o el permiso venció") {
    super(msg);
    this.name = "GoogleNotConnectedError";
  }
}

export function buildAuthUrl(state: string): string {
  const c = config();
  const params = new URLSearchParams({
    client_id: c.GOOGLE_CLIENT_ID,
    redirect_uri: c.GOOGLE_REDIRECT_URI,
    response_type: "code",
    scope: GOOGLE_SCOPES.join(" "),
    access_type: "offline", // pide refresh token
    prompt: "consent", // fuerza que Google lo vuelva a entregar al reconectar
    include_granted_scopes: "true",
    login_hint: c.ALLOWED_EMAIL,
    state,
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

interface TokenResponse {
  access_token: string;
  expires_in: number;
  refresh_token?: string;
  scope?: string;
  error?: string;
  error_description?: string;
}

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const c = config();
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ client_id: c.GOOGLE_CLIENT_ID, client_secret: c.GOOGLE_CLIENT_SECRET, ...body }),
    cache: "no-store",
  });
  const json = (await res.json()) as TokenResponse;
  if (!res.ok) {
    if (json.error === "invalid_grant") throw new GoogleNotConnectedError();
    throw new Error(`Google token: ${json.error ?? res.status} ${json.error_description ?? ""}`.trim());
  }
  return json;
}

export async function exchangeCodeAndStore(db: Db, userId: string, code: string): Promise<void> {
  const c = config();
  const tokens = await tokenRequest({ code, grant_type: "authorization_code", redirect_uri: c.GOOGLE_REDIRECT_URI });
  if (!tokens.refresh_token) throw new Error("Google no devolvió refresh token. Quita el acceso en myaccount.google.com y reconecta.");
  const granted = tokens.scope?.split(" ") ?? [];
  const faltan = GOOGLE_SCOPES.filter((s) => !granted.includes(s));
  if (faltan.length) throw new Error(`Faltan permisos: ${faltan.join(", ")}. Marca todas las casillas al conectar.`);

  const { error } = await db.from("integrations").upsert(
    {
      user_id: userId,
      proveedor: PROVEEDOR,
      refresh_token_cifrado: encrypt(tokens.refresh_token),
      ultima_sincronizacion: new Date().toISOString(),
    },
    { onConflict: "user_id,proveedor" },
  );
  if (error) throw new Error(`No se pudo guardar la integración: ${error.message}`);
  accessCache.delete(userId);
}

// Caché en memoria del access token por instancia; se renueva 60 s antes de vencer.
const accessCache = new Map<string, { token: string; exp: number }>();

export async function getAccessToken(db: Db, userId: string): Promise<string> {
  const hit = accessCache.get(userId);
  if (hit && hit.exp - 60_000 > Date.now()) return hit.token;

  const { data, error } = await db
    .from("integrations")
    .select("refresh_token_cifrado")
    .eq("user_id", userId)
    .eq("proveedor", PROVEEDOR)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!data?.refresh_token_cifrado) throw new GoogleNotConnectedError();

  try {
    const t = await tokenRequest({ refresh_token: decrypt(data.refresh_token_cifrado), grant_type: "refresh_token" });
    accessCache.set(userId, { token: t.access_token, exp: Date.now() + t.expires_in * 1000 });
    return t.access_token;
  } catch (e) {
    if (e instanceof GoogleNotConnectedError) {
      // El refresh token ya no sirve (revocado o vencido en modo Testing): se marca para reconectar.
      await db.from("integrations").update({ refresh_token_cifrado: null }).eq("user_id", userId).eq("proveedor", PROVEEDOR);
    }
    throw e;
  }
}

export async function markSynced(db: Db, userId: string) {
  await db
    .from("integrations")
    .update({ ultima_sincronizacion: new Date().toISOString() })
    .eq("user_id", userId)
    .eq("proveedor", PROVEEDOR);
}

// GET autenticado a una API de Google (solo lectura). Un reintento si el token caducó en el camino.
export async function googleGet<T>(db: Db, userId: string, url: string): Promise<T> {
  for (let intento = 0; intento < 2; intento++) {
    const token = await getAccessToken(db, userId);
    const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" });
    if (res.status === 401 && intento === 0) {
      accessCache.delete(userId);
      continue;
    }
    if (!res.ok) throw new Error(`Google API ${res.status}: ${(await res.text()).slice(0, 200)}`);
    return (await res.json()) as T;
  }
  throw new GoogleNotConnectedError();
}
