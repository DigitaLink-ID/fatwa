"use client";
import { useCallback, useEffect, useState } from "react";

export const PER_HALAMAN = 20;

/** Nomor halaman yang ditampilkan: 1 … 4 5 6 … 22 */
export function rentang(cur: number, total: number): (number | "…")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const set = new Set([1, total, cur - 1, cur, cur + 1]);
  if (cur <= 3) [2, 3, 4].forEach((n) => set.add(n));
  if (cur >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => set.add(n));
  const nums = [...set].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  nums.forEach((n, i) => {
    if (i > 0 && n - nums[i - 1] > 1) out.push("…");
    out.push(n);
  });
  return out;
}

export const totalHalaman = (n: number, per = PER_HALAMAN) => Math.max(1, Math.ceil(n / per));
export const clampHal = (raw: string | null, total: number) => Math.min(Math.max(1, Number(raw) || 1), total);

/**
 * Nomor halaman di URL (?hal=N) tanpa useSearchParams, jadi halaman 1 tetap dirender statis
 * (tanpa Suspense) dan JS hanya mengganti halaman setelah dimuat.
 */
export function useHalUrl(total: number): [number, (n: number) => void] {
  const [hal, setHal] = useState(1);
  useEffect(() => {
    const baca = () => setHal(clampHal(new URLSearchParams(location.search).get("hal"), total));
    baca();
    window.addEventListener("popstate", baca);
    return () => window.removeEventListener("popstate", baca);
  }, [total]);
  const pindah = useCallback((n: number) => {
    const p = new URLSearchParams(location.search);
    if (n > 1) p.set("hal", String(n)); else p.delete("hal");
    const s = p.toString();
    history.pushState(null, "", s ? `${location.pathname}?${s}` : location.pathname);
    setHal(n);
  }, []);
  return [hal, pindah];
}

/** Gulir ke awal daftar setelah ganti halaman (tanpa lompatan bila sudah terlihat). */
export function gulirKe(el: HTMLElement | null) {
  if (!el) return;
  const top = el.getBoundingClientRect().top;
  if (top < 0 || top > window.innerHeight * 0.4) el.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function Pagination({ hal, total, jumlah, per = PER_HALAMAN, satuan = "fatwa", onPindah }: {
  hal: number; total: number; jumlah: number; per?: number; satuan?: string; onPindah: (n: number) => void;
}) {
  if (jumlah === 0) return null;
  const dari = (hal - 1) * per + 1;
  const sampai = Math.min(hal * per, jumlah);
  const tombol = "flex items-center justify-center min-w-11 min-h-11 px-3 rounded-lg border text-[15px] font-medium cursor-pointer";

  return (
    <nav aria-label="Halaman" className="flex flex-col items-center gap-3 pt-2">
      {total > 1 && (
        <div className="flex items-center gap-1.5">
          <button type="button" onClick={() => onPindah(hal - 1)} disabled={hal <= 1} aria-label="Halaman sebelumnya"
            className={`${tombol} border-line-2 bg-white text-ink disabled:opacity-40 disabled:cursor-not-allowed`}>
            <span aria-hidden="true">‹</span><span className="hidden sm:inline ml-1.5">Sebelumnya</span>
          </button>
          {/* Mobile: ringkas */}
          <span className="sm:hidden px-3 text-[15px] text-ink-2 tabular-nums" aria-live="polite">{hal} / {total}</span>
          {/* Layar lebar: nomor halaman */}
          <ol className="hidden sm:flex items-center gap-1.5 list-none m-0 p-0">
            {rentang(hal, total).map((n, i) =>
              n === "…" ? (
                <li key={`e${i}`} aria-hidden="true" className="px-1 text-muted">…</li>
              ) : (
                <li key={n}>
                  <button type="button" onClick={() => onPindah(n)} aria-current={n === hal ? "page" : undefined}
                    aria-label={`Halaman ${n}`}
                    className={`${tombol} tabular-nums ${n === hal ? "border-brand bg-brand text-white" : "border-line bg-white text-ink hover:border-brand"}`}>
                    {n}
                  </button>
                </li>
              ),
            )}
          </ol>
          <button type="button" onClick={() => onPindah(hal + 1)} disabled={hal >= total} aria-label="Halaman berikutnya"
            className={`${tombol} border-line-2 bg-white text-ink disabled:opacity-40 disabled:cursor-not-allowed`}>
            <span className="hidden sm:inline mr-1.5">Berikutnya</span><span aria-hidden="true">›</span>
          </button>
        </div>
      )}
      <p className="m-0 text-sm text-muted tabular-nums">
        Menampilkan {dari}–{sampai} dari {jumlah} {satuan}
      </p>
    </nav>
  );
}
