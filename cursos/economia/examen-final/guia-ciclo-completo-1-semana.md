# Economía de la Producción Competitiva: todo el ciclo en 1 semana

**Para:** EX1 Exposición (sem 15, 30 nov – 6 dic, 20%) y EB1 Final (sem 16, 7 – 13 dic, 30%, entra todo: semanas 1–15).
**Ritmo:** ~2 horas al día. 1 h de teoría y fórmulas, 1 h de ejercicios **a mano, sin mirar la solución**.

| Día | Fecha | Tema | Unidad |
|---|---|---|---|
| 1 | Lun 23 | Producción y maximización del beneficio | U1 |
| 2 | Mar 24 | Minimización de costos y curvas de costos | U1 |
| 3 | Mié 25 | Oferta de la empresa y de la industria | U2 |
| 4 | Jue 26 | Equilibrio, excedentes, impuestos y precios máximos | U3 |
| 5 | Vie 27 | Teoría del consumidor | U4 |
| 6 | Sáb 28 | Equilibrio general: intercambio y producción | U4 |
| 7 | Dom 29 | Simulacro de examen + repaso de errores | Todo |

---

## Día 1 · Producción y maximización del beneficio (Varian 19–20)

**Ideas clave**
- **Función de producción** q = f(L, K): lo máximo que se produce con L y K.
- **Corto plazo:** al menos un factor fijo (K̄). **Largo plazo:** todo variable.
- **Producto marginal** PMgL = ∂q/∂L: lo que aporta el último trabajador. Suele ser **decreciente**.
- **Isocuanta:** combinaciones de L y K que dan la misma q.
- **RTST** = PMgL / PMgK: cuánto K puedo quitar si agrego 1 L sin cambiar q (pendiente de la isocuanta).
- **Rendimientos a escala** (multiplica todos los factores por t > 1):
  - Crecientes: f(tL, tK) > t·f → produces **más** del doble.
  - Constantes: = t·f. Decrecientes: < t·f.
  - En Cobb-Douglas q = A·L^a·K^b: si a + b > 1 crecientes, = 1 constantes, < 1 decrecientes.

**Maximización del beneficio** π = P·f(L, K) − wL − rK
- Condición: **P·PMgL = w** y **P·PMgK = r** (valor del producto marginal = precio del factor).

**Ejercicio:** q = 10·L^0,5 (K fijo), P = 4, w = 5. ¿Cuántos trabajadores?
> PMgL = 5·L^−0,5. 4·5·L^−0,5 = 5 → L^0,5 = 4 → **L = 16**, q = 40, π = 160 − 80 = **80** (sin contar el costo fijo).

---

## Día 2 · Minimización de costos y curvas de costos (Varian 21–22, Pindyck 7)

**Minimizar costos:** producir q dada al menor costo.
- **Recta isocosto:** C = wL + rK, pendiente −w/r.
- Óptimo: **RTST = w/r** (isocuanta tangente a la isocosto). Es lo mismo que PMgL/w = PMgK/r.
- **Dualidad:** maximizar beneficios y minimizar costos llevan al mismo resultado.
- **Senda de expansión:** las combinaciones óptimas de L y K al crecer q.

**Curvas de costos**
| Curva | Fórmula | Forma |
|---|---|---|
| Costo total | CT = CF + CV | |
| Costo medio | CMe = CT/q | U |
| Costo variable medio | CVMe = CV/q | U |
| Costo marginal | CMg = dCT/dq | Corta al CMe y al CVMe **en su mínimo** |

- **Economías de escala:** CMe de largo plazo **baja** al crecer q (por repartir costos fijos, especializarse, comprar al por mayor). Llegan hasta la **escala mínima eficiente**.
- **Índice de economías de escala:** IEE = 1 − (CMg/CMe). Si > 0, hay economías de escala.
- **Economías de alcance:** es más barato producir dos productos juntos que por separado.
- **Curva de aprendizaje:** el costo baja con la **producción acumulada** (recuerda el ejemplo de los aviones de Wright: −20% de horas cada vez que se duplica la producción).

**Ejercicio:** q = L^0,5·K^0,5, w = 4, r = 16, q = 20. ¿L y K óptimos?
> RTST = K/L = w/r = 1/4 → L = 4K. 20 = (4K)^0,5·K^0,5 = 2K → **K = 10, L = 40**. Costo = 160 + 160 = **320**.

---

## Día 3 · Oferta de la empresa y de la industria (Varian 22–23)

**Competencia perfecta:** la empresa es precio aceptante.
- Produce donde **P = CMg** (con CMg creciente).
- **Corto plazo:** produce si **P ≥ mín CVMe**. Si P está entre mín CVMe y mín CMe, produce aunque pierda, porque pierde menos que el costo fijo.
- **Oferta de corto plazo** = tramo del CMg sobre el mín CVMe. La **función inversa de oferta** es P = CMg(q).
- **Excedente del productor:** EP = IT − CV = beneficio + CF.
- **Largo plazo:** libre entrada y salida → **beneficio = 0** → **P = mín CMe**.
- **Oferta de la industria a largo plazo:** horizontal si es de costos constantes; con pendiente positiva si es de costos crecientes.

**Ejercicio (tipo TB1, caso 2):** CT = q³/3 + 10q² + 100q − 48 (el −48 probablemente era +48; no cambia la oferta).
> CMg = (q + 10)², mín CVMe = 100 → oferta **q = √P − 10 para P ≥ 100**.
> P = 169 → q = 3; P = 256 → q = 6. El beneficio sube 396.

**Ejercicio:** C(y) = 2y² + 50, demanda Q = 600 − 10P. ¿Equilibrio de largo plazo?
> Mín CMe: 2 = 50/y² → y = 5, CMe = 20 → **P = 20**, Q = 400, **80 empresas**.

---

## Día 4 · Equilibrio, excedentes e intervención del Estado (Varian 16, Pindyck 4)

**Receta para cualquier ejercicio:**
1. Equilibrio: Qd = Qs.
2. Aplica la intervención → cantidad nueva y precios nuevos.
3. Calcula las áreas (½ × base × altura).
4. Compara antes y después.

**Datos:** Qd = 1000 − 5P, Qs = 4P − 80 → **P* = 120, Q* = 400**. EC = 16 000, EP = 20 000.

| Intervención | Cantidad nueva | Precios | PIE |
|---|---|---|---|
| **Precio máximo** 80 | Qs(80) = 240 (escasez de 360) | Consumidores pagan 80; valoran la unidad 240 en 152 | ½·160·72 = **5 760** |
| **Impuesto** que lleva Q a 200 | 200 | Pc = 160, Pp = 70 → t = 90 | ½·200·90 = **9 000** |

- **PIE:** el triángulo que apunta al equilibrio. Base = Q* − Q nueva. Altura = demanda − oferta **en la Q nueva**.
- **Impuesto:** paga más el lado **menos elástico**. Aquí los consumidores pagan 40 por unidad y los productores 50. Recaudación = 90 × 200 = 18 000.
- **Subsidio:** lo mismo al revés. Sube la Q, y la PIE es el triángulo a la **derecha** del equilibrio.
- **Precio mínimo:** genera excedente (sobra producto). Se transa la Qd.
- **Cuotas de importación o exportación:** limitan la cantidad y funcionan como un "impuesto" sin recaudación.

**Mira el gráfico:** `graficos-areas-pie.png` (en esta misma carpeta).

---

## Día 5 · Teoría del consumidor (Varian 2–5)

- **Restricción presupuestaria:** I = p1·x1 + p2·x2, pendiente −p1/p2.
  - Sube I → la recta se desplaza en paralelo. Cambia p2 → gira sobre I/p1.
- **Preferencias:** curvas de indiferencia. **TMS** = UMg1/UMg2.
  - Sustitutos perfectos (U = x1 + x2): rectas. Complementos perfectos (U = mín{x1, x2}): forma de L.
  - **Saciedad:** bien si te falta y mal si te sobra (gráfico de círculos con 4 zonas).
- **Óptimo:** **TMS = p1/p2** y se gasta todo el ingreso.
- **Atajo Cobb-Douglas** U = x1^a·x2^b: x1 = [a/(a+b)]·I/p1 y x2 = [b/(a+b)]·I/p2.

**Ejercicio (de clase):** U = x1^0,5·x2^0,5, I = 1025, p1 = 4, p2 = 25.
> x1 = 1025/8 = **128,125**; x2 = 1025/50 = **20,5**. (Con I = 102, como en la diapositiva: 12,75 y 2,04.)

---

## Día 6 · Equilibrio general (Varian 32–33)

**Intercambio (caja de Edgeworth)**
- Dos personas, dos bienes y **dotaciones** fijas. Cada punto de la caja es un reparto.
- **Eficiencia de Pareto:** nadie puede mejorar sin empeorar a otro → **TMS_A = TMS_B**.
- **Curva de contrato:** todos los puntos eficientes.
- **Equilibrio competitivo:** se fija p2 = 1 y se busca el p1 que vacía el mercado del bien 1. Por la **ley de Walras**, el otro mercado también queda en equilibrio.
- **Primer teorema del bienestar:** todo equilibrio competitivo es eficiente en el sentido de Pareto.

**Ejercicio:** U = x1·x2 para ambos, ωA = (6, 4), ωB = (4, 6).
> mA = 6p + 4, mB = 4p + 6. Demanda total del bien 1 = (10p + 10)/2p = 10 → **p = 1** → A = (5, 5), B = (5, 5).

**Producción en equilibrio general**
- **Frontera de posibilidades de producción (FPP):** lo máximo que se produce de un bien dada la producción del otro.
- **Relación marginal de transformación (RMT):** pendiente de la FPP, el costo de oportunidad.
- Eficiencia total: **RMT = TMS = p1/p2** (lo que cuesta producir = lo que valora el consumidor = precio relativo).

---

## Día 7 · Simulacro (2 h, sin apuntes)

Resuelve con el formato de la rúbrica: **a) problema, b) pasos según la teoría, c) aplicación, d) conclusión.**

1. q = 20·L^0,5, P = 2, w = 10. ¿L óptimo y beneficio (sin CF)?
2. CT = q² + 4q + 36. Oferta de corto plazo, q con P = 20, beneficio y precio de largo plazo.
3. Qd = 1000 − 5P, Qs = 4P − 80. Subsidio que lleva Q a 600: monto, costo para el Estado y PIE.
4. U = x1^0,3·x2^0,7, I = 100, p1 = 2, p2 = 5. Canasta óptima.
5. Explica con un gráfico por qué un precio máximo genera escasez y PIE.

<details><summary>Respuestas</summary>

1. PMgL = 10·L^−0,5; 2·10·L^−0,5 = 10 → L = 4, q = 40, π = 80 − 40 = **40**.
2. q = (P − 4)/2; con P = 20, q = 8, π = 160 − 132 = **28**; mín CMe en q = 6 → **P de largo plazo = 16**.
3. Con Q = 600: Pc = 80 (demanda), Pp = 170 (oferta) → **subsidio s = 90**. Costo para el Estado = 90 × 600 = **54 000**. PIE = ½ × 200 × 90 = **9 000**.
4. x1 = 0,3·100/2 = **15**; x2 = 0,7·100/5 = **14**.
5. P máx < P* → Qd > Qs. Se transa la Qs (el lado corto) → escasez = Qd − Qs; la PIE es el triángulo entre Qs y Q*.
</details>

**Después del simulacro:** anota en qué fallaste y repite solo esos días.
