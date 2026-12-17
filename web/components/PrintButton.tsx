"use client";

export default function PrintButton({ sebelumBuka }: { sebelumBuka?: () => Promise<void> } = {}) {
  const cetak = async () => {
    // Konten yang masih di-fetch on-demand dimuat semua dulu (opsional), baru <details>
    // tertutup dibuka -- kalau tidak, halaman tercetak bisa kosong untuk bagian yang belum dibuka.
    if (sebelumBuka) await sebelumBuka();
    // <details> tertutup tidak dirender browser saat cetak walau ada CSS override -- buka semua
    // dulu, lalu kembalikan ke kondisi semula setelah dialog cetak ditutup.
    const list = document.querySelectorAll<HTMLDetailsElement>("main details:not([open])");
    list.forEach((d) => d.setAttribute("data-was-closed", ""));
    list.forEach((d) => (d.open = true));
    const kembalikan = () => {
      document.querySelectorAll<HTMLDetailsElement>("main details[data-was-closed]").forEach((d) => {
        d.open = false;
        d.removeAttribute("data-was-closed");
      });
      window.removeEventListener("afterprint", kembalikan);
    };
    window.addEventListener("afterprint", kembalikan);
    window.print();
  };
  return (
    <button
      type="button"
      onClick={cetak}
      className="flex items-center gap-2 min-h-11 px-4 rounded-lg border border-line bg-white text-sm font-semibold text-ink hover:border-brand hover:text-brand cursor-pointer"
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="6 9 6 2 18 2 18 9" /><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" /><rect x="6" y="14" width="12" height="8" />
      </svg>
      Cetak / Simpan PDF
    </button>
  );
}
