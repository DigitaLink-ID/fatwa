import Link from "./Link";
import IkonTopik from "./IkonTopik";
import { IkonBuku, IkonFatwa, IkonPasal } from "./Ikon";

/**
 * Kepala halaman bergaya hero beranda: pita biru bergradasi + motif bintang delapan (.hero-bg),
 * remah roti, ubin ikon, judul, deskripsi, dan slot tambahan (chip, tombol). Dipakai semua halaman
 * selain beranda supaya tone-nya sama.
 */
type Ikon = "buku" | "fatwa" | "pasal" | { topik: string };

function UbinIkon({ ikon }: { ikon: Ikon }) {
  const isi =
    typeof ikon === "object" ? <IkonTopik id={ikon.topik} size={26} /> :
    ikon === "buku" ? <IkonBuku size={26} /> : ikon === "pasal" ? <IkonPasal size={26} /> : <IkonFatwa size={26} />;
  return <span className="flex-none flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-accent">{isi}</span>;
}

export default function PageHero({ remah, ikon, eyebrow, judul, deskripsi, children, lebar = "max-w-[1200px]", h1Props }: {
  remah?: [string, string?][];
  ikon?: Ikon;
  eyebrow?: React.ReactNode;
  judul: React.ReactNode;
  deskripsi?: React.ReactNode;
  children?: React.ReactNode;
  lebar?: string;
  h1Props?: Record<string, string>;
}) {
  return (
    <div className="hero-bg text-white">
      <div className={`${lebar} mx-auto px-4 sm:px-8 pt-7 pb-10 sm:pt-9 sm:pb-12 flex flex-col gap-4`}>
        {remah && (
          <nav aria-label="Remah roti" className="text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
            {remah.map(([label, href], i) => (
              <span key={i}>
                {i > 0 && <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>}
                {href ? <Link href={href} className="text-on-brand hover:text-accent">{label}</Link> : <span className="text-white">{label}</span>}
              </span>
            ))}
          </nav>
        )}
        <div className="flex items-start gap-4">
          {ikon && <UbinIkon ikon={ikon} />}
          <div className="min-w-0 flex flex-col gap-1.5">
            {eyebrow && <p className="m-0 text-[13px] font-semibold uppercase tracking-[0.06em] text-accent">{eyebrow}</p>}
            <h1 {...h1Props} className="m-0 font-extrabold text-[28px] sm:text-[40px] leading-[1.12] tracking-[-0.02em] text-balance">{judul}</h1>
          </div>
        </div>
        {deskripsi && <div className="max-w-[720px] text-[16px] sm:text-[17px] text-on-brand [&_a]:text-accent [&_a:hover]:text-white [&_p]:m-0 flex flex-col gap-2">{deskripsi}</div>}
        {children}
      </div>
    </div>
  );
}

/** Chip info di dalam PageHero (mis. "§ 4.312 pasal"). */
export function ChipHero({ children, href }: { children: React.ReactNode; href?: string }) {
  const cls = "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/[.08] border border-white/15 text-sm text-white no-underline";
  return href ? <Link href={href} className={`${cls} hover:border-accent hover:text-accent`}>{children}</Link> : <span className={cls}>{children}</span>;
}
