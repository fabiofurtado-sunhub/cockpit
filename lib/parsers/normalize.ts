// ============================================================
// Value + header normalization helpers.
// The source files are Brazilian exports: currency like
// "R$ 1.234,56", dates like "28/02/2026", decimals with comma.
// ============================================================

/** lowercase, strip accents, collapse whitespace — for matching headers. */
export function normalizeKey(s: string): string {
  return s
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Find a value in a row by trying multiple candidate header names.
 * Matching is accent/case-insensitive and also matches when a
 * candidate is contained in the actual header (e.g. "valor" in
 * "valor recebido (r$)").
 */
export function pick(
  row: Record<string, unknown>,
  candidates: string[],
): unknown {
  const normRow = new Map<string, unknown>();
  for (const [k, v] of Object.entries(row)) {
    normRow.set(normalizeKey(k), v);
  }
  // exact normalized match first
  for (const c of candidates) {
    const nc = normalizeKey(c);
    if (normRow.has(nc)) return normRow.get(nc);
  }
  // contains match
  for (const c of candidates) {
    const nc = normalizeKey(c);
    for (const [k, v] of normRow.entries()) {
      if (k.includes(nc)) return v;
    }
  }
  return undefined;
}

export function pickStr(
  row: Record<string, unknown>,
  candidates: string[],
): string | null {
  const v = pick(row, candidates);
  if (v === undefined || v === null) return null;
  const s = String(v).trim();
  return s === "" || s === "(Blank)" ? null : s;
}

/** Parse a Brazilian-formatted number: "R$ 16.466,00" -> 16466 */
export function parseBRNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;

  let s = String(value).trim();
  if (s === "" || s === "-" || s.toLowerCase() === "r$") return null;

  // strip currency symbols, spaces, percent
  s = s.replace(/r\$/gi, "").replace(/%/g, "").replace(/\s/g, "");

  const hasComma = s.includes(",");
  const hasDot = s.includes(".");
  if (hasComma && hasDot) {
    // assume "." thousands, "," decimal (pt-BR)
    s = s.replace(/\./g, "").replace(",", ".");
  } else if (hasComma) {
    s = s.replace(",", ".");
  }
  // remaining dots: if more than one, they're thousands separators
  if ((s.match(/\./g) || []).length > 1) {
    s = s.replace(/\./g, "");
  }
  const n = parseFloat(s);
  return Number.isFinite(n) ? n : null;
}

export function pickNumber(
  row: Record<string, unknown>,
  candidates: string[],
): number | null {
  return parseBRNumber(pick(row, candidates));
}

/**
 * Parse a date into ISO "YYYY-MM-DD". Handles:
 *  - JS Date (SheetJS cellDates)
 *  - "28/02/2026" / "28-02-2026"
 *  - "2026-02-28"
 *  - Excel serial numbers
 */
export function parseDate(value: unknown): string | null {
  if (value === null || value === undefined || value === "") return null;

  if (value instanceof Date && !isNaN(value.getTime())) {
    return toISO(value);
  }

  if (typeof value === "number" && value > 59 && value < 60000) {
    // Excel serial date (days since 1899-12-30)
    const ms = Math.round((value - 25569) * 86400 * 1000);
    const d = new Date(ms);
    if (!isNaN(d.getTime())) return toISO(d);
  }

  const s = String(value).trim();
  if (!s) return null;

  // dd/mm/yyyy or dd-mm-yyyy (with optional time)
  const br = s.match(/^(\d{1,2})[/\-](\d{1,2})[/\-](\d{2,4})/);
  if (br) {
    let [, d, m, y] = br;
    if (y.length === 2) y = "20" + y;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  // yyyy-mm-dd
  const iso = s.match(/^(\d{4})[/\-](\d{1,2})[/\-](\d{1,2})/);
  if (iso) {
    const [, y, m, d] = iso;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }

  const parsed = new Date(s);
  return isNaN(parsed.getTime()) ? null : toISO(parsed);
}

function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function pickDate(
  row: Record<string, unknown>,
  candidates: string[],
): string | null {
  return parseDate(pick(row, candidates));
}

/** Classify a temperatura string into the canonical set. */
export function normalizeTemperatura(value: unknown): string | null {
  const s = value ? normalizeKey(String(value)) : "";
  if (s.includes("quente")) return "Quente";
  if (s.includes("morno")) return "Morno";
  if (s.includes("frio")) return "Frio";
  if (!s || s.includes("blank")) return "Blank";
  return "Blank";
}
