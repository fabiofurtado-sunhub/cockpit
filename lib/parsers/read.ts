import * as XLSX from "xlsx";
import { gunzipSync } from "node:zlib";

export interface ParsedSheet {
  columns: string[];
  rows: Record<string, unknown>[];
}

/**
 * Read an .xlsx / .xls / .csv buffer into a normalized
 * { columns, rows } structure. The first non-empty row is
 * treated as the header. Works for both spreadsheets and CSVs
 * (SheetJS sniffs the format automatically).
 *
 * If the buffer is gzip-compressed (magic bytes 0x1f 0x8b) it is
 * transparently decompressed first — the upload page gzips files
 * client-side to stay under Vercel's request size limit.
 */
export function readBuffer(buffer: Buffer | ArrayBuffer): ParsedSheet {
  let data: Buffer = Buffer.isBuffer(buffer) ? buffer : Buffer.from(buffer);

  if (data.length > 2 && data[0] === 0x1f && data[1] === 0x8b) {
    data = gunzipSync(data);
  }

  const wb = XLSX.read(data, { type: "buffer", cellDates: true, raw: false });
  const sheetName = wb.SheetNames[0];
  if (!sheetName) return { columns: [], rows: [] };

  const sheet = wb.Sheets[sheetName];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, {
    defval: "",
    raw: false,
    blankrows: false,
  });

  const columns = rows.length ? Object.keys(rows[0]) : extractHeader(sheet);

  return { columns, rows };
}

function extractHeader(sheet: XLSX.WorkSheet): string[] {
  const rows = XLSX.utils.sheet_to_json<string[]>(sheet, {
    header: 1,
    blankrows: false,
  });
  return (rows[0] as string[] | undefined)?.map(String) ?? [];
}
