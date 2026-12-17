"use client";
import { useState } from "react";

/** Tombol persegi "salin tautan halaman ini" (tanpa #hash), sama seperti di hero Detail Buku. */
export default function SalinTautan({ label }: { label: string }) {
  const [tersalin, setTersalin] = useState(false);
  const salin = async () => {
    try { await navigator.clipboard.writeText(location.href.split("#")[0]); setTersalin(true); setTimeout(() => setTersalin(false), 2000); } catch {}
  };
  return (
    <button type="button" onClick={salin} aria-label={tersalin ? "Tautan tersalin" : `Salin tautan ${label}`} title={tersalin ? "Tersalin" : "Salin tautan"}
      className={`flex-none w-12 h-12 rounded-xl border flex items-center justify-center cursor-pointer ${tersalin ? "border-ok text-ok bg-ok-soft" : "border-line-2 bg-white text-brand hover:border-brand"}`}>
      {tersalin
        ? <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><path d="m5 12 5 5 9-10" /></svg>
        : <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1" /><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1" /></svg>}
    </button>
  );
}
