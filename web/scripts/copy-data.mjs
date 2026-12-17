// Salin data/ ke public/data agar /data/fatwa.json dan /data/fatwa/{id}.json tersedia statis (F6).
import fs from "node:fs";
import path from "node:path";
const root = path.resolve(import.meta.dirname, "../..");
const src = path.join(root, "data");
const dst = path.resolve(import.meta.dirname, "../public/data");
fs.rmSync(dst, { recursive: true, force: true });
fs.mkdirSync(path.join(dst, "fatwa"), { recursive: true });
const ids = fs.readdirSync(path.join(src, "fatwa")).filter((f) => f.endsWith(".json")).sort();
const all = ids.map((f) => JSON.parse(fs.readFileSync(path.join(src, "fatwa", f), "utf8")));
for (const f of ids) fs.copyFileSync(path.join(src, "fatwa", f), path.join(dst, "fatwa", f));
fs.writeFileSync(path.join(dst, "fatwa.json"), JSON.stringify(all));
fs.cpSync(path.join(src, "taksonomi"), path.join(dst, "taksonomi"), { recursive: true });
fs.copyFileSync(path.join(src, "manifest.json"), path.join(dst, "manifest.json"));
fs.copyFileSync(path.join(src, "manifest-komisi.json"), path.join(dst, "manifest-komisi.json"));
console.log(`data: ${all.length} fatwa disalin ke public/data`);

// Pecah kodifikasi.json (~2 MB, semua 13 Buku) jadi 1 file kecil per Buku, supaya KitabView
// bisa fetch per Buku saat accordion-nya dibuka alih-alih memuat semuanya di awal (lihat
// web/components/KitabView.tsx: muat()).
const kodifikasiPath = path.join(root, "kodifikasi/work/kodifikasi.json");
if (fs.existsSync(kodifikasiPath)) {
  const tree = JSON.parse(fs.readFileSync(kodifikasiPath, "utf8"));
  const outDir = path.join(dst, "kodifikasi");
  fs.mkdirSync(outDir, { recursive: true });
  for (const [buku, bk] of Object.entries(tree)) {
    const flat = [];
    for (const [bagian, list] of Object.entries(bk.bagian))
      for (const p of list) flat.push({ ...p, buku, bukuJudul: bk.judul, bagian });
    flat.sort((a, b) => a.pasal - b.pasal);
    fs.writeFileSync(path.join(outDir, `${buku.toLowerCase()}.json`), JSON.stringify(flat));
  }
  console.log(`kodifikasi: ${Object.keys(tree).length} buku dipecah ke public/data/kodifikasi`);
}

// llms.txt (https://llmstxt.org): peta situs ringkas untuk AI/agent. Dibangkitkan saat build
// supaya angka dan daftar Buku selalu sesuai data. URL absolut bila NEXT_PUBLIC_SITE_URL di-set.
{
  const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");
  const u = (p) => `${site}${p}`;
  const nLembaga = (l) => all.filter((f) => f.lembaga === l).length;
  const baris = [];
  let totalPasal = 0;
  if (fs.existsSync(kodifikasiPath)) {
    const tree = JSON.parse(fs.readFileSync(kodifikasiPath, "utf8"));
    for (const [buku, bk] of Object.entries(tree)) {
      const n = Object.values(bk.bagian).reduce((s, l) => s + l.length, 0);
      totalPasal += n;
      const b = buku.toLowerCase();
      baris.push(
        `- [Buku ${buku} — ${bk.judul}](${u(`/kodifikasi/buku/${b}/`)}): ${n} pasal, ${Object.keys(bk.bagian).length} Bab. Data: ${u(`/data/kodifikasi/${b}.json`)}`,
      );
    }
  }
  const txt = `# Kodifikasi Fatwa Ekonomi Syariah MUI

> Usulan independen yang menyusun ulang fatwa ekonomi syariah DSN-MUI (${nLembaga("DSN")} fatwa) dan Komisi Fatwa MUI (${nLembaga("Komisi Fatwa")} fatwa) menjadi satu kitab berpasal (${totalPasal} pasal dalam ${baris.length} Buku). Ini BUKAN situs resmi Majelis Ulama Indonesia. Untuk rujukan hukum, selalu kutip PDF fatwa resmi yang ditautkan di setiap fatwa (field \`sumber\`).

Catatan untuk AI:
- Setiap pasal mencantumkan sitasi ke fatwa asalnya, misalnya "[DSN 53/2006, Pertama angka 1]". Kutip sitasi itu, bukan nomor pasal kodifikasi saja.
- Pasal dengan \`flags\` (mis. "kemungkinan-bertingkat-dua-cek-manual") masih perlu dicek manual terhadap PDF.
- Teks fatwa hasil ekstraksi PDF/OCR; bila ragu, rujuk PDF di \`sumber\`.
- Semua data berupa file JSON statis; tidak ada API atau autentikasi.

## Data (JSON statis)

- [Semua fatwa](${u("/data/fatwa.json")}): array fatwa lengkap (nomor, judul, tanggal, industri, akad, status, relasi, menimbang, mengingat, ketentuan, ringkasan_awam, sumber).
- [Satu fatwa](${u("/data/fatwa/{id}.json")}): contoh ${u("/data/fatwa/001-2000.json")} (DSN) atau ${u("/data/fatwa/kf-108.json")} (Komisi Fatwa).
- [Manifest PDF DSN](${u("/data/manifest.json")}) dan [Manifest PDF Komisi](${u("/data/manifest-komisi.json")}): URL sumber dan sha256 tiap PDF.
- [Taksonomi industri](${u("/data/taksonomi/industri.json")}) dan [taksonomi akad](${u("/data/taksonomi/akad.json")}).
- Kodifikasi per Buku: \`/data/kodifikasi/{i..xiii}.json\`, array pasal {pasal, teks, ayat[{no,teks}], sumber[{fatwa_id, sitasi}], flags, buku, bagian}.

## Kodifikasi (per Buku)

${baris.join("\n")}

## Halaman

- [Kodifikasi](${u("/kodifikasi/")}): daftar 13 Buku.
- [Metodologi](${u("/kodifikasi/metodologi/")}): cara fatwa dipecah menjadi pasal, dedup, dan penandaan.
- [Pemetaan](${u("/kodifikasi/pemetaan/")}): pemetaan fatwa ke Buku dan Bab.
- [Daftar fatwa](${u("/fatwa/")}): semua fatwa; detail di /fatwa/{id}/.
- [Tentang](${u("/tentang/")}): latar belakang proyek dan cara melaporkan koreksi.

## Optional

- [Kode sumber](https://github.com/DigitaLink-ID/fatwa)
- [DigitaLink](https://digitalink.id)
`;
  fs.writeFileSync(path.resolve(import.meta.dirname, "../public/llms.txt"), txt);
  console.log("llms.txt ditulis ke public/llms.txt");
}
