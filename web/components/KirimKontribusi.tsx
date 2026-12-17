"use client";
import { useCallback, useState } from "react";
import { useHcaptchaWidget } from "../lib/hcaptcha";
import Modal, { HeaderModal, PanelSukses, useTutupOtomatis } from "./Modal";

const WEB3FORMS_KEY = "dd1706d6-fb1f-4bd4-9702-2b9dd35473b9";
const JENIS = ["Tugas kuliah", "Verifikasi fatwa", "Koreksi teks", "Usulan kodifikasi", "Lainnya"];

const field = "h-12 px-3.5 rounded-xl border border-line text-[15px] text-ink bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
const opsional = <span className="font-medium text-muted"> (opsional)</span>;

function IkonKirim() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 2 11 13" /><path d="M22 2 15 22l-4-9-9-4 20-7Z" />
    </svg>
  );
}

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
  const ubah = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF((v) => ({ ...v, [k]: e.target.value }));

  const buka = () => { setStatus("diam"); setTerbuka(true); captcha.pasang(); };
  const tutup = useCallback(() => { setTerbuka(false); setStatus("diam"); }, []);
  useTutupOtomatis(status === "sukses", tutup);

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
      if (data.success) setF((v) => ({ ...v, tautan: "", pesan: "" }));
    } catch {
      setStatus("gagal");
    } finally {
      captcha.reset();
    }
  };

  return (
    <>
      <button type="button" onClick={buka} className={className}>{children}</button>
      <Modal terbuka={terbuka} onTutup={tutup} lebar={600}>
        <form onSubmit={kirim} className="flex flex-col text-ink text-left font-normal">
          <HeaderModal onTutup={tutup} judul="Kirim kontribusi" ikon={<IkonKirim />}
            subMobile="Kami balas lewat email"
            sub="Tugas kuliah, hasil verifikasi, koreksi, atau usulan kodifikasi. Kami balas lewat email." />

          {status === "sukses" ? (
            <PanelSukses onTutup={tutup} judul="Kontribusi terkirim"
              pesan={<>Terima kasih, {f.nama.split(" ")[0] || "rekan"}. Kontribusi Anda sudah kami terima dan akan dibalas ke <strong className="text-ink">{f.email}</strong>.</>} />
          ) : (<>
            <div className="flex flex-col gap-5 px-5 sm:px-6 py-5">
              <fieldset className="m-0 p-0 border-0 flex flex-col">
                <legend className="p-0 mb-2.5 text-sm font-bold">Jenis kontribusi</legend>
                <div className="flex flex-wrap gap-2">
                  {JENIS.map((j) => (
                    <label key={j} className="relative inline-flex items-center h-10 px-3.5 rounded-full border text-[13px] font-semibold cursor-pointer has-[:checked]:bg-brand has-[:checked]:border-brand has-[:checked]:text-white border-line bg-white text-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40">
                      <input type="radio" name="kk-jenis" value={j} checked={f.jenis === j} onChange={() => setF((v) => ({ ...v, jenis: j }))} className="sr-only" />
                      {j}
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="kk-nama" className="text-sm font-bold">Nama</label>
                  <input id="kk-nama" required value={f.nama} onChange={ubah("nama")} autoComplete="name" className={field} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label htmlFor="kk-email" className="text-sm font-bold">Email</label>
                  <input id="kk-email" type="email" required value={f.email} onChange={ubah("email")} autoComplete="email" placeholder="untuk balasan kami" className={field} />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kk-asal" className="text-sm font-bold">Asal{opsional}</label>
                <input id="kk-asal" value={f.asal} onChange={ubah("asal")} placeholder="mis. S2 Ekonomi Syariah PTIQ 2026/2027" className={field} />
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kk-tautan" className="text-sm font-bold">Tautan dokumen{opsional}</label>
                <input id="kk-tautan" type="url" value={f.tautan} onChange={ubah("tautan")} placeholder="https://docs.google.com/…" className={field} />
                <span className="text-xs text-muted">Google Drive/Docs. Pastikan aksesnya &ldquo;siapa saja yang memiliki link&rdquo;.</span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label htmlFor="kk-pesan" className="text-sm font-bold">Catatan{opsional}</label>
                <textarea id="kk-pesan" rows={3} value={f.pesan} onChange={ubah("pesan")}
                  placeholder="Fatwa atau Buku yang dibahas, ringkasan temuan…"
                  className={`${field} h-auto min-h-[96px] py-3 leading-normal resize-y`} />
              </div>

              <div ref={captcha.ref} />
              {status === "gagal" && <p role="alert" className="m-0 text-sm text-cabut">Gagal mengirim. Coba lagi, atau email ke info@digitalink.id.</p>}
            </div>

            <div className="sticky bottom-0 flex items-center justify-end gap-2 px-5 sm:px-6 py-4 border-t border-line-soft bg-white">
              <button type="button" onClick={tutup} className="h-11 px-4 rounded-xl border border-line bg-white text-sm font-semibold cursor-pointer hover:border-brand">Batal</button>
              <button type="submit" disabled={!captcha.token || status === "kirim"}
                className="h-11 px-5 rounded-xl bg-brand text-white text-sm font-bold cursor-pointer disabled:opacity-60">
                {status === "kirim" ? "Mengirim…" : "Kirim kontribusi"}
              </button>
            </div>
          </>)}
        </form>
      </Modal>
    </>
  );
}
