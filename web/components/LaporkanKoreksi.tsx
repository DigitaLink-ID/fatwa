"use client";
import { createContext, useCallback, useContext, useState } from "react";
import { GithubIcon, MailIcon } from "./Badges";
import { useHcaptchaWidget } from "../lib/hcaptcha";
import Modal from "./Modal";
import { BadgeLembaga } from "./KartuFatwa";

const WEB3FORMS_KEY = "dd1706d6-fb1f-4bd4-9702-2b9dd35473b9";

/** Kutipan yang dikoreksi, ditampilkan di atas form supaya pelapor yakin sedang mengoreksi yang benar. */
export type Kutipan = { label: string; lokasi?: string; teks: string; sitasi?: string; lembaga?: string };
export type BukaKoreksi = { konteks: string; githubUrl?: string; kutipan?: Kutipan };

const JENIS = ["Teks beda dengan PDF", "Sitasi keliru", "Salah bab/buku", "Lainnya"] as const;

const Ctx = createContext<((arg: BukaKoreksi | string) => void) | null>(null);

/** Buka modal koreksi dari komponen mana pun di bawah <LaporkanKoreksiProvider>. */
export function useLaporkanKoreksi() {
  const buka = useContext(Ctx);
  if (!buka) throw new Error("useLaporkanKoreksi harus di dalam <LaporkanKoreksiProvider>");
  return buka;
}

const field = "h-12 px-3.5 rounded-xl border border-line text-[15px] text-ink bg-white focus:outline-none focus:border-brand focus:ring-2 focus:ring-brand/15";
const opsional = <span className="font-medium text-muted"> (opsional)</span>;

/**
 * Satu modal + form terbagi untuk semua tombol koreksi di bawahnya -- penting di halaman
 * Kodifikasi yang bisa punya ratusan tombol per halaman, supaya tidak ratusan form ikut
 * ter-render ke HTML statis.
 */
export function LaporkanKoreksiProvider({ children }: { children: React.ReactNode }) {
  const [buka, setBuka] = useState<BukaKoreksi | null>(null);
  const [jenis, setJenis] = useState<string>(JENIS[0]);
  const [pesan, setPesan] = useState("");
  const [tautan, setTautan] = useState("");
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"diam" | "kirim" | "sukses" | "gagal">("diam");
  const captcha = useHcaptchaWidget();

  const abrir = useCallback((arg: BukaKoreksi | string) => {
    setBuka(typeof arg === "string" ? { konteks: arg } : arg);
    setStatus("diam");
    captcha.pasang();
  }, [captcha]);
  const tutup = useCallback(() => { setBuka(null); setStatus("diam"); }, []);

  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buka) return;
    setStatus("kirim");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: WEB3FORMS_KEY, subject: `Koreksi Kodifikasi Fatwa -- ${buka.konteks}`,
          konteks: buka.konteks, jenis_koreksi: jenis, tautan_sumber: tautan || "-",
          teks_saat_ini: buka.kutipan?.teks, sitasi: buka.kutipan?.sitasi,
          name: nama || "(anonim)", email: email || undefined, message: pesan,
          "h-captcha-response": captcha.token,
        }),
      });
      const data = await res.json();
      setStatus(data.success ? "sukses" : "gagal");
      if (data.success) { setPesan(""); setTautan(""); }
    } catch {
      setStatus("gagal");
    } finally {
      captcha.reset();
    }
  };

  const k = buka?.kutipan;
  return (
    <Ctx.Provider value={abrir}>
      {children}
      <Modal terbuka={!!buka} onTutup={tutup} lebar={600}>
        <form onSubmit={kirim} className="flex flex-col text-ink text-left">
          <div className="relative flex items-start gap-3 px-5 sm:px-6 pt-5 sm:pt-6 pb-4 sm:pb-5 bg-brand text-white">
            <span aria-hidden="true" className="sm:hidden absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 rounded-full bg-white/40" />
            <span aria-hidden="true" className="flex-none w-9 h-9 sm:w-10 sm:h-10 mt-0.5 rounded-[10px] bg-white/15 border border-white/25 flex items-center justify-center">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
            </span>
            <div className="flex-1 min-w-0 flex flex-col gap-1">
              <h2 className="m-0 text-lg sm:text-xl font-bold text-white">Laporkan koreksi</h2>
              <p className="m-0 text-xs sm:text-sm text-on-brand">
                <span className="sm:hidden">Dicek manual sebelum diterapkan</span>
                <span className="hidden sm:inline">Setiap {k?.lembaga ? "fatwa" : "pasal"} terbuka untuk dikoreksi. Masukan Anda dicek manual sebelum diterapkan.</span>
              </p>
            </div>
            <button type="button" onClick={tutup} aria-label="Tutup"
              className="flex-none w-10 h-10 -mr-2 -mt-1 rounded-xl text-white hover:bg-white/15 flex items-center justify-center cursor-pointer">
              <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
            </button>
          </div>

          <div className="flex flex-col gap-5 px-5 sm:px-6 py-5">
            {k ? (
              <figure className="m-0 flex flex-col gap-2 p-4 rounded-xl bg-bg border border-line-soft">
                <figcaption className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-muted">
                  {k.lembaga && <BadgeLembaga l={k.lembaga} kecil />}
                  <span className="font-mono font-semibold text-brand">{k.label}</span>{k.lokasi && <span>· {k.lokasi}</span>}
                </figcaption>
                <blockquote className="m-0 text-[15px] leading-relaxed line-clamp-4">{k.teks}</blockquote>
                {k.sitasi && <span className="text-[13px] font-semibold text-brand">{k.sitasi}</span>}
              </figure>
            ) : buka && <p className="m-0 text-sm text-muted">{buka.konteks}</p>}

            <fieldset className="m-0 p-0 border-0 flex flex-col gap-2.5">
              <legend className="p-0 mb-2.5 text-sm font-bold">Jenis koreksi</legend>
              <div className="flex flex-wrap gap-2">
                {JENIS.map((j) => (
                  <label key={j} className="relative inline-flex items-center h-10 px-3.5 rounded-full border text-[13px] font-semibold cursor-pointer has-[:checked]:bg-brand has-[:checked]:border-brand has-[:checked]:text-white border-line bg-white text-ink has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand/40">
                    <input type="radio" name="jenis" value={j} checked={jenis === j} onChange={() => setJenis(j)} className="sr-only" />
                    {j}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="kor-isi" className="text-sm font-bold">Apa yang perlu diperbaiki?</label>
              <textarea id="kor-isi" required rows={4} value={pesan} onChange={(e) => setPesan(e.target.value)}
                placeholder="Tulis bagian yang keliru dan versi yang benar…"
                className={`${field} h-auto min-h-[108px] py-3 leading-normal resize-y`} />
              <span className="text-xs text-muted">Sebutkan halaman atau angka di PDF resmi bila ada.</span>
            </div>

            <div className="flex flex-col gap-1.5">
              <label htmlFor="kor-url" className="text-sm font-bold">Tautan sumber{opsional}</label>
              <input id="kor-url" type="url" value={tautan} onChange={(e) => setTautan(e.target.value)} placeholder="https://dsnmui.or.id/…" className={field} />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kor-nama" className="text-sm font-bold">Nama{opsional}</label>
                <input id="kor-nama" value={nama} onChange={(e) => setNama(e.target.value)} autoComplete="name" className={field} />
              </div>
              <div className="flex flex-col gap-1.5">
                <label htmlFor="kor-email" className="text-sm font-bold">Email{opsional}</label>
                <input id="kor-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" placeholder="agar bisa kami balas" className={field} />
              </div>
            </div>

            <div ref={captcha.ref} />
            {status === "gagal" && <p role="alert" className="m-0 text-sm text-cabut">Gagal mengirim. Coba lagi, atau lewat GitHub.</p>}
            {status === "sukses" && <p role="status" className="m-0 text-sm text-ok font-semibold">Terima kasih, koreksi Anda terkirim.</p>}
          </div>

          <div className="sticky bottom-0 flex flex-wrap items-center gap-3 px-5 sm:px-6 py-4 border-t border-line-soft bg-white">
            {buka?.githubUrl && (
              <a href={buka.githubUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-brand">
                <GithubIcon size={16} /> Lebih suka GitHub? Buka issue
              </a>
            )}
            <div className="flex gap-2 ml-auto">
              <button type="button" onClick={tutup} className="h-11 px-4 rounded-xl border border-line bg-white text-sm font-semibold cursor-pointer hover:border-brand">Batal</button>
              <button type="submit" disabled={!captcha.token || status === "kirim" || status === "sukses"}
                className="h-11 px-5 rounded-xl bg-brand text-white text-sm font-bold cursor-pointer disabled:opacity-60">
                {status === "kirim" ? "Mengirim…" : status === "sukses" ? "Terkirim ✓" : "Kirim koreksi"}
              </button>
            </div>
          </div>
        </form>
      </Modal>
    </Ctx.Provider>
  );
}

export default function LaporkanKoreksi({ konteks, githubUrl, label = true }: { konteks: string; githubUrl: string; label?: boolean }) {
  const abrir = useLaporkanKoreksi();
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-sm font-medium text-muted">Laporkan koreksi:</span>}
      <div className="flex items-center gap-0.5">
        <button type="button" onClick={() => abrir({ konteks, githubUrl })} aria-label="Laporkan koreksi lewat form" title="Laporkan koreksi lewat form"
          className="w-10 h-10 rounded-lg text-muted hover:bg-bg flex items-center justify-center cursor-pointer">
          <MailIcon size={16} />
        </button>
        <a target="_blank" rel="noopener noreferrer" href={githubUrl} aria-label="Laporkan koreksi lewat GitHub" title="Laporkan koreksi lewat GitHub"
          className="w-10 h-10 rounded-lg text-muted hover:bg-bg flex items-center justify-center no-underline">
          <GithubIcon size={16} />
        </a>
      </div>
    </div>
  );
}

/** Tombol "Laporkan koreksi" bergaya kartu (Detail fatwa). */
export function TombolLapor({ konteks, githubUrl, kutipan }: { konteks: string; githubUrl: string; kutipan?: Kutipan }) {
  const abrir = useLaporkanKoreksi();
  return (
    <button type="button" onClick={() => abrir({ konteks, githubUrl, kutipan })} aria-label="Laporkan koreksi fatwa ini"
      className="flex-1 flex items-center justify-center gap-1.5 h-12 rounded-xl border border-line-2 bg-white text-ink text-sm font-semibold cursor-pointer hover:border-brand">
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#0111BC" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" /></svg>
      Koreksi
    </button>
  );
}
