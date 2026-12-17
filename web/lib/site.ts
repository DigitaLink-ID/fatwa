/**
 * Alamat situs produksi (mis. https://kodifikasi-fatwa.pages.dev), di-set saat build lewat
 * NEXT_PUBLIC_SITE_URL. Dipakai untuk canonical, Open Graph, JSON-LD, sitemap, dan llms.txt.
 * Kosong = tag yang butuh URL absolut tidak dibuat (lebih baik daripada menunjuk ke localhost).
 */
export const SITE = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

/** Gambar pratinjau Open Graph (app/og.png/route.tsx); kosong bila SITE tidak di-set. */
export const OG_IMAGES = SITE ? [{ url: "/og.png", width: 1200, height: 630, alt: "Kodifikasi Fatwa: fatwa DSN-MUI & Komisi Fatwa MUI, disusun per Buku, Bab, dan Pasal" }] : [];
