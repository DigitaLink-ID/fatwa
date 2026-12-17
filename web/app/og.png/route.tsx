import { ImageResponse } from "next/og";

// /og.png: gambar pratinjau saat tautan dibagikan (WhatsApp, X, LinkedIn, dst.), dibuat sekali saat
// build (statis). Dipasang di metadata hanya bila NEXT_PUBLIC_SITE_URL di-set (lihat lib/site.ts),
// karena og:image wajib URL absolut.
export const dynamic = "force-static";
const size = { width: 1200, height: 630 };

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72,
        background: "linear-gradient(160deg, #0B1BD6 0%, #0111BC 50%, #000C8A 100%)", color: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ width: 72, height: 72, borderRadius: 18, background: "#fff", color: "#0111BC", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, fontWeight: 800, borderBottom: "8px solid #37FF21" }}>§</div>
          <div style={{ fontSize: 40, fontWeight: 700 }}>Kodifikasi Fatwa</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: "#37FF21", letterSpacing: 2 }}>PROPOSAL KODIFIKASI INDEPENDEN</div>
          <div style={{ fontSize: 68, fontWeight: 800, lineHeight: 1.08, maxWidth: 980 }}>Fatwa DSN-MUI &amp; Komisi Fatwa MUI, disusun per Buku, Bab, dan Pasal.</div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#D3D6FF" }}>
          <span>Bisa dicari · tertaut ke PDF resmi · data terbuka</span>
          <span>Bukan situs resmi MUI</span>
        </div>
      </div>
    ),
    size,
  );
}
