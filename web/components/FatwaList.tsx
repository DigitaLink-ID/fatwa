"use client";
import Link from "./Link";
import { useEffect, useMemo, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { IndexRow, Taks } from "../lib/data";
import KartuFatwa from "./KartuFatwa";
import Pagination, { clampHal, gulirKe, PER_HALAMAN, totalHalaman } from "./Pagination";

const LEMBAGA = [
  { id: "DSN", nama: "DSN-MUI" },
  { id: "Komisi Fatwa", nama: "Komisi Fatwa MUI" },
];

const VERIF: Record<string, [string, string]> = {
  draft: ["Draft otomatis", "bg-draft-soft text-draft"],
  ditinjau: ["Ditinjau", "bg-brand-soft text-brand"],
  terverifikasi: ["Terverifikasi", "bg-ok-soft text-ok"],
};
const STATUS: Record<string, [string, string]> = {
  berlaku: ["Berlaku", "bg-ok-soft text-ok"],
  diubah: ["Diubah", "bg-review-soft text-review"],
  dicabut: ["Dicabut", "bg-cabut-soft text-cabut"],
};
const TAHUN = [
  { id: "-1999", nama: "Sebelum 2000", min: 0, max: 1999 },
  { id: "2000-2005", nama: "2000–2005", min: 2000, max: 2005 },
  { id: "2006-2015", nama: "2006–2015", min: 2006, max: 2015 },
  { id: "2016-", nama: "2016–sekarang", min: 2016, max: 9999 },
];

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ'’`]/g, "");

function highlight(text: string, q: string) {
  if (!q) return text;
  const i = norm(text).indexOf(norm(q));
  if (i < 0) return text;
  return <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

export default function FatwaList({ rows, industri, akad, tema }: { rows: IndexRow[]; industri: Taks[]; akad: Taks[]; tema: Taks[] }) {
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const get = (k: string) => (sp.get(k) ?? "").split(",").filter(Boolean);
  const sel = { lembaga: get("lembaga"), tema: get("tema"), industri: get("industri"), akad: get("akad"), verifikasi: get("verifikasi"), status: get("status") };
  const tahun = sp.get("tahun") ?? "";
  const q = sp.get("q") ?? "";
  const [sheet, setSheet] = useState(false);
  const tutupRef = useRef<HTMLButtonElement>(null);
  const filterRef = useRef<HTMLButtonElement>(null);

  // Pop-up filter (mobile): Esc menutup, latar tidak ikut tergulir, fokus ke tombol tutup
  useEffect(() => {
    if (!sheet) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSheet(false);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    tutupRef.current?.focus();
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); filterRef.current?.focus(); };
  }, [sheet]);

  const update = (k: string, v: string | string[]) => {
    const p = new URLSearchParams(sp.toString());
    const val = Array.isArray(v) ? v.join(",") : v;
    if (val) p.set(k, val); else p.delete(k);
    if (k !== "hal") p.delete("hal"); // filter berubah -> kembali ke halaman 1
    const s = p.toString();
    // ganti halaman = entri riwayat baru (tombol Back kembali ke halaman sebelumnya); filter = replace
    (k === "hal" ? router.push : router.replace)(s ? `${pathname}?${s}` : pathname, { scroll: false });
  };
  const toggle = (k: keyof typeof sel, id: string) =>
    update(k, sel[k].includes(id) ? sel[k].filter((x) => x !== id) : [...sel[k], id]);

  const hasil = useMemo(() => {
    const t = TAHUN.find((x) => x.id === tahun);
    const nq = norm(q.trim());
    return rows.filter((r) =>
      (!sel.lembaga.length || sel.lembaga.includes(r.lembaga)) &&
      (!sel.tema.length || (r.tema !== null && sel.tema.includes(r.tema))) &&
      (!sel.industri.length || sel.industri.some((i) => r.industri.includes(i))) &&
      (!sel.akad.length || sel.akad.some((a) => r.akad.includes(a))) &&
      (!sel.verifikasi.length || sel.verifikasi.includes(r.verifikasi)) &&
      (!sel.status.length || sel.status.includes(r.status)) &&
      (!t || (r.tahun !== null && r.tahun >= t.min && r.tahun <= t.max)) &&
      (!nq || norm(`${r.judul} ${r.nomor} ${r.tema ?? ""} ${r.akad.join(" ")} ${r.industri.join(" ")}`).includes(nq)),
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, sp]);

  const urut = sp.get("urut") ?? "";
  const terurut = useMemo(() => {
    if (urut === "terlama") return [...hasil].reverse();
    if (urut === "nomor") {
      const no = (r: IndexRow) => Number(r.nomor.match(/\d+/)?.[0] ?? 0);
      return [...hasil].sort((a, b) => a.lembaga.localeCompare(b.lembaga) || no(a) - no(b) || (a.tahun ?? 0) - (b.tahun ?? 0));
    }
    return hasil;
  }, [hasil, urut]);
  const total = totalHalaman(hasil.length);
  const hal = clampHal(sp.get("hal"), total);
  const tampil = terurut.slice((hal - 1) * PER_HALAMAN, hal * PER_HALAMAN);
  const atasRef = useRef<HTMLElement>(null);
  const pindahHal = (n: number) => {
    update("hal", n > 1 ? String(n) : "");
    requestAnimationFrame(() => gulirKe(atasRef.current));
  };

  const nama = (list: Taks[], id: string) => list.find((t) => t.id === id)?.nama ?? id;
  const chips = [
    ...sel.lembaga.map((id) => ({ k: "lembaga" as const, id, label: nama(LEMBAGA, id) })),
    ...sel.tema.map((id) => ({ k: "tema" as const, id, label: `Tema: ${id}` })),
    ...sel.industri.map((id) => ({ k: "industri" as const, id, label: `Industri: ${nama(industri, id)}` })),
    ...sel.akad.map((id) => ({ k: "akad" as const, id, label: `Akad: ${nama(akad, id)}` })),
    ...sel.verifikasi.map((id) => ({ k: "verifikasi" as const, id, label: VERIF[id]?.[0] ?? id })),
    ...sel.status.map((id) => ({ k: "status" as const, id, label: `Status: ${STATUS[id]?.[0] ?? id}` })),
  ];
  const count = (k: "industri" | "akad", id: string) => rows.filter((r) => r[k].includes(id)).length;
  const countBy = (k: "lembaga" | "tema", id: string) => rows.filter((r) => r[k] === id).length;

  const [lebih, setLebih] = useState<Set<string>>(new Set());
  const box = (k: keyof typeof sel, id: string, label: string, n?: number) => (
    <label key={id} className="flex items-center gap-2.5 min-h-9 text-sm text-[#1A2040] cursor-pointer">
      <input type="checkbox" checked={sel[k].includes(id)} onChange={() => toggle(k, id)} className="w-[18px] h-[18px] m-0 accent-brand" />
      <span className="flex-1">{label}</span>
      {n !== undefined && <span className="text-xs text-muted tabular-nums">{n}</span>}
    </label>
  );
  const BATAS = 6;
  const grup = (p: string, id: string, judul: React.ReactNode, isi: React.ReactNode[], buka: boolean) => {
    const semua = lebih.has(id);
    const sisa = isi.length - BATAS;
    return (
      <details key={id} open={buka} className="group/g px-[18px] py-3 border-t border-line-soft">
        <summary className="flex items-center justify-between gap-2 min-h-8 list-none [&::-webkit-details-marker]:hidden cursor-pointer text-sm font-bold text-ink">
          <span>{judul}</span>
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#4B5470" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="transition-transform group-open/g:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
        </summary>
        <div className="flex flex-col pt-1.5" id={`${p}${id}`}>
          {semua ? isi : isi.slice(0, BATAS)}
          {sisa > 0 && (
            <button type="button" aria-expanded={semua} aria-controls={`${p}${id}`}
              onClick={() => setLebih((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; })}
              className="self-start h-9 p-0 border-0 bg-transparent text-brand text-[13px] font-semibold cursor-pointer hover:underline">
              {semua ? "Ringkas" : `Tampilkan ${sisa} lainnya`}
            </button>
          )}
        </div>
      </details>
    );
  };

  const panel = (p: string) => (
    <>
      {grup(p, "lembaga", "Lembaga", LEMBAGA.map((t) => box("lembaga", t.id, t.nama, countBy("lembaga", t.id))), true)}
      {grup(p, "verifikasi", "Status verifikasi", Object.entries(VERIF).map(([id, [l]]) => box("verifikasi", id, l, rows.filter((r) => r.verifikasi === id).length)), true)}
      {grup(p, "industri", <>Industri <span className="text-xs font-medium text-muted">(DSN)</span></>, industri.map((t) => box("industri", t.id, t.nama, count("industri", t.id))), true)}
      {grup(p, "akad", <>Akad <span className="text-xs font-medium text-muted">(DSN)</span></>, akad.map((t) => box("akad", t.id, t.nama, count("akad", t.id))), sel.akad.length > 0)}
      {grup(p, "tema", <>Tema <span className="text-xs font-medium text-muted">(Komisi Fatwa)</span></>, tema.map((t) => box("tema", t.id, t.nama, countBy("tema", t.id))), sel.tema.length > 0 || sel.lembaga.includes("Komisi Fatwa"))}
      {grup(p, "tahun", "Tahun", [
        <label key="t" htmlFor={`${p}tahun`} className="sr-only">Tahun</label>,
        <select key="s" id={`${p}tahun`} value={tahun} onChange={(e) => update("tahun", e.target.value)}
          className="min-h-11 px-3 border border-line-2 rounded-[10px] bg-white text-sm text-ink">
          <option value="">Semua tahun</option>
          {TAHUN.map((t) => <option key={t.id} value={t.id}>{t.nama}</option>)}
        </select>,
      ], !!tahun)}
      {grup(p, "status", "Status hukum", Object.entries(STATUS).map(([id, [l]]) => box("status", id, l, rows.filter((r) => r.status === id).length)), sel.status.length > 0)}
    </>
  );

  const nAktif = chips.length + (tahun ? 1 : 0);
  const hapusFilter = () => router.replace(q ? `${pathname}?q=${encodeURIComponent(q)}` : pathname, { scroll: false });

  const mapInd = useMemo(() => Object.fromEntries(industri.map((t) => [t.id, t.nama])), [industri]);
  const mapAkad = useMemo(() => Object.fromEntries(akad.map((t) => [t.id, t.nama])), [akad]);

  return (
    <div className="flex flex-wrap gap-6 items-start">
      <aside aria-label="Filter" className="hidden lg:block flex-[1_1_250px] max-w-[290px] py-1.5 bg-white border border-line rounded-2xl">
        <div className="flex items-center justify-between px-[18px] pt-3 pb-2">
          <span className="text-base font-bold">Filter</span>
          <button type="button" onClick={hapusFilter} disabled={!nAktif}
            className="h-8 px-1 border-0 bg-transparent text-brand text-[13px] font-semibold cursor-pointer disabled:text-muted disabled:cursor-default">Reset</button>
        </div>
        {panel("d-")}
      </aside>

      <section ref={atasRef} aria-label="Hasil" className="scroll-mt-20 flex-[999_1_620px] min-w-0 flex flex-col gap-3.5">
        <div className="flex sm:flex-wrap gap-2 sm:gap-2.5 sm:p-3 sm:bg-white sm:border sm:border-line sm:rounded-[14px]">
          <div className="flex-1 sm:flex-[999_1_240px] min-w-0 flex items-center gap-2 sm:gap-2.5 h-12 px-3 sm:px-3.5 rounded-xl sm:rounded-[10px] border border-line-2 sm:border-line bg-white sm:bg-bg focus-within:border-brand">
            <label htmlFor="cari2" className="flex text-muted">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <span className="sr-only">Cari judul atau nomor fatwa</span>
            </label>
            <input id="cari2" type="search" defaultValue={q} onChange={(e) => update("q", e.target.value)}
              placeholder="Cari judul atau nomor…" className="flex-1 min-w-0 border-0 outline-none bg-transparent text-base sm:text-[15px] text-ink" />
          </div>
          <button type="button" ref={filterRef} onClick={() => setSheet(true)} aria-haspopup="dialog"
            className={`lg:hidden flex-none flex items-center gap-1.5 h-12 px-3.5 rounded-xl border text-sm font-semibold cursor-pointer ${nAktif ? "border-brand bg-brand-soft text-brand" : "border-line-2 bg-white text-ink"}`}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M4 7h16M7 12h10M10 17h4" /></svg>
            Filter{nAktif > 0 && <span className="min-w-5 h-5 px-1 rounded-full bg-brand text-white text-xs flex items-center justify-center">{nAktif}</span>}
          </button>
          <label htmlFor="urut" className="sr-only">Urutkan</label>
          <select id="urut" value={urut} onChange={(e) => update("urut", e.target.value)}
            className="flex-none w-[92px] sm:w-auto h-12 px-2 sm:px-3 rounded-xl sm:rounded-[10px] border border-line-2 bg-white text-sm text-ink">
            <option value="">Terbaru</option>
            <option value="terlama">Terlama</option>
            <option value="nomor">Nomor</option>
          </select>
        </div>
        <div className="flex flex-wrap items-center gap-2 px-0.5" aria-live="polite">
          <span className="text-[13px] sm:text-sm text-muted"><strong className="text-ink">{hasil.length}</strong> fatwa{total > 1 && ` · halaman ${hal} dari ${total}`}</span>
          {chips.map((c) => (
            <button key={c.k + c.id} type="button" onClick={() => toggle(c.k, c.id)}
              className="flex items-center gap-1.5 min-h-8 px-3 border border-brand rounded-full bg-brand-soft text-brand text-[13px] cursor-pointer">
              {c.label} <span aria-hidden="true">×</span><span className="sr-only">hapus filter</span>
            </button>
          ))}
          {(chips.length > 0 || tahun || q) && (
            <button type="button" onClick={() => router.replace(pathname, { scroll: false })}
              className="min-h-8 px-2 text-brand text-[13px] underline cursor-pointer">Hapus semua</button>
          )}
        </div>
        <ul className="list-none m-0 p-0 flex flex-col gap-3 sm:gap-3.5">
          {tampil.map((f) => <KartuFatwa key={f.id} f={f} namaIndustri={mapInd} namaAkad={mapAkad} sorot={(t) => highlight(t, q)} />)}
          {!hasil.length && (
            <li className="p-8 bg-white border border-dashed border-line-2 rounded-2xl text-center text-muted">
              Tidak ada fatwa yang cocok. Coba kurangi filter, atau cari di isi fatwa lewat menu <Link href={`/cari/?q=${encodeURIComponent(q)}`}>Cari</Link>.
            </li>
          )}
        </ul>
        <Pagination hal={hal} total={total} jumlah={hasil.length} onPindah={pindahHal} />
      </section>

      {sheet && (
        <div className="lg:hidden fixed inset-0 z-50 flex flex-col justify-end" role="dialog" aria-modal="true" aria-labelledby="judul-filter">
          <button type="button" aria-label="Tutup filter" onClick={() => setSheet(false)} className="absolute inset-0 bg-ink/50 cursor-default" />
          <div className="relative max-h-[88vh] flex flex-col bg-white rounded-t-2xl shadow-2xl">
            <div className="flex items-center justify-between pl-5 pr-2 pt-2 pb-1 border-b border-line">
              <h2 id="judul-filter" className="m-0 text-lg font-semibold">Filter{nAktif > 0 && <span className="ml-1.5 text-sm font-normal text-muted">({nAktif} aktif)</span>}</h2>
              <button type="button" ref={tutupRef} onClick={() => setSheet(false)} aria-label="Tutup filter"
                className="flex items-center justify-center w-12 h-12 rounded-lg text-ink hover:bg-brand-soft cursor-pointer">
                <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4 flex flex-col gap-5">{panel("m-")}</div>
            <div className="flex gap-3 px-5 py-3 border-t border-line pb-[max(12px,env(safe-area-inset-bottom))]">
              <button type="button" onClick={hapusFilter} disabled={!nAktif}
                className="min-h-12 px-4 rounded-xl text-brand font-medium underline disabled:text-muted disabled:no-underline cursor-pointer">Hapus filter</button>
              <button type="button" onClick={() => setSheet(false)}
                className="flex-1 min-h-12 rounded-xl bg-brand text-white font-semibold cursor-pointer hover:bg-brand-dark">Tampilkan {hasil.length} fatwa</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
