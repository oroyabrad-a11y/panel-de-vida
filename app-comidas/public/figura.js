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
  const len = k => L[k] * (spec.len?.[k] ?? 1);
  const J = {};
  const r = [g("x", 120), g("y", 100)];
  const t = g("t", -90);
  J.r = r;
  J.n = add(r, t, L.t);
  J.hd = add(J.n, t + g("hd", 0), 13);
  const sh = g("sh", 0);
  if (front) {
    J.sN = [J.n[0] - 14, J.n[1] + 5 - sh]; J.sF = [J.n[0] + 14, J.n[1] + 5 - sh];
    J.pN = [r[0] - 9, r[1]]; J.pF = [r[0] + 9, r[1]];
  } else {
    const s0 = add(J.n, t + 180, 4);
    J.sN = J.sF = [s0[0], s0[1] - sh];
    J.pN = J.pF = r;
  }
  for (const s of ["N", "F"]) {
    const S = J["s" + s];
    const ht = p["h" + s] || spec.fix?.["h" + s];
    if (ht) { const [e, h] = ik(S, ht, len("ua"), len("fa"), spec.elbow?.[s] || (front ? "out" : "back"), J.n[0]); J["e" + s] = e; J["h" + s] = h; }
    else { J["e" + s] = add(S, s === "N" ? g("uaN", 90) : F("ua", 90), len("ua")); J["h" + s] = add(J["e" + s], s === "N" ? g("faN", 90) : F("fa", 90), len("fa")); }
    const Pp = J["p" + s];
    const ft = p["f" + s] || spec.fix?.["f" + s];
    if (ft) { const [k, a] = ik(Pp, ft, len("th"), len("sn"), spec.knee?.[s] || (front ? "out" : "front"), r[0]); J["k" + s] = k; J["a" + s] = a; }
    else { J["k" + s] = add(Pp, s === "N" ? g("thN", 90) : F("th", 90), len("th")); J["a" + s] = add(J["k" + s], s === "N" ? g("snN", 90) : F("sn", 90), len("sn")); }
    const fa = s === "N" ? g("ftN", front ? 90 : 0) : F("ft", front ? 90 : 0);
    J["t" + s] = add(J["a" + s], fa, front ? 6 : len("ft"));
  }
  return J;
}

const P = (a, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`;
const lerp = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
// Colores del cuerpo (se pueden cambiar con variables CSS)
const SKIN = "var(--fig-skin,#d9a07a)", SHIRT = "var(--fig-shirt,#2f63b8)", SHORTS = "var(--fig-shorts,#2a2a31)", SHOE = "var(--fig-shoe,#1b1b1f)", HAIR = "var(--fig-hair,#231a14)";
const st = (a, b, c, w, extra = "") => `<path d="${P(a, b)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"${extra}/>`;
function draw(spec, J, p) {
  const foco = new Set(spec.foco || []);
  const front = spec.view === "front";
  const glow = (a, b, name, w) => foco.has(name) ? st(a, b, "var(--red)", w - 3, ' opacity=".9"') : "";
  const leg = s => {
    const P0 = J["p" + s], K = J["k" + s], A = J["a" + s], T = J["t" + s], mid = lerp(P0, K, 0.55);
    return st(P0, K, SKIN, 16) + st(P0, mid, SHORTS, 18) + glow(P0, K, "th" + s, 16) +
      st(K, A, SKIN, 13) + glow(K, A, "sn" + s, 13) + st(A, T, SHOE, front ? 9 : 10) + glow(A, T, "ft" + s, 9);
  };
  const arm = s => {
    const S = J["s" + s], E = J["e" + s], Hh = J["h" + s];
    return st(S, E, SKIN, 11) + st(S, lerp(S, E, 0.45), SHIRT, 14) + glow(S, E, "ua" + s, 11) +
      st(E, Hh, SKIN, 9) + glow(E, Hh, "fa" + s, 9) + `<circle cx="${Hh[0].toFixed(1)}" cy="${Hh[1].toFixed(1)}" r="5" fill="${SKIN}"/>`;
  };
  const far = html => front ? html : `<g opacity=".55">${html}</g>`;
  const props = layer => [...(spec.props || []), ...(spec.extra || [])].filter(x => (x.z || "back") === layer).map(x => prop(x, J)).join("");
  // Tronco: cintura, pecho y hombros, con curva opcional
  const arch = p.arch || 0, mid = lerp(J.r, J.n, 0.5);
  const nx = -(J.n[1] - J.r[1]) / L.t, ny = (J.n[0] - J.r[0]) / L.t;
  const ctrl = [mid[0] + nx * arch, mid[1] + ny * arch];
  const curve = (w, c, extra = "") => `<path d="M${J.r[0].toFixed(1)} ${J.r[1].toFixed(1)}Q${ctrl[0].toFixed(1)} ${ctrl[1].toFixed(1)} ${J.n[0].toFixed(1)} ${J.n[1].toFixed(1)}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"${extra}/>`;
  let torso;
  if (front) {
    const chest = lerp(J.r, J.n, 0.62);
    torso = st(J.r, J.n, SHIRT, 24) + st(chest, J.n, SHIRT, 34) + st(J.sN, J.sF, SHIRT, 13) + st(J.pN, J.pF, SHORTS, 20) + st(J.r, lerp(J.r, J.n, 0.18), SHORTS, 26) +
      (foco.has("t") ? st(lerp(J.r, J.n, 0.15), lerp(J.r, J.n, 0.85), "var(--red)", 16, ' opacity=".85"') : "");
  } else {
    // pecho hacia adelante (perpendicular al tronco)
    const fd = [Math.cos(rad(Math.atan2(J.n[1] - J.r[1], J.n[0] - J.r[0]) * 180 / Math.PI + 90)), Math.sin(rad(Math.atan2(J.n[1] - J.r[1], J.n[0] - J.r[0]) * 180 / Math.PI + 90))];
    const c1 = lerp(J.r, J.n, 0.45), c2 = lerp(J.r, J.n, 0.8);
    const off = (q, d) => [q[0] + fd[0] * d, q[1] + fd[1] * d];
    torso = curve(22, SHIRT) + st(off(c1, 2), off(c2, 3), SHIRT, 22) + st(J.r, lerp(J.r, J.n, 0.2), SHORTS, 24) +
      (foco.has("t") ? curve(13, "var(--red)", ' opacity=".85"') : "");
  }
  // Cabeza: cuello, cara y pelo
  const fdir = front ? -90 : Math.atan2(J.hd[1] - J.n[1], J.hd[0] - J.n[0]) * 180 / Math.PI + 90;
  const back = add(J.hd, fdir + 180, 2.5), top = add(J.hd, fdir - 90, 2.5);
  const headc = `<circle cx="${J.hd[0].toFixed(1)}" cy="${J.hd[1].toFixed(1)}" r="${L.head + 1}" fill="${SKIN}"/>`;
  const hair = front
    ? `<path d="M${(J.hd[0] - 11).toFixed(1)} ${(J.hd[1] - 1).toFixed(1)}A11 11 0 0 1 ${(J.hd[0] + 11).toFixed(1)} ${(J.hd[1] - 1).toFixed(1)}Q${J.hd[0].toFixed(1)} ${(J.hd[1] - 7).toFixed(1)} ${(J.hd[0] - 11).toFixed(1)} ${(J.hd[1] - 1).toFixed(1)}Z" fill="${HAIR}"/>`
    : `<circle cx="${((back[0] + top[0]) / 2).toFixed(1)}" cy="${((back[1] + top[1]) / 2).toFixed(1)}" r="${L.head - 1}" fill="${HAIR}"/>` + `<circle cx="${add(J.hd, fdir, 2)[0].toFixed(1)}" cy="${add(J.hd, fdir, 2)[1].toFixed(1)}" r="${L.head - 2}" fill="${SKIN}"/>`;
  const neck = st(J.n, J.hd, SKIN, 9);
  const shadow = `<ellipse cx="${J.r[0].toFixed(1)}" cy="${GROUND + 3}" rx="46" ry="4" fill="var(--ink)" opacity=".07"/>`;
  return shadow + props("back") + (front ? "" : far(leg("F") + arm("F"))) + neck + (front ? leg("F") + leg("N") : "") + torso + (front ? arm("F") + arm("N") : leg("N")) + headc + hair + (front ? "" : arm("N")) + props("front");
}

function pt(v, J) { return typeof v === "string" ? J[v] : v; }
function prop(x, J) {
  switch (x.t) {
    case "floor": return `<path d="M0 ${GROUND + 4}H${W}" stroke="var(--line)" stroke-width="3"/>`;
    case "rect": return `<rect x="${x.x}" y="${x.y}" width="${x.w}" height="${x.h}" rx="${x.r ?? 4}" fill="var(--fig-pad,#59606b)" stroke="var(--fig-frame,#3c424b)" stroke-width="2"/>`;
    case "line": return `<path d="M${x.x1} ${x.y1}L${x.x2} ${x.y2}" stroke="var(--fig-steel,#9aa1ab)" stroke-width="${x.w || 5}" stroke-linecap="round"/>`;
    case "cable": { const a = pt(x.from, J), b = pt(x.to, J); const tw = Array.isArray(x.from) ? `<rect x="${a[0] - 6}" y="6" width="12" height="${GROUND - 6}" rx="3" fill="var(--fig-steel,#9aa1ab)"/><rect x="${a[0] - 4}" y="${GROUND - 60}" width="8" height="50" rx="2" fill="var(--fig-frame,#3c424b)"/>` : ""; return tw + `<path d="${P(a, b)}" stroke="var(--mut)" stroke-width="1.8"/><circle cx="${a[0]}" cy="${a[1]}" r="5" fill="var(--fig-frame,#3c424b)"/>`; }
    case "band": { const a = pt(x.from, J), b = pt(x.to, J); return `<path d="${P(a, b)}" stroke="var(--aji)" stroke-width="4" stroke-linecap="round"/>`; }
    case "db": { const h = J[x.at]; const v = x.v; return v ? `<rect x="${(h[0] - 3).toFixed(1)}" y="${(h[1] - 9).toFixed(1)}" width="6" height="18" rx="2" fill="var(--ink)"/>` : `<rect x="${(h[0] - 9).toFixed(1)}" y="${(h[1] - 3).toFixed(1)}" width="18" height="6" rx="2" fill="var(--ink)"/><rect x="${(h[0] - 10).toFixed(1)}" y="${(h[1] - 6).toFixed(1)}" width="5" height="12" rx="1.5" fill="var(--ink)"/><rect x="${(h[0] + 5).toFixed(1)}" y="${(h[1] - 6).toFixed(1)}" width="5" height="12" rx="1.5" fill="var(--ink)"/>`; }
    case "plate": { const h = J[x.at]; return `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="${x.r || 14}" fill="none" stroke="var(--ink)" stroke-width="4"/><circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="3" fill="var(--ink)"/>`; }
    case "bar": { const a = J[x.a], b = J[x.b]; return `<path d="${P([a[0] - 16, a[1]], [b[0] + 16, b[1]])}" stroke="var(--ink)" stroke-width="4" stroke-linecap="round"/>`; }
    case "pad": { const h = J[x.at]; return `<circle cx="${h[0].toFixed(1)}" cy="${h[1].toFixed(1)}" r="${x.r || 7}" fill="var(--fig-pad,#59606b)" stroke="var(--fig-frame,#3c424b)" stroke-width="2"/>`; }
    case "handle": { const h = J[x.at]; return `<rect x="${(h[0] - 3).toFixed(1)}" y="${(h[1] - 8).toFixed(1)}" width="6" height="16" rx="3" fill="var(--fig-frame,#3c424b)"/>`; }
    case "towel": { const a = J[x.a], b = J[x.b]; return `<path d="${P(a, b)}" stroke="var(--F)" stroke-width="4" stroke-linecap="round"/>`; }
    case "incline": return `<path d="M10 ${GROUND - 2}L${W - 10} ${GROUND - 26}" stroke="var(--line)" stroke-width="6" stroke-linecap="round"/>`;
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

window.Figura = { mount, still, GROUND, W, H };
})();
