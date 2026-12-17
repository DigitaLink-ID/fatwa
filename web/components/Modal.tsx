"use client";
import { useEffect, useRef } from "react";

/**
 * Overlay biasa (bukan <dialog>+showModal) -- native <dialog> masuk ke "top layer" browser yang
 * selalu di atas APAPUN termasuk popup/iframe tantangan hCaptcha, jadi widget captcha ketutup
 * atau malah bikin dialog-nya kelihatan hilang. Overlay manual ini satu stacking context biasa
 * (z-index normal), jadi hCaptcha bisa muncul benar di atasnya.
 */
export default function Modal({ terbuka, onTutup, children, lebar = 480 }: { terbuka: boolean; onTutup: () => void; children: React.ReactNode; lebar?: number }) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!terbuka) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onTutup(); };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [terbuka, onTutup]);

  if (!terbuka) return null;
  return (
    <div ref={overlayRef} onClick={(e) => { if (e.target === overlayRef.current) onTutup(); }}
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-4 bg-ink/40">
      {/* mobile: bottom sheet selebar layar; sm+: kartu di tengah */}
      <div role="dialog" aria-modal="true" style={{ maxWidth: lebar }}
        className="w-full sm:w-[calc(100vw-2rem)] max-h-[92vh] sm:max-h-[88vh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-line bg-white shadow-xl">
        {children}
      </div>
    </div>
  );
}

const TUTUP_OTOMATIS_MS = 3500;

/** Tutup modal otomatis beberapa saat setelah form berhasil dikirim. */
export function useTutupOtomatis(sukses: boolean, tutup: () => void, ms = TUTUP_OTOMATIS_MS) {
  const tutupRef = useRef(tutup);
  tutupRef.current = tutup;
  useEffect(() => {
    if (!sukses) return;
    const t = setTimeout(() => tutupRef.current(), ms);
    return () => clearTimeout(t);
  }, [sukses, ms]);
}

/** Header biru bersama semua modal form (Koreksi, Sudah cocok, Kirim kontribusi). */
export function HeaderModal({ ikon, judul, sub, subMobile, onTutup }: {
  ikon: React.ReactNode; judul: string; sub: string; subMobile: string; onTutup: () => void;
}) {
  return (
    <div className="relative flex items-start gap-3 px-5 sm:px-6 pt-5 sm:pt-6 pb-4 sm:pb-5 bg-brand text-white">
      <span aria-hidden="true" className="sm:hidden absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-white/40" />
      <span aria-hidden="true" className="flex-none w-9 h-9 sm:w-10 sm:h-10 mt-0.5 rounded-[10px] bg-white/15 border border-white/25 flex items-center justify-center">{ikon}</span>
      <div className="flex-1 min-w-0 flex flex-col gap-1">
        <h2 className="m-0 text-lg sm:text-xl font-bold text-white">{judul}</h2>
        <p className="m-0 text-xs sm:text-sm text-on-brand">
          <span className="sm:hidden">{subMobile}</span>
          <span className="hidden sm:inline">{sub}</span>
        </p>
      </div>
      <button type="button" onClick={onTutup} aria-label="Tutup"
        className="flex-none w-10 h-10 -mr-2 -mt-1 rounded-xl text-white hover:bg-white/15 flex items-center justify-center cursor-pointer">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
      </button>
    </div>
  );
}

/** Pengganti isi form setelah berhasil terkirim; modal menutup sendiri (lihat useTutupOtomatis). */
export function PanelSukses({ judul, pesan, onTutup, ms = TUTUP_OTOMATIS_MS }: { judul: string; pesan: React.ReactNode; onTutup: () => void; ms?: number }) {
  return (
    <div role="status" className="flex flex-col items-center text-center gap-3 px-6 pt-9 pb-7">
      <span aria-hidden="true" className="flex items-center justify-center w-14 h-14 rounded-full bg-ok-soft text-ok">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>
      </span>
      <h3 className="m-0 text-lg font-bold text-ink">{judul}</h3>
      <p className="m-0 max-w-[380px] text-sm leading-relaxed text-ink-2">{pesan}</p>
      <button type="button" onClick={onTutup} className="mt-2 h-11 px-6 rounded-xl border border-line bg-white text-sm font-semibold text-ink cursor-pointer hover:border-brand">Tutup</button>
      <span aria-hidden="true" className="w-24 h-1 rounded-full bg-line-soft overflow-hidden">
        <span className="block h-full bg-ok origin-left motion-safe:animate-[susut_linear_forwards]" style={{ animationDuration: `${ms}ms` }} />
      </span>
    </div>
  );
}
