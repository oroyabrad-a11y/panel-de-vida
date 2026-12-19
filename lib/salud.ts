// Plan de gym y alimentación · Verano 2027 (vacaciones del 16 dic 2026 al 14 mar 2027).
// Datos fijos: se editan aquí. El registro diario de comidas vive en la app de comidas.
// Plan completo: docs/plan-salud.md

export const APP_COMIDAS_URL = "https://mi-plan-de-comidas.netlify.app";

export const perfil = {
  edad: 21,
  alturaM: 1.7,
  pesoInicialKg: 94,
  metaKg: "86 – 88",
  objetivo: "Bajar grasa; hombros y bíceps",
  kcal: "~2.300",
  proteina: "140 – 160",
  ritmo: "0,5 – 1 kg por semana",
  agua: "2,5 – 3 L",
  sueno: "21:00 – 4:45",
};

export const HORARIO = [
  { hora: "4:45", que: "Levantarse" },
  { hora: "5:00 – 9:00", que: "Trabajo con mamá" },
  { hora: "9:00 – 11:00", que: "Gym (lunes a viernes)" },
  { hora: "11:00 – 15:00", que: "Mercado" },
  { hora: "15:00", que: "Tiempo libre" },
  { hora: "21:00", que: "Dormir" },
];

export type Sesion = {
  nombre: string;
  ejercicios: string[];
  notas?: string[];
  metas?: string[]; // próximas cargas según la última sesión registrada
};

// Índice 0 = domingo (igual que Date.getUTCDay).
type Prehab = "casa" | "activacion" | null;
const SEMANA: (Sesion & { gym: boolean; rodilla?: boolean; prehab?: Prehab })[] = [
  { gym: false, nombre: "Descanso", ejercicios: [], notas: ["Pésate en ayunas y anótalo", "Prueba de cadera: anota en la libreta cómo estuvo la semana"] },
  {
    gym: true,
    nombre: "Push",
    ejercicios: [
      "Press banca plano en máquina",
      "Press inclinado (máquina o mancuernas, con muñequeras)",
      "Press militar en máquina 32 kg, 2×6–8",
      "Laterales en polea 4×15–20 (drop 10 → 6 kg) en superserie con jalón de tríceps",
      "Tríceps katana",
      "Fondos asistidos 2×6–10",
      "Crunch en máquina",
    ],
  },
  {
    gym: true,
    prehab: "casa",
    nombre: "Pull",
    ejercicios: [
      "Jalón neutro",
      "Jalón en V",
      "Remo abierto",
      "Remo unilateral neutro",
      "Pec deck invertido",
      "Trapecio con mancuernas 3×15",
      "Curl inclinado",
      "Curl predicador",
      "Curl martillo",
    ],
    metas: [
      "Jalón: 68 kg → 73 kg cuando salgan 8 repes limpias en las 2 series",
      "Remo unilateral: 30 kg, sube de 2 en 2 kg si la muñeca no molesta",
      "Trapecio: probar 16 kg (hiciste 14 kg 4×15)",
      "Curl inclinado: 12 kg cuando hagas 12 repes con 10 kg en las 3 series; baja en 3 s",
      "Curl predicador: probar 16–17 kg unilateral",
      "Crunch: +5 kg cuando 48 kg × 15 salga fácil",
    ],
  },
  {
    gym: true,
    nombre: "Legs A",
    ejercicios: ["Sentadilla en máquina", "Extensión de cuádriceps", "Curl femoral 2×10–15", "Aductores", "Pantorrillas"],
    rodilla: true,
    prehab: "activacion",
  },
  {
    gym: true,
    prehab: "casa",
    nombre: "Hombros y brazos",
    ejercicios: [
      "Bíceps primero: curl bayesiano",
      "Curl predicador",
      "Curl martillo",
      "Elevaciones laterales",
      "Pec deck invertido",
      "Press militar ligero",
      "Tríceps",
      "Cuello: curl de cuello (flexión y extensión) con disco ligero, 2×15–20",
    ],
    notas: [
      "Empiezas por bíceps porque es el que más te cuesta crecer",
      "Cuello: peso ligero, lento y sin tirones; si duele o marea, para",
    ],
  },
  {
    gym: true,
    nombre: "Legs B + core",
    ejercicios: ["Peso muerto rumano", "Hip thrust", "Curl femoral", "Pantorrillas", "Lumbar", "Abdominales"],
    rodilla: true,
    prehab: "activacion",
  },
  { gym: false, nombre: "Baile o caminata", ejercicios: [], notas: ["Día activo y suave. En el baile, cuidado con los giros sobre la pierna izquierda"], rodilla: true, prehab: "casa" },
];

export const ESTRUCTURA_SESION = [
  "Calentamiento 5–7 min",
  "Movilidad 5–8 min (cadera, tobillo y muñecas)",
  "Aproximación: 50 % y 75 % × 5 en el primer ejercicio",
  "Pesas 60–75 min · compuestos: 2 series pesadas de 6–8 cerca del fallo",
  "Cardio 15–20 min en caminadora inclinada",
  "Estiramiento 8–10 min",
];

// Rodilla izquierda: ligamento cruzado anterior (LCA) desgarrado por completo.
// El traumatólogo indicó fortalecer la pierna para postergar la operación.
export const RODILLA = [
  "LCA izquierdo roto: el traumatólogo pidió fortalecer la pierna para postergar la operación, así que los días de pierna son clave",
  "Movimientos controlados y sin rebote; evita giros, pivotes y saltos",
  "Prioriza isquiotibiales (curl femoral, rumano), cuádriceps y glúteo: estabilizan la rodilla",
  "Si la rodilla se va, se hincha o duele: para y consúltalo",
];

// Movilidad diaria (8 min): va en el paso de movilidad de cada sesión y los otros días en casa.
export const MOVILIDAD = [
  "Gato-vaca ×10",
  "90/90 de cadera ×8 por lado",
  "Estiramiento de flexor de cadera (rodilla en el piso sobre una toalla) 30 s por lado",
  "Tobillo: rodilla a la pared ×10 por lado",
  "Figura 4 para glúteo 30 s por lado",
  "Isquios con toalla, acostado, 30 s por lado",
  "Muñecas: círculos y apoyo suave 1 min",
];

// Fortalecimiento de rodilla y cadera (15–20 min). En casa martes, jueves y sábado desde las 15:00.
export const PREHAB: { bloque: string; ejercicios: string[] }[] = [
  {
    bloque: "Rodilla",
    ejercicios: [
      "Isométrico de cuádriceps (toalla bajo la rodilla, aprieta) 10 × 10 s",
      "Elevación de pierna recta 3×12 por lado",
      "Extensión terminal de rodilla con liga 3×15",
      "Sentadilla isométrica en la pared, sin pasar de 90°, 3×30–45 s",
      "Step-up a un escalón bajo, lento, 3×10 por lado",
      "Sentarse y pararse de una silla, lento (3 s al bajar), 3×10",
    ],
  },
  {
    bloque: "Cadera",
    ejercicios: [
      "Almeja con liga 3×15 por lado",
      "Abducción lateral acostado 3×12 por lado",
      "Puente de glúteo 3×12 (luego a una pierna)",
      "Caminata lateral con liga 3×10 pasos por lado",
      "Plancha lateral 3×20–30 s por lado",
    ],
  },
  {
    bloque: "Psoas (flexor de cadera)",
    ejercicios: [
      "Marcha sentado con liga en los pies: sube la rodilla en 1 s y baja en 3 s, 3×10 por lado",
      "Elevación de rodilla de pie con liga, apoyado en la pared, mantén 2 s arriba, 3×10 por lado",
      "Dead bug 3×8 por lado",
    ],
  },
  {
    bloque: "Pie y tobillo",
    ejercicios: [
      "Pie corto: sin doblar los dedos, sube el arco 5 s, 3×10 por pie",
      "Elevación de talones lenta (sube 1 s, baja 3 s), 3×12",
      "Elevación de puntas apoyado en la pared, 3×15",
    ],
  },
  {
    bloque: "Equilibrio",
    ejercicios: ["Parado en un pie 3×30 s por lado (luego ojos cerrados, luego sobre un cojín)"],
  },
];

// Versión corta antes de Legs A y Legs B (5 min).
export const ACTIVACION = ["Almeja 1×15 por lado", "Puente de glúteo 1×15", "Extensión terminal con liga 1×15", "Equilibrio en un pie 2×30 s"];

export const PREHAB_REGLAS = [
  "Rodilla alineada con el pie: que no se vaya hacia adentro",
  "Lento y controlado; molestia leve está bien, dolor no",
  "Semanas 1–2 suave; 3–4 liga más dura y más tiempo; 5+ puente a una pierna, escalón más alto y equilibrio en cojín",
];

// Prueba de 4 semanas: fortalecer cuádriceps, glúteo y psoas y ver si mejora la cadera.
export const PRUEBA_CADERA = {
  inicio: "2026-12-21",
  revision: "2027-01-18",
  anotar: [
    "Inestabilidad de cadera del 0 al 10",
    "¿Sonó esta semana? Pocas veces, varias o muchas",
    "¿Dolió? Sí o no, y en qué movimiento",
    "Tobillo izquierdo del 0 al 10 y si se hinchó",
  ],
  regla: "Si en la revisión bajó la inestabilidad, sigue igual. Si no cambia o duele, coméntalo al traumatólogo.",
};

export const CALAMBRES = [
  "Agua 2,5–3 L; con mucho sudor no quites la sal del todo (una pizca en las comidas o agua con limón y una pizca de sal)",
  "Potasio y magnesio: plátano, papa, camote, espinaca, avena, maní, yogur",
  "Estira cuádriceps, isquios, aductores y flexor de cadera al final de cada sesión (30 s cada uno)",
  "Cuando te dé: estira suave el músculo y masajéalo",
  "Giros para soltar tensión: sentado o acostado, nunca de pie con el pie fijo (la rodilla gira)",
  "Si te dan seguido, de noche o con hinchazón: consúltalo con el médico",
];

// Pie y tobillo izquierdo: al estar de pie el peso se va al talón izquierdo (posible compensación por la rodilla)
// y hace poco duele el tobillo.
export const PIE = [
  "De pie: reparte el peso entre talón, base del dedo gordo y base del meñique, en los dos pies",
  "En el mercado cambia de postura seguido y no te quedes apoyado en una sola pierna",
  "Zapatillas con buena suela y soporte; evita sandalias planas para estar mucho tiempo de pie",
  "Si el tobillo duele en la caminadora, baja la inclinación",
  "Si el dolor sigue más de 1–2 semanas, se hincha o empeora: al traumatólogo",
  "Al caminar te desvías a un lado: glúteo medio y equilibrio en un pie ayudan; pide al fisio que analice tu marcha",
];

export const MUNECA = [
  "Muñequeras en press con mancuernas",
  "Sin impulso con la muñeca izquierda",
  "Si duele: para y consulta al traumatólogo, a un fisio o al entrenador del gym",
];

export const MACROS = { proteina: "140 – 160", kcal: "~2.300", agua: "2,5 – 3 L" };

// Menú base de meal prep (para 4 días).
export const COMIDAS = [
  { hora: "5:00", que: "50 g de avena + 150 g de yogur griego + 1 manzana", kcal: 400, proteina: 23 },
  { hora: "8:30", que: "2 huevos sancochados + 1 plátano (antes del gym)", kcal: 245, proteina: 13 },
  { hora: "12:00", que: "180 g de pollo + 1½ tazas de arroz + brócoli y zanahoria", kcal: 680, proteina: 55 },
  { hora: "15:30", que: "1 lata de atún + camote o plátano bellaco + ensalada de tomate y pepino", kcal: 380, proteina: 27 },
  { hora: "19:00", que: "150 g de bistec + 1 papa mediana + espinaca o espárragos", kcal: 500, proteina: 40 },
];
export const TOTAL_COMIDAS = COMIDAS.reduce(
  (t, c) => ({ kcal: t.kcal + c.kcal, proteina: t.proteina + c.proteina }),
  { kcal: 0, proteina: 0 },
);

export const NUTRICION = [
  "Plato: ½ verduras, ¼ proteína, ¼ carbohidrato",
  "Si el peso no baja 2 domingos seguidos: quita ~150 kcal (½ taza de arroz) o camina más",
  "Cada ~6 semanas: 1 semana con ~300 kcal más, como descanso",
  "Al llegar a 86–88 kg: mantenimiento de ~2.700 kcal, misma proteína",
];

export const EQUIVALENCIAS = [
  "Proteína: 180 g de pollo = 150 g de bistec = 1½ latas de atún = 4 huevos + 1 clara",
  "Carbo: 1 taza de arroz = 1 papa grande (250 g) = 1 camote mediano = ½ plátano bellaco grande",
];

export const RUTINA_DIARIA = [
  "Cara en la mañana: limpiador, crema hidratante en gel y protector solar FPS 50",
  "Cara en la noche: limpiador y crema hidratante",
  "Chin tucks: 3 series de 10",
  "Celular fuera 30 min antes de dormir (a las 20:30)",
];

export type SaludHoy = {
  diaSemana: number;
  sesion: Sesion;
  gym: boolean;
  rodilla: boolean;
  prehab: Prehab;
  mealPrep: string | null;
};

export function saludDeHoy(ymd: string): SaludHoy {
  const [y, m, d] = ymd.split("-").map(Number);
  const dia = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const { gym, rodilla, prehab, ...sesion } = SEMANA[dia];
  return {
    diaSemana: dia,
    sesion,
    gym,
    rodilla: !!rodilla,
    prehab: prehab ?? null,
    mealPrep:
      dia === 0
        ? "Meal prep (lunes a jueves): arroz, sancochar papa, camote y bellaco, huevos 10–12 min, pollo en 4 tápers de 180 g, brócoli al vapor 5 min. Congela el táper del día 4."
        : dia === 4
          ? "Meal prep (viernes a domingo) o compra para el siguiente bloque de 4 días."
          : null,
  };
}
