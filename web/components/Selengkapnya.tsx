"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Tombol "Baca selengkapnya" untuk pasal yang diringkas di mobile (lihat .pasal-badan di globals.css).
 * Diletakkan tepat setelah .pasal-badan; hanya tampil bila isinya benar-benar terpotong.
 */
export default function Selengkapnya() {
  const ref = useRef<HTMLButtonElement>(null);
  const [potong, setPotong] = useState(false);
  const [buka, setBuka] = useState(false);

  useEffect(() => {
    const badan = ref.current?.previousElementSibling as HTMLElement | null;
    if (!badan) return;
    const ukur = () => {
      if (badan.hasAttribute("data-buka")) return;
      const p = badan.scrollHeight > badan.clientHeight + 2;
      badan.toggleAttribute("data-potong", p);
      setPotong(p);
    };
    ukur();
    const ro = new ResizeObserver(ukur);
    ro.observe(badan);
    return () => ro.disconnect();
  }, []);

  const toggle = () => {
    const badan = ref.current?.previousElementSibling as HTMLElement | null;
    if (!badan) return;
    const baru = !buka;
    badan.toggleAttribute("data-buka", baru);
    setBuka(baru);
    if (!baru) {
      const li = badan.closest("li");
      if (li && li.getBoundingClientRect().top < 64) li.scrollIntoView({ block: "start" });
    }
  };

  return (
    <button ref={ref} type="button" hidden={!potong} aria-expanded={buka} onClick={toggle} className="pasal-lagi" data-pagefind-ignore="all">
      {buka ? "Ringkas" : "Baca selengkapnya"}
      <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={buka ? "rotate-180" : ""}><path d="m6 9 6 6 6-6" /></svg>
    </button>
  );
}
