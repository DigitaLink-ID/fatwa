"use client";
import Link from "./Link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LaporkanKoreksiProvider, useLaporkanKoreksi } from "./LaporkanKoreksi";
import { halPasal, urlBab, type FlatPasal } from "../lib/kodifikasi-types";
import Selengkapnya from "./Selengkapnya";
import { rapikanSitasi } from "./sitasi";

export type BabRingkas = { nama: string; no: string; judul: string; slug: string; n: number };

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const AWAL = 10;   // pasal yang tampil per Bab sebelum "tampilkan lebih banyak"
const TAMBAH = 20;


const FLAG: Record<string, string> = {
  "sub-butir-dipisah-otomatis": "Sub-butir dipisah otomatis oleh mesin, belum dicek manusia.",
  "kemungkinan-bertingkat-dua-cek-manual": "Kemungkinan bertingkat dua; perlu dicek manual.",
  "penanda-sub-butir-mungkin-hilang": "Penanda sub-butir mungkin hilang saat ekstraksi.",
};

/**
 * Isi Buku dalam accordion per Bab. Bab pertama dirender di server (10 pasal awal) supaya
 * halaman langsung berisi; sisanya diambil dari /data/kodifikasi/{buku}.json saat dibutuhkan
 * (Bab lain dibuka, "tampilkan lebih banyak", cari, atau cetak).
 */
export default function BukuDetail(props: { buku: string; judul: string; babList: BabRingkas[]; awal: FlatPasal[]; repo: string }) {
  return (
    <LaporkanKoreksiProvider>
      <Isi {...props} />
    </LaporkanKoreksiProvider>
  );
}

function Isi({ buku, judul, babList, awal, repo }: { buku: string; judul: string; babList: BabRingkas[]; awal: FlatPasal[]; repo: string }) {
  const [data, setData] = useState<FlatPasal[] | null>(null);
  const [gagal, setGagal] = useState(false);
  const [terbuka, setTerbuka] = useState<Set<string>>(() => new Set([babList[0]?.nama]));
  // Saat mencari/menyaring semua Bab yang cocok terbuka; yang ditutup pengguna dicatat terpisah.
  const [tutupSaatCari, setTutupSaatCari] = useState<Set<string>>(() => new Set());
  const [tampil, setTampil] = useState<Record<string, number>>({});
  const [q, setQ] = useState("");
  const [hanyaCek, setHanyaCek] = useState(false);
  const [cetak, setCetak] = useState(false);
  const janji = useRef<Promise<FlatPasal[]> | null>(null);

  const muat = useCallback(() => {
    if (!janji.current) {
      setGagal(false);
      janji.current = fetch(`${BASE}/data/kodifikasi/${buku.toLowerCase()}.json`)
        .then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.json() as Promise<FlatPasal[]>; })
        .then((d) => { setData(d); return d; })
        .catch((e) => { janji.current = null; setGagal(true); throw e; });
    }
    return janji.current;
  }, [buku]);

  const perBab = useMemo(() => {
    const m = new Map<string, FlatPasal[]>();
    if (data) for (const p of data) { if (!m.has(p.bagian)) m.set(p.bagian, []); m.get(p.bagian)!.push(p); }
    else if (babList[0]) m.set(babList[0].nama, awal);
    return m;
  }, [data, awal, babList]);

  const sedangCari = q.trim().length > 1 || hanyaCek;
  useEffect(() => { if (sedangCari) muat().catch(() => {}); }, [sedangCari, muat]);

  const saring = useCallback((list: FlatPasal[]) => {
    if (!sedangCari) return list;
    const kata = q.trim().toLowerCase();
    return list.filter((p) => {
      if (hanyaCek && p.flags.length === 0) return false;
      if (kata.length < 2) return true;
      const hay = `${p.pasal} ${p.teks} ${p.ayat.map((a) => a.teks).join(" ")} ${p.sumber.map((s) => s.sitasi).join(" ")}`.toLowerCase();
      return hay.includes(kata);
    });
  }, [q, hanyaCek, sedangCari]);

  const totalCocok = useMemo(() => (sedangCari && data ? saring(data).length : null), [sedangCari, data, saring]);

  const balik = (s: Set<string>, nama: string) => { const n = new Set(s); if (n.has(nama)) n.delete(nama); else n.add(nama); return n; };
  const toggle = (nama: string) => {
    muat().catch(() => {});
    if (sedangCari) setTutupSaatCari((s) => balik(s, nama));
    else setTerbuka((s) => balik(s, nama));
  };
  // Kata kunci/filter berubah: mulai lagi dengan semua Bab hasil terbuka.
  useEffect(() => { setTutupSaatCari(new Set()); }, [q, hanyaCek]);

  // Cetak/Simpan PDF bawaan browser: muat seluruh Buku, buka semua Bab, render semua pasal, cetak.
  const unduhPdf = async () => {
    try { await muat(); } catch { return; }
    setCetak(true);
  };
  // Cetak setelah semua pasal benar-benar ter-render (dua frame), lalu kembali ke tampilan biasa.
  useEffect(() => {
    if (!cetak) return;
    const sesudah = () => setCetak(false);
    window.addEventListener("afterprint", sesudah);
    const id = requestAnimationFrame(() => requestAnimationFrame(() => window.print()));
    return () => { cancelAnimationFrame(id); window.removeEventListener("afterprint", sesudah); };
  }, [cetak]);

  // Tombol "Unduh PDF" di hero (server component) memanggil lewat event ini.
  useEffect(() => {
    const h = () => { unduhPdf(); };
    window.addEventListener("kf:unduh-pdf", h);
    return () => window.removeEventListener("kf:unduh-pdf", h);
  });

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-2.5 p-3 bg-white border border-line rounded-2xl mb-1.5 print:hidden">
        <form role="search" onSubmit={(e) => e.preventDefault()}
          className="flex-[999_1_280px] min-w-0 flex items-center gap-2.5 h-12 px-3.5 bg-bg border border-line rounded-xl focus-within:border-brand">
          <label htmlFor="q-buku" className="flex text-muted">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.5-4.5" /></svg>
            <span className="sr-only">Cari di Buku {buku}</span>
          </label>
          <input id="q-buku" type="search" value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => muat().catch(() => {})}
            placeholder={`Cari di Buku ${buku}: kata, nomor pasal, atau nomor fatwa…`}
            className="flex-1 min-w-0 border-0 outline-0 bg-transparent text-[15px] text-ink" />
        </form>
        <button type="button" aria-pressed={hanyaCek} onClick={() => setHanyaCek((v) => !v)}
          className="flex-none inline-flex items-center gap-2 h-12 px-4 rounded-xl border text-sm font-semibold cursor-pointer border-line bg-white text-ink aria-pressed:bg-[#FFF1D0] aria-pressed:border-[#E8C46A] aria-pressed:text-[#6E4A00]">
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
          Hanya yang perlu dicek
        </button>
      </div>

      {sedangCari && (
        <p role="status" className="m-0 px-1 text-sm text-muted print:hidden">
          {totalCocok === null ? (gagal ? "Gagal memuat isi Buku. Coba lagi." : "Memuat isi Buku…")
            : totalCocok === 0 ? "Tidak ada pasal yang cocok." : <><strong className="text-ink">{totalCocok.toLocaleString("id-ID")}</strong> pasal cocok</>}
        </p>
      )}

      {babList.map((b) => {
        const semua = perBab.get(b.nama) ?? [];
        const list = saring(semua);
        if (sedangCari && data && list.length === 0) return null;
        const buka = cetak || (sedangCari ? !tutupSaatCari.has(b.nama) : terbuka.has(b.nama));
        const batas = cetak ? Infinity : tampil[b.nama] ?? AWAL;
        const jumlah = sedangCari ? list.length : b.n;
        const panelId = `bab-${b.slug}`;
        return (
          <section key={b.nama} aria-labelledby={`${panelId}-h`}
            className={`bg-white border rounded-2xl overflow-hidden print:border-0 print:rounded-none ${buka ? "border-[#C9CDF5]" : "border-line"}`}>
            <h2 id={`${panelId}-h`} className="m-0">
              <button type="button" aria-expanded={buka} aria-controls={panelId} onClick={() => toggle(b.nama)}
                className="w-full min-h-[64px] sm:min-h-[72px] flex items-center gap-3 sm:gap-4 px-4 sm:px-5.5 py-3.5 border-0 bg-white text-left text-ink cursor-pointer hover:bg-bg/60 print:px-0">
                <span className="flex-none w-9 sm:w-11 text-[15px] sm:text-base font-extrabold text-brand">{b.no}</span>
                <span className="flex-1 min-w-0 text-base sm:text-lg font-bold leading-snug">{b.judul}</span>
                <span className="flex-none text-sm text-muted"><strong className="text-ink">{jumlah.toLocaleString("id-ID")}</strong> pasal</span>
                <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={`flex-none text-muted transition-transform duration-200 print:hidden ${buka ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" /></svg>
              </button>
            </h2>
            {buka && (
              <div id={panelId}>
                {semua.length === 0 ? (
                  <p className="m-0 px-5 py-6 text-sm text-muted border-t border-line-soft">
                    {gagal ? <>Gagal memuat. <button type="button" onClick={() => muat().catch(() => {})} className="text-brand font-semibold underline cursor-pointer">Coba lagi</button></> : "Memuat pasal…"}
                  </p>
                ) : (
                  <ol className="list-none m-0 p-0" data-cari={q.trim().length > 1 ? "" : undefined}>
                    {list.slice(0, batas).map((p) => <PasalKartu key={p.pasal} p={p} hal={halPasal(semua.indexOf(p))} bab={b} buku={buku} judulBuku={judul} repo={repo} />)}
                  </ol>
                )}
                {list.length > 0 && (() => { const total = sedangCari ? list.length : b.n; return (
                  <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5.5 py-3.5 border-t border-line-soft bg-[#FAFBFE] print:hidden">
                    <span className="text-sm text-muted">
                      Pasal <strong className="text-ink">1–{Math.min(batas, list.length)}</strong> dari {total.toLocaleString("id-ID")}
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {batas < total && (
                        <button type="button" onClick={() => { muat().catch(() => {}); setTampil((s) => ({ ...s, [b.nama]: batas + TAMBAH })); }}
                          className="h-10 px-4 rounded-xl bg-brand text-white text-sm font-bold cursor-pointer hover:bg-brand-dark">
                          {list.length < Math.min(batas, total) ? "Memuat…" : `Tampilkan ${Math.min(TAMBAH, total - batas)} lagi`}
                        </button>
                      )}
                      <Link href={`/kodifikasi/buku/${buku.toLowerCase()}/${b.slug}/`}
                        className="inline-flex items-center h-10 px-4 rounded-xl border border-line bg-white text-sm font-semibold text-ink no-underline hover:border-brand hover:text-brand">
                        Halaman Bab ini →
                      </Link>
                    </div>
                  </div>
                ); })()}
              </div>
            )}
          </section>
        );
      })}
    </div>
  );
}

function PasalKartu({ p, hal, bab, buku, judulBuku, repo }: { p: FlatPasal; hal: number; bab: BabRingkas; buku: string; judulBuku: string; repo: string }) {
  const lapor = useLaporkanKoreksi();
  const [semuaSumber, setSemuaSumber] = useState(false);
  const lokasi = `Buku ${buku} ${judulBuku} › Bab ${bab.no} ${bab.judul}`;
  const sitasi = p.sumber.map((s) => ({ ...s, teks: rapikanSitasi(s.sitasi) }));
  const githubUrl = `${repo.replace(/\/$/, "")}/issues/new?title=${encodeURIComponent(`Koreksi Kodifikasi Pasal ${p.pasal}`)}`;
  const flagTeks = p.flags.map((f) => FLAG[f] ?? f).join(" ");

  return (
    <li id={`pasal-${p.pasal}`} className="pasal-li target:bg-brand-soft/40">
      <div className="pasal-kiri">
        <Link href={`${urlBab(buku, bab.slug, hal)}#pasal-${p.pasal}`} className="pasal-no hover:underline">
          § {p.pasal}<span className="sr-only"> (Pasal {p.pasal})</span>
        </Link>
        <button type="button" title="Laporkan koreksi" aria-label={`Laporkan koreksi Pasal ${p.pasal}`} className="pasal-koreksi"
          onClick={() => lapor({ konteks: `Pasal ${p.pasal} (${lokasi})`, githubUrl,
            kutipan: { label: `§ ${p.pasal}`, lokasi, teks: p.teks, sitasi: sitasi[0]?.teks } })}>
          <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
      </div>
      <div className="pasal-isi">
        {p.flags.length > 0 && <span title={flagTeks} className="pasal-cek">Perlu dicek<span className="sr-only">: {flagTeks}</span></span>}
        <div className="pasal-badan">
          <p className="pasal-teks">{p.teks}</p>
          {p.ayat.length > 0 && <ol className="pasal-ayat">{p.ayat.map((a) => <li key={a.no}><b>({a.no})</b><span>{a.teks}</span></li>)}</ol>}
        </div>
        <Selengkapnya />
        <div className="flex flex-wrap items-center gap-1.5">
          {sitasi.map((s, i) => (
            <Link key={i} href={`/fatwa/${s.fatwa_id}/`} className={`pasal-cite ${i > 0 && !semuaSumber ? "!hidden print:!inline-flex" : ""}`}>{s.teks}</Link>
          ))}
          {sitasi.length > 1 && (
            <button type="button" aria-expanded={semuaSumber} onClick={() => setSemuaSumber((v) => !v)}
              className="inline-flex items-center h-7 px-2.5 rounded-lg border border-line bg-white text-[13px] font-semibold text-muted cursor-pointer hover:border-brand hover:text-brand print:hidden">
              {semuaSumber ? "Ringkas" : `+${sitasi.length - 1} fatwa lain`}
            </button>
          )}
        </div>
      </div>
    </li>
  );
}

/** Tombol di hero Detail Buku: Unduh PDF (cetak bawaan browser) + salin tautan. */
export function AksiBuku({ buku }: { buku: string }) {
  const json = `${BASE}/data/kodifikasi/${buku.toLowerCase()}.json`;
  const [tersalin, setTersalin] = useState(false);
  const [menu, setMenu] = useState(false);
  const wadah = useRef<HTMLDivElement>(null);
  const salin = async () => {
    try { await navigator.clipboard.writeText(location.href.split("#")[0]); setTersalin(true); setTimeout(() => setTersalin(false), 2000); } catch {}
  };
  // Tutup menu saat klik di luar atau tekan Esc
  useEffect(() => {
    if (!menu) return;
    const luar = (e: MouseEvent) => { if (!wadah.current?.contains(e.target as Node)) setMenu(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); wadah.current?.querySelector("button")?.focus(); } };
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    wadah.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    return () => { document.removeEventListener("mousedown", luar); document.removeEventListener("keydown", esc); };
  }, [menu]);
  const item = "flex items-start gap-3 w-full px-3.5 py-3 rounded-lg text-left text-ink no-underline cursor-pointer hover:bg-brand-soft focus:bg-brand-soft focus:outline-none";
  return (
    <div className="flex gap-2.5 print:hidden">
      <div ref={wadah} className="relative flex-1">
        <button type="button" aria-haspopup="menu" aria-expanded={menu} onClick={() => setMenu((v) => !v)}
          className="w-full inline-flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-white text-brand text-[15px] font-bold cursor-pointer hover:bg-accent hover:text-brand-dark">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11" /><path d="m7 10 5 5 5-5" /><path d="M5 20h14" /></svg>
          Unduh<span className="sr-only"> Buku {buku}</span>
          <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" className={`transition-transform ${menu ? "rotate-180" : ""}`}><path d="m6 9 6 6 6-6" /></svg>
        </button>
        {menu && (
          <div role="menu" aria-label={`Unduh Buku ${buku}`} className="absolute z-20 left-0 right-0 sm:right-auto sm:min-w-[280px] top-[calc(100%+6px)] p-1.5 rounded-xl bg-white border border-line shadow-[0_16px_40px_rgba(8,10,90,0.25)]">
            <button type="button" role="menuitem" className={item}
              onClick={() => { setMenu(false); window.dispatchEvent(new Event("kf:unduh-pdf")); }}>
              <span aria-hidden="true" className="flex-none w-9 h-9 rounded-[9px] bg-brand text-white flex items-center justify-center text-[11px] font-extrabold">PDF</span>
              <span className="flex flex-col"><strong className="text-sm">PDF</strong><span className="text-xs text-muted">Simpan lewat dialog cetak browser</span></span>
            </button>
            <a role="menuitem" href={json} download={`kodifikasi-buku-${buku.toLowerCase()}.json`} onClick={() => setMenu(false)} className={item}>
              <span aria-hidden="true" className="flex-none w-9 h-9 rounded-[9px] bg-brand-soft text-brand flex items-center justify-center">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M8 4H7a2 2 0 0 0-2 2v4l-2 2 2 2v4a2 2 0 0 0 2 2h1M16 4h1a2 2 0 0 1 2 2v4l2 2-2 2v4a2 2 0 0 1-2 2h-1" /></svg>
              </span>
              <span className="flex flex-col"><strong className="text-sm">JSON</strong><span className="text-xs text-muted">Data terstruktur untuk analisis / AI</span></span>
            </a>
          </div>
        )}
      </div>
      <button type="button" onClick={salin} aria-label={tersalin ? "Tautan tersalin" : `Salin tautan Buku ${buku}`} title={tersalin ? "Tersalin" : "Salin tautan"}
        className="flex-none w-12 h-12 rounded-xl border border-white/35 bg-white/[.08] text-white flex items-center justify-center cursor-pointer hover:border-accent hover:text-accent">
        {tersalin
          ? <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>
          : <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>}
      </button>
    </div>
  );
}
