"use client";
import { useState, useTransition } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EnviarResumen() {
  const [msg, setMsg] = useState<string | null>(null);
  const [pending, start] = useTransition();
  return (
    <div className="flex items-center gap-2">
      {msg && <span className="hidden text-xs text-muted-foreground sm:inline">{msg}</span>}
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        title={msg ?? undefined}
        onClick={() =>
          start(async () => {
            setMsg(null);
            const res = await fetch("/api/brief/send-now", { method: "POST" });
            const j = await res.json().catch(() => ({}));
            setMsg(res.ok ? "Resumen enviado" : (j.error ?? "No se pudo enviar"));
          })
        }
      >
        <Send />
        <span className="sm:hidden">{pending ? "…" : "Resumen"}</span>
        <span className="hidden sm:inline">{pending ? "Enviando…" : "Enviar resumen ahora"}</span>
      </Button>
    </div>
  );
}
