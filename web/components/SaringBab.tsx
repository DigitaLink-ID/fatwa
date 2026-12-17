"use client";
import { useEffect, useId, useRef, useState } from "react";
import { useLaporkanKoreksi } from "./LaporkanKoreksi";
import { REPO } from "../lib/repo";

const AWAL = 20;
const TAMBAH = 20;

/**
 * Pembungkus daftar pasal di halaman Bab. Semua pasal tetap dirender di server (HTML lengkap
 * untuk SEO, Pagefind, dan cetak); komponen ini cuma menyembunyikan lewat CSS/atribut `hidden`:
 *  - batas tampil (20, lalu "Tampilkan 20 lagi") lewat aturan nth-child, layar saja (cetak = semua);
 *  - cari kata dan "Hanya yang perlu dicek" lewat atribut hidden per <li>.
 * Tidak ada data pasal yang dikirim ulang sebagai props, jadi halaman tetap ringan.
 */
export default function SaringBab({ total, nCek, judul, lokasi, mulai = 0, totalBab, children }: {
  total: number; nCek: number; judul: string; lokasi: string; mulai?: number; totalBab?: number; children: React.ReactNode;
}) {
  const id = "pasal-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const ref = useRef<HTMLOListElement>(null);
  const [batas, setBatas] = useState(AWAL);
  const [q, setQ] = useState("");
  const [hanyaCek, setHanyaCek] = useState(false);
  const [cocok, setCocok] = useState<number | null>(null);
  const saring = q.trim().length > 1 || hanyaCek;

  // Tautan langsung ke pasal (#pasal-123) yang berada di luar batas: perluas batas lalu gulir ke sana.
  useEffect(() => {
    const cek = () => {
      const li = location.hash.startsWith("#pasal-") ? document.getElementById(location.hash.slice(1))?.closest("li") : null;
      if (!li || !ref.current) return;
      const i = Array.from(ref.current.children).indexOf(li);
      if (i >= 0) {
        setBatas((b) => (i < b ? b : Math.ceil((i + 1) / TAMBAH) * TAMBAH));
        requestAnimationFrame(() => li.scrollIntoView({ block: "start" }));
      }
    };
    cek();
    window.addEventListener("hashchange", cek);
    return () => window.removeEventListener("hashchange", cek);
  }, []);

  useEffect(() => {
    const ol = ref.current;
    if (!ol) return;
    const kata = q.trim().toLowerCase();
    let n = 0;
    for (const li of Array.from(ol.children) as HTMLElement[]) {
      const ok = !saring || ((!hanyaCek || li.dataset.cek === "1") && (kata.length < 2 || (li.textContent ?? "").toLowerCase().includes(kata)));
      li.hidden = !ok;
      if (ok) n++;
    }
    setCocok(saring ? n : null);
  }, [q, hanyaCek, saring]);

  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex flex-wrap gap-2.5 p-3 bg-white border border-line rounded-2xl print:hidden">
        <form role="search" onSubmit={(e) => e.preventDefault()}
          className="flex-[999_1_280px] min-w-0 flex items-center gap-2.5 h-12 px-3.5 bg-bg border border-line rounded-xl focus-within:border-brand">
          <label htmlFor={`${id}-q`} className="flex text-muted">
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.5-4.5" /></svg>
            <span className="sr-only">Cari di {judul}</span>
          </label>
          <input id={`${id}-q`} type="search" value={q} onChange={(e) => setQ(e.target.value)}
            placeholder={`Cari di ${judul}: kata, nomor pasal, atau fatwa…`}
            className="flex-1 min-w-0 border-0 outline-0 bg-transparent text-[15px] text-ink" />
        </form>
        {nCek > 0 && (
          <button type="button" aria-pressed={hanyaCek} onClick={() => setHanyaCek((v) => !v)}
            className="flex-none inline-flex items-center gap-2 h-12 px-4 rounded-xl border text-sm font-semibold cursor-pointer border-line bg-white text-ink aria-pressed:bg-[#FFF1D0] aria-pressed:border-[#E8C46A] aria-pressed:text-[#6E4A00]">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
            Hanya yang perlu dicek <span className="font-normal">({nCek})</span>
          </button>
        )}
      </div>

      {cocok !== null && (
        <p role="status" className="m-0 px-1 text-sm text-muted print:hidden">
          {cocok === 0 ? "Tidak ada pasal yang cocok." : <><strong className="text-ink">{cocok.toLocaleString("id-ID")}</strong> pasal cocok</>}
        </p>
      )}

      <section className="bg-white border border-line rounded-2xl overflow-hidden print:border-0">
        {!saring && batas < total && <style>{`@media screen{#${id}>li:nth-child(n+${batas + 1}){display:none}}`}</style>}
        <ol id={id} ref={ref} data-lokasi={lokasi} data-cari={q.trim().length > 1 ? "" : undefined} className="list-none m-0 p-0 [&>li:first-child]:border-t-0">{children}</ol>
        {!saring && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-5.5 py-3.5 border-t border-line-soft bg-[#FAFBFE] print:hidden">
            <span className="text-sm text-muted">Pasal <strong className="text-ink">{(mulai + 1).toLocaleString("id-ID")}–{(mulai + Math.min(batas, total)).toLocaleString("id-ID")}</strong> dari {(totalBab ?? total).toLocaleString("id-ID")}</span>
            {batas < total && (
              <button type="button" onClick={() => setBatas((b) => b + TAMBAH)}
                className="h-10 px-4 rounded-xl bg-brand text-white text-sm font-bold cursor-pointer hover:bg-brand-dark">
                Tampilkan {Math.min(TAMBAH, total - batas)} lagi
              </button>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

/**
 * Tombol koreksi per pasal. Teks, sitasi, dan lokasi dibaca dari DOM saat diklik (bukan props),
 * supaya data ratusan pasal tidak terkirim dua kali di HTML + payload React.
 */
export function TombolKoreksi({ pasal }: { pasal: number }) {
  const lapor = useLaporkanKoreksi();
  return (
    <button type="button" title="Laporkan koreksi" aria-label={`Laporkan koreksi Pasal ${pasal}`} className="pasal-koreksi"
      onClick={(e) => {
        const li = e.currentTarget.closest("li");
        const lokasi = (li?.closest("[data-lokasi]") as HTMLElement | null)?.dataset.lokasi ?? "";
        const teks = li?.querySelector("[data-teks]")?.textContent ?? "";
        const sitasi = li?.querySelector(".pasal-cite")?.textContent ?? undefined;
        const githubUrl = `${REPO.replace(/\/$/, "")}/issues/new?title=${encodeURIComponent(`Koreksi Kodifikasi Pasal ${pasal}`)}`;
        lapor({ konteks: `Pasal ${pasal} (${lokasi})`, githubUrl, kutipan: { label: `§ ${pasal}`, lokasi, teks, sitasi } });
      }}>
      <svg aria-hidden="true" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
      </svg>
    </button>
  );
}
