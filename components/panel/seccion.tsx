import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { Seccion } from "@/lib/dashboard";

export function SeccionCard({
  titulo,
  accion,
  children,
}: {
  titulo: string;
  accion?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{titulo}</CardTitle>
        {accion}
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

export function EstadoError({ s }: { s: Extract<Seccion<unknown>, { ok: false }> }) {
  if (s.noConectado) {
    return (
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted-foreground">
        <span>Conecta tu cuenta de Google para ver esto.</span>
        <Button asChild size="sm" variant="outline">
          <a href="/api/google/connect">Conectar Google</a>
        </Button>
      </div>
    );
  }
  return <p className="text-sm text-muted-foreground">No se pudo cargar: {s.error}</p>;
}
