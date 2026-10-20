import type { IntegracionVista } from "@/lib/dashboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const NOMBRES: Record<string, string> = { google: "Google (Calendar y Gmail)" };

export function Conexiones({ integraciones, tz }: { integraciones: IntegracionVista[]; tz: string }) {
  const lista = integraciones.length ? integraciones : [{ proveedor: "google", conectado: false, ultimaSincronizacion: null }];
  return (
    <ul className="divide-y">
      {lista.map((i) => (
        <li key={i.proveedor} className="flex flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
          <div>
            <p className="text-sm font-medium">{NOMBRES[i.proveedor] ?? i.proveedor}</p>
            <p className="text-xs text-muted-foreground">
              {i.ultimaSincronizacion
                ? `Última sincronización: ${new Intl.DateTimeFormat("es-PE", { timeZone: tz, dateStyle: "medium", timeStyle: "short" }).format(new Date(i.ultimaSincronizacion))}`
                : "Nunca sincronizado"}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={i.conectado ? "secondary" : "outline"}>{i.conectado ? "Conectado" : "Desconectado"}</Badge>
            <Button asChild size="sm" variant="outline">
              <a href="/api/google/connect">{i.conectado ? "Reconectar" : "Conectar"}</a>
            </Button>
          </div>
        </li>
      ))}
    </ul>
  );
}
