/**
 * Ikon konsep situs, dipakai konsisten di semua halaman:
 *   Buku  → bagian kodifikasi (Buku I–XIII)
 *   Fatwa → dokumen fatwa (DSN-MUI / Komisi Fatwa MUI), lembar bertanda bulan sabit
 *   Pasal → norma dalam kodifikasi (tanda §)
 * Garis 24px, warna mengikuti currentColor.
 */
type P = { size?: number; className?: string };

const svg = (size: number, className: string | undefined, children: React.ReactNode) => (
  <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);

export function IkonBuku({ size = 24, className }: P) {
  return svg(size, className, <>
    <path d="M12 7.5C10.2 5.6 7.4 5 3.5 5.2v13c3.9-.2 6.7.4 8.5 2.3 1.8-1.9 4.6-2.5 8.5-2.3v-13C16.6 5 13.8 5.6 12 7.5Z" />
    <path d="M12 7.5v13" />
  </>);
}

export function IkonFatwa({ size = 24, className }: P) {
  return svg(size, className, <>
    <path d="M14 2.8H7a2 2 0 0 0-2 2v14.4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7.8Z" />
    <path d="M14 2.8v5h5" />
    <path d="M13.6 15.2a3 3 0 1 1-2.4-4.7 2.4 2.4 0 0 0 2.4 4.7Z" />
  </>);
}

export function IkonPasal({ size = 24, className }: P) {
  return svg(size, className, <>
    <path d="M15.5 5.5C14.7 4.2 13.5 3.5 12 3.5c-1.9 0-3.3 1.1-3.3 2.7 0 3.6 7.1 3.1 7.1 6.9 0 1.3-.9 2.3-2.3 2.6" />
    <path d="M8.5 18.5c.8 1.3 2 2 3.5 2 1.9 0 3.3-1.1 3.3-2.7 0-3.6-7.1-3.1-7.1-6.9 0-1.3.9-2.3 2.3-2.6" />
  </>);
}

const IKON = { buku: IkonBuku, fatwa: IkonFatwa, pasal: IkonPasal } as const;
type Jenis = keyof typeof IKON;

/** Ubin ikon di samping judul halaman/section. */
export function Ubin({ jenis, besar = false }: { jenis: Jenis; besar?: boolean }) {
  const I = IKON[jenis];
  return (
    <span className={`flex-none flex items-center justify-center rounded-xl bg-brand-soft text-brand ${besar ? "w-12 h-12" : "w-10 h-10"}`}>
      <I size={besar ? 26 : 22} />
    </span>
  );
}

/** Hitungan kecil berikon, mis. "§ 631" (pasal) atau "📄 82" (fatwa). Satuan tetap terbaca pembaca layar. */
export function Jumlah({ jenis, n, className = "" }: { jenis: Jenis; n: number; className?: string }) {
  const I = IKON[jenis];
  return (
    <span className={`inline-flex items-center gap-1 font-mono text-[13px] text-muted ${className}`}>
      <I size={15} />
      {n.toLocaleString("id-ID")}
      <span className="sr-only"> {jenis}</span>
    </span>
  );
}

/** Label nomor pasal: "§ 12" (dulu "Psl 12"). */
export function NoPasal({ n }: { n: number | string }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      <IkonPasal size={14} />
      <span className="sr-only">Pasal </span>
      {n}
    </span>
  );
}
