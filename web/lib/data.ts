import fs from "node:fs";
import path from "node:path";
import type { Fatwa } from "../../schema/fatwa.ts";

export type { Fatwa };
export type Taks = { id: string; nama: string; isi?: string };

const DATA = path.resolve(process.cwd(), "../data");

export type Lembaga = Fatwa["lembaga"];
export const LEMBAGA: { id: Lembaga; nama: string; sumber: string; situs: string }[] = [
  { id: "DSN", nama: "DSN-MUI", sumber: "dsnmui.or.id", situs: "https://dsnmui.or.id/kategori/fatwa/" },
  { id: "Komisi Fatwa", nama: "Komisi Fatwa MUI", sumber: "fatwamui.com", situs: "https://fatwamui.com/data-fatwa" },
];
export const namaLembaga = (id: Lembaga) => LEMBAGA.find((l) => l.id === id)?.nama ?? id;
export const sumberLembaga = (id: Lembaga) => LEMBAGA.find((l) => l.id === id)!;

/** Tahun fatwa: DSN dari id ("001-2000"), Komisi dari tanggal penetapan (null bila tak diketahui). */
export const tahunFatwa = (f: Fatwa): number | null =>
  f.lembaga === "DSN" ? Number(f.id.slice(4)) : f.tanggal_masehi ? Number(f.tanggal_masehi.slice(0, 4)) : null;

/** Urutan: terbaru dulu (tanggal penetapan, lalu tahun/nomor DSN). */
const urutKey = (f: Fatwa) =>
  f.tanggal_masehi ?? (f.lembaga === "DSN" ? `${f.id.slice(4)}-00-00` : "0000");

let cache: Fatwa[] | null = null;
export function allFatwa(): Fatwa[] {
  if (cache) return cache;
  const dir = path.join(DATA, "fatwa");
  cache = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")) as Fatwa)
    .map((f) => ({ ...f, lembaga: f.lembaga ?? "DSN", tema: f.tema ?? null }))
    .sort((a, b) => urutKey(b).localeCompare(urutKey(a)) ||
      (a.lembaga === "DSN" && b.lembaga === "DSN" ? Number(b.id.slice(0, 3)) - Number(a.id.slice(0, 3)) : 0));
  return cache;
}
export const getFatwa = (id: string) => allFatwa().find((f) => f.id === id);

export const industri = (): Taks[] => JSON.parse(fs.readFileSync(path.join(DATA, "taksonomi/industri.json"), "utf8"));
export const akad = (): Taks[] => JSON.parse(fs.readFileSync(path.join(DATA, "taksonomi/akad.json"), "utf8"));

export const namaIndustri = (id: string) => industri().find((t) => t.id === id)?.nama ?? id;
export const namaAkad = (id: string) => akad().find((t) => t.id === id)?.nama ?? id;

/** Tema fatwa Komisi beserta jumlahnya (urut terbanyak). */
export const temaKomisi = (): { id: string; nama: string; n: number }[] => {
  const c = new Map<string, number>();
  for (const f of allFatwa()) if (f.tema) c.set(f.tema, (c.get(f.tema) ?? 0) + 1);
  return [...c].sort((a, b) => b[1] - a[1]).map(([id, n]) => ({ id, nama: id, n }));
};

/** Ringkasan ringan untuk daftar & filter di sisi klien. */
export type IndexRow = {
  id: string; nomor: string; judul: string; tahun: number | null; lembaga: Lembaga; tema: string | null;
  industri: string[]; akad: string[]; status: Fatwa["status"]; verifikasi: Fatwa["verifikasi"]["status"];
  pdf: string; metode: Fatwa["ekstraksi"]["metode"];
};
export const indexRows = (): IndexRow[] =>
  allFatwa().map((f) => ({
    id: f.id, nomor: f.nomor, judul: f.judul, tahun: tahunFatwa(f), lembaga: f.lembaga, tema: f.tema,
    industri: f.industri, akad: f.akad, status: f.status, verifikasi: f.verifikasi.status,
    pdf: f.sumber.url_pdf, metode: f.ekstraksi.metode,
  }));

export { REPO } from "./repo";

export const METODE: Record<Fatwa["ekstraksi"]["metode"], string> = {
  "html-tafsirq": "Teks HTML TafsirQ",
  "ocr-tesseract": "OCR otomatis (Tesseract)",
  "llm-vision": "LLM vision",
  "text-layer": "Lapisan teks PDF (pdftotext)",
};

// ---- Fatwa sejenis ----------------------------------------------------------

const KATA_UMUM = new Set([
  "tentang", "dalam", "untuk", "dengan", "syariah", "prinsip", "berdasarkan", "fatwa", "hukum", "produk",
  "yang", "pada", "atau", "bagi", "serta", "dari", "oleh", "sebagai", "terhadap", "secara", "melalui",
  "kegiatan", "layanan", "pedoman", "penyelenggaraan", "lembaga", "keuangan", "majelis", "ulama", "indonesia",
  // nama negara/perusahaan pada judul fatwa produk (vaksin dsb.) bukan penanda kemiripan isi
  "china", "products", "product", "biological", "biologics", "institute", "sciences", "company", "limited",
]);
const kataJudul = (s: string) =>
  new Set((s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ'’]/g, "").match(/[a-z]{4,}/g) ?? []).filter((w) => !KATA_UMUM.has(w)));
const jaccard = (a: Set<string>, b: Set<string>) => {
  if (!a.size || !b.size) return 0;
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / (a.size + b.size - n);
};

export type Kategori = { label: string; href: string; n: number };

/**
 * Fatwa yang paling mirip (bukan relasi resmi): DSN dari akad, industri, dan kata judul;
 * Komisi Fatwa dari tema yang sama dan kata judul. Plus tautan ke daftar terfilter per kategori.
 */
export function fatwaSejenis(f: Fatwa, maks = 5): { list: Fatwa[]; kategori: Kategori[] } {
  const all = allFatwa();
  const relasi = new Set(Object.values(f.relasi).flat());
  const kj = kataJudul(f.judul);
  const skor = (g: Fatwa) => {
    if (g.id === f.id || relasi.has(g.id) || g.lembaga !== f.lembaga) return 0;
    const judul = jaccard(kj, kataJudul(g.judul)) * 4;
    if (f.lembaga === "DSN") {
      // proporsi irisan (bukan jumlah), agar fatwa multi-akad tidak selalu menang
      const akad = jaccard(new Set(f.akad), new Set(g.akad)) * 3;
      const indKhusus = (x: string[]) => new Set(x.filter((i) => i !== "umum"));
      const ind = jaccard(indKhusus(f.industri), indKhusus(g.industri)) * 3;
      return akad + judul > 0 || ind >= 1.5 ? akad + ind + judul : 0;
    }
    return f.tema && g.tema === f.tema ? 1 + judul : 0;
  };
  const list = all.map((g) => [g, skor(g)] as const).filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1]).slice(0, maks).map(([g]) => g);

  const kategori: Kategori[] = [];
  if (f.lembaga === "DSN") {
    for (const a of f.akad.slice(0, 3))
      kategori.push({ label: `Akad ${namaAkad(a)}`, href: `/fatwa/?akad=${a}`, n: all.filter((g) => g.akad.includes(a)).length });
    for (const i of f.industri.slice(0, 2))
      kategori.push({ label: `Industri ${namaIndustri(i)}`, href: `/fatwa/?industri=${i}`, n: all.filter((g) => g.industri.includes(i)).length });
  } else if (f.tema) {
    kategori.push({
      label: `Tema ${f.tema}`, href: `/fatwa/?lembaga=${encodeURIComponent(f.lembaga)}&tema=${encodeURIComponent(f.tema)}`,
      n: all.filter((g) => g.tema === f.tema).length,
    });
  }
  kategori.push({
    label: `Semua ${namaLembaga(f.lembaga)}`, href: `/fatwa/?lembaga=${encodeURIComponent(f.lembaga)}`,
    n: all.filter((g) => g.lembaga === f.lembaga).length,
  });
  return { list, kategori };
}
