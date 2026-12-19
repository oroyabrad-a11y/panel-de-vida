/* Figura animada para guiar ejercicios.
   Un muñeco en SVG con articulaciones (cadera, rodilla, tobillo, hombro, codo, muñeca) que pasa entre posiciones.
   Vista "side" (de costado, mirando a la derecha) o "front" (de frente; el lado N se dibuja a la izquierda y F se refleja).
   Posición: x, y (cadera), t (ángulo del tronco), arch (curva de la espalda), sh (hombros arriba), hd (cabeza),
   uaN/faN/uaF/faF (brazo y antebrazo), thN/snN/ftN/thF/snF/ftF (muslo, canilla, pie) en grados: 0 derecha, 90 abajo.
   hN/hF/fN/fF = [x, y]: mano o pie fijo (se calcula el codo o la rodilla). */
(() => {
"use strict";
const L = { t: 52, ua: 29, fa: 27, th: 44, sn: 42, ft: 14, head: 10 };
const W = 240, H = 200, GROUND = 186;
const rad = a => a * Math.PI / 180;
const dirv = a => [Math.cos(rad(a)), Math.sin(rad(a))];
const add = (p, a, l) => { const [c, s] = dirv(a); return [p[0] + c * l, p[1] + s * l]; };
const ease = k => k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
const mirror = a => 180 - a;

// Rodilla o codo a partir de inicio, objetivo y largos. side: "front" | "back" | "up" | "down" | "out"
function ik(s, tgt, a, b, side, cx) {
  let dx = tgt[0] - s[0], dy = tgt[1] - s[1], d = Math.hypot(dx, dy) || 0.001;
  const dd = Math.min(d, a + b - 0.01), base = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (a * a + dd * dd - b * b) / (2 * a * dd))));
  const c1 = [s[0] + Math.cos(base + al) * a, s[1] + Math.sin(base + al) * a];
  const c2 = [s[0] + Math.cos(base - al) * a, s[1] + Math.sin(base - al) * a];
  let m;
  if (side === "front") m = c1[0] > c2[0] ? c1 : c2;
  else if (side === "back") m = c1[0] < c2[0] ? c1 : c2;
  else if (side === "up") m = c1[1] < c2[1] ? c1 : c2;
  else if (side === "down") m = c1[1] > c2[1] ? c1 : c2;
  else if (typeof side === "number") { const v = dirv(side); m = (c1[0] - s[0]) * v[0] + (c1[1] - s[1]) * v[1] > (c2[0] - s[0]) * v[0] + (c2[1] - s[1]) * v[1] ? c1 : c2; }
  else m = Math.abs(c1[0] - cx) > Math.abs(c2[0] - cx) ? c1 : c2; // "out"
  const end = d > a + b - 0.01 ? add(m, Math.atan2(tgt[1] - m[1], tgt[0] - m[0]) * 180 / Math.PI, b) : tgt;
  return [m, end];
}

function lerpPose(A, B, k) {
  const o = {};
  for (const key of new Set([...Object.keys(A), ...Object.keys(B)])) {
    if ((A[key] === undefined) !== (B[key] === undefined) && (Array.isArray(A[key]) || Array.isArray(B[key]))) { o[key] = k < 0.5 ? A[key] : B[key]; continue; }
    const a = A[key] ?? B[key], b = B[key] ?? A[key];
    if (Array.isArray(a)) o[key] = a.map((v, i) => v + (b[i] - v) * k);
    else if (typeof a === "number") o[key] = a + (b - a) * k;
    else o[key] = k < 0.5 ? a : b;
  }
  return o;
}

function solve(spec, p) {
  const front = spec.view === "front";
  const g = (k, d) => p[k] ?? d;
  const F = (k, d) => { const n = g(k + "N", d); const f = p[k + "F"]; return f ?? (front ? (k === "ft" ? n : mirror(n)) : n); };
  const len = (k, s = "") => L[k] * (spec.len?.[k + s] ?? spec.len?.[k] ?? 1);
  const J = {};
  const r = [g("x", 120), g("y", 100)];
  const t = g("t", -90);
  J.r = r;
  J.n = add(r, t, L.t);
  J.hd = add(J.n, t + g("hd", 0), 13);
  const sh = g("sh", 0);
  if (front) {
    J.sN = [J.n[0] - 17, J.n[1] + 5 - sh]; J.sF = [J.n[0] + 17, J.n[1] + 5 - sh];
    J.pN = [r[0] - 9, r[1]]; J.pF = [r[0] + 9, r[1]];
  } else {
    const s0 = add(J.n, t + 180, 4);
    J.sN = J.sF = [s0[0], s0[1] - sh];
    J.pN = J.pF = r;
  }
  for (const s of ["N", "F"]) {
    const S = J["s" + s];
    // hNr = [a lo largo del tronco hacia la cadera, hacia el pecho]: mano fija respecto al cuerpo
    const hr = p["h" + s + "r"];
    const ht = p["h" + s] || spec.fix?.["h" + s] || (hr && add(add(J.n, t + 180, hr[0]), t + 90, hr[1]));
    let eside = spec.elbow?.[s] || (front ? "out" : "back");
    if (eside === "chest") eside = t + 90;
    if (ht) { const [e, h] = ik(S, ht, len("ua", s), len("fa", s), eside, J.n[0]); J["e" + s] = e; J["h" + s] = h; }
    else { J["e" + s] = add(S, s === "N" ? g("uaN", 90) : F("ua", 90), len("ua", s)); J["h" + s] = add(J["e" + s], s === "N" ? g("faN", 90) : F("fa", 90), len("fa", s)); }
    const Pp = J["p" + s];
    const ft = p["f" + s] || spec.fix?.["f" + s];
    if (ft) { const [k, a] = ik(Pp, ft, len("th", s), len("sn", s), spec.knee?.[s] || (front ? "out" : "front"), r[0]); J["k" + s] = k; J["a" + s] = a; }
    else { J["k" + s] = add(Pp, s === "N" ? g("thN", 90) : F("th", 90), len("th", s)); J["a" + s] = add(J["k" + s], s === "N" ? g("snN", 90) : F("sn", 90), len("sn", s)); }
    const fa = s === "N" ? g("ftN", front ? 90 : 0) : F("ft", front ? 90 : 0);
    J["t" + s] = add(J["a" + s], fa, front ? 6 : len("ft", s));
  }
  return J;
}

const P = (a, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// Cuerpo humano: siluetas con forma de músculo (más anchas en el vientre muscular, finas en las articulaciones),
// sombreado suave y el músculo que trabaja en azul brillante. Fondo oscuro.
const SK = ["var(--fig-skin,#c3c8cf)", "var(--fig-skin2,#737a84)", "var(--fig-skin3,#f4f6f9)"];        // piel: base, sombra, brillo
const SKF = ["var(--fig-skinF,#8f959e)", "var(--fig-skinF2,#4f555d)", "var(--fig-skinF3,#c9ced5)"];   // lado lejano (más oscuro)
const SH = ["var(--fig-shorts,#3d434b)", "var(--fig-shorts2,#1f2328)", "#6a717b"];
const SHOE = ["var(--fig-shoe,#2b2f35)", "#141619", "#59606a"];
const HAIR = "var(--fig-hair,#1d2024)", HOT = "var(--fig-hot,#2fbcff)", HOT2 = "var(--fig-hot2,#c6efff)";
const f1 = v => v.toFixed(1);
const st = (a, b, c, w, extra = "") => `<path d="M${f1(a[0])} ${f1(a[1])}L${f1(b[0])} ${f1(b[1])}" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" fill="none"${extra}/>`;
const off = (p, n, d) => [p[0] + n[0] * d, p[1] + n[1] * d];
const LIGHTV = [-0.45, -0.9];
// Curva cerrada suave por puntos (Catmull-Rom)
function smooth(pts) {
  const n = pts.length; let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    d += `C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return d + "Z";
}
// Contorno a lo largo de una línea central c(t) -> [punto, tangente]. prof: [t, ancho del lado "ant", ancho del lado opuesto]
function outline(c, prof, ant, k = 1, shift = [0, 0], t0 = -9, t1 = 9) {
  const A = [], B = [];
  const pr = prof.filter(q => q[0] >= t0 - 1e-6 && q[0] <= t1 + 1e-6);
  for (const [t, wa, wp] of pr) {
    const [p, tg] = c(t), nr = [-tg[1] * ant, tg[0] * ant];
    A.push([p[0] + nr[0] * wa * k + shift[0], p[1] + nr[1] * wa * k + shift[1]]);
    B.push([p[0] - nr[0] * wp * k + shift[0], p[1] - nr[1] * wp * k + shift[1]]);
  }
  const ends = (q, dir) => { const [p, tg] = c(q[0]); const w = (q[1] + q[2]) / 2 * k * 0.55; return [p[0] + tg[0] * w * dir + shift[0], p[1] + tg[1] * w * dir + shift[1]]; };
  return smooth([...A, ends(pr[pr.length - 1], 1), ...B.reverse(), ends(pr[0], -1)]);
}
const lineC = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tg = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return t => [[a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], tg]; };
// Parte del cuerpo con volumen: sombra, base corrida hacia la luz y brillo difuso
function part(c, prof, ant, col, t0, t1) {
  const lv = [LIGHTV[0] * 1.3, LIGHTV[1] * 1.3];
  return `<path d="${outline(c, prof, ant, 1, [0, 0], t0, t1)}" fill="${col[1]}"/>` +
    `<path d="${outline(c, prof, ant, 0.88, lv, t0, t1)}" fill="${col[0]}"/>` +
    `<path d="${outline(c, prof, ant, 0.42, [LIGHTV[0] * 3.2, LIGHTV[1] * 3.2], t0, t1)}" fill="${col[2]}" opacity=".5" filter="url(#figSoft)"/>`;
}
function hotPart(c, prof, ant, t0, t1) {
  return `<g filter="url(#figGlow)"><path d="${outline(c, prof, ant, 0.82, [LIGHTV[0], LIGHTV[1]], t0, t1)}" fill="${HOT}" opacity=".95"/>` +
    `<path d="${outline(c, prof, ant, 0.32, [LIGHTV[0] * 3, LIGHTV[1] * 3], t0, t1)}" fill="${HOT2}" opacity=".7"/></g>`;
}
// Perfiles [t, anterior, posterior] (medio ancho)
const PR = {
  th: [[-0.08, 9, 9.5], [0.12, 10, 10], [0.38, 10, 9], [0.7, 8, 7], [0.92, 6.2, 6], [1.04, 6, 5.5]],
  sn: [[-0.04, 5.8, 5.6], [0.12, 5.2, 7], [0.3, 4.8, 8.6], [0.52, 4.2, 6.2], [0.82, 3.4, 3.4], [1.02, 3.6, 3.8]],
  ua: [[-0.12, 7.5, 7.5], [0.1, 8, 7.8], [0.32, 6, 6.6], [0.55, 6.4, 5.8], [0.84, 4.8, 4.6], [1.03, 4.4, 4.4]],
  fa: [[-0.04, 4.6, 4.6], [0.2, 5.8, 5.2], [0.48, 4.8, 4.4], [0.86, 3.2, 3.1], [1.0, 3, 3]],
  ft: [[-0.28, 4.8, 4.2], [0.25, 4.2, 3.2], [0.75, 3.4, 2.6], [1.08, 2.6, 2.2]],
  torsoS: [[-0.2, 6, 7], [-0.06, 10, 12.5], [0.1, 10.5, 11.5], [0.3, 9.5, 8.6], [0.5, 10.5, 9.8], [0.66, 12, 11], [0.8, 12.8, 11.4], [0.93, 9.5, 10.5], [1.04, 5, 6]],
  torsoF: [[-0.22, 13, 13], [-0.02, 17, 17], [0.16, 15.5, 15.5], [0.36, 14, 14], [0.6, 16.5, 16.5], [0.8, 19.5, 19.5], [0.92, 17.5, 17.5], [1.03, 7, 7]],
};
const DEFS = `<defs><filter id="figGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>` +
  `<filter id="figSoft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="1.6"/></filter>` +
  `<radialGradient id="figBg" cx="50%" cy="42%" r="72%"><stop offset="0" stop-color="var(--fig-bg1,#2b3039)"/><stop offset="1" stop-color="var(--fig-bg2,#060709)"/></radialGradient></defs>`;
const cross = (u, v) => u[0] * v[1] - u[1] * v[0];
function draw(spec, J, p) {
  const foco = new Set(spec.foco || []);
  const front = spec.view === "front";
  const ta = Math.atan2(J.n[1] - J.r[1], J.n[0] - J.r[0]);
  const fwd = front ? [0, 0] : [Math.cos(ta + Math.PI / 2), Math.sin(ta + Math.PI / 2)];   // hacia donde mira el pecho
  // Lado anterior de un segmento: +1 si la normal (-ty, tx) apunta hacia "adelante"
  const antOf = (a, b, toward, sign, cx) => {
    const tg = [b[0] - a[0], b[1] - a[1]], nr = [-tg[1], tg[0]];
    if (toward) { const v = [toward[0] - a[0], toward[1] - a[1]], cr = cross(tg, v); if (Math.abs(cr) > 0.06 * Math.hypot(...tg) * Math.hypot(...v)) return Math.sign(cr) * sign; }
    if (front) return Math.sign((a[0] - cx) * nr[0] || 1) * -1;   // de frente: el lado de afuera como "posterior"
    return (nr[0] * fwd[0] + nr[1] * fwd[1]) >= 0 ? 1 : -1;
  };
  const leg = (s, col) => {
    const P0 = J["p" + s], K = J["k" + s], A = J["a" + s], T = J["t" + s];
    const aT = antOf(P0, K, A, -1, J.r[0]), aS = antOf(K, A, P0, -1, J.r[0]);
    const cT = lineC(P0, K), cS = lineC(K, A), cF = lineC(A, T);
    const fprof = front ? [[-0.4, 4, 4], [0.3, 4.5, 4.5], [1.1, 4, 4]] : PR.ft;
    return part(cS, PR.sn, aS, col) + (foco.has("sn" + s) ? hotPart(cS, PR.sn, aS, 0.05, 0.6) : "") +
      part(cT, PR.th, aT, col) + (foco.has("th" + s) ? hotPart(cT, PR.th, aT, 0.3, 0.92) : "") +
      part(cT, PR.th.map(q => [q[0], q[1] + 0.8, q[2] + 0.8]), aT, SH, -0.08, 0.38) +
      part(cF, fprof, antOf(A, T, null, 1, J.r[0]) || 1, SHOE) + (foco.has("ft" + s) ? hotPart(cF, fprof, 1, -0.2, 0.9) : "");
  };
  const arm = (s, col) => {
    const S = J["s" + s], E = J["e" + s], Hh = J["h" + s];
    const aU = antOf(S, E, Hh, 1, J.n[0]), aF = antOf(E, Hh, S, 1, J.n[0]);
    const cU = lineC(S, E), cA = lineC(E, Hh);
    const dir = Math.atan2(Hh[1] - E[1], Hh[0] - E[0]) * 180 / Math.PI;
    return part(cU, PR.ua, aU, col) + (foco.has("ua" + s) ? hotPart(cU, PR.ua, aU, -0.05, 0.85) : "") +
      part(cA, PR.fa, aF, col) + (foco.has("fa" + s) ? hotPart(cA, PR.fa, aF, 0.05, 0.7) : "") +
      `<ellipse cx="${f1(Hh[0] + Math.cos(dir * Math.PI / 180) * 3.5)}" cy="${f1(Hh[1] + Math.sin(dir * Math.PI / 180) * 3.5)}" rx="5.6" ry="3.6" transform="rotate(${f1(dir)} ${f1(Hh[0] + Math.cos(dir * Math.PI / 180) * 3.5)} ${f1(Hh[1] + Math.sin(dir * Math.PI / 180) * 3.5)})" fill="${col[0]}" stroke="${col[1]}" stroke-width="1.2"/>`;
  };
  const props = layer => [...(spec.props || []), ...(spec.extra || [])].filter(x => (x.z || "back") === layer).map(x => prop(x, J)).join("");
  // Tronco: línea central curva (arch) de la cadera al cuello
  const arch = p.arch || 0, mid = lerp(J.r, J.n, 0.5);
  const tl = Math.hypot(J.n[0] - J.r[0], J.n[1] - J.r[1]) || 1;
  const ctrl = [mid[0] - (J.n[1] - J.r[1]) / tl * arch, mid[1] + (J.n[0] - J.r[0]) / tl * arch];
  const cTor = t => {
    const u = 1 - t, pt = [u * u * J.r[0] + 2 * u * t * ctrl[0] + t * t * J.n[0], u * u * J.r[1] + 2 * u * t * ctrl[1] + t * t * J.n[1]];
    const d = [2 * u * (ctrl[0] - J.r[0]) + 2 * t * (J.n[0] - ctrl[0]), 2 * u * (ctrl[1] - J.r[1]) + 2 * t * (J.n[1] - ctrl[1])], l = Math.hypot(...d) || 1;
    return [pt, [d[0] / l, d[1] / l]];
  };
  let torso, lines = "";
  const tAnt = front ? 1 : antOf(J.r, J.n, null, 1, 0);
  if (front) {
    torso = part(cTor, PR.torsoF, 1, SK) + part(cTor, PR.torsoF.map(q => [q[0], q[1] + 0.6, q[2] + 0.6]), 1, SH, -0.22, 0.16);
    const at = t => cTor(t)[0];
    const pc = at(0.78), ab0 = at(0.58), ab1 = at(0.22);
    lines = `<g stroke="${SK[1]}" stroke-width="1.1" fill="none" opacity=".75" stroke-linecap="round">` +
      `<path d="M${f1(pc[0] - 14)} ${f1(pc[1] - 2)}Q${f1(pc[0] - 6)} ${f1(pc[1] + 7)} ${f1(pc[0])} ${f1(pc[1] + 1)}Q${f1(pc[0] + 6)} ${f1(pc[1] + 7)} ${f1(pc[0] + 14)} ${f1(pc[1] - 2)}"/>` +
      st(ab0, ab1, SK[1], 1.1) + [0.5, 0.4, 0.3].map(t => { const q = at(t); return `<path d="M${f1(q[0] - 7)} ${f1(q[1])}Q${f1(q[0])} ${f1(q[1] + 1.5)} ${f1(q[0] + 7)} ${f1(q[1])}"/>`; }).join("") + `</g>`;
  } else {
    torso = part(cTor, PR.torsoS, tAnt, SK) + part(cTor, PR.torsoS.map(q => [q[0], q[1] + 0.6, q[2] + 0.6]), tAnt, SH, -0.2, 0.12);
    const [pc, tg] = cTor(0.74), nr = [-tg[1] * tAnt, tg[0] * tAnt];
    const a1 = off(pc, nr, 11.5), a2 = off(off(pc, nr, 4), tg, -3);
    lines = `<path d="M${f1(a1[0])} ${f1(a1[1])}Q${f1(off(a1, tg, -4)[0])} ${f1(off(a1, tg, -4)[1])} ${f1(a2[0])} ${f1(a2[1])}" stroke="${SK[1]}" stroke-width="1.2" fill="none" opacity=".7"/>`;
  }
  if (foco.has("t")) torso += hotPart(cTor, front ? PR.torsoF : PR.torsoS.map(q => [q[0], q[1], q[2] * 0.6]), tAnt, 0.12, 0.85);
  // Cabeza: cráneo, cara (mandíbula y nariz), oreja y pelo
  const hdir = Math.atan2(J.hd[1] - J.n[1], J.hd[0] - J.n[0]);
  const hv = [Math.cos(hdir), Math.sin(hdir)];
  let face = hv[1] < 0 ? [-hv[1], hv[0]] : [hv[1], -hv[0]];
  if (!front && fwd[0] * face[0] + fwd[1] * face[1] < 0) face = [-face[0], -face[1]];
  const neckC = lineC(J.n, J.hd);
  const neck = part(neckC, [[-0.25, 6, 7], [0.5, 4.6, 4.8], [0.9, 4.6, 4.6]], 1, SK) + (foco.has("cuello") ? hotPart(neckC, [[0, 6, 6], [0.8, 4.5, 4.5]], 1, 0, 0.8) : "");
  const H0 = J.hd, deg = hdir * 180 / Math.PI;
  let head;
  if (front) {
    head = `<ellipse cx="${f1(H0[0])}" cy="${f1(H0[1] + 1)}" rx="8.6" ry="10.8" fill="${SK[1]}"/><ellipse cx="${f1(H0[0] - 0.6)}" cy="${f1(H0[1] + 0.4)}" rx="7.8" ry="10" fill="${SK[0]}"/>` +
      `<ellipse cx="${f1(H0[0] - 9)}" cy="${f1(H0[1] + 1)}" rx="1.8" ry="3" fill="${SK[1]}"/><ellipse cx="${f1(H0[0] + 9)}" cy="${f1(H0[1] + 1)}" rx="1.8" ry="3" fill="${SK[1]}"/>` +
      `<path d="M${f1(H0[0] - 8.6)} ${f1(H0[1] - 1)}Q${f1(H0[0] - 9)} ${f1(H0[1] - 12)} ${f1(H0[0])} ${f1(H0[1] - 11)}Q${f1(H0[0] + 9)} ${f1(H0[1] - 12)} ${f1(H0[0] + 8.6)} ${f1(H0[1] - 1)}Q${f1(H0[0])} ${f1(H0[1] - 7)} ${f1(H0[0] - 8.6)} ${f1(H0[1] - 1)}Z" fill="${HAIR}"/>` +
      `<path d="M${f1(H0[0] - 3)} ${f1(H0[1] + 6)}Q${f1(H0[0])} ${f1(H0[1] + 7.5)} ${f1(H0[0] + 3)} ${f1(H0[1] + 6)}" stroke="${SK[1]}" stroke-width="1" fill="none"/>`;
  } else {
    const c = H0, cf = off(off(c, face, 3.4), hv, -0.8), jaw = off(off(c, face, 4.6), hv, -5.6), nose = off(off(c, face, 9.9), hv, -0.2);
    const hc = off(off(c, face, -1.8), hv, 1.6), ear = off(off(c, face, -0.8), hv, -0.8);
    const E = (q, rx, ry, fill, extra = "") => `<ellipse cx="${f1(q[0])}" cy="${f1(q[1])}" rx="${rx}" ry="${ry}" transform="rotate(${f1(deg)} ${f1(q[0])} ${f1(q[1])})" fill="${fill}"${extra}/>`;
    head = E(c, 10.4, 9.6, SK[1]) + E(off(c, LIGHTV, 0.6), 9.6, 8.8, SK[0]) + E(hc, 9.4, 8.6, HAIR) +
      E(cf, 6.6, 7.2, SK[0]) + `<ellipse cx="${f1(jaw[0])}" cy="${f1(jaw[1])}" rx="4.8" ry="4" fill="${SK[0]}"/>` +
      `<circle cx="${f1(nose[0])}" cy="${f1(nose[1])}" r="1.8" fill="${SK[0]}"/>` + E(ear, 2.2, 3, SK[1]) +
      `<circle cx="${f1(off(cf, face, 2.5)[0])}" cy="${f1(off(off(cf, face, 2.5), hv, 1.5)[1])}" r="0.9" fill="${SK[1]}"/>`;
  }
  const shadow = `<ellipse cx="${f1(J.r[0])}" cy="${GROUND + 3}" rx="50" ry="4.5" fill="#000" opacity=".45"/>`;
  const farSide = front ? "" : leg("F", SKF) + arm("F", SKF);
  const body = front
    ? neck + leg("F", SK) + leg("N", SK) + torso + lines + arm("F", SK) + arm("N", SK) + head
    : farSide + neck + torso + lines + leg("N", SK) + head + arm("N", SK);
  return DEFS + `<rect width="${W}" height="${H}" fill="url(#figBg)"/>` + shadow + props("back") + body + props("front");
}

function pt(v, J) { return typeof v === "string" ? J[v] : v; }
function prop(x, J) {
  switch (x.t) {
    case "floor": return `<path d="M0 ${GROUND + 4}H${W}" stroke="#2d323a" stroke-width="3"/>`;
    case "rect": return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" rx="${x.r ?? 4}" fill="var(--fig-pad,#d3d7dc)" stroke="var(--fig-frame,#535a63)" stroke-width="2"/>`;
    case "line": return `<path d="M${x.x1} ${x.y1}L${x.x2} ${x.y2}" stroke="var(--fig-steel,#7d848e)" stroke-width="${x.w || 5}" stroke-linecap="round"/>`;
    case "cable": { const a = pt(x.from, J), b = pt(x.to, J); const tw = Array.isArray(x.from) ? `<rect x="${a[0] - 6}" y="6" width="12" height="${GROUND - 6}" rx="3" fill="var(--fig-steel,#7d848e)"/><rect x="${a[0] - 4}" y="${GROUND - 60}" width="8" height="50" rx="2" fill="var(--fig-frame,#535a63)"/>` : ""; return tw + `<path d="${P(a, b)}" stroke="#a7adb5" stroke-width="1.6"/><circle cx="${a[0]}" cy="${a[1]}" r="5" fill="var(--fig-frame,#535a63)"/>`; }
    case "band": { const a = pt(x.from, J), b = pt(x.to, J); return `<path d="${P(a, b)}" stroke="var(--aji)" stroke-width="4" stroke-linecap="round"/>`; }
    case "db": { const h = J[x.at]; const v = x.v; return v ? `<rect x="${(h[0] - 3).toFixed(1)}" y="${(h[1] - 9).toFixed(1)}" width="6" height="18" rx="2" fill="#cfd3d9"/>` : `<rect x="${(h[0] - 9).toFixed(1)}" y="${(h[1] - 3).toFixed(1)}" width="18" height="6" rx="2" fill="#cfd3d9"/><rect x="${(h[0] - 10).toFixed(1)}" y="${(h[1] - 6).toFixed(1)}" width="5" height="12" rx="1.5" fill="#cfd3d9"/><rect x="${(h[0] + 5).toFixed(1)}" y="${(h[1] - 6).toFixed(1)}" width="5" height="12" rx="1.5" fill="#cfd3d9"/>`; }
    case "plate": { const h = J[x.at]; return `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="${x.r || 14}" fill="none" stroke="#d5d9de" stroke-width="4"/><circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="3" fill="#cfd3d9"/>`; }
    case "bar": { const a = J[x.a], b = J[x.b]; return `<path d="${P([a[0] - 16, a[1]], [b[0] + 16, b[1]])}" stroke="#d5d9de" stroke-width="4" stroke-linecap="round"/>`; }
    case "pad": { const h = J[x.at]; return `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="${x.r || 7}" fill="var(--fig-pad,#d3d7dc)" stroke="var(--fig-frame,#535a63)" stroke-width="2"/>`; }
    case "handle": { const h = J[x.at]; return `<rect x="${(h[0] - 3).toFixed(1)}" y="${(h[1] - 8).toFixed(1)}" width="6" height="16" rx="3" fill="var(--fig-frame,#535a63)"/>`; }
    case "towel": { const a = J[x.a], b = J[x.b]; return `<path d="${P(a, b)}" stroke="var(--F)" stroke-width="4" stroke-linecap="round"/>`; }
    case "incline": return `<path d="M10 ${GROUND - 2}L${W - 10} ${GROUND - 26}" stroke="#3a4048" stroke-width="6" stroke-linecap="round"/>`;
    case "seg": { const a = J[x.a], b = J[x.b], d = x.dy || 0; return `<path d="${P([a[0], a[1] + d], [b[0], b[1] + d])}" stroke="var(--fig-pad,#d3d7dc)" stroke-width="${x.w || 8}" stroke-linecap="round"/>`; }
    default: return "";
  }
}

const reduce = matchMedia("(prefers-reduced-motion: reduce)");
const live = new Set();
function frame(now) {
  for (const f of [...live]) {
    if (!f.el.isConnected) { live.delete(f); continue; }
    if (f.paused) continue;
    f.tick(now);
  }
  if (live.size) requestAnimationFrame(frame);
}

// Monta la animación en un elemento. Devuelve { pause(), play(), toggle() }.
function mount(el, spec) {
  const poses = spec.poses;
  const seq = spec.seq || [[1, 1], [1, 0.4], [0, 2], [0, 0.4]];
  const total = seq.reduce((a, s) => a + s[1], 0);
  el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${(spec.alt || "Animación del ejercicio").replace(/"/g, "")}" class="fig"></svg>`;
  const svg = el.firstChild;
  let start = performance.now(), pausedAt = 0;
  const f = { el, paused: false };
  const at = tm => {
    let tt = (tm / 1000) % total, from = poses[seq[seq.length - 1][0]];
    for (const [to, d] of seq) {
      if (tt <= d) return lerpPose(from, poses[to], ease(d ? tt / d : 1));
      tt -= d; from = poses[to];
    }
    return from;
  };
  f.tick = now => { const p = at(now - start); svg.innerHTML = draw(spec, solve(spec, p), p); };
  f.pause = () => { if (!f.paused) { f.paused = true; pausedAt = performance.now(); } };
  f.play = () => { if (f.paused) { start += performance.now() - pausedAt; f.paused = false; if (!live.has(f)) { live.add(f); requestAnimationFrame(frame); } } };
  f.toggle = () => f.paused ? f.play() : f.pause();
  const p0 = poses[0];
  svg.innerHTML = draw(spec, solve(spec, p0), p0);
  live.add(f);
  if (reduce.matches) f.paused = true; else if (live.size === 1) requestAnimationFrame(frame);
  return f;
}

// Imagen fija de una posición (para listas y miniaturas).
function still(spec, i = 1) {
  const p = spec.poses[Math.min(i, spec.poses.length - 1)];
  return `<svg viewBox="0 0 ${W} ${H}" class="fig" aria-hidden="true">${draw(spec, solve(spec, p), p)}</svg>`;
}

// Posición en el tiempo (ms) según la secuencia del ejercicio
function poseAt(spec, ms) {
  const poses = spec.poses, seq = spec.seq || [[1, 1], [1, 0.4], [0, 2], [0, 0.4]];
  const total = seq.reduce((a, s) => a + s[1], 0);
  let tt = (ms / 1000) % total, from = poses[seq[seq.length - 1][0]];
  for (const [to, d] of seq) {
    if (tt <= d) return lerpPose(from, poses[to], ease(d ? tt / d : 1));
    tt -= d; from = poses[to];
  }
  return from;
}

window.Figura = { mount, still, solve, poseAt, PR, L, GROUND, W, H };
})();
