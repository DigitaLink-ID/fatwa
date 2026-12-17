"use client";
import { useCallback, useRef, useState } from "react";

export const HCAPTCHA_SITE_KEY = "50b2fe65-b00b-4b9e-ad62-3ba471098be2";

declare global {
  interface Window {
    hcaptcha?: {
      render: (el: HTMLElement, opts: Record<string, unknown>) => string;
      reset: (id: string) => void;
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

/** Widget hCaptcha terpasang on-demand ke sebuah <div ref={ref}>. Panggil pasang() saat modal
 * dibuka, reset() setelah submit (token hCaptcha sekali pakai & kedaluwarsa ~2 menit). */
export function useHcaptchaWidget() {
  const ref = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [token, setToken] = useState("");

  const pasang = useCallback(() => {
    hcaptchaSiap().then(() => {
      if (widgetId.current === null && ref.current && window.hcaptcha) {
        widgetId.current = window.hcaptcha.render(ref.current, {
          sitekey: HCAPTCHA_SITE_KEY,
          callback: (t: string) => setToken(t),
          "expired-callback": () => setToken(""),
        });
      }
    });
  }, []);

  const reset = useCallback(() => {
    if (widgetId.current !== null) window.hcaptcha?.reset(widgetId.current);
    setToken("");
  }, []);

  return { ref, token, pasang, reset };
}
