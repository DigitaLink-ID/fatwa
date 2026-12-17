import Link from "../../../components/Link";
import { ChipHero } from "../../../components/PageHero";
import IkonTopik from "../../../components/IkonTopik";
import { IkonFatwa } from "../../../components/Ikon";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allFatwa, fatwaSejenis, getFatwa, METODE, namaAkad, namaIndustri, namaLembaga, REPO, type Fatwa } from "../../../lib/data";
import { OG_IMAGES, SITE } from "../../../lib/site";
import { ExternalIcon } from "../../../components/Badges";
import { BadgeLembaga, PilVerif } from "../../../components/KartuFatwa";
import CopyButton from "../../../components/CopyButton";
import BackToTop from "../../../components/BackToTop";
import { LaporkanKoreksiProvider, TombolLapor } from "../../../components/LaporkanKoreksi";
import KonfirmasiVerifikasi from "../../../components/KonfirmasiVerifikasi";
import AccordionControls from "../../../components/AccordionControls";
import BagianLebih from "../../../components/BagianLebih";
import SalinTautan from "../../../components/SalinTautan";

export const dynamicParams = false;
export function generateStaticParams() {
  return allFatwa().map((f) => ({ id: f.id }));
}

const tanggalId = (iso: string) => new Date(iso + "T00:00:00").toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
const potong = (s: string, n: number) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(" ", n - 1)).replace(/[,;:]$/, "") + "…");
/** Bagian Ketentuan yang benar-benar berisi (data ekstraksi kadang memuat judul bab kosong, atau judul diawali ": "). */
const bagianKetentuan = (f: Fatwa) =>
  f.ketentuan.map((k, i) => ({ ...k, judul: k.judul.replace(/^\s*:\s*/, ""), idx: i })).filter((k) => k.butir.length > 0 || k.judul);

/** Deskripsi meta: identitas fatwa + kutipan butir ketentuan pertama (isi, bukan "Menimbang"). */
function deskripsi(f: Fatwa) {
  const awal = `Fatwa ${namaLembaga(f.lembaga)} No. ${f.nomor} tentang ${f.judul}${f.tanggal_masehi ? `, ditetapkan ${tanggalId(f.tanggal_masehi)}` : ""}.`;
  const isi = bagianKetentuan(f).flatMap((k) => k.butir)[0] ?? f.menimbang[0] ?? "";
  return potong(`${awal} ${isi.replace(/\s+/g, " ")}`, 158);
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const f = getFatwa((await params).id);
  if (!f) return {};
  const title = `Fatwa ${f.nomor} tentang ${f.judul}`;
  const description = deskripsi(f);
  const url = `/fatwa/${f.id}/`;
  return {
    title, description,
    keywords: [namaLembaga(f.lembaga), `fatwa ${f.nomor}`, ...f.akad.map(namaAkad), ...f.industri.map(namaIndustri), ...(f.tema ? [f.tema] : [])],
    ...(SITE ? { alternates: { canonical: url } } : {}),
    openGraph: {
      type: "article", siteName: "Kodifikasi Fatwa", locale: "id_ID", title, description,
      // openGraph halaman ini menimpa milik layout, jadi gambar pratinjau dipasang ulang
      images: OG_IMAGES,
      ...(SITE ? { url } : {}),
      ...(f.tanggal_masehi ? { publishedTime: f.tanggal_masehi } : {}),
      tags: [...f.akad.map(namaAkad), ...f.industri.map(namaIndustri), ...(f.tema ? [f.tema] : [])],
    },
    twitter: { card: SITE ? "summary_large_image" : "summary", title, description, images: OG_IMAGES.map((i) => i.url) },
  };
}

/** Data terstruktur schema.org: Legislation + BreadcrumbList (URL absolut hanya bila SITE di-set). */
function jsonLd(f: Fatwa, remah: [string, string][]) {
  const url = SITE ? `${SITE}/fatwa/${f.id}/` : undefined;
  const legislasi = {
    "@context": "https://schema.org",
    "@type": "Legislation",
    name: `Fatwa ${f.nomor} tentang ${f.judul}`,
    alternateName: f.judul,
    legislationIdentifier: f.nomor,
    legislationType: "Fatwa",
    ...(f.tanggal_masehi ? { legislationDate: f.tanggal_masehi, datePublished: f.tanggal_masehi } : {}),
    legislationPassedBy: { "@type": "Organization", name: f.lembaga === "DSN" ? "Dewan Syariah Nasional - Majelis Ulama Indonesia" : "Komisi Fatwa Majelis Ulama Indonesia" },
    legislationLegalForce: f.status === "dicabut" ? "https://schema.org/NotInForce" : f.status === "diubah" ? "https://schema.org/PartiallyInForce" : "https://schema.org/InForce",
    inLanguage: "id",
    keywords: [...f.akad.map(namaAkad), ...f.industri.map(namaIndustri), ...(f.tema ? [f.tema] : [])].join(", "),
    description: deskripsi(f),
    ...(f.sumber.url_pdf ? { isBasedOn: f.sumber.url_pdf } : {}),
    ...(url ? { url, mainEntityOfPage: url } : {}),
    // Halaman ini salinan hasil ekstraksi mesin, bukan terbitan resmi.
    creativeWorkStatus: f.verifikasi.status === "terverifikasi" ? "Terverifikasi" : "Draft otomatis",
  };
  const out: object[] = [legislasi];
  if (SITE)
    out.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [...remah, [f.nomor, `/fatwa/${f.id}/`]].map(([name, href], i) => ({
        "@type": "ListItem", position: i + 1, name, item: `${SITE}${href}`,
      })),
    });
  return JSON.stringify(out).replace(/</g, "\\u003c");
}

const JENIS: Record<Fatwa["mengingat"][number]["jenis"], string> = {
  ayat: "Ayat", hadits: "Hadits", kaidah: "Kaidah fikih", atsar: "Atsar", ijma: "Ijma", pendapat: "Pendapat", lainnya: "Dalil",
};

const Chevron = () => (
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4B5470" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="flex-none transition-transform duration-200 group-open:rotate-180"><path d="m6 9 6 6 6-6" /></svg>
);

/** Satu bagian fatwa sebagai accordion (<details>): jalan tanpa JS, isinya tetap ada di HTML. */
const Bagian = ({ id, title, ringkas, open = false, padat = false, children }: {
  id: string; title: string; ringkas?: string; open?: boolean; padat?: boolean; children: React.ReactNode;
}) => (
  <details id={id} data-acc open={open} className="group scroll-mt-20 bg-white border border-line rounded-[14px] sm:rounded-2xl overflow-hidden open:border-[#C9CDF5]">
    <summary className="flex items-center gap-2.5 sm:gap-3.5 min-h-[60px] sm:min-h-[68px] px-3.5 sm:px-[22px] py-2.5 sm:py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden hover:bg-bg/60">
      <h2 className="flex-1 m-0 text-base sm:text-lg font-bold">{title}</h2>
      {ringkas && <span className="text-xs sm:text-sm text-muted" data-pagefind-ignore>{ringkas}</span>}
      <Chevron />
    </summary>
    <div className={padat ? "border-t border-line-soft" : "px-3.5 sm:px-[22px] pb-4 sm:pb-5 pt-1 flex flex-col gap-3"}>{children}</div>
  </details>
);

function Butir({ text }: { text: string }) {
  // sub-butir disimpan sebagai baris baru: "a. ...", "1) ..."
  const [head, ...subs] = text.split("\n");
  return (
    <>
      <p className="m-0">{head}</p>
      {subs.length > 0 && <ul className="list-none m-0 mt-1.5 pl-4 flex flex-col gap-1">{subs.map((s, i) => <li key={i}>{s}</li>)}</ul>}
    </>
  );
}

const LANGKAH = [
  { id: "draft", label: "Draft otomatis", warna: "bg-[#F5B83D] text-[#3D2A00] border-[#F5B83D]" },
  { id: "ditinjau", label: "Ditinjau 1 orang", warna: "bg-brand text-white border-brand" },
  { id: "terverifikasi", label: "Terverifikasi 2 orang", warna: "bg-ok text-white border-ok" },
];

/** Kartu status verifikasi + aksi (PDF, konfirmasi, koreksi). Desktop: langkah vertikal; mobile: horizontal. */
function StatusVerifikasi({ f, mobile, koreksi }: { f: Fatwa; mobile?: boolean; koreksi: string }) {
  const kini = LANGKAH.findIndex((l) => l.id === f.verifikasi.status);
  const konteks = `Fatwa ${f.nomor} -- ${f.judul}`;
  return (
    <div className={mobile
      ? "sm:hidden flex flex-col gap-3.5 p-4 bg-white border border-line rounded-2xl"
      : "hidden sm:flex flex-[1_1_320px] flex-col gap-[18px] p-[22px] bg-white text-ink rounded-[18px] shadow-[0_20px_40px_rgba(8,10,90,0.28)]"}
      aria-label="Status verifikasi" role="group" data-pagefind-ignore="all">
      <div className="flex items-center justify-between">
        <span className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] text-brand">Status verifikasi</span>
        <span className="text-xs sm:text-[13px] text-muted">Reviewer <strong className="text-ink">{f.verifikasi.oleh.length}</strong>{mobile ? "/2" : " dari 2"}</span>
      </div>
      {mobile ? (
        <div className="flex items-center gap-1.5">
          {LANGKAH.map((l, i) => (
            <span key={l.id} className="contents">
              {i > 0 && <span aria-hidden="true" className="flex-1 h-0.5 bg-line" />}
              <span aria-current={i === kini ? "step" : undefined}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-${i === kini ? "bold" : "semibold"} ${i === kini ? (i === 0 ? "bg-[#FFF1D0] text-[#6E4A00]" : i === 1 ? "bg-brand-soft text-brand" : "bg-ok-soft text-ok") : i < kini ? "bg-ok-soft text-ok" : "border border-line-2 text-muted"}`}>
                {i === kini && <span aria-hidden="true" className={`w-[7px] h-[7px] rounded-full ${i === 0 ? "bg-[#E09A12]" : i === 1 ? "bg-brand" : "bg-ok"}`} />}
                {l.label.split(" ")[0]}
              </span>
            </span>
          ))}
        </div>
      ) : (
        <ol className="list-none m-0 p-0 flex flex-col">
          {LANGKAH.map((l, i) => (
            <li key={l.id} aria-current={i === kini ? "step" : undefined} className="flex gap-3 items-start">
              <span className="flex flex-col items-center">
                <span className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-[13px] font-extrabold ${i <= kini ? (i === kini ? l.warna : "bg-ok text-white border-ok") : "border-line-2 text-muted"}`}>{i + 1}</span>
                {i < LANGKAH.length - 1 && <span aria-hidden="true" className="w-0.5 h-[18px] bg-line" />}
              </span>
              <span className="flex flex-col pt-[3px]">
                <strong className={`text-sm ${i === kini ? "text-ink" : "text-ink-2"}`}>{l.label}</strong>
                {i === kini && <span className="text-xs text-muted">Status sekarang</span>}
              </span>
            </li>
          ))}
        </ol>
      )}
      <div className="flex flex-col gap-2">
        <div className="flex gap-2">
          <a href={f.sumber.url_pdf} target="_blank" rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 h-12 rounded-xl bg-brand text-white text-sm sm:text-[15px] font-bold no-underline hover:bg-brand-dark hover:text-white">
            Buka PDF resmi <ExternalIcon size={15} /><span className="sr-only"> (tab baru)</span>
          </a>
          <SalinTautan label={`Fatwa ${f.nomor}`} />
        </div>
        <div className="flex gap-2">
          <KonfirmasiVerifikasi konteks={konteks} varian="kartu"
            fatwa={{ lembaga: f.lembaga, nomor: f.nomor, judul: f.judul, tanggal: f.tanggal_masehi ? tanggalId(f.tanggal_masehi) : undefined }} />
          <TombolLapor konteks={konteks} githubUrl={koreksi}
            kutipan={{ lembaga: f.lembaga, label: f.nomor, lokasi: f.tanggal_masehi ? tanggalId(f.tanggal_masehi) : undefined, teks: f.judul }} />
        </div>
      </div>
    </div>
  );
}

export default async function Detail({ params }: { params: Promise<{ id: string }> }) {
  const f = getFatwa((await params).id);
  if (!f) notFound();
  // Arab hanya tersedia dari sumber teks TafsirQ; jalur lain (OCR, text layer) dikosongkan
  const ocr = f.ekstraksi.metode !== "html-tafsirq";
  const ind0 = f.industri[0];
  const ketentuan = bagianKetentuan(f);
  const terstruktur = ketentuan.length > 0;
  const nButir = ketentuan.reduce((n, k) => n + k.butir.length, 0);
  const nRelasi = Object.values(f.relasi).flat().length;
  const sejenis = fatwaSejenis(f, 6);
  const koreksi = `${REPO.replace(/\/$/, "")}/issues/new?title=${encodeURIComponent(`Koreksi ${f.nomor}`)}`;
  const lembagaHref = `/fatwa/?lembaga=${encodeURIComponent(f.lembaga)}`;
  const remah: [string, string][] = [
    ["Daftar fatwa", "/fatwa/"],
    [namaLembaga(f.lembaga), lembagaHref],
    ...(f.tema ? [[f.tema, `${lembagaHref}&tema=${encodeURIComponent(f.tema)}`] as [string, string]] : []),
    ...(ind0 ? [[namaIndustri(ind0), `/industri/${ind0}/`] as [string, string]] : []),
  ];
  const tanggal = [f.tanggal_hijriah, f.tanggal_masehi && tanggalId(f.tanggal_masehi)].filter(Boolean).join(" / ");
  let pdfHost = "";
  try { pdfHost = new URL(f.sumber.url_pdf).host.replace(/^www\./, ""); } catch {}
  const kat0 = sejenis.kategori[0];

  const relasi: [string, string[]][] = [
    ["Mengubah", f.relasi.mengubah], ["Diubah oleh", f.relasi.diubah_oleh],
    ["Mencabut", f.relasi.mencabut], ["Dicabut oleh", f.relasi.dicabut_oleh],
  ];

  return (
    <LaporkanKoreksiProvider>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(f, remah) }} />
      <section className="hero-bg text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-3 pb-6 sm:pt-7 sm:pb-10 flex flex-wrap gap-7 sm:gap-x-11 items-start">
          <div className="flex-[999_1_540px] min-w-0 flex flex-col gap-3 sm:gap-3.5">
            <nav aria-label="Remah roti" className="text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
              <Link href="/fatwa/" className="sm:hidden inline-flex items-center min-h-9 font-semibold text-on-brand">← Daftar fatwa</Link>
              <span className="hidden sm:inline">
                {remah.map(([label, href], i) => (
                  <span key={href}>
                    {i > 0 && <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>}
                    <Link href={href} className="text-on-brand hover:text-accent">{label}</Link>
                  </span>
                ))}
              </span>
            </nav>
            <div className="flex items-start gap-4 sm:mt-1">
              <span aria-hidden="true" className="hidden sm:flex flex-none items-center justify-center w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-accent">
                {ind0 || f.tema ? <IkonTopik id={ind0 ?? f.tema ?? ""} size={26} /> : <IkonFatwa size={26} />}
              </span>
              <div className="min-w-0 flex flex-col gap-2.5 sm:gap-3">
                <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                  <span className="px-2.5 py-1 rounded-full bg-white/[.14] border border-white/30 text-xs sm:text-[13px] font-semibold">{namaLembaga(f.lembaga)}</span>
                  <span className="font-mono text-[13px] sm:text-sm font-semibold text-accent" data-pagefind-meta={`nomor:${f.nomor}`}>{f.lembaga === "DSN" ? `No. ${f.nomor}` : f.nomor}</span>
                  {f.status !== "berlaku" && (
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${f.status === "dicabut" ? "bg-cabut-soft text-cabut" : "bg-review-soft text-review"}`}>{f.status === "dicabut" ? "Dicabut" : "Diubah"}</span>
                  )}
                </div>
                <h1 data-pagefind-meta="title" className="m-0 text-[28px] sm:text-[44px] leading-[1.15] sm:leading-[1.1] font-extrabold tracking-[-0.02em] sm:tracking-[-0.025em] max-w-[720px] text-balance">{f.judul}</h1>
              </div>
            </div>
            {tanggal && (
              <p className="m-0 flex items-center gap-2 text-[13px] sm:text-[15px] text-on-brand">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="hidden sm:block flex-none"><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>
                <span>Ditetapkan <time dateTime={f.tanggal_masehi ?? undefined}>{tanggal}</time></span>
              </p>
            )}
            {(f.industri.length > 0 || f.akad.length > 0) && (
              <div className="flex flex-wrap gap-1.5" data-pagefind-ignore="all">
                {f.industri.map((i) => <ChipHero key={i} href={`/industri/${i}/`}>{namaIndustri(i)}</ChipHero>)}
                {f.akad.map((a) => <ChipHero key={a} href={`/fatwa/?akad=${a}`}>Akad {namaAkad(a)}</ChipHero>)}
              </div>
            )}
            {f.verifikasi.status !== "terverifikasi" && (
              <div role="note" className="max-w-[640px] mt-1 flex gap-3 items-start rounded-xl bg-white/[.08] border border-white/20 px-3.5 sm:px-[18px] py-3 sm:py-3.5 text-[13px] sm:text-sm leading-relaxed text-on-brand" data-pagefind-ignore="all">
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#FFE27A" strokeWidth="2" strokeLinecap="round" className="flex-none mt-0.5"><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8v.01" /></svg>
                <p className="m-0">
                  <strong className="text-white">{f.verifikasi.status === "draft" ? "Draft otomatis." : "Sedang ditinjau."}</strong> Teks hasil ekstraksi mesin ({METODE[f.ekstraksi.metode]}) dan belum diverifikasi 2 orang. Cocokkan dengan PDF resmi sebelum mengutip.
                  {ocr && " Teks Arab dalil belum diekstrak; lihat PDF."}
                  {f.verifikasi.catatan && <> {f.verifikasi.catatan}</>}
                </p>
              </div>
            )}
          </div>
          <StatusVerifikasi f={f} koreksi={koreksi} />
        </div>
      </section>

      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-4 sm:pt-7 pb-16 grid gap-3 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_300px] items-start"
        data-pagefind-meta={`lembaga:${namaLembaga(f.lembaga)}`}>
        <StatusVerifikasi f={f} koreksi={koreksi} mobile />

        <article className="min-w-0 flex flex-col gap-2.5 sm:gap-3 mt-3 sm:mt-0" data-pagefind-body>
          <div className="flex items-center justify-between px-0.5 pb-1" data-pagefind-ignore="all">
            <p className="m-0 text-lg sm:text-xl font-bold">Isi fatwa</p>
            <AccordionControls />
          </div>

          {f.ringkasan_awam && (
            <section className="px-5 py-4 rounded-2xl bg-white border border-dashed border-line-2 flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-muted">Ringkasan awam · dibuat AI, bukan isi fatwa</span>
              <p className="m-0 text-[17px]">{f.ringkasan_awam}</p>
            </section>
          )}

          {f.menimbang.length > 0 && <Bagian id="menimbang" title="Menimbang" ringkas={`${f.menimbang.length} butir`}>
            <ol type="a" className="m-0 pl-6 flex flex-col gap-2 list-[lower-alpha] text-[15px] sm:text-base leading-[1.75] text-[#1A2040]">
              {f.menimbang.map((m, i) => <li key={i}>{m}</li>)}
            </ol>
          </Bagian>}

          {f.mengingat.length > 0 && <Bagian id="mengingat" title="Mengingat" ringkas={`${f.mengingat.length} dalil`}>
            {f.mengingat.map((d, i) => (
              <div key={i} className="p-4 sm:p-5 rounded-xl bg-bg flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-brand">{JENIS[d.jenis]} · {d.rujukan.replace(/:\s*$/, "")}</span>
                  {(d.arab || d.terjemah) && <CopyButton text={[d.rujukan, d.arab, d.terjemah].filter(Boolean).join("\n")} />}
                </div>
                {d.arab
                  ? <p lang="ar" dir="rtl" className="m-0 font-arab text-[26px] sm:text-[30px] leading-[1.9] text-right whitespace-pre-line">{d.arab}</p>
                  : ocr && <p className="m-0 text-sm text-muted italic">Teks Arab: lihat PDF resmi.</p>}
                {d.terjemah && <p className="m-0 text-ink-2 whitespace-pre-line">{d.terjemah}</p>}
              </div>
            ))}
          </Bagian>}

          {f.memperhatikan.length > 0 && (
            <Bagian id="memperhatikan" title="Memperhatikan" ringkas={`${f.memperhatikan.length} butir`}>
              <ol className="m-0 pl-6 flex flex-col gap-2 list-decimal text-[15px] sm:text-base leading-[1.75] text-[#1A2040]">
                {f.memperhatikan.map((m, i) => <li key={i} className="[&_p]:inline">{m}</li>)}
              </ol>
            </Bagian>
          )}

          {!terstruktur && (
            <Bagian id="teks" title="Teks lengkap" open>
              <p className="m-0 text-sm text-muted">Struktur fatwa ini belum terbaca otomatis, jadi seluruh teks hasil ekstraksi ditampilkan apa adanya. Cocokkan dengan PDF resmi.</p>
              <div className="max-h-[70vh] overflow-y-auto p-4 rounded-xl bg-bg whitespace-pre-line text-[15px] leading-relaxed">{f.ekstraksi.catatan}</div>
            </Bagian>
          )}

          {terstruktur && <Bagian id="ketentuan" title="Ketentuan" open padat ringkas={`${ketentuan.length} bagian · ${nButir} butir`}>
            <BagianLebih total={ketentuan.length}>
              {ketentuan.map((k, n) => (
                <div key={k.idx} id={`ketentuan-${k.idx + 1}`} className={`scroll-mt-20 ${n > 0 ? "border-t border-line-soft" : ""}`}>
                  <h3 className="m-0 px-3.5 sm:px-[22px] pt-3.5 sm:pt-4 pb-1 text-sm sm:text-[15px] font-bold text-ink">
                    <span className="text-brand">{k.bab}</span>{k.judul && ` — ${k.judul}`}
                  </h3>
                  {k.butir.length > 0 && (
                    <ol className="list-none m-0 p-0">
                      {k.butir.map((b, i) => (
                        <li key={i} id={`ketentuan-${k.idx + 1}-${i + 1}`} className={`scroll-mt-20 flex gap-2.5 sm:gap-4 items-start pl-3.5 pr-1.5 sm:px-[22px] py-3 sm:py-3.5 ${i > 0 ? "border-t border-line-soft" : ""}`}>
                          <a href={`#ketentuan-${k.idx + 1}-${i + 1}`} className="flex-none w-[22px] sm:w-8 pt-0.5 font-mono text-[13px] sm:text-sm font-semibold text-brand no-underline">{k.butir.length > 1 ? `${i + 1}.` : "§"}</a>
                          <div className="flex-1 min-w-0 text-[15px] sm:text-base leading-[1.7] sm:leading-[1.75] text-[#1A2040]"><Butir text={b} /></div>
                          <span data-pagefind-ignore="all" className="-my-1"><CopyButton compact label="Salin butir ini" text={`${f.nomor}, ${k.bab}${k.butir.length > 1 ? ` angka ${i + 1}` : ""}: ${b}`} /></span>
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              ))}
            </BagianLebih>
          </Bagian>}

          {nRelasi > 0 && (
            <section aria-labelledby="relasi" className="p-4 sm:p-[22px] bg-white border border-line rounded-2xl flex flex-col gap-3" data-pagefind-ignore="all">
              <h2 id="relasi" className="m-0 text-base sm:text-lg font-bold">Relasi resmi</h2>
              <div className="grid gap-2.5 grid-cols-[repeat(auto-fit,minmax(220px,1fr))]">
                {relasi.filter(([, ids]) => ids.length).map(([label, ids]) => (
                  <div key={label} className="px-4 py-3 rounded-xl bg-bg flex flex-col gap-1">
                    <span className="text-[13px] text-muted">{label}</span>
                    {ids.map((id) => {
                      const r = getFatwa(id);
                      return <Link key={id} href={`/fatwa/${id}/`} className="font-semibold">{r ? `${r.nomor} — ${r.judul}` : id}</Link>;
                    })}
                  </div>
                ))}
              </div>
            </section>
          )}
        </article>

        <aside aria-label="Sumber" className="lg:row-span-2 lg:sticky lg:top-20 mt-3 lg:mt-0 flex flex-col gap-3" data-pagefind-ignore="all">
          <div className="p-4 sm:p-5 bg-white border border-line rounded-2xl flex flex-col gap-3.5 sm:gap-4">
            <span className="text-xs sm:text-[13px] font-bold uppercase tracking-[0.06em] text-brand">Sumber</span>
            <a href={f.sumber.url_pdf} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-ink no-underline group/pdf">
              <span aria-hidden="true" className="flex-none w-9 h-9 rounded-[9px] bg-brand text-white flex items-center justify-center"><IkonFatwa size={16} /></span>
              <span className="flex flex-col">
                <strong className="text-sm group-hover/pdf:text-brand">PDF resmi ↗</strong>
                <span className="text-xs text-muted">{pdfHost}</span>
              </span>
            </a>
            <dl className="m-0 flex flex-col gap-3 text-[13px]">
              {f.sumber.teks_dari && (
                <div className="flex flex-col gap-1"><dt className="text-muted">Teks dari</dt><dd className="m-0"><a href={f.sumber.teks_dari} target="_blank" rel="noopener noreferrer" className="font-semibold">TafsirQ ↗</a></dd></div>
              )}
              <div className="flex flex-col gap-1"><dt className="text-muted">SHA-256 PDF</dt>
                <dd className="m-0 font-mono text-[11px] leading-normal text-[#1A2040] break-all">{f.sumber.sha256 ?? "PDF resmi tidak tersedia (tautan rusak)"}</dd></div>
              <div className="flex flex-col gap-1"><dt className="text-muted">Ekstraksi</dt><dd className="m-0 text-[#1A2040]">{METODE[f.ekstraksi.metode]} · {f.ekstraksi.tanggal}</dd></div>
              <div className="flex flex-col gap-1"><dt className="text-muted">Data terbuka</dt>
                <dd className="m-0"><a href={`/data/fatwa/${f.id}.json`} download={`fatwa-${f.id}.json`} className="font-semibold">Unduh JSON fatwa ini</a></dd></div>
            </dl>
          </div>
        </aside>

        {sejenis.list.length > 0 && (
          <section aria-labelledby="sejenis" className="min-w-0 flex flex-col gap-2 sm:gap-3 mt-3 sm:mt-4" data-pagefind-ignore="all">
            <div className="flex flex-wrap items-baseline justify-between gap-2 px-0.5">
              <h2 id="sejenis" className="m-0 text-lg sm:text-xl font-bold">Fatwa sejenis</h2>
              {kat0 && <Link href={kat0.href} className="hidden sm:inline text-sm font-bold">Lihat semua di {kat0.label.replace(/^(Akad|Industri|Tema|Semua) /, "")} →</Link>}
            </div>
            <ul className="list-none m-0 p-0 grid gap-2 sm:gap-3 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))]">
              {sejenis.list.map((g) => (
                <li key={g.id} className="relative flex flex-col gap-2 sm:gap-2.5 p-3.5 sm:p-[18px] bg-white border border-line rounded-[14px] hover:border-[#B9BEF5]">
                  <span className="flex items-center gap-2"><BadgeLembaga l={g.lembaga} kecil /><span className="ml-auto"><PilVerif v={g.verifikasi.status} ringkas /></span></span>
                  <span className="font-mono text-xs sm:text-[13px] font-semibold text-brand">{g.nomor}</span>
                  <Link href={`/fatwa/${g.id}/`} className="text-[15px] sm:text-base leading-[1.4] font-bold text-ink no-underline hover:text-brand after:absolute after:inset-0 after:rounded-[inherit]">{g.judul}</Link>
                  {(g.tema || g.industri[0]) && <span className="hidden sm:inline self-start mt-auto px-2 py-0.5 rounded-md bg-[#F2F4FA] text-ink-2 text-xs font-medium">{g.tema ?? namaIndustri(g.industri[0])}</span>}
                </li>
              ))}
            </ul>
            {kat0 && (
              <Link href={kat0.href} className="sm:hidden flex items-center justify-center min-h-12 px-3.5 rounded-xl border border-line-2 bg-white text-brand text-sm font-bold no-underline">
                Lihat semua di {kat0.label.replace(/^(Akad|Industri|Tema|Semua) /, "")} →
              </Link>
            )}
            {sejenis.kategori.length > 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {sejenis.kategori.slice(1).map((k) => (
                  <Link key={k.href} href={k.href} className="inline-flex items-center gap-2 min-h-10 px-3.5 rounded-full border border-line bg-white text-sm text-ink no-underline hover:border-brand hover:text-brand">
                    {k.label}<span className="font-mono text-xs text-muted">{k.n}</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
        <BackToTop />
      </main>
    </LaporkanKoreksiProvider>
  );
}
