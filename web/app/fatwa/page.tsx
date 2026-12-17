import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "../../components/Link";
import FatwaList from "../../components/FatwaList";
import KartuFatwa from "../../components/KartuFatwa";
import { IkonFatwa } from "../../components/Ikon";
// Sama dengan PER_HALAMAN di Pagination.tsx (modul klien; konstanta-nya tidak bisa diimpor ke server).
const PER_HALAMAN = 20;
import { akad, indexRows, industri, temaKomisi } from "../../lib/data";
import { SITE } from "../../lib/site";

export const metadata: Metadata = {
  title: "Daftar fatwa",
  description: "Daftar fatwa ekonomi syariah DSN-MUI dan fatwa Komisi Fatwa MUI: saring per lembaga, industri, akad, tema, tahun, dan status, dengan tautan ke PDF resmi. Bukan situs resmi MUI.",
  ...(SITE ? { alternates: { canonical: "/fatwa/" } } : {}),
};

export default function Daftar() {
  const rows = indexRows();
  const ind = industri();
  const ak = akad();
  const nDsn = rows.filter((r) => r.lembaga === "DSN").length;
  const nKomisi = rows.length - nDsn;
  const nVerif = (v: string) => rows.filter((r) => r.verifikasi === v).length;
  const [nDraft, nTinjau, nOk] = [nVerif("draft"), nVerif("ditinjau"), nVerif("terverifikasi")];
  const pct = (n: number) => `${(n / rows.length) * 100}%`;
  const mapInd = Object.fromEntries(ind.map((t) => [t.id, t.nama]));
  const mapAkad = Object.fromEntries(ak.map((t) => [t.id, t.nama]));

  const stat = (n: number, label: string) => (
    <div className="flex flex-col gap-1.5 sm:gap-2.5 p-3.5 sm:p-[18px] rounded-[14px] sm:rounded-2xl bg-white text-ink border border-line sm:border-0 sm:shadow-[0_14px_30px_rgba(8,10,90,0.22)]">
      <div className="flex items-center gap-2.5 sm:gap-3">
        <span aria-hidden="true" className="flex-none w-8 h-8 sm:w-11 sm:h-11 rounded-[9px] sm:rounded-[11px] bg-brand text-white flex items-center justify-center"><IkonFatwa size={18} /></span>
        <span className="text-2xl sm:text-4xl font-extrabold leading-none tracking-[-0.02em] text-brand">{n}</span>
      </div>
      <span className="text-[13px] sm:text-sm font-semibold text-ink-2">{label}</span>
    </div>
  );

  return (
    <>
      <section className="hero-bg text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 pb-6 sm:pt-8 sm:pb-11 flex flex-wrap gap-6 sm:gap-x-12 sm:gap-y-8 items-start">
          <div className="flex-[999_1_520px] min-w-0 flex flex-col gap-3.5 sm:gap-4">
            <nav aria-label="Remah roti" className="hidden sm:block text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
              <Link href="/" className="text-on-brand hover:text-accent">Beranda</Link>
              <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
              <span className="text-white">Daftar fatwa</span>
            </nav>
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="flex-none flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-accent"><IkonFatwa size={26} /></span>
              <div className="min-w-0 flex flex-col gap-1.5">
                <p className="m-0 text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] text-accent">DSN-MUI &amp; Komisi Fatwa MUI</p>
                <h1 className="m-0 text-[32px] sm:text-[52px] leading-[1.05] font-extrabold tracking-[-0.03em]">Daftar <span className="text-accent">Fatwa</span></h1>
              </div>
            </div>
            <p className="m-0 text-[15px] sm:text-[17px] leading-relaxed text-on-brand max-w-[600px]">
              <span className="sm:hidden">Saring per lembaga, industri, akad, tema, tahun, dan status.</span>
              <span className="hidden sm:inline">Cari dan saring fatwa berdasarkan lembaga, industri, akad, tema, tahun, dan status. Filter tersimpan di alamat halaman, jadi bisa dibagikan.</span>
            </p>
            <div role="note" className="max-w-[600px] mt-1 flex gap-3 items-start rounded-xl bg-white/[.08] border border-white/20 px-3.5 sm:px-[18px] py-3 sm:py-3.5 text-[13px] sm:text-sm leading-relaxed text-on-brand">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFE27A" strokeWidth="2" strokeLinecap="round" className="flex-none mt-0.5"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
              <p className="m-0"><strong className="text-white">Bukan dokumen hukum resmi.</strong><span className="hidden sm:inline"> Teks diekstrak mesin dari PDF resmi;</span> Cocokkan dengan PDF resmi sebelum mengutip.{" "}
                <Link href="/kodifikasi/metodologi/" className="text-accent font-semibold hover:text-white">Metodologi →</Link></p>
            </div>
          </div>

          {/* Desktop: ringkasan di hero. Mobile: kartu yang sama tampil di bawah hero (lihat main). */}
          <aside aria-label="Ringkasan fatwa" className="hidden sm:flex flex-[1_1_340px] flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">{stat(nDsn, "Fatwa DSN-MUI")}{stat(nKomisi, "Fatwa Komisi Fatwa MUI")}</div>
            <div className="flex flex-col gap-3 p-[18px] rounded-2xl bg-white text-ink shadow-[0_14px_30px_rgba(8,10,90,0.22)]">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-sm font-bold">Progres verifikasi</span>
                <span className="text-[13px] text-muted"><strong className="text-ink">{nTinjau + nOk}</strong> dari {rows.length} diperiksa</span>
              </div>
              <div aria-hidden="true" className="flex h-2 rounded-full overflow-hidden bg-[#FFE3A3]">
                <div style={{ width: pct(nOk) }} className="bg-ok" /><div style={{ width: pct(nTinjau) }} className="bg-brand" /><div style={{ width: pct(nDraft) }} className="bg-[#F5B83D]" />
              </div>
              <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 text-xs text-muted">
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-[#F5B83D]" />Draft otomatis {nDraft}</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-brand" />Ditinjau {nTinjau}</span>
                <span className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-ok" />Terverifikasi {nOk}</span>
              </div>
              <Link href="/#verifikasi" className="flex justify-between pt-3 border-t border-line-soft text-sm font-bold no-underline">Bantu verifikasi <span aria-hidden="true">→</span></Link>
            </div>
          </aside>
        </div>
      </section>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-4 sm:pt-7 pb-16 flex flex-col gap-3" data-pagefind-ignore="all">
        <div className="sm:hidden flex flex-col gap-2.5">
          <div className="grid grid-cols-2 gap-2.5">{stat(nDsn, "Fatwa DSN-MUI")}{stat(nKomisi, "Komisi Fatwa MUI")}</div>
          <Link href="/#verifikasi" className="flex flex-col gap-2.5 p-3.5 rounded-[14px] bg-white border border-line text-ink no-underline">
            <span className="flex items-baseline justify-between"><span className="text-[13px] font-bold">Progres verifikasi</span><span className="text-xs text-muted"><strong className="text-ink">{nTinjau + nOk}</strong>/{rows.length} diperiksa</span></span>
            <span aria-hidden="true" className="flex h-1.5 rounded-full overflow-hidden bg-[#F5B83D]"><span style={{ width: pct(nOk) }} className="bg-ok" /><span style={{ width: pct(nTinjau) }} className="bg-brand" /></span>
            <span className="text-[13px] font-bold text-brand">Bantu verifikasi →</span>
          </Link>
        </div>

        <Suspense fallback={
          // HTML statis (tanpa JS / mesin pencari): 20 fatwa terbaru + tautan halaman berikut.
          <div className="flex flex-wrap gap-6 items-start">
            <div aria-hidden="true" className="hidden lg:block flex-[1_1_250px] max-w-[290px]" />
            <section aria-label="Hasil" className="flex-[999_1_620px] min-w-0 flex flex-col gap-3.5">
              <p className="m-0 text-sm text-muted"><strong className="text-ink">{rows.length}</strong> fatwa · terbaru</p>
              <ul className="list-none m-0 p-0 flex flex-col gap-3 sm:gap-3.5">
                {rows.slice(0, PER_HALAMAN).map((f) => <KartuFatwa key={f.id} f={f} namaIndustri={mapInd} namaAkad={mapAkad} />)}
              </ul>
              <a href="?hal=2" className="self-center inline-flex items-center h-11 px-4 rounded-[10px] bg-brand text-white text-sm font-semibold no-underline">Halaman berikutnya ›</a>
            </section>
          </div>
        }>
          <FatwaList rows={rows} industri={ind} akad={ak} tema={temaKomisi()} />
        </Suspense>
      </main>
    </>
  );
}
