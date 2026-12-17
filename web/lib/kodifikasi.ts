import fs from "node:fs";
import path from "node:path";
import { BUKU_URUTAN, slugBagian } from "./kodifikasi-types";
import type { KodifikasiTree, SusunStats, Pemetaan, MatriksIndustriRow, Relasi, Konkordansi, Pasal, FlatPasal } from "./kodifikasi-types";

export * from "./kodifikasi-types";

const WORK = path.resolve(process.cwd(), "../kodifikasi/work");
const read = <T>(file: string): T => JSON.parse(fs.readFileSync(path.join(WORK, file), "utf8")) as T;

let _tree: KodifikasiTree | null = null;
export const kodifikasiTree = (): KodifikasiTree => (_tree ??= read<KodifikasiTree>("kodifikasi.json"));

let _stats: SusunStats | null = null;
export const susunStats = (): SusunStats => (_stats ??= read<SusunStats>("susun-stats.json"));

let _pemetaan: Pemetaan | null = null;
export const pemetaan = (): Pemetaan => (_pemetaan ??= read<Pemetaan>("pemetaan.json"));

let _matriksIndustri: MatriksIndustriRow[] | null = null;
export const matriksIndustri = (): MatriksIndustriRow[] => (_matriksIndustri ??= read<MatriksIndustriRow[]>("matriks-industri.json"));

let _relasi: Relasi | null = null;
export const relasiData = (): Relasi => (_relasi ??= read<Relasi>("relasi.json"));

let _konkordansi: Konkordansi | null = null;
export const konkordansi = (): Konkordansi => (_konkordansi ??= read<Konkordansi>("konkordansi.json"));

/** Flat list semua pasal lintas Buku/Bagian, untuk pencarian & filter di client. */
let _flat: FlatPasal[] | null = null;
export function allPasalFlat(): FlatPasal[] {
  if (_flat) return _flat;
  const tree = kodifikasiTree();
  const out: FlatPasal[] = [];
  for (const buku of BUKU_URUTAN) {
    const bk = tree[buku];
    if (!bk) continue;
    for (const [bagian, list] of Object.entries(bk.bagian)) {
      for (const p of list) out.push({ ...p, buku, bukuJudul: bk.judul, bagian });
    }
  }
  _flat = out.sort((a, b) => a.pasal - b.pasal);
  return _flat;
}

export const pasalByNomor = (n: number): FlatPasal | undefined => allPasalFlat().find((p) => p.pasal === n);

/** Cari 1 Buku berdasarkan kode URL (lowercase, mis. "iv" -> "IV"). */
export function cariBuku(kode: string) {
  const buku = BUKU_URUTAN.find((b) => b.toLowerCase() === kode.toLowerCase());
  const tree = kodifikasiTree();
  return buku && tree[buku] ? { buku, data: tree[buku] } : null;
}

/** Cari 1 Bagian dalam Buku tertentu berdasarkan slug URL-nya. */
export function cariBagian(kodeBuku: string, slugBagianTarget: string) {
  const hasil = cariBuku(kodeBuku);
  if (!hasil) return null;
  const entry = Object.entries(hasil.data.bagian).find(([nama]) => slugBagian(nama) === slugBagianTarget);
  return entry ? { buku: hasil.buku, bagian: entry[0], list: entry[1] } : null;
}

/** Fatwa yang berelasi (relasi.json) dengan salah satu sumber pasal -- dipakai utk "lihat juga". */
export function pasalTerkait(p: Pasal): { fatwa_id: string; jenis: string; arah: "ke" | "dari" }[] {
  const ids = new Set(p.sumber.map((s) => s.fatwa_id));
  const out: { fatwa_id: string; jenis: string; arah: "ke" | "dari" }[] = [];
  for (const e of relasiData().edges) {
    if (ids.has(e.dari) && !ids.has(e.ke)) out.push({ fatwa_id: e.ke, jenis: e.jenis, arah: "ke" });
    else if (ids.has(e.ke) && !ids.has(e.dari)) out.push({ fatwa_id: e.dari, jenis: e.jenis, arah: "dari" });
  }
  return out;
}
