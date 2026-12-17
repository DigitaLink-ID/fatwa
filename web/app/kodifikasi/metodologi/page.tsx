import Link from "../../../components/Link";
import IkonTopik from "../../../components/IkonTopik";
import HeroArt from "../../../components/HeroArt";
import type { Metadata } from "next";
import { allFatwa, REPO } from "../../../lib/data";
import { susunStats, relasiData } from "../../../lib/kodifikasi";
import PrintButton from "../../../components/PrintButton";

export const metadata: Metadata = {
  title: "Metodologi kodifikasi",
  description: "Cara fatwa DSN-MUI dan Komisi Fatwa MUI disusun jadi kitab Buku–Bab–Pasal: audit data, OCR ulang, deteksi relasi, klasifikasi, dedup, dan validasi otomatis, beserta keterbatasannya.",
};

const BAGIAN: [string, string][] = [
  ["sumber", "Sumber data"], ["tahapan", "Tahapan kerja"], ["angka", "Angka hasil"],
  ["keterbatasan", "Keterbatasan"], ["lampiran", "Lampiran"],
];

export default function Metodologi() {
  const all = allFatwa();
  const stats = susunStats();
  const relasi = relasiData();
  const dicabut = Object.values(relasi.status_efektif).filter((s) => s === "dicabut").length;
  const nDsn = all.filter((f) => f.lembaga === "DSN").length;

  return (
    <>
      <section className="hero-bg text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-7 pb-10 sm:pt-9 sm:pb-12 grid lg:grid-cols-[minmax(0,1fr)_300px] gap-x-10 items-center">
          <div className="flex flex-col gap-4">
            <nav aria-label="Remah roti" className="text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
              <Link href="/" className="text-on-brand hover:text-accent">Beranda</Link>
              <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
              <Link href="/kodifikasi/" className="text-on-brand hover:text-accent">Kodifikasi</Link>
              <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
              <span className="text-white">Metodologi</span>
            </nav>
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="flex-none flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-accent"><IkonTopik id="metodologi" size={26} /></span>
              <div className="min-w-0 flex flex-col gap-1.5">
                <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.06em] text-accent">Tugas akademik · S2 Ekonomi Syariah</p>
                <h1 className="m-0 font-extrabold text-[28px] sm:text-[40px] leading-[1.12] tracking-[-0.02em] text-balance">Metodologi <span className="text-accent">kodifikasi</span></h1>
              </div>
            </div>
            <p className="m-0 max-w-[640px] text-[16px] sm:text-[17px] text-on-brand">
              Bagaimana fatwa DSN-MUI disusun jadi kitab bergaya Kompilasi Hukum Ekonomi Syariah (KHES): dari audit data sampai validasi otomatis, beserta keterbatasannya.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              {[[stats.total_pasal, "pasal"], [stats.dedup_groups, "kelompok dedup"], [dicabut, "fatwa dicabut"]].map(([v, l]) => (
                <span key={l as string} className="inline-flex items-baseline gap-1.5 px-3 py-1.5 rounded-full bg-white/[.08] border border-white/15 text-sm">
                  <strong className="text-accent">{(v as number).toLocaleString("id-ID")}</strong>{l}
                </span>
              ))}
              <span className="print:hidden"><PrintButton /></span>
            </div>
          </div>
          <HeroArt className="hidden lg:block w-full max-h-[260px]" />
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-16 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] items-start">
    <main
      className="prosa min-w-0 flex flex-col gap-4 sm:gap-5 text-[15px] sm:text-base leading-relaxed text-ink-2 [&_strong]:text-ink [&_h2]:text-xl sm:[&_h2]:text-[22px] [&_h2]:font-bold [&_h2]:text-ink [&_h2]:m-0 [&_p]:m-0 [&_section]:flex [&_section]:flex-col [&_section]:gap-3 [&_section]:scroll-mt-20 [&_section]:rounded-2xl"
      data-pagefind-ignore="all"
    >
      <section id="sumber">
        <h2>Sumber data</h2>
        <p>
          Bahan mentah: {nDsn} fatwa DSN-MUI dan fatwa Komisi Fatwa MUI yang sudah lebih dulu diekstrak oleh pipeline situs ini
          (lihat <Link href="/tentang/#metodologi">metodologi ekstraksi</Link>). Field <code>industri</code>, <code>akad</code>, dan
          <code> relasi</code> di data itu diperlakukan sebagai <strong>hipotesis yang diaudit ulang</strong>, bukan kebenaran — hasil
          auditnya ada di tab &ldquo;Matriks × Industri&rdquo; pada <Link href="/kodifikasi/pemetaan/">halaman pemetaan</Link>.
        </p>
      </section>

      <section id="tahapan">
        <h2>Tahapan kerja</h2>
        <ol className="m-0 pl-6 list-decimal flex flex-col gap-2">
          <li><strong>Audit</strong>: hitung semua masalah data dengan skrip (bukan dikira-kira) — selisih manifest, tag mencurigakan, butir rusak, skor cek-silang.</li>
          <li><strong>OCR &amp; parse ulang</strong>: fatwa dengan teks diragukan di-OCR ulang dari PDF resmi (Tesseract, dipilih hasil terbaik lewat skor kebersihan teks); fatwa yang teksnya sudah benar tapi strukturnya rusak (sub-butir menempel) cukup di-parse ulang tanpa OCR.</li>
          <li><strong>Relasi</strong>: edge mencabut/mengubah/melengkapi/merujuk dideteksi berjenjang — field data asli, lalu regex nomor fatwa eksplisit dalam teks, lalu judul yang memuat catatan status, baru inferensi dari nama akad (keyakinan rendah). Semua edge keyakinan tinggi/sedang wajib berkutipan teks asli.</li>
          <li><strong>Klasifikasi</strong>: tiap butir diberi label komponen isi (definisi, ketentuan hukum, rukun &amp; syarat, dst.) dan Buku/Bab tujuan, aturan kata kunci dulu baru penilaian.</li>
          <li><strong>Susun</strong>: butir yang teksnya identik/hampir identik (&ge;0,90) di fatwa berbeda digabung jadi satu pasal multi-sumber; penomoran pasal berlanjut lintas seluruh kodifikasi; setiap pasal wajib mencantumkan sumber persis <code>[DSN nomor, bab angka]</code>.</li>
          <li><strong>Validasi otomatis</strong>: enam syarat wajib dicek skrip, lihat angka di bawah.</li>
        </ol>
      </section>

      <section id="angka">
        <h2>Angka hasil</h2>
        <ul className="m-0 pl-6 list-disc flex flex-col gap-1.5">
          <li><strong>{stats.total_pasal.toLocaleString("id-ID")} pasal</strong> tersusun dari fatwa berstatus efektif berlaku/berlaku-sebagian.</li>
          <li><strong>{stats.dedup_groups} kelompok dedup</strong> (ambang kemiripan &ge;0,90) melebur {stats.dedup_entries} butir hampir-identik — paling banyak klausul Penyelesaian Sengketa yang berulang di puluhan fatwa.</li>
          <li><strong>{dicabut} fatwa</strong> berstatus efektif dicabut (dasarnya edge relasi berkutipan, bukan field data asli saja) — tidak masuk batang tubuh, dicatat di Lampiran B.</li>
          <li><strong>Validasi otomatis: 5 dari 6 syarat lulus bersih</strong> (setiap butir tepat 1 pasal, tidak ada pasal tanpa sumber, tidak ada pasal dari fatwa dicabut, semua edge relasi berkutipan, jumlah pemetaan cocok jumlah butir). Syarat ke-6 (teks pasal = teks butir sumber) punya 5 selisih dari ~4.770 pasal/sumber (99,9% cocok) — 4 kasus batas algoritma dedup (substansi norma tidak berubah), 1 kasus galat ekstraksi lama di fatwa 154-2023 yang sudah ada sebelum pipeline ini dan di luar cakupan untuk diperbaiki di sini.</li>
        </ul>
      </section>

      <section id="keterbatasan">
        <h2>Keterbatasan</h2>
        <ul className="m-0 pl-6 list-disc flex flex-col gap-1.5">
          <li>Pembagian Bab <em>di dalam</em> Buku II–XI (industri) memakai akad utama tiap fatwa sebagai proksi &ldquo;kegiatan usaha&rdquo;, bukan pengelompokan domain yang lebih halus (mis. Perbankan → Penghimpunan Dana/Penyaluran Dana/Jasa) — pilihan pragmatis karena keterbatasan waktu pengerjaan.</li>
          <li>Sekitar 17% butir tidak cocok aturan kata kunci komponen isi manapun (fallback) — tetap jadi pasal dengan teks verbatim, cuma label komponennya kurang presisi.</li>
          <li>Teks fatwa belum terverifikasi penuh ke PDF resmi (status <code>draft</code>/<code>ditinjau</code> di sebagian besar sumber) — kutipan di tiap pasal selalu tertaut ke halaman fatwa aslinya untuk dicek silang.</li>
          <li>Tidak ada penyeragaman subjek generik pada teks pasal manapun — semua pasal 100% verbatim dari butir sumbernya, jadi tidak ada toggle &ldquo;tampilkan teks asli&rdquo; di halaman kodifikasi (tidak relevan, teks yang tampil memang teks asli).</li>
        </ul>
      </section>

      <section id="lampiran">
        <h2>Lampiran</h2>
        <div className="grid gap-3 grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
          <div className="p-4 rounded-xl bg-bg"><strong>A — Di luar cakupan</strong><br /><span className="text-muted">Fatwa Komisi Fatwa (Ibadah/Aqidah/Sosial) yang tidak menyangkut industri — tidak dikodifikasi, hanya didaftar.</span></div>
          <div className="p-4 rounded-xl bg-bg"><strong>B — Fatwa dicabut</strong><br /><span className="text-muted">{dicabut} fatwa berstatus efektif dicabut, tidak masuk batang tubuh.</span></div>
          <div className="p-4 rounded-xl bg-bg"><strong>C — Konkordansi</strong><br /><span className="text-muted">Tabel pasal↔butir dua arah, lihat tab Konkordansi di halaman pemetaan.</span></div>
          <div className="p-4 rounded-xl bg-bg"><strong>D — Butir bermasalah</strong><br /><span className="text-muted">Pasal bertanda ⚠ di halaman kodifikasi (sub-butir hasil pemisahan otomatis, dsb.) — tetap dimasukkan, ditandai, bukan disembunyikan.</span></div>
        </div>
      </section>

    </main>

        <aside className="hidden lg:flex sticky top-20 flex-col gap-4" data-pagefind-ignore="all">
          <nav aria-label="Di halaman ini" className="p-5 bg-white border border-line rounded-2xl flex flex-col">
            <span className="pb-2 text-xs font-bold uppercase tracking-[0.06em] text-brand">Di halaman ini</span>
            {BAGIAN.map(([id, label]) => (
              <a key={id} href={`#${id}`} className="py-1.5 text-sm text-ink-2 no-underline hover:text-brand">{label}</a>
            ))}
          </nav>
          <div className="p-5 bg-white border border-line rounded-2xl flex flex-col gap-3 text-sm">
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-brand">Lihat juga</span>
            <Link href="/kodifikasi/" className="flex justify-between font-semibold no-underline">Daftar Buku <span aria-hidden="true">→</span></Link>
            <Link href="/kodifikasi/pemetaan/" className="flex justify-between font-semibold no-underline">Pemetaan isi fatwa <span aria-hidden="true">→</span></Link>
            <Link href="/tentang/#metodologi" className="flex justify-between font-semibold no-underline">Metodologi ekstraksi <span aria-hidden="true">→</span></Link>
            <a href={REPO} target="_blank" rel="noopener noreferrer" className="flex justify-between font-semibold no-underline">Kode sumber <span aria-hidden="true">↗</span></a>
          </div>
        </aside>
      </div>
    </>
  );
}
