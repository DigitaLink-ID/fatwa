"use client";
import { useCallback, useRef, useState } from "react";

export const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

declare global {
  interface Window {
    hcaptcha?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id: string) => void;
      remove?: (id: string) => void;
    };
    onHcaptchaLoad?: () => void;
  }
}

let siap: Promise<void> | null = null;

/** Suntik script hCaptcha cuma sekali, cuma saat benar-benar dibutuhkan (modal dibuka) --
 * bukan di setiap halaman, biar tidak nambah beban ke pengunjung yang tidak pernah lapor/konfirmasi. */
function hcaptchaSiap(): Promise<void> {
  if (window.hcaptcha) return Promise.resolve();
  if (siap) return siap;
  siap = new Promise((resolve) => {
    window.onHcaptchaLoad = () => resolve();
    const s = document.createElement("script");
    s.src = "https://js.hcaptcha.com/1/api.js?onload=onHcaptchaLoad&render=explicit";
    s.async = true;
    s.defer = true;
    document.head.appendChild(s);
  });
  return siap;
}

/** Widget hCaptcha untuk sebuah `<div ref={ref}>`. `ref` adalah callback ref: widget dirender
 * setiap kali div itu masuk DOM (modal dibuka lagi, form ditampilkan lagi setelah sukses) dan
 * dibersihkan saat div dilepas. Dulu widget hanya dirender sekali per halaman, sehingga modal yang
 * dibuka kedua kalinya tidak punya captcha dan tombol Kirim tidak pernah aktif.
 * Panggil pasang() saat modal dibuka untuk mulai memuat script; reset() setelah submit
 * (token hCaptcha sekali pakai & kedaluwarsa ~2 menit). */
export function useHcaptchaWidget() {
  const widgetId = useRef<string | null>(null);
  const [token, setToken] = useState("");

  const ref = useCallback((el: HTMLDivElement | null) => {
    if (!el) {
      if (widgetId.current !== null) {
        try { window.hcaptcha?.remove?.(widgetId.current); } catch { /* widget sudah hilang bersama DOM-nya */ }
      }
      widgetId.current = null;
      setToken("");
      return;
    }
    hcaptchaSiap().then(() => {
      if (!el.isConnected || !window.hcaptcha || el.childElementCount > 0) return;
      widgetId.current = window.hcaptcha.render(el, {
        sitekey: HCAPTCHA_SITE_KEY,
        callback: (t: string) => setToken(t),
        "expired-callback": () => setToken(""),
      });
    });
  }, []);

  const pasang = useCallback(() => { void hcaptchaSiap(); }, []);

  const reset = useCallback(() => {
    if (widgetId.current !== null) window.hcaptcha?.reset(widgetId.current);
    setToken("");
  }, []);

  return { ref, token, pasang, reset };
}
