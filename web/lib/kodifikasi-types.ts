// Tipe murni (tanpa import fs/path) supaya aman diimpor "use client" components.
// lib/kodifikasi.ts (server-only, baca fs) meng-export ulang semuanya dari sini.

export type Ayat = { no: number; teks: string };
export type Sumber = { fatwa_id: string; sitasi: string };
export type Pasal = { pasal: number; teks: string; ayat: Ayat[]; sumber: Sumber[]; flags: string[]; dedup_count: number };
export type Buku = { judul: string; bagian: Record<string, Pasal[]> };
export type KodifikasiTree = Record<string, Buku>;

export type FlatPasal = Pasal & { buku: string; bukuJudul: string; bagian: string };

/** Dipakai sebagai segmen URL (/kodifikasi/buku/{buku}/{slugBagian}/) & id anchor. */
export function slugBagian(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

/** Bab panjang dipecah jadi beberapa halaman statis berisi maksimal sekian pasal. */
export const PER_HAL_BAB = 100;
export const halPasal = (indeksDalamBab: number) => Math.floor(indeksDalamBab / PER_HAL_BAB) + 1;
export const urlBab = (buku: string, slug: string, hal = 1) =>
  `/kodifikasi/buku/${buku.toLowerCase()}/${slug}/${hal > 1 ? `${hal}/` : ""}`;

/** Ringkasan 1 Buku tanpa isi pasal -- untuk render awal KitabView sebelum fetch per Buku. */
export type BukuRingkas = { buku: string; bagianList: string[]; jumlahPasal: number };

export type SusunStats = { total_pasal: number; per_buku: [string, string, number, number][]; dedup_groups: number; dedup_entries: number };

export type Pemetaan = {
  matriks_akad: { fatwa_id: string; judul: string; akad: string[] }[];
  heatmap_fatwa_komponen: Record<string, Record<string, number>>;
  jumlah_komponen_per_fatwa: Record<string, number>;
  kronologi_per_industri: Record<string, Record<string, number>>;
};

export type MatriksIndustriRow = {
  fatwa_id: string; judul: string; tag_asli: string[]; primer: string; alasan_primer: string;
  sekunder: string[]; sekunder_detail: Record<string, string[]>; berbeda_dari_tag_asli_pertama: boolean;
};

export type RelasiEdge = {
  dari: string; ke: string; jenis: "mencabut" | "mengubah" | "melengkapi" | "merujuk";
  keyakinan: "tinggi" | "sedang" | "rendah";
  bukti: { lokasi: string; kutipan: string };
  sumber_deteksi: string; catatan?: string;
};
export type Relasi = {
  edges: RelasiEdge[];
  status_efektif: Record<string, string>;
  rantai_per_induk: Record<string, string[]>;
  kandidat_file_hasil: { dari: string; ke: string; dugaan: string; status: string; jenis_terbukti?: string; kutipan?: string }[];
};

export type Konkordansi = { pasal_ke_butir: Record<string, string[]>; butir_ke_pasal: Record<string, number[]> };

export const BUKU_URUTAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII"] as const;

export const BUKU_JUDUL: Record<string, string> = {
  I: "Ketentuan Umum", II: "Perbankan", III: "Asuransi", IV: "Pasar Modal", V: "Pegadaian",
  VI: "Pembiayaan", VII: "Fintech", VIII: "Dana Pensiun", IX: "Penjaminan", X: "Bisnis Riil",
  XI: "Filantropi", XII: "Industri Halal", XIII: "Penyelesaian Sengketa",
};

export const KOMPONEN_LABEL: Record<string, string> = {
  "definisi": "Definisi", "ketentuan-hukum": "Ketentuan hukum", "subjek-para-pihak": "Subjek/para pihak",
  "objek": "Objek", "rukun-syarat": "Rukun & syarat", "mekanisme-alur-akad": "Mekanisme/alur akad",
  "ujrah-nisbah-biaya": "Ujrah/nisbah/biaya", "jaminan": "Jaminan", "ganti-rugi-denda-tazir": "Ganti rugi/denda/ta'zir",
  "larangan": "Larangan", "pelaporan-dps": "Pelaporan/DPS", "sengketa": "Sengketa", "penutup": "Penutup",
};
