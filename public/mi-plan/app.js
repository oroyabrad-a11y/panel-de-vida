(() => {
"use strict";
/* ---------- Utilidades ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pad = n => String(n).padStart(2, "0");
const iso = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); };
const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
const today = () => iso(new Date());
const WD = ["Dom","Lun","Mar","Mié","Jue","Vie","Sáb"];
const fmtDay = s => parse(s).toLocaleDateString("es-PE", { weekday: "short", day: "numeric", month: "short" });
const fmtShort = s => { const d = parse(s); return d.getDate() + "/" + (d.getMonth() + 1); };
const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36);
const r0 = n => Math.round(n || 0);
const r1 = n => Math.round((n || 0) * 10) / 10;
const nf = n => r0(n).toLocaleString("es-PE");
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };

/* ---------- Base de alimentos ---------- */
const FOODS = window.FOOD_DB.trim().split("\n").map(l => {
  const [cat, n, ...rest] = l.split("|");
  return { id: "db:" + n, cat, n, b: rest.slice(0, 7).map(Number),
    u: rest[7].split(",").map(s => { const [a, g] = s.split(":"); return [a, Number(g)]; }) };
});
const BY = Object.fromEntries(FOODS.map(f => [f.n, f]));
const norm = s => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const MEALS = [["des","Desayuno"],["mm","Media mañana"],["alm","Almuerzo"],["tar","Tarde / pre-entreno"],["cen","Cena"]];
const mealName = id => (MEALS.find(m => m[0] === id) || [0, "Comida"])[1];
const CATS = ["Proteínas","Lácteos","Carbohidratos","Menestras","Frutas","Verduras","Grasas","Snacks","Bebidas","Platos","Otros"];
const HABITS = [["creatina","Creatina"],["omega","Omega 3"],["gym","Entrené"],["sueno","Dormí 7 h o más"],["sinazucar","Sin gaseosa"]];

/* ---------- Almacenamiento ---------- */
const PK = "plan-comidas-perfiles", DK = id => "plan-comidas-datos-" + id;
const ls = {
  get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { toast("No se pudo guardar: memoria llena"); return false; } }
};
let P = ls.get(PK, { list: [], cur: null });
if (!P.theme) P.theme = "auto";
let D = {};
const cur = () => P.list.find(x => x.id === P.cur);
const saveP = () => ls.set(PK, P);
const saveD = () => ls.set(DK(P.cur), D);
function put(k, v, silent) { D[k] = { ...v, key: k }; saveD(); if (!silent) render(); }
function del(k, silent) { delete D[k]; saveD(); if (!silent) render(); }
const docs = kind => Object.values(D).filter(x => x.kind === kind);

/* ---------- Metas ---------- */
const ACTS = [[1.2,"Sedentario (casi no hago ejercicio)"],[1.375,"Ligero (ejercicio 1 a 3 días)"],[1.55,"Moderado (ejercicio 3 a 5 días)"],[1.725,"Alto (ejercicio 6 a 7 días)"]];
function calcGoals(x) {
  const bmr = 10 * x.w + 6.25 * x.h - 5 * x.age + (x.sex === "f" ? -161 : 5);
  const tdee = bmr * x.act;
  let k = x.obj === "bajar" ? tdee - x.rate * 1100 : x.obj === "subir" ? tdee + x.rate * 1100 : tdee;
  k = Math.max(x.sex === "f" ? 1200 : 1500, Math.round(k / 10) * 10);
  const ref = x.obj === "bajar" ? Math.min(x.w, (x.goalW || x.w) + 10) : x.w;
  const prot = Math.round(ref * 1.8 / 5) * 5;
  const fat = Math.round(k * 0.27 / 9);
  const carb = Math.max(0, Math.round((k - prot * 4 - fat * 9) / 4));
  const water = clamp(Math.round(x.w * 35 / 250), 8, 16);
  return { kcal: k, prot, fat, carb, water, tdee: Math.round(tdee) };
}
function G() {
  const p = cur() || {};
  const k = p.kcal || 2000, pr = p.prot || 120;
  const f = p.fat ?? Math.round(k * 0.27 / 9);
  const c = p.carb ?? Math.max(0, Math.round((k - pr * 4 - f * 9) / 4));
  return { k, p: pr, c, f, w: p.water || 10, fi: p.sex === "f" ? 25 : 30, su: 50, na: 2300 };
}

/* ---------- Registros ---------- */
function normItem(x) {
  if (x.b) return x;
  const q = x.q || 1;
  return { id: x.id || uid(), meal: x.meal, name: x.name, a: q, u: "porción", g: 100 * q, b: [x.kcal || 0, x.prot || 0, 0, 0, 0, 0, 0] };
}
const nOf = x => { x = normItem(x); return x.b.map(v => (v || 0) * x.g / 100); };
const sumN = arr => arr.reduce((t, x) => { const n = nOf(x); return t.map((v, i) => v + n[i]); }, [0,0,0,0,0,0,0]);
const dayDoc = d => D["d-" + d] || { kind: "day", date: d, items: [], water: 0, hab: {} };
const dayItems = d => (dayDoc(d).items || []).map(normItem);
function saveDay(d, fn, silent) {
  const c = dayDoc(d);
  const nx = { kind: "day", date: d, items: dayItems(d), water: c.water || 0, hab: { ...(c.hab || {}) }, steps: c.steps ?? null };
  fn(nx); put("d-" + d, nx, silent);
}
const loggedDays = () => docs("day").filter(x => (x.items || []).length).map(x => x.date).sort();

/* ---------- Catálogo ---------- */
function recipeFood(r) {
  const tot = r.ing.reduce((t, [n, g]) => { const f = foodByName(n); if (!f) return t; return t.map((v, i) => v + f.b[i] * g / 100); }, [0,0,0,0,0,0,0]);
  const tg = r.ing.reduce((a, [, g]) => a + g, 0) || 1;
  return { id: "rec:" + r.key, cat: "Mis recetas", n: r.name, b: tot.map(v => v * 100 / tg), u: [["porción", tg / (r.portions || 1)]], recipe: r.key };
}
function customFoods() { return docs("food").map(f => ({ id: "my:" + f.key, cat: "Mis alimentos", n: f.n, b: f.b, u: f.u, key: f.key, code: f.code })); }
function foodByName(n) { return BY[n] || customFoods().find(f => f.n === n); }
function allFoods() { return [...docs("recipe").map(recipeFood), ...customFoods(), ...FOODS]; }
const favs = () => (D.fav && D.fav.list) || [];
function recents() {
  const out = [], seen = new Set();
  for (const d of docs("day").sort((a, b) => a.date < b.date ? 1 : -1)) {
    for (const it of (d.items || []).map(normItem).reverse()) {
      if (seen.has(it.name)) continue; seen.add(it.name); out.push(it);
      if (out.length >= 30) return out;
    }
  }
  return out;
}
function itemFromFood(f, unit, amt, meal) {
  const ug = unit === "gramos" ? 1 : ((f.u.find(u => u[0] === unit) || f.u[0])[1]);
  return { id: uid(), meal, name: f.n, a: amt, u: unit, g: Math.max(0, amt * ug), b: f.b.slice() };
}

/* ---------- Toast ---------- */
let undoFn = null;
function toast(t, undo) {
  const e = $("#toast"); e.innerHTML = ""; e.append(document.createTextNode(t));
  undoFn = undo || null;
  if (undo) { const b = document.createElement("button"); b.textContent = "Deshacer"; b.onclick = () => { if (undoFn) undoFn(); undoFn = null; e.classList.remove("show"); }; e.append(b); }
  e.classList.add("show"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("show"), undo ? 5000 : 2200);
}

/* ---------- Estado de UI ---------- */
let tab = "diario", day = today(), planDay = today(), progRange = 30, openMenu = null, stripMoved = false;

/* ---------- Gráficos ---------- */
function svgEl(w, h) { return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img">`; }
const charts = new Map();
const chartRO = new ResizeObserver(es => { for (const e of es) { const c = charts.get(e.target); if (c) c(); } });
function mountChart(el, draw) { charts.set(el, () => draw(el.clientWidth || 320)); chartRO.observe(el); draw(el.clientWidth || 320); }
function tipOn(el, html, x, y) { let t = el.querySelector(".tip"); if (!t) { t = document.createElement("div"); t.className = "tip"; el.append(t); } t.textContent = html; t.style.left = clamp(x, 60, el.clientWidth - 60) + "px"; t.style.top = y + "px"; t.classList.add("on"); }
function tipOff(el) { const t = el.querySelector(".tip"); if (t) t.classList.remove("on"); }

function lineChart(el, pts, goal, avgPts) {
  mountChart(el, W => {
    const H = 210, L = 38, R = 12, T = 14, B = 24;
    if (!pts.length) { el.innerHTML = `<p class="note">Registra tu peso para ver la gráfica.</p>`; return; }
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y).concat(goal ? [goal] : []);
    let x0 = Math.min(...xs), x1 = Math.max(...xs); if (x0 === x1) { x0 -= 864e5 * 3; x1 += 864e5 * 3; }
    let y0 = Math.floor(Math.min(...ys) - 1), y1 = Math.ceil(Math.max(...ys) + 1);
    const X = x => L + (x - x0) / (x1 - x0) * (W - L - R), Y = y => T + (y1 - y) / (y1 - y0) * (H - T - B);
    const step = Math.max(1, Math.ceil((y1 - y0) / 4));
    let s = svgEl(W, H);
    for (let v = y0; v <= y1; v += step) s += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}</text>`;
    const ticks = Math.min(5, pts.length);
    for (let i = 0; i < ticks; i++) { const x = x0 + (x1 - x0) * i / Math.max(1, ticks - 1); s += `<text class="ax" x="${X(x)}" y="${H - 6}" text-anchor="middle">${esc(fmtShort(iso(new Date(x))))}</text>`; }
    if (goal) s += `<line x1="${L}" x2="${W - R}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="6 5"/><text class="ax" x="${W - R}" y="${Y(goal) - 6}" text-anchor="end">Meta ${goal} kg</text>`;
    if (avgPts && avgPts.length > 1) s += `<path d="${avgPts.map((p, i) => (i ? "L" : "M") + X(p.x) + " " + Y(p.y)).join("")}" fill="none" stroke="var(--P)" stroke-width="2.5" stroke-linejoin="round"/>`;
    s += `<path d="${pts.map((p, i) => (i ? "L" : "M") + X(p.x) + " " + Y(p.y)).join("")}" fill="none" stroke="var(--mut)" stroke-width="1.5" stroke-opacity=".6"/>`;
    s += pts.map(p => `<circle cx="${X(p.x)}" cy="${Y(p.y)}" r="4" fill="var(--ink)" stroke="var(--bg)" stroke-width="2"/>`).join("");
    s += `<rect x="${L}" y="0" width="${W - L - R}" height="${H}" fill="transparent" class="hit"/></svg>`;
    el.innerHTML = s;
    const hit = el.querySelector(".hit");
    const move = ev => { const bx = el.getBoundingClientRect(); const mx = ev.clientX - bx.left; let best = pts[0]; for (const p of pts) if (Math.abs(X(p.x) - mx) < Math.abs(X(best.x) - mx)) best = p; tipOn(el, `${fmtDay(iso(new Date(best.x)))}: ${best.y} kg`, X(best.x), Y(best.y) - 6); };
    hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move); hit.addEventListener("pointerleave", () => tipOff(el));
  });
}
function barChart(el, bars, goal) {
  mountChart(el, W => {
    const H = 180, L = 40, R = 8, T = 12, B = 24;
    const max = Math.max(goal * 1.3, ...bars.map(b => b.v)) || 1;
    const bw = (W - L - R) / bars.length;
    const Y = v => T + (1 - v / max) * (H - T - B);
    let s = svgEl(W, H);
    for (const v of [0, Math.round(max / 2 / 100) * 100, Math.round(max / 100) * 100]) s += `<line class="gridl" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text class="ax" x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${nf(v)}</text>`;
    bars.forEach((b, i) => {
      const x = L + i * bw + 2, w = Math.max(3, bw - 4), h = Math.max(0, Y(0) - Y(b.v));
      const fill = b.v > goal * 1.1 ? "var(--red)" : b.v >= goal * 0.9 ? "var(--aji)" : "var(--mut)";
      if (b.v > 0) s += `<path d="M${x} ${Y(0)}V${Y(0) - h + Math.min(4, h)}q0 -4 4 -4h${w - 8}q4 0 4 4V${Y(0)}z" fill="${fill}" fill-opacity="${b.v >= goal * 0.9 ? 1 : .55}"/>`;
      if (bars.length <= 14 && ((bars.length - 1 - i) % (bars.length > 7 ? 2 : 1) === 0)) s += `<text class="ax" x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${esc(b.label)}</text>`;
    });
    s += `<line x1="${L}" x2="${W - R}" y1="${Y(goal)}" y2="${Y(goal)}" stroke="var(--ink)" stroke-width="2"/>`;
    s += `<rect x="${L}" y="0" width="${W - L - R}" height="${H}" fill="transparent" class="hit"/></svg>`;
    el.innerHTML = s;
    const hit = el.querySelector(".hit");
    const move = ev => { const bx = el.getBoundingClientRect(); const i = clamp(Math.floor((ev.clientX - bx.left - L) / bw), 0, bars.length - 1); const b = bars[i]; tipOn(el, b.tip, L + i * bw + bw / 2, Y(b.v) - 6); };
    hit.addEventListener("pointermove", move); hit.addEventListener("pointerdown", move); hit.addEventListener("pointerleave", () => tipOff(el));
  });
}
function ring(val, goal, color, label, unit) {
  const pct = goal ? val / goal : 0, R = 34, C = 2 * Math.PI * R, dash = C * clamp(pct, 0, 1);
  const over = pct > 1.1;
  return `<div><div class="ring"><svg viewBox="0 0 84 84" aria-hidden="true"><circle class="bgc" cx="42" cy="42" r="${R}" fill="none" stroke="var(--track)" stroke-width="9"/>${dash > 0.5 ? `<circle cx="42" cy="42" r="${R}" fill="none" stroke="${over ? "var(--red)" : color}" stroke-width="9" stroke-linecap="round" stroke-dasharray="${dash} ${C}" transform="rotate(-90 42 42)"/>` : ""}</svg><div class="rv">${r0(val)}<small>/ ${r0(goal)} ${unit}</small></div></div><div class="rl">${label}</div></div>`;
}
const mbar = (label, v, goal, unit, limit) => `<div class="mbar"><span>${label}</span><div class="t"><i class="${limit && v > goal ? "over" : ""}" style="width:${clamp(v / (goal || 1) * 100, 0, 100)}%"></i></div><span class="v">${nf(v)} / ${nf(goal)} ${unit}</span></div>`;

/* ---------- Coach ---------- */
function coachToday() {
  const g = G(), n = sumN(dayItems(day)), h = new Date().getHours(), isToday = day === today(), out = [];
  const w = dayDoc(day).water || 0;
  if (!dayItems(day).length) out.push(isToday ? "Empieza registrando tu desayuno. Registrar todo, aunque te salgas del plan, es lo que más ayuda a llegar a tu meta." : "No registraste nada este día.");
  if (n[0] > g.k * 1.05) out.push(`Te pasaste ${nf(n[0] - g.k)} kcal. No pasa nada: mañana vuelve a tu plan normal, sin compensar comiendo menos.`);
  else if (isToday && h >= 15 && dayItems(day).length && n[1] < g.p * 0.5) out.push(`Vas con ${r0(n[1])} g de proteína de ${g.p} g. En la tarde suma una lata de atún o 2 huevos, y en la cena una buena porción de pollo o pescado.`);
  if (n[6] > g.na) out.push(`Hoy vas alto en sodio (${nf(n[6])} mg). Eso hincha la cara: toma más agua y en la cena usa menos sal.`);
  if (isToday && h >= 16 && w < g.w / 2) out.push(`Llevas ${w} vasos de agua. Ponte una botella al lado y termina la meta antes de dormir.`);
  if (out.length < 2 && n[0] > 0 && n[0] <= g.k * 1.05 && n[1] >= g.p * 0.9) out.push("Vas muy bien hoy: proteína completa y dentro de tus calorías. Así se baja grasa sin perder músculo.");
  return out.slice(0, 2);
}
function coachWeek() {
  const g = G(), out = [];
  const days = [...Array(7)].map((_, i) => addDays(today(), -i)).filter(d => dayItems(d).length);
  if (days.length < 3) return ["Registra al menos 3 días esta semana y aquí te daré consejos según lo que comes."];
  const avg = days.map(d => sumN(dayItems(d))).reduce((t, n) => t.map((v, i) => v + n[i] / days.length), [0,0,0,0,0,0,0]);
  out.push(`Registraste ${days.length} de los últimos 7 días.${days.length < 6 ? " Intenta registrar todos: los días sin registrar suelen ser los que más suman." : " Buena constancia."}`);
  if (avg[0] > g.k * 1.08) out.push(`Promedias ${nf(avg[0])} kcal, ${nf(avg[0] - g.k)} por encima de tu meta. Revisa bebidas, aceite y salidas: ahí suele estar la diferencia.`);
  else if (avg[0] < g.k * 0.8) out.push(`Promedias ${nf(avg[0])} kcal, bastante debajo de tu meta. Comer muy poco te quita músculo y energía para entrenar: sube un poco las porciones.`);
  else out.push(`Promedias ${nf(avg[0])} kcal: estás dentro de tu meta.`);
  if (avg[1] < g.p * 0.85) out.push(`Tu proteína promedio es ${r0(avg[1])} g (meta ${g.p} g). Agrega una porción extra al día: atún, yogur griego, huevos o un scoop de whey.`);
  if (avg[4] < g.fi * 0.7) out.push(`La fibra va baja (${r0(avg[4])} g). Suma menestras 2 a 3 veces por semana y verdura en almuerzo y cena.`);
  if (avg[6] > g.na) out.push(`El sodio promedio está alto (${nf(avg[6])} mg). Menos embutidos, sopas instantáneas y sal al cocinar.`);
  const ws = docs("weight").sort((a, b) => a.date < b.date ? -1 : 1);
  if (ws.length >= 3) {
    const rate = weightRate(ws);
    const w = ws[ws.length - 1].kg;
    if (rate !== null) {
      if (rate < -w * 0.01) out.push(`Estás bajando ${Math.abs(rate).toFixed(1)} kg por semana, más del 1 % de tu peso. Es muy rápido: sube unas 150 kcal para no perder músculo.`);
      else if (rate > -0.1 && (cur() || {}).obj === "bajar" && ws.length >= 4) out.push("Tu peso casi no se mueve en las últimas semanas. Si registras todo bien, baja unas 150 kcal o suma 2.000 pasos al día.");
    }
  }
  const hb = days.filter(d => (dayDoc(d).hab || {}).creatina).length;
  if (hb && hb < days.length) out.push(`Tomaste creatina ${hb} de ${days.length} días. Funciona por constancia: tómala todos los días, aunque no entrenes.`);
  return out;
}
function weightRate(ws) {
  const cut = Date.now() - 35 * 864e5;
  const pts = ws.map(w => ({ x: parse(w.date).getTime(), y: w.kg })).filter(p => p.x >= cut);
  if (pts.length < 2) return null;
  const mx = pts.reduce((a, p) => a + p.x, 0) / pts.length, my = pts.reduce((a, p) => a + p.y, 0) / pts.length;
  const num = pts.reduce((a, p) => a + (p.x - mx) * (p.y - my), 0), den = pts.reduce((a, p) => a + (p.x - mx) ** 2, 0);
  if (!den) return null;
  return num / den * 7 * 864e5;
}

/* ---------- Vistas ---------- */
const TITLES = { diario: "Diario", plan: "Plan de comidas", gym: "Gym", progreso: "Progreso", compras: "Lista de compras", mas: "Más" };
const VIEWS = ["diario", "plan", "gym", "progreso", "compras", "mas"];
function render() {
  const p = cur();
  $("#profBtn").textContent = p ? p.name + " ▾" : "Perfil";
  $("#title").textContent = TITLES[tab];
  if (!p) return;
  ({ diario: rDiario, plan: rPlan, gym: () => window.GYM && GYM.render($("#v-gym")), progreso: rProgreso, compras: rCompras, mas: rMas })[tab]();
}

function rDiario() {
  const g = G(), items = dayItems(day), n = sumN(items), left = g.k - n[0], dd = dayDoc(day), p = cur();
  const strip = [...Array(24)].map((_, i) => addDays(today(), i - 20));
  const has = new Set(loggedDays());
  const fast = D.fast || {};
  const fastOn = !!fast.start;
  $("#v-diario").innerHTML = `
  <div class="hero"><div class="wrap">
    <div class="days" id="strip">${strip.map(d => { const dt = parse(d); return `<button data-act="day" data-d="${d}" class="${d === day ? "sel" : ""} ${has.has(d) ? "has" : ""}" aria-label="${esc(fmtDay(d))}">${WD[dt.getDay()]}<b>${dt.getDate()}</b></button>`; }).join("")}</div>
    <div class="herogrid">
      <div>
        <div class="big">${nf(Math.abs(left))}<small>${left >= 0 ? "kcal te quedan" : "kcal por encima de tu meta"}${day !== today() ? " · " + esc(fmtDay(day)) : ""}</small></div>
        <div class="kline">Meta ${nf(g.k)} · Comido ${nf(n[0])}</div>
      </div>
      <div class="rings">${ring(n[1], g.p, "var(--P)", "Proteína", "g")}${ring(n[2], g.c, "var(--C)", "Carbos", "g")}${ring(n[3], g.f, "var(--F)", "Grasa", "g")}</div>
    </div>
  </div></div>
  <div class="wrap">
    ${!p.sex ? `<div class="banner" style="margin-top:14px"><span>Completa tus datos para calcular tus metas exactas.</span><button class="primary" data-act="profile">Completar</button></div>` : ""}
    <div class="sec" style="padding-bottom:0">${coachToday().map(t => `<div class="coach">${esc(t)}</div>`).join("")}</div>
    <div id="meals">${MEALS.map(([id, name]) => {
      const li = items.filter(x => x.meal === id), k = sumN(li)[0];
      return `<div class="meal"><div class="meal-h"><h3>${name}</h3><div class="acts"><span class="mk">${nf(k)} kcal</span>
        <div class="menu"><button class="icon ghost" data-act="mmenu" data-m="${id}" aria-label="Opciones de ${name}"><svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button>
        ${openMenu === id ? `<div class="pop"><button data-act="copyY" data-m="${id}">Copiar de ayer</button><button data-act="saveCombo" data-m="${id}">Guardar como comida frecuente</button><button data-act="clearMeal" data-m="${id}" class="danger">Vaciar</button></div>` : ""}</div></div></div>
        <ul class="items">${li.map(x => { const nn = nOf(x); return `<li><button class="ghost nm" style="border:0;text-align:start;padding:0;min-height:44px;font-weight:500" data-act="editItem" data-id="${esc(x.id)}">${esc(x.name)}<small>${esc(fmtQty(x))} · ${nf(nn[0])} kcal · P ${r0(nn[1])} · C ${r0(nn[2])} · G ${r0(nn[3])}</small></button><button class="icon ghost" data-act="delItem" data-id="${esc(x.id)}" aria-label="Quitar ${esc(x.name)}">×</button></li>`; }).join("")}</ul>
        <div class="addrow"><button class="add" data-act="add" data-m="${id}">+ Añadir</button><button class="add cam" data-act="addFoto" data-m="${id}" aria-label="Foto con IA para ${name}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>Foto IA</button></div></div>`;
    }).join("")}</div>
    <div class="sec stack">
      <div class="card"><div class="row" style="justify-content:space-between"><h3>Agua</h3><span class="note">${dd.water || 0} de ${g.w} vasos · ${r1((dd.water || 0) * 0.25)} L</span></div>
        <div class="water" style="margin-top:8px">${[...Array(g.w)].map((_, i) => `<button data-act="water" data-w="${i + 1}" class="${i < (dd.water || 0) ? "on" : ""}" aria-label="${i + 1} vasos">${i + 1}</button>`).join("")}</div></div>
      <div class="card"><h3>Hábitos del día</h3>
        <div class="habits" style="margin-top:8px">${HABITS.map(([k, l]) => `<button data-act="hab" data-h="${k}" aria-pressed="${!!(dd.hab || {})[k]}">${l}</button>`).join("")}</div>
        <label style="margin-top:10px">Pasos de hoy<input type="number" inputmode="numeric" min="0" max="100000" data-ch="steps" value="${dd.steps ?? ""}" placeholder="Ej: 8000"></label></div>
      <div class="card"><h3>Micronutrientes</h3>
        ${mbar("Fibra", n[4], g.fi, "g")}${mbar("Azúcar", n[5], g.su, "g", true)}${mbar("Sodio", n[6], g.na, "mg", true)}
        <p class="note" style="margin:6px 0 0">La fibra es meta mínima. El azúcar y el sodio, límite máximo.</p></div>
      <div class="card fast"><div><h3>Ayuno</h3><span class="note">${fastOn ? "Meta " + (fast.target || 16) + " h · desde " + new Date(fast.start).toLocaleTimeString("es-PE", { hour: "2-digit", minute: "2-digit" }) : "Opcional. Cuenta las horas entre tu cena y tu primera comida."}</span></div>
        <div style="text-align:end">${fastOn ? `<b id="fastT">${fastElapsed()}</b><br><button data-act="fastStop">Terminar</button>` : `<div class="row"><select data-ch="fastTarget" aria-label="Horas de ayuno" style="width:auto">${[12, 14, 16, 18].map(h => `<option ${h === (fast.target || 14) ? "selected" : ""}>${h}</option>`).join("")}</select><button class="primary" data-act="fastStart">Empezar</button></div>`}</div></div>
      <p class="note">Los valores nutricionales son aproximados. Esta app no reemplaza la consulta con un nutricionista o médico.</p>
    </div>
  </div>`;
  if (!stripMoved) { const s = $("#strip"), sel = s.querySelector(".sel"); if (sel) s.scrollLeft = sel.offsetLeft - s.clientWidth / 2 + sel.clientWidth / 2; stripMoved = true; }
}
function fmtQty(x) { if (x.u === "porción" && !x.b[2] && !x.b[3] && x.g === 100 * x.a) return r1(x.a) + " porción"; return x.u === "gramos" ? r0(x.g) + " g" : `${r1(x.a)} ${plural(x.u, x.a)} (${r0(x.g)} g)`; }
function fastElapsed() { const f = D.fast || {}; if (!f.start) return ""; const m = Math.floor((Date.now() - f.start) / 60000); return Math.floor(m / 60) + ":" + pad(m % 60); }
setInterval(() => { const e = $("#fastT"); if (e) e.textContent = fastElapsed(); }, 30000);

/* Plan */
function planFor(d) {
  const ov = (D.plan && D.plan.ov && D.plan.ov[d]) || {}, seed = (D.plan && D.plan.seed) || 0;
  const n = Math.floor(parse(d).getTime() / 864e5);
  const meals = MEALS.map(([m]) => { const opts = window.PLAN_T[m]; const i = ov[m] ?? ((n + seed + m.length) % opts.length); return { m, i, name: opts[i][0], ing: opts[i][1].map(x => x.slice()) }; });
  const isP = f => BY[f] && BY[f].cat === "Proteínas";
  let KP = 0, PT = 0, KO = 0;
  for (const m of meals) for (const [f, g] of m.ing) { if (!BY[f]) continue; if (isP(f)) { KP += BY[f].b[0] * g / 100; } else KO += BY[f].b[0] * g / 100; PT += BY[f].b[1] * g / 100; }
  const g0 = G(), PO = PT - meals.reduce((a, m) => a + m.ing.filter(([f]) => isP(f)).reduce((b, [f, g]) => b + BY[f].b[1] * g / 100, 0), 0);
  const sp = clamp((g0.p - PO) / ((PT - PO) || 1), 0.5, 1.6);
  const so = clamp((g0.k - KP * sp) / (KO || 1), 0.5, 2.2);
  // Porciones reales: huevos, frutas, latas, potes enteros; lo demás en gramos redondos
  for (const m of meals) m.ing = m.ing.map(([f, g]) => [f, snapG(f, g * (isP(f) ? sp : so))]);
  // Ajuste fino: los carbos en gramos corrigen lo que movió el redondeo
  const kOf = (f, g) => BY[f] ? BY[f].b[0] * g / 100 : 0;
  const all = meals.flatMap(m => m.ing), adj = all.filter(([f]) => BY[f] && !isP(f) && !cntUnit(f) && !f.startsWith("Aceite"));
  const tk = all.reduce((a, [f, g]) => a + kOf(f, g), 0), ka = adj.reduce((a, [f, g]) => a + kOf(f, g), 0);
  if (ka > 0) { const r = clamp(1 + (g0.k - tk) / ka, 0.6, 1.6); for (const x of adj) x[1] = snapG(x[0], x[1] * r); }
  for (const m of meals) m.n = m.ing.reduce((t, [f, g]) => t.map((v, i) => v + (BY[f] ? BY[f].b[i] * g / 100 : 0)), [0,0,0,0,0,0,0]);
  return meals;
}
const COUNT = new Set(["unidad","lata","pote","tajada","scoop","mazorca","trozo","presa","paquete","tableta","bolsa","botella","cuarto de pollo"]);
function cntUnit(f) { const u = BY[f] && BY[f].u[0]; return u && COUNT.has(u[0]) ? u : null; }
function snapG(f, g) { const u = cntUnit(f); if (u) return Math.max(1, Math.round(g / u[1])) * u[1]; const st = g < 40 ? 5 : 10; return Math.max(st, Math.round(g / st) * st); }
function plural(u, q) { if (Math.abs(q - 1) < 0.01) return u; const [w, ...rest] = u.split(" "); return [w + (/[dlnrz]$/.test(w) ? "es" : /[aeiouó]$/.test(w) ? "s" : (w === "g" ? "" : "s")), ...rest].join(" "); }
const isLiquid = f => BY[f] && (BY[f].cat === "Bebidas" || /^(Leche|Yogur bebible)/.test(f));
function niceQty(f, g, buy) {
  const u = cntUnit(f);
  if (u) { const q = buy ? Math.max(1, Math.ceil(g / u[1] - 0.1)) : Math.max(1, Math.round(g / u[1])); return q + " " + plural(u[0], q) + (buy || u[0] === "lata" ? "" : ` (${r0(q * u[1])} g)`); }
  if (isLiquid(f)) return buy ? Math.max(1, Math.ceil(g / 1000)) + " L" : (g >= 1000 ? r1(g / 1000) + " L" : r0(g) + " ml");
  if (buy) return g >= 1000 ? r1(Math.ceil(g / 250) * 0.25) + " kg" : Math.ceil(g / 50) * 50 + " g";
  return g >= 1000 ? r1(g / 1000) + " kg" : r0(g) + " g";
}
function rPlan() {
  const g = G(), days = [...Array(7)].map((_, i) => addDays(today(), i));
  if (!days.includes(planDay)) planDay = today();
  const meals = planFor(planDay), tot = meals.reduce((t, m) => t.map((v, i) => v + m.n[i]), [0,0,0,0,0,0,0]);
  $("#v-plan").innerHTML = `<div class="sec stack">
    <p class="note" style="margin:0">Plan de comida peruana armado a tu meta de ${nf(g.k)} kcal. Las porciones se ajustan solas a tus calorías. Toca "Cambiar" para ver otra opción.</p>
    <div class="dayseg">${days.map(d => `<button data-act="planDay" data-d="${d}" aria-pressed="${d === planDay}">${d === today() ? "Hoy" : esc(fmtDay(d))}</button>`).join("")}</div>
    <div class="card"><div class="nut"><div><b>${nf(meals.reduce((a, m) => a + Math.round(m.n[0]), 0))}</b><span>kcal</span></div><div class="p"><b>${meals.reduce((a, m) => a + Math.round(m.n[1]), 0)}</b><span>proteína g</span></div><div class="c"><b>${r0(tot[2])}</b><span>carbos g</span></div><div class="f"><b>${r0(tot[3])}</b><span>grasa g</span></div></div></div>
    <div>${meals.map(m => `<div class="pmeal"><div><span class="note">${mealName(m.m)}</span><h3>${esc(m.name)}</h3><small>${m.ing.map(([f, gr]) => esc(f) + " " + esc(niceQty(f, gr))).join(" · ")}</small><small>${nf(m.n[0])} kcal · P ${r0(m.n[1])} g</small></div>
      <div class="b"><button data-act="planSwap" data-m="${m.m}">Cambiar</button><button class="primary" data-act="planLog" data-m="${m.m}">Registrar</button></div></div>`).join("")}</div>
    <div class="row"><button class="primary" data-act="planLogAll">Registrar todo el día</button><button data-act="planShop">Enviar la semana a compras</button><button data-act="planShuffle">Generar otro plan</button></div>
  </div>`;
}

/* Progreso */
function rProgreso() {
  const g = G(), p = cur();
  const ws = docs("weight").sort((a, b) => a.date < b.date ? -1 : 1);
  const last = ws[ws.length - 1], first = ws[0];
  const has = loggedDays();
  const hs = new Set(has); let streak = 0; for (let d = hs.has(today()) ? today() : addDays(today(), -1); hs.has(d) && streak < 3650; d = addDays(d, -1)) streak++;
  const cut = progRange ? Date.now() - progRange * 864e5 : 0;
  const pts = ws.map(w => ({ x: parse(w.date).getTime(), y: w.kg })).filter(p => p.x >= cut);
  const avgPts = pts.map((pt, i) => { const win = pts.filter(q => q.x <= pt.x && q.x > pt.x - 7 * 864e5); return { x: pt.x, y: r1(win.reduce((a, q) => a + q.y, 0) / win.length) }; });
  const rate = ws.length >= 2 ? weightRate(ws) : null;
  let proj = "";
  if (rate !== null && last && p.goalW && Math.abs(rate) > 0.05 && Math.sign(p.goalW - last.kg) === Math.sign(rate)) { const wk = (p.goalW - last.kg) / rate; const dt = new Date(); dt.setDate(dt.getDate() + Math.round(wk * 7)); proj = `A este ritmo (${rate > 0 ? "+" : ""}${rate.toFixed(2)} kg por semana) llegarías a ${p.goalW} kg cerca del ${dt.toLocaleDateString("es-PE", { day: "numeric", month: "long", year: "numeric" })}.`; }
  else if (rate !== null) proj = `Ritmo de las últimas 5 semanas: ${rate > 0 ? "+" : ""}${rate.toFixed(2)} kg por semana.`;
  const d14 = [...Array(14)].map((_, i) => addDays(today(), i - 13));
  const bars = d14.map(d => { const n = sumN(dayItems(d)); return { label: fmtShort(d), v: n[0], tip: `${fmtDay(d)}: ${nf(n[0])} kcal · P ${r0(n[1])} g` }; });
  const logged7 = d14.slice(7).filter(d => dayItems(d).length);
  const avg = logged7.length ? logged7.map(d => sumN(dayItems(d))).reduce((t, n) => t.map((v, i) => v + n[i] / logged7.length), [0,0,0,0,0,0,0]) : [0,0,0,0,0,0,0];
  const inRange = d14.filter(d => { const k = sumN(dayItems(d))[0]; return k && k >= g.k * 0.9 && k <= g.k * 1.1; }).length;
  const ms = docs("measure").sort((a, b) => a.date < b.date ? 1 : -1);
  const MS = [["cintura","Cintura"],["cadera","Cadera"],["pecho","Pecho"],["brazo","Brazo"],["muslo","Muslo"]];
  $("#v-progreso").innerHTML = `<div class="sec stack">
    <div class="kpis"><div class="kpi"><b>${last ? last.kg + " kg" : "—"}</b><span>Peso actual</span></div><div class="kpi"><b>${ws.length > 1 ? (last.kg - first.kg > 0 ? "+" : "") + r1(last.kg - first.kg) + " kg" : "—"}</b><span>Desde el inicio</span></div><div class="kpi"><b>${streak} ${streak === 1 ? "día" : "días"}</b><span>Racha registrando</span></div></div>
    <div class="card"><div class="row" style="justify-content:space-between"><h3>Peso</h3><div class="seg" style="flex:0 0 auto">${[[30,"1 mes"],[90,"3 meses"],[0,"Todo"]].map(([v, l]) => `<button data-act="range" data-v="${v}" aria-pressed="${progRange === v}">${l}</button>`).join("")}</div></div>
      <div class="legend" style="margin:8px 0"><span><i style="background:var(--P)"></i>Promedio de 7 días</span><span><i style="background:var(--mut)"></i>Pesajes</span>${p.goalW ? `<span><i style="background:var(--ok)"></i>Meta</span>` : ""}</div>
      <div class="chart" id="wChart"></div>
      <p class="note">${esc(proj) || "Pésate 1 vez por semana, el mismo día y en ayunas. Lo que importa es la tendencia, no un día suelto."}</p>
      <form class="row" data-form="weight"><input type="date" name="d" value="${today()}" aria-label="Fecha"><input type="number" name="kg" step="0.1" min="30" max="300" inputmode="decimal" placeholder="Peso en kg" aria-label="Peso en kg" required><button class="primary">Guardar</button></form>
      ${ws.length ? `<details style="margin-top:8px"><summary>Ver todos los pesajes (${ws.length})</summary><table><thead><tr><th>Fecha</th><th class="n">Peso</th><th class="n">Cambio</th><th></th></tr></thead><tbody>${ws.slice().reverse().map((w, i, arr) => { const pr = arr[i + 1]; const c = pr ? w.kg - pr.kg : null; return `<tr><td>${esc(fmtDay(w.date))}</td><td class="n">${esc(w.kg)} kg</td><td class="n">${c === null ? "" : (c > 0 ? "+" : "") + c.toFixed(1)}</td><td class="n"><button class="icon ghost" data-act="delW" data-d="${esc(w.date)}" aria-label="Borrar">×</button></td></tr>`; }).join("")}</tbody></table></details>` : ""}
    </div>
    <div class="card"><h3>Calorías, últimos 14 días</h3><p class="note" style="margin:4px 0 8px">La línea es tu meta (${nf(g.k)} kcal). Amarillo: dentro de la meta. Rojo: más de 10 % por encima. Gris: debajo.</p>
      <div class="chart" id="kChart"></div>
      <p class="note">${inRange} de 14 días dentro de tu meta (±10 %).</p></div>
    <div class="card"><h3>Promedio de los últimos 7 días</h3>${logged7.length ? mbar("Calorías", avg[0], g.k, "kcal", true) + mbar("Proteína", avg[1], g.p, "g") + mbar("Carbos", avg[2], g.c, "g") + mbar("Grasa", avg[3], g.f, "g") + mbar("Fibra", avg[4], g.fi, "g") + mbar("Sodio", avg[6], g.na, "mg", true) : `<p class="note">Aún no hay días registrados esta semana.</p>`}</div>
    <div><h3 style="margin-bottom:8px">Tu coach de la semana</h3>${coachWeek().map(t => `<div class="coach">${esc(t)}</div>`).join("")}</div>
    <div class="card"><h3>Medidas (cm)</h3><p class="note" style="margin:4px 0 8px">La cintura es la mejor señal de que estás bajando grasa, incluso si la balanza no se mueve. Mídela a la altura del ombligo.</p>
      <form class="stack" data-form="measure"><div class="grid3">${MS.map(([k, l]) => `<label>${l}<input type="number" step="0.5" inputmode="decimal" name="${k}" min="10" max="250"></label>`).join("")}<label>Fecha<input type="date" name="d" value="${today()}"></label></div><button class="primary">Guardar medidas</button></form>
      ${ms.length ? `<div class="scroll" style="margin-top:10px"><table><thead><tr><th>Fecha</th>${MS.map(([, l]) => `<th class="n">${l}</th>`).join("")}<th></th></tr></thead><tbody>${ms.map(m => `<tr><td>${esc(fmtShort(m.date))}</td>${MS.map(([k]) => `<td class="n">${m[k] ?? "—"}</td>`).join("")}<td class="n"><button class="icon ghost" data-act="delM" data-d="${esc(m.date)}" aria-label="Borrar">×</button></td></tr>`).join("")}</tbody></table></div>` : ""}</div>
    <div class="card"><div class="row" style="justify-content:space-between"><h3>Fotos de progreso</h3><label class="chip primary" style="display:inline-flex;align-items:center;padding:0 14px;border-radius:999px;min-height:40px;cursor:pointer">Añadir foto<input type="file" accept="image/*" data-ch="photo" hidden></label></div>
      <p class="note" style="margin:4px 0 8px">Se guardan solo en este dispositivo. Tómalas cada 2 semanas con la misma luz y la misma pose.</p>
      <div id="photos"></div></div>
  </div>`;
  lineChart($("#wChart"), pts, p.goalW, avgPts);
  barChart($("#kChart"), bars, g.k);
  renderPhotos();
}

/* Fotos (IndexedDB) */
let dbp = null;
function idb() { if (!dbp) dbp = new Promise((res, rej) => { const r = indexedDB.open("plan-comidas", 1); r.onupgradeneeded = () => r.result.createObjectStore("fotos", { keyPath: "id" }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); return dbp; }
async function idbDo(mode, fn) { const db = await idb(); return new Promise((res, rej) => { const tx = db.transaction("fotos", mode); const out = fn(tx.objectStore("fotos")); tx.oncomplete = () => res(out && out.result); tx.onerror = () => rej(tx.error); }); }
let photoURLs = [];
async function renderPhotos() {
  const el = $("#photos"); if (!el) return;
  try {
    const all = ((await idbDo("readonly", s => s.getAll())) || []).filter(x => x.pid === P.cur).sort((a, b) => a.date < b.date ? -1 : 1);
    photoURLs.forEach(u => URL.revokeObjectURL(u)); photoURLs = [];
    if (!all.length) { el.innerHTML = `<p class="note">Todavía no hay fotos.</p>`; return; }
    const url = b => { const u = URL.createObjectURL(b); photoURLs.push(u); return u; };
    const f = all[0], l = all[all.length - 1];
    el.innerHTML = (all.length > 1 ? `<div class="cmp"><figure style="margin:0"><img src="${url(f.blob)}" alt="Primera foto"><figcaption class="note">Antes · ${esc(fmtShort(f.date))}</figcaption></figure><figure style="margin:0"><img src="${url(l.blob)}" alt="Última foto"><figcaption class="note">Ahora · ${esc(fmtShort(l.date))}</figcaption></figure></div><p class="note">Todas las fotos:</p>` : "") +
      `<div class="photos">${all.map(x => `<figure><img src="${url(x.blob)}" alt="Foto del ${esc(fmtDay(x.date))}"><figcaption>${esc(fmtShort(x.date))} <button class="ghost" style="min-height:28px;padding:0 6px;border:0" data-act="delPhoto" data-id="${esc(x.id)}" aria-label="Borrar foto">×</button></figcaption></figure>`).join("")}</div>`;
  } catch (e) { el.innerHTML = `<p class="note">Este navegador no permite guardar fotos.</p>`; }
}
async function addPhoto(file) {
  try {
    const bmp = await createImageBitmap(file);
    const s = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.82));
    await idbDo("readwrite", st => st.put({ id: uid(), pid: P.cur, date: today(), blob }));
    toast("Foto guardada"); renderPhotos();
  } catch (e) { toast("No se pudo guardar la foto"); }
}

/* Compras */
function rCompras() {
  const it = docs("shop");
  const done = it.filter(x => x.done).length;
  $("#v-compras").innerHTML = `<div class="sec stack">
    <p class="note" style="margin:0">${it.length ? `${done} de ${it.length} comprados.` : `Tu lista está vacía. Genérala desde tu plan de la semana o agrega productos a mano.`}</p>
    <div class="row"><button class="primary" data-act="planShop">Generar desde mi plan</button>${it.length ? `<button data-act="shopShare">Compartir</button><button data-act="shopReset">Desmarcar todo</button><button data-act="shopClear">Borrar marcados</button>` : ""}</div>
    <form class="row" data-form="shop"><input name="n" placeholder="Agregar producto" aria-label="Producto" required maxlength="60"><select name="c" aria-label="Categoría" style="flex:0 1 160px">${CATS.map(c => `<option>${c}</option>`).join("")}</select><button class="primary">Agregar</button></form>
    <div>${CATS.map(c => { const li = it.filter(x => (x.cat || "Otros") === c).sort((a, b) => (a.done - b.done) || (a.name > b.name ? 1 : -1)); if (!li.length) return "";
      return `<div class="shop-cat"><h3>${c}</h3>${li.map(x => `<label class="${x.done ? "done" : ""}"><input type="checkbox" data-ch="shopT" data-k="${esc(x.key)}" ${x.done ? "checked" : ""}><span>${esc(x.name)} ${x.qty ? `<em>${esc(x.qty)}</em>` : ""}</span><button type="button" class="icon ghost" data-act="shopDel" data-k="${esc(x.key)}" aria-label="Borrar ${esc(x.name)}">×</button></label>`).join("")}</div>`; }).join("")}</div>
  </div>`;
}

/* Más */
function rMas() {
  const p = cur(), g = G();
  $("#v-mas").innerHTML = `<div class="sec stack">
    <div class="card"><h3>${esc(p.name)}</h3><p class="note" style="margin:4px 0 10px">Meta diaria: ${nf(g.k)} kcal · proteína ${g.p} g · carbos ${g.c} g · grasa ${g.f} g · ${g.w} vasos de agua</p><button class="primary" data-act="profile">Editar datos y metas</button></div>
    <div class="list">
      <button class="li" data-act="profiles">Perfiles <small>${P.list.length} ${P.list.length === 1 ? "perfil" : "perfiles"}</small></button>
      <button class="li" data-act="myFoods">Mis alimentos <small>${docs("food").length}</small></button>
      <button class="li" data-act="recipes">Mis recetas <small>${docs("recipe").length}</small></button>
      <button class="li" data-act="combos">Comidas frecuentes <small>${docs("combo").length}</small></button>
      <button class="li" data-act="backup">Copia de seguridad <small>Descargar o restaurar</small></button>
    </div>
    <div class="card"><h3>Tema</h3><div class="seg" style="margin-top:8px">${[["auto","Automático"],["light","Claro"],["dark","Oscuro"]].map(([v, l]) => `<button data-act="theme" data-v="${v}" aria-pressed="${P.theme === v}">${l}</button>`).join("")}</div></div>
    <p class="note">Los datos se guardan en este dispositivo. Para pasarlos a otro, usa la copia de seguridad. Los alimentos escaneados vienen de Open Food Facts, una base de datos abierta. Los valores son aproximados y no reemplazan la consulta con un profesional de la salud.</p>
  </div>`;
}

/* ---------- Hojas (sheets) ---------- */
const S1 = $("#sheet"), S2 = $("#sheet2");
let scanStop = null;
function openSheet(dlg, html) { dlg.querySelector(".sheet").innerHTML = html; if (!dlg.open) dlg.showModal(); }
function closeSheet(dlg) { if (dlg.open) dlg.close(); }
S1.addEventListener("close", () => { if (scanStop) { scanStop(); scanStop = null; } });
const head = (t, closable = true) => `<div class="sheet-h"><h2>${esc(t)}</h2>${closable ? `<button class="icon" data-act="close" aria-label="Cerrar">✕</button>` : ""}</div>`;

/* Añadir alimento */
let addMeal = "des", addTab = "buscar", addQ = "", offRes = null, offBusy = false;
function openAdd(meal) { addMeal = meal; addTab = "buscar"; addQ = ""; offRes = null; drawAdd(true); }
function drawAdd(first) {
  const tabs = [["buscar","Buscar"],["foto","Foto IA"],["recientes","Recientes"],["favoritos","Favoritos"],["comidas","Frecuentes"],["escanear","Escanear"]];
  let body = "";
  if (addTab === "buscar") {
    body = `<input id="addQ" type="search" placeholder="Buscar: pollo, arroz, ceviche, yogur…" value="${esc(addQ)}" autocomplete="off" aria-label="Buscar alimento">
      <div class="flist" id="addList">${addListHTML()}</div><div class="stack" id="addExtra">${addExtraHTML()}</div>`;
  } else if (addTab === "recientes") {
    const rc = recents();
    body = `<div class="flist">${rc.length ? rc.map(x => { const n = nOf(x); return `<button data-act="quickRe" data-name="${esc(x.name)}"><span>${esc(x.name)}<br><span class="note">${esc(fmtQty(x))}</span></span><small>${nf(n[0])} kcal<br>+ añadir</small></button>`; }).join("") : `<p class="note" style="padding:12px">Lo que registres aparecerá aquí para añadirlo en un toque.</p>`}</div>`;
  } else if (addTab === "favoritos") {
    const fv = favs().map(foodByNameAny).filter(Boolean);
    body = `<div class="flist">${fv.length ? fv.map(foodRow).join("") : `<p class="note" style="padding:12px">Marca alimentos con la estrella para tenerlos aquí.</p>`}</div>`;
  } else if (addTab === "comidas") {
    const cs = docs("combo");
    body = `<div class="flist">${cs.length ? cs.map(c => { const n = sumN(c.items); return `<button data-act="addCombo" data-k="${esc(c.key)}"><span>${esc(c.name)}<br><span class="note">${c.items.map(i => esc(i.name)).join(", ")}</span></span><small>${nf(n[0])} kcal<br>+ añadir</small></button>`; }).join("") : `<p class="note" style="padding:12px">Desde el menú ⋯ de cada comida puedes guardarla como frecuente. Por ejemplo, tu desayuno de siempre.</p>`}</div>`;
  } else if (addTab === "foto") {
    body = fotoHTML();
  } else {
    body = `<video id="scanV" playsinline muted></video><p class="note" id="scanMsg">Apunta al código de barras del producto.</p>
      <form class="row" data-form="code"><input name="code" inputmode="numeric" placeholder="O escribe el código" aria-label="Código de barras" pattern="[0-9]{6,14}"><button class="primary">Buscar</button></form>`;
  }
  openSheet(S1, head("Añadir a " + mealName(addMeal).toLowerCase()) + `<div class="seg" role="tablist">${tabs.map(([v, l]) => `<button data-act="addTab" data-v="${v}" aria-pressed="${addTab === v}">${l}</button>`).join("")}</div>` + body);
  if (addTab === "buscar") { const i = $("#addQ"); i.addEventListener("input", debounce(() => { addQ = i.value; offRes = null; $("#addList").innerHTML = addListHTML(); $("#addExtra").innerHTML = addExtraHTML(); }, 150)); if (first) setTimeout(() => i.focus(), 50); }
  if (addTab === "escanear") startScan();
}

/* Foto con IA */
const CODE_K = "plan-comidas-codigo-ia";
let foto = null; // {img, note, busy, err, res:{dish, notes, items:[{...,on,g0}]}, needCode}
function fotoReset() { foto = { img: "", note: "", busy: false, err: "", res: null, needCode: false }; }
fotoReset();
const fotoN = it => { const f = (Number(it.g) || 0) / (it.g0 || 1); return [it.kcal, it.protein, it.carbs, it.fat, it.fiber, it.sugar, it.sodium_mg].map(v => (v || 0) * f); };
function fotoTotHTML() {
  const t = foto.res.items.filter(i => i.on).reduce((a, i) => fotoN(i).map((v, k) => a[k] + v), [0,0,0,0,0,0,0]);
  return `<b>${nf(t[0])} kcal</b> · P ${r0(t[1])} g · C ${r0(t[2])} g · G ${r0(t[3])} g`;
}
function fotoHTML() {
  if (foto.needCode) return `<p style="margin:0">Escribe el código de acceso de la IA. Solo se pide una vez en este celular.</p>
    <form class="row" data-form="aicode"><input name="c" autocomplete="off" placeholder="Código" aria-label="Código de acceso" required><button class="primary">Guardar</button></form>`;
  const pic = foto.img ? `<img class="fprev" src="${foto.img}" alt="Foto de tu comida">` : "";
  if (foto.busy) return `${pic}<p class="note" role="status" style="text-align:center">Analizando tu plato… puede tardar unos segundos.</p>`;
  if (foto.res) {
    const r = foto.res;
    if (!r.items.length) return `${pic}<p>No encontré comida en esta foto. Prueba con otra donde se vea el plato completo.</p><button data-act="fotoOtra">Otra foto</button>`;
    return `${pic}<h3 style="margin:4px 0 0">${esc(r.dish || "Tu plato")}</h3>${r.notes ? `<p class="note" style="margin:0">${esc(r.notes)}</p>` : ""}
      <ul class="fitems">${r.items.map((i, k) => { const n = fotoN(i); return `<li><label class="chk"><input type="checkbox" data-fi="${k}" ${i.on ? "checked" : ""}><span>${esc(i.name)}${i.confidence === "baja" ? ` <span class="tag">revisar</span>` : ""}<br><small id="fn${k}">${nf(n[0])} kcal · P ${r0(n[1])} · C ${r0(n[2])} · G ${r0(n[3])}</small></span></label>
        <label class="gin"><input type="number" inputmode="numeric" min="1" max="2000" step="1" value="${r0(i.g)}" data-fg="${k}" aria-label="Gramos de ${esc(i.name)}"> g</label></li>`; }).join("")}</ul>
      <p style="margin:0" id="ftot">${fotoTotHTML()}</p>
      <p class="note" style="margin:0">Es una estimación. Ajusta los gramos si sabes cuánto comiste.</p>
      <button class="primary" data-act="fotoAdd">Añadir a ${esc(mealName(addMeal).toLowerCase())}</button><button data-act="fotoOtra">Otra foto</button>`;
  }
  return `${pic}<p style="margin:0">Toma una foto de tu plato y la IA calcula las calorías, la proteína y los demás macros.</p>
    <div class="row"><label class="btn primary fpick">Tomar foto<input type="file" accept="image/*" capture="environment" data-ch="foto" hidden></label>
    <label class="btn fpick">Subir de galería<input type="file" accept="image/*" data-ch="foto" hidden></label></div>
    <label>Nota opcional<input id="fnote" maxlength="200" placeholder="Ej.: sin aceite, 2 cucharones de arroz" value="${esc(foto.note)}"></label>
    ${foto.err ? `<p class="err" role="alert">${esc(foto.err)}</p>` : ""}
    <p class="note" style="margin:0">Consejo: toma la foto desde arriba y con todo el plato a la vista. Saldrá más exacta.</p>`;
}
function shrink(file, max = 1024) {
  return new Promise((ok, no) => {
    const u = URL.createObjectURL(file), im = new Image();
    im.onload = () => { const s = Math.min(1, max / Math.max(im.width, im.height)); const c = document.createElement("canvas"); c.width = Math.round(im.width * s); c.height = Math.round(im.height * s); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL("image/jpeg", 0.82)); };
    im.onerror = () => { URL.revokeObjectURL(u); no(new Error("img")); };
    im.src = u;
  });
}
async function fotoSend() {
  foto.busy = true; foto.err = ""; foto.res = null; if (S1.open && addTab === "foto") drawAdd();
  try {
    const r = await fetch("/api/foto", { method: "POST", headers: { "content-type": "application/json", "x-app-code": localStorage.getItem(CODE_K) || "" }, body: JSON.stringify({ image: foto.img.split(",")[1], type: "image/jpeg", note: foto.note }) });
    const j = await r.json().catch(() => ({}));
    if (r.status === 401) { localStorage.removeItem(CODE_K); foto.needCode = true; }
    else if (!r.ok) foto.err = j.error || (r.status === 404 ? "La IA solo funciona en la app publicada (no en este archivo local)." : "No se pudo analizar la foto.");
    else foto.res = { dish: j.dish, notes: j.notes, items: (j.items || []).map(i => ({ ...i, g: Math.round(i.grams), g0: i.grams, on: true })) };
  } catch (e) { foto.err = navigator.onLine ? "No se pudo conectar con la IA. Inténtalo otra vez." : "Necesitas internet para analizar la foto."; }
  foto.busy = false; if (S1.open && addTab === "foto") drawAdd();
}
function searchFoods(q) {
  q = norm(q.trim()); if (!q) return [];
  const ws = q.split(/\s+/);
  return allFoods().map(f => { const n = norm(f.n); const s = n.startsWith(q) ? 0 : n.includes(q) ? 1 : ws.every(w => n.includes(w)) ? 2 : 9; return [s, f]; }).filter(x => x[0] < 9).sort((a, b) => a[0] - b[0]).slice(0, 60).map(x => x[1]);
}
function addListHTML() { const q = addQ.trim(); return q ? (searchFoods(q).map(foodRow).join("") || `<p class="note" style="padding:12px">No está en la lista de la app. Búscalo en internet o créalo.</p>`) : browseList(); }
function addExtraHTML() {
  const q = addQ.trim();
  return (q.length >= 3 ? `<div class="row"><button data-act="offSearch" ${offBusy ? "disabled" : ""}>${offBusy ? "Buscando en internet…" : "Buscar productos de marca en internet"}</button><button data-act="newFood">Crear alimento</button></div>` : `<button data-act="newFood">Crear alimento</button>`) +
    (offRes ? `<div class="flist">${offRes.length ? `<div class="gh">Productos de Open Food Facts</div>` + offRes.map((f, i) => `<button data-act="offPick" data-i="${i}"><span>${esc(f.n)}</span><small>${nf(f.b[0])} kcal / 100 g</small></button>`).join("") : `<p class="note" style="padding:12px">No encontré productos con ese nombre.</p>`}</div>` : "");
}
function browseList() {
  const groups = ["Mis recetas","Mis alimentos","Platos","Proteínas","Carbohidratos","Frutas","Verduras","Lácteos","Menestras","Grasas","Bebidas","Snacks"];
  const all = allFoods();
  return groups.map(g => { const li = all.filter(f => f.cat === g); return li.length ? `<div class="gh">${g}</div>` + li.map(foodRow).join("") : ""; }).join("");
}
function foodRow(f) { const u = f.u[0]; return `<button data-act="pick" data-id="${esc(f.id)}"><span>${esc(f.n)}<br><span class="note">1 ${esc(u[0])} (${r0(u[1])} g)</span></span><small>${nf(f.b[0] * u[1] / 100)} kcal<br>P ${r0(f.b[1] * u[1] / 100)} g</small></button>`; }
function foodByNameAny(n) { return allFoods().find(f => f.n === n); }
let offCache = [];

/* Detalle de alimento */
let det = null;
function openDetail(food, meal, item) {
  det = { food, meal, item, unit: item ? item.u : food.u[0][0], amt: item ? item.a : 1 };
  if (det.unit === "gramos" && item) det.amt = item.g;
  drawDetail();
}
function detItem() { const { food, unit, amt, meal } = det; return itemFromFood(food, unit, Number(amt) || 0, meal); }
function drawDetail() {
  const { food, item } = det, it = detItem(), n = nOf(it), fav = favs().includes(food.n);
  openSheet(S2, `${head(food.n)}
    <div class="row"><input type="number" id="dAmt" inputmode="decimal" step="0.25" min="0" value="${esc(det.amt)}" aria-label="Cantidad" style="flex:0 1 110px">
    <select id="dUnit" aria-label="Unidad">${food.u.map(([u, g]) => `<option value="${esc(u)}" ${u === det.unit ? "selected" : ""}>${esc(u)} (${r0(g)} g)</option>`).join("")}<option value="gramos" ${det.unit === "gramos" ? "selected" : ""}>gramos</option></select></div>
    <div class="nut" id="dNut">${nutBoxes(n)}</div>
    <p class="note" id="dMic" style="margin:0">Fibra ${r1(n[4])} g · Azúcar ${r1(n[5])} g · Sodio ${nf(n[6])} mg · ${r0(it.g)} g en total</p>
    <label>Comida<select id="dMeal">${MEALS.map(([m, l]) => `<option value="${m}" ${m === det.meal ? "selected" : ""}>${l}</option>`).join("")}</select></label>
    <div class="row"><button data-act="fav" aria-pressed="${fav}">${fav ? "★ En favoritos" : "☆ Favorito"}</button>${item ? `<button class="danger" data-act="detDel">Eliminar</button>` : ""}<button class="primary" style="flex:1" data-act="detSave">${item ? "Guardar cambios" : "Añadir"}</button></div>`);
  const upd = () => { det.amt = $("#dAmt").value; const nu = $("#dUnit").value; if (nu !== det.unit) { const g0 = detItem().g; det.unit = nu; const ug = nu === "gramos" ? 1 : food.u.find(u => u[0] === nu)[1]; det.amt = r1(g0 / ug) || 1; $("#dAmt").value = det.amt; } const x = detItem(), nn = nOf(x); $("#dNut").innerHTML = nutBoxes(nn); $("#dMic").textContent = `Fibra ${r1(nn[4])} g · Azúcar ${r1(nn[5])} g · Sodio ${nf(nn[6])} mg · ${r0(x.g)} g en total`; };
  $("#dAmt").addEventListener("input", upd); $("#dUnit").addEventListener("change", upd); $("#dMeal").addEventListener("change", e => det.meal = e.target.value);
}
const nutBoxes = n => `<div><b>${nf(n[0])}</b><span>kcal</span></div><div class="p"><b>${r1(n[1])}</b><span>proteína g</span></div><div class="c"><b>${r1(n[2])}</b><span>carbos g</span></div><div class="f"><b>${r1(n[3])}</b><span>grasa g</span></div>`;

/* Escáner */
async function startScan() {
  const v = $("#scanV"), msg = $("#scanMsg");
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = "Este navegador no permite usar la cámara. Escribe el código abajo."; return; }
  let stream = null, alive = true, timer = null, reader = null;
  scanStop = () => { alive = false; clearTimeout(timer); if (reader) try { reader.reset(); } catch (e) {} if (stream) stream.getTracks().forEach(t => t.stop()); };
  const found = code => { if (!alive) return; scanStop(); scanStop = null; if (navigator.vibrate) navigator.vibrate(80); lookupCode(code); };
  try {
    if ("BarcodeDetector" in window) {
      stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      v.srcObject = stream; await v.play();
      const bd = new BarcodeDetector({ formats: ["ean_13","ean_8","upc_a","upc_e","code_128"] });
      const loop = async () => { if (!alive) return; try { const r = await bd.detect(v); if (r.length) return found(r[0].rawValue); } catch (e) {} timer = setTimeout(loop, 250); };
      loop();
    } else {
      msg.textContent = "Cargando lector…";
      await loadScript("https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js");
      if (!alive) return;
      reader = new ZXing.BrowserMultiFormatReader();
      msg.textContent = "Apunta al código de barras del producto.";
      reader.decodeFromConstraints({ video: { facingMode: "environment" } }, v, res => { if (res) found(res.getText()); });
    }
  } catch (e) { msg.textContent = "No se pudo abrir la cámara. Revisa el permiso o escribe el código abajo."; }
}
function loadScript(src) { return new Promise((res, rej) => { if (document.querySelector(`script[src="${src}"]`)) return res(); const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; document.head.append(s); }); }

/* Open Food Facts */
function offToFood(p, code) {
  const nu = p.nutriments || {};
  const kcal = nu["energy-kcal_100g"] ?? (nu["energy_100g"] ? nu["energy_100g"] / 4.184 : null);
  if (kcal == null) return null;
  const na = nu.sodium_100g != null ? nu.sodium_100g * 1000 : nu.salt_100g != null ? nu.salt_100g * 400 : 0;
  const name = [p.product_name_es || p.product_name, (p.brands || "").split(",")[0]].filter(Boolean).join(" · ") || ("Producto " + code);
  const sq = Number(p.serving_quantity);
  return { id: "off:" + (code || p.code), cat: "Mis alimentos", n: name.slice(0, 70), b: [kcal, nu.proteins_100g || 0, nu.carbohydrates_100g || 0, nu.fat_100g || 0, nu.fiber_100g || 0, nu.sugars_100g || 0, na].map(v => Math.round(Number(v) * 10) / 10 || 0), u: sq > 0 ? [["porción", sq], ["100 g", 100]] : [["100 g", 100]], code: code || p.code, off: true };
}
async function fetchJSON(url, ms = 12000) { const ac = new AbortController(); const t = setTimeout(() => ac.abort(), ms); try { const r = await fetch(url, { signal: ac.signal }); if (!r.ok) throw new Error(r.status); return await r.json(); } finally { clearTimeout(t); } }
const OFF_F = "code,product_name,product_name_es,brands,nutriments,serving_quantity";
async function lookupCode(code) {
  code = String(code).replace(/\D/g, "");
  const mine = customFoods().find(f => f.code === code);
  if (mine) return openDetail(mine, addMeal);
  toast("Buscando el producto…");
  try {
    const j = await fetchJSON(`https://world.openfoodfacts.org/api/v2/product/${code}.json?fields=${OFF_F}`);
    const f = j && j.status === 1 && offToFood(j.product, code);
    if (f) openDetail(f, addMeal);
    else { toast("No encontré ese producto. Créalo con los datos de la etiqueta."); openFoodForm(null, code); }
  } catch (e) { toast("Sin conexión con la base de productos. Intenta de nuevo."); }
}
async function offSearch() {
  const q = addQ.trim(); if (q.length < 3) return;
  offBusy = true; drawAdd();
  try {
    const j = await fetchJSON(`https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=25&fields=${OFF_F}`, 15000);
    offRes = (j.products || []).map(p => offToFood(p, p.code)).filter(Boolean);
  } catch (e) { offRes = null; toast("No se pudo buscar en internet ahora."); }
  offBusy = false; offCache = offRes || []; if (S1.open) drawAdd();
}
function ensureSaved(food) {
  if (!food.off) return food;
  const ex = customFoods().find(f => f.code === food.code);
  if (ex) return ex;
  const k = "f-" + uid();
  put(k, { kind: "food", n: food.n, b: food.b, u: food.u, code: food.code, src: "off" }, true);
  return { ...food, id: "my:" + k, key: k, off: false };
}

/* Alimento propio */
function openFoodForm(key, code) {
  const f = key ? D[key] : null, por = f ? f.u[0][1] : 100, m = f ? f.b.map(v => r1(v * por / 100)) : ["", "", "", "", "", "", ""];
  openSheet(S2, `${head(f ? "Editar alimento" : "Crear alimento")}
    <p class="note" style="margin:0">Copia los datos de la etiqueta. Escribe los valores de una porción.</p>
    <form class="stack" data-form="food" data-k="${esc(key || "")}">
      <label>Nombre<input name="n" required maxlength="60" value="${esc(f ? f.n : "")}"></label>
      <div class="grid2"><label>Nombre de la porción<input name="un" value="${esc(f ? f.u[0][0] : "porción")}" maxlength="20"></label><label>Gramos por porción<input name="g" type="number" min="1" step="any" required value="${por}"></label></div>
      <div class="grid3"><label>Calorías<input name="k" type="number" step="any" min="0" required value="${m[0]}"></label><label>Proteína g<input name="p" type="number" step="any" min="0" value="${m[1]}"></label><label>Carbos g<input name="c" type="number" step="any" min="0" value="${m[2]}"></label><label>Grasa g<input name="f" type="number" step="any" min="0" value="${m[3]}"></label><label>Fibra g<input name="fi" type="number" step="any" min="0" value="${m[4]}"></label><label>Azúcar g<input name="su" type="number" step="any" min="0" value="${m[5]}"></label><label>Sodio mg<input name="na" type="number" step="any" min="0" value="${m[6]}"></label><label>Código de barras<input name="code" inputmode="numeric" value="${esc(code || (f && f.code) || "")}"></label></div>
      <div class="row">${f ? `<button type="button" class="danger" data-act="delFood" data-k="${esc(key)}">Eliminar</button>` : ""}<button class="primary" style="flex:1">Guardar</button></div>
    </form>`);
}

/* Recetas */
let rec = null;
function openRecipe(key) {
  const r = key ? D[key] : null;
  rec = { key, name: r ? r.name : "", portions: r ? r.portions : 2, ing: r ? r.ing.map(x => x.slice()) : [] };
  drawRecipe();
}
function drawRecipe() {
  const f = recipeFood({ key: "tmp", name: rec.name || "Receta", portions: rec.portions, ing: rec.ing });
  const per = f.b.map(v => v * f.u[0][1] / 100);
  openSheet(S2, `${head(rec.key ? "Editar receta" : "Nueva receta")}
    <div class="grid2"><label>Nombre<input id="rN" value="${esc(rec.name)}" maxlength="60" placeholder="Ej: Ají de gallina de mi mamá"></label><label>Porciones<input id="rP" type="number" min="1" max="30" value="${rec.portions}"></label></div>
    <div><strong>Ingredientes (receta completa)</strong>
      <div class="flist" style="margin-top:6px">${rec.ing.length ? rec.ing.map(([n, g], i) => `<div class="row" style="padding:8px 12px;border-bottom:1px solid var(--line)"><span style="flex:1">${esc(n)}</span><input type="number" min="1" value="${g}" data-ri="${i}" aria-label="Gramos de ${esc(n)}" style="flex:0 0 90px"> g<button class="icon ghost" data-act="recDel" data-i="${i}" aria-label="Quitar">×</button></div>`).join("") : `<p class="note" style="padding:12px">Agrega los ingredientes con sus gramos.</p>`}</div></div>
    <input id="rQ" type="search" placeholder="Buscar ingrediente para agregar" aria-label="Buscar ingrediente"><div class="flist" id="rL" style="max-height:24vh"></div>
    <div><strong>Por porción (${r0(f.u[0][1])} g)</strong><div class="nut" style="margin-top:6px">${nutBoxes(per)}</div></div>
    <div class="row">${rec.key ? `<button class="danger" data-act="recRemove">Eliminar</button>` : ""}<button class="primary" style="flex:1" data-act="recSave">Guardar receta</button></div>`);
  $("#rN").addEventListener("input", e => rec.name = e.target.value);
  $("#rP").addEventListener("change", e => { rec.portions = clamp(Number(e.target.value) || 1, 1, 30); drawRecipe(); });
  S2.querySelectorAll("[data-ri]").forEach(i => i.addEventListener("change", e => { rec.ing[Number(e.target.dataset.ri)][1] = Math.max(1, Number(e.target.value) || 1); drawRecipe(); }));
  const q = $("#rQ"); q.addEventListener("input", debounce(() => { const s = norm(q.value.trim()); $("#rL").innerHTML = s ? [...customFoods(), ...FOODS].filter(f => norm(f.n).includes(s)).slice(0, 20).map(f => `<button data-act="recAdd" data-n="${esc(f.n)}" data-g="${f.u[0][1]}"><span>${esc(f.n)}</span><small>+ ${r0(f.u[0][1])} g</small></button>`).join("") : ""; }, 150));
}

/* Perfil */
function openProfile(isNew) {
  const p = isNew ? {} : cur() || {};
  const manual = !!p.manual || (!p.sex && !isNew);
  openSheet(S1, `${head(isNew ? (P.list.length ? "Nuevo perfil" : "Bienvenido") : "Datos y metas", P.list.length > 0)}
    ${!P.list.length ? `<p style="margin:0">Crea tu perfil. Con tus datos calculo tus calorías y macros para la meta que elijas.</p>` : ""}
    <form class="stack" data-form="profile" data-new="${isNew ? 1 : ""}">
      <label>Nombre<input name="name" required maxlength="30" value="${esc(p.name || "")}"></label>
      <div class="grid2"><label>Sexo<select name="sex"><option value="m" ${p.sex !== "f" ? "selected" : ""}>Hombre</option><option value="f" ${p.sex === "f" ? "selected" : ""}>Mujer</option></select></label><label>Edad<input name="age" type="number" min="14" max="99" value="${p.age || ""}" required></label>
      <label>Altura (cm)<input name="h" type="number" min="120" max="230" value="${p.h || ""}" required></label><label>Peso actual (kg)<input name="w" type="number" step="0.1" min="30" max="300" value="${p.w || ""}" required></label></div>
      <label>Actividad<select name="act">${ACTS.map(([v, l]) => `<option value="${v}" ${Number(p.act || 1.55) === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <div class="grid2"><label>Objetivo<select name="obj">${[["bajar","Bajar grasa"],["mantener","Mantener"],["subir","Subir músculo"]].map(([v, l]) => `<option value="${v}" ${(p.obj || "bajar") === v ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      <label>Ritmo<select name="rate">${[[0.25,"Suave (0,25 kg/sem)"],[0.5,"Normal (0,5 kg/sem)"],[0.75,"Rápido (0,75 kg/sem)"]].map(([v, l]) => `<option value="${v}" ${Number(p.rate || 0.5) === v ? "selected" : ""}>${l}</option>`).join("")}</select></label></div>
      <label>Peso meta (kg, opcional)<input name="goalW" type="number" step="0.1" min="30" max="300" value="${p.goalW || ""}"></label>
      <div class="card" id="calcOut"></div>
      <label style="display:flex;align-items:center;gap:10px"><input type="checkbox" name="manual" ${manual ? "checked" : ""} style="width:22px;height:22px;min-height:0"> Poner mis metas a mano</label>
      <div class="grid3" id="manualBox"><label>Calorías<input name="kcal" type="number" min="800" max="6000" value="${p.kcal || ""}"></label><label>Proteína g<input name="prot" type="number" min="20" max="400" value="${p.prot || ""}"></label><label>Carbos g<input name="carb" type="number" min="0" max="900" value="${p.carb ?? ""}"></label><label>Grasa g<input name="fat" type="number" min="10" max="300" value="${p.fat ?? ""}"></label><label>Vasos de agua<input name="water" type="number" min="1" max="20" value="${p.water || ""}"></label></div>
      <button class="primary">${isNew ? "Crear perfil" : "Guardar"}</button>
    </form>`);
  const form = S1.querySelector("form");
  const upd = () => {
    const fd = Object.fromEntries(new FormData(form));
    const ok = fd.age && fd.h && fd.w;
    const m = form.manual.checked;
    $("#manualBox").classList.toggle("hidden", !m);
    if (!ok) { $("#calcOut").innerHTML = `<span class="note">Completa edad, altura y peso para calcular tus metas.</span>`; return; }
    const c = calcGoals({ sex: fd.sex, age: +fd.age, h: +fd.h, w: +fd.w, act: +fd.act, obj: fd.obj, rate: +fd.rate, goalW: +fd.goalW || 0 });
    $("#calcOut").innerHTML = `<strong>Tus metas calculadas</strong><p class="note" style="margin:4px 0 0">Gastas unas ${nf(c.tdee)} kcal al día. Para ${fd.obj === "bajar" ? "bajar grasa" : fd.obj === "subir" ? "subir músculo" : "mantenerte"}: <b>${nf(c.kcal)} kcal</b>, proteína ${c.prot} g, carbos ${c.carb} g, grasa ${c.fat} g y ${c.water} vasos de agua.</p>`;
    if (!m) { form.kcal.value = c.kcal; form.prot.value = c.prot; form.carb.value = c.carb; form.fat.value = c.fat; form.water.value = c.water; }
  };
  form.addEventListener("input", upd); upd();
}
function openProfiles() {
  openSheet(S1, `${head("Perfiles")}<div class="flist">${P.list.map(p => `<button data-act="pickProf" data-id="${esc(p.id)}"><span>${esc(p.name)}${p.id === P.cur ? " · actual" : ""}</span><small>${nf(p.kcal)} kcal</small></button>`).join("")}</div>
    <button class="primary" data-act="newProf">Crear otro perfil</button>
    ${P.list.length > 1 ? `<details><summary>Eliminar un perfil</summary><div class="stack" style="margin-top:8px">${P.list.map(p => `<button class="danger" data-act="delProf" data-id="${esc(p.id)}">${delArm === p.id ? "Toca otra vez para borrar " : "Eliminar "}${esc(p.name)} y sus datos</button>`).join("")}</div></details>` : ""}
    <p class="note">Cada perfil tiene sus metas, comidas, peso y lista de compras por separado.</p>`);
}
let delArm = null;

/* Copia de seguridad */
function openBackup() {
  openSheet(S1, `${head("Copia de seguridad")}<p style="margin:0">Descarga un archivo con todos los perfiles y registros. Sirve para pasarlos a otro celular o computadora. Las fotos no se incluyen.</p>
    <button class="primary" data-act="export">Descargar copia</button>
    <label>Restaurar desde un archivo<input type="file" accept="application/json,.json" data-ch="import"></label>
    <p class="note">Restaurar reemplaza los datos actuales de este dispositivo.</p>`);
}

/* ---------- Acciones ---------- */
function logPlanMeal(d, m, date) {
  const it = { id: uid(), meal: m.m, name: m.name, a: 1, u: "plato del plan", g: m.ing.reduce((a, [, g]) => a + g, 0), b: [] };
  it.b = m.n.map(v => v * 100 / (it.g || 1));
  saveDay(date, x => x.items.push(it), true);
}
function planToShop() {
  const agg = {};
  for (let i = 0; i < 7; i++) for (const m of planFor(addDays(today(), i))) for (const [f, g] of m.ing) agg[f] = (agg[f] || 0) + g;
  for (const x of docs("shop")) if (x.auto && !x.done) del(x.key, true);
  Object.entries(agg).forEach(([f, g]) => { if (f.startsWith("Aceite") && g < 200) g = 200; put("s-" + uid(), { kind: "shop", name: f, qty: niceQty(f, g, true), cat: (BY[f] && BY[f].cat) || "Otros", done: false, auto: true }, true); });
  render(); toast("Lista de compras lista para 7 días");
}
const ACT = {
  close: () => { closeSheet(S2.open ? S2 : S1); },
  day: b => { day = b.dataset.d; openMenu = null; render(); },
  add: b => openAdd(b.dataset.m),
  addFoto: b => { openAdd(b.dataset.m); fotoReset(); addTab = "foto"; drawAdd(); },
  fotoOtra: () => { fotoReset(); drawAdd(); },
  fotoAdd: () => {
    const sel = foto.res.items.filter(i => i.on && Number(i.g) > 0); if (!sel.length) return toast("Marca al menos un alimento");
    saveDay(day, x => sel.forEach(i => { const g = Number(i.g); x.items.push({ id: uid(), meal: addMeal, name: i.name.slice(0, 60), a: g, u: "gramos", g, b: [i.kcal, i.protein, i.carbs, i.fat, i.fiber, i.sugar, i.sodium_mg].map(v => r1((v || 0) * 100 / (i.g0 || 1))) }); }));
    closeSheet(S1); toast(sel.length === 1 ? "Añadido: " + sel[0].name : `Añadidos ${sel.length} alimentos`); fotoReset();
  },
  mmenu: b => { openMenu = openMenu === b.dataset.m ? null : b.dataset.m; render(); },
  copyY: b => { const m = b.dataset.m, prev = dayItems(addDays(day, -1)).filter(x => x.meal === m); openMenu = null; if (!prev.length) { render(); return toast("Ayer no registraste " + mealName(m).toLowerCase()); } saveDay(day, x => prev.forEach(it => x.items.push({ ...it, id: uid() }))); toast("Copiado de ayer"); },
  saveCombo: b => { const m = b.dataset.m, li = dayItems(day).filter(x => x.meal === m); openMenu = null; if (!li.length) { render(); return toast("Primero registra algo en esta comida"); } put("c-" + uid(), { kind: "combo", name: mealName(m) + " · " + li.map(x => x.name).slice(0, 2).join(" + "), items: li.map(x => ({ ...x, id: undefined })) }); toast("Guardada en comidas frecuentes"); },
  clearMeal: b => { const m = b.dataset.m, prev = dayItems(day); openMenu = null; saveDay(day, x => x.items = x.items.filter(i => i.meal !== m)); toast("Comida vaciada", () => saveDay(day, x => x.items = prev)); },
  delItem: b => { const prev = dayItems(day), it = prev.find(x => x.id === b.dataset.id); saveDay(day, x => x.items = x.items.filter(i => i.id !== b.dataset.id)); toast("Quitado: " + (it ? it.name : ""), () => saveDay(day, x => x.items = prev)); },
  editItem: b => { const it = dayItems(day).find(x => x.id === b.dataset.id); if (!it) return; const f0 = foodByNameAny(it.name); const f = (f0 && (it.u === "gramos" || f0.u.some(u => u[0] === it.u)) && f0) || { id: "it", n: it.name, b: it.b, u: [[it.u === "gramos" ? "porción" : it.u, it.u === "gramos" ? 100 : it.g / (it.a || 1)]] }; openDetail(f, it.meal, it); },
  water: b => { const n = Number(b.dataset.w); saveDay(day, x => x.water = x.water === n ? n - 1 : n); },
  hab: b => saveDay(day, x => x.hab[b.dataset.h] = !x.hab[b.dataset.h]),
  fastStart: () => { put("fast", { kind: "fast", start: Date.now(), target: (D.fast && D.fast.target) || 14, log: (D.fast && D.fast.log) || [] }); },
  fastStop: () => { const f = D.fast; const h = (Date.now() - f.start) / 36e5; put("fast", { ...f, start: null, log: [...(f.log || []), { s: f.start, e: Date.now() }].slice(-60) }); toast(`Ayuno de ${r1(h)} h registrado`); },
  profile: () => openProfile(false),
  profiles: () => { delArm = null; openProfiles(); },
  newProf: () => openProfile(true),
  pickProf: b => { P.cur = b.dataset.id; saveP(); load(); closeSheet(S1); toast("Perfil de " + cur().name); },
  delProf: b => { const id = b.dataset.id; if (delArm !== id) { delArm = id; return openProfiles(); } P.list = P.list.filter(x => x.id !== id); try { localStorage.removeItem(DK(id)); } catch (e) {} if (P.cur === id) P.cur = P.list[0].id; saveP(); delArm = null; load(); openProfiles(); toast("Perfil eliminado"); },
  addTab: b => { if (scanStop) { scanStop(); scanStop = null; } if (b.dataset.v === "foto" && addTab !== "foto" && !foto.busy) fotoReset(); addTab = b.dataset.v; drawAdd(); },
  pick: b => { const f = allFoods().find(x => x.id === b.dataset.id); if (f) openDetail(f, addMeal); },
  offSearch: () => offSearch(),
  offPick: b => { const f = offCache[Number(b.dataset.i)]; if (f) openDetail(f, addMeal); },
  quickRe: b => { const it = recents().find(x => x.name === b.dataset.name); if (!it) return; saveDay(day, x => x.items.push({ ...it, id: uid(), meal: addMeal })); closeSheet(S1); toast("Añadido: " + it.name); },
  addCombo: b => { const c = D[b.dataset.k]; if (!c) return; saveDay(day, x => c.items.forEach(it => x.items.push({ ...normItem(it), id: uid(), meal: addMeal }))); closeSheet(S1); toast("Añadido: " + c.name); },
  newFood: () => openFoodForm(null, ""),
  fav: () => { const n = det.food.n, l = favs(); put("fav", { kind: "fav", list: l.includes(n) ? l.filter(x => x !== n) : [...l, n] }, true); if (det.food.off) det.food = ensureSaved(det.food); drawDetail(); },
  detSave: () => { const food = ensureSaved(det.food); det.food = food; const it = detItem(); if (!(it.g > 0)) return toast("Pon una cantidad"); if (det.item) { saveDay(day, x => x.items = x.items.map(i => i.id === det.item.id ? { ...it, id: det.item.id } : i)); toast("Guardado"); } else { saveDay(day, x => x.items.push(it)); toast("Añadido: " + it.name); closeSheet(S1); } closeSheet(S2); },
  detDel: () => { const id = det.item.id, prev = dayItems(day); saveDay(day, x => x.items = x.items.filter(i => i.id !== id)); closeSheet(S2); toast("Eliminado", () => saveDay(day, x => x.items = prev)); },
  delFood: b => { del(b.dataset.k); closeSheet(S2); toast("Alimento eliminado"); if (S1.open && tab === "mas") ACT.myFoods(); },
  myFoods: () => openSheet(S1, `${head("Mis alimentos")}<button class="primary" data-act="newFood">Crear alimento</button><div class="flist">${docs("food").map(f => `<button data-act="editFood" data-k="${esc(f.key)}"><span>${esc(f.n)}</span><small>${nf(f.b[0] * f.u[0][1] / 100)} kcal / ${esc(f.u[0][0])}</small></button>`).join("") || `<p class="note" style="padding:12px">Aquí aparecen los productos que creas o escaneas.</p>`}</div>`),
  editFood: b => openFoodForm(b.dataset.k),
  recipes: () => openSheet(S1, `${head("Mis recetas")}<button class="primary" data-act="newRecipe">Nueva receta</button><div class="flist">${docs("recipe").map(r => { const f = recipeFood(r); return `<button data-act="editRecipe" data-k="${esc(r.key)}"><span>${esc(r.name)}<br><span class="note">${r.portions} porciones</span></span><small>${nf(f.b[0] * f.u[0][1] / 100)} kcal / porción</small></button>`; }).join("") || `<p class="note" style="padding:12px">Crea las recetas que cocinas en casa. Se calcula todo por porción y aparecen en el buscador.</p>`}</div>`),
  newRecipe: () => openRecipe(null),
  editRecipe: b => openRecipe(b.dataset.k),
  recAdd: b => { rec.ing.push([b.dataset.n, Number(b.dataset.g) || 100]); drawRecipe(); },
  recDel: b => { rec.ing.splice(Number(b.dataset.i), 1); drawRecipe(); },
  recSave: () => { if (!rec.name.trim()) return toast("Ponle nombre a la receta"); if (!rec.ing.length) return toast("Agrega al menos un ingrediente"); put(rec.key || "r-" + uid(), { kind: "recipe", name: rec.name.trim().slice(0, 60), portions: rec.portions, ing: rec.ing }); closeSheet(S2); toast("Receta guardada"); if (S1.open) ACT.recipes(); },
  recRemove: () => { del(rec.key); closeSheet(S2); toast("Receta eliminada"); if (S1.open) ACT.recipes(); },
  combos: () => openSheet(S1, `${head("Comidas frecuentes")}<div class="flist">${docs("combo").map(c => `<div class="row" style="padding:8px 12px;border-bottom:1px solid var(--line)"><span style="flex:1">${esc(c.name)}<br><span class="note">${nf(sumN(c.items)[0])} kcal</span></span><button class="danger" data-act="delCombo" data-k="${esc(c.key)}">Borrar</button></div>`).join("") || `<p class="note" style="padding:12px">Desde el menú ⋯ de cada comida en el diario puedes guardarla como frecuente.</p>`}</div>`),
  delCombo: b => { del(b.dataset.k); ACT.combos(); },
  backup: () => openBackup(),
  export: () => { const all = { app: "plan-comidas", v: 2, perfiles: P, datos: Object.fromEntries(P.list.map(p => [p.id, ls.get(DK(p.id), {})])) }; const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(all)], { type: "application/json" })); a.download = "plan-comidas-copia-" + today() + ".json"; document.body.append(a); a.click(); a.remove(); toast("Copia descargada"); },
  theme: b => { P.theme = b.dataset.v; saveP(); applyTheme(); render(); },
  planDay: b => { planDay = b.dataset.d; render(); },
  planSwap: b => { const m = b.dataset.m, pl = D.plan || { kind: "plan", seed: 0, ov: {} }, ov = { ...(pl.ov || {}) }; const curI = planFor(planDay).find(x => x.m === m).i; ov[planDay] = { ...(ov[planDay] || {}), [m]: (curI + 1) % window.PLAN_T[m].length }; put("plan", { ...pl, ov }); },
  planLog: b => { const m = planFor(planDay).find(x => x.m === b.dataset.m); logPlanMeal(null, m, planDay); render(); toast(`Registrado en ${planDay === today() ? "hoy" : fmtDay(planDay)}: ${m.name}`); },
  planLogAll: () => { planFor(planDay).forEach(m => logPlanMeal(null, m, planDay)); render(); toast("Día completo registrado"); },
  planShuffle: () => { const pl = D.plan || {}; put("plan", { kind: "plan", seed: ((pl.seed || 0) + 3) % 97, ov: {} }); toast("Nuevo plan generado"); },
  planShop: () => planToShop(),
  range: b => { progRange = Number(b.dataset.v); render(); },
  delW: b => { const k = "w-" + b.dataset.d, old = D[k]; del(k); toast("Pesaje borrado", () => put(k, old)); },
  delM: b => { const k = "m-" + b.dataset.d, old = D[k]; del(k); toast("Medidas borradas", () => put(k, old)); },
  delPhoto: async b => { await idbDo("readwrite", s => s.delete(b.dataset.id)); renderPhotos(); toast("Foto borrada"); },
  shopDel: b => { const old = D[b.dataset.k]; del(b.dataset.k); toast("Borrado", () => put(old.key, old)); },
  shopReset: () => { docs("shop").filter(x => x.done).forEach(x => put(x.key, { ...x, done: false }, true)); render(); },
  shopClear: () => { docs("shop").filter(x => x.done).forEach(x => del(x.key, true)); render(); },
  shopShare: async () => {
    const it = docs("shop").filter(x => !x.done);
    const txt = "Lista de compras\n" + CATS.map(c => { const li = it.filter(x => (x.cat || "Otros") === c); return li.length ? "\n" + c + ":\n" + li.map(x => "• " + x.name + (x.qty ? " (" + x.qty + ")" : "")).join("\n") : ""; }).join("");
    try { if (navigator.share) { await navigator.share({ text: txt }); return; } } catch (e) { if (e.name === "AbortError") return; }
    try { await navigator.clipboard.writeText(txt); toast("Lista copiada. Pégala en WhatsApp."); } catch (e) { toast("No se pudo compartir"); }
  }
};
if (window.GYM) Object.assign(ACT, GYM.ACT);
document.addEventListener("click", e => {
  const b = e.target.closest("[data-act],[data-tab]");
  if (!b) { if (openMenu && !e.target.closest(".menu")) { openMenu = null; render(); } return; }
  if (b.dataset.tab) { tab = b.dataset.tab; openMenu = null; document.querySelectorAll("nav.bot button").forEach(x => x.setAttribute("aria-current", x === b)); VIEWS.forEach(v => $("#v-" + v).classList.toggle("hidden", v !== tab)); if (tab === "diario") stripMoved = false; window.scrollTo(0, 0); render(); return; }
  const fn = ACT[b.dataset.act];
  if (fn) { e.preventDefault(); fn(b); }
});
document.addEventListener("change", async e => {
  const t = e.target, k = t.dataset && t.dataset.ch;
  if (!k) return;
  if (k === "steps") saveDay(day, x => x.steps = t.value === "" ? null : clamp(Number(t.value) || 0, 0, 100000));
  else if (k === "fastTarget") put("fast", { ...(D.fast || { kind: "fast", log: [] }), target: Number(t.value) }, true);
  else if (k === "shopT") { const x = D[t.dataset.k]; if (x) put(x.key, { ...x, done: t.checked }); }
  else if (k === "foto") {
    const f = t.files[0]; t.value = ""; if (!f) return;
    const n = $("#fnote"); foto.note = n ? n.value.trim() : "";
    try { foto.img = await shrink(f); } catch (err) { foto.err = "No se pudo abrir esa imagen."; drawAdd(); return; }
    fotoSend();
  }
  else if (k === "photo") { if (t.files[0]) await addPhoto(t.files[0]); t.value = ""; }
  else if (k === "import") {
    const f = t.files[0]; if (!f) return;
    try { const all = JSON.parse(await f.text()); if (!all.perfiles || !Array.isArray(all.perfiles.list) || !all.perfiles.list.length) throw 0;
      P = all.perfiles; if (!P.theme) P.theme = "auto"; saveP(); for (const p of P.list) ls.set(DK(p.id), (all.datos && all.datos[p.id]) || {});
      if (!cur()) P.cur = P.list[0].id; saveP(); applyTheme(); load(); closeSheet(S1); toast("Copia restaurada"); }
    catch (err) { toast("Ese archivo no es una copia válida"); }
    t.value = "";
  }
});
document.addEventListener("input", e => {
  const t = e.target; if (!foto.res || !t.dataset) return;
  const k = t.dataset.fg ?? t.dataset.fi; if (k == null) return;
  const it = foto.res.items[+k]; if (!it) return;
  if (t.dataset.fg != null) { it.g = Math.max(0, Number(t.value) || 0); const n = fotoN(it); const el = $("#fn" + k); if (el) el.textContent = `${nf(n[0])} kcal · P ${r0(n[1])} · C ${r0(n[2])} · G ${r0(n[3])}`; }
  else it.on = t.checked;
  const tt = $("#ftot"); if (tt) tt.innerHTML = fotoTotHTML();
});
document.addEventListener("submit", e => {
  const f = e.target, k = f.dataset.form; if (!k) return;
  e.preventDefault();
  const fd = Object.fromEntries(new FormData(f));
  if (k === "weight") { const kg = parseFloat(fd.kg); if (!fd.d || !(kg > 0)) return; put("w-" + fd.d, { kind: "weight", date: fd.d, kg: r1(kg) }); const p = cur(); if (fd.d >= (p.wDate || "")) { p.w = r1(kg); p.wDate = fd.d; saveP(); } toast("Peso guardado"); }
  else if (k === "measure") { const m = { kind: "measure", date: fd.d }; let any = false; for (const x of ["cintura","cadera","pecho","brazo","muslo"]) if (fd[x]) { m[x] = r1(parseFloat(fd[x])); any = true; } if (!any) return toast("Escribe al menos una medida"); put("m-" + fd.d, { ...(D["m-" + fd.d] || {}), ...m }); toast("Medidas guardadas"); }
  else if (k === "shop") { const n = fd.n.trim(); if (!n) return; put("s-" + uid(), { kind: "shop", name: n.slice(0, 60), cat: fd.c, done: false }); }
  else if (k === "aicode") { const c = (fd.c || "").trim(); if (!c) return; localStorage.setItem(CODE_K, c); foto.needCode = false; if (foto.img) fotoSend(); else drawAdd(); }
  else if (k === "code") { const c = (fd.code || "").replace(/\D/g, ""); if (c.length < 6) return toast("Código no válido"); lookupCode(c); }
  else if (k === "food") {
    const g = Math.max(1, Number(fd.g) || 100), per = v => r1((Number(v) || 0) * 100 / g);
    const key = f.dataset.k || "f-" + uid();
    put(key, { kind: "food", n: fd.n.trim().slice(0, 60), u: [[(fd.un || "porción").trim().slice(0, 20) || "porción", g]], b: [per(fd.k), per(fd.p), per(fd.c), per(fd.f), per(fd.fi), per(fd.su), per(fd.na)], code: (fd.code || "").replace(/\D/g, "") || undefined, src: "manual" });
    closeSheet(S2); toast("Alimento guardado");
    if (S1.open && addTab === "buscar" && tab !== "mas") { addQ = fd.n.trim(); drawAdd(); } else if (S1.open && tab === "mas") ACT.myFoods();
  }
  else if (k === "profile") {
    const isNew = !!f.dataset.new, manual = !!fd.manual;
    const base = { name: fd.name.trim().slice(0, 30), sex: fd.sex, age: +fd.age, h: +fd.h, w: +fd.w, act: +fd.act, obj: fd.obj, rate: +fd.rate, goalW: +fd.goalW || null, manual };
    const c = calcGoals(base);
    const goals = manual ? { kcal: +fd.kcal || c.kcal, prot: +fd.prot || c.prot, carb: fd.carb === "" ? c.carb : +fd.carb, fat: fd.fat === "" ? c.fat : +fd.fat, water: +fd.water || c.water } : { kcal: c.kcal, prot: c.prot, carb: c.carb, fat: c.fat, water: c.water };
    if (isNew) { const id = uid(); P.list.push({ id, ...base, ...goals }); P.cur = id; }
    else Object.assign(cur(), base, goals);
    saveP(); closeSheet(S1); load(); toast(isNew ? "Perfil creado" : "Metas actualizadas");
    if (!docs("weight").length && base.w) put("w-" + today(), { kind: "weight", date: today(), kg: r1(base.w) });
  }
});
S1.addEventListener("cancel", e => { if (!P.list.length) e.preventDefault(); });

function applyTheme() { const t = P.theme || "auto"; document.documentElement.dataset.theme = t === "auto" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : t; }
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { if (P.theme === "auto") { applyTheme(); render(); } });

function load() {
  if (window.GYM) GYM.reset();
  const p = cur(); if (!p) { render(); return; }
  D = ls.get(DK(p.id), {});
  day = today(); stripMoved = false; openMenu = null;
  render();
}
window.APP = { put, del, docs, saveDay, toast, openSheet, closeSheet, head, S1, S2, esc, today, parse, iso, addDays, fmtDay, fmtShort, uid, barChart, render: () => render(), get: k => D[k], profileId: () => P.cur };
applyTheme();
if (!cur()) P.cur = P.list[0] ? P.list[0].id : null;
if (P.cur) load(); else { render(); openProfile(true); }
if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js", { scope: "/mi-plan" }).catch(() => {});
document.addEventListener("visibilitychange", () => { if (!document.hidden && cur() && day !== today() && tab === "diario") { day = today(); stripMoved = false; render(); } });
})();
