// Prueba de punta a punta de la pestaña Gym.
// Uso: node tests/mi-plan.e2e.cjs   (levanta un servidor local en public/mi-plan/ y usa Playwright con Chromium)
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const assert = require("assert");
const path = require("path");

// MI_PLAN_URL=http://localhost:3000/mi-plan prueba contra el Panel (next dev); si no, levanta un servidor estático en public/
const PORT = 8799, URL = process.env.MI_PLAN_URL || `http://localhost:${PORT}/mi-plan/`;
const ok = (c, m) => { assert.ok(c, m); console.log("✓", m); };

(async () => {
  const srv = process.env.MI_PLAN_URL ? { kill() {} } : spawn("python3", ["-m", "http.server", String(PORT)], { cwd: path.join(__dirname, "..", "public"), stdio: "ignore" });
  await new Promise(r => setTimeout(r, 800));
  const b = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  try {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 } })).newPage();
    const errs = [];
    p.on("pageerror", e => errs.push(e.message));
    p.on("dialog", d => d.accept());
    await p.addInitScript(() => {
      if (!localStorage.getItem("plan-comidas-perfiles"))
        localStorage.setItem("plan-comidas-perfiles", JSON.stringify({ list: [{ id: "t1", name: "Prueba", sex: "m", age: 21, h: 170, w: 94, act: 1.55, obj: "bajar", rate: 0.5, goalW: 87, kcal: 2300, prot: 150, carb: 240, fat: 70, water: 12 }], cur: "t1", theme: "light" }));
    });
    await p.clock.install({ time: new Date("2026-12-21T10:00:00") }); // lunes
    await p.goto(URL);
    ok((await p.title()) === "Mi Plan · Comida y Gym", "título nuevo");
    ok((await p.$$("nav.bot button")).length === 6, "6 pestañas en el menú");
    await p.click("nav.bot [data-tab=gym]");
    ok((await p.textContent("#v-gym h3")).trim() === "Push", "el lunes toca Push");
    ok(await p.$(".gwarn"), "aviso de muñeca");

    // Cambiar rutina
    await p.click("[data-act=gPickOpen]");
    await p.click("[data-act=gPick][data-r=legsA]");
    ok((await p.textContent("#v-gym h3")).trim() === "Legs A", "cambiar a Legs A");
    ok((await p.textContent("#v-gym .card")).includes("Rodilla"), "aviso de rodilla en Legs A");
    await p.click("[data-act=gPickOpen]");
    await p.click("[data-act=gPick][data-r=push]");

    // Detalle
    await p.click(".gex[data-e=press_banca_maq]");
    ok((await p.textContent("#sheet")).includes("Paso a paso"), "detalle del ejercicio con pasos");
    await p.click("#sheet [data-act=close]");

    // Sesión guiada
    await p.click("[data-act=gStart]");
    ok((await p.textContent(".glive h3")).trim() === "Calentamiento", "la sesión empieza por el calentamiento");
    await p.click("[data-act=gTimedDone]");
    for (let i = 0; i < 5; i++) await p.click("[data-act=gSkip]");
    ok((await p.textContent(".glive h3")).trim() === "Press de banca en máquina", "saltar ejercicios");
    await p.fill("[data-gin=kg]", "40"); await p.fill("[data-gin=reps]", "8");
    await p.click('[aria-label="Más peso"]');
    ok((await p.inputValue("[data-gin=kg]")) === "45", "botón + suma 5 kg");
    await p.click("[data-act=gSet]");
    ok((await p.textContent("#gTimer")).trim() === "2:30", "descanso de 2:30");
    await p.reload(); await p.click("nav.bot [data-tab=gym]");
    ok(await p.$("#gTimer"), "la sesión sigue después de recargar");
    await p.clock.fastForward(151000); await p.waitForTimeout(400);
    ok((await p.inputValue("[data-gin=kg]")) === "45", "la serie 2 viene con el peso de la serie 1");
    await p.click("[data-act=gSet]");
    await p.click("[data-act=gEnd]");
    const data = await p.evaluate(() => JSON.parse(localStorage.getItem("plan-comidas-datos-t1")));
    const wo = Object.values(data).filter(x => x.kind === "workout");
    ok(wo.length === 1 && wo[0].series.filter(s => s.ej === "press_banca_maq").length === 2, "se guarda el doc workout con sus series");
    ok(wo[0].inicio && wo[0].fin && wo[0].dur >= 1 && wo[0].r === "push", "workout con rutina, inicio, fin y duración");
    ok(data["d-2026-12-21"].hab.gym === true, "marca el hábito Entrené");

    // Sesión pasada del cuaderno
    await p.click("[data-act=gPast]");
    await p.selectOption("#sheet select[name=r]", "legsB");
    await p.fill("#sheet input[name=d]", "2026-12-18");
    ok((await p.textContent("#sheet legend")).startsWith("Peso muerto rumano"), "la sesión pasada pide solo las pesas");
    await p.fill("#sheet input[name=kg_0_0]", "60"); await p.fill("#sheet input[name=re_0_0]", "8");
    await p.click("#sheet button.primary");

    // Seguimiento
    await p.click("[data-act=gView][data-v=seg]");
    const st = (await p.textContent(".gstats")).replace(/\s+/g, " ");
    ok(/2\s*días de racha/.test(st), "racha de 2 (viernes y lunes; el fin de semana no la rompe)");
    ok((await p.$$(".gheat i.h1, .gheat i.h2, .gheat i.h3")).length === 2, "2 días en el mapa de calor");
    ok((await p.textContent("#v-gym")).includes("Peso muerto rumano"), "récords por ejercicio");
    await p.click("[data-act=gDel] >> nth=0");
    ok((await p.$$(".ghist")).length === 1, "borrar una sesión del historial");

    // Escritorio: el menú no llega a la esquina (insignia de Netlify)
    await p.setViewportSize({ width: 1280, height: 800 });
    const nav = await p.$eval("nav.bot", n => n.getBoundingClientRect().right);
    ok(nav < 1280 - 200, "en escritorio el menú deja libre la esquina derecha");
    ok(!errs.length, "sin errores de JavaScript" + (errs.length ? ": " + errs.join("; ") : ""));
  } finally { await b.close(); srv.kill(); }
})().catch(e => { console.error("✗", e.message); process.exit(1); });
