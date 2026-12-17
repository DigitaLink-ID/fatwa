import Link from "./Link";
import IkonTopik from "./IkonTopik";
import { IkonFatwa, Ubin } from "./Ikon";

/**
 * "Rak" beranda: section berjudul + deretan kartu topik.
 * Mobile: kartu bergeser horizontal (snap), tautan "Semua" sejajar judul, jadi tak perlu gulir ke bawah.
 * ≥sm: grid biasa. Tanpa JS.
 */
export type Nada = "terang" | "putih" | "gelap";

const NADA: Record<Nada, { section: string; judul: string; desk: string; link: string }> = {
  terang: { section: "bg-bg", judul: "text-ink", desk: "text-muted", link: "text-brand" },
  putih: { section: "bg-white", judul: "text-ink", desk: "text-muted", link: "text-brand" },
  gelap: { section: "rak-gelap text-white", judul: "text-white", desk: "text-on-brand", link: "text-accent hover:text-white" },
};

export function Rak({ id, judul, jenis, deskripsi, href, linkLabel, nada = "terang", children, kolomLg = "" }: {
  id: string; judul: string; jenis: "buku" | "fatwa"; deskripsi: React.ReactNode; href: string; linkLabel: string;
  nada?: Nada; children: React.ReactNode; kolomLg?: string;
}) {
  const n = NADA[nada];
  return (
    <section aria-labelledby={id} className={`${n.section} relative`}>
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-12 sm:py-16 flex flex-col gap-5">
        <div className="flex items-center justify-between gap-3">
          <h2 id={id} className={`m-0 flex items-center gap-3 font-serif font-semibold text-[22px] sm:text-[30px] leading-tight ${n.judul}`}>
            {nada === "gelap" ? (
              <span className="flex-none flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 text-[#FFE27A]"><IkonFatwa size={22} /></span>
            ) : <Ubin jenis={jenis} />}
            {judul}
          </h2>
<Link href={href} className={`hidden sm:inline flex-none font-semibold no-underline hover:underline ${n.link}`}>
            {linkLabel} <span aria-hidden="true">→</span>
          </Link>
        </div>
        <p className={`m-0 -mt-2 max-w-[680px] ${n.desk}`}>{deskripsi}</p>
        <ul className={`rak m-0 p-0 list-none flex gap-3 overflow-x-auto snap-x snap-mandatory -mx-4 px-4 scroll-px-4 pb-2 sm:grid sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))] sm:gap-3.5 sm:overflow-visible sm:mx-0 sm:px-0 sm:pb-0 ${kolomLg}`}>
          {children}
        </ul>
        <LinkMobile href={href} label={linkLabel} gelap={nada === "gelap"} />
      </div>
    </section>
  );
}

const AKSEN: Record<Nada, { kartu: string; ubin: string; batang: string; latarBatang: string; sub: string; angka: string }> = {
  terang: { kartu: "bg-white border-line hover:border-brand", ubin: "bg-brand-soft text-brand", batang: "bg-brand", latarBatang: "bg-line-soft", sub: "text-muted", angka: "text-ink" },
  putih: { kartu: "bg-bg border-line-soft hover:border-ok", ubin: "bg-ok-soft text-ok", batang: "bg-ok", latarBatang: "bg-line", sub: "text-muted", angka: "text-ink" },
  gelap: { kartu: "bg-white/[.06] border-white/15 hover:border-[#FFE27A] text-white", ubin: "bg-white/10 text-[#FFE27A]", batang: "bg-[#FFE27A]", latarBatang: "bg-white/15", sub: "text-on-brand", angka: "text-white" },
};

/** Kartu topik: ikon, judul, keterangan, jumlah + batang proporsi terhadap topik terbesar. */
export function KartuTopik({ href, ikon, label, judul, sub, n, satuan, maks, nada = "terang" }: {
  href: string; ikon: string; label?: string; judul: string; sub?: string; n: number; satuan: string; maks: number; nada?: Nada;
}) {
  const a = AKSEN[nada];
  const persen = Math.max(4, Math.round((n / maks) * 100));
  return (
    <li className="flex-none w-[68%] max-w-[260px] snap-start sm:w-auto sm:max-w-none">
      <Link href={href} className={`group h-full flex flex-col gap-3 p-4 sm:p-5 rounded-2xl border no-underline text-ink transition-colors ${a.kartu}`}>
        <span className="flex items-start justify-between gap-2">
          <span className={`flex items-center justify-center w-11 h-11 rounded-xl ${a.ubin}`}><IkonTopik id={ikon} size={22} /></span>
          {label && <span className={`text-[12px] font-semibold uppercase tracking-[0.06em] ${a.sub}`}>{label}</span>}
        </span>
        <span className="flex flex-col gap-1">
          <span className={`text-[17px] sm:text-lg font-semibold leading-snug ${nada === "gelap" ? "text-white" : ""}`}>{judul}</span>
          {sub && <span className={`text-sm leading-snug line-clamp-2 ${a.sub}`}>{sub}</span>}
        </span>
        <span className="mt-auto flex flex-col gap-1.5">
          <span className={`text-sm ${a.sub}`}><strong className={`text-[17px] font-bold ${a.angka}`}>{n.toLocaleString("id-ID")}</strong> {satuan}</span>
          <span className={`h-1.5 rounded-full overflow-hidden ${a.latarBatang}`} aria-hidden="true">
            <span className={`block h-full rounded-full ${a.batang}`} style={{ width: `${persen}%` }} />
          </span>
        </span>
      </Link>
    </li>
  );
}

/** Tautan "lihat semua" versi mobile: di bawah deretan kartu, selebar layar, mudah ditekan jempol. */
export function LinkMobile({ href, label, gelap = false }: { href: string; label: string; gelap?: boolean }) {
  return (
    <Link href={href} className={`sm:hidden flex items-center justify-center gap-1.5 min-h-12 rounded-xl border font-semibold no-underline ${
      gelap ? "border-white/25 text-white hover:border-accent" : "border-line bg-white text-brand hover:border-brand"}`}>
      {label} <span aria-hidden="true">→</span>
    </Link>
  );
}
