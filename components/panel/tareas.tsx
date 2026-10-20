"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";
import type { EstadoTarea, Prioridad, Task } from "@/lib/db";
import type { GruposTareas } from "@/lib/tareas";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NativeSelect } from "@/components/ui/select";
import { cn } from "@/lib/utils";

async function api(url: string, method: string, body?: unknown) {
  const res = await fetch(url, {
    method,
    headers: body ? { "Content-Type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error ?? `Error ${res.status}`);
  return res.status === 204 ? null : res.json();
}

// <input type="datetime-local"> trabaja en la hora del navegador; la convertimos a ISO con zona.
function aLocal(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
}
function deLocal(v: string) {
  return v ? new Date(v).toISOString() : null;
}

function Fila({ t, tz, onDone }: { t: Task; tz: string; onDone: () => void }) {
  const [editando, setEditando] = useState(false);
  const [titulo, setTitulo] = useState(t.titulo);
  const [fecha, setFecha] = useState(aLocal(t.fecha_limite));
  const [prioridad, setPrioridad] = useState<Prioridad>(t.prioridad);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = (fn: () => Promise<unknown>) =>
    start(async () => {
      try {
        setError(null);
        await fn();
        onDone();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Error");
      }
    });

  if (editando) {
    return (
      <li className="space-y-2 rounded-md border p-2">
        <Input value={titulo} onChange={(e) => setTitulo(e.target.value)} aria-label="Título" />
        <div className="flex flex-wrap gap-2">
          <Input type="datetime-local" value={fecha} onChange={(e) => setFecha(e.target.value)} className="w-auto" aria-label="Fecha límite" />
          <NativeSelect value={prioridad} onChange={(e) => setPrioridad(e.target.value as Prioridad)} aria-label="Prioridad">
            <option value="alta">Alta</option>
            <option value="media">Media</option>
            <option value="baja">Baja</option>
          </NativeSelect>
          <Button
            size="sm"
            disabled={pending}
            onClick={() =>
              run(async () => {
                await api(`/api/tareas/${t.id}`, "PATCH", { titulo, fecha_limite: deLocal(fecha), prioridad });
                setEditando(false);
              })
            }
          >
            Guardar
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setEditando(false)}>
            <X /> Cancelar
          </Button>
        </div>
        {error && <p className="text-xs text-muted-foreground">{error}</p>}
      </li>
    );
  }

  return (
    <li className={cn("flex items-center gap-2 rounded-md border px-2 py-1.5", pending && "opacity-50")}>
      <button
        aria-label="Marcar como hecha"
        className="flex size-5 shrink-0 items-center justify-center rounded border hover:bg-muted"
        onClick={() => run(() => api(`/api/tareas/${t.id}`, "PATCH", { estado: "hecha" }))}
      >
        <Check className="size-3 opacity-0 hover:opacity-100" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm">{t.titulo}</p>
        <p className="text-xs text-muted-foreground">
          {t.fecha_limite
            ? new Intl.DateTimeFormat("es-PE", { timeZone: tz, weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }).format(new Date(t.fecha_limite))
            : "Sin fecha"}
          {t.proyecto ? ` · ${t.proyecto}` : ""}
        </p>
        {error && <p className="text-xs text-muted-foreground">{error}</p>}
      </div>
      <Badge variant={t.prioridad === "alta" ? "default" : "outline"} className="hidden sm:inline-flex">
        {t.prioridad}
      </Badge>
      <NativeSelect
        value={t.estado}
        aria-label="Estado"
        className="h-7 w-[7.5rem] text-xs"
        onChange={(e) => run(() => api(`/api/tareas/${t.id}`, "PATCH", { estado: e.target.value as EstadoTarea }))}
      >
        <option value="pendiente">Pendiente</option>
        <option value="en_progreso">En progreso</option>
        <option value="hecha">Hecha</option>
      </NativeSelect>
      <Button size="icon" variant="ghost" className="size-7" aria-label="Editar" onClick={() => setEditando(true)}>
        <Pencil />
      </Button>
      <Button
        size="icon"
        variant="ghost"
        className="size-7"
        aria-label="Borrar"
        onClick={() => confirm("¿Borrar esta tarea?") && run(() => api(`/api/tareas/${t.id}`, "DELETE"))}
      >
        <Trash2 />
      </Button>
    </li>
  );
}

function Grupo({ titulo, tareas, tz, onDone }: { titulo: string; tareas: Task[]; tz: string; onDone: () => void }) {
  if (!tareas.length) return null;
  return (
    <div>
      <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
        {titulo} ({tareas.length})
      </h3>
      <ul className="space-y-1.5">
        {tareas.map((t) => (
          <Fila key={t.id} t={t} tz={tz} onDone={onDone} />
        ))}
      </ul>
    </div>
  );
}

export function Tareas({ grupos, tz }: { grupos: GruposTareas; tz: string }) {
  const router = useRouter();
  const [texto, setTexto] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const refrescar = () => router.refresh();
  const vacio = !grupos.vencidas.length && !grupos.hoy.length && !grupos.proximas.length && !grupos.sinFecha.length;

  return (
    <div className="space-y-4">
      <form
        className="flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (!texto.trim()) return;
          start(async () => {
            try {
              setError(null);
              await api("/api/tareas/parse", "POST", { texto });
              setTexto("");
              refrescar();
            } catch (err) {
              setError(err instanceof Error ? err.message : "Error");
            }
          });
        }}
      >
        <Input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder='Ej. "pagar luz el viernes"'
          aria-label="Nueva tarea"
          disabled={pending}
        />
        <Button type="submit" disabled={pending}>
          <Plus /> {pending ? "Creando…" : "Agregar"}
        </Button>
      </form>
      {error && <p className="text-xs text-muted-foreground">{error}</p>}

      {vacio ? (
        <p className="text-sm text-muted-foreground">No tienes tareas pendientes.</p>
      ) : (
        <>
          <Grupo titulo="Vencidas" tareas={grupos.vencidas} tz={tz} onDone={refrescar} />
          <Grupo titulo="Hoy" tareas={grupos.hoy} tz={tz} onDone={refrescar} />
          <Grupo titulo="Próximos 3 días" tareas={grupos.proximas} tz={tz} onDone={refrescar} />
          <Grupo titulo="Sin fecha" tareas={grupos.sinFecha} tz={tz} onDone={refrescar} />
        </>
      )}
    </div>
  );
}
