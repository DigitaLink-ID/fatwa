"use client";
import { useState } from "react";
import { useHcaptchaWidget } from "../lib/hcaptcha";
import Modal from "./Modal";

const WEB3FORMS_KEY = "dd1706d6-fb1f-4bd4-9702-2b9dd35473b9";
const JENIS = ["Tugas kuliah", "Verifikasi fatwa", "Koreksi teks", "Usulan kodifikasi", "Lainnya"];

/**
 * Form kontribusi umum (tugas kuliah, verifikasi, koreksi) ke email Digitalink lewat web3forms,
 * sama seperti LaporkanKoreksi/KonfirmasiVerifikasi. Berkas tidak diunggah langsung (web3forms gratis
 * tak mendukung lampiran): kontributor menempelkan tautan Google Drive/Docs.
 */
export default function KirimKontribusi({ className = "", children }: { className?: string; children: React.ReactNode }) {
  const [terbuka, setTerbuka] = useState(false);
  const [f, setF] = useState({ nama: "", email: "", asal: "", jenis: JENIS[0], tautan: "", pesan: "" });
  const [status, setStatus] = useState<"diam" | "kirim" | "sukses" | "gagal">("diam");
  const captcha = useHcaptchaWidget();
  const ubah = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((v) => ({ ...v, [k]: e.target.value }));

  const buka = () => { setTerbuka(true); captcha.pasang(); };
  const tutup = () => { setTerbuka(false); setStatus("diam"); };

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("kirim");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY,
          subject: `Kontribusi (${f.jenis}) -- ${f.nama}`,
          name: f.nama, email: f.email, asal: f.asal || "-", jenis: f.jenis, tautan: f.tautan || "-",
          message: f.pesan || "(tanpa catatan)",
          "h-captcha-response": captcha.token,
        }),
      });
      const data = await res.json();
      setStatus(data.success ? "sukses" : "gagal");
    } catch {
      setStatus("gagal");
    } finally {
      captcha.reset();
    }
  };

  const input = "p-2.5 rounded-lg border border-line text-sm bg-white";
  return (
    <>
      <button type="button" onClick={buka} className={className}>{children}</button>
      <Modal terbuka={terbuka} onTutup={tutup}>
        <form onSubmit={kirim} className="flex flex-col gap-3 p-5 text-ink text-left font-normal">
          <div className="flex items-start justify-between gap-3">
            <div className="flex flex-col gap-0.5">
              <h3 className="m-0 text-lg font-semibold">Kirim kontribusi</h3>
              <p className="m-0 text-[13px] text-muted">Tugas, hasil verifikasi, atau koreksi. Kami balas lewat email.</p>
            </div>
            <button type="button" onClick={tutup} aria-label="Tutup"
              className="flex-none w-9 h-9 rounded-lg text-muted hover:bg-bg flex items-center justify-center cursor-pointer">✕</button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm">Nama<input required value={f.nama} onChange={ubah("nama")} className={input} /></label>
            <label className="flex flex-col gap-1 text-sm">Email<input type="email" required value={f.email} onChange={ubah("email")} className={input} /></label>
          </div>
          <label className="flex flex-col gap-1 text-sm">
            Asal <span className="text-muted font-normal">(kampus/prodi/angkatan, opsional)</span>
            <input value={f.asal} onChange={ubah("asal")} placeholder="mis. S2 Ekonomi Syariah PTIQ 2026/2027" className={input} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Jenis kontribusi
            <select value={f.jenis} onChange={ubah("jenis")} className={input}>
              {JENIS.map((j) => <option key={j}>{j}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Tautan dokumen <span className="text-muted font-normal">(Google Drive/Docs, pastikan bisa dibuka)</span>
            <input type="url" value={f.tautan} onChange={ubah("tautan")} placeholder="https://docs.google.com/…" className={input} />
          </label>
          <label className="flex flex-col gap-1 text-sm">
            Catatan <span className="text-muted font-normal">(fatwa/Buku yang dibahas, ringkasan temuan)</span>
            <textarea rows={3} value={f.pesan} onChange={ubah("pesan")} className={`${input} resize-y`} />
          </label>
          <div ref={captcha.ref} />
          <button type="submit" disabled={!captcha.token || status === "kirim" || status === "sukses"}
            className="self-start min-h-11 px-5 rounded-lg bg-brand text-white text-sm font-semibold cursor-pointer disabled:opacity-60">
            {status === "kirim" ? "Mengirim…" : status === "sukses" ? "Terkirim ✓" : "Kirim"}
          </button>
          {status === "gagal" && <p className="m-0 text-sm text-cabut">Gagal mengirim. Coba lagi, atau email ke info@digitalink.id.</p>}
          {status === "sukses" && <p className="m-0 text-sm text-ok">Terima kasih! Kontribusi Anda sudah kami terima.</p>}
        </form>
      </Modal>
    </>
  );
}
