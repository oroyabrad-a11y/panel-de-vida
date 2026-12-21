/* Biblioteca de ejercicios: animación (ver figura.js), pasos, claves y cuidados. */
(() => {
"use strict";
const G = 186;                      // piso
const FL = { t: "floor" };
const rect = (x, y, w, h, z) => ({ t: "rect", x, y, w, h, z });
const line = (x1, y1, x2, y2, w, z) => ({ t: "line", x1, y1, x2, y2, w, z });
const seat = (x, y = 146) => [rect(x - 26, y, 52, 10), line(x, y + 10, x, G, 6), line(x - 30, G, x + 30, G, 5), rect(x - 34, y - 64, 10, 66)];
const bench = (x1, x2, y = 150) => [rect(x1, y, x2 - x1, 10), line(x1 + 8, y + 10, x1 + 8, G, 5), line(x2 - 8, y + 10, x2 - 8, G, 5)];
const cable = (from, to = "hN", z = "back") => ({ t: "cable", from, to, z });
const db = (at, v) => ({ t: "db", at, v, z: "front" });
const pad = (at, r) => ({ t: "pad", at, r, z: "front" });
const band = (from, to) => ({ t: "band", from, to, z: "front" });

// Posiciones base
const STAND = { x: 116, y: 100, t: -90, uaN: 90, faN: 90, fN: [120, G], fF: [114, G] };
const SIT = { x: 100, y: 142, t: -90, thN: 0, snN: 90, uaN: 90, faN: 90 };          // sentado en máquina
const FLOOR_BACK = { x: 130, y: 174, t: 180, hd: 0 };                               // acostado boca arriba (cabeza a la izquierda)

const E = {};
const def = (id, o) => { E[id] = { id, ...o }; };

/* ---------- PUSH ---------- */
def("press_banca_maq", {
  n: "Press de banca en máquina", musc: "Pecho, hombro frontal y tríceps", tipo: "reps", muneca: true,
  anim: { props: [FL, ...seat(98), line(80, 150, 84, 76, 6)], poses: [{ ...SIT, uaN: 150, faN: -8 }, { ...SIT, uaN: 2, faN: 0 }], seq: [[1, 1], [1, 0.3], [0, 2.2], [0, 0.4]], foco: ["uaN", "faN", "t"], extra: [{ t: "handle", at: "hN", z: "front" }] },
  pasos: ["Ajusta el asiento para que las manijas queden a la altura del pecho", "Espalda pegada al respaldo y pies firmes", "Empuja hasta casi estirar los brazos, sin bloquear los codos", "Regresa lento (2–3 s) hasta sentir el pecho estirado"],
  claves: ["Hombros abajo y atrás", "Muñecas rectas, en línea con el antebrazo"],
});
def("press_inclinado", {
  n: "Press inclinado (máquina o mancuernas)", musc: "Pecho alto y hombro frontal", tipo: "reps", muneca: true,
  anim: { props: [FL, ...bench(70, 130, 150), line(76, 150, 52, 92, 9)], poses: [{ x: 100, y: 142, t: -125, thN: 10, snN: 90, uaN: 150, faN: -60 }, { x: 100, y: 142, t: -125, thN: 10, snN: 90, uaN: -50, faN: -50 }], seq: [[1, 1], [1, 0.3], [0, 2.2], [0, 0.4]], foco: ["uaN", "faN", "t"], extra: [db("hN")] },
  pasos: ["Banco a unos 30°", "Baja las mancuernas a los costados del pecho alto", "Empuja hacia arriba sin chocarlas", "Baja lento, codos a unos 45° del cuerpo"],
  claves: ["Con mancuernas usa muñequeras", "No arquees de más la espalda"],
});
def("press_militar", {
  n: "Press militar en máquina", musc: "Hombros y tríceps", tipo: "reps", muneca: true,
  anim: { props: [FL, ...seat(98), line(82, 150, 86, 80, 6)], poses: [{ ...SIT, uaN: 105, faN: -85 }, { ...SIT, uaN: -86, faN: -88 }], seq: [[1, 1], [1, 0.3], [0, 2], [0, 0.4]], foco: ["uaN", "faN"], extra: [{ t: "handle", at: "hN", z: "front" }] },
  pasos: ["Asiento a la altura en que las manijas quedan a la altura de los hombros", "Empuja hacia arriba hasta casi estirar", "Baja controlado hasta la altura de la barbilla"],
  claves: ["Abdomen apretado, sin arquear la espalda", "Respira: suelta el aire al empujar"],
});
def("laterales_polea", {
  n: "Elevaciones laterales en polea", musc: "Hombro lateral", tipo: "reps",
  anim: { view: "front", props: [FL, cable([150, 182], "hN")], poses: [{ x: 120, y: 100, t: -90, uaN: 96, faN: 94, uaF: 84, faF: 86, thN: 92, snN: 90 }, { x: 120, y: 100, t: -90, uaN: 182, faN: 178, uaF: 84, faF: 86, thN: 92, snN: 90 }], seq: [[1, 1], [1, 0.3], [0, 2.2], [0, 0.3]], foco: ["uaN"], extra: [{ t: "handle", at: "hN", z: "front" }] },
  pasos: ["Polea abajo, al lado contrario del brazo que trabaja", "Sube el brazo hacia el costado hasta la altura del hombro", "Codo apenas doblado, como si sirvieras agua", "Baja lento; drop set: termina con menos peso sin descansar"],
  claves: ["No subas los hombros a las orejas", "Sin impulso con el cuerpo"],
});
def("jalon_triceps", {
  n: "Jalón de tríceps en polea", musc: "Tríceps", tipo: "reps",
  anim: { props: [FL, cable([140, 14], "hN")], poses: [{ ...STAND, t: -82, uaN: 96, faN: -20 }, { ...STAND, t: -82, uaN: 96, faN: 80 }], seq: [[1, 0.9], [1, 0.3], [0, 2], [0, 0.3]], foco: ["faN"], extra: [{ t: "handle", at: "hN", z: "front" }] },
  pasos: ["Codos pegados a los costados", "Empuja hacia abajo hasta estirar los brazos", "Sube lento sin mover los codos"],
  claves: ["Solo se mueve el antebrazo", "Muñecas firmes"],
});
def("triceps_katana", {
  n: "Tríceps katana (polea por encima de la cabeza)", musc: "Tríceps (cabeza larga)", tipo: "reps",
  anim: { props: [FL, cable([40, 170], "hN")], poses: [{ x: 112, y: 102, t: -65, uaN: -70, faN: 150, fN: [140, G], fF: [86, G] }, { x: 112, y: 102, t: -65, uaN: -70, faN: -55, fN: [140, G], fF: [86, G] }], seq: [[1, 1], [1, 0.3], [0, 2], [0, 0.3]], foco: ["faN"], extra: [{ t: "handle", at: "hN", z: "front" }] },
  pasos: ["De espaldas a la polea baja, un pie adelante", "Cuerda detrás de la cabeza, codos apuntando adelante", "Estira los brazos hacia adelante y arriba", "Regresa lento sintiendo el estiramiento"],
  claves: ["Codos quietos", "Si molesta la muñeca, usa la cuerda con agarre neutro"],
});
def("fondos_asistidos", {
  n: "Fondos asistidos", musc: "Pecho bajo y tríceps", tipo: "reps", muneca: true,
  anim: { props: [FL, line(96, 108, 150, 108, 6), line(150, 108, 150, G, 6)], poses: [{ x: 118, y: 104, t: -88, hN: [124, 108], thN: 95, snN: 178 }, { x: 114, y: 130, t: -76, hN: [124, 108], thN: 100, snN: 178 }], seq: [[1, 2], [1, 0.3], [0, 1], [0, 0.4]], foco: ["uaN", "faN", "t"], elbow: { N: "back", F: "back" }, extra: [{ t: "seg", a: "kN", b: "aN", dy: 9, w: 9 }] },
  pasos: ["Apoya las rodillas en la plataforma de asistencia", "Baja hasta que los brazos queden a 90°", "Empuja hacia arriba sin bloquear los codos"],
  claves: ["No bajes de más si molesta el hombro", "Muñecas rectas sobre las barras"],
});
def("crunch_maquina", {
  n: "Crunch en máquina", musc: "Abdomen", tipo: "reps",
  anim: { props: [FL, ...seat(98)], poses: [{ ...SIT, t: -95, uaN: 60, faN: -100 }, { ...SIT, t: -45, uaN: 110, faN: -40 }], seq: [[1, 1], [1, 0.5], [0, 1.8], [0, 0.3]], foco: ["t"] },
  pasos: ["Toma las manijas a la altura del pecho", "Enrolla el tronco hacia abajo apretando el abdomen", "Regresa lento sin soltar la tensión"],
  claves: ["El movimiento sale del abdomen, no de los brazos"],
});

/* ---------- PULL ---------- */
const JALON = (agarre) => ({ props: [FL, ...seat(98), rect(118, 124, 16, 10), cable([110, 6], "hN")], poses: [{ ...SIT, t: -98, hN: [114, 30] }, { ...SIT, t: -100, uaN: 112, faN: -72 }], seq: [[1, 1], [1, 0.4], [0, 2.2], [0, 0.3]], foco: ["uaN", "t"], extra: [{ t: "handle", at: "hN", z: "front" }], alt: agarre });
def("jalon_neutro", { n: "Jalón al pecho agarre neutro", musc: "Espalda ancha (dorsal) y bíceps", tipo: "reps", anim: JALON("Jalón neutro"),
  pasos: ["Rodillas bajo el soporte", "Saca el pecho y lleva los codos hacia abajo y atrás", "Baja la manija hasta el pecho alto", "Sube lento hasta estirar los brazos"], claves: ["Piensa en llevar los codos a los bolsillos", "No te balancees hacia atrás"] });
def("jalon_v", { n: "Jalón con agarre en V", musc: "Dorsal y espalda media", tipo: "reps", anim: JALON("Jalón en V"),
  pasos: ["Agarre en V con palmas enfrentadas", "Baja hacia el pecho sacando el pecho", "Aprieta la espalda abajo 1 s", "Sube lento"], claves: ["Hombros lejos de las orejas"] });
def("jalon_pecho", { n: "Jalón al pecho", musc: "Dorsal y bíceps", tipo: "reps", anim: JALON("Jalón al pecho"),
  pasos: ["Agarre un poco más ancho que los hombros", "Baja la barra al pecho alto", "Sube lento hasta estirar"], claves: ["Sube 5 kg solo cuando salgan las repes limpias"] });
const REMO = { props: [FL, ...seat(98), line(182, 124, 182, G, 6), cable([182, 124], "hN")], poses: [{ ...SIT, t: -80, uaN: 2, faN: 0 }, { ...SIT, t: -92, uaN: 165, faN: 5 }], seq: [[1, 1], [1, 0.5], [0, 2], [0, 0.3]], foco: ["uaN", "t"], extra: [{ t: "handle", at: "hN", z: "front" }] };
def("remo_abierto", { n: "Remo abierto (sentado)", musc: "Espalda alta y deltoide posterior", tipo: "reps", anim: REMO,
  pasos: ["Agarre ancho, codos abiertos", "Jala hacia el pecho juntando los omóplatos", "Aprieta 1 s y regresa lento"], claves: ["Tronco quieto, sin balanceo"] });
def("remo_unilateral", { n: "Remo unilateral neutro", musc: "Dorsal y espalda media", tipo: "reps", muneca: true, anim: REMO,
  pasos: ["Un brazo a la vez, palma mirando hacia ti", "Jala el codo hacia la cadera", "Regresa lento estirando la espalda"], claves: ["Sube de 2 en 2 kg si la muñeca no molesta", "No gires el tronco"] });
def("pec_deck_inv", {
  n: "Pec deck invertido", musc: "Deltoide posterior y espalda alta", tipo: "reps",
  anim: { view: "front", sit3d: true, props: [FL, ...seat(120, 146)], poses: [{ x: 120, y: 142, t: -90, uaN: 30, faN: 20, thN: 100, snN: 90 }, { x: 120, y: 142, t: -90, uaN: 180, faN: 180, thN: 100, snN: 90 }], seq: [[1, 1], [1, 0.4], [0, 2], [0, 0.3]], foco: ["uaN", "uaF"], extra: [{ t: "handle", at: "hN", z: "front" }, { t: "handle", at: "hF", z: "front" }], alt: "Vista desde atrás" },
  pasos: ["Siéntate mirando la máquina, pecho contra el respaldo", "Abre los brazos hacia atrás en arco", "Junta los omóplatos 1 s", "Regresa lento"], claves: ["Brazos casi rectos", "No subas los hombros"],
});
def("trapecio_db", {
  n: "Encogimiento de trapecio con mancuernas", musc: "Trapecio", tipo: "reps",
  anim: { view: "front", props: [FL], poses: [{ x: 120, y: 100, t: -90, uaN: 92, faN: 90, thN: 92, snN: 90, sh: 0 }, { x: 120, y: 100, t: -90, uaN: 92, faN: 90, thN: 92, snN: 90, sh: 9 }], seq: [[1, 0.8], [1, 1], [0, 1.5], [0, 0.3]], foco: ["t"], extra: [db("hN", true), db("hF", true)] },
  pasos: ["Mancuernas a los costados", "Sube los hombros hacia las orejas", "Aguanta 1 s arriba y baja lento"], claves: ["No gires los hombros", "Cuello neutro"],
});
def("curl_inclinado", {
  n: "Curl inclinado con mancuernas", musc: "Bíceps (cabeza larga)", tipo: "reps",
  anim: { props: [FL, ...bench(70, 130, 150), line(76, 150, 52, 92, 9)], poses: [{ x: 100, y: 142, t: -122, thN: 10, snN: 90, uaN: 100, faN: 98 }, { x: 100, y: 142, t: -122, thN: 10, snN: 90, uaN: 100, faN: -40 }], seq: [[1, 1], [1, 0.3], [0, 3], [0, 0.4]], foco: ["faN", "uaN"], extra: [db("hN")] },
  pasos: ["Banco a 45–60°, brazos colgando", "Sube sin mover los codos", "Baja en 3 segundos hasta estirar del todo"], claves: ["El estiramiento abajo es lo que hace crecer la cabeza larga", "Sube a 12 kg cuando hagas 12 repes con 10 kg en las 3 series"],
});
def("curl_predicador", {
  n: "Curl predicador", musc: "Bíceps", tipo: "reps",
  anim: { props: [FL, ...seat(98), line(100, 102, 128, 128, 10)], poses: [{ ...SIT, t: -80, uaN: 45, faN: 60 }, { ...SIT, t: -80, uaN: 45, faN: -95 }], seq: [[1, 1], [1, 0.3], [0, 2.5], [0, 0.3]], foco: ["faN"], extra: [db("hN")] },
  pasos: ["Axila pegada al borde del pad", "Sube hasta que el antebrazo quede vertical", "Baja lento hasta casi estirar"], claves: ["No despegues el brazo del pad", "Sin rebote abajo"],
});
def("curl_martillo", {
  n: "Curl martillo", musc: "Braquial y antebrazo", tipo: "reps",
  anim: { props: [FL], poses: [{ ...STAND, t: -88, uaN: 97, faN: 92 }, { ...STAND, t: -88, uaN: 100, faN: -62 }], seq: [[1, 1], [1, 0.3], [0, 2], [0, 0.3]], foco: ["uaN", "faN"], extra: [db("hN", true)] },
  pasos: ["Palmas mirándose, como si tuvieras martillos", "Sube sin balancear el cuerpo", "Baja lento"], claves: ["Codos quietos a los costados"],
});
def("curl_bayesiano", {
  n: "Curl bayesiano (polea detrás)", musc: "Bíceps (cabeza larga)", tipo: "reps",
  anim: { props: [FL, cable([46, 176], "hN")], poses: [{ x: 116, y: 100, t: -84, uaN: 112, faN: 112, fN: [140, G], fF: [96, G] }, { x: 116, y: 100, t: -84, uaN: 112, faN: -40, fN: [140, G], fF: [96, G] }], seq: [[1, 1], [1, 0.3], [0, 2.5], [0, 0.3]], foco: ["faN"], extra: [{ t: "handle", at: "hN", z: "front" }] },
  pasos: ["De espaldas a la polea baja, un paso adelante", "El brazo queda un poco detrás del cuerpo", "Sube sin adelantar el codo", "Baja lento sintiendo el estiramiento"], claves: ["Empieza el jueves por aquí: es tu músculo prioridad"],
});
def("laterales_db", {
  n: "Elevaciones laterales con mancuernas", musc: "Hombro lateral", tipo: "reps",
  anim: { view: "front", props: [FL], poses: [{ x: 120, y: 100, t: -90, uaN: 96, faN: 94, thN: 92, snN: 90 }, { x: 120, y: 100, t: -90, uaN: 180, faN: 176, thN: 92, snN: 90 }], seq: [[1, 1], [1, 0.3], [0, 2.2], [0, 0.3]], foco: ["uaN", "uaF"], extra: [db("hN"), db("hF")] },
  pasos: ["Sube los brazos a los costados hasta la altura de los hombros", "Codos apenas doblados", "Baja lento"], claves: ["Peso ligero, técnica limpia", "Sin impulso"],
});
def("press_militar_ligero", { ...{}, n: "Press militar ligero", musc: "Hombros", tipo: "reps", muneca: true, ref: "press_militar",
  pasos: ["Igual que el press militar, con un peso cómodo", "Enfócate en el control"], claves: ["Es trabajo extra para el hombro: no vayas al fallo"] });
def("curl_cuello", {
  n: "Curl de cuello con disco", musc: "Cuello (flexores)", tipo: "reps",
  anim: { props: [FL, ...bench(70, 170, 150)], poses: [{ x: 128, y: 146, t: 180, hd: 40, thN: 0, snN: 0, uaN: -150, faN: 20 }, { x: 128, y: 146, t: 180, hd: -40, thN: 0, snN: 0, uaN: -150, faN: 20 }], seq: [[1, 1.2], [1, 0.4], [0, 1.8], [0, 0.3]], foco: [], extra: [] },
  pasos: ["Boca arriba en el banco, cabeza fuera del borde", "Disco ligero sobre la frente, sostenido con las manos", "Lleva la barbilla al pecho y regresa lento", "Para extensión: boca abajo, disco en la nuca"], claves: ["Peso ligero y lento, sin tirones", "Si duele, marea u hormiguea, para"],
});

/* ---------- PIERNA ---------- */
def("sentadilla_maq", {
  n: "Sentadilla en máquina", musc: "Cuádriceps y glúteo", tipo: "reps", rodilla: true,
  anim: { props: [FL, line(70, 40, 70, G, 6), { t: "pad", at: "n", r: 6, z: "front" }], poses: [{ x: 110, y: 100, t: -86, uaN: 120, faN: -60, fN: [124, G], fF: [118, G] }, { x: 92, y: 136, t: -70, uaN: 120, faN: -60, fN: [124, G], fF: [118, G] }], seq: [[1, 2.2], [1, 0.3], [0, 1.2], [0, 0.5]], foco: ["thN", "thF"] },
  pasos: ["Pies al ancho de los hombros, en la mitad de la plataforma", "Baja controlado hasta donde la rodilla esté estable", "Empuja con todo el pie para subir"], claves: ["Rodillas alineadas con la punta de los pies", "Primera semana: 20 % menos de peso", "LCA: sin rebote abajo y sin girar la rodilla"],
});
def("extension_cuad", {
  n: "Extensión de cuádriceps", musc: "Cuádriceps", tipo: "reps", rodilla: true,
  anim: { props: [FL, ...seat(98), line(80, 150, 84, 80, 6)], poses: [{ ...SIT, snN: 95, snF: 95 }, { ...SIT, snN: 4, snF: 4 }], seq: [[1, 1], [1, 1], [0, 2.5], [0, 0.3]], foco: ["thN"], extra: [pad("aN", 7)] },
  pasos: ["Rodilla alineada con el eje de la máquina", "Estira la pierna y aprieta 1 s arriba", "Baja lento"], claves: ["Peso moderado y controlado", "Con el LCA roto: el rango que te indique el traumatólogo o el fisio"],
});
def("curl_femoral", {
  n: "Curl femoral", musc: "Isquiotibiales", tipo: "reps", rodilla: true,
  anim: { props: [FL, ...bench(50, 160, 150)], poses: [{ x: 120, y: 142, t: 180, hd: 0, uaN: 100, faN: 90, thN: 0, snN: 0, ftN: 90 }, { x: 120, y: 142, t: 180, hd: 0, uaN: 100, faN: 90, thN: 0, snN: -105, ftN: -15 }], seq: [[1, 1], [1, 0.5], [0, 2.5], [0, 0.3]], foco: ["thN", "snN"], extra: [pad("aN", 7)] },
  pasos: ["Rodillas justo fuera del borde, rodillo sobre los tobillos", "Lleva los talones hacia el glúteo", "Baja lento sin soltar"], claves: ["Los isquios protegen la rodilla sin LCA: es clave", "No levantes la cadera"],
});
def("aductores", {
  n: "Máquina de aductores", musc: "Aductores (parte interna del muslo)", tipo: "reps",
  anim: { view: "front", sit3d: true, len: { th: 0.5 }, props: [FL, rect(90, 146, 60, 10), line(120, 156, 120, G, 6), line(90, G, 150, G, 5)], poses: [{ x: 120, y: 142, t: -90, uaN: 100, faN: 80, thN: 162, snN: 95 }, { x: 120, y: 142, t: -90, uaN: 100, faN: 80, thN: 112, snN: 92 }], seq: [[1, 1], [1, 0.5], [0, 2], [0, 0.3]], foco: ["thN", "thF"], extra: [pad("kN", 6), pad("kF", 6)], alt: "Sentado: piernas abiertas que se cierran" },
  pasos: ["Siéntate con las almohadillas en la parte interna de las rodillas", "Cierra las piernas apretando", "Abre lento"], claves: ["Rango cómodo, sin forzar la apertura"],
});
def("pantorrillas", {
  n: "Elevación de talones (pantorrillas)", musc: "Pantorrillas", tipo: "reps",
  anim: { props: [FL], poses: [{ ...STAND, fN: undefined, fF: undefined, thN: 90, snN: 90, ftN: 0 }, { ...STAND, y: 90, fN: undefined, fF: undefined, thN: 90, snN: 90, ftN: 40 }], seq: [[1, 1], [1, 1], [0, 2], [0, 0.4]], foco: ["snN"] },
  pasos: ["Sube en puntas lo más alto que puedas", "Aguanta 1 s", "Baja lento hasta estirar"], claves: ["Sin rebote", "Apóyate en algo si la rodilla está inestable"],
});
def("rumano", {
  n: "Peso muerto rumano", musc: "Isquiotibiales y glúteo", tipo: "reps", rodilla: true,
  anim: { props: [FL], poses: [{ x: 114, y: 100, t: -88, uaN: 92, faN: 90, fN: [122, G], fF: [116, G] }, { x: 98, y: 104, t: -15, uaN: 90, faN: 90, fN: [122, G], fF: [116, G] }], seq: [[1, 2.2], [1, 0.3], [0, 1.3], [0, 0.4]], foco: ["thN", "t"], extra: [{ t: "plate", at: "hN", z: "front" }] },
  pasos: ["Rodillas apenas dobladas y fijas", "Lleva la cadera hacia atrás con la espalda recta", "Baja hasta sentir los isquios (a media canilla)", "Sube apretando el glúteo"], claves: ["La barra roza las piernas", "Espalda neutra siempre"],
});
def("hip_thrust", {
  n: "Hip thrust", musc: "Glúteo", tipo: "reps", rodilla: true,
  anim: { props: [FL, rect(26, 142, 48, 44)], poses: [{ x: 114, y: 173, t: -140, hd: 15, hN: [116, 165], hF: [116, 165], fN: [160, G], fF: [154, G] }, { x: 126, y: 140, t: 180, hd: 30, hN: [128, 132], hF: [128, 132], fN: [160, G], fF: [154, G] }], seq: [[1, 1], [1, 1], [0, 2], [0, 0.3]], foco: ["thN", "t"], knee: { N: "up", F: "up" }, elbow: { N: "up", F: "up" }, extra: [{ t: "plate", at: "r", z: "front" }] },
  pasos: ["Espalda alta apoyada en el banco, barra en la cadera", "Empuja con los talones hasta alinear rodillas, cadera y hombros", "Aprieta el glúteo 1 s arriba", "Baja controlado"], claves: ["Barbilla hacia el pecho", "Rodillas sin irse hacia adentro"],
});
def("lumbar", {
  n: "Hiperextensiones (lumbar)", musc: "Espalda baja y glúteo", tipo: "reps",
  anim: { cam3d: { az: 10, el: 0.2 }, props: [FL, line(112, 137, 125, 121, 12), line(119, 131, 119, G, 6), line(70, 176, 129, 172, 5), line(56, 180, 72, 166, 8)], poses: [{ x: 120, y: 112, t: 58, hd: 18, hNr: [12, 9], hFr: [12, 9], fN: [66, 176], fF: [70, 178] }, { x: 120, y: 112, t: -50, hd: 0, hNr: [12, 9], hFr: [12, 9], fN: [66, 176], fF: [70, 178] }], seq: [[1, 1.2], [1, 0.6], [0, 1.8], [0, 0.3]], foco: ["t"], elbow: { N: "chest", F: "chest" } },
  pasos: ["Cadera sobre el borde del soporte", "Baja con la espalda recta", "Sube hasta que el cuerpo quede en línea, sin pasarte"], claves: ["No hiperextiendas arriba", "Movimiento lento"],
});
def("abdominales", {
  n: "Crunch abdominal en el piso", musc: "Abdomen", tipo: "reps",
  anim: { props: [FL], poses: [{ x: 130, y: 176, t: 180, hd: 0, hNr: [26, 8], hFr: [26, 8], fN: [176, G], fF: [170, G] }, { x: 130, y: 176, t: -158, arch: -6, hd: 25, hNr: [26, 8], hFr: [26, 8], fN: [176, G], fF: [170, G] }], seq: [[1, 1], [1, 0.5], [0, 1.5], [0, 0.3]], foco: ["t"], knee: { N: "up", F: "up" }, elbow: { N: "chest", F: "chest" } },
  pasos: ["Boca arriba, rodillas dobladas", "Despega los hombros del piso apretando el abdomen", "Baja lento"], claves: ["No jales el cuello con las manos"],
});

/* ---------- RODILLA Y CADERA (casa) ---------- */
def("iso_cuad", {
  n: "Isométrico de cuádriceps", musc: "Cuádriceps", tipo: "tiempo", seg: 10, rodilla: true,
  anim: { props: [FL, { t: "pad", at: "kN", r: 6, z: "front" }], poses: [{ x: 90, y: 172, t: -70, uaN: 120, faN: 90, thN: 2, snN: -2, ftN: -80 }, { x: 90, y: 172, t: -70, uaN: 120, faN: 90, thN: 0, snN: 0, ftN: -95 }], seq: [[1, 0.6], [1, 2], [0, 0.6], [0, 1]], foco: ["thN"] },
  pasos: ["Sentado en el piso, piernas estiradas, toalla enrollada bajo la rodilla", "Aprieta el muslo empujando la toalla hacia abajo", "Aguanta 10 s y suelta"], claves: ["Debes ver cómo se marca el músculo sobre la rodilla"],
});
def("pierna_recta", {
  n: "Elevación de pierna recta", musc: "Cuádriceps y flexor de cadera", tipo: "reps", rodilla: true,
  anim: { props: [FL], poses: [{ ...FLOOR_BACK, uaN: 180, faN: 180, thN: 0, snN: 0, ftN: -80, fF: [160, G] }, { ...FLOOR_BACK, uaN: 180, faN: 180, thN: -40, snN: -40, ftN: -120, fF: [160, G] }], seq: [[1, 1], [1, 1], [0, 2], [0, 0.5]], foco: ["thN"], knee: { F: "up" } },
  pasos: ["Boca arriba, una rodilla doblada", "La otra pierna recta: aprieta el muslo", "Súbela hasta la altura de la otra rodilla", "Baja lento"], claves: ["La rodilla no se dobla al subir"],
});
def("tke", {
  n: "Extensión terminal de rodilla con liga", musc: "Cuádriceps (bloqueo de rodilla)", tipo: "reps", rodilla: true,
  anim: { props: [FL, band([200, 140], "kN")], poses: [{ x: 108, y: 106, t: -84, uaN: 90, faN: 90, fN: [124, G], fF: [104, G] }, { x: 116, y: 100, t: -88, uaN: 90, faN: 90, fN: [124, G], fF: [104, G] }], seq: [[1, 0.8], [1, 1], [0, 1.5], [0, 0.3]], foco: ["thN"] },
  pasos: ["Liga atada adelante, detrás de la rodilla", "Rodilla un poco doblada", "Estira la rodilla apretando el muslo", "Regresa lento"], claves: ["Movimiento corto y controlado"],
});
def("wall_sit", {
  n: "Sentadilla isométrica en la pared", musc: "Cuádriceps y glúteo", tipo: "tiempo", seg: 30, rodilla: true,
  anim: { props: [FL, line(70, 30, 70, G, 6)], poses: [{ x: 80, y: 120, t: -92, uaN: 90, faN: 80, fN: [124, G], fF: [118, G] }, { x: 80, y: 142, t: -92, uaN: 90, faN: 80, fN: [124, G], fF: [118, G] }], seq: [[1, 2], [1, 3], [0, 2], [0, 1]], foco: ["thN"] },
  pasos: ["Espalda pegada a la pared", "Baja hasta donde estés estable, sin pasar de 90°", "Aguanta el tiempo"], claves: ["Rodillas sobre los tobillos", "Si molesta, sube un poco"],
});
def("step_up", {
  n: "Step-up a escalón bajo", musc: "Cuádriceps y glúteo", tipo: "reps", rodilla: true,
  anim: { props: [FL, rect(118, 160, 50, 26)], poses: [{ x: 108, y: 120, t: -80, uaN: 90, faN: 90, fN: [138, 160], fF: [96, G] }, { x: 132, y: 76, t: -88, uaN: 90, faN: 90, fN: [138, 160], fF: [150, 160] }], seq: [[1, 1.2], [1, 0.4], [0, 2], [0, 0.4]], foco: ["thN"], knee: { F: "front" } },
  pasos: ["Pie completo sobre el escalón", "Sube empujando con esa pierna, sin impulsarte con la de abajo", "Baja lento"], claves: ["Rodilla alineada con el pie", "Escalón bajo al inicio"],
});
def("silla", {
  n: "Sentarse y pararse de una silla", musc: "Cuádriceps y glúteo", tipo: "reps", rodilla: true,
  anim: { props: [FL, rect(54, 142, 44, 8), line(58, 150, 58, G, 4), line(94, 150, 94, G, 4), line(56, 142, 54, 90, 5)], poses: [{ x: 76, y: 138, t: -62, uaN: 30, faN: 0, fN: [122, G], fF: [116, G] }, { x: 108, y: 100, t: -88, uaN: 60, faN: 0, fN: [122, G], fF: [116, G] }], seq: [[1, 1], [1, 0.4], [0, 3], [0, 0.6]], foco: ["thN"] },
  pasos: ["Siéntate en 3 segundos, controlado", "Párate empujando con los dos pies", "Brazos adelante para equilibrar"], claves: ["Sin dejarte caer en la silla"],
});
def("almeja", {
  n: "Almeja con liga", musc: "Glúteo medio", tipo: "reps",
  anim: { len: { th: 0.75 }, len3: {}, roll: 90, lift: 19, cam3d: { az: 12, el: 0.95, zoom: 0.72 }, props: [FL, band("kN", "kF")], poses: [{ x: 132, y: 168, t: 180, hd: 0, uaN: -170, faN: 100, uaF: -170, faF: 100, thN: 20, snN: 160, thF: 25, snF: 165, j3: { kN: [161, 137, 9], aN: [190, 165, 9], tN: [200, 172, 9], kF: [161, 137, -9], aF: [190, 165, -9], tF: [200, 172, -9], hN: [80, 150, 15], eN: [96, 154, 15] }, z3: { hF: 0 } }, { x: 132, y: 168, t: 180, hd: 0, uaN: -170, faN: 100, uaF: -170, faF: 100, thN: -25, snN: 168, thF: 25, snF: 165, j3: { kN: [161, 137, 9], aN: [190, 165, 9], tN: [200, 172, 9], kF: [158, 141, -38], aF: [190, 165, -10], tF: [200, 172, -10], hN: [80, 150, 15], eN: [96, 154, 15] } }], seq: [[1, 0.9], [1, 0.6], [0, 1.6], [0, 0.3]], foco: ["thN"] },
  pasos: ["Acostado de lado, rodillas dobladas y pies juntos", "Abre la rodilla de arriba sin separar los pies", "Baja lento"], claves: ["La cadera no se va hacia atrás"],
});
def("abduccion", {
  n: "Abducción lateral acostado", musc: "Glúteo medio", tipo: "reps",
  anim: { props: [FL], poses: [{ x: 120, y: 168, t: 180, hd: 0, uaN: -170, faN: 100, uaF: -170, faF: 100, thN: 2, snN: 2, thF: 2, snF: 2, ftN: -80, ftF: -80 }, { x: 120, y: 168, t: 180, hd: 0, uaN: -170, faN: 100, uaF: -170, faF: 100, thN: -32, snN: -32, thF: 2, snF: 2, ftN: -110, ftF: -80 }], seq: [[1, 1], [1, 0.6], [0, 1.8], [0, 0.3]], foco: ["thN"] },
  pasos: ["Acostado de lado, piernas estiradas", "Sube la pierna de arriba con el talón un poco atrás", "Baja lento"], claves: ["Punta del pie mirando al frente, no al techo"],
});
def("puente", {
  n: "Puente de glúteo", musc: "Glúteo e isquiotibiales", tipo: "reps",
  anim: { props: [FL], poses: [{ x: 116, y: 176, t: 180, uaN: 0, faN: 0, fN: [160, G], fF: [154, G] }, { x: 116, y: 150, t: 158, uaN: 18, faN: 0, fN: [160, G], fF: [154, G] }], seq: [[1, 1], [1, 1], [0, 1.8], [0, 0.3]], foco: ["thN"], knee: { N: "up", F: "up" } },
  pasos: ["Boca arriba, rodillas dobladas, pies al ancho de cadera", "Sube la cadera apretando el glúteo", "Aguanta 1 s y baja lento", "Progresión: a una pierna"], claves: ["Empuja con los talones", "No arquees la espalda baja"],
});
def("caminata_lateral", {
  n: "Caminata lateral con liga", musc: "Glúteo medio", tipo: "reps",
  anim: { view: "front", props: [FL, band("aN", "aF")], poses: [{ x: 120, y: 104, t: -90, uaN: 100, faN: 80, fN: [104, G], fF: [136, G] }, { x: 108, y: 104, t: -90, uaN: 100, faN: 80, fN: [80, G], fF: [136, G] }, { x: 108, y: 104, t: -90, uaN: 100, faN: 80, fN: [80, G], fF: [112, G] }], seq: [[1, 0.8], [2, 0.8], [2, 0.3], [0, 0.01]], foco: ["thN", "thF"] },
  pasos: ["Liga sobre los tobillos o las rodillas", "Media sentadilla, espalda recta", "Pasos cortos al costado sin juntar los pies del todo"], claves: ["Rodillas hacia afuera, nunca hacia adentro"],
});
def("plancha_lateral", {
  n: "Plancha lateral", musc: "Oblicuos y glúteo medio", tipo: "tiempo", seg: 25,
  anim: { props: [FL], poses: [{ x: 120, y: 166, t: -168, hd: 0, hN: [74, G - 2], uaF: -60, faF: -60, fN: [190, G], fF: [186, G] }, { x: 120, y: 160, t: -166, hd: 0, hN: [74, G - 2], uaF: -60, faF: -60, fN: [190, G], fF: [186, G] }], seq: [[1, 2], [0, 2]], foco: ["t"], elbow: { N: "down" } },
  pasos: ["Codo bajo el hombro", "Cuerpo en línea recta de pies a cabeza", "Aguanta sin dejar caer la cadera"], claves: ["Si cuesta, apoya las rodillas"],
});
def("plancha", {
  n: "Plancha", musc: "Abdomen y core", tipo: "tiempo", seg: 30,
  anim: { props: [FL], poses: [{ x: 120, y: 160, t: 182, hd: 0, hN: [80, G - 2], fN: [196, G], fF: [192, G] }, { x: 120, y: 158, t: 182, hd: 0, hN: [80, G - 2], fN: [196, G], fF: [192, G] }], seq: [[1, 2], [0, 2]], foco: ["t"], elbow: { N: "down", F: "down" } },
  pasos: ["Antebrazos en el piso, codos bajo los hombros", "Cuerpo recto, abdomen y glúteo apretados", "Aguanta respirando"], claves: ["No subas ni bajes la cadera"],
});
def("marcha_sentado", {
  n: "Marcha sentado con liga (psoas)", musc: "Psoas (flexor de cadera)", tipo: "reps",
  anim: { props: [FL, ...seat(98), band("aN", "aF")], poses: [{ ...SIT, uaN: 70, faN: 90 }, { ...SIT, uaN: 70, faN: 90, thN: -30, snN: 70 }], seq: [[1, 1], [1, 0.3], [0, 3], [0, 0.4]], foco: ["thN"] },
  pasos: ["Sentado al borde de la silla, liga alrededor de los pies", "Sube la rodilla en 1 s", "Baja en 3 s", "Alterna piernas"], claves: ["Espalda recta, sin echarte atrás", "Si duele (no solo suena), baja la resistencia"],
});
def("rodilla_pie", {
  n: "Elevación de rodilla de pie con liga", musc: "Psoas y equilibrio", tipo: "reps",
  anim: { props: [FL, line(186, 30, 186, G, 6), band("aN", "aF")], poses: [{ ...STAND, x: 140, uaN: 0, faN: 0, hN: [182, 84], fN: [144, G], fF: [138, G] }, { ...STAND, x: 140, uaN: 0, faN: 0, hN: [182, 84], fN: undefined, thN: 0, snN: 90, fF: [138, G] }], seq: [[1, 1], [1, 2], [0, 2], [0, 0.4]], foco: ["thN"] },
  pasos: ["Apoyado con una mano en la pared", "Sube la rodilla hasta la altura de la cadera", "Aguanta 2 s y baja lento"], claves: ["Sin inclinarte hacia atrás"],
});
def("dead_bug", {
  n: "Dead bug", musc: "Core profundo y psoas", tipo: "reps",
  anim: { props: [FL], poses: [{ ...FLOOR_BACK, uaN: -90, faN: -90, uaF: -90, faF: -90, thN: -90, snN: 0, thF: -90, snF: 0 }, { ...FLOOR_BACK, uaN: 190, faN: 185, uaF: -90, faF: -90, thN: -90, snN: 0, thF: -10, snF: -5 }], seq: [[1, 1.5], [1, 0.4], [0, 1.5], [0, 0.4]], foco: ["t"] },
  pasos: ["Boca arriba, brazos al techo y rodillas a 90°", "Estira un brazo atrás y la pierna contraria adelante", "Regresa y cambia de lado"], claves: ["La espalda baja pegada al piso"],
});
def("pie_corto", {
  n: "Pie corto", musc: "Arco del pie", tipo: "reps",
  anim: { props: [FL], poses: [{ ...STAND, ftN: 0 }, { ...STAND, ftN: 6 }], seq: [[1, 1], [1, 5], [0, 1], [0, 1]], foco: ["ftN", "ftF"], alt: "Sube el arco sin doblar los dedos" },
  pasos: ["De pie o sentado, pie descalzo", "Sube el arco acercando la base del dedo gordo al talón, sin doblar los dedos", "Aguanta 5 s"], claves: ["Es un movimiento pequeño: está bien"],
});
def("talones", { n: "Elevación de talones lenta", musc: "Pantorrillas y tobillo", tipo: "reps", ref: "pantorrillas",
  pasos: ["Sube en 1 s", "Baja en 3 s", "Con los dos pies, luego a uno"], claves: ["Apóyate en la pared"] });
def("puntas", {
  n: "Elevación de puntas", musc: "Tibial (frente de la canilla)", tipo: "reps",
  anim: { props: [FL, line(70, 30, 70, G, 6)], poses: [{ x: 84, y: 102, t: -92, uaN: 92, faN: 90, thN: 70, snN: 85, ftN: 0 }, { x: 84, y: 102, t: -92, uaN: 92, faN: 90, thN: 70, snN: 85, ftN: -35 }], seq: [[1, 0.8], [1, 0.5], [0, 1.2], [0, 0.3]], foco: ["snN"] },
  pasos: ["Espalda contra la pared, pies un poco adelante", "Sube las puntas de los pies", "Baja lento"], claves: ["Ayuda a repartir la carga del tobillo"],
});
def("equilibrio", {
  n: "Equilibrio en un pie", musc: "Estabilidad de rodilla y tobillo", tipo: "tiempo", seg: 30, rodilla: true,
  anim: { props: [FL], poses: [{ ...STAND, uaN: 60, faN: 70, fN: undefined, thN: 20, snN: 110, fF: [116, G] }, { ...STAND, x: 118, uaN: 64, faN: 74, fN: undefined, thN: 22, snN: 112, fF: [116, G] }], seq: [[1, 1.5], [0, 1.5]], foco: ["thF", "snF"] },
  pasos: ["Párate en un pie, rodilla apenas doblada", "Aguanta 30 s", "Progresión: ojos cerrados, luego sobre un cojín"], claves: ["Cerca de una pared por seguridad", "Es clave con el LCA roto"],
});

/* ---------- MOVILIDAD Y ESTIRAMIENTO ---------- */
def("gato_vaca", {
  n: "Gato-vaca", musc: "Columna", tipo: "reps",
  anim: { props: [FL], poses: [{ x: 150, y: 132, t: 180, arch: -10, hd: 30, hN: [100, G], hF: [100, G], fN: [196, G], fF: [196, G] }, { x: 150, y: 132, t: 180, arch: 12, hd: -30, hN: [100, G], hF: [100, G], fN: [196, G], fF: [196, G] }], seq: [[1, 2], [1, 0.5], [0, 2], [0, 0.5]], foco: ["t"], knee: { N: "down", F: "down" } },
  pasos: ["En cuatro apoyos", "Redondea la espalda mirando al ombligo", "Luego húndela mirando al frente"], claves: ["Lento, con la respiración"],
});
def("cadera_9090", {
  n: "90/90 de cadera", musc: "Rotadores de cadera", tipo: "reps",
  anim: { len: { thF: 0.42, snN: 0.4 }, props: [FL], poses: [{ x: 110, y: 172, t: -88, hd: 0, thN: 0, snN: 130, ftN: 60, thF: 176, snF: 180, ftF: 90, hN: [92, G - 2], hF: [92, G - 2] }, { x: 112, y: 172, t: -52, hd: 15, thN: 0, snN: 130, ftN: 60, thF: 176, snF: 180, ftF: 90, hN: [158, G - 2], hF: [158, G - 2] }], seq: [[1, 2], [1, 1.5], [0, 2], [0, 0.5]], foco: ["thN", "t"], elbow: { N: "back", F: "back" }, alt: "Sentado 90/90, inclinándose sobre la pierna de adelante" },
  pasos: ["Sentado en el piso: la pierna de adelante doblada a 90° frente a ti y la de atrás doblada a 90° al costado", "Espalda recta, inclínate despacio sobre la pierna de adelante", "Regresa y cambia de lado"], claves: ["Sin dolor en la rodilla", "Si cuesta, apoya las manos atrás"],
});
def("flexor_cadera", {
  n: "Estiramiento de flexor de cadera", musc: "Psoas y cuádriceps", tipo: "tiempo", seg: 30,
  anim: { props: [FL], poses: [{ x: 110, y: 140, t: -88, uaN: 90, faN: 90, fN: [146, G], fF: [60, G] }, { x: 122, y: 142, t: -92, uaN: 90, faN: 90, fN: [146, G], fF: [60, G] }], seq: [[1, 2], [1, 3], [0, 1.5]], foco: ["thF"], knee: { F: "down" } },
  pasos: ["Una rodilla en el piso sobre una toalla, el otro pie adelante", "Aprieta el glúteo de atrás", "Lleva la cadera un poco adelante hasta sentir el estiramiento"], claves: ["No arquees la espalda"],
});
def("tobillo_pared", {
  n: "Tobillo: rodilla a la pared", musc: "Movilidad de tobillo", tipo: "reps",
  anim: { props: [FL, line(190, 30, 190, G, 6)], poses: [{ x: 124, y: 140, t: -90, uaN: 0, faN: 0, hN: [186, 96], fN: [164, G], fF: [94, G] }, { x: 134, y: 142, t: -88, uaN: 0, faN: 0, hN: [186, 96], fN: [164, G], fF: [94, G] }], seq: [[1, 1.2], [1, 0.5], [0, 1.2], [0, 0.3]], foco: ["snN"], knee: { F: "down" } },
  pasos: ["Frente a la pared, un pie adelante", "Lleva la rodilla hacia la pared sin despegar el talón", "Regresa y repite"], claves: ["El talón siempre apoyado"],
});
def("figura4", {
  n: "Figura 4 (glúteo)", musc: "Glúteo y rotadores", tipo: "tiempo", seg: 30,
  anim: { len: { thN: 0.62, snN: 0.72 }, len3: {}, cam3d: { az: 28, el: 0.75, zoom: 0.8 }, props: [FL], poses: [{ ...FLOOR_BACK, thF: -50, snF: 88, fN: [163, 137], hN: [150, 152], hF: [150, 152], j3: { kN: [147, 152, 37], aN: [160, 136, -2], tN: [164, 131, -8], hN: [150, 152, 4], hF: [150, 152, -16] } }, { ...FLOOR_BACK, hd: 10, thF: -75, snF: 8, fN: [149, 129], hN: [141, 142], hF: [141, 142], j3: { kN: [140, 146, 36], aN: [143, 128, -2], tN: [146, 122, -8], hN: [141, 142, 2], hF: [141, 142, -16] } }], seq: [[1, 2], [1, 3], [0, 2]], foco: ["thN"], knee: { N: "up" }, elbow: { N: "up", F: "up" } },
  pasos: ["Boca arriba, tobillo sobre la rodilla contraria", "Jala el muslo de abajo hacia el pecho", "Aguanta respirando"], claves: ["Sin forzar la rodilla"],
});
def("isquios_toalla", {
  n: "Isquios con toalla", musc: "Isquiotibiales", tipo: "tiempo", seg: 30,
  anim: { props: [FL, { t: "towel", a: "hN", b: "tN", z: "front" }], poses: [{ ...FLOOR_BACK, uaN: -40, faN: -50, thN: -60, snN: -60, ftN: -150, thF: 0, snF: 0 }, { ...FLOOR_BACK, uaN: -30, faN: -40, thN: -80, snN: -80, ftN: -170, thF: 0, snF: 0 }], seq: [[1, 2], [1, 3], [0, 2]], foco: ["thN"] },
  pasos: ["Boca arriba, toalla en la planta del pie", "Sube la pierna recta hasta sentir el estiramiento", "Aguanta sin rebotar"], claves: ["La otra pierna estirada en el piso"],
});
def("estira_cuad", {
  n: "Estiramiento de cuádriceps", musc: "Cuádriceps", tipo: "tiempo", seg: 30,
  anim: { props: [FL, line(186, 30, 186, G, 6)], poses: [{ ...STAND, x: 140, hN: [182, 84], hF: [117, 106], fN: undefined, thN: 105, snN: -110, ftN: 160, fF: [138, G] }, { ...STAND, x: 140, hN: [182, 84], hF: [113, 108], fN: undefined, thN: 110, snN: -108, ftN: 160, fF: [138, G] }], seq: [[1, 2], [1, 3], [0, 2]], foco: ["thN"] },
  pasos: ["Apoyado en la pared", "Toma el pie y llévalo hacia el glúteo", "Rodillas juntas, aguanta"], claves: ["Si la rodilla molesta, usa una toalla en el tobillo"],
});
def("estira_aductores", {
  n: "Estiramiento de aductores", musc: "Aductores", tipo: "tiempo", seg: 30,
  anim: { view: "front", props: [FL], poses: [{ x: 120, y: 112, t: -90, hN: [101, 140], hF: [139, 140], fN: [70, G], fF: [170, G] }, { x: 104, y: 122, t: -90, hN: [84, 148], hF: [125, 146], fN: [70, G], fF: [170, G] }], seq: [[1, 2], [1, 3], [0, 2]], foco: ["thF"] },
  pasos: ["Piernas abiertas", "Lleva el peso a una pierna doblando esa rodilla", "La otra pierna estirada: aguanta"], claves: ["Rodilla doblada sobre el pie, sin girar"],
});
def("estira_pantorrilla", {
  n: "Estiramiento de pantorrilla", musc: "Pantorrilla", tipo: "tiempo", seg: 30,
  anim: { props: [FL, line(190, 30, 190, G, 6)], poses: [{ x: 128, y: 104, t: -70, hN: [186, 70], hF: [186, 72], fN: [156, G], fF: [86, G] }, { x: 136, y: 106, t: -66, hN: [186, 70], hF: [186, 72], fN: [156, G], fF: [86, G] }], seq: [[1, 2], [1, 3], [0, 2]], foco: ["snF"] },
  pasos: ["Manos en la pared, una pierna atrás", "Talón de atrás pegado al piso", "Lleva la cadera hacia la pared"], claves: ["Pie de atrás apuntando al frente"],
});
def("munecas", {
  n: "Movilidad de muñecas", musc: "Muñecas", tipo: "tiempo", seg: 60, muneca: true,
  anim: { props: [FL], poses: [{ ...STAND, uaN: 70, faN: -10 }, { ...STAND, uaN: 70, faN: 20 }], seq: [[1, 0.6], [0, 0.6]], foco: ["faN"] },
  pasos: ["Círculos con las muñecas, a un lado y al otro", "Apoyo suave de manos en la pared o el piso", "Sin dolor"], claves: ["Siempre antes de empujar o jalar"],
});
def("caminadora", {
  n: "Caminadora inclinada", musc: "Cardio", tipo: "tiempo", seg: 900,
  anim: { props: [{ t: "incline" }], poses: [
    { x: 116, y: 92, t: -86, uaN: 60, faN: 20, uaF: 120, faF: 100, thN: 70, snN: 95, thF: 110, snF: 110 },
    { x: 116, y: 90, t: -86, uaN: 120, faN: 100, uaF: 60, faF: 20, thN: 110, snN: 110, thF: 70, snF: 95 }], seq: [[1, 0.6], [0, 0.6]], foco: [] },
  pasos: ["Inclinación media, paso firme", "Sin colgarte de las barras", "15–20 min"], claves: ["Si molesta el tobillo, baja la inclinación o haz bicicleta"],
});
def("calentamiento", { n: "Calentamiento", musc: "Todo el cuerpo", tipo: "tiempo", seg: 360, ref: "caminadora",
  pasos: ["5–7 min suaves en caminadora o bicicleta", "Que suba un poco la temperatura y el pulso"], claves: [] });
def("cardio", { n: "Cardio: caminadora inclinada", musc: "Cardio", tipo: "tiempo", seg: 1080, ref: "caminadora",
  pasos: ["15–20 min en caminadora inclinada", "Paso firme, sin colgarte de las barras"], claves: ["Si molesta el tobillo, baja la inclinación o haz bicicleta"] });

// Los que reutilizan la animación de otro
for (const e of Object.values(E)) if (e.ref && !e.anim) e.anim = E[e.ref].anim;

/* ---------- RUTINAS ----------
   [id, series, repes (texto) o segundos, descanso en s, nota] */
const MOV = [["gato_vaca", 1, "10", 0], ["cadera_9090", 1, "8 por lado", 0], ["flexor_cadera", 1, 30, 0], ["tobillo_pared", 1, "10 por lado", 0], ["munecas", 1, 60, 0]];
const ACT = [["almeja", 1, "15 por lado", 20], ["puente", 1, "15", 20], ["tke", 1, "15", 20], ["equilibrio", 2, 30, 20]];
const FIN = [["cardio", 1, 1080, 0], ["estira_cuad", 1, 30, 0], ["isquios_toalla", 1, 30, 0], ["estira_aductores", 1, 30, 0], ["flexor_cadera", 1, 30, 0], ["estira_pantorrilla", 1, 30, 0]];
const R = {
  push: { n: "Push", dia: 1, foco: "Pecho, hombros y tríceps", bloques: [
    ["Calentamiento y movilidad", [["calentamiento", 1, 360, 0], ...MOV]],
    ["Pesas", [["press_banca_maq", 2, "6–8", 150, "Aproximación: 50 % y 75 % × 5"], ["press_inclinado", 2, "8–10", 120], ["press_militar", 2, "6–8", 150, "32 kg"], ["laterales_polea", 4, "15–20", 45, "Superserie con jalón de tríceps · drop 10 → 6 kg"], ["jalon_triceps", 4, "10–12", 60], ["triceps_katana", 3, "10–12", 60], ["fondos_asistidos", 2, "6–10", 90], ["crunch_maquina", 3, "15", 60]]],
    ["Cardio y estiramiento", FIN]] },
  pull: { n: "Pull", dia: 2, foco: "Espalda, trapecio y bíceps", bloques: [
    ["Calentamiento y movilidad", [["calentamiento", 1, 360, 0], ...MOV]],
    ["Pesas", [["jalon_neutro", 2, "6–8", 150, "Aproximación: 50 % y 75 % × 5"], ["jalon_v", 2, "8–10", 120], ["remo_abierto", 2, "8–10", 120], ["remo_unilateral", 2, "8–10", 90], ["pec_deck_inv", 3, "12–15", 60], ["trapecio_db", 3, "15", 60], ["curl_inclinado", 3, "10–12", 75, "Drop set a 6 kg · baja en 3 s"], ["curl_predicador", 2, "10–12", 75], ["curl_martillo", 2, "10–12", 60]]],
    ["Cardio y estiramiento", FIN]] },
  legsA: { n: "Legs A", dia: 3, foco: "Cuádriceps", rodilla: true, bloques: [
    ["Calentamiento y movilidad", [["calentamiento", 1, 360, 0], ...MOV]],
    ["Activación de rodilla y cadera", ACT],
    ["Pesas", [["sentadilla_maq", 2, "6–8", 150, "Primera semana: 20 % menos"], ["extension_cuad", 2, "10–12", 90], ["curl_femoral", 2, "10–15", 90], ["aductores", 2, "12–15", 60], ["pantorrillas", 3, "12–15", 60]]],
    ["Cardio y estiramiento", FIN]] },
  hombrosBrazos: { n: "Hombros y brazos", dia: 4, foco: "Bíceps primero, hombros, tríceps y cuello", bloques: [
    ["Calentamiento y movilidad", [["calentamiento", 1, 360, 0], ...MOV]],
    ["Pesas", [["curl_bayesiano", 3, "10–12", 75], ["curl_predicador", 2, "10–12", 75], ["curl_martillo", 2, "10–12", 60], ["laterales_db", 4, "12–15", 45], ["pec_deck_inv", 3, "12–15", 60], ["press_militar_ligero", 2, "10–12", 90], ["jalon_triceps", 3, "10–12", 60], ["curl_cuello", 2, "15–20", 60, "Disco ligero"]]],
    ["Cardio y estiramiento", FIN]] },
  legsB: { n: "Legs B + core", dia: 5, foco: "Isquios, glúteo y core", rodilla: true, bloques: [
    ["Calentamiento y movilidad", [["calentamiento", 1, 360, 0], ...MOV]],
    ["Activación de rodilla y cadera", ACT],
    ["Pesas", [["rumano", 2, "6–8", 150], ["hip_thrust", 3, "8–12", 120], ["curl_femoral", 2, "10–15", 90], ["pantorrillas", 3, "12–15", 60], ["lumbar", 2, "12–15", 60], ["abdominales", 3, "15", 45]]],
    ["Cardio y estiramiento", FIN]] },
  casa: { n: "Rodilla y cadera (casa)", dias: [2, 4, 6], foco: "Cuádriceps, glúteo, psoas, pie y equilibrio", casa: true, bloques: [
    ["Movilidad", MOV.slice(0, 4)],
    ["Rodilla", [["iso_cuad", 10, 10, 10], ["pierna_recta", 3, "12 por lado", 30], ["tke", 3, "15", 30], ["wall_sit", 3, 40, 45], ["step_up", 3, "10 por lado", 45], ["silla", 3, "10", 45]]],
    ["Cadera", [["almeja", 3, "15 por lado", 30], ["abduccion", 3, "12 por lado", 30], ["puente", 3, "12", 30], ["caminata_lateral", 3, "10 pasos por lado", 30], ["plancha_lateral", 3, 25, 30]]],
    ["Psoas", [["marcha_sentado", 3, "10 por lado", 30], ["rodilla_pie", 3, "10 por lado", 30], ["dead_bug", 3, "8 por lado", 30]]],
    ["Pie, tobillo y equilibrio", [["pie_corto", 3, "10", 20], ["talones", 3, "12", 30], ["puntas", 3, "15", 30], ["equilibrio", 3, 30, 20]]]] },
  torso: { n: "Torso completo (exámenes)", foco: "Para semanas de 2 días", bloques: [
    ["Calentamiento y movilidad", [["calentamiento", 1, 360, 0], ...MOV]],
    ["Pesas", [["press_banca_maq", 2, "6–8", 150], ["jalon_neutro", 2, "6–8", 150], ["press_militar", 2, "6–8", 120], ["remo_abierto", 2, "8–10", 120], ["laterales_polea", 3, "15–20", 45], ["curl_inclinado", 2, "10–12", 60], ["jalon_triceps", 2, "10–12", 60]]],
    ["Cardio y estiramiento", FIN]] },
  pierna: { n: "Pierna (exámenes)", foco: "Para semanas de 2 días", rodilla: true, bloques: [
    ["Calentamiento y movilidad", [["calentamiento", 1, 360, 0], ...MOV]],
    ["Activación de rodilla y cadera", ACT],
    ["Pesas", [["sentadilla_maq", 2, "6–8", 150], ["rumano", 2, "6–8", 150], ["hip_thrust", 2, "8–12", 120], ["curl_femoral", 2, "10–15", 90], ["pantorrillas", 3, "12–15", 60], ["plancha", 3, 30, 45]]],
    ["Cardio y estiramiento", FIN]] },
};

// Pesos de partida (última sesión registrada, 17 dic)
const INICIO = { jalon_pecho: 68, jalon_neutro: 68, remo_unilateral: 30, trapecio_db: 14, curl_inclinado: 10, curl_predicador: 15, crunch_maquina: 48, press_militar: 32, laterales_polea: 10 };

window.EJ = E;
window.RUTINAS = R;
window.PESO_INICIO = INICIO;
})();
