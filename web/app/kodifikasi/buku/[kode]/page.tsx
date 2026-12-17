import Link from "../../../../components/Link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { IkonPasal } from "../../../../components/Ikon";
import BackToTop from "../../../../components/BackToTop";
import BukuDetail, { AksiBuku, type BabRingkas } from "../../../../components/BukuDetail";
import { REPO } from "../../../../lib/data";
import { cariBuku, BUKU_JUDUL, BUKU_URUTAN, slugBagian, type FlatPasal } from "../../../../lib/kodifikasi";

export const dynamicParams = false;
export function generateStaticParams() {
  return BUKU_URUTAN.map((b) => ({ kode: b.toLowerCase() }));
}

const JENIS_BUKU = (b: string) =>
  b === "I" ? "Ketentuan umum" : b === "XII" || b === "XIII" ? "Ketentuan khusus" : "Penerapan per industri";

export async function generateMetadata({ params }: { params: Promise<{ kode: string }> }): Promise<Metadata> {
  const hasil = cariBuku((await params).kode);
  if (!hasil) return {};
  const n = Object.values(hasil.data.bagian).reduce((s, l) => s + l.length, 0);
  return {
    title: `Buku ${hasil.buku} — ${BUKU_JUDUL[hasil.buku]}`,
    description: `Kodifikasi fatwa MUI bidang ${BUKU_JUDUL[hasil.buku]}: ${n} pasal dalam ${Object.keys(hasil.data.bagian).length} Bab, tiap pasal tertaut ke fatwa sumbernya.`,
  };
}

/**
 * Detail Buku: hero + accordion per Bab. Bab pertama (10 pasal awal) dirender di server supaya
 * halaman langsung berisi dan terindeks; isi lengkap tiap Bab tetap ada sebagai halaman statis
 * per Bab (kodifikasi/buku/[kode]/[bagian]) yang di-crawl Pagefind.
 */
export default async function BukuIndeks({ params }: { params: Promise<{ kode: string }> }) {
  const hasil = cariBuku((await params).kode);
  if (!hasil) notFound();
  const { buku, data } = hasil;
  const judul = BUKU_JUDUL[buku];

  const babList: BabRingkas[] = Object.entries(data.bagian).map(([nama, list]) => {
    const m = nama.match(/^Bab\s+([IVXLC]+)\s+—\s+(.+)$/);
    return { nama, no: m?.[1] ?? "", judul: m?.[2] ?? nama, slug: slugBagian(nama), n: list.length };
  });
  const totalPasal = babList.reduce((s, b) => s + b.n, 0);
  const [bab0, list0] = Object.entries(data.bagian)[0];
  const awal: FlatPasal[] = list0.slice(0, 10).map((p) => ({ ...p, buku, bukuJudul: data.judul, bagian: bab0 }));

  const i = BUKU_URUTAN.indexOf(buku as (typeof BUKU_URUTAN)[number]);
  const sebelum = BUKU_URUTAN[i - 1];
  const sesudah = BUKU_URUTAN[i + 1];

  const stat = (ikon: React.ReactNode, n: number, label: string) => (
    <div className="bg-white text-ink rounded-2xl p-4 sm:p-[18px] flex flex-col gap-2.5 shadow-[0_14px_30px_rgba(8,10,90,0.22)]">
      <div className="flex items-center gap-3">
        <span aria-hidden="true" className="flex-none w-10 h-10 sm:w-11 sm:h-11 rounded-[11px] bg-brand text-white flex items-center justify-center">{ikon}</span>
        <span className="text-[30px] sm:text-[36px] font-extrabold leading-none tracking-[-0.02em] text-brand">{n.toLocaleString("id-ID")}</span>
      </div>
      <span className="text-sm font-semibold text-ink-2">{label}</span>
    </div>
  );

  return (
    <>
      {/* overflow terlihat + di atas konten: menu "Unduh" boleh menjulur keluar hero */}
      <section className="hero-bg !overflow-visible z-10 text-white">
        <div className="max-w-[1080px] mx-auto px-4 sm:px-8 pt-6 pb-9 sm:pt-7 sm:pb-10 flex flex-col gap-5 sm:gap-6">
          <nav aria-label="Remah roti" className="text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
            <Link href="/" className="text-on-brand hover:text-accent">Beranda</Link>
            <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
            <Link href="/kodifikasi/" className="text-on-brand hover:text-accent">Kodifikasi</Link>
            <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
            <span className="text-white">Buku {buku}</span>
          </nav>
          <div className="flex flex-wrap items-start gap-7 lg:gap-10">
            <div className="flex-[999_1_460px] min-w-0 flex flex-col gap-5">
              <div className="flex items-center gap-4">
                <span aria-hidden="true" className="flex-none w-14 h-14 sm:w-[68px] sm:h-[68px] rounded-2xl bg-white/[.12] border border-white/30 text-accent text-xl sm:text-[26px] font-extrabold flex items-center justify-center">{buku}</span>
                <div className="flex flex-col gap-1.5 min-w-0">
                  <p className="m-0 text-[13px] font-bold uppercase tracking-[0.06em] text-accent">Buku {buku} · {JENIS_BUKU(buku)}</p>
                  <h1 className="m-0 text-[32px] sm:text-[48px] leading-[1.05] font-extrabold tracking-[-0.03em] text-balance">{judul}</h1>
                </div>
              </div>
              <div role="note" className="max-w-[600px] flex gap-3 items-start rounded-xl bg-white/[.08] border border-white/20 px-4 py-3.5 text-sm leading-relaxed text-on-brand">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFE27A" strokeWidth="2" strokeLinecap="round" className="flex-none mt-0.5"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
                <p className="m-0"><strong className="text-white">Bukan dokumen hukum resmi.</strong><span className="hidden sm:inline"> Setiap pasal menunjuk fatwa aslinya;</span> Rujukan yang sah tetap PDF resmi DSN-MUI/MUI.{" "}
                  <Link href="/kodifikasi/metodologi/" className="text-accent font-semibold hover:text-white">Metodologi →</Link></p>
              </div>
            </div>
            <div className="flex-[1_1_300px] flex flex-col gap-3">
              <div className="grid grid-cols-2 gap-3">
                {stat(<IkonPasal size={20} />, totalPasal, "Pasal")}
                {stat(<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 12h16M4 18h10" /></svg>, babList.length, "Bab")}
              </div>
              <AksiBuku buku={buku} />
            </div>
          </div>
        </div>
      </section>

      <main className="max-w-[1080px] mx-auto px-4 sm:px-8 pt-7 pb-16 flex flex-col gap-5" data-pagefind-ignore="all">
        <BukuDetail buku={buku} judul={judul} babList={babList} awal={awal} repo={REPO} />

        <nav aria-label="Buku lain" className="grid grid-cols-2 gap-3 mt-4 print:hidden">
          {sebelum ? (
            <Link href={`/kodifikasi/buku/${sebelum.toLowerCase()}/`} className="flex flex-col gap-1 px-4 sm:px-5 py-4 bg-white border border-line rounded-2xl text-ink no-underline hover:border-brand">
              <span className="text-[13px] text-muted">← Buku sebelumnya</span>
              <span className="text-[15px] sm:text-[17px] font-bold"><span className="text-brand">{sebelum}</span> · {BUKU_JUDUL[sebelum]}</span>
            </Link>
          ) : <span />}
          {sesudah && (
            <Link href={`/kodifikasi/buku/${sesudah.toLowerCase()}/`} className="flex flex-col items-end text-right gap-1 px-4 sm:px-5 py-4 bg-white border border-line rounded-2xl text-ink no-underline hover:border-brand">
              <span className="text-[13px] text-muted">Buku berikutnya →</span>
              <span className="text-[15px] sm:text-[17px] font-bold"><span className="text-brand">{sesudah}</span> · {BUKU_JUDUL[sesudah]}</span>
            </Link>
          )}
        </nav>
        <Link href="/kodifikasi/" className="self-center inline-flex items-center gap-2 h-11 px-5 rounded-xl border border-line bg-white text-sm font-semibold text-ink no-underline hover:border-brand hover:text-brand print:hidden">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></svg>
          Daftar semua Buku
        </Link>
        <BackToTop />
      </main>
    </>
  );
}
