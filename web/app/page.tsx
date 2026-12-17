import Link from "../components/Link";
import { allFatwa, industri, namaIndustri, namaLembaga, temaKomisi } from "../lib/data";
import { susunStats } from "../lib/kodifikasi";
import HeroArt from "../components/HeroArt";
import CountUp from "../components/CountUp";
import KirimKontribusi from "../components/KirimKontribusi";
import { KartuTopik, LinkMobile, Rak } from "../components/Rak";
import KartuBuku from "../components/KartuBuku";
import { IkonBuku, IkonFatwa, IkonPasal, Ubin } from "../components/Ikon";

/** Strip statistik beranda. Pasal tanpa tautan: pasal dibaca lewat Buku di halaman Kodifikasi. */
const STAT = (pasal: number, buku: number, dsn: number, komisi: number) => [
  { n: pasal, label: "Pasal terkodifikasi", Ikon: IkonPasal, href: "", cta: "" },
  { n: buku, label: "Buku kodifikasi", Ikon: IkonBuku, href: "/kodifikasi/", cta: "Buka kodifikasi" },
  { n: dsn, label: "Fatwa DSN-MUI", Ikon: IkonFatwa, href: "/fatwa/?lembaga=DSN", cta: "Lihat fatwa" },
  { n: komisi, label: "Fatwa Komisi Fatwa MUI", Ikon: IkonFatwa, href: "/fatwa/?lembaga=Komisi%20Fatwa", cta: "Lihat fatwa" },
];

const BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
/** "2026-09-29" → "29 September 2026" (tanpa Intl, supaya sama di server & build). */
const tgl = (iso: string) => {
  const [y, m, d] = iso.split("-").map(Number);
  return d && m ? `${d} ${BULAN[m - 1]} ${y}` : String(y);
};

const SERING = ["murabahah", "wakalah bil ujrah", "ta'widh", "rahn", "sukuk"];

export default function Beranda() {
  const all = allFatwa();
  const per = (id: string) => all.filter((f) => f.industri.includes(id)).length;
  const nDsn = all.filter((f) => f.lembaga === "DSN").length;
  const nKomisi = all.length - nDsn;
  const terbaru = all.slice(0, 5);
  const draft = all.filter((f) => f.verifikasi.status === "draft").length;
  const nTinjau = all.filter((f) => f.verifikasi.status === "ditinjau").length;
  const nVerif = all.filter((f) => f.verifikasi.status === "terverifikasi").length;
  const stats = susunStats();
  const maksPasal = Math.max(...stats.per_buku.map((b) => b[3]));
  const ind = industri();
  const maksInd = Math.max(...ind.map((it) => per(it.id)));
  const tema = temaKomisi();

  return (
    <main>
      <section className="hero-bg text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 pb-20 sm:pt-14 sm:pb-24 lg:pt-16 grid lg:grid-cols-[minmax(0,1fr)_380px] gap-x-10 items-center">
          <HeroArt className="w-[120px] sm:w-[180px] lg:w-full lg:col-start-2 lg:row-start-1 -mb-1 lg:mb-0" />
          <div className="lg:col-start-1 lg:row-start-1 flex flex-col gap-5">
            <p className="m-0 text-sm font-semibold uppercase tracking-[0.06em] text-accent">Proposal kodifikasi independen</p>
            <h1 className="m-0 max-w-[760px] font-extrabold text-[31px] sm:text-[52px] leading-[1.1] tracking-[-0.025em] text-balance">
              <span className="text-accent">Fatwa MUI</span>, disusun jadi satu <span className="text-accent">kitab</span> yang mudah <span className="text-accent">dicari</span> dan <span className="text-accent">dibaca</span>.
            </h1>
            <p className="m-0 max-w-[640px] text-[17px] sm:text-[19px] text-on-brand">
              Fatwa Dewan Syariah Nasional (DSN-MUI) dan Komisi Fatwa MUI, disusun ulang per bidang industri. Setiap pasal tertaut ke PDF resminya.
            </p>
            <form role="search" action="/cari/" method="get" className="mt-1 max-w-[640px] flex gap-2.5">
              <label htmlFor="cari" className="sr-only">Cari fatwa</label>
              <div className="flex-1 min-w-0 flex items-center gap-2.5 px-4 min-h-14 rounded-xl bg-white text-ink shadow-[0_8px_30px_-12px_rgb(0_0_0/.45)] focus-within:outline-3 focus-within:outline-accent">
                <input id="cari" name="q" type="search" placeholder="Cari: wakalah, denda, nomor 117…"
                  className="flex-1 min-w-0 border-0 outline-none text-[17px] bg-transparent" />
              </div>
              <button type="submit" aria-label="Cari" title="Cari" className="flex-none flex items-center justify-center w-14 min-h-14 rounded-xl bg-accent text-brand cursor-pointer hover:bg-white">
                <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              </button>
            </form>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm text-on-brand">Sering dicari:</span>
              {SERING.map((s) => (
                <Link key={s} href={`/cari/?q=${encodeURIComponent(s)}`} className="px-3.5 py-2 rounded-full bg-white/[.08] border border-white/15 no-underline text-white text-sm hover:border-accent hover:text-accent">{s}</Link>
              ))}
            </div>
            <div className="max-w-[640px] flex gap-3 p-4 rounded-xl bg-white/[.07] border border-white/15 text-[15px] text-on-brand">
              <svg aria-hidden="true" className="flex-none mt-0.5" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFE27A" strokeWidth="2" strokeLinecap="round"><circle cx="12" cy="12" r="9.5" /><path d="M12 11v6M12 7.5v.01" /></svg>
              <p className="m-0">
                <strong className="text-white">Disusun mandiri, bukan situs resmi.</strong>{" "}
                <span className="hidden sm:inline">Kodifikasi ini usulan <a href="https://digitalink.id" target="_blank" rel="noopener noreferrer" className="text-white underline decoration-white/40 hover:decoration-accent">DigitaLink</a>, bukan produk DSN-MUI maupun MUI. Teks diekstrak otomatis dari PDF resmi dan {draft === all.length ? "belum" : "sebagian belum"} diverifikasi manual; rujukan hukum yang sah tetap dokumen resminya.{" "}</span>
                <Link href="/kodifikasi/metodologi/" className="text-accent hover:text-white whitespace-nowrap">Baca metodologi →</Link>
                {" · "}
                <a href="#verifikasi" className="text-accent hover:text-white whitespace-nowrap">Ikut verifikasi ↓</a>
              </p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="Isi situs dalam angka" className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-8 -mt-10">
        <ul className="m-0 p-0 list-none grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-2xl bg-line border border-line shadow-[0_20px_40px_-24px_rgb(1_17_188/.5)]">
          {STAT(stats.total_pasal, stats.per_buku.length, nDsn, nKomisi).map(({ n, label, Ikon, href, cta }) => {
            const isi = (
              <>
                <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-soft text-brand"><Ikon size={22} /></span>
                <span className="mt-3 font-extrabold text-[30px] sm:text-[40px] leading-none tracking-[-0.02em] text-brand"><CountUp value={n} /></span>
                <span className="mt-1.5 text-sm sm:text-[15px] text-muted">{label}</span>
                {cta && <span className="mt-auto pt-3 text-sm font-semibold text-brand group-hover:underline">{cta} <span aria-hidden="true">→</span></span>}
              </>
            );
            return (
              <li key={label} className="bg-white">
                {href ? (
                  <Link href={href} className="group h-full flex flex-col px-4 py-5 sm:px-6 sm:py-6 no-underline hover:bg-brand-soft/40">{isi}</Link>
                ) : (
                  <div className="h-full flex flex-col px-4 py-5 sm:px-6 sm:py-6">{isi}</div>
                )}
              </li>
            );
          })}
        </ul>
      </section>

      <Rak id="kodifikasi" jenis="buku" nada="terang" judul="Kodifikasi per bidang industri" href="/kodifikasi/" linkLabel="Lihat kodifikasi lengkap"
        deskripsi="Satu kitab, 13 Buku, disusun dalam sistem Buku–Bab–Pasal. Pilih bidang untuk mulai membaca.">
        {stats.per_buku.map(([kode, , nBab, jumlahPasal]) => (
          <KartuBuku key={kode} rak buku={kode} n={jumlahPasal} nBab={nBab} maks={maksPasal} />
        ))}
      </Rak>

      <Rak id="industri" jenis="fatwa" nada="putih" judul="Fatwa DSN-MUI per industri" href="/fatwa/?lembaga=DSN" linkLabel="Atau filter per akad"
        deskripsi="Fatwa Dewan Syariah Nasional untuk lembaga keuangan dan bisnis syariah, dikelompokkan per industri.">
        {ind.map((it) => (
          <KartuTopik key={it.id} nada="putih" href={`/industri/${it.id}/`} ikon={it.id} judul={it.nama} sub={it.isi}
            n={per(it.id)} satuan="fatwa" maks={maksInd} />
        ))}
      </Rak>

      <Rak id="tema" jenis="fatwa" nada="gelap" kolomLg="lg:grid-cols-5" judul="Fatwa Komisi Fatwa MUI per tema" href="/fatwa/?lembaga=Komisi%20Fatwa" linkLabel="Semua fatwa Komisi"
        deskripsi="Fatwa Komisi Fatwa MUI tentang ibadah, akidah, sosial, hingga pangan, obat, dan iptek.">
        {tema.map((t) => (
          <KartuTopik key={t.id} nada="gelap" href={`/fatwa/?lembaga=Komisi%20Fatwa&tema=${encodeURIComponent(t.id)}`} ikon={t.id}
            judul={t.nama} n={t.n} satuan="fatwa" maks={tema[0]?.n ?? 1} />
        ))}
      </Rak>

      <section aria-labelledby="terbaru" className="bg-bg">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-3">
            <h2 id="terbaru" className="m-0 flex items-center gap-3 font-serif font-semibold text-[22px] sm:text-[30px] leading-tight"><Ubin jenis="fatwa" />Fatwa terbaru</h2>
            <Link href="/fatwa/" className="hidden sm:inline flex-none font-semibold no-underline hover:underline">Semua fatwa <span aria-hidden="true">→</span></Link>
          </div>
          <ul className="rak m-0 p-0 list-none flex gap-3 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 pb-2 lg:grid lg:grid-cols-3 lg:grid-rows-2 lg:gap-3.5 lg:overflow-visible lg:mx-0 lg:px-0 lg:pb-0">
            {terbaru.map((f, i) => {
              const utama = i === 0;
              const topik = f.lembaga === "DSN" ? f.industri.slice(0, 2).map(namaIndustri) : f.tema ? [f.tema] : [];
              return (
                <li key={f.id} className={`flex-none w-[80%] max-w-[320px] snap-start lg:w-auto lg:max-w-none ${utama ? "lg:row-span-2" : ""}`}>
                  <Link href={`/fatwa/${f.id}/`} className={`group h-full flex flex-col gap-3 p-5 rounded-2xl border no-underline transition-colors ${
                    utama ? "terbaru-utama border-transparent text-white" : "bg-white border-line text-ink hover:border-brand"}`}>
                    <span className="flex flex-wrap items-center gap-2">
                      {utama && <span className="px-2 py-0.5 rounded-full bg-accent text-brand text-[12px] font-bold">Terbaru</span>}
                      <span className={`px-2 py-0.5 rounded text-[12px] font-semibold ${utama ? "bg-white/15 text-white" : f.lembaga === "DSN" ? "bg-brand-soft text-brand" : "bg-review-soft text-review"}`}>{namaLembaga(f.lembaga)}</span>
                      <span className={`font-mono text-[12px] ${utama ? "text-on-brand" : "text-muted"}`}>{f.nomor}</span>
                    </span>
                    <span className={`font-serif font-semibold leading-snug ${utama ? "text-[22px] sm:text-[28px] line-clamp-5" : "text-[17px] line-clamp-3 group-hover:text-brand"}`}>{f.judul}</span>
                    <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px]">
                      {f.tanggal_masehi && <span className={utama ? "text-on-brand" : "text-muted"}>{tgl(f.tanggal_masehi)}</span>}
                      {topik.map((t) => (
                        <span key={t} className={`px-2 py-0.5 rounded-full border ${utama ? "border-white/25 text-white" : "border-line text-ink-2"}`}>{t}</span>
                      ))}
                    </span>
                    {utama && <span className="font-semibold text-accent">Baca fatwa <span aria-hidden="true">→</span></span>}
                  </Link>
                </li>
              );
            })}
          </ul>
          <LinkMobile href="/fatwa/" label="Semua fatwa" />
        </div>
      </section>

      <section id="verifikasi" aria-labelledby="verif" className="bg-white border-t border-line-soft scroll-mt-16">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12 sm:py-16 grid gap-8 lg:grid-cols-[minmax(0,1fr)_420px] lg:gap-12">
          <div className="flex flex-col gap-5">
            <p className="m-0 text-sm font-semibold uppercase tracking-[0.06em] text-ok">Terbuka untuk kolaborasi</p>
            <h2 id="verif" className="m-0 font-serif font-extrabold text-[28px] sm:text-[38px] leading-[1.15] tracking-[-0.02em] text-balance">
              Bantu verifikasi, supaya fatwa ini aman dikutip.
            </h2>
            <p className="m-0 max-w-[600px] text-[17px] text-muted">
              Teks diekstrak mesin dari PDF resmi. Setiap fatwa perlu dicocokkan manusia sebelum layak dikutip, dan nama pemeriksanya tercatat di halaman fatwa.
            </p>

            <div className="flex flex-col gap-2.5 max-w-[600px]">
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-semibold">Progres verifikasi</span>
                <span className="text-muted"><strong className="text-ink">{nVerif + nTinjau}</strong> dari {all.length} fatwa sudah diperiksa</span>
              </div>
              <div className="flex h-3 rounded-full overflow-hidden bg-draft-soft" role="img"
                aria-label={`${nVerif} terverifikasi, ${nTinjau} ditinjau, ${draft} draft otomatis`}>
                <span className="bg-ok" style={{ width: `${(nVerif / all.length) * 100}%` }} />
                <span className="bg-brand" style={{ width: `${(nTinjau / all.length) * 100}%` }} />
              </div>
              <ul className="m-0 p-0 list-none flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-muted">
                <li className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-draft-soft border border-draft/40" />Draft otomatis · {draft}</li>
                <li className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-brand" />Ditinjau 1 orang · {nTinjau}</li>
                <li className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-ok" />Terverifikasi 2 orang · {nVerif}</li>
              </ul>
            </div>

            <ol className="m-0 p-0 list-none grid gap-2.5 sm:gap-3 sm:grid-cols-3">
              {[
                ["Pilih fatwa", "Mulai dari yang masih berstatus draft otomatis."],
                ["Cocokkan", "Bandingkan teks dengan PDF resminya (tombol Buka PDF resmi)."],
                ["Kirim", "Klik Konfirmasi sudah cocok, atau Laporkan koreksi bila ada yang keliru."],
              ].map(([j, t], i) => (
                <li key={j} className="flex gap-3 sm:flex-col sm:gap-1.5 p-3.5 sm:p-4 rounded-xl bg-bg">
                  <span className="flex-none flex items-center justify-center w-7 h-7 rounded-full bg-brand text-white text-sm font-bold">{i + 1}</span>
                  <span className="flex flex-col gap-0.5">
                    <strong className="text-[15px]">{j}</strong>
                    <span className="text-sm text-muted leading-snug">{t}</span>
                  </span>
                </li>
              ))}
            </ol>
            <Link href="/fatwa/?verifikasi=draft" className="self-start flex items-center gap-2 min-h-12 px-5 rounded-xl bg-brand text-white font-semibold no-underline hover:bg-brand-dark hover:text-white">
              Mulai verifikasi <span aria-hidden="true">→</span>
            </Link>
          </div>

          <aside aria-labelledby="ajakan-mhs" className="ajakan-mhs self-start flex flex-col gap-4 p-6 sm:p-7 rounded-2xl text-white">
            <span className="self-start flex items-center justify-center w-12 h-12 rounded-xl bg-white/15 text-accent">
              <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22 9 12 4 2 9l10 5 10-5Z" /><path d="M6 11v5c3.5 2.5 8.5 2.5 12 0v-5" /><path d="M22 9v6" /></svg>
            </span>
            <h3 id="ajakan-mhs" className="m-0 text-[22px] font-bold leading-snug">Rekan mahasiswa S2 Ekonomi Syariah – PTIQ</h3>
            <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[14px] text-on-brand">
              <dt className="text-white/60">Kelas</dt><dd className="m-0 text-white">ESY 1B, angkatan 2026/2027</dd>
              <dt className="text-white/60">Mata kuliah</dt><dd className="m-0 text-white">Mikroekonomi dan Makroekonomi Islam</dd>
              <dt className="text-white/60">Dosen</dt>
              <dd className="m-0"><a href="https://pascasarjana-ptiq.ac.id/dosen/65-assoc-prof-patria-yunita-msi-phd-acsi-cimm" target="_blank" rel="noopener noreferrer" className="text-white underline decoration-white/40 hover:decoration-accent">Assoc. Prof. Patria Yunita</a></dd>
              <dt className="text-white/60">Tugas</dt><dd className="m-0 text-white">Bahan UAS: menyusun kodifikasi fatwa MUI sesuai bidang industri</dd>
            </dl>
            <p className="m-0 text-on-brand">Usulan kodifikasi Anda bisa dikirim ke sini, dan nama Anda akan tercatat sebagai kontributor.</p>
            <KirimKontribusi className="flex items-center justify-center gap-2 min-h-12 px-5 rounded-xl bg-accent text-brand font-bold cursor-pointer hover:bg-white">
              Kirim tugas / kontribusi
            </KirimKontribusi>
            <Link href="/tentang/#kontribusi" className="text-accent hover:text-white text-sm font-semibold">Cara berkontribusi lainnya →</Link>
            <p className="m-0 pt-3 border-t border-white/15 text-[12px] text-on-brand">Situs ini bukan situs resmi Institut PTIQ Jakarta.</p>
          </aside>
        </div>
      </section>
    </main>
  );
}
