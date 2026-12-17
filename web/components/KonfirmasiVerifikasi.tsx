"use client";
import { useState } from "react";
import { CheckIcon } from "./Badges";
import { useHcaptchaWidget } from "../lib/hcaptcha";
import Modal from "./Modal";
import { BadgeLembaga } from "./KartuFatwa";

const WEB3FORMS_KEY = "dd1706d6-fb1f-4bd4-9702-2b9dd35473b9";

/**
 * "Vote" verifikasi tanpa datastore publik: konfirmasi masuk ke email Digitalink (web3forms),
 * reviewer yang menaikkan verifikasi.status/oleh secara manual -- sama seperti alur PR sekarang,
 * cuma pembaca awam tidak perlu paham Git/GitHub.
 */
/** Identitas fatwa yang dikonfirmasi, ditampilkan seperti di daftar/detail fatwa. */
export type FatwaRingkas = { lembaga: string; nomor: string; judul: string; tanggal?: string };

const field = "h-12 px-3.5 rounded-xl border border-line text-[15px] text-ink bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";

export default function KonfirmasiVerifikasi({ konteks, varian = "pita", fatwa }: { konteks: string; varian?: "pita" | "kartu"; fatwa?: FatwaRingkas }) {
  const [terbuka, setTerbuka] = useState(false);
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [catatan, setCatatan] = useState("");
  const [status, setStatus] = useState<"diam" | "kirim" | "sukses" | "gagal">("diam");
  const captcha = useHcaptchaWidget();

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
          subject: `Konfirmasi Verifikasi -- ${konteks}`,
          konteks, name: nama, email,
          message: catatan || "(tanpa catatan tambahan)",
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

  return (
    <>
      {varian === "kartu" ? (
        <button type="button" onClick={buka} title="Konfirmasi teks sudah cocok dengan PDF resmi"
          className="flex-1 flex items-center justify-center gap-1.5 h-12 rounded-xl border border-line-2 bg-white text-ink text-sm font-semibold cursor-pointer hover:border-ok">
          <span className="text-ok"><CheckIcon size={16} /></span> Sudah cocok
        </button>
      ) : (
        <button type="button" onClick={buka}
          className="flex items-center gap-2 min-h-11 px-4 rounded-[10px] border border-draft bg-white text-draft-ink no-underline font-semibold hover:bg-draft-soft cursor-pointer">
          <CheckIcon size={16} /> Konfirmasi sudah cocok
        </button>
      )}

      <Modal terbuka={terbuka} onTutup={tutup} lebar={560}>
        <form onSubmit={kirim} className="flex flex-col text-ink text-left">
          <div className="relative flex items-start gap-3 px-5 sm:px-6 pt-5 sm:pt-6 pb-4 sm:pb-5 bg-brand text-white">
            <span aria-hidden="true" className="sm:hidden absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-white/40" />
            <span aria-hidden="true" className="flex-none w-9 h-9 sm:w-10 sm:h-10 mt-0.5 rounded-[10px] bg-white/15 border border-white/25 flex items-center justify-center"><CheckIcon size={18} /></span>
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <h2 className="m-0 text-lg sm:text-xl font-bold text-white">Konfirmasi sudah cocok</h2>
              <p className="m-0 text-xs sm:text-sm text-on-brand">
                <span className="sm:hidden">Dicek tim sebelum status naik</span>
                <span className="hidden sm:inline">Anda sudah mencocokkan teks di halaman ini dengan PDF resmi? Konfirmasi dicek tim sebelum status naik.</span>
              </p>
            </div>
            <button type="button" onClick={tutup} aria-label="Tutup"
              className="flex-none w-10 h-10 -mr-2 -mt-1 rounded-xl text-white hover:bg-white/15 flex items-center justify-center cursor-pointer">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <div className="flex flex-col gap-5 px-5 sm:px-6 py-5">
            {fatwa ? (
              <figure className="m-0 flex flex-col gap-2 p-4 rounded-xl bg-bg border border-line-soft">
                <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
                  <BadgeLembaga l={fatwa.lembaga} kecil />
                  <span className="font-mono font-semibold text-brand">{fatwa.nomor}</span>{fatwa.tanggal && <span>· {fatwa.tanggal}</span>}
                </figcaption>
                <blockquote className="m-0 text-[15px] leading-relaxed">{fatwa.judul}</blockquote>
              </figure>
            ) : <p className="m-0 text-sm text-muted">{konteks}</p>}

            <p className="m-0 flex gap-2.5 p-3.5 rounded-xl bg-ok-soft text-sm text-ink-2 leading-relaxed">
              <span className="flex-none text-ok mt-0.5"><CheckIcon size={16} /></span>
              <span>Nama Anda dicatat sebagai salah satu peninjau. Butuh <strong className="text-ink">2 peninjau</strong> agar status menjadi &ldquo;Terverifikasi&rdquo;.</span>
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kv-nama" className="text-sm font-bold">Nama</label>
                <input id="kv-nama" required value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="name" className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kv-email" className="text-sm font-bold">Email</label>
                <input id="kv-email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="supaya bisa dihubungi" className={field} />
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="kv-catatan" className="text-sm font-bold">Catatan<span className="font-medium text-muted"> (opsional)</span></label>
              <textarea id="kv-catatan" rows={3} value={catatan} onChange={(e) => setCatatan(e.target.value)}
                placeholder="Mis. halaman PDF yang Anda cocokkan" className={`${field} h-auto min-h-[88px] py-3 leading-normal resize-y`} />
            </div>

            <div ref={captcha.ref} />
            {status === "gagal" && <p role="alert" className="m-0 text-sm text-cabut">Gagal mengirim, coba lagi nanti.</p>}
            {status === "sukses" && <p role="status" className="m-0 text-sm text-ok font-semibold">Terima kasih atas konfirmasinya.</p>}
          </div>

          <div className="sticky bottom-0 flex items-center justify-end gap-2 px-5 sm:px-6 py-4 border-t border-line-soft bg-white">
            <button type="button" onClick={tutup} className="h-11 px-4 rounded-xl border border-line bg-white text-sm font-semibold cursor-pointer hover:border-brand">Batal</button>
            <button type="submit" disabled={!captcha.token || status === "kirim" || status === "sukses"}
              className="h-11 px-5 rounded-xl bg-brand text-white text-sm font-bold cursor-pointer disabled:opacity-60">
              {status === "kirim" ? "Mengirim…" : status === "sukses" ? "Terkirim ✓" : "Kirim konfirmasi"}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
