import type { Metadata } from "next";
import Link from "../../components/Link";
import IkonTopik from "../../components/IkonTopik";
import HeroArt from "../../components/HeroArt";
import PagefindSearch from "../../components/PagefindSearch";

export const metadata: Metadata = {
  title: "Cari isi fatwa",
  description: "Pencarian teks penuh atas judul, menimbang, dalil, ketentuan fatwa DSN-MUI dan Komisi Fatwa MUI, serta pasal kodifikasi.",
};

export default function Cari() {
  return (
    <>
      <section className="hero-bg text-white">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-7 pb-10 sm:pt-9 sm:pb-12 grid lg:grid-cols-[minmax(0,1fr)_300px] gap-x-10 items-center">
          <div className="flex flex-col gap-4">
            <nav aria-label="Remah roti" className="text-sm text-on-brand print:hidden" data-pagefind-ignore="all">
              <Link href="/" className="text-on-brand hover:text-accent">Beranda</Link>
              <span aria-hidden="true" className="mx-1.5 text-white/40">/</span>
              <span className="text-white">Cari</span>
            </nav>
            <div className="flex items-start gap-4">
              <span aria-hidden="true" className="flex-none flex items-center justify-center w-12 h-12 rounded-xl bg-white/10 border border-white/15 text-accent"><IkonTopik id="cari" size={26} /></span>
              <h1 className="m-0 font-extrabold text-[28px] sm:text-[40px] leading-[1.12] tracking-[-0.02em] text-balance">Cari isi <span className="text-accent">fatwa</span></h1>
            </div>
            <p className="m-0 max-w-[620px] text-[16px] sm:text-[17px] text-on-brand">
              Pencarian teks penuh atas judul, menimbang, dalil, ketentuan, dan pasal kodifikasi.
            </p>
          </div>
          {/* Ilustrasi kitab & bohlam seperti beranda, mengisi sisi kanan (tidak ada kartu angka di halaman ini) */}
          <HeroArt className="hidden lg:block w-full max-h-[260px]" />
        </div>
      </section>
      <main className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-6 sm:pt-8 pb-16 flex flex-col gap-5" data-pagefind-ignore="all">
        <PagefindSearch />
      </main>
    </>
  );
}
