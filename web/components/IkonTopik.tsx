/**
 * Ikon per topik: bidang industri (dipakai juga oleh Buku kodifikasi) dan tema fatwa Komisi.
 * Garis 24px, currentColor. Topik tak dikenal jatuh ke ikon Fatwa.
 */
import { IkonFatwa } from "./Ikon";

const D: Record<string, string> = {
  // bidang industri / Buku
  umum: "M12 3 3 7.5 12 12l9-4.5Z M3 12l9 4.5 9-4.5 M3 16.5 12 21l9-4.5",
  perbankan: "M3 9.5 12 4l9 5.5 M5 10.5v7 M9.5 10.5v7 M14.5 10.5v7 M19 10.5v7 M3 20h18",
  asuransi: "M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6Z M9 12l2 2 4-4",
  "pasar-modal": "M3 20h18 M4 16l5-5 4 3 7-8 M15 6h5v5",
  pegadaian: "M6.5 4h11L21 9l-9 11L3 9Z M3 9h18 M12 20 8.5 9 12 4l3.5 5Z",
  pembiayaan: "M3 6.5h18v11H3Z M14.5 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z M6.5 9.5v.01 M17.5 14.5v.01",
  fintech: "M7.5 3h9A1.5 1.5 0 0 1 18 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 19.5v-15A1.5 1.5 0 0 1 7.5 3Z M11 17.5h2",
  "dana-pensiun": "M3 12a9 9 0 0 1 18 0Z M12 12v6a2 2 0 0 1-4 0 M12 3v-.01",
  penjaminan: "M6 11h12v9H6Z M8.5 11V8a3.5 3.5 0 0 1 7 0v3 M12 14.5v2",
  "bisnis-riil": "M3 9 5 4h14l2 5 M3 9h18 M5 9v11h14V9 M10 20v-5h4v5",
  filantropi: "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z",
  halal: "M5 19c0-8 5-14 14-14 0 9-6 14-14 14Z M5 19l8-8",
  sengketa: "M12 4v16 M8 20h8 M5 7h14 M5 7l-2.5 6 M5 7l2.5 6 M19 7l-2.5 6 M19 7l2.5 6 M2.5 13a2.5 2.5 0 0 0 5 0Z M16.5 13a2.5 2.5 0 0 0 5 0Z",
  // halaman
  cari: "M17 11a6 6 0 1 1-12 0 6 6 0 0 1 12 0Z M20 20l-4.5-4.5",
  info: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M12 11v5 M12 7.5v.01",
  metodologi: "M10 6h10 M10 12h10 M10 18h10 M4 6l1.2 1.2L7.5 5 M4 12l1.2 1.2 2.3-2.2 M4 18l1.2 1.2 2.3-2.2",
  pemetaan: "M4 5h16v14H4Z M4 10h16 M4 14.5h16 M10 10v9",
  hilang: "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M9 9.5h.01 M15 9.5h.01 M8.5 16c1-1.3 2.2-2 3.5-2s2.5.7 3.5 2",
  // tema Komisi Fatwa
  "POM Iptek": "M9 3h6 M10 3v6l-5.5 9.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3 M7 15.5h10",
  "Sosial Kemasyarakatan": "M12 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6 M16 5.3a3 3 0 0 1 0 5.4 M18 14.4c1.8.8 3 2.6 3 4.6",
  Ibadah: "M6 13a6 6 0 0 1 12 0 M12 4.5V7 M4 13h16v7H4Z M10 20v-2.5a2 2 0 0 1 4 0V20",
  "Aqidah dan Aliran Keagamaan": "M14 4.5A8 8 0 1 0 19.5 15 6.5 6.5 0 0 1 14 4.5Z M18.5 5l.6 1.4 1.4.2-1 1 .3 1.4-1.3-.7-1.3.7.3-1.4-1-1 1.4-.2Z",
  "Bidang Sosial dan Budaya": "M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z M3 12h18 M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z",
};

/** Kode Buku kodifikasi → kunci ikon. */
export const IKON_BUKU: Record<string, string> = {
  I: "umum", II: "perbankan", III: "asuransi", IV: "pasar-modal", V: "pegadaian", VI: "pembiayaan", VII: "fintech",
  VIII: "dana-pensiun", IX: "penjaminan", X: "bisnis-riil", XI: "filantropi", XII: "halal", XIII: "sengketa",
};

export default function IkonTopik({ id, size = 24, className }: { id: string; size?: number; className?: string }) {
  const d = D[id];
  if (!d) return <IkonFatwa size={size} className={className} />;
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <path d={d} />
    </svg>
  );
}
