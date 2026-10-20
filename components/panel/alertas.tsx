import { AlertTriangle } from "lucide-react";
import type { Alerta } from "@/lib/alertas";

export function Alertas({ alertas }: { alertas: Alerta[] }) {
  if (!alertas.length) return <p className="text-sm text-muted-foreground">Sin alertas. Todo cuadra.</p>;
  return (
    <ul className="space-y-2">
      {alertas.map((a, i) => (
        <li key={i} className="flex gap-2 text-sm">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          {a.enlace ? (
            <a href={a.enlace} target="_blank" rel="noreferrer" className="hover:underline">
              {a.texto}
            </a>
          ) : (
            <span>{a.texto}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
