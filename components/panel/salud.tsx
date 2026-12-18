import { Camera, Dumbbell, ExternalLink, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { APP_COMIDAS_URL, COMIDAS_MACROS, FIJOS, MACROS, NUTRICION, RUTINA_DIARIA, perfil, type SaludHoy } from "@/lib/salud";

export function Salud({ hoy }: { hoy: SaludHoy }) {
  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap gap-2">
        <Badge>{perfil.kcal} kcal</Badge>
        <Badge>P {MACROS.proteina} g</Badge>
        <Badge>C {MACROS.carbos} g</Badge>
        <Badge>G {MACROS.grasa} g</Badge>
        <Badge>Agua {perfil.agua}</Badge>
        <Badge>Dormir {perfil.sueno.split(",")[0]}</Badge>
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-2 font-medium">
          <Dumbbell className="size-4" aria-hidden />
          {hoy.gimnasio ? `Gimnasio · ${hoy.gimnasio.dia} (${hoy.gimnasio.foco})` : hoy.actividad}
        </p>
        {hoy.gimnasio && (
          <>
            <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
              {hoy.gimnasio.ejercicios.map((e) => (
                <li key={e}>{e}</li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground">{hoy.actividad}.</p>
          </>
        )}
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-2 font-medium">
          <Utensils className="size-4" aria-hidden />
          Comidas de hoy
        </p>
        <ul className="space-y-1 text-muted-foreground">
          <li><span className="text-foreground">Desayuno:</span> {FIJOS.desayuno}</li>
          <li><span className="text-foreground">Media mañana:</span> {FIJOS.mediaManana}</li>
          <li><span className="text-foreground">Almuerzo:</span> {hoy.almuerzo}</li>
          {hoy.gimnasio && <li><span className="text-foreground">Antes del gimnasio:</span> {FIJOS.preEntreno}</li>}
          <li><span className="text-foreground">Tarde:</span> {FIJOS.tarde}</li>
          <li><span className="text-foreground">Cena:</span> {hoy.cena}</li>
        </ul>
        <p className="text-xs text-muted-foreground">{FIJOS.porciones}</p>
        {hoy.mealPrep && <p className="font-medium">{hoy.mealPrep}</p>}
      </div>

      <div className="space-y-1">
        <p className="font-medium">Nutrición</p>
        <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 text-muted-foreground">
          {COMIDAS_MACROS.map((c) => (
            <div key={c.comida} className="contents">
              <span>{c.comida}</span>
              <span className="text-right tabular-nums">{c.kcal} kcal</span>
              <span className="text-right tabular-nums">P {c.proteina} g</span>
            </div>
          ))}
        </div>
        <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
          {NUTRICION.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
      </div>

      <div className="space-y-1">
        <p className="font-medium">Rutina diaria</p>
        <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
          {RUTINA_DIARIA.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="flex items-center gap-2 text-muted-foreground">
          <Camera className="size-4" aria-hidden />
          Registra lo que comes (con foto e IA) en tu app de comidas.
        </span>
        <Button asChild size="sm" variant="outline">
          <a href={APP_COMIDAS_URL} target="_blank" rel="noreferrer">
            Abrir app <ExternalLink className="size-3.5" aria-hidden />
          </a>
        </Button>
      </div>
    </div>
  );
}
