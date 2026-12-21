/* Figura 3D para guiar ejercicios (three.js, sin internet).
   Usa las mismas posiciones de figura.js (2D): las articulaciones se pasan a 3D, el lado cercano adelante y el lejano atrás.
   Cuerpo con forma de músculo, luz y sombras; el músculo que trabaja en otro color. Si no hay WebGL, se usa la figura 2D. */
(() => {
"use strict";
const Fg = window.Figura;
let T = null, loading = null;
const load = () => loading ||= import("./vendor/three.module.min.js").then(m => (T = m));

const COL = { skin: 0x86cbe8, hot: 0xff5a2c, shorts: 0x141518, shoe: 0x1a1b1e, frame: 0x1c1d21, pad: 0x2a2c31, steel: 0x9aa0a8, band: 0xf5b301, towel: 0x00b894 };
const Z_HIP = 9, Z_SH = 15;

// ---------- utilidades ----------
const v3 = (x, y, z = 0) => new T.Vector3(x - 120, Fg.GROUND - y, z);
const UP = () => new T.Vector3(0, 1, 0);

// Sólido de revolución a lo largo de +Y con perfil [[t, r], ...] (t en 0..1 del largo)
function lathe(prof, len, k = 1, t0 = -9, t1 = 9) {
  const pr = prof.filter(q => q[0] >= t0 - 1e-6 && q[0] <= t1 + 1e-6);
  const pts = [];
  const r0 = pr[0][1] * k, rN = pr[pr.length - 1][1] * k;
  pts.push(new T.Vector2(0.01, pr[0][0] * len - r0 * 0.7));
  pts.push(new T.Vector2(r0 * 0.75, pr[0][0] * len - r0 * 0.35));
  for (const [t, r] of pr) pts.push(new T.Vector2(r * k, t * len));
  pts.push(new T.Vector2(rN * 0.75, pr[pr.length - 1][0] * len + rN * 0.35));
  pts.push(new T.Vector2(0.01, pr[pr.length - 1][0] * len + rN * 0.7));
  // Suaviza con una curva
  const curve = new T.SplineCurve(pts);
  return new T.LatheGeometry(curve.getPoints(40), 28);
}
const avg = prof => prof.map(([t, a, b]) => [t, (a + b) / 2 * 1.12]);

// Pone un objeto con su eje Y de A a B; "side" es el eje X local (ancho)
const _m = () => new T.Matrix4();
function orient(obj, A, B, side) {
  const y = B.clone().sub(A).normalize();
  let x = side ? side.clone() : (Math.abs(y.z) < 0.9 ? new T.Vector3(0, 0, 1) : new T.Vector3(1, 0, 0));
  x.sub(y.clone().multiplyScalar(x.dot(y))).normalize();
  const z = new T.Vector3().crossVectors(x, y).normalize();
  obj.quaternion.setFromRotationMatrix(_m().makeBasis(x, y, z));
  obj.position.copy(A);
}

// ---------- muñeco ----------
function buildRig(spec, scene, mats) {
  const front = spec.view === "front";
  const LN = spec.len3 || spec.len;   // len3: largos solo para 3D (cuando el 2D acorta un miembro para simular profundidad)
  const len = (k, s) => Fg.L[k] * (LN?.[k + s] ?? LN?.[k] ?? 1);
  const foco = new Set(spec.foco || []);
  const parts = [];
  const mesh = (geo, mat) => { const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const seg = (key, prof, L, hotRange, extraShorts) => {
    const o = { body: mesh(lathe(avg(prof), L), mats.skin) };
    if (hotRange) o.hot = mesh(lathe(avg(prof), L, 1.05, hotRange[0], hotRange[1]), mats.hot);
    if (extraShorts) o.shorts = mesh(lathe(avg(prof), L, 1.1, extraShorts[0], extraShorts[1]), mats.shorts);
    return o;
  };
  const R = {};
  for (const s of ["N", "F"]) {
    R["th" + s] = seg("th", Fg.PR.th, len("th", s), foco.has("th" + s) && [0.28, 0.92], [-0.08, 0.36]);
    R["sn" + s] = seg("sn", Fg.PR.sn, len("sn", s), foco.has("sn" + s) && [0.05, 0.62]);
    R["ua" + s] = seg("ua", Fg.PR.ua, len("ua", s), foco.has("ua" + s) && [-0.05, 0.85]);
    R["fa" + s] = seg("fa", Fg.PR.fa, len("fa", s), foco.has("fa" + s) && [0.05, 0.72]);
    R["hand" + s] = mesh(new T.SphereGeometry(1, 20, 14), mats.skin);
    R["foot" + s] = mesh(new T.SphereGeometry(1, 20, 14), foco.has("ft" + s) ? mats.hot : mats.shoe);
    R["delt" + s] = mesh(new T.SphereGeometry(1, 20, 14), foco.has("ua" + s) ? mats.hot : mats.skin);
  }
  // Tronco: dos piezas (abdomen y pecho) para que pueda curvarse
  const tw = Fg.PR.torsoF.map(([t, a]) => [t, a * 1.02]);
  const lower = tw.map(([t, r]) => [t * 2, r]).filter(q => q[0] <= 1.25);
  const upper = tw.map(([t, r]) => [(t - 0.5) * 2, r]).filter(q => q[0] >= -0.2);
  const half = Fg.L.t / 2;
  R.lower = { body: mesh(lathe(lower, half), mats.skin) };
  R.upper = { body: mesh(lathe(upper, half), mats.skin) };
  if (foco.has("t")) { R.lower.hot = mesh(lathe(lower, half, 1.04, 0.3, 1.25), mats.hot); R.upper.hot = mesh(lathe(upper, half, 1.04, -0.2, 0.75), mats.hot); }
  R.pelvis = mesh(new T.SphereGeometry(1, 28, 18), mats.shorts);
  R.pecs = mesh(new T.SphereGeometry(1, 24, 16), foco.has("t") && false ? mats.hot : mats.skin);
  R.neck = mesh(new T.CylinderGeometry(4.6, 5.6, 1, 16), foco.has("cuello") ? mats.hot : mats.skin);
  R.head = mesh(new T.SphereGeometry(1, 32, 24), mats.skin);
  R.jaw = mesh(new T.SphereGeometry(1, 24, 16), mats.skin);
  R.ears = mesh(new T.SphereGeometry(1, 16, 12), mats.skin);

  const place = (o, A, B, side, depth = 0.88) => {
    for (const k of ["body", "hot", "shorts"]) if (o[k]) { orient(o[k], A, B, side); o[k].scale.set(1, 1, depth); }
  };
  const ell = (m, P, sx, sy, sz, A, B, side) => { if (A) orient(m, A, B, side); else m.quaternion.identity(); m.position.copy(P); m.scale.set(sx, sy, sz); };

  return (J2, p = {}) => {
    // Pasa las articulaciones 2D a 3D
    const zS = s => front ? 0 : (s === "N" ? 1 : -1);
    const J = {};
    const P = (k, z = 0) => v3(J2[k][0], J2[k][1], z);
    J.r = P("r"); J.n = P("n"); J.hd = P("hd");
    for (const s of ["N", "F"]) {
      const zh = zS(s) * Z_HIP, zs = zS(s) * Z_SH;
      J["p" + s] = P("p" + s, zh); J["k" + s] = P("k" + s, zh); J["a" + s] = P("a" + s, zh); J["t" + s] = P("t" + s, zh);
      J["s" + s] = P("s" + s, zs); J["e" + s] = P("e" + s, zs); J["h" + s] = P("h" + s, zs);
      if (spec.sit3d && front) {
        // Sentado visto de frente: el muslo va hacia adelante (hacia la cámara) y la canilla baja al piso
        const p0 = J["p" + s], th = Fg.L.th, sn = Fg.L.sn;
        const dx = Math.max(-th * 0.95, Math.min(th * 0.95, J2["k" + s][0] - J2["p" + s][0]));
        const kz = Math.sqrt(th * th - dx * dx);
        J["k" + s] = new T.Vector3(p0.x + dx, p0.y, kz);
        J["a" + s] = new T.Vector3(p0.x + dx * 1.05, Math.max(4, p0.y - sn), kz + 4);
        J["t" + s] = J["a" + s].clone().add(new T.Vector3(0, -2, 11));
      }
    }
    if (!front) { J.sN.add(new T.Vector3(0, -4, 0)); J.sF.add(new T.Vector3(0, -4, 0)); }
    // Ajustes solo para 3D: j3 = posición absoluta [x, y, z] (coordenadas del dibujo), z3 = mover hacia adelante/atrás
    for (const [k, v] of Object.entries(p.j3 || {})) J[k] = v3(v[0], v[1], v[2]);
    for (const [k, v] of Object.entries(p.z3 || {})) if (J[k]) J[k].z += v;
    const spine = J.n.clone().sub(J.r).normalize();
    const widthAxis = front ? new T.Vector3(1, 0, 0) : new T.Vector3(0, 0, 1);
    const fwd = front ? new T.Vector3(0, 0, 1) : new T.Vector3().crossVectors(spine, widthAxis).normalize().multiplyScalar(-1);
    // hacia adelante = perpendicular al tronco, del lado del pecho (en 2D el pecho mira a la derecha cuando el tronco sube)
    const f2 = new T.Vector3(Math.cos(Math.atan2(J2.n[1] - J2.r[1], J2.n[0] - J2.r[0]) + Math.PI / 2), -Math.sin(Math.atan2(J2.n[1] - J2.r[1], J2.n[0] - J2.r[0]) + Math.PI / 2), 0);
    if (!front) fwd.copy(f2.normalize());
    // Curva de la espalda
    const arch = p.arch || 0;
    const mid = J.r.clone().lerp(J.n, 0.5).add(fwd.clone().multiplyScalar(-arch * 0.5));
    place(R.lower, J.r, mid, widthAxis, 0.62);
    place(R.upper, mid, J.n, widthAxis, 0.62);
    // Pecho y glúteos/pelvis
    ell(R.pecs, J.r.clone().lerp(J.n, 0.78).add(fwd.clone().multiplyScalar(4.5)), 15, 7, 7, mid, J.n, widthAxis);
    ell(R.pelvis, J.r.clone().add(spine.clone().multiplyScalar(-1)), 17.5, 13, 12, J.r, J.n, widthAxis);
    for (const s of ["N", "F"]) {
      place(R["th" + s], J["p" + s], J["k" + s]);
      place(R["sn" + s], J["k" + s], J["a" + s]);
      place(R["ua" + s], J["s" + s], J["e" + s]);
      place(R["fa" + s], J["e" + s], J["h" + s]);
      const hd = J["h" + s].clone().sub(J["e" + s]).normalize();
      ell(R["hand" + s], J["h" + s].clone().add(hd.clone().multiplyScalar(4)), 4, 6, 3, J["e" + s], J["h" + s]);
      R["hand" + s].position.copy(J["h" + s].clone().add(hd.clone().multiplyScalar(4)));
      // Pie: de tobillo a punta
      const fv = J["t" + s].clone().sub(J["a" + s]);
      if (front) fv.set(0, 0, 9);
      const fc = J["a" + s].clone().add(fv.clone().multiplyScalar(0.45)).add(new T.Vector3(0, -2, 0));
      ell(R["foot" + s], fc, 4.2, 8.5, 4, J["a" + s], J["a" + s].clone().add(fv));
      R["foot" + s].position.copy(fc);
      // Hombro (deltoide)
      ell(R["delt" + s], J["s" + s].clone().add(J["e" + s].clone().sub(J["s" + s]).normalize().multiplyScalar(3)), 8, 9.5, 8, J["s" + s], J["e" + s]);
    }
    // Cuello y cabeza
    const nv = J.hd.clone().sub(J.n);
    orient(R.neck, J.n, J.hd); R.neck.position.copy(J.n.clone().lerp(J.hd, 0.4)); R.neck.scale.set(1, nv.length() * 0.8, 1);
    const hv = nv.clone().normalize();
    let face = front ? new T.Vector3(0, 0, 1) : fwd.clone().sub(hv.clone().multiplyScalar(fwd.dot(hv))).normalize();
    if (!front && face.lengthSq() < 0.1) face = fwd.clone();
    ell(R.head, J.hd.clone().add(hv.clone().multiplyScalar(1.5)), 9.2, 10.6, 9.6, J.n, J.hd, front ? new T.Vector3(1, 0, 0) : widthAxis);
    R.head.position.copy(J.hd.clone().add(hv.clone().multiplyScalar(1.5)));
    const jp = J.hd.clone().add(face.clone().multiplyScalar(4)).add(hv.clone().multiplyScalar(-4.5));
    ell(R.jaw, jp, 5.6, 4.6, 5.6, J.n, J.hd); R.jaw.position.copy(jp);
    ell(R.ears, J.hd.clone().add(hv.clone().multiplyScalar(0.5)), front ? 11 : 2.2, 3.2, front ? 2.2 : 11, null);
    R.ears.position.copy(J.hd.clone().add(hv.clone().multiplyScalar(0.5)));
    return J;
  };
}

// ---------- equipo ----------
function buildProps(spec, scene, mats) {
  const front = spec.view === "front";
  const list = [...(spec.props || []), ...(spec.extra || [])];
  const ups = [];
  const add = (geo, mat) => { const m = new T.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m; };
  const cyl = (A, B, r, mat) => { const m = add(new T.CylinderGeometry(r, r, 1, 18), mat); const d = B.clone().sub(A); orient(m, A, B); m.position.copy(A.clone().lerp(B, 0.5)); m.scale.set(1, Math.max(d.length(), 0.01), 1); return m; };
  const setCyl = (m, A, B) => { const d = B.clone().sub(A); orient(m, A, B); m.position.copy(A.clone().lerp(B, 0.5)); m.scale.set(1, Math.max(d.length(), 0.01), 1); };
  const depth = front ? 10 : 34;
  for (const x of list) {
    switch (x.t) {
      case "rect": {
        const m = add(new T.BoxGeometry(x.w, x.h, Math.max(depth, 26)), x.h < 14 || x.w < 14 ? mats.pad : mats.frame);
        m.position.copy(v3(x.x + x.w / 2, x.y + x.h / 2));
        if (spec.sit3d && front) {
          if (x.h > x.w * 2) { m.geometry.dispose(); m.geometry = new T.BoxGeometry(44, x.h, 8); m.material = mats.pad; m.position.set(0, m.position.y, -16); }
          else { m.geometry.dispose(); m.geometry = new T.BoxGeometry(Math.max(x.w, 50), x.h, 44); m.position.z = 12; }
          break;
        }
        if (x.h > x.w * 2 && x.w <= 12) { m.geometry.dispose(); m.geometry = new T.BoxGeometry(x.w, x.h, 26); m.material = mats.pad; }
        break;
      }
      case "line": {
        const A = v3(x.x1, x.y1), B = v3(x.x2, x.y2);
        const w = (x.w || 5) / 2;
        if (!front && w >= 4) { // barras de máquina a los dos lados
          for (const z of [-16, 16]) { const a = A.clone(), b = B.clone(); a.z = b.z = z; cyl(a, b, w * 0.8, mats.frame); }
          if (w >= 5) { const m = add(new T.BoxGeometry(1, 1, 34), mats.pad); const d = B.clone().sub(A); orient(m, A, B, new T.Vector3(0, 0, 1)); m.position.copy(A.clone().lerp(B, 0.5)); m.scale.set(1, d.length(), 1); m.geometry.dispose(); m.geometry = new T.BoxGeometry(w * 2.2, 1, 34); }
        } else cyl(A, B, w * 0.8, mats.frame);
        break;
      }
      case "cable": {
        const fixed = Array.isArray(x.from);
        if (fixed) { const m = add(new T.BoxGeometry(12, Fg.GROUND - 6, 16), mats.frame); m.position.copy(v3(x.from[0], (Fg.GROUND + 6) / 2)); m.position.z = -20; }
        const c = cyl(new T.Vector3(), new T.Vector3(0, 1, 0), 0.7, mats.steel);
        ups.push(J => { const a = fixed ? v3(x.from[0], x.from[1], -20) : J[x.from].clone(); const b = J[x.to].clone(); setCyl(c, a, b); });
        break;
      }
      case "db": {
        const g = new T.Group(); scene.add(g);
        const h = add(new T.CylinderGeometry(1.6, 1.6, 16, 12), mats.steel); g.add(h);
        for (const s of [-1, 1]) { const p = add(new T.CylinderGeometry(5.5, 5.5, 4, 22), mats.frame); p.position.y = s * 8; g.add(p); }
        ups.push(J => { const s = J.hN; g.position.copy(s); g.quaternion.identity(); if (x.v) g.quaternion.identity(); else g.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2); if (front) g.quaternion.setFromAxisAngle(new T.Vector3(0, 0, 1), Math.PI / 2); });
        if (front) { const g2 = g.clone(); scene.add(g2); ups.push(J => { g2.position.copy(J.hF); g2.quaternion.copy(g.quaternion); }); }
        break;
      }
      case "plate": {
        // Barra con discos a los lados (cruza el cuerpo)
        const g = new T.Group(); scene.add(g);
        g.add(add(new T.CylinderGeometry(1.4, 1.4, 120, 12), mats.steel));
        for (const s of [-1, 1]) { const p = add(new T.CylinderGeometry(x.r || 15, x.r || 15, 5, 32), mats.frame); p.position.y = s * 46; g.add(p); }
        ups.push(J => { g.position.copy(J[x.at]); if (x.at === "r") g.position.add(new T.Vector3(0, 9, 0)); g.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2); g.position.z = 0; });
        break;
      }
      case "bar": {
        const c = cyl(new T.Vector3(), new T.Vector3(1, 0, 0), 1.6, mats.steel);
        ups.push(J => { const a = J[x.a].clone(), b = J[x.b].clone(), d = b.clone().sub(a).normalize(); setCyl(c, a.sub(d.clone().multiplyScalar(16)), b.add(d.multiplyScalar(16))); });
        break;
      }
      case "pad": case "handle": {
        const r = x.t === "pad" ? (x.r || 7) : 2.2;
        const m = add(new T.CylinderGeometry(r, r, x.t === "pad" ? 22 : 12, 20), x.t === "pad" ? mats.pad : mats.frame);
        ups.push(J => { m.position.copy(J[x.at]); m.quaternion.setFromAxisAngle(new T.Vector3(front ? 0 : 1, 0, front ? 1 : 0), Math.PI / 2); if (front) m.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2); });
        if (front && x.at.endsWith("N")) { const m2 = m.clone(); scene.add(m2); const o = x.at.slice(0, -1) + "F"; ups.push(J => { m2.position.copy(J[o]); m2.quaternion.copy(m.quaternion); }); }
        break;
      }
      case "band": case "towel": {
        const c = cyl(new T.Vector3(), new T.Vector3(0, 1, 0), 1.3, x.t === "band" ? mats.band : mats.towel);
        const jp = (v, J) => Array.isArray(v) ? v3(v[0], v[1], J.kN ? J.kN.z : 0) : J[v];
        ups.push(J => setCyl(c, jp(x.from || x.a, J), jp(x.to || x.b, J)));
        break;
      }
      case "seg": {
        const m = add(new T.BoxGeometry(1, 1, 34), mats.pad);
        ups.push(J => { const a = J[x.a].clone(), b = J[x.b].clone(); a.y -= x.dy || 0; b.y -= x.dy || 0; a.z = b.z = 0; const d = b.clone().sub(a); orient(m, a, b, new T.Vector3(0, 0, 1)); m.position.copy(a.lerp(b, 0.5)); m.scale.set(x.w || 8, d.length(), 1); });
        break;
      }
      case "incline": {
        const m = add(new T.BoxGeometry(220, 6, 60), mats.frame);
        m.position.copy(v3(120, Fg.GROUND - 14)); m.rotation.z = Math.atan2(24, 220);
        break;
      }
      default: break;
    }
  }
  return J => ups.forEach(u => u(J));
}

// ---------- escena ----------
function makeScene(spec, w, h) {
  const scene = new T.Scene();
  const mats = {
    skin: new T.MeshStandardMaterial({ color: COL.skin, roughness: 0.5, metalness: 0.05 }),
    hot: new T.MeshStandardMaterial({ color: COL.hot, roughness: 0.45, emissive: 0x3a0a00 }),
    shorts: new T.MeshStandardMaterial({ color: COL.shorts, roughness: 0.85 }),
    shoe: new T.MeshStandardMaterial({ color: COL.shoe, roughness: 0.7 }),
    frame: new T.MeshStandardMaterial({ color: COL.frame, roughness: 0.55, metalness: 0.3 }),
    pad: new T.MeshStandardMaterial({ color: COL.pad, roughness: 0.8 }),
    steel: new T.MeshStandardMaterial({ color: COL.steel, roughness: 0.3, metalness: 0.8 }),
    band: new T.MeshStandardMaterial({ color: COL.band, roughness: 0.6 }),
    towel: new T.MeshStandardMaterial({ color: COL.towel, roughness: 0.9 }),
  };
  scene.add(new T.HemisphereLight(0xffffff, 0x8a8f99, 1.5));
  const sun = new T.DirectionalLight(0xffffff, 2.2);
  sun.position.set(120, 320, 260); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -220, right: 220, top: 220, bottom: -220, near: 10, far: 900 });
  sun.shadow.bias = -0.0005;
  scene.add(sun);
  const fill = new T.DirectionalLight(0xdfe9ff, 0.7); fill.position.set(-200, 120, -100); scene.add(fill);
  const floor = new T.Mesh(new T.PlaneGeometry(1200, 1200), new T.ShadowMaterial({ opacity: 0.22 }));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  // roll: gira todo el cuerpo sobre el eje de la columna (para acostarlo de lado); "lift" = altura de la cadera girada
  const world = new T.Group(), inner = new T.Group();
  world.add(inner); scene.add(world);
  if (spec.roll) {
    const y0 = Fg.GROUND - (spec.poses[0].y ?? 100);
    inner.position.y = -y0; world.position.y = spec.lift ?? y0; world.rotation.x = spec.roll * Math.PI / 180;
  }
  const pose = buildRig(spec, inner, mats);
  const propsUp = buildProps(spec, inner, mats);
  const cam = new T.PerspectiveCamera(30, w / h, 10, 2000);
  const front = spec.view === "front";
  // Encuadre: centro del cuerpo en las posiciones del ejercicio
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const ps of spec.poses) { const J = Fg.solve(spec, ps); const pts = ["r", "n", "hd", "hN", "hF", "aN", "aF", "kN", "tN"].map(k => J[k]).concat(Object.values(ps.j3 || {})); for (const q of pts) { if (!q) continue; x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } }
  const cx = (x0 + x1) / 2 - 120, cy = Fg.GROUND - (y0 + y1) / 2, span = Math.max(x1 - x0, (y1 - y0) * 1.2, 110);
  const cm = spec.cam3d || {};
  const az = (cm.az ?? (front ? 20 : 38)) * Math.PI / 180, dist = (100 + span * 1.45) * (cm.zoom ?? 1);
  cam.position.set(cx + Math.sin(az) * dist, cy + dist * (cm.el ?? 0.32), Math.cos(az) * dist);
  cam.lookAt(cx, cy - 4, 0);
  return { scene, cam, update: p => { const J = pose(Fg.solve(spec, p), p); propsUp(J); } };
}

let shared = null;
function renderer(w, h) {
  const r = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(2, devicePixelRatio || 1));
  r.setSize(w, h, false);
  r.shadowMap.enabled = true; r.shadowMap.type = T.PCFSoftShadowMap;
  r.outputColorSpace = T.SRGBColorSpace;
  return r;
}
const hasGL = (() => { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } })();

// Monta la animación 3D. Devuelve { pause, play, toggle } como Figura.mount.
function mount(el, spec) {
  if (!hasGL) return Fg.mount(el, spec);
  el.innerHTML = `<div class="fig3d" role="img" aria-label="${(spec.alt || "Animación del ejercicio").replace(/"/g, "")}"></div>`;
  const box = el.firstChild;
  const f = { el, paused: false, dead: false, pause() { this.paused = true; }, play() { this.paused = false; }, toggle() { this.paused = !this.paused; } };
  load().then(() => {
    const w = 480, h = 400;
    const r = renderer(w, h);
    r.domElement.style.width = "100%"; r.domElement.style.height = "auto"; r.domElement.style.display = "block";
    box.appendChild(r.domElement);
    const S = makeScene(spec, w, h);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) f.paused = true;
    let t0 = performance.now(), acc = 0, last = t0, gone = 0;
    const loop = now => {
      if (!box.isConnected) { if (++gone > 120) { r.dispose(); r.forceContextLoss(); f.dead = true; return; } requestAnimationFrame(loop); return; }
      gone = 0;
      if (!f.paused) acc += now - last;
      last = now;
      S.update(Fg.poseAt(spec, acc));
      r.render(S.scene, S.cam);
      requestAnimationFrame(loop);
    };
    S.update(spec.poses[0]); r.render(S.scene, S.cam);
    requestAnimationFrame(loop);
  }).catch(() => { Fg.mount(el, spec); });
  return f;
}

// Imagen fija (miniaturas): se dibuja una vez y se guarda.
const cache = new Map();
async function still(spec, i = 1, w = 240, h = 200) {
  const key = (spec.id || JSON.stringify(spec.poses[0]).slice(0, 60)) + i + w;
  if (cache.has(key)) return cache.get(key);
  if (!hasGL) return null;
  await load();
  if (!shared) shared = renderer(w, h);
  shared.setSize(w, h, false);
  const S = makeScene(spec, w, h);
  S.update(spec.poses[Math.min(i, spec.poses.length - 1)]);
  shared.render(S.scene, S.cam);
  const url = shared.domElement.toDataURL("image/png");
  S.scene.traverse(o => { o.geometry?.dispose(); });
  cache.set(key, url);
  return url;
}

window.Figura3D = { mount, still, ready: load, hasGL };
})();
