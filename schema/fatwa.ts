import { z } from "zod";

/** Satu-satunya skema data fatwa. Dipakai bersama oleh pipeline dan web. */

/** DSN: "001-2000". Komisi Fatwa MUI: "kf-<id storage fatwamui.com>", mis. "kf-56". */
export const ID_DSN_RE = /^\d{3}-\d{4}$/;
export const ID_KOMISI_RE = /^kf-\d+$/;
export const ID_RE = new RegExp(`${ID_DSN_RE.source}|${ID_KOMISI_RE.source}`);
export const NOMOR_RE = /^\d{1,3}\/DSN-MUI\/[IVX]+\/\d{4}$/;

export const LEMBAGA = ["DSN", "Komisi Fatwa"] as const;

export const Dalil = z.object({
  jenis: z.enum(["ayat", "hadits", "kaidah", "atsar", "ijma", "pendapat", "lainnya"]),
  /** Kalimat pengantar dari PDF, mis. "Firman Allah QS. al-Nisa' [4]: 29:" */
  rujukan: z.string(),
  arab: z.string().default(""),
  terjemah: z.string().default(""),
});
export type Dalil = z.infer<typeof Dalil>;

export const Ketentuan = z.object({
  /** "Pertama", "Kedua", ... */
  bab: z.string(),
  judul: z.string(),
  butir: z.array(z.string()),
});
export type Ketentuan = z.infer<typeof Ketentuan>;

const IdList = z.array(z.string().regex(ID_RE));

export const Fatwa = z.object({
  /** Lembaga penerbit: DSN-MUI atau Komisi Fatwa MUI. */
  lembaga: z.enum(LEMBAGA).default("DSN"),
  id: z.string().regex(ID_RE),
  /** DSN: "1/DSN-MUI/IV/2000". Komisi: format bebas sesuai situs resmi, mis. "01 Tahun 2010". */
  nomor: z.string().min(1),
  /** Tema dari situs resmi (Komisi Fatwa), mis. "POM Iptek". null untuk DSN. */
  tema: z.string().nullable().default(null),
  judul: z.string().min(3),
  tanggal_masehi: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  tanggal_hijriah: z.string().nullable(),
  industri: z.array(z.string()),
  akad: z.array(z.string()),
  status: z.enum(["berlaku", "diubah", "dicabut"]),
  relasi: z.object({
    mengubah: IdList,
    diubah_oleh: IdList,
    mencabut: IdList,
    dicabut_oleh: IdList,
  }),
  menimbang: z.array(z.string()),
  mengingat: z.array(Dalil),
  memperhatikan: z.array(z.string()),
  ketentuan: z.array(Ketentuan),
  penyelesaian_sengketa: z.string().nullable(),
  ringkasan_awam: z.string().nullable(),
  sumber: z.object({
    url_pdf: z.string().url(),
    /** null jika PDF resmi tidak bisa diunduh (tautan rusak); lihat ekstraksi.catatan. */
    sha256: z.string().regex(/^[0-9a-f]{64}$/).nullable(),
    diunduh: z.string().nullable(),
    /** Sumber teks sekunder (mis. TafsirQ) jika teks tidak diambil langsung dari PDF. */
    teks_dari: z.string().url().nullable(),
  }),
  ekstraksi: z.object({
    metode: z.enum(["text-layer", "llm-vision", "ocr-tesseract", "html-tafsirq"]),
    model: z.string().nullable(),
    tanggal: z.string(),
    /** Teks mentah lengkap (untuk pencarian & pengecekan manual). */
    catatan: z.string().default(""),
  }),
  verifikasi: z.object({
    status: z.enum(["draft", "ditinjau", "terverifikasi"]),
    oleh: z.array(z.string()),
    catatan: z.string(),
  }),
}).superRefine((f, ctx) => {
  if (f.lembaga === "DSN") {
    if (!ID_DSN_RE.test(f.id)) ctx.addIssue({ code: "custom", message: `id DSN harus NNN-YYYY: ${f.id}` });
    if (!NOMOR_RE.test(f.nomor)) ctx.addIssue({ code: "custom", message: `nomor DSN tidak valid: ${f.nomor}` });
    const [n, , , y] = f.nomor.split("/");
    if (f.id !== `${n.padStart(3, "0")}-${y}`)
      ctx.addIssue({ code: "custom", message: `id ${f.id} tidak cocok dengan nomor ${f.nomor}` });
  } else {
    if (!ID_KOMISI_RE.test(f.id)) ctx.addIssue({ code: "custom", message: `id Komisi harus kf-N: ${f.id}` });
    if (f.akad.length || f.industri.length)
      ctx.addIssue({ code: "custom", message: "akad/industri hanya untuk fatwa DSN" });
  }
  if (f.verifikasi.status === "terverifikasi" && f.verifikasi.oleh.length < 2)
    ctx.addIssue({ code: "custom", message: "terverifikasi wajib minimal dua reviewer" });
});
export type Fatwa = z.infer<typeof Fatwa>;

/** Karakter yang wajar dalam teks Arab: huruf Arab, harakat, angka, tanda baca, spasi. */
export const ARAB_CHAR = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF\s0-9.,:;!?()\[\]"'«»…\-–—*/﴾﴿ـ\u200c\u200d\u200e\u200f“”‘’]/;
export const ARAB_OK = new RegExp(`^${ARAB_CHAR.source}*$`);
