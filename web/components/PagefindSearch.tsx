"use client";
import Link from "./Link";
import { useEffect, useRef, useState } from "react";
import { SearchIcon } from "./Badges";
import { BadgeLembaga } from "./KartuFatwa";
import { IkonPasal } from "./Ikon";
import Pagination, { gulirKe, totalHalaman } from "./Pagination";

/** Antarmuka minimal API Pagefind (/pagefind/pagefind.js, dibangun saat build). */
type PfData = { url: string; excerpt: string; meta: Record<string, string> };
type PfResult = { id: string; data: () => Promise<PfData> };
type Pagefind = {
  init: () => Promise<void>;
  debouncedSearch: (q: string, opts?: object, ms?: number) => Promise<{ results: PfResult[] } | null>;
};

const PER = 10;
const SARAN = ["murabahah", "wakalah bil ujrah", "ta'widh", "vaksin", "zakat"];

function bacaUrl() {
  const p = new URLSearchParams(location.search);
  return { q: p.get("q") ?? "", hal: Math.max(1, Number(p.get("hal")) || 1) };
}
function tulisUrl(q: string, hal: number, push: boolean) {
  const p = new URLSearchParams();
  if (q) p.set("q", q);
  if (hal > 1) p.set("hal", String(hal));
  const url = p.toString() ? `${location.pathname}?${p}` : location.pathname;
  if (push) history.pushState(null, "", url); else history.replaceState(null, "", url);
}

/** Pencarian teks penuh (Pagefind) dengan hasil berhalaman. */
export default function PagefindSearch() {
  const pf = useRef<Pagefind | null>(null);
  const atas = useRef<HTMLDivElement>(null);
  const [q, setQ] = useState("");
  const [hal, setHal] = useState(1);
  const [hasil, setHasil] = useState<PfResult[] | null>(null);
  const [data, setData] = useState<PfData[]>([]);
  const [memuat, setMemuat] = useState(false);
  const [gagal, setGagal] = useState(false);

  // Muat Pagefind + baca ?q=&hal= dari URL
  useEffect(() => {
    const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + "/pagefind/pagefind.js";
    import(/* webpackIgnore: true */ base)
      .then(async (m: Pagefind) => { await m.init(); pf.current = m; const u = bacaUrl(); setQ(u.q); setHal(u.hal); cari(u.q, u.hal); })
      .catch(() => setGagal(true));
    const onPop = () => { const u = bacaUrl(); setQ(u.q); setHal(u.hal); cari(u.q, u.hal); };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function cari(kata: string, halaman: number) {
    if (!pf.current) return;
    if (!kata.trim()) { setHasil(null); setData([]); return; }
    setMemuat(true);
    const r = await pf.current.debouncedSearch(kata, {}, 250);
    if (r === null) return; // digantikan ketikan yang lebih baru
    setHasil(r.results);
    await muatHalaman(r.results, Math.min(halaman, totalHalaman(r.results.length, PER)));
  }

  async function muatHalaman(results: PfResult[], halaman: number) {
    setMemuat(true);
    setHal(halaman);
    const d = await Promise.all(results.slice((halaman - 1) * PER, halaman * PER).map((x) => x.data()));
    setData(d);
    setMemuat(false);
  }

  const ketik = (v: string) => { setQ(v); tulisUrl(v, 1, false); cari(v, 1); };
  const pindah = (n: number) => {
    if (!hasil) return;
    tulisUrl(q, n, true);
    muatHalaman(hasil, n).then(() => requestAnimationFrame(() => gulirKe(atas.current)));
  };

  const jumlah = hasil?.length ?? 0;
  const total = totalHalaman(jumlah, PER);

  return (
    <div className="flex flex-col gap-4">
      <form role="search" onSubmit={(e) => e.preventDefault()}
        className="flex items-center gap-2.5 px-4 min-h-14 border border-line-2 rounded-2xl bg-white shadow-[0_8px_24px_rgba(1,17,188,0.06)] focus-within:border-brand">
        <SearchIcon />
        <label htmlFor="cari-isi" className="sr-only">Cari isi fatwa</label>
        <input id="cari-isi" type="search" value={q} onChange={(e) => ketik(e.target.value)} autoFocus
          placeholder="Cari kata: wakalah, denda, nomor 117…" disabled={gagal}
          className="flex-1 min-w-0 border-0 outline-none bg-transparent text-[17px]" />
        {q && <button type="button" onClick={() => ketik("")} className="min-h-10 px-2 text-sm text-brand underline cursor-pointer">Hapus</button>}
      </form>

      {gagal && <p className="text-muted">Indeks pencarian belum dibangun. Jalankan <code>npm run build</code> (Pagefind berjalan setelah build).</p>}

      {!q && !gagal && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted">Coba:</span>
          {SARAN.map((s) => (
            <button key={s} type="button" onClick={() => ketik(s)}
              className="px-3.5 py-2.5 rounded-full border border-line bg-white text-ink text-sm cursor-pointer hover:border-brand">{s}</button>
          ))}
        </div>
      )}

      <div ref={atas} className="scroll-mt-4" aria-live="polite">
        {q && hasil && (
          <p className="m-0 mb-3 text-sm text-muted">
            {jumlah ? `${jumlah} hasil untuk “${q}”` : `Tidak ada hasil untuk “${q}”.`}
            {total > 1 && ` · halaman ${hal} dari ${total}`}
          </p>
        )}
        {q && hasil && jumlah > 0 && (
          <ol className={`list-none m-0 p-0 flex flex-col gap-3 sm:gap-3.5 transition-opacity ${memuat ? "opacity-50" : ""}`}>
            {data.map((d) => {
              const lembaga = d.meta.lembaga ? (d.meta.lembaga === "DSN-MUI" ? "DSN" : "Komisi Fatwa") : null;
              return (
                <li key={d.url} className="relative flex flex-col gap-2.5 p-3.5 sm:px-[22px] sm:py-5 bg-white border border-line rounded-[14px] sm:rounded-2xl transition-[border-color,box-shadow] hover:border-[#B9BEF5] hover:shadow-[0_8px_24px_rgba(1,17,188,0.10)]">
                  <span className="flex flex-wrap items-center gap-2">
                    {lembaga && <BadgeLembaga l={lembaga} />}
                    {d.meta.nomor && <span className="font-mono text-xs sm:text-[13px] text-ink-2">{d.meta.nomor}</span>}
                    {d.meta.buku && (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-brand-soft text-brand text-xs font-bold"><IkonPasal size={13} />Kodifikasi · {d.meta.buku}</span>
                    )}
                  </span>
                  <h2 className="m-0 text-base sm:text-lg leading-[1.4] font-bold">
                    <Link href={d.url} className="text-ink no-underline hover:text-brand after:absolute after:inset-0 after:rounded-[inherit]">{d.meta.title ?? d.url}</Link>
                  </h2>
                  {/* cuplikan dari indeks situs sendiri; Pagefind menandai kata dengan <mark> */}
                  <p className="m-0 text-sm sm:text-[15px] leading-relaxed text-ink-2 [&_mark]:bg-[#FFF1D0] [&_mark]:text-ink [&_mark]:rounded-sm [&_mark]:px-0.5" dangerouslySetInnerHTML={{ __html: d.excerpt }} />
                </li>
              );
            })}
          </ol>
        )}
      </div>

      {hasil && <Pagination hal={hal} total={total} jumlah={jumlah} per={PER} satuan="hasil" onPindah={pindah} />}
    </div>
  );
}
