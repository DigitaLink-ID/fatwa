import Link from "../../components/Link";
import type { Metadata } from "next";
import { IkonBuku, IkonFatwa, IkonPasal } from "../../components/Ikon";
import KartuBuku from "../../components/KartuBuku";
import { allFatwa } from "../../lib/data";
import { kodifikasiTree, susunStats, BUKU_URUTAN } from "../../lib/kodifikasi";

export const metadata: Metadata = {
  title: "Kodifikasi",
  description: "Norma dari fatwa DSN-MUI & Komisi Fatwa MUI disusun ulang jadi satu kitab Buku–Bab–Pasal per bidang industri. Bukan dokumen hukum resmi.",
};

export default function Kodifikasi() {
  const stats = susunStats();
  const all = allFatwa();
  const nDsn = all.filter((f) => f.lembaga === "DSN").length;
  const nKomisi = all.length - nDsn;
  const tree = kodifikasiTree();
  const bukuList = BUKU_URUTAN.filter((b) => tree[b]).map((b) => ({
    buku: b,
    nBab: Object.keys(tree[b].bagian).length,
    n: Object.values(tree[b].bagian).reduce((s, l) => s + l.length, 0),
  }));
  const maks = Math.max(...bukuList.map((b) => b.n));

  const statKecil = (ikon: React.ReactNode, n: number, label: string) => (
    <div className="flex flex-col gap-2.5">
      <span aria-hidden="true" className="w-9 h-9 rounded-[9px] bg-white/[.14] text-white flex items-center justify-center">{ikon}</span>
      <div className="flex flex-col gap-1">
        <span className="text-[24px] sm:text-[28px] font-extrabold leading-none">{n.toLocaleString("id-ID")}</span>
        <span className="text-[13px] leading-snug text-on-brand">{label}</span>
      </div>
    </div>
  );

  return (
    <>
      <section className="hero-bg text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-7 pb-10 sm:pt-10 sm:pb-14 flex flex-wrap gap-8 lg:gap-14 items-start">
          <div className="flex-[999_1_520px] min-w-0 flex flex-col gap-4 sm:gap-[18px]">
            <nav aria-label="Remah roti" className="text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
              <Link href="/" className="text-on-brand hover:text-accent">Beranda</Link>
              <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
              <span className="text-white">Kodifikasi</span>
            </nav>
            <p className="m-0 text-[13px] sm:text-sm font-bold uppercase tracking-[0.06em] text-accent">Kodifikasi per bidang industri</p>
            <h1 className="m-0 text-[36px] sm:text-[54px] leading-[1.08] font-extrabold tracking-[-0.03em] max-w-[720px] text-balance">
              Satu <span className="text-accent">kitab</span>, dibaca per bidang <span className="text-accent">industri</span>.
            </h1>
            <p className="m-0 text-base sm:text-lg leading-relaxed text-on-brand max-w-[620px]">
              Norma dari {nDsn} fatwa DSN-MUI dan sebagian fatwa Komisi Fatwa MUI, disusun ulang jadi {bukuList.length} Buku. Mulai dari norma umum, lalu buka buku sesuai industri Anda.
            </p>
            <div role="note" className="max-w-[640px] mt-1.5 flex gap-3 items-start rounded-xl bg-white/[.08] border border-white/20 px-4 sm:px-[18px] py-3.5 text-sm leading-relaxed text-on-brand">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFE27A" strokeWidth="2" strokeLinecap="round" className="flex-none mt-0.5"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
              <p className="m-0"><strong className="text-white">Bukan dokumen hukum resmi.</strong><span className="hidden sm:inline"> Setiap pasal menunjuk fatwa aslinya;</span> Rujukan yang sah tetap PDF resmi DSN-MUI/MUI.{" "}
                <Link href="/kodifikasi/metodologi/" className="text-accent font-semibold hover:text-white">Metodologi<span className="hidden sm:inline"> &amp; keterbatasan</span> →</Link></p>
            </div>
          </div>

          <aside aria-label="Ringkasan kodifikasi" className="flex-[1_1_340px] rounded-[20px] bg-white/[.08] border border-white/20 p-5 sm:p-7 flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <span aria-hidden="true" className="flex-none w-14 h-14 rounded-[14px] bg-accent text-brand-dark flex items-center justify-center"><IkonPasal size={28} /></span>
              <div className="flex flex-col gap-1.5">
                <span className="text-[44px] sm:text-[52px] font-extrabold leading-none tracking-[-0.02em] text-accent">{stats.total_pasal.toLocaleString("id-ID")}</span>
                <span className="text-sm text-on-brand">Pasal terkodifikasi</span>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3.5 pt-5 border-t border-white/[.18]">
              {statKecil(<IkonBuku size={18} />, bukuList.length, "Buku")}
              {statKecil(<IkonFatwa size={18} />, nDsn, "Fatwa DSN-MUI")}
              {statKecil(<IkonFatwa size={18} />, nKomisi, "Fatwa Komisi Fatwa MUI")}
            </div>
            <div className="flex flex-col gap-3 pt-[18px] border-t border-white/[.18] text-sm font-semibold">
              <Link href="/kodifikasi/metodologi/" className="flex justify-between text-accent hover:text-white">Metodologi &amp; keterbatasan <span aria-hidden="true">→</span></Link>
              <Link href="/kodifikasi/pemetaan/" className="flex justify-between text-accent hover:text-white">Pemetaan isi fatwa <span aria-hidden="true">→</span></Link>
            </div>
          </aside>
        </div>
      </section>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-7 sm:pt-8 pb-16 flex flex-col gap-5 sm:gap-6">
        <h2 className="sr-only">Semua buku</h2>
        <form role="search" action="/cari/" className="flex gap-2.5 p-3 bg-white border border-line rounded-2xl">
          <div className="flex-1 min-w-0 flex items-center gap-2.5 h-12 px-3.5 bg-bg border border-line rounded-xl focus-within:border-brand">
            <label htmlFor="q-kodifikasi" className="flex text-muted">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.5-4.5" /></svg>
              <span className="sr-only">Cari teks pasal</span>
            </label>
            <input id="q-kodifikasi" name="q" type="search" placeholder="Cari teks pasal, akad, atau nomor fatwa…"
              className="flex-1 min-w-0 border-0 outline-0 bg-transparent text-[15px] text-ink" />
          </div>
          <button type="submit" className="flex-none h-12 px-5 rounded-xl bg-brand text-white text-sm font-bold cursor-pointer hover:bg-brand-dark">Cari</button>
        </form>

        <ul className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-3 sm:gap-5">
          {bukuList.map(({ buku, n, nBab }) => <KartuBuku key={buku} buku={buku} n={n} nBab={nBab} maks={maks} />)}
        </ul>
      </main>
    </>
  );
}
