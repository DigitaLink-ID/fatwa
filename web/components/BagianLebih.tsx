"use client";
import { useEffect, useId, useState } from "react";

/**
 * Menampilkan `batas` anak pertama, sisanya disembunyikan lewat CSS (tetap ada di HTML untuk
 * mesin pencari, Pagefind, dan cetak) sampai tombol "Tampilkan n bagian lainnya" ditekan.
 * Tautan #ketentuan-5-2 ke bagian tersembunyi otomatis membuka semuanya.
 */
export default function BagianLebih({ total, batas = 3, satuan = "bagian", children }: {
  total: number; batas?: number; satuan?: string; children: React.ReactNode;
}) {
  const id = useId().replace(/:/g, "");
  const [semua, setSemua] = useState(false);
  const sisa = total - batas;

  useEffect(() => {
    const cek = () => {
      const h = decodeURIComponent(location.hash.slice(1));
      const el = h && document.getElementById(h);
      if (el && document.getElementById(id)?.contains(el)) {
        setSemua(true);
        requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
      }
    };
    cek();
    window.addEventListener("hashchange", cek);
    return () => window.removeEventListener("hashchange", cek);
  }, [id]);

  if (sisa <= 0) return <>{children}</>;
  return (
    <>
      {!semua && <style>{`@media screen{#${id}>:nth-child(n+${batas + 1}){display:none}}`}</style>}
      <div id={id} data-lebih className="contents">{children}</div>
      <div className="px-4 sm:px-[22px] pt-3.5 pb-4 sm:pb-5 border-t border-line-soft print:hidden" data-pagefind-ignore="all">
        <button type="button" aria-expanded={semua} aria-controls={id} onClick={() => setSemua((v) => !v)}
          className="w-full h-12 rounded-xl border border-line-2 bg-white text-brand text-sm sm:text-[15px] font-semibold cursor-pointer hover:border-brand">
          {semua ? "Ringkas" : `Tampilkan ${sisa} ${satuan} lainnya`}
        </button>
      </div>
    </>
  );
}
