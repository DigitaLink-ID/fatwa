# Kodifikasi Fatwa MUI

Proyek terbuka dan gratis yang menyusun fatwa **DSN-MUI** dan **Komisi Fatwa MUI** sebagai teks
terstruktur: bisa dibaca per bagian, disaring, dicari, dikoreksi bersama, dan selalu tertaut ke PDF
resminya.

> **Bukan situs resmi Majelis Ulama Indonesia (MUI).** Rujukan hukum tetap dokumen resmi di
> [dsnmui.or.id](https://dsnmui.or.id) dan [fatwamui.com](https://fatwamui.com). Situs ini tidak memakai
> logo atau identitas visual DSN-MUI maupun MUI.

## Isi

- **Daftar fatwa**: fatwa DSN-MUI (ekonomi syariah) dan Komisi Fatwa MUI, masing-masing dengan
  menimbang, mengingat, ketentuan, relasi resmi (mengubah/mencabut), dan tautan PDF resmi.
- **Kodifikasi**: norma dari fatwa DSN-MUI disusun ulang jadi kitab **Buku → Bab → Pasal** per bidang
  industri, bergaya Kompilasi Hukum Ekonomi Syariah (KHES). Setiap pasal menunjuk fatwa sumbernya.
- **Pencarian teks penuh** ([Pagefind](https://pagefind.app)), berjalan di browser tanpa server.
- **Data terbuka**: JSON per fatwa, JSON per Buku kodifikasi, dan `/llms.txt` untuk agen AI.

Semua fatwa berstatus **draft** (hasil ekstraksi mesin) sampai dicocokkan dengan PDF resmi:
`draft` → `ditinjau` (1 peninjau) → `terverifikasi` (2 peninjau, salah satunya berlatar ilmu syariah).

## Menjalankan di komputer sendiri

Butuh **Docker**:

```bash
git clone https://github.com/DigitaLink-ID/fatwa.git
cd fatwa
docker compose up -d --build
```

Buka http://localhost:8080.

Tanpa Docker (Node.js 22):

```bash
npm ci && npm run validate
cd web && npm ci && npm run build
npx serve out
```

Untuk mengembangkan tampilan: `cd web && npm run dev` (http://localhost:3000; pencarian baru aktif
setelah `npm run build`).

## Struktur

| Folder | Isi |
|---|---|
| `data/fatwa/{id}.json` | Satu berkas per fatwa (`001-2000` = DSN, `kf-108` = Komisi Fatwa) |
| `data/taksonomi/` | Daftar industri dan akad |
| `data/manifest*.json` | URL sumber dan SHA-256 setiap PDF resmi |
| `kodifikasi/work/*.json` | Hasil kodifikasi: pohon Buku–Bab–Pasal, konkordansi, relasi, pemetaan |
| `schema/fatwa.ts` | Skema data (Zod) |
| `pipeline/validate.ts` | Validasi data, dijalankan sebelum build |
| `web/` | Situs statis Next.js (ekspor statis + Pagefind) |

## Deploy

Hasil build adalah folder statis `web/out/`, bisa disajikan dari hosting statis mana pun (Cloudflare
Pages, Netlify, nginx). Set `NEXT_PUBLIC_SITE_URL` (mis. `https://fatwa.pages.dev`) agar canonical,
Open Graph, JSON-LD, `sitemap.xml`, dan URL di `llms.txt` memakai alamat lengkap.

## Kontribusi

- **Tanpa akun**: tekan tombol **Koreksi** di halaman fatwa atau di samping pasal, atau **Sudah cocok**
  bila teks sudah sesuai PDF. Setiap laporan dicek manual sebelum diterapkan.
- **Lewat GitHub**: ubah `data/fatwa/{id}.json`, lalu kirim Pull Request. CI menolak JSON yang tidak
  lolos skema.

## Lisensi

Kode: [MIT](LICENSE). Data terstruktur: CC BY 4.0. Teks fatwa milik DSN-MUI dan MUI, disalin untuk
kemudahan akses dengan atribusi dan tautan ke dokumen resmi.

Dibuat oleh [DigitaLink](https://digitalink.id).
