import Link from "../../components/Link";
import IkonTopik from "../../components/IkonTopik";
import HeroArt from "../../components/HeroArt";
import { IkonBuku, IkonFatwa, IkonPasal } from "../../components/Ikon";
import type { Metadata } from "next";
import { allFatwa, REPO } from "../../lib/data";
import { susunStats, BUKU_URUTAN } from "../../lib/kodifikasi";

export const metadata: Metadata = {
  title: "Tentang proyek ini",
  description: "Kodifikasi Fatwa: proyek terbuka yang menyusun fatwa DSN-MUI dan Komisi Fatwa MUI jadi teks terstruktur dan kitab Buku–Bab–Pasal, bisa dicari, diunduh, dan dikoreksi bersama. Bukan situs resmi MUI.",
};

const BAGIAN: [string, string][] = [
  ["apa", "Apa ini"],
  ["fitur", "Yang bisa Anda lakukan"],
  ["metodologi", "Metodologi ekstraksi"],
  ["verifikasi", "Tiga tingkat verifikasi"],
  ["kontribusi", "Cara berkontribusi"],
  ["data", "Data terbuka & AI"],
  ["privasi", "Privasi"],
];

export default function Tentang() {
  const all = allFatwa();
  const n = (m: string) => all.filter((f) => f.ekstraksi.metode === m).length;
  const nDsn = all.filter((f) => f.lembaga === "DSN").length;
  const stats = susunStats();
  const nBuku = BUKU_URUTAN.length;
  const nDraft = all.filter((f) => f.verifikasi.status === "draft").length;

  const fitur: [React.ReactNode, string, React.ReactNode][] = [
    [<IkonBuku key="b" size={20} />, "Baca kodifikasi per Buku & Bab", <>{nBuku} Buku per bidang industri. Pasal panjang diringkas di layar ponsel, ada filter &ldquo;perlu dicek&rdquo; dan pencarian di dalam Buku.</>],
    [<IkonFatwa key="f" size={20} />, "Saring & baca fatwa", <>Saring per lembaga, industri, akad, tema, tahun, dan status. Setiap fatwa tertaut ke PDF resminya dan fatwa sejenis.</>],
    [<IkonTopik key="c" id="cari" size={20} />, "Cari teks penuh", <>Judul, menimbang, dalil, ketentuan, dan pasal kodifikasi dalam satu kolom cari.</>],
    [<IkonPasal key="p" size={20} />, "Kutip dengan sitasi", <>Setiap pasal menunjuk fatwa asalnya (mis. DSN 53/2006, Pertama angka 1). Butir ketentuan dan tautan bisa disalin sekali klik.</>],
  ];

  const kartu = "scroll-mt-20 flex flex-col gap-3 p-5 sm:px-8 sm:py-7 bg-white border border-line rounded-2xl";
  const h2 = "m-0 text-xl sm:text-[22px] font-bold";

  return (
    <>
      <section className="hero-bg text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-7 pb-10 sm:pt-9 sm:pb-12 grid lg:grid-cols-[minmax(0,1fr)_300px] gap-x-10 items-center">
          <div className="flex flex-col gap-4">
            <nav aria-label="Remah roti" className="text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
              <Link href="/" className="text-on-brand hover:text-accent">Beranda</Link>
              <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
              <span className="text-white">Tentang</span>
            </nav>
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="flex-none flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-accent"><IkonTopik id="info" size={26} /></span>
              <div className="min-w-0 flex flex-col gap-1.5">
                <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.06em] text-accent">Proposal kodifikasi independen</p>
                <h1 className="m-0 font-extrabold text-[28px] sm:text-[40px] leading-[1.12] tracking-[-0.02em] text-balance">Tentang <span className="text-accent">proyek</span> ini</h1>
              </div>
            </div>
            <p className="m-0 max-w-[640px] text-[16px] sm:text-[17px] text-on-brand">
              Proyek terbuka dan gratis: fatwa DSN-MUI dan Komisi Fatwa MUI sebagai teks terstruktur dan satu kitab berpasal, bisa dicari, diunduh, dan dikoreksi bersama, selalu tertaut ke PDF resminya.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {[[all.length, "fatwa"], [stats.total_pasal, "pasal"], [nBuku, "Buku"]].map(([v, l]) => (
                <span key={l as string} className="inline-flex items-baseline gap-1.5 px-3 py-1.5 rounded-full bg-white/[.08] border border-white/15 text-sm">
                  <strong className="text-accent">{(v as number).toLocaleString("id-ID")}</strong>{l}
                </span>
              ))}
            </div>
          </div>
          <HeroArt className="hidden lg:block w-full max-h-[260px]" />
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-16 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px] items-start">
        <main className="min-w-0 flex flex-col gap-4 sm:gap-5 text-[15px] sm:text-base leading-relaxed text-ink-2 [&_strong]:text-ink" data-pagefind-ignore="all">
          <section id="apa" className={kartu}>
            <h2 className={h2}>Apa ini</h2>
            <p className="m-0">Kodifikasi Fatwa menyajikan fatwa Dewan Syariah Nasional – Majelis Ulama Indonesia (DSN-MUI) dan fatwa Komisi Fatwa MUI dalam dua bentuk:</p>
            <ul className="m-0 pl-6 list-disc flex flex-col gap-1.5">
              <li><strong><Link href="/fatwa/">Daftar fatwa</Link></strong>: {all.length} fatwa ({nDsn} DSN-MUI, {all.length - nDsn} Komisi Fatwa) sebagai teks terstruktur: menimbang, mengingat, memperhatikan, dan ketentuan.</li>
              <li><strong><Link href="/kodifikasi/">Kodifikasi</Link></strong>: norma dari fatwa-fatwa itu disusun ulang jadi {stats.total_pasal.toLocaleString("id-ID")} pasal dalam {nBuku} Buku per bidang industri, dari ketentuan umum sampai penyelesaian sengketa.</li>
            </ul>
            <div role="note" className="flex gap-3 items-start p-4 rounded-xl bg-draft-soft text-draft-ink">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" className="flex-none mt-1"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
              <p className="m-0"><strong className="!text-draft-ink">Bukan situs resmi DSN-MUI maupun MUI.</strong> Rujukan hukum yang sah adalah dokumen resmi di dsnmui.or.id dan fatwamui.com. Situs ini tidak memakai logo atau identitas visual DSN-MUI/MUI.</p>
            </div>
          </section>

          <section id="fitur" className={kartu}>
            <h2 className={h2}>Yang bisa Anda lakukan</h2>
            <ul className="list-none m-0 p-0 grid gap-3 sm:grid-cols-2">
              {fitur.map(([ikon, judul, isi]) => (
                <li key={judul} className="flex gap-3 p-4 rounded-xl bg-bg">
                  <span aria-hidden="true" className="flex-none w-10 h-10 rounded-[10px] bg-brand text-white flex items-center justify-center">{ikon}</span>
                  <span className="flex flex-col gap-1"><strong className="text-[15px]">{judul}</strong><span className="text-sm">{isi}</span></span>
                </li>
              ))}
            </ul>
          </section>

          <section id="metodologi" className={kartu}>
            <h2 className={h2}>Metodologi ekstraksi</h2>
            <p className="m-0">Daftar fatwa DSN dan tautan PDF diambil dari halaman kategori fatwa di dsnmui.or.id; fatwa Komisi Fatwa dari tabel di fatwamui.com/data-fatwa (tanpa Hasil Ijtima dan Buku). Setiap PDF diunduh dan dicatat SHA-256-nya (tampil di kartu &ldquo;Sumber&rdquo; tiap fatwa). Teks diekstrak dengan tiga cara:</p>
            <ul className="m-0 pl-6 list-disc flex flex-col gap-1.5">
              <li><strong>Teks HTML TafsirQ</strong> ({n("html-tafsirq")} fatwa, sampai 2017): teks lengkap dengan dalil Arab dan terjemah, dipecah per bagian.</li>
              <li><strong>Lapisan teks PDF</strong> ({n("text-layer")} fatwa, Komisi Fatwa): teks dibaca langsung dari PDF resmi dengan pdftotext. Huruf Arab di lapisan teks sering berantakan, jadi dikosongkan; pembaca diarahkan ke PDF. Fatwa yang strukturnya belum terbaca ditampilkan sebagai &ldquo;Teks lengkap&rdquo;.</li>
              <li><strong>OCR otomatis</strong> ({n("ocr-tesseract")} fatwa): halaman PDF hasil scan dibaca dengan Tesseract. Teks Arab belum diekstrak karena OCR tidak andal untuk Arab.</li>
            </ul>
            <p className="m-0">Industri, akad, dan relasi antar-fatwa (mengubah/mencabut, khusus DSN) ditandai otomatis. Penyusunan kodifikasi (pemecahan butir, dedup, penanda &ldquo;perlu dicek&rdquo;) dijelaskan di <Link href="/kodifikasi/metodologi/">metodologi kodifikasi</Link>.</p>
          </section>

          <section id="verifikasi" className={kartu}>
            <h2 className={h2}>Tiga tingkat verifikasi</h2>
            <ol className="list-none m-0 p-0 flex flex-col gap-2.5">
              {[
                ["1", "Draft otomatis", `hasil ekstraksi mesin, belum dicek manusia. Saat ini ${nDraft === all.length ? "semua" : `${nDraft} dari ${all.length}`} fatwa masih di tahap ini.`, "bg-[#F5B83D] text-[#3D2A00]"],
                ["2", "Ditinjau", "satu peninjau mencocokkan struktur dan ketentuan dengan PDF resmi.", "bg-brand text-white"],
                ["3", "Terverifikasi", "dua peninjau, salah satunya berlatar ilmu syariah, mencocokkan seluruh teks termasuk Arab dan terjemah.", "bg-ok text-white"],
              ].map(([no, label, isi, warna]) => (
                <li key={no} className="flex gap-3 items-start">
                  <span className={`flex-none w-7 h-7 rounded-full flex items-center justify-center text-[13px] font-extrabold ${warna}`}>{no}</span>
                  <span className="pt-0.5"><strong>{label}</strong>: {isi}</span>
                </li>
              ))}
            </ol>
            <p className="m-0">Status tampil di setiap kartu dan halaman fatwa. Sudah mencocokkan sebuah fatwa dengan PDF-nya? Tekan <strong>&ldquo;Sudah cocok&rdquo;</strong> di kartu Status verifikasi; nama Anda dicatat sebagai peninjau setelah dicek tim.</p>
          </section>

          <section id="kontribusi" className={kartu}>
            <h2 className={h2}>Cara berkontribusi</h2>
            <ul className="m-0 pl-6 list-disc flex flex-col gap-1.5">
              <li><strong>Tanpa akun</strong>: tekan tombol <strong>Koreksi</strong> (ikon pensil) di halaman fatwa atau di samping setiap pasal kodifikasi. Pilih jenis koreksi, tulis versi yang benar; nama dan email opsional.</li>
              <li><strong>Lewat GitHub</strong>: data ada di folder <code>data/fatwa/</code>, satu file JSON per fatwa. Kirim Pull Request; template PR berisi checklist, dan CI menolak JSON yang tidak lolos skema. <a target="_blank" rel="noopener noreferrer" href={REPO}>Buka repositori</a>.</li>
              <li><strong>Lewat email</strong>: kirim ke <a href="mailto:info@digitalink.id?subject=Kontribusi%20Kodifikasi%20Fatwa">info@digitalink.id</a> dengan nomor fatwa atau pasal dan detail koreksinya.</li>
            </ul>
            <p className="m-0">Semua masukan dicek manual sebelum diterapkan.</p>
          </section>

          <section id="data" className={kartu}>
            <h2 className={h2}>Data terbuka &amp; AI</h2>
            <p className="m-0">Seluruh data berupa file JSON statis, tanpa API dan tanpa login, bebas dipakai untuk riset, aplikasi, maupun asisten AI:</p>
            <ul className="m-0 pl-6 list-disc flex flex-col gap-1.5">
              <li><a target="_blank" rel="noopener noreferrer" href="/data/fatwa.json">/data/fatwa.json</a> (semua fatwa) dan <code>/data/fatwa/&#123;id&#125;.json</code> per fatwa, juga lewat tautan &ldquo;Unduh JSON&rdquo; di setiap fatwa.</li>
              <li><code>/data/kodifikasi/&#123;buku&#125;.json</code> per Buku, lewat tombol <strong>Unduh → JSON</strong> di halaman Buku. Pilihan <strong>PDF</strong> menyimpan Buku lewat dialog cetak browser.</li>
              <li><a target="_blank" rel="noopener noreferrer" href="/llms.txt">/llms.txt</a>: peta situs ringkas untuk AI, berisi daftar data dan cara mengutip sitasi.</li>
            </ul>
            <p className="m-0">Lisensi data CC BY 4.0 dengan atribusi DSN-MUI dan MUI; kode MIT.</p>
          </section>

          <section id="privasi" className={kartu}>
            <h2 className={h2}>Privasi</h2>
            <p className="m-0">Situs ini statis: tidak ada akun, tidak ada cookie, dan pencarian berjalan di perangkat Anda. Jumlah kunjungan dihitung dengan Cloudflare Web Analytics, yang tidak memakai cookie, tidak mengikuti Anda ke situs lain, dan tidak menyimpan data pribadi. Form koreksi dan konfirmasi dikirim lewat Web3Forms dengan hCaptcha untuk menangkal spam; isinya hanya dipakai untuk menindaklanjuti masukan Anda.</p>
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
            <span className="text-xs font-bold uppercase tracking-[0.06em] text-brand">Mulai dari</span>
            <Link href="/kodifikasi/" className="flex justify-between font-semibold no-underline">Kodifikasi <span aria-hidden="true">→</span></Link>
            <Link href="/fatwa/" className="flex justify-between font-semibold no-underline">Daftar fatwa <span aria-hidden="true">→</span></Link>
            <Link href="/cari/" className="flex justify-between font-semibold no-underline">Cari isi fatwa <span aria-hidden="true">→</span></Link>
            <Link href="/kodifikasi/metodologi/" className="flex justify-between font-semibold no-underline">Metodologi kodifikasi <span aria-hidden="true">→</span></Link>
          </div>
        </aside>
      </div>
    </>
  );
}
