import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";

// IA de fotos de la app "Mi Plan" (/mi-plan): estima cantidades, calorías y macros de un plato.
// Variables: APP_CODE (obligatoria: código que se pone en la app), ANTHROPIC_API_KEY, MODELO_IA (opcional).

export const runtime = "nodejs";
export const maxDuration = 60;

const Item = z.object({
  name: z.string().describe("Nombre corto del alimento en español, p. ej. 'Arroz blanco'"),
  grams: z.number().describe("Peso estimado en gramos de lo que se ve en el plato"),
  kcal: z.number(),
  protein: z.number().describe("Proteína en gramos"),
  carbs: z.number().describe("Carbohidratos en gramos"),
  fat: z.number().describe("Grasa en gramos"),
  fiber: z.number().describe("Fibra en gramos"),
  sugar: z.number().describe("Azúcares en gramos"),
  sodium_mg: z.number().describe("Sodio en miligramos"),
  confidence: z.enum(["alta", "media", "baja"]),
});
const Result = z.object({
  is_food: z.boolean().describe("false si la foto no muestra comida ni bebida"),
  dish: z.string().describe("Nombre del plato completo, p. ej. 'Lomo saltado'"),
  items: z.array(Item),
  notes: z.string().describe("Una o dos frases útiles: supuestos hechos (aceite, tamaño) o qué revisar"),
});

const SYSTEM = `Eres un nutricionista que estima la comida a partir de fotos para una app de registro de comidas usada en Perú.
Separa el plato en sus componentes (p. ej. arroz, lomo, papas fritas, cebolla y tomate) y estima el peso en gramos de cada uno según lo que se ve: tamaño del plato, cubiertos y profundidad. Usa porciones caseras peruanas como referencia.
Calcula los valores nutricionales para esa cantidad (no por 100 g), con tablas de composición conocidas (tabla peruana de composición de alimentos, USDA).
Cuenta el aceite de cocina cuando el alimento está frito o saltado: inclúyelo en el alimento o como un componente aparte.
Si la persona añade una nota (p. ej. "sin aceite", "300 g de pollo"), esa información manda sobre lo que ves.
Si no estás seguro, da tu mejor estimación y marca la confianza como "baja". Si la foto no muestra comida, devuelve is_food en false y la lista vacía.`;

const MAX_B64 = 5_000_000; // ~3.7 MB de imagen

// Límite simple por IP (por instancia): 15 fotos por minuto
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 1000) hits.clear();
  return arr.length > 15;
}

let client: Anthropic | null = null;

export async function POST(req: Request) {
  const code = process.env.APP_CODE;
  if (!code) return Response.json({ error: "Falta configurar el código de la IA (APP_CODE)." }, { status: 503 });
  if (req.headers.get("x-app-code") !== code) return Response.json({ error: "codigo" }, { status: 401 });

  const ip = (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "?";
  if (limited(ip)) return Response.json({ error: "Muchas fotos seguidas. Espera un minuto." }, { status: 429 });

  let body: { image?: string; type?: string; note?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: "Solicitud no válida" }, { status: 400 });
  }
  const image = typeof body.image === "string" ? body.image : "";
  const type = (["image/jpeg", "image/png", "image/webp"] as const).find((t) => t === body.type) ?? "image/jpeg";
  const note = typeof body.note === "string" ? body.note.slice(0, 300) : "";
  if (!image || image.length > MAX_B64 || !/^[A-Za-z0-9+/=]+$/.test(image.slice(0, 200))) {
    return Response.json({ error: "Foto no válida o muy grande" }, { status: 400 });
  }

  const model = process.env.MODELO_IA || "claude-opus-5-5";
  // Respaldo del lado del servidor si el modelo rechaza la solicitud (solo en modelos que lo admiten)
  const fb = /^claude-(opus-5-5|sonnet-5-5|opus-5|fable-5)/.test(model);
  client ??= new Anthropic();

  try {
    const msg = await client.beta.messages.parse({
      model,
      max_tokens: 8000,
      ...(fb ? { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" as const } : {}),
      output_config: { effort: "low", format: betaZodOutputFormat(Result) },
      system: SYSTEM,
      messages: [
        {
          role: "user",
          content: [
            { type: "image", source: { type: "base64", media_type: type, data: image } },
            { type: "text", text: note ? `Nota de la persona: ${note}` : "Estima lo que hay en este plato." },
          ],
        },
      ],
    });
    if (msg.stop_reason === "refusal") return Response.json({ error: "La IA no pudo analizar esta foto. Prueba con otra." }, { status: 422 });
    if (msg.stop_reason === "max_tokens" || !msg.parsed_output) {
      return Response.json({ error: "No se pudo leer la respuesta. Inténtalo otra vez." }, { status: 502 });
    }
    const r = msg.parsed_output;
    const items = r.items
      .filter((i) => i.grams > 0 && i.grams < 3000)
      .map((i) => ({
        ...i,
        kcal: Math.max(0, i.kcal),
        protein: Math.max(0, i.protein),
        carbs: Math.max(0, i.carbs),
        fat: Math.max(0, i.fat),
        fiber: Math.max(0, i.fiber),
        sugar: Math.max(0, i.sugar),
        sodium_mg: Math.max(0, i.sodium_mg),
      }));
    return Response.json({ is_food: r.is_food, dish: r.dish, items, notes: r.notes });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) return Response.json({ error: "Muchas fotos seguidas. Espera un minuto." }, { status: 429 });
    if (e instanceof Anthropic.APIError) {
      console.error("Anthropic", e.status, e.message);
      return Response.json({ error: "La IA no está disponible ahora (" + (e.status ?? "error") + ")." }, { status: 502 });
    }
    console.error(e);
    return Response.json({ error: "Error inesperado" }, { status: 500 });
  }
}
