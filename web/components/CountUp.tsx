"use client";
import { useEffect, useRef } from "react";

/**
 * Angka yang menghitung naik saat pertama terlihat di layar.
 * HTML statis sudah berisi angka akhirnya (terbaca mesin pencari & tanpa JS);
 * animasi hanya mengganti teks sesaat, dan dilewati bila pengguna memilih reduced motion.
 */
export default function CountUp({ value, durasi = 1400 }: { value: number; durasi?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fmt = (n: number) => n.toLocaleString("id-ID");
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const t0 = performance.now();
      const step = (t: number) => {
        const p = Math.min(1, (t - t0) / durasi);
        el.textContent = fmt(Math.round(value * (1 - Math.pow(1 - p, 3))));
        if (p < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [value, durasi]);

  return <span ref={ref} className="tabular-nums">{value.toLocaleString("id-ID")}</span>;
}
