import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const DATA = path.join(ROOT, "data");

export const clean = (s: string) =>
  s.replace(/ /g, " ").replace(/[ \t\r\f\v]+/g, " ").replace(/\s*\n\s*/g, "\n").trim();
export const oneLine = (s: string) => clean(s).replace(/\n/g, " ");

const BULAN: Record<string, string> = {
  januari: "01", februari: "02", pebruari: "02", maret: "03", april: "04", mei: "05", juni: "06",
  juli: "07", agustus: "08", agutus: "08", september: "09", oktober: "10", nopember: "11", november: "11", desember: "12",
};

/** "1 April 2000 M" -> "2000-04-01" */
export function parseTanggalMasehi(s: string): string | null {
  const m = s.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!m) return null;
  const bln = BULAN[m[2].toLowerCase()];
  if (!bln) return null;
  return `${m[3]}-${bln}-${m[1].padStart(2, "0")}`;
}

export function jenisDalil(rujukan: string): "ayat" | "hadits" | "kaidah" | "atsar" | "ijma" | "pendapat" | "lainnya" {
  const r = rujukan.toLowerCase();
  if (/firman|q\.?s\.|al-?qur/.test(r)) return "ayat";
  if (/hadi[st]|hr\.|riwayat|sabda/.test(r)) return "hadits";
  if (/kaidah|qa'?idah|qaidah|kaedah/.test(r)) return "kaidah";
  if (/atsar|atsar/.test(r)) return "atsar";
  if (/ijma/.test(r)) return "ijma";
  if (/pendapat|ulama|imam|ibnu|kitab|fatwa|mazhab|madzhab/.test(r)) return "pendapat";
  return "lainnya";
}

export const ROMAWI = /^[IVX]+$/;

export type ManifestEntry = {
  id: string; nomor: string; judul: string; url_sumber: string; drive_id: string;
  sha256: string | null; bytes: number; diunduh: string | null; galat?: string;
};
export const readManifest = (): Record<string, ManifestEntry> =>
  JSON.parse(fs.readFileSync(path.join(DATA, "manifest.json"), "utf8"));

export const idFromNomor = (nomor: string) => {
  const p = nomor.split("/");
  return `${String(parseInt(p[0], 10)).padStart(3, "0")}-${p[p.length - 1]}`;
};

/** Normalisasi nomor: "04/DSN-MUI/IV/2000" -> "4/DSN-MUI/IV/2000" (bentuk di situs resmi) */
export const normNomor = (nomor: string) => {
  const p = nomor.replace(/\s+/g, "").replace(/DSN[-–]?MUI/i, "DSN-MUI").split("/");
  p[0] = String(parseInt(p[0], 10));
  return p.join("/");
};
