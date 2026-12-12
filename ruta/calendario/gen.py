import calendar, html
Y, M = 2026, 12
fases = {  # dia: (codigo, etiqueta)
}
for d in range(10, 17): fases[d] = ("s1", "S1 · FCF Alicorp")
for d in range(17, 24): fases[d] = ("s2", "S2 · EV y múltiplos")
for d in range(24, 31): fases[d] = ("s3", "S3 · DCF básico")
fases[31] = ("s4", "S4 · Duración y convexidad")
notas = {10: "Día 1 · Alicorp 1T26", 11: "Día 2 · D&A y EBITDA", 12: "FCFF 1T26",
         16: "Cierre S1", 23: "Cierre S2", 30: "Cierre S3", 31: "Inicia S4"}
cal = calendar.Calendar(firstweekday=0)
semanas = cal.monthdayscalendar(Y, M)
cells = []
for sem in semanas:
    for d in sem:
        if d == 0:
            cells.append('<div class="c vacia"></div>'); continue
        if d < 10:
            cells.append(f'<div class="c antes"><span class="n">{d}</span></div>'); continue
        cod, et = fases[d]
        nota = f'<div class="nota">{html.escape(notas[d])}</div>' if d in notas else ''
        cells.append(f'''<div class="c {cod}"><div class="banda"></div>
<div class="top"><span class="n">{d}</span><span class="fase">{et.split(" · ")[0]}</span></div>{nota}
<div class="checks"><span>☐ 25 min</span><span>☐ Bitácora</span><span>☐ Lectura</span></div></div>''')
html_out = f'''<!DOCTYPE html><html lang="es"><head><meta charset="utf-8">
<title>Diciembre 2026 · La ruta del inversionista</title>
<style>
@page {{ size: A4 landscape; margin: 9mm; }}
* {{ box-sizing: border-box; margin: 0; padding: 0; }}
body {{ font-family: "Helvetica Neue", Arial, sans-serif; color: #1c2430; width: 279mm; height: 192mm;
  display: flex; flex-direction: column; gap: 3mm; }}
header {{ display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 2px solid #1c2430; padding-bottom: 2mm; }}
h1 {{ font-size: 22pt; letter-spacing: -0.5px; }}
h1 small {{ font-size: 11pt; font-weight: 500; color: #5b6573; margin-left: 3mm; }}
.lema {{ font-size: 10pt; text-align: right; color: #5b6573; }}
.lema b {{ color: #1c2430; font-size: 12pt; display: block; }}
.dias {{ display: grid; grid-template-columns: repeat(7, 1fr); gap: 1.5mm; font-size: 8pt; font-weight: 700;
  text-transform: uppercase; letter-spacing: 1px; color: #5b6573; text-align: center; }}
.grid {{ flex: 1; display: grid; grid-template-columns: repeat(7, 1fr); grid-auto-rows: 1fr; gap: 1.5mm; }}
.c {{ position: relative; border: 1px solid #c9d0d9; border-radius: 2mm; padding: 2.2mm 2mm 1.5mm; overflow: hidden;
  display: flex; flex-direction: column; }}
.vacia {{ border: none; }}
.antes {{ background: #f4f5f7; border-style: dashed; }}
.antes .n {{ color: #b3bac4; }}
.banda {{ position: absolute; left: 0; right: 0; top: 0; height: 1.6mm; }}
.s1 .banda {{ background: #2f6fb3; }} .s2 .banda {{ background: #2e9e6b; }}
.s3 .banda {{ background: #c98a1b; }} .s4 .banda {{ background: #8a4fb5; }}
.top {{ display: flex; justify-content: space-between; align-items: baseline; }}
.n {{ font-size: 15pt; font-weight: 700; }}
.fase {{ font-size: 7pt; font-weight: 700; color: #5b6573; }}
.nota {{ font-size: 7pt; margin-top: 0.8mm; color: #1c2430; font-style: italic; }}
.checks {{ margin-top: auto; display: flex; flex-direction: column; gap: 0.3mm; font-size: 6.6pt; color: #5b6573; }}
footer {{ display: grid; grid-template-columns: 1.15fr 1fr 0.75fr; gap: 4mm; font-size: 7.6pt; line-height: 1.35; }}
footer h3 {{ font-size: 8pt; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 1mm; }}
.leyenda span {{ display: inline-flex; align-items: center; gap: 1.2mm; margin-right: 3mm; white-space: nowrap; }}
.leyenda i {{ width: 3mm; height: 3mm; border-radius: 0.6mm; display: inline-block; }}
ol {{ padding-left: 4mm; columns: 2; column-gap: 4mm; }}
.racha {{ border: 1.5px solid #1c2430; border-radius: 2mm; padding: 2mm; display: flex; flex-direction: column; gap: 1.8mm; }}
.racha div {{ display: flex; justify-content: space-between; font-weight: 700; }}
.racha div span:last-child {{ border-bottom: 1px solid #1c2430; width: 14mm; }}
.frase {{ margin-top: 1.2mm; color: #5b6573; }}
</style></head><body>
<header>
  <h1>Diciembre 2026 <small>La ruta del inversionista · Lima → Sudamérica</small></h1>
  <div class="lema"><b>Nunca fallar dos días seguidos.</b>Una X grande cuando cumplas tus 25 minutos de estudio técnico.</div>
</header>
<div class="dias"><div>Lun</div><div>Mar</div><div>Mié</div><div>Jue</div><div>Vie</div><div>Sáb</div><div>Dom</div></div>
<div class="grid">{"".join(cells)}</div>
<footer>
  <div>
    <h3>Mis reglas</h3>
    <ol>
      <li>Empezar con 10 minutos.</li>
      <li>Celular fuera del cuarto.</li>
      <li>Bloques de 25 min.</li>
      <li>Hora fija: 8:00 p. m.</li>
      <li>Un proyecto a la vez, con "terminado".</li>
      <li>Nunca fallar dos días seguidos.</li>
      <li>Ante las ganas de dejarlo: "ok, te escucho" y sigo.</li>
    </ol>
  </div>
  <div>
    <h3>Plan de 4 semanas</h3>
    <div class="leyenda">
      <span><i style="background:#2f6fb3"></i>S1 FCF de Alicorp</span>
      <span><i style="background:#2e9e6b"></i>S2 EV y múltiplos</span><br>
      <span><i style="background:#c98a1b"></i>S3 DCF básico</span>
      <span><i style="background:#8a4fb5"></i>S4 Duración y convexidad</span>
    </div>
    <div class="frase">"Dolor + reflexión = progreso." · Ray Dalio<br>Cada noche: una línea en la bitácora de errores.</div>
  </div>
  <div class="racha">
    <div><span>Racha actual</span><span></span></div>
    <div><span>Mejor racha</span><span></span></div>
    <div><span>X del mes</span><span></span></div>
  </div>
</footer>
</body></html>'''
open(__file__.replace("gen.py", "calendario-diciembre-2026.html"), "w").write(html_out)
