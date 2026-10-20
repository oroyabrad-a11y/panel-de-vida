"use client";
import { useState } from "react";
import { AlertTriangle, Clock, Video } from "lucide-react";
import type { DiaAgenda } from "@/lib/agenda";
import { formatDia, formatDuracion, formatHora } from "@/lib/time";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

type Item =
  | { tipo: "evento"; inicio: string; e: DiaAgenda["eventos"][number] }
  | { tipo: "hueco"; inicio: string; h: DiaAgenda["huecos"][number] };

export function Agenda({ dias, tz }: { dias: DiaAgenda[]; tz: string }) {
  const [sel, setSel] = useState(0);
  const dia = dias[sel];
  const conflictos = new Set(dia.conflictos);
  const pegados = new Set(dia.pegados);

  const items: Item[] = [
    ...dia.eventos.map((e) => ({ tipo: "evento" as const, inicio: e.inicio, e })),
    ...dia.huecos.map((h) => ({ tipo: "hueco" as const, inicio: h.inicio, h })),
  ].sort((a, b) => +new Date(a.inicio) - +new Date(b.inicio));

  return (
    <div className="space-y-3">
      <div className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" role="tablist">
        {dias.map((d, i) => (
          <button
            key={d.fecha}
            role="tab"
            aria-selected={i === sel}
            onClick={() => setSel(i)}
            className={cn(
              "shrink-0 rounded-md border px-2.5 py-1 text-xs capitalize",
              i === sel ? "bg-primary text-primary-foreground" : "hover:bg-muted",
            )}
          >
            {i === 0 ? "Hoy" : formatDia(d.fecha, tz).split(",")[0]}
            {d.conflictos.length > 0 && <span className="ml-1">•</span>}
          </button>
        ))}
      </div>

      <p className="text-xs capitalize text-muted-foreground">
        {formatDia(dia.fecha, tz)} · {dia.eventos.length} eventos · {formatDuracion(dia.minutosEventos)} ocupadas ·{" "}
        {formatDuracion(dia.minutosLibres)} libres
      </p>

      {dia.todoElDia.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {dia.todoElDia.map((e) => (
            <Badge key={e.id} variant="secondary">{e.titulo}</Badge>
          ))}
        </div>
      )}

      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nada agendado.</p>
      ) : (
        <ol className="relative space-y-2 border-l pl-4">
          {items.map((it) =>
            it.tipo === "hueco" ? (
              <li key={`h-${it.inicio}`} className="relative">
                <span className="absolute -left-[21px] top-2 size-2.5 rounded-full border bg-background" />
                <div className="rounded-md border border-dashed px-3 py-2 text-xs text-muted-foreground">
                  <Clock className="mr-1 inline size-3" />
                  Tiempo disponible · {formatHora(it.h.inicio, tz)} – {formatHora(it.h.fin, tz)} ({formatDuracion(it.h.minutos)})
                </div>
              </li>
            ) : (
              <li key={it.e.id} className="relative">
                <span className="absolute -left-[21px] top-3 size-2.5 rounded-full bg-foreground" />
                <div
                  className={cn(
                    "rounded-md border px-3 py-2",
                    conflictos.has(it.e.id) && "border-foreground border-2",
                  )}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs text-muted-foreground">
                        {formatHora(it.e.inicio, tz)} – {formatHora(it.e.fin, tz)} ·{" "}
                        {formatDuracion(Math.round((+new Date(it.e.fin) - +new Date(it.e.inicio)) / 60000))}
                      </p>
                      <p className="truncate text-sm font-medium">
                        {it.e.htmlLink ? (
                          <a href={it.e.htmlLink} target="_blank" rel="noreferrer" className="hover:underline">
                            {it.e.titulo}
                          </a>
                        ) : (
                          it.e.titulo
                        )}
                      </p>
                    </div>
                    {it.e.enlaceVideo && (
                      <a
                        href={it.e.enlaceVideo}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-xs hover:bg-muted"
                      >
                        <Video className="size-3" /> Unirse
                      </a>
                    )}
                  </div>
                  {(conflictos.has(it.e.id) || pegados.has(it.e.id)) && (
                    <p className="mt-1 flex items-center gap-1 text-xs font-medium">
                      <AlertTriangle className="size-3" />
                      {conflictos.has(it.e.id) ? "Se cruza con otro evento" : "Menos de 15 min con el evento contiguo"}
                    </p>
                  )}
                </div>
              </li>
            ),
          )}
        </ol>
      )}
    </div>
  );
}
