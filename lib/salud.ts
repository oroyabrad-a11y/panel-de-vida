// Plan personal de salud (dieta, gimnasio y rutinas) armado en la conversación con Claude.
// Datos fijos: se editan aquí. El registro diario de comidas vive en la app de comidas.

export const APP_COMIDAS_URL = "https://mi-plan-de-comidas.netlify.app";

export const perfil = {
  edad: 21,
  alturaM: 1.7,
  pesoInicialKg: 94,
  objetivo: "Bajar grasa sin perder músculo",
  kcal: "2.200 – 2.300",
  proteinaG: 160,
  ritmo: "0,5 – 0,8 kg por semana",
  agua: "2 – 3 litros",
  sueno: "7 – 8 horas, siempre a la misma hora",
};

export type DiaGym = "Push" | "Pull" | "Legs";

// PPL en 3 días: cada sesión con 3 a 4 series; sube peso o reps cada semana (sobrecarga progresiva).
export const GIMNASIO: Record<DiaGym, { foco: string; ejercicios: string[] }> = {
  Push: {
    foco: "Pecho, hombros y tríceps",
    ejercicios: ["Press de banca 4×6–8", "Press militar 3×8–10", "Press inclinado con mancuernas 3×10–12", "Elevaciones laterales 4×12–15", "Fondos o tríceps en polea 3×10–12"],
  },
  Pull: {
    foco: "Espalda y bíceps",
    ejercicios: ["Dominadas o jalón al pecho 4×8–10", "Remo con barra 3×8–10", "Remo con mancuerna 3×10–12", "Face pulls 3×15", "Curl de bíceps 3×10–12", "Curl martillo 2×12"],
  },
  Legs: {
    foco: "Piernas y core",
    ejercicios: ["Sentadilla 4×6–8", "Peso muerto rumano 3×8–10", "Prensa 3×10–12", "Curl femoral 3×12", "Pantorrillas 4×15", "Plancha 3×45 s"],
  },
};

// Índice 0 = domingo (igual que Date.getUTCDay).
const MENU: { almuerzo: string; cena: string }[] = [
  { almuerzo: "Comida libre: pollo a la brasa, chifa o lo que quieras, en porción normal", cena: "Algo ligero: 3 huevos con ensalada" },
  { almuerzo: "Pollo saltado con papa sancochada o ½ taza de arroz (sin papas fritas)", cena: "Tortilla de verduras con 2 huevos y 100 g de pollo" },
  { almuerzo: "Lentejas con ½ taza de arroz, 1 huevo en poco aceite y ensalada", cena: "Pescado a la plancha (bonito o jurel) con ensalada y ½ camote" },
  { almuerzo: "Ají de gallina light con ½ taza de arroz y papa", cena: "Ensalada de pollo deshilachado con ¼ de palta y choclo" },
  { almuerzo: "Seco de pollo con frejoles y ½ taza de arroz", cena: "Saltado de verduras con carne magra" },
  { almuerzo: "Ceviche con camote y un poco de choclo, más una causa de atún pequeña", cena: "Pollo al horno con verduras salteadas" },
  { almuerzo: "Arroz chaufa casero: mucho pollo y huevo, poco arroz y poco sillao", cena: "Sudado de pescado con ½ yuca" },
];

const GYM_POR_DIA: (DiaGym | null)[] = [null, "Push", null, "Pull", null, "Legs", null];

// Nutrición: 160 g proteína (640 kcal) + 70 g grasa (630 kcal) + carbos con el resto.
export const MACROS = { proteina: 160, grasa: 70, carbos: 245, fibra: 30 };

export const NUTRICION = [
  "Proteína repartida: 35–45 g en desayuno, almuerzo y cena; 20–30 g en cada snack",
  "Carbos alrededor del gym: plátano antes y arroz o papa en la comida de después",
  "Días sin gym: media porción menos de arroz o papa en la cena",
  "Fibra 25–30 g: verduras en almuerzo y cena, menestras 2–3 veces por semana",
  "Grasas con medida: 1 cda de aceite por olla, ¼ de palta, 20 g de maní",
  "Sin gaseosas, jugos con azúcar ni chicha; frituras 1 vez por semana como máximo",
  "Si en 2 semanas no bajas, quita 200 kcal (medio plato de arroz)",
];

// Aproximado por comida (suma ≈ 2.250 kcal y 160 g de proteína).
export const COMIDAS_MACROS = [
  { comida: "Desayuno", kcal: 450, proteina: 35 },
  { comida: "Media mañana", kcal: 250, proteina: 20 },
  { comida: "Almuerzo", kcal: 650, proteina: 45 },
  { comida: "Pre-gym / tarde", kcal: 400, proteina: 30 },
  { comida: "Cena", kcal: 500, proteina: 40 },
];

export const FIJOS = {
  desayuno: "3 huevos y 2 claras, 1 pan integral y 1 fruta (o avena con leche, plátano y 2 huevos)",
  mediaManana: "Yogur griego natural o leche descremada, con un puñado de maní (20 g)",
  preEntreno: "1 plátano",
  tarde: "1 lata de atún con 1 pan, o 1 fruta con 2 huevos sancochados",
  porciones: "Proteína 150–200 g (palma y media) · arroz, papa o camote del tamaño de tu puño · verduras libres",
};

export const RUTINA_DIARIA = [
  "Cara en la mañana: limpiador, crema hidratante en gel y protector solar FPS 50",
  "Cara en la noche: limpiador y crema hidratante",
  "Chin tucks: 3 series de 10",
  "2 – 3 litros de agua, poca sal",
  "Celular fuera 30 min antes de dormir; dormir boca arriba",
];

export type SaludHoy = {
  diaSemana: number;
  gimnasio: { dia: DiaGym; foco: string; ejercicios: string[] } | null;
  actividad: string;
  almuerzo: string;
  cena: string;
  mealPrep: string | null;
};

export function saludDeHoy(ymd: string): SaludHoy {
  const [y, m, d] = ymd.split("-").map(Number);
  const dia = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  const g = GYM_POR_DIA[dia];
  return {
    diaSemana: dia,
    gimnasio: g ? { dia: g, ...GIMNASIO[g] } : null,
    actividad: g ? "Descansa 2–3 min en los básicos y 1–2 min en el resto; sube peso o reps cada semana" : dia === 0 ? "Descanso" : "Caminar 40 min (u 8.000 – 10.000 pasos)",
    almuerzo: MENU[dia].almuerzo,
    cena: MENU[dia].cena,
    mealPrep:
      dia === 0
        ? "Meal prep: sancocha 1 kg de pollo, arroz para 3 días, papas, camotes y 12 huevos"
        : dia === 3
          ? "Meal prep: repite la mitad de lo del domingo"
          : null,
  };
}
