import Selengkapnya from "./Selengkapnya";
import Link from "./Link";
import { IkonPasal } from "./Ikon";
import type { Metadata } from "next";
import { IKON_BUKU } from "./IkonTopik";
import PageHero, { ChipHero } from "./PageHero";
import BackToTop from "./BackToTop";
import { LaporkanKoreksiProvider } from "./LaporkanKoreksi";
import SaringBab, { TombolKoreksi } from "./SaringBab";
import { rapikanSitasi } from "./sitasi";
import { notFound } from "next/navigation";
import { cariBagian, BUKU_JUDUL, BUKU_URUTAN, kodifikasiTree, slugBagian, PER_HAL_BAB, urlBab } from "../lib/kodifikasi";

const pecahBab = (nama: string) => {
  const m = nama.match(/^Bab\s+([IVXLC]+)\s+—\s+(.+)$/);
  return { no: m?.[1] ?? "", judul: m?.[2] ?? nama };
};

const FLAG: Record<string, string> = {
  "sub-butir-dipisah-otomatis": "Sub-butir dipisah otomatis oleh mesin, belum dicek manusia.",
  "kemungkinan-bertingkat-dua-cek-manual": "Kemungkinan bertingkat dua; perlu dicek manual.",
  "penanda-sub-butir-mungkin-hilang": "Penanda sub-butir mungkin hilang saat ekstraksi.",
};

export function paramsBab(halaman: boolean) {
  const tree = kodifikasiTree();
  return BUKU_URUTAN.filter((b) => tree[b]).flatMap((b) =>
    Object.entries(tree[b].bagian).flatMap(([bagian, list]) => {
      const n = Math.ceil(list.length / PER_HAL_BAB);
      const base = { kode: b.toLowerCase(), bagian: slugBagian(bagian) };
      return halaman ? Array.from({ length: n - 1 }, (_, i) => ({ ...base, hal: String(i + 2) })) : [base];
    }),
  );
}

export function metaBab(kode: string, bagianSlug: string, hal: number): Metadata {
  const hasil = cariBagian(kode, bagianSlug);
  if (!hasil) return {};
  const nHal = Math.ceil(hasil.list.length / PER_HAL_BAB);
  const keHal = nHal > 1 ? ` (halaman ${hal} dari ${nHal})` : "";
  return {
    title: `${hasil.bagian}${keHal} — Buku ${hasil.buku} ${BUKU_JUDUL[hasil.buku]}`,
    description: `${hasil.list.length} pasal kodifikasi fatwa MUI tentang ${pecahBab(hasil.bagian).judul} (Buku ${hasil.buku} ${BUKU_JUDUL[hasil.buku]})${keHal}, tiap pasal tertaut ke fatwa sumbernya.`,
  };
}

/**
 * Isi lengkap satu Bab dalam satu halaman statis: ini yang di-crawl Pagefind dan mesin pencari,
 * dan yang dicetak utuh. Tampilan disamakan dengan Detail Buku; batas tampil, cari, dan filter
 * "perlu dicek" dikerjakan SaringBab di sisi klien tanpa mengirim ulang data pasal.
 */
export default function HalamanBab({ kode, bagianSlug, hal }: { kode: string; bagianSlug: string; hal: number }) {
  const hasil = cariBagian(kode, bagianSlug);
  if (!hasil) notFound();
  const { buku, bagian, list: semua } = hasil;
  const nHal = Math.ceil(semua.length / PER_HAL_BAB);
  if (hal < 1 || hal > nHal) notFound();
  const mulai = (hal - 1) * PER_HAL_BAB;
  const list = semua.slice(mulai, mulai + PER_HAL_BAB);
  const { no, judul } = pecahBab(bagian);
  const lokasi = `Buku ${buku} ${BUKU_JUDUL[buku]} › Bab ${no} ${judul}`;
  const nCek = list.filter((p) => p.flags.length > 0).length;
  const nCekBab = semua.filter((p) => p.flags.length > 0).length;
  const urlBuku = `/kodifikasi/buku/${buku.toLowerCase()}/`;

  const semuaBab = Object.keys(kodifikasiTree()[buku].bagian);
  const i = semuaBab.indexOf(bagian);
  const sebelum = semuaBab[i - 1];
  const sesudah = semuaBab[i + 1];
  const kartuNav = (nama: string, arah: "sebelum" | "sesudah") => {
    const b = pecahBab(nama);
    return (
      <Link href={urlBab(buku, slugBagian(nama))}
        className={`flex flex-col gap-1 px-4 sm:px-5 py-4 bg-white border border-line rounded-2xl text-ink no-underline hover:border-brand ${arah === "sesudah" ? "items-end text-right" : ""}`}>
        <span className="text-[13px] text-muted">{arah === "sebelum" ? "← Bab sebelumnya" : "Bab berikutnya →"}</span>
        <span className="text-[15px] sm:text-[17px] font-bold leading-snug"><span className="text-brand">{b.no}</span> · {b.judul}</span>
      </Link>
    );
  };

  return (
    <>
      <PageHero lebar="max-w-[1080px]" remah={[["Beranda", "/"], ["Kodifikasi", "/kodifikasi/"], [`Buku ${buku}`, urlBuku], nHal > 1 ? [`Bab ${no}`, urlBab(buku, bagianSlug)] : [`Bab ${no}`], ...(nHal > 1 ? [[`Halaman ${hal}`] as [string]] : [])]}
        ikon={{ topik: IKON_BUKU[buku] }} eyebrow={`Buku ${buku} ${BUKU_JUDUL[buku]} · Bab ${no}`} judul={judul} h1Props={{ "data-pagefind-meta": "title" }}>
        <div className="flex flex-wrap gap-2">
          <ChipHero><IkonPasal size={16} /> {semua.length.toLocaleString("id-ID")} pasal</ChipHero>
          {nHal > 1 && <ChipHero>Halaman {hal} dari {nHal}</ChipHero>}
          {nCekBab > 0 && <ChipHero>{nCekBab} perlu dicek</ChipHero>}
          <ChipHero href={urlBuku}>← Daftar Bab Buku {buku}</ChipHero>
        </div>
      </PageHero>

      <main className="max-w-[1080px] mx-auto px-4 sm:px-8 pt-7 pb-16 flex flex-col gap-5"
        data-pagefind-meta={`buku:Buku ${buku} — ${BUKU_JUDUL[buku]}`}>
        <LaporkanKoreksiProvider>
          <div data-pagefind-body>
            <SaringBab total={list.length} nCek={nCek} judul={nHal > 1 ? `halaman ini` : `Bab ${no}`} lokasi={lokasi} mulai={mulai} totalBab={semua.length}>
              {list.map((p) => {
                const flagTeks = p.flags.map((f) => FLAG[f] ?? f).join(" ");
                return (
                  <li key={p.pasal} data-cek={p.flags.length > 0 ? "1" : undefined} className="pasal-li">
                    <div className="pasal-kiri">
                      <h3 id={`pasal-${p.pasal}`} className="pasal-no"><a href={`#pasal-${p.pasal}`} className="text-brand no-underline hover:underline">§ {p.pasal}</a></h3>
                      <div data-pagefind-ignore="all"><TombolKoreksi pasal={p.pasal} /></div>
                    </div>
                    <div className="pasal-isi">
                      {p.flags.length > 0 && <span title={flagTeks} data-pagefind-ignore="all" className="pasal-cek">Perlu dicek</span>}
                      <div className="pasal-badan">
                        <p data-teks className="pasal-teks">{p.teks}</p>
                        {p.ayat.length > 0 && <ol className="pasal-ayat">{p.ayat.map((a) => <li key={a.no}><b>({a.no})</b><span>{a.teks}</span></li>)}</ol>}
                      </div>
                      <Selengkapnya />
                      <div className="flex flex-wrap items-center gap-1.5">
                        {p.sumber.map((s, k) => <Link key={k} href={`/fatwa/${s.fatwa_id}/`} className="pasal-cite">{rapikanSitasi(s.sitasi)}</Link>)}
                      </div>
                    </div>
                  </li>
                );
              })}
            </SaringBab>
          </div>
        </LaporkanKoreksiProvider>

        {nHal > 1 && (
          <nav aria-label={`Halaman Bab ${no}`} className="flex flex-col items-center gap-3 print:hidden" data-pagefind-ignore="all">
            <ul className="list-none m-0 p-0 flex flex-wrap justify-center gap-2">
              {hal > 1 && <li><Link href={urlBab(buku, bagianSlug, hal - 1)} className="inline-flex items-center h-11 px-4 rounded-xl border border-line bg-white text-sm font-semibold text-ink no-underline hover:border-brand hover:text-brand">‹ Sebelumnya</Link></li>}
              {Array.from({ length: nHal }, (_, i) => i + 1).map((h) => (
                <li key={h}>
                  <Link href={urlBab(buku, bagianSlug, h)} aria-current={h === hal ? "page" : undefined}
                    className={`inline-flex items-center justify-center w-11 h-11 rounded-xl border text-sm font-bold no-underline ${h === hal ? "bg-brand border-brand text-white" : "bg-white border-line text-ink hover:border-brand hover:text-brand"}`}>{h}</Link>
                </li>
              ))}
              {hal < nHal && <li><Link href={urlBab(buku, bagianSlug, hal + 1)} className="inline-flex items-center h-11 px-4 rounded-xl bg-brand text-white text-sm font-bold no-underline hover:bg-brand-dark">Berikutnya ›</Link></li>}
            </ul>
            <p className="m-0 text-sm text-muted">Pasal {(mulai + 1).toLocaleString("id-ID")}–{(mulai + list.length).toLocaleString("id-ID")} dari {semua.length.toLocaleString("id-ID")} · cari di seluruh Bab lewat <Link href={urlBuku}>halaman Buku {buku}</Link></p>
          </nav>
        )}

        <nav aria-label="Bab lain" className="grid grid-cols-2 gap-3 mt-4 print:hidden" data-pagefind-ignore="all">
          {sebelum ? kartuNav(sebelum, "sebelum") : <span />}
          {sesudah ? kartuNav(sesudah, "sesudah") : (
            BUKU_URUTAN[BUKU_URUTAN.indexOf(buku as (typeof BUKU_URUTAN)[number]) + 1] && (() => {
              const bk = BUKU_URUTAN[BUKU_URUTAN.indexOf(buku as (typeof BUKU_URUTAN)[number]) + 1];
              return (
                <Link href={`/kodifikasi/buku/${bk.toLowerCase()}/`} className="flex flex-col items-end text-right gap-1 px-4 sm:px-5 py-4 bg-white border border-line rounded-2xl text-ink no-underline hover:border-brand">
                  <span className="text-[13px] text-muted">Buku berikutnya →</span>
                  <span className="text-[15px] sm:text-[17px] font-bold"><span className="text-brand">{bk}</span> · {BUKU_JUDUL[bk]}</span>
                </Link>
              );
            })()
          )}
        </nav>
        <Link href={urlBuku} className="self-center inline-flex items-center gap-2 h-11 px-5 rounded-xl border border-line bg-white text-sm font-semibold text-ink no-underline hover:border-brand hover:text-brand print:hidden" data-pagefind-ignore="all">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 6h16M4 12h16M4 18h10" /></svg>
          Daftar Bab Buku {buku} · {BUKU_JUDUL[buku]}
        </Link>
        <BackToTop />
      </main>
    </>
  );
}
