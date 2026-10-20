import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";
import { config } from "@/lib/config";

let client: Anthropic | null = null;
function anthropic() {
  client ??= new Anthropic({ apiKey: config().ANTHROPIC_API_KEY });
  return client;
}

type Effort = "low" | "medium" | "high";

// Pide a Claude una respuesta JSON que cumple `schema` (structured outputs) y la devuelve ya validada.
export async function pedirJson<S extends z.ZodType>(opts: {
  schema: S;
  system: string;
  user: string;
  maxTokens?: number;
  effort?: Effort;
}): Promise<z.infer<S>> {
  const res = await anthropic().messages.parse({
    model: config().ANTHROPIC_MODEL,
    max_tokens: opts.maxTokens ?? 4000,
    system: opts.system,
    messages: [{ role: "user", content: opts.user }],
    output_config: { format: zodOutputFormat(opts.schema), effort: opts.effort ?? "low" },
  });
  if (res.stop_reason === "refusal") throw new Error("Claude no pudo procesar esta solicitud");
  if (res.stop_reason === "max_tokens") throw new Error("La respuesta de Claude se cortó (max_tokens)");
  if (res.parsed_output == null) throw new Error("Claude devolvió un JSON inválido");
  return res.parsed_output as z.infer<S>;
}

// Texto libre (markdown). Se usa para el resumen matutino.
export async function pedirTexto(opts: { system: string; user: string; maxTokens?: number; effort?: Effort }) {
  const res = await anthropic().messages.create({
    model: config().ANTHROPIC_MODEL,
    max_tokens: opts.maxTokens ?? 8000,
    system: opts.system,
    messages: [{ role: "user", content: opts.user }],
    output_config: { effort: opts.effort ?? "medium" },
  });
  if (res.stop_reason === "refusal") throw new Error("Claude no pudo redactar el resumen");
  const texto = res.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
  if (!texto) throw new Error("Claude devolvió un resumen vacío");
  return texto;
}
