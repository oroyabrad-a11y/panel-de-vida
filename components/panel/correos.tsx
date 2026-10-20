import { ExternalLink } from "lucide-react";
import type { Correos as CorreosData, CorreoClasificado } from "@/lib/correos";
import { Badge } from "@/components/ui/badge";

function nombre(remitente: string) {
  return remitente.replace(/<[^>]+>/, "").replace(/"/g, "").trim() || remitente;
}

function Tarjeta({ c, tz }: { c: CorreoClasificado; tz: string }) {
  return (
    <li>
      <a href={c.enlace} target="_blank" rel="noreferrer" className="block rounded-md border px-3 py-2 hover:bg-muted">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-xs text-muted-foreground">
            {nombre(c.remitente)} ·{" "}
            {new Intl.DateTimeFormat("es-PE", { timeZone: tz, day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(c.fecha))}
          </p>
          <ExternalLink className="size-3 shrink-0 text-muted-foreground" />
        </div>
        <p className="truncate text-sm font-medium">{c.asunto}</p>
        <p className="text-xs text-muted-foreground">{c.resumen}</p>
        <div className="mt-1 flex flex-wrap gap-1">
          {c.prioritario && <Badge variant="secondary">Prioritario</Badge>}
          {c.fechaLimite && (
            <Badge>
              Fecha:{" "}
              {new Intl.DateTimeFormat("es-PE", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(c.fechaLimite))}
            </Badge>
          )}
        </div>
      </a>
    </li>
  );
}

export function Correos({ data, tz }: { data: CorreosData; tz: string }) {
  return (
    <div className="space-y-4">
      <div>
        <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Responder hoy ({data.responderHoy.length})
        </h3>
        {data.responderHoy.length ? (
          <ul className="space-y-2">{data.responderHoy.map((c) => <Tarjeta key={c.threadId} c={c} tz={tz} />)}</ul>
        ) : (
          <p className="text-sm text-muted-foreground">Nada urgente por responder.</p>
        )}
      </div>
      {data.esperando.length > 0 && (
        <div>
          <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Esperando respuesta ({data.esperando.length})
          </h3>
          <ul className="space-y-2">{data.esperando.map((c) => <Tarjeta key={c.threadId} c={c} tz={tz} />)}</ul>
        </div>
      )}
      <p className="text-xs text-muted-foreground">{data.informativos} informativos (boletines y notificaciones).</p>
    </div>
  );
}
