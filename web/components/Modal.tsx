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
