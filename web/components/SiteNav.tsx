"use client";
import Link from "./Link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

type Item = { href: string; label: string };

const ikonBtn =
  "flex items-center justify-center w-11 h-11 rounded-full text-ink-2 no-underline hover:bg-brand-soft hover:text-brand";

function IkonCari() {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

/**
 * Menu utama. Desktop: tautan teks + ikon Cari (GitHub cukup di footer).
 * Mobile: ikon Cari selalu tampil di samping burger; tautan lain di panel burger.
 */
export default function SiteNav({ items }: { items: Item[] }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const aktif = (href: string) => pathname.startsWith(href);
  const cariAktif = aktif("/cari/");

  return (
    <>
      <nav aria-label="Navigasi utama" className="hidden md:flex items-center gap-1 mr-2">
        {items.map((n) => (
          <Link
            key={n.href}
            href={n.href}
            aria-current={aktif(n.href) ? "page" : undefined}
            className="relative px-3 py-2 rounded-lg no-underline font-medium text-ink-2 hover:text-brand aria-[current=page]:text-brand after:absolute after:left-3 after:right-3 after:bottom-0 after:h-0.5 after:rounded-full after:bg-brand after:scale-x-0 after:transition-transform aria-[current=page]:after:scale-x-100"
          >
            {n.label}
          </Link>
        ))}
      </nav>

      <div className="flex items-center gap-0.5 -mr-2">
        <Link
          href="/cari/"
          aria-label="Cari fatwa"
          aria-current={cariAktif ? "page" : undefined}
          className={`${ikonBtn} ${cariAktif ? "bg-brand-soft text-brand" : ""}`}
        >
          <IkonCari />
        </Link>
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          className={`${ikonBtn} md:hidden cursor-pointer`}
        >
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 8h16M4 16h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <nav id="menu-mobile" aria-label="Navigasi utama" className="md:hidden basis-full flex flex-col pt-2 pb-3 border-t border-line-soft">
          {items.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              aria-current={aktif(n.href) ? "page" : undefined}
              className="flex items-center min-h-12 px-3 -mx-1 rounded-lg no-underline text-[17px] font-medium text-ink hover:bg-brand-soft aria-[current=page]:text-brand aria-[current=page]:bg-brand-soft"
            >
              {n.label}
            </Link>
          ))}
        </nav>
      )}
    </>
  );
}
