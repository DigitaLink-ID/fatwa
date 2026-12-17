"use client";
import { useEffect, useState } from "react";

/** Tombol melayang "kembali ke atas": muncul setelah menggulir ±1,5 layar. */
export default function BackToTop() {
  const [tampil, setTampil] = useState(false);

  useEffect(() => {
    let raf = 0;
    const cek = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => setTampil(window.scrollY > window.innerHeight * 1.5));
    };
    cek();
    window.addEventListener("scroll", cek, { passive: true });
    return () => { window.removeEventListener("scroll", cek); cancelAnimationFrame(raf); };
  }, []);

  const keAtas = () => {
    const halus = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: halus ? "smooth" : "auto" });
    // pindahkan fokus ke judul agar pengguna keyboard/pembaca layar ikut ke atas
    const h1 = document.querySelector("h1");
    if (h1) { h1.setAttribute("tabindex", "-1"); h1.focus({ preventScroll: true }); }
  };

  return (
    <button
      type="button"
      onClick={keAtas}
      aria-label="Kembali ke atas"
      title="Kembali ke atas"
      tabIndex={tampil ? 0 : -1}
      aria-hidden={!tampil}
      className={`fixed z-40 right-4 sm:right-6 bottom-[max(16px,env(safe-area-inset-bottom))] sm:bottom-6 flex items-center justify-center w-12 h-12 rounded-full bg-brand text-white shadow-lg shadow-ink/20 cursor-pointer transition-all duration-200 hover:bg-brand-dark focus-visible:outline-offset-4 ${
        tampil ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
      }`}
    >
      <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M5 12l7-7 7 7" />
      </svg>
    </button>
  );
}
