import * as XLSX from "xlsx";

export interface ParsedSheet {
  columns: string[];
  rows: Record<string, unknown>[];
}

/**
 * Read an .xlsx / .xls / .csv buffer into a normalized
 * { columns, rows } structure. The first non-empty row is
 * treated as the header. Works for both spreadsheets and CSVs
 * (SheetJS sniffs the format automatically).
 */
export function readBuffer(buffer: Buffer | ArrayBuffer): ParsedSheet {
  const data = buffer instanceof ArrayBuffer ? new Uint8Array(buffer) : buffer;
  const wb = XLSX.read(data, { type: "buffer", cellDates: true, raw: false });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return { columns: [], rows: [] };

  const sheet = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
    blankrows: false,
  });

  const columns = rows.length
    ? Object.keys(rows[0])
    : extractHeader(sheet);

  return { columns, rows };
}

function extractHeader(sheet: XLSX.WorkSheet): string[] {
  const rows = XLSX.utils.sheet_to_json<string[]>(sheet, {
    header: 1,
    blankrows: false,
  });
  return (rows[0] as string[] | undefined)?.map(String) ?? [];
}
