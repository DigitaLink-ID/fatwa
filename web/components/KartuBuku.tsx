import Link from "./Link";
import IkonTopik, { IKON_BUKU } from "./IkonTopik";
import { BUKU_JUDUL } from "../lib/kodifikasi-types";

/**
 * Kartu satu Buku kodifikasi: ubin ikon industri, lencana nomor romawi, judul, batang proporsi
 * jumlah pasal, dan jumlah Bab. Satu komponen untuk halaman Kodifikasi dan beranda supaya sama.
 *
 * rak=false (halaman Kodifikasi): di mobile jadi baris ringkas (ikon kiri, isi kanan).
 * rak=true  (beranda): tetap kartu tegak, lebar tetap, untuk deretan geser horizontal di mobile.
 */
export default function KartuBuku({ buku, n, nBab, maks, rak = false }: { buku: string; n: number; nBab: number; maks: number; rak?: boolean }) {
  const baris = !rak;
  return (
    <li className={`relative bg-white border border-line rounded-2xl p-4 sm:p-[22px] flex gap-3.5 transition-[border-color,box-shadow] hover:border-[#B9BEF5] hover:shadow-[0_8px_24px_rgba(1,17,188,0.10)] ${
      baris ? "sm:flex-col" : "flex-col flex-none w-[68%] max-w-[260px] snap-start sm:w-auto sm:max-w-none"}`}>
      <div className={`flex-none flex gap-3 ${baris ? "items-start sm:items-center sm:justify-between" : "items-center justify-between"}`}>
        <span aria-hidden="true" className={`w-11 h-11 rounded-[10px] flex items-center justify-center ${buku === "XII" ? "bg-ok-soft text-ok" : "bg-brand-soft text-brand"}`}>
          <IkonTopik id={IKON_BUKU[buku]} size={22} />
        </span>
        <span aria-hidden="true" className={`${baris ? "hidden sm:flex" : "flex"} min-w-10 h-8 px-2 rounded-lg bg-brand text-white text-sm font-extrabold tracking-[0.04em] items-center justify-center`}>{buku}</span>
      </div>
      <div className="flex-1 min-w-0 flex flex-col gap-2 sm:gap-3.5">
        <h3 className="m-0 text-[17px] sm:text-[19px] font-semibold leading-snug">
          <Link href={`/kodifikasi/buku/${buku.toLowerCase()}/`} className="text-ink no-underline after:absolute after:inset-0 after:rounded-2xl">
            {baris && <span aria-hidden="true" className="sm:hidden text-brand font-extrabold">{buku} · </span>}
            <span className="sr-only">Buku {buku}: </span>{BUKU_JUDUL[buku]}
          </Link>
        </h3>
        <div aria-hidden="true" className="h-[5px] rounded-full bg-[#E8EBF5]">
          <div className="h-full rounded-full bg-brand" style={{ width: `${Math.max(2, Math.round((n / maks) * 100))}%` }} />
        </div>
        <p className="m-0 flex justify-between items-baseline text-sm text-muted">
          <span><strong className="text-[17px] text-ink">{n.toLocaleString("id-ID")}</strong> pasal</span>
          <span>{nBab} Bab</span>
        </p>
      </div>
    </li>
  );
}
