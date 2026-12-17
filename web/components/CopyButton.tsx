"use client";
import { useState } from "react";

export default function CopyButton({ text, label = "Salin", compact = false }: { text: string; label?: string; compact?: boolean }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1600);
    } catch {
      /* clipboard ditolak: biarkan pengguna menyalin manual */
    }
  };
  const icon = (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {done ? <path d="M5 12l5 5L20 7" /> : <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a1 1 0 0 1 1-1h10" /></>}
    </svg>
  );
  if (compact)
    return (
      <button type="button" onClick={copy} aria-label={done ? "Tersalin" : label}
        className="flex-none w-11 h-11 rounded-lg text-muted hover:bg-bg flex items-center justify-center cursor-pointer">
        {icon}
      </button>
    );
  return (
    <button type="button" onClick={copy}
      className="flex items-center gap-1.5 min-h-10 px-3 border border-line rounded-lg bg-white text-ink text-sm cursor-pointer hover:border-line-2">
      {icon}{done ? "Tersalin" : label}
    </button>
  );
}
