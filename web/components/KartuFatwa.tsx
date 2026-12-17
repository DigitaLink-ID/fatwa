import Link from "./Link";
import type { IndexRow } from "../lib/data";
import { ExternalIcon } from "./Badges";

/**
 * Kartu satu fatwa di daftar. Tanpa hook, jadi dipakai dua kali: dirender statis di server
 * (20 fatwa pertama, terbaca mesin pencari) dan di FatwaList (klien, setelah filter).
 */
export const NAMA_LEMBAGA: Record<string, string> = { DSN: "DSN-MUI", "Komisi Fatwa": "Komisi Fatwa MUI" };

const VERIF: Record<string, [string, string, string]> = {
  draft: ["Draft otomatis", "bg-[#FFF1D0] text-[#6E4A00]", "bg-[#E09A12]"],
  ditinjau: ["Ditinjau", "bg-brand-soft text-brand", "bg-brand"],
  terverifikasi: ["Terverifikasi", "bg-ok-soft text-ok", "bg-ok"],
};

export function PilVerif({ v, ringkas = false }: { v: string; ringkas?: boolean }) {
  const [label, cls, dot] = VERIF[v] ?? VERIF.draft;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold whitespace-nowrap ${cls}`}>
      <span aria-hidden="true" className={`w-[7px] h-[7px] rounded-full ${dot}`} />
      {ringkas ? label.split(" ")[0] : label}
    </span>
  );
}

export function BadgeLembaga({ l, kecil = false }: { l: string; kecil?: boolean }) {
  return (
    <span className={`px-2 py-0.5 rounded-md font-bold ${kecil ? "text-[11px]" : "text-xs"} ${l === "DSN" ? "bg-brand-soft text-brand" : "bg-[#EDEFF5] text-[#2B3150]"}`}>
      {NAMA_LEMBAGA[l] ?? l}
    </span>
  );
}

export default function KartuFatwa({ f, namaIndustri, namaAkad, sorot = (s) => s }: {
  f: IndexRow;
  namaIndustri: Record<string, string>;
  namaAkad: Record<string, string>;
  sorot?: (s: string) => React.ReactNode;
}) {
  const ind = f.industri.map((i) => namaIndustri[i] ?? i);
  const ak = f.akad.map((a) => namaAkad[a] ?? a);
  // Mobile: tag diringkas jadi satu baris ("6 industri · Ijarah · Rahn")
  const ringkas = [
    f.tema,
    ...(ind.length > 2 ? [`${ind.length} industri`] : ind),
    ...(ak.length > 2 ? [`${ak.length} akad`] : ak),
  ].filter(Boolean).join(" · ");

  return (
    <li className="relative flex flex-col gap-2.5 sm:gap-3 p-3.5 sm:px-[22px] sm:py-5 bg-white border border-line rounded-[14px] sm:rounded-2xl transition-[border-color,box-shadow] hover:border-[#B9BEF5] hover:shadow-[0_8px_24px_rgba(1,17,188,0.10)]">
      <div className="flex flex-wrap items-center gap-2 sm:gap-x-2.5">
        <BadgeLembaga l={f.lembaga} />
        <span className="hidden sm:inline font-mono text-[13px] text-ink-2">{sorot(f.nomor)}</span>
        <span className="ml-auto flex items-center gap-1.5">
          {f.status === "dicabut" && <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-cabut-soft text-cabut">Dicabut</span>}
          {f.status === "diubah" && <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-review-soft text-review">Diubah</span>}
          <PilVerif v={f.verifikasi} />
        </span>
      </div>
      <span className="sm:hidden font-mono text-xs text-ink-2 -mb-1">{sorot(f.nomor)}</span>
      <h2 className="m-0 text-base sm:text-lg leading-[1.4] font-bold">
        <Link href={`/fatwa/${f.id}/`} className="text-ink no-underline hover:text-brand after:absolute after:inset-0 after:rounded-[inherit]">{sorot(f.judul)}</Link>
      </h2>
      <p className="sm:hidden m-0 text-xs text-muted">{ringkas}</p>
      <div className="hidden sm:flex flex-wrap items-center gap-1.5">
        {f.tema && <span className="px-2 py-0.5 rounded-md bg-[#F2F4FA] text-ink-2 text-xs font-medium">{sorot(f.tema)}</span>}
        {ind.map((t) => <span key={t} className="px-2 py-0.5 rounded-md bg-[#F2F4FA] text-ink-2 text-xs font-medium">{t}</span>)}
        {ak.map((t) => <span key={t} className="px-2 py-px rounded-md border border-[#C9CDF5] text-brand text-xs font-semibold">{t}</span>)}
        {f.pdf && (
          <a href={f.pdf} target="_blank" rel="noopener noreferrer"
            className="relative z-[1] ml-auto inline-flex items-center gap-1.5 h-9 px-3 rounded-[10px] border border-line-2 bg-white text-ink text-[13px] font-semibold no-underline hover:border-brand hover:text-brand">
            PDF resmi <ExternalIcon size={14} /><span className="sr-only"> (tab baru)</span>
          </a>
        )}
      </div>
    </li>
  );
}
