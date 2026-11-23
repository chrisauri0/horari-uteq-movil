// Utilidades compartidas por la tabla semanal, la lista "Hoy" y la hoja de detalle.

export const DAY_KEYS = [
  "Lun",
  "Mar",
  "Mie",
  "Jue",
  "Vie",
  "Sab",
  "Dom",
] as const;

export const DAY_NAMES: Record<string, string> = {
  Lun: "Lunes",
  Mar: "Martes",
  Mie: "Miércoles",
  Jue: "Jueves",
  Vie: "Viernes",
  Sab: "Sábado",
  Dom: "Domingo",
};

export const MONTH_NAMES = [
  "enero",
  "febrero",
  "marzo",
  "abril",
  "mayo",
  "junio",
  "julio",
  "agosto",
  "septiembre",
  "octubre",
  "noviembre",
  "diciembre",
];

const JS_DAY_TO_KEY = ["Dom", "Lun", "Mar", "Mie", "Jue", "Vie", "Sab"];

export const todayKey = (d: Date = new Date()) => JS_DAY_TO_KEY[d.getDay()];

export interface ClassItem {
  day: string; // "Lun", "Mar"...
  hour: number; // hora de inicio (17, 18...)
  subj: string;
  prof: string;
  room: string;
  group?: string;
}

/** Bloque de una o más horas seguidas de la misma materia. */
export interface ClassSpan extends ClassItem {
  span: number;
}

const stripAccents = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "");

const dayToKey = (raw: string): string | null => {
  const base = stripAccents(String(raw)).trim().toLowerCase().slice(0, 3);
  const found = DAY_KEYS.find((k) => k.toLowerCase() === base);
  return found ?? null;
};

/** Acepta el formato antiguo ({start:"Lun18"}) y el nuevo ({dia, hora, materia...}). */
export function normalizeClass(item: any): ClassItem | null {
  if (!item) return null;

  if (typeof item.start === "string") {
    const day = dayToKey(item.start.slice(0, 3));
    const hour = parseInt(item.start.slice(3), 10);
    if (!day || !Number.isFinite(hour)) return null;
    return {
      day,
      hour,
      subj: item.subj || "Sin asignar",
      prof: item.prof || "Sin profesor",
      room: item.room || "Sin salón",
      group: item.group,
    };
  }

  if (!item.dia || !item.hora) return null;
  const day = dayToKey(item.dia);
  const match = String(item.hora).match(/^(\d{1,2}):/);
  if (!day || !match) return null;
  return {
    day,
    hour: parseInt(match[1], 10),
    subj: item.materia || "Sin asignar",
    prof: item.profesor || "Sin profesor",
    room: item.salon || "Sin salón",
    group: item.grupo,
  };
}

const sameClass = (a: ClassItem, b: ClassItem) =>
  a.subj === b.subj &&
  a.prof === b.prof &&
  a.room === b.room &&
  a.group === b.group;

/** Une horas consecutivas de la misma materia (de un solo día) en un bloque. */
export function mergeSpans(dayItems: ClassItem[]): ClassSpan[] {
  const sorted = [...dayItems].sort((a, b) => a.hour - b.hour);
  const out: ClassSpan[] = [];
  for (const it of sorted) {
    const last = out[out.length - 1];
    if (last && sameClass(last, it) && last.hour + last.span === it.hour) {
      last.span += 1;
    } else if (!last || last.hour + last.span <= it.hour) {
      out.push({ ...it, span: 1 });
    }
  }
  return out;
}

export const hourRange = (item: ClassSpan) =>
  `${item.hour}:00 – ${item.hour + item.span}:00`;

export function deriveDays(items: ClassItem[]): string[] {
  const present = new Set(items.map((i) => i.day));
  return DAY_KEYS.filter(
    (d, idx) => idx < 5 || present.has(d), // Lun–Vie siempre; sáb/dom solo si hay clases
  );
}

export function deriveHours(
  items: ClassItem[],
  fallback = [17, 18, 19, 20, 21],
) {
  if (!items.length) return fallback;
  const hs = items.map((i) => i.hour);
  const min = Math.min(...hs);
  const max = Math.max(...hs);
  return Array.from({ length: max - min + 1 }, (_, i) => min + i);
}

export const toTitleCase = (s: string) =>
  s
    .toLowerCase()
    .split(/\s+/)
    .map((w) => (w ? w[0].toUpperCase() + w.slice(1) : w))
    .join(" ");
