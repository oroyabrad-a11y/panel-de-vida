/* Pestaña Gym: rutina del día, detalle de ejercicios, sesión guiada y seguimiento.
   Usa window.APP (lo expone app.js), window.EJ, window.RUTINAS, window.PESO_INICIO, Figura y Figura3D. */
(() => {
"use strict";
const A = () => window.APP;
const EJ = window.EJ || {}, RUT = window.RUTINAS || {}, INI = window.PESO_INICIO || {};
const ORDER = ["push", "pull", "legsA", "hombrosBrazos", "legsB", "casa", "torso", "pierna"];
const BY_DAY = { 1: "push", 2: "pull", 3: "legsA", 4: "hombrosBrazos", 5: "legsB", 6: "casa" };
const liveKey = () => "plan-comidas-gym-live-" + (A().profileId() || "x");

/* ---------- utilidades ---------- */
const nums = t => String(t).match(/\d+/g)?.map(Number) || [];
const top = t => { const n = nums(t); return n.length ? n[n.length - 1] : null; };
const isTime = t => typeof t === "number";
const mmss = s => { s = Math.max(0, Math.round(s)); const m = Math.floor(s / 60); return m + ":" + String(s % 60).padStart(2, "0"); };
const durTxt = min => min >= 60 ? Math.floor(min / 60) + " h " + (min % 60) + " min" : min + " min";
const targetTxt = (t, s) => isTime(t) ? (s > 1 ? s + " × " : "") + (t >= 120 ? Math.round(t / 60) + " min" : t + " s") : s + " × " + t;
const ejName = id => (EJ[id] || {}).n || id;
const steps = rid => {
  const r = RUT[rid]; if (!r) return [];
  const out = [];
  for (const [bloque, items] of r.bloques) for (const [ej, series, target, rest, nota] of items) if (EJ[ej]) out.push({ ej, bloque, series, target, rest: rest || 0, nota: nota || "" });
  return out;
};
const pesas = rid => steps(rid).filter(s => !isTime(s.target) && EJ[s.ej].tipo !== "tiempo" && !/movilidad|calentamiento|cardio|estiramiento|activaci/i.test(s.bloque));
const workouts = () => A().docs("workout").sort((a, b) => (b.date + (b.inicio || 0)) > (a.date + (a.inicio || 0)) ? 1 : -1);
function lastSets(ej, before) {
  for (const w of workouts()) {
    if (before && w.key === before) continue;
    const s = (w.series || []).filter(x => x.ej === ej);
    if (s.length) return { date: w.date, sets: s };
  }
  return null;
}
const incOf = kg => kg <= 30 ? 2 : 5;
function suggestion(st) {
  const last = lastSets(st.ej); if (!last || isTime(st.target)) return null;
  const tp = top(st.target); if (!tp) return null;
  const w = last.sets.filter(x => x.kg > 0); if (!w.length) return null;
  const kg = Math.max(...w.map(x => x.kg));
  const atKg = w.filter(x => x.kg === kg);
  if (atKg.length >= Math.min(st.series, 2) && atKg.every(x => (x.reps || 0) >= tp)) return { kg: kg + incOf(kg), from: kg };
  return null;
}
function prefill(st, n) {
  const last = lastSets(st.ej);
  if (isTime(st.target)) return { seg: st.target };
  // Primero lo que acabas de hacer en esta sesión; si no, la última vez; si no, el peso de partida
  const now = live && live.log ? live.log.filter(x => x.ej === st.ej && (x.kg || x.reps)) : [];
  if (now.length) { const x = now[now.length - 1]; return { kg: x.kg, reps: x.reps }; }
  const s = last && (last.sets[n - 1] || last.sets[last.sets.length - 1]);
  return { kg: s ? s.kg : (INI[st.ej] ?? ""), reps: s ? s.reps : (top(st.target) || "") };
}
const avisos = rid => {
  const r = RUT[rid] || {}, out = [];
  if (r.rodilla) out.push(["rodilla", "Rodilla izquierda: nada de giros ni saltos. Si algo duele o se siente inestable, baja el peso o salta el ejercicio."]);
  if (steps(rid).some(s => EJ[s.ej].muneca)) out.push(["muneca", "Muñeca izquierda: muñeca recta y en línea con el antebrazo. Usa muñequera en los press y para si duele."]);
  return out;
};
const cuidados = e => [e.rodilla && "Rodilla: sin giros ni saltos, rango cómodo y sin dolor.", e.muneca && "Muñeca: recta, en línea con el antebrazo; usa muñequera si molesta."].filter(Boolean);
const rutinaDe = date => {
  const pick = A().get("gymPick");
  if (pick && pick.date === date && RUT[pick.r]) return pick.r;
  return BY_DAY[A().parse(date).getDay()] || null;
};

/* ---------- figuras ---------- */
function thumb(id) {
  const e = EJ[id]; if (!e || !window.Figura) return "";
  return `<span class="gthumb" data-thumb="${id}">${Figura.still(e.anim, 1)}</span>`;
}
function upgradeThumbs(root) {
  if (!window.Figura3D || !Figura3D.hasGL) return;
  root.querySelectorAll("[data-thumb]").forEach(async el => {
    const id = el.dataset.thumb, e = EJ[id];
    try { const url = await Figura3D.still({ ...e.anim, id }, 1, 240, 200); if (url && el.isConnected) el.innerHTML = `<img src="${url}" alt="">`; } catch (err) { /* se queda la figura 2D */ }
  });
}
// La figura de la sesión se reutiliza entre series (no se crea otra escena 3D en cada cambio)
const figCache = {};
function mountFig(el, id, slot = "live") {
  const e = EJ[id]; if (!el || !e) return;
  const c = figCache[slot];
  if (c && c.id === id && c.f && c.f.dead === false) { el.replaceChildren(c.node); return; }
  const spec = { ...e.anim, id, alt: e.n };
  const holder = document.createElement("div");
  el.replaceChildren(holder);
  const f = (window.Figura3D ? Figura3D.mount : Figura.mount)(holder, spec);
  figCache[slot] = { id, node: holder, f: window.Figura3D && Figura3D.hasGL ? f : null };
}

/* ---------- sesión en vivo ---------- */
let live = null;
const loadLive = () => { try { live = JSON.parse(localStorage.getItem(liveKey())) || null; } catch (e) { live = null; } };
const saveLive = () => { try { if (live) localStorage.setItem(liveKey(), JSON.stringify(live)); else localStorage.removeItem(liveKey()); } catch (e) { /* sin espacio */ } };

let actx = null;
function beep(n = 2) {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    if (actx.state === "suspended") actx.resume();
    if (!n) return;
    for (let i = 0; i < n; i++) {
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime + i * 0.28;
      o.frequency.value = 880; o.connect(g); g.connect(actx.destination);
      g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.4, t + 0.02); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.start(t); o.stop(t + 0.24);
    }
  } catch (e) { /* sin audio */ }
  try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (e) { /* sin vibración */ }
}
let lock = null;
async function wake(on) {
  try {
    if (on && "wakeLock" in navigator && !lock && !document.hidden) { lock = await navigator.wakeLock.request("screen"); lock.addEventListener("release", () => { lock = null; }); }
    if (!on && lock) { await lock.release(); lock = null; }
  } catch (e) { lock = null; }
}
document.addEventListener("visibilitychange", () => { if (!document.hidden && live) wake(true); });

function start(rid) {
  if (!steps(rid).length) return;
  live = { r: rid, date: A().today(), inicio: Date.now(), i: 0, n: 1, log: [], skip: [], phase: "work", until: 0, cur: null };
  live.cur = prefill(steps(rid)[0], 1);
  saveLive(); beep(0); wake(true); A().render();
}
const curStep = () => steps(live.r)[live.i];
function nextSet() {
  const st = curStep();
  if (live.n < st.series) { live.n++; }
  else { live.i++; live.n = 1; }
  if (live.i >= steps(live.r).length) { live.phase = "done"; live.cur = null; }
  else { live.cur = prefill(curStep(), live.n); }
}
function logSet() {
  const st = curStep(), c = live.cur || {};
  const e = { ej: st.ej, s: live.n, t: Date.now() };
  if (isTime(st.target)) e.seg = Number(c.seg) || st.target;
  else { e.kg = Number(c.kg) || 0; e.reps = Number(c.reps) || 0; }
  live.log.push(e);
  const rest = st.rest;
  nextSet();
  if (live.phase !== "done" && rest > 0) { live.phase = "rest"; live.until = Date.now() + rest * 1000; live.beeped = false; }
  else if (live.phase !== "done") live.phase = "work";
  saveLive(); A().render();
}
function finish() {
  if (!live) return;
  const fin = Date.now(), dur = Math.max(1, Math.round((fin - live.inicio) / 60000));
  const key = "wo-" + A().uid();
  A().put(key, { kind: "workout", date: live.date, r: live.r, nombre: RUT[live.r].n, inicio: live.inicio, fin, dur, series: live.log, skip: live.skip }, true);
  A().saveDay(live.date, x => { x.hab.gym = true; }, true);
  const resumen = { key, sets: live.log.length, dur, vol: vol(live.log) };
  live = null; saveLive(); wake(false); clearInterval(tickT);
  A().render();
  A().toast(`Sesión guardada: ${resumen.sets} series en ${durTxt(dur)}. Marqué "Entrené" en tu día.`);
}
const vol = series => series.reduce((a, x) => a + (x.kg || 0) * (x.reps || 0), 0);

let tickT = null;
function tick() {
  if (!live) return;
  const el = document.getElementById("gTimer");
  if (live.phase === "rest") {
    const left = (live.until - Date.now()) / 1000;
    if (el) el.textContent = mmss(left);
    if (left <= 0) { if (!live.beeped) { live.beeped = true; beep(3); } live.phase = "work"; saveLive(); A().render(); }
  } else if (live.phase === "timed") {
    const left = (live.until - Date.now()) / 1000;
    if (el) el.textContent = mmss(left);
    if (left <= 0) { beep(3); live.cur = { seg: curStep().target }; logSet(); }
  }
  const el2 = document.getElementById("gElapsed");
  if (el2) el2.textContent = mmss((Date.now() - live.inicio) / 1000);
}

/* ---------- vistas ---------- */
let view = "hoy", pickOpen = false;
function render(root) {
  const { esc, today } = A();
  if (live === null) loadLive();
  clearInterval(tickT);
  if (live) { renderLive(root); tickT = setInterval(tick, 250); wake(true); return; }
  const rid = rutinaDe(today());
  const seg = `<div class="seg" role="tablist">${[["hoy", "Hoy"], ["seg", "Seguimiento"]].map(([v, l]) => `<button data-act="gView" data-v="${v}" aria-pressed="${view === v}">${l}</button>`).join("")}</div>`;
  root.innerHTML = `<div class="sec stack">${seg}${view === "hoy" ? hoyHTML(rid) : segHTML()}</div>`;
  if (view === "seg") drawCharts(root);
  upgradeThumbs(root);
}
function hoyHTML(rid) {
  const { esc, today, fmtDay } = A();
  const r = rid && RUT[rid];
  const wd = A().parse(today()).getDay();
  const pick = pickOpen ? `<div class="card stack"><b>Elige la rutina de hoy</b><div class="glist">${ORDER.map(k => `<button class="li" data-act="gPick" data-r="${k}">${esc(RUT[k].n)}<small>${esc(RUT[k].foco)}</small></button>`).join("")}</div><p class="note" style="margin:0">Casa: rutina de rodilla y cadera. Exámenes: torso completo un día y pierna otro.</p></div>` : "";
  const done = workouts().filter(w => w.date === today());
  if (!r) return `<div class="card stack"><h3 style="margin:0">Hoy toca descanso</h3><p class="note" style="margin:0">${wd === 0 ? "Domingo: descansa y pésate en ayunas." : "Hoy no hay rutina programada."} Si igual quieres entrenar, elige una rutina.</p><div class="row"><button data-act="gPickOpen">Elegir rutina</button><button data-act="gPast">Anotar sesión pasada</button></div></div>${pick}`;
  const st = steps(rid);
  const blocks = [];
  for (const s of st) { const last = blocks[blocks.length - 1]; if (!last || last.t !== s.bloque) blocks.push({ t: s.bloque, it: [s] }); else last.it.push(s); }
  return `<div class="card stack gday">
      <div><small class="note">${esc(fmtDay(today()))}</small><h3 style="margin:2px 0 0">${esc(r.n)}</h3><p class="note" style="margin:2px 0 0">${esc(r.foco)} · ${st.length} ejercicios</p></div>
      ${done.length ? `<p class="gok">Ya entrenaste hoy (${durTxt(done[0].dur)}). ¡Bien ahí!</p>` : ""}
      ${avisos(rid).map(([k, t]) => `<p class="gwarn"><b>${k === "rodilla" ? "Rodilla" : "Muñeca"}</b> ${esc(t.split(": ")[1] || t)}</p>`).join("")}
      <div class="row"><button class="primary" data-act="gStart" data-r="${rid}">Empezar sesión</button><button data-act="gPickOpen">Cambiar rutina</button><button data-act="gPast">Anotar sesión pasada</button></div>
    </div>${pick}
    ${blocks.map(b => `<div class="stack" style="gap:6px"><h4 class="gbt">${esc(b.t)}</h4><div class="glist">${b.it.map(s => `<button class="gex" data-act="gEj" data-e="${s.ej}">${thumb(s.ej)}<span><b>${esc(ejName(s.ej))}</b><small>${esc(targetTxt(s.target, s.series))}${s.nota ? " · " + esc(s.nota) : ""}</small>${lastTxt(s.ej)}</span></button>`).join("")}</div></div>`).join("")}`;
}
function lastTxt(ej) {
  const l = lastSets(ej); if (!l) return "";
  const s = l.sets.filter(x => x.kg || x.reps);
  if (!s.length) return "";
  return `<small class="glast">Última vez: ${s.map(x => (x.kg ? x.kg + " kg × " : "") + (x.reps || 0)).join(", ")}</small>`;
}
function renderLive(root) {
  const { esc } = A();
  const all = steps(live.r), r = RUT[live.r];
  if (live.phase === "done") {
    root.innerHTML = `<div class="sec stack"><div class="card stack gdone"><h3 style="margin:0">¡Rutina completa!</h3><p class="note" style="margin:0">${live.log.length} series · ${mmss((Date.now() - live.inicio) / 1000)} de sesión · ${Math.round(vol(live.log)).toLocaleString("es-PE")} kg de volumen</p><button class="primary" data-act="gFinish">Guardar sesión</button><button data-act="gBack">Volver al último ejercicio</button></div></div>`;
    return;
  }
  const st = curStep(), e = EJ[st.ej], c = live.cur || {};
  const sug = suggestion(st);
  const timed = isTime(st.target);
  const prog = Math.round(live.i / all.length * 100);
  let main;
  if (live.phase === "rest") {
    main = `<div class="grest"><small>Descanso</small><div class="gtimer" id="gTimer">${mmss((live.until - Date.now()) / 1000)}</div><small>Sigue: ${esc(ejName(st.ej))} · serie ${live.n} de ${st.series}</small><div class="row" style="justify-content:center"><button data-act="gRest" data-d="-15">−15 s</button><button data-act="gRest" data-d="15">+15 s</button><button class="primary" data-act="gRestSkip">Listo, seguir</button></div></div>`;
  } else if (timed) {
    const running = live.phase === "timed";
    main = `<div class="grest"><small>${running ? "Aguanta" : "Serie de " + (st.target >= 120 ? Math.round(st.target / 60) + " min" : st.target + " s")}</small><div class="gtimer" id="gTimer">${mmss(running ? (live.until - Date.now()) / 1000 : st.target)}</div><div class="row" style="justify-content:center">${running ? `<button data-act="gTimedStop">Terminar ya</button>` : `<button class="primary big" data-act="gTimed">Empezar</button><button data-act="gTimedDone">Ya lo hice</button>`}</div></div>`;
  } else {
    main = `<div class="gin">
      <label>Peso (kg)<div class="step"><button data-act="gAdj" data-f="kg" data-d="-1" aria-label="Menos peso">−</button><input inputmode="decimal" data-gin="kg" value="${esc(c.kg ?? "")}" aria-label="Peso en kg"><button data-act="gAdj" data-f="kg" data-d="1" aria-label="Más peso">+</button></div></label>
      <label>Repeticiones<div class="step"><button data-act="gAdj" data-f="reps" data-d="-1" aria-label="Menos repes">−</button><input inputmode="numeric" data-gin="reps" value="${esc(c.reps ?? "")}" aria-label="Repeticiones"><button data-act="gAdj" data-f="reps" data-d="1" aria-label="Más repes">+</button></div></label>
    </div>
    ${sug ? `<p class="gsug">La última vez completaste todas las repes con ${sug.from} kg. Prueba con <b>${sug.kg} kg</b>. <button class="chip" data-act="gUseSug" data-kg="${sug.kg}">Usar ${sug.kg} kg</button></p>` : ""}
    <button class="primary big" data-act="gSet">Serie hecha</button>`;
  }
  root.innerHTML = `<div class="sec stack glive">
    <div class="row" style="justify-content:space-between"><div><small class="note">${esc(r.n)} · <span id="gElapsed">${mmss((Date.now() - live.inicio) / 1000)}</span></small><div class="gbar"><i style="width:${prog}%"></i></div></div><button data-act="gEnd">Terminar</button></div>
    <div class="gfig" id="gFig"></div>
    <div><small class="note">${esc(st.bloque)} · ejercicio ${live.i + 1} de ${all.length}</small><h3 style="margin:2px 0">${esc(e.n)}</h3><p class="note" style="margin:0">${esc(e.musc)} · ${esc(targetTxt(st.target, st.series))}${st.rest ? " · descanso " + st.rest + " s" : ""}${live.phase !== "rest" && st.series > 1 ? ` · <b>serie ${live.n} de ${st.series}</b>` : ""}</p>${st.nota ? `<p class="note" style="margin:2px 0 0">${esc(st.nota)}</p>` : ""}${lastTxt(st.ej)}</div>
    ${cuidados(e).map(t => `<p class="gwarn">${esc(t)}</p>`).join("")}
    ${main}
    <div class="row"><button data-act="gPrev" ${live.i === 0 && live.n === 1 ? "disabled" : ""}>Anterior</button><button data-act="gSkip">Saltar ejercicio</button><button data-act="gEj" data-e="${st.ej}">Ver pasos</button></div>
  </div>`;
  mountFig(document.getElementById("gFig"), st.ej);
}

/* Detalle de un ejercicio */
function openEj(id) {
  const { esc, openSheet, S2, S1, head, fmtDay } = A();
  const e = EJ[id]; if (!e) return;
  const hist = [];
  for (const w of workouts()) { const s = (w.series || []).filter(x => x.ej === id); if (s.length) hist.push({ w, s }); }
  const rec = record(id);
  const dlg = S1.open ? S2 : S1;
  openSheet(dlg, `${head(e.n)}
    <div class="gfig" id="gDetFig"></div>
    <p class="note" style="margin:0">${esc(e.musc)}</p>
    <div><h4 class="gbt">Paso a paso</h4><ol class="gsteps">${(e.pasos || []).map(p => `<li>${esc(p)}</li>`).join("")}</ol></div>
    ${(e.claves || []).length || cuidados(e).length ? `<div><h4 class="gbt">Claves y cuidados</h4><ul class="gsteps">${[...(e.claves || []), ...cuidados(e)].map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>` : ""}
    <div><h4 class="gbt">Historial</h4>${rec ? `<p class="note" style="margin:0 0 6px">Récord: <b>${rec.kg} kg × ${rec.reps}</b> (${esc(fmtDay(rec.date))})</p>` : ""}${hist.length ? `<div class="glist">${hist.slice(0, 12).map(h => `<div class="li"><span>${esc(fmtDay(h.w.date))}</span><small>${h.s.map(x => x.seg ? x.seg + " s" : (x.kg ? x.kg + " kg × " : "") + (x.reps || 0)).join(" · ")}</small></div>`).join("")}</div>` : `<p class="note" style="margin:0">Todavía no hay registros de este ejercicio.</p>`}</div>`);
  mountFig(document.getElementById("gDetFig"), id, "det");
}
function record(id) {
  let best = null;
  for (const w of workouts()) for (const x of (w.series || [])) if (x.ej === id && x.kg > 0) {
    const e1 = x.kg * (1 + (x.reps || 0) / 30);
    if (!best || x.kg > best.kg || (x.kg === best.kg && x.reps > best.reps)) best = { kg: x.kg, reps: x.reps || 0, date: w.date, e1 };
  }
  return best;
}

/* Anotar sesión pasada (del cuaderno) */
let pastR = null;
function openPast(rid) {
  const { esc, openSheet, S1, head, today } = A();
  pastR = rid || pastR || rutinaDe(today()) || "push";
  const ps = pesas(pastR);
  openSheet(S1, `${head("Anotar sesión pasada")}
    <form data-form="gymPast" class="stack">
      <div class="row"><label style="flex:1">Fecha<input type="date" name="d" value="${today()}" max="${today()}" required></label><label style="flex:1">Duración (min)<input type="number" name="dur" inputmode="numeric" min="1" max="300" value="90" required></label></div>
      <label>Rutina<select name="r">${ORDER.map(k => `<option value="${k}" ${k === pastR ? "selected" : ""}>${esc(RUT[k].n)}</option>`).join("")}</select></label>
      <p class="note" style="margin:0">Copia lo que anotaste en el cuaderno. Deja vacío lo que no hiciste.</p>
      ${ps.map((s, i) => { const pf = prefill(s, 1); return `<fieldset class="gpast"><legend>${esc(ejName(s.ej))} <small>${esc(targetTxt(s.target, s.series))}</small></legend>${[...Array(s.series)].map((_, n) => `<div class="row gprow"><span>Serie ${n + 1}</span><input name="kg_${i}_${n}" inputmode="decimal" placeholder="${esc(pf.kg ?? "")} kg" aria-label="Peso serie ${n + 1}"><input name="re_${i}_${n}" inputmode="numeric" placeholder="${esc(pf.reps ?? "")} repes" aria-label="Repes serie ${n + 1}"></div>`).join("")}</fieldset>`; }).join("")}
      <button class="primary">Guardar sesión</button>
    </form>`);
  S1.querySelector('select[name="r"]').addEventListener("change", ev => openPast(ev.target.value));
}
document.addEventListener("submit", ev => {
  const f = ev.target; if (!f.dataset || f.dataset.form !== "gymPast") return;
  ev.preventDefault();
  const fd = Object.fromEntries(new FormData(f));
  const ps = pesas(fd.r), series = [];
  ps.forEach((s, i) => { for (let n = 0; n < s.series; n++) { const kg = parseFloat(fd[`kg_${i}_${n}`]), re = parseInt(fd[`re_${i}_${n}`], 10); if (kg > 0 || re > 0) series.push({ ej: s.ej, s: n + 1, kg: kg > 0 ? kg : 0, reps: re > 0 ? re : 0 }); } });
  if (!series.length) return A().toast("Escribe al menos una serie");
  const dur = Math.max(1, Math.min(300, parseInt(fd.dur, 10) || 60));
  const ini = A().parse(fd.d); ini.setHours(9, 0, 0, 0);
  A().put("wo-" + A().uid(), { kind: "workout", date: fd.d, r: fd.r, nombre: RUT[fd.r].n, inicio: ini.getTime(), fin: ini.getTime() + dur * 60000, dur, series, manual: true }, true);
  A().saveDay(fd.d, x => { x.hab.gym = true; }, true);
  A().closeSheet(A().S1); A().render(); A().toast("Sesión anotada");
});
document.addEventListener("input", ev => {
  const t = ev.target; if (!t.dataset || !t.dataset.gin || !live || !live.cur) return;
  live.cur[t.dataset.gin] = t.value === "" ? "" : Number(t.value.replace(",", "."));
  saveLive();
});

/* ---------- Seguimiento ---------- */
const isWeekend = d => { const w = A().parse(d).getDay(); return w === 0 || w === 6; };
function streak() {
  const { today, addDays } = A();
  const days = new Set(workouts().map(w => w.date));
  let d = today(), n = 0;
  if (!days.has(d)) d = addDays(d, -1);           // hoy todavía cuenta como pendiente
  for (let i = 0; i < 400; i++) {
    if (days.has(d)) n++;
    else if (!isWeekend(d)) break;                 // sábado y domingo no rompen la racha
    d = addDays(d, -1);
  }
  return n;
}
function weekStart(s) { const { parse, iso } = A(); const d = parse(s); const w = (d.getDay() + 6) % 7; d.setDate(d.getDate() - w); return iso(d); }
function segHTML() {
  const { esc, today, fmtDay, addDays } = A();
  const ws = workouts();
  if (!ws.length) return `<div class="card"><h3 style="margin:0 0 4px">Aún no hay sesiones</h3><p class="note" style="margin:0">Cuando termines una sesión guiada o anotes una del cuaderno, aquí verás tus días entrenados, tu racha, el volumen y tus récords.</p><div class="row" style="margin-top:10px"><button data-act="gPast">Anotar sesión pasada</button></div></div>`;
  const wk = weekStart(today());
  const thisWeek = ws.filter(w => w.date >= wk);
  const last4 = ws.filter(w => w.date >= addDays(wk, -21));
  const avgDur = Math.round(last4.reduce((a, w) => a + (w.dur || 0), 0) / (last4.length || 1));
  // Mapa de calor de 12 semanas
  const start = addDays(wk, -77), byDate = {};
  for (const w of ws) byDate[w.date] = (byDate[w.date] || 0) + (w.dur || 1);
  let cells = "";
  for (let c = 0; c < 12; c++) for (let r = 0; r < 7; r++) {
    const d = addDays(start, c * 7 + r), v = byDate[d] || 0, fut = d > today();
    cells += `<i class="${fut ? "fut" : v ? (v >= 75 ? "h3" : v >= 45 ? "h2" : "h1") : ""}" style="grid-column:${c + 1};grid-row:${r + 1}" title="${esc(fmtDay(d))}${v ? ": " + v + " min" : ""}"></i>`;
  }
  const recs = Object.keys(EJ).map(id => ({ id, r: record(id) })).filter(x => x.r).sort((a, b) => b.r.kg - a.r.kg);
  return `<div class="gstats">
      <div class="card"><b>${streak()}</b><small>días de racha</small></div>
      <div class="card"><b>${thisWeek.length}</b><small>sesiones esta semana</small></div>
      <div class="card"><b>${avgDur ? durTxt(avgDur) : "—"}</b><small>duración promedio</small></div>
    </div>
    <p class="note" style="margin:-4px 0 0">Sábado y domingo no rompen la racha.</p>
    <div class="card stack"><h3 style="margin:0">Días entrenados</h3><div class="gheat" aria-label="Días entrenados en las últimas 12 semanas">${cells}</div><div class="row note" style="gap:6px;font-size:12px">Menos <i class="gk"></i><i class="gk h1"></i><i class="gk h2"></i><i class="gk h3"></i> Más (según duración)</div></div>
    <div class="card stack"><h3 style="margin:0">Volumen por semana</h3><p class="note" style="margin:0">Peso × repeticiones de todas tus series. La línea es tu mejor semana.</p><div class="chart" id="gVol"></div></div>
    <div class="card stack"><h3 style="margin:0">Duración de cada sesión</h3><div class="chart" id="gDur"></div></div>
    <div class="card stack"><h3 style="margin:0">Récords por ejercicio</h3>${recs.length ? `<div class="glist">${recs.map(x => `<button class="li" data-act="gEj" data-e="${x.id}"><span>${esc(ejName(x.id))}</span><small>${x.r.kg} kg × ${x.r.reps} · ${esc(fmtDay(x.r.date))}</small></button>`).join("")}</div>` : `<p class="note" style="margin:0">Registra pesos para ver tus récords.</p>`}</div>
    <div class="card stack"><h3 style="margin:0">Historial</h3><div class="glist">${ws.slice(0, 40).map(w => `<div class="li ghist"><span><b>${esc(w.nombre || (RUT[w.r] || {}).n || "Sesión")}</b><small>${esc(fmtDay(w.date))} · ${durTxt(w.dur || 0)} · ${(w.series || []).length} series${w.manual ? " · del cuaderno" : ""}</small></span><button class="icon danger" data-act="gDel" data-k="${w.key}" aria-label="Borrar sesión del ${esc(fmtDay(w.date))}">✕</button></div>`).join("")}</div></div>`;
}
function drawCharts(root) {
  const { barChart, fmtShort, addDays, today } = A();
  const ws = workouts(), wk = weekStart(today());
  const weeks = [...Array(8)].map((_, i) => addDays(wk, -7 * (7 - i)));
  const vols = weeks.map(w => ws.filter(x => x.date >= w && x.date < addDays(w, 7)).reduce((a, x) => a + vol(x.series || []), 0));
  const avg = Math.max(...vols) || 1;   // la línea marca tu mejor semana
  const el = root.querySelector("#gVol");
  if (el) barChart(el, weeks.map((w, i) => ({ v: vols[i], label: fmtShort(w), tip: `Semana del ${fmtShort(w)}: ${Math.round(vols[i]).toLocaleString("es-PE")} kg` })), avg);
  const ds = ws.slice(0, 14).reverse();
  const el2 = root.querySelector("#gDur");
  if (el2) { if (ds.length) barChart(el2, ds.map(w => ({ v: w.dur || 0, label: fmtShort(w.date), tip: `${fmtShort(w.date)}: ${durTxt(w.dur || 0)}` })), 90); else el2.innerHTML = ""; }
}

/* ---------- acciones ---------- */
const ACT = {
  gView: b => { view = b.dataset.v; A().render(); },
  gPickOpen: () => { pickOpen = !pickOpen; A().render(); },
  gPick: b => { A().put("gymPick", { kind: "gymPick", date: A().today(), r: b.dataset.r }, true); pickOpen = false; A().render(); },
  gStart: b => start(b.dataset.r),
  gEj: b => openEj(b.dataset.e),
  gPast: () => openPast(),
  gSet: () => { if (live) logSet(); },
  gAdj: b => { if (!live || !live.cur) return; const f = b.dataset.f, v = Number(live.cur[f]) || 0, d = Number(b.dataset.d) * (f === "kg" ? (v > 30 || (v === 30 && b.dataset.d > 0) ? 5 : 2) : 1); live.cur[f] = Math.max(0, Math.round(((Number(live.cur[f]) || 0) + d) * 10) / 10); saveLive(); const i = document.querySelector(`[data-gin="${f}"]`); if (i) i.value = live.cur[f]; },
  gUseSug: b => { if (live && live.cur) { live.cur.kg = Number(b.dataset.kg); saveLive(); A().render(); } },
  gRest: b => { if (live) { live.until = Math.max(Date.now(), live.until + Number(b.dataset.d) * 1000); saveLive(); tick(); } },
  gRestSkip: () => { if (live) { live.phase = "work"; saveLive(); A().render(); } },
  gTimed: () => { if (live) { beep(1); live.phase = "timed"; live.until = Date.now() + curStep().target * 1000; saveLive(); A().render(); } },
  gTimedStop: () => { if (live) { live.cur = { seg: Math.max(1, Math.round(curStep().target - (live.until - Date.now()) / 1000)) }; logSet(); } },
  gTimedDone: () => { if (live) { live.cur = { seg: curStep().target }; logSet(); } },
  gSkip: () => { if (!live) return; live.skip.push(curStep().ej); live.n = curStep().series; nextSet(); live.phase = live.phase === "done" ? "done" : "work"; saveLive(); A().render(); },
  gPrev: () => { if (!live) return; if (live.n > 1) live.n--; else if (live.i > 0) { live.i--; live.n = curStep().series; } live.phase = "work"; live.cur = prefill(curStep(), live.n); saveLive(); A().render(); },
  gBack: () => { if (!live) return; live.i = steps(live.r).length - 1; live.n = curStep().series; live.phase = "work"; live.cur = prefill(curStep(), live.n); saveLive(); A().render(); },
  gEnd: () => {
    if (!live) return;
    if (!live.log.length) { if (confirm("¿Salir sin guardar? No registraste ninguna serie.")) { live = null; saveLive(); wake(false); clearInterval(tickT); A().render(); } return; }
    if (confirm("¿Terminar y guardar la sesión con lo que hiciste?")) finish();
  },
  gFinish: () => finish(),
  gDel: b => {
    const k = b.dataset.k, prev = A().get(k); if (!prev) return;
    A().del(k, true); A().render();
    A().toast("Sesión borrada", () => { A().put(k, prev, true); A().render(); });
  },
};

window.GYM = { render, ACT, isLive: () => { if (live === null) loadLive(); return !!live; }, reset: () => { live = null; } };
})();
