/**
 * Validasi seluruh data/fatwa/*.json (dipakai CI):
 *  - skema Zod valid, id cocok dengan nomor, nomor unik
 *  - setiap relasi menunjuk fatwa yang ada
 *  - teks Arab hanya berisi karakter Arab, harakat, dan tanda baca wajar
 *  - fatwa "terverifikasi" punya minimal dua reviewer (di skema)
 */
import fs from "node:fs";
import path from "node:path";
import { ARAB_CHAR, ARAB_OK, Fatwa } from "../schema/fatwa.ts";
import { DATA } from "./lib/common.ts";

const dir = path.join(DATA, "fatwa");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json"));
const errors: string[] = [];
const ok: Fatwa[] = [];

for (const f of files) {
  let raw: unknown;
  try { raw = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8")); }
  catch (e) { errors.push(`${f}: JSON rusak (${(e as Error).message})`); continue; }
  const r = Fatwa.safeParse(raw);
  if (!r.success) { for (const i of r.error.issues) errors.push(`${f}: ${i.path.join(".")}: ${i.message}`); continue; }
  if (`${r.data.id}.json` !== f) errors.push(`${f}: nama file harus ${r.data.id}.json`);
  r.data.mengingat.forEach((d, i) => {
    if (d.arab && !ARAB_OK.test(d.arab)) {
      const bad = [...new Set([...d.arab].filter((c) => !ARAB_CHAR.test(c)))].join("");
      errors.push(`${f}: mengingat.${i}.arab berisi karakter non-Arab: ${JSON.stringify(bad.slice(0, 20))}`);
    }
  });
  ok.push(r.data);
}

const ids = new Set(ok.map((f) => f.id));
const nomor = new Map<string, string>();
for (const f of ok) {
  // nomor Komisi Fatwa di situs resmi tidak unik (mis. "Fatwa MUI Tahun 1980"), jadi hanya DSN dicek
  const key = f.lembaga === "DSN" ? f.nomor.replace(/^0+/, "") : `${f.lembaga}:${f.id}`;
  if (nomor.has(key)) errors.push(`${f.id}: nomor ${f.nomor} ganda dengan ${nomor.get(key)}`);
  nomor.set(key, f.id);
  for (const [k, list] of Object.entries(f.relasi)) for (const t of list)
    if (!ids.has(t)) errors.push(`${f.id}: relasi.${k} menunjuk ${t} yang tidak ada`);
}

console.log(`Validasi: ${ok.length}/${files.length} lolos skema, ${errors.length} masalah.`);
for (const e of errors.slice(0, 200)) console.log("  ✗ " + e);
process.exit(errors.length ? 1 : 0);
