"use client";
import { useEffect, useState } from "react";

const SEL = "details[data-acc]";
const semua = () => [...document.querySelectorAll<HTMLDetailsElement>(SEL)];

/** Buka bagian (accordion) yang memuat elemen tujuan sebuah #anchor, lalu gulir ke sana. */
function bukaTujuan(hash: string, gulir: boolean) {
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  if (!id) return;
  const el = document.getElementById(id);
  const d = el?.closest<HTMLDetailsElement>(SEL);
  if (!el || !d) return;
  if (!d.open) d.open = true;
  if (gulir) requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
}

/**
 * Tombol "Buka semua / Tutup semua" untuk bagian fatwa, plus:
 *  - tautan #menimbang, #ketentuan-1-2, dst. membuka bagiannya dulu;
 *  - saat dicetak, semua bagian dibuka.
 */
export default function AccordionControls() {
  const [semuaTerbuka, setSemuaTerbuka] = useState(false);

  useEffect(() => {
    const sinkron = () => setSemuaTerbuka(semua().every((d) => d.open));
    sinkron();
    bukaTujuan(location.hash, true);

    const onHash = () => bukaTujuan(location.hash, true);
    // klik tautan ke hash yang sama tidak memicu hashchange, jadi tangani kliknya juga
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href^='#']");
      if (a) bukaTujuan(a.getAttribute("href")!, false);
    };
    const onToggle = (e: Event) => { if ((e.target as Element).matches?.(SEL)) sinkron(); };
    let sebelumCetak: boolean[] = [];
    const onBeforePrint = () => { sebelumCetak = semua().map((d) => d.open); semua().forEach((d) => (d.open = true)); };
    const onAfterPrint = () => semua().forEach((d, i) => (d.open = sebelumCetak[i] ?? d.open));

    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick);
    document.addEventListener("toggle", onToggle, true);
    window.addEventListener("beforeprint", onBeforePrint);
    window.addEventListener("afterprint", onAfterPrint);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick);
      document.removeEventListener("toggle", onToggle, true);
      window.removeEventListener("beforeprint", onBeforePrint);
      window.removeEventListener("afterprint", onAfterPrint);
    };
  }, []);

  const ubah = () => {
    const buka = !semuaTerbuka;
    semua().forEach((d) => (d.open = buka));
    setSemuaTerbuka(buka);
  };

  return (
    <button type="button" onClick={ubah} aria-pressed={semuaTerbuka}
      className="self-end flex items-center gap-1.5 min-h-10 px-3 rounded-lg text-sm font-medium text-brand hover:bg-brand-soft cursor-pointer">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        {semuaTerbuka ? <path d="m7 15 5-5 5 5M7 9l5-5 5 5" /> : <path d="m7 9 5 5 5-5M7 15l5 5 5-5" />}
      </svg>
      {semuaTerbuka ? "Tutup semua bagian" : "Buka semua bagian"}
    </button>
  );
}
