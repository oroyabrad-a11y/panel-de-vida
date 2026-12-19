import { Activity, AlertTriangle, Camera, Dumbbell, ExternalLink, Hand, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ACTIVACION,
  APP_COMIDAS_URL,
  CALAMBRES,
  MOVILIDAD,
  PREHAB,
  PIE,
  PREHAB_REGLAS,
  PRUEBA_CADERA,
  COMIDAS,
  ESTRUCTURA_SESION,
  MUNECA,
  NUTRICION,
  RODILLA,
  RUTINA_DIARIA,
  TOTAL_COMIDAS,
  perfil,
  type SaludHoy,
} from "@/lib/salud";

const nf = (n: number) => n.toLocaleString("es-PE");

export function Salud({ hoy }: { hoy: SaludHoy }) {
  const s = hoy.sesion;
  return (
    <div className="space-y-4 text-sm">
      <div className="flex flex-wrap gap-2">
        <Badge>{perfil.pesoInicialKg} → {perfil.metaKg} kg</Badge>
        <Badge>{perfil.kcal} kcal</Badge>
        <Badge>Proteína {perfil.proteina} g</Badge>
        <Badge>Agua {perfil.agua}</Badge>
        <Badge>Dormir {perfil.sueno}</Badge>
      </div>

      <div className="space-y-1">
        <p className="flex items-center gap-2 font-medium">
          <Dumbbell className="size-4" aria-hidden />
          {hoy.gym ? `Gym 9:00 · ${s.nombre}` : s.nombre}
        </p>
        {hoy.rodilla && (
          <div className="rounded-md border border-amber-500/60 p-2">
            <p className="flex items-center gap-2 font-medium">
              <AlertTriangle className="size-4 text-amber-600" aria-hidden />
              Rodilla izquierda
            </p>
            <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
              {RODILLA.map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        )}
        {s.ejercicios.length > 0 && (
          <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
            {s.ejercicios.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        {s.notas?.map((n) => (
          <p key={n} className="text-muted-foreground">{n}</p>
        ))}
        {s.metas && (
          <div className="rounded-md border p-2">
            <p className="font-medium">Metas de carga (de tu última sesión)</p>
            <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
              {s.metas.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}
        {hoy.gym && (
          <>
            <p className="text-xs text-muted-foreground">{ESTRUCTURA_SESION.join(" → ")}</p>
            <p className="text-xs text-muted-foreground">Movilidad: {MOVILIDAD.join(" · ")}</p>
            <p className="flex items-start gap-2 text-xs text-muted-foreground">
              <Hand className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              Muñeca izquierda: {MUNECA.join(" · ")}
            </p>
          </>
        )}
      </div>

      {hoy.diaSemana === 0 && (
        <div className="rounded-md border p-2">
          <p className="font-medium">
            Prueba de cadera ({PRUEBA_CADERA.inicio.split("-").reverse().slice(0, 2).join("/")} al{" "}
            {PRUEBA_CADERA.revision.split("-").reverse().slice(0, 2).join("/")})
          </p>
          <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
            {PRUEBA_CADERA.anotar.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">{PRUEBA_CADERA.regla}</p>
        </div>
      )}

      {hoy.prehab && (
        <div className="space-y-1">
          <p className="flex items-center gap-2 font-medium">
            <Activity className="size-4" aria-hidden />
            {hoy.prehab === "casa" ? "Rodilla y cadera · en casa desde las 15:00 (15–20 min)" : "Activación de rodilla y cadera · antes de pierna (5 min)"}
          </p>
          {hoy.prehab === "casa" ? (
            PREHAB.map((b) => (
              <div key={b.bloque}>
                <p className="text-foreground">{b.bloque}</p>
                <ul className="list-disc space-y-0.5 pl-5 text-muted-foreground">
                  {b.ejercicios.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </div>
            ))
          ) : (
            <p className="text-muted-foreground">{ACTIVACION.join(" · ")}</p>
          )}
          <p className="text-xs text-muted-foreground">{PREHAB_REGLAS.join(" · ")}</p>
          {!hoy.gym && <p className="text-xs text-muted-foreground">Movilidad (8 min): {MOVILIDAD.join(" · ")}</p>}
        </div>
      )}

      <div className="space-y-1">
        <p className="flex items-center gap-2 font-medium">
          <Utensils className="size-4" aria-hidden />
          Comidas de hoy
        </p>
        <div className="grid grid-cols-[auto_1fr_auto] gap-x-3 gap-y-1 text-muted-foreground">
          {COMIDAS.map((c) => (
            <div key={c.hora} className="contents">
              <span className="tabular-nums text-foreground">{c.hora}</span>
              <span>{c.que}</span>
              <span className="text-right tabular-nums">{c.kcal} kcal · P {c.proteina}</span>
            </div>
          ))}
          <span />
          <span className="font-medium text-foreground">Total</span>
          <span className="text-right font-medium tabular-nums text-foreground">
            {nf(TOTAL_COMIDAS.kcal)} kcal · P {TOTAL_COMIDAS.proteina}
          </span>
        </div>
        <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
          {NUTRICION.map((n) => (
            <li key={n}>{n}</li>
          ))}
        </ul>
        {hoy.mealPrep && <p className="font-medium">{hoy.mealPrep}</p>}
      </div>

      <div className="space-y-1">
        <p className="font-medium">Pie y tobillo izquierdo</p>
        <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
          {PIE.map((x) => (
            <li key={x}>{x}</li>
          ))}
        </ul>
      </div>

      <div className="space-y-1">
        <p className="font-medium">Si te dan calambres (conejos)</p>
        <ul className="list-disc space-y-0.5 pl-5 text-xs text-muted-foreground">
          {CALAMBRES.map((c) => (
            <li key={c}>{c}</li>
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
