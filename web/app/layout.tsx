import type { Metadata, Viewport } from "next";
import Link from "../components/Link";
import { Amiri, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { REPO } from "../lib/data";
import { OG_IMAGES, SITE } from "../lib/site";
import SiteNav from "../components/SiteNav";
import { GithubIcon } from "../components/Badges";
import LogoFa from "../components/LogoFa";
import Tahun from "../components/Tahun";

export const metadata: Metadata = {
  ...(SITE ? { metadataBase: new URL(SITE) } : {}),
  openGraph: { siteName: "Kodifikasi Fatwa", locale: "id_ID", type: "website", images: OG_IMAGES },
  twitter: { card: SITE ? "summary_large_image" : "summary", images: OG_IMAGES.map((i) => i.url) },
  title: { default: "Kodifikasi Fatwa MUI", template: "%s · Kodifikasi Fatwa" },
  description: "Proposal kodifikasi independen fatwa DSN-MUI dan Komisi Fatwa MUI: disusun per Buku–Bab–Pasal per bidang industri, bisa dicari, dan selalu tertaut ke PDF resmi. Bukan situs resmi MUI.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0111BC" };

// Font di-self-host oleh next/font saat build: tanpa request ke Google, tanpa CSS yang memblokir render.
// Jakarta Sans = font variabel (satu berkas untuk semua ketebalan), dipreload.
const sans = Plus_Jakarta_Sans({ subsets: ["latin"], display: "swap", variable: "--font-jakarta" });
// Amiri hanya untuk teks Arab: subset arabic saja, tidak dipreload, diunduh browser bila ada huruf Arab di layar.
const arab = Amiri({ subsets: ["arabic"], weight: "400", display: "swap", preload: false, variable: "--font-amiri" });

const KOLOM: { judul: string; isi: [string, string][] }[] = [
  { judul: "Jelajahi", isi: [["Kodifikasi", "/kodifikasi/"], ["Daftar fatwa", "/fatwa/"], ["Cari", "/cari/"], ["Metodologi", "/kodifikasi/metodologi/"], ["Tentang", "/tentang/"]] },
  { judul: "Kontribusi", isi: [["Ikut verifikasi", "/#verifikasi"], ["Cara berkontribusi", "/tentang/#kontribusi"], ["Unduh data (JSON)", "/data/fatwa.json"], ["GitHub", REPO]] },
  { judul: "Sumber resmi", isi: [["dsnmui.or.id", "https://dsnmui.or.id/kategori/fatwa/"], ["fatwamui.com", "https://fatwamui.com/data-fatwa"], ["TafsirQ", "https://tafsirq.com/fatwa/dsn-mui"]] },
];

const NAV = [
  { href: "/kodifikasi/", label: "Kodifikasi" },
  { href: "/fatwa/", label: "Fatwa" },
  { href: "/tentang/", label: "Tentang" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${arab.variable}`}>
      <body className="min-h-screen flex flex-col">
        <noscript><style>{".pasal-badan{max-height:none!important}[data-lebih]>*{display:block!important}"}</style></noscript>
        <a href="#isi" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:m-2 focus:p-3 focus:bg-white">Langsung ke isi</a>
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-line">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-2.5 flex flex-wrap items-center gap-x-1">
            <Link href="/" className="mr-auto flex items-center gap-2.5 no-underline text-ink">
              <span aria-hidden="true" className="w-[34px] h-[34px] rounded-lg bg-brand text-white flex items-center justify-center shadow-[inset_0_-4px_0_var(--color-accent)]">
                <LogoFa />
              </span>
              <span className="font-serif text-[21px] font-semibold">Kodifikasi Fatwa</span>
            </Link>
            <SiteNav items={NAV} />
          </div>
        </header>
        <div id="isi" className="flex-1">{children}</div>
        <footer className="footer-situs relative isolate overflow-hidden text-on-brand" data-pagefind-ignore="all">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-12 pb-8 grid grid-cols-2 gap-x-6 gap-y-9 lg:gap-10 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))]">
            <div className="col-span-2 lg:col-span-1 flex flex-col gap-4 max-w-[420px]">
              <Link href="/" className="self-start flex items-center gap-2.5 no-underline text-white hover:text-white">
                <span aria-hidden="true" className="w-[34px] h-[34px] rounded-lg bg-white text-brand flex items-center justify-center shadow-[inset_0_-4px_0_var(--color-accent)]"><LogoFa /></span>
                <span className="text-[19px] font-semibold">Kodifikasi Fatwa</span>
              </Link>
              <p className="m-0 text-[15px]">Bukan situs resmi Majelis Ulama Indonesia (MUI).{" "}
                <svg role="img" aria-label="Bendera Indonesia" width="21" height="14" viewBox="0 0 3 2" className="inline-block align-[-2px] ml-0.5 rounded-[2px] ring-1 ring-white/30"><rect width="3" height="1" fill="#E70011" /><rect y="1" width="3" height="1" fill="#fff" /></svg>
              </p>
            </div>
            {KOLOM.map((k) => (
              <nav key={k.judul} aria-label={k.judul} className="flex flex-col gap-3">
                <h2 className="m-0 text-[13px] font-semibold uppercase tracking-[0.08em] text-white/60">{k.judul}</h2>
                <ul className="m-0 p-0 list-none flex flex-col gap-2.5 text-[15px]">
                  {k.isi.map(([label, href]) => (
                    <li key={href}>
                      {href.startsWith("http") || href.startsWith("/data/") ? (
                        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-on-brand no-underline hover:text-accent">{label === "GitHub" && <GithubIcon size={18} />}{label}{href.startsWith("http") && label !== "GitHub" && <span aria-hidden="true" className="text-white/40"> ↗</span>}</a>
                      ) : (
                        <Link href={href} className="text-on-brand no-underline hover:text-accent">{label}</Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
          <div className="border-t border-white/15">
            <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left text-[13px]">
              <p className="m-0">© <Tahun build={new Date().getFullYear()} /> Kodifikasi Fatwa · Dibuat dengan <span aria-label="cinta">❤️</span> oleh DigitaLink</p>
              <a target="_blank" rel="noopener noreferrer" href="https://digitalink.id" title="Dikembangkan dan dikurasi oleh DigitaLink"
                className="lencana group inline-flex items-center gap-2 h-9 pl-1.5 pr-3.5 rounded-full border border-white/25 no-underline text-white hover:border-accent hover:text-white">
                <svg aria-hidden="true" width="24" height="26" viewBox="0 0 24 26">
                  <path d="M12 1 22 4.5v7.3c0 6-4.2 10.6-10 13.2C6.2 22.4 2 17.8 2 11.8V4.5Z" fill="#fff" />
                  <g transform="translate(6.3 6.8) scale(.049)" fill="none" strokeWidth="30" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 22 H210 L166 206" stroke="#0111BC" /><path d="M66 60 L24 206 H160" stroke="#37FF21" />
                  </g>
                </svg>
                <span className="text-[12px] tracking-[0.02em]"><span className="text-white/60">Powered by</span> <strong className="font-semibold">DigitaLink</strong></span>
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
