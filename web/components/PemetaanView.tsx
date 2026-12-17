"use client";
import Link from "./Link";
import { useMemo, useState } from "react";
import type { MatriksIndustriRow, Pemetaan, RelasiEdge } from "../lib/kodifikasi-types";
import { KOMPONEN_LABEL } from "../lib/kodifikasi-types";

type FatwaMeta = { nomor: string; judul: string };
type Tab = "industri" | "akad" | "komponen" | "graf" | "kronologi" | "konkordansi";

const TABS: { id: Tab; label: string }[] = [
  { id: "industri", label: "Matriks × Industri" },
  { id: "akad", label: "Matriks × Akad" },
  { id: "komponen", label: "Peta komponen isi" },
  { id: "graf", label: "Graf relasi" },
  { id: "kronologi", label: "Kronologi" },
  { id: "konkordansi", label: "Konkordansi" },
];

export default function PemetaanView({ matriksIndustri, pemetaan, edges, fatwaMeta, pasalKeButir }: {
  matriksIndustri: MatriksIndustriRow[]; pemetaan: Pemetaan; edges: RelasiEdge[];
  fatwaMeta: Record<string, FatwaMeta>; pasalKeButir: Record<string, string[]>;
}) {
  const [tab, setTab] = useState<Tab>("industri");
  return (
    <div className="flex flex-col gap-5" data-pagefind-ignore="all">
      <nav aria-label="Bagian pemetaan" className="flex flex-wrap gap-1.5 p-1.5 rounded-xl bg-white border border-line w-fit">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            className={`px-3.5 py-2 rounded-lg text-sm font-medium cursor-pointer ${tab === t.id ? "bg-brand text-white" : "text-ink hover:bg-brand-soft"}`}>
            {t.label}
          </button>
        ))}
      </nav>
      {tab === "industri" && <MatriksIndustriTab rows={matriksIndustri} />}
      {tab === "akad" && <MatriksAkadTab rows={pemetaan.matriks_akad} />}
      {tab === "komponen" && <KomponenTab heatmap={pemetaan.heatmap_fatwa_komponen} jumlah={pemetaan.jumlah_komponen_per_fatwa} fatwaMeta={fatwaMeta} />}
      {tab === "graf" && <GrafRelasi edges={edges} fatwaMeta={fatwaMeta} matriksIndustri={matriksIndustri} />}
      {tab === "kronologi" && <KronologiTab data={pemetaan.kronologi_per_industri} />}
      {tab === "konkordansi" && <KonkordansiTab pasalKeButir={pasalKeButir} />}
    </div>
  );
}

// ---------------------------------------------------------------------------

function MatriksIndustriTab({ rows }: { rows: MatriksIndustriRow[] }) {
  const [q, setQ] = useState("");
  const [hanyaBeda, setHanyaBeda] = useState(false);
  const filtered = rows.filter((r) =>
    (!q || r.judul.toLowerCase().includes(q.toLowerCase()) || r.fatwa_id.includes(q)) &&
    (!hanyaBeda || r.berbeda_dari_tag_asli_pertama));
  return (
    <section className="flex flex-col gap-3">
      <p className="m-0 text-sm text-muted max-w-[760px]">
        Label primer diaudit ulang berdasar kata kunci isi fatwa (bukan cuma elemen pertama tag asli di data) —
        kolom &ldquo;tag asli&rdquo; menunjukkan yang tersimpan di data, &ldquo;primer (audit)&rdquo; hasil auditnya, dengan alasan.
      </p>
      <Toolbar q={q} setQ={setQ} extra={
        <label className="flex items-center gap-2 px-3 min-h-11 rounded-lg border border-line bg-white text-sm cursor-pointer">
          <input type="checkbox" checked={hanyaBeda} onChange={(e) => setHanyaBeda(e.target.checked)} /> hanya yang berbeda dari tag asli
        </label>
      } />
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-sm border-collapse">
          <thead><tr className="text-left text-muted border-b border-line">
            <Th>Fatwa</Th><Th>Tag asli</Th><Th>Primer (audit)</Th><Th>Sekunder</Th><Th>Alasan</Th>
          </tr></thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.fatwa_id} className="border-b border-line-soft align-top">
                <Td><Link href={`/fatwa/${r.fatwa_id}/`} className="font-semibold no-underline hover:text-brand">{r.judul}</Link></Td>
                <Td>{r.tag_asli.join(", ") || "—"}</Td>
                <Td><span className={r.berbeda_dari_tag_asli_pertama ? "font-semibold text-brand" : ""}>{r.primer}</span></Td>
                <Td>{r.sekunder.join(", ") || "—"}</Td>
                <Td className="max-w-[320px] text-muted">{r.alasan_primer}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 text-xs text-muted">{filtered.length} dari {rows.length} fatwa DSN.</p>
    </section>
  );
}

function MatriksAkadTab({ rows }: { rows: { fatwa_id: string; judul: string; akad: string[] }[] }) {
  const [q, setQ] = useState("");
  const filtered = rows.filter((r) => !q || r.judul.toLowerCase().includes(q.toLowerCase()) || r.akad.some((a) => a.includes(q.toLowerCase())));
  return (
    <section className="flex flex-col gap-3">
      <Toolbar q={q} setQ={setQ} placeholder="Cari judul atau akad…" />
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-sm border-collapse">
          <thead><tr className="text-left text-muted border-b border-line"><Th>Fatwa</Th><Th>Akad</Th></tr></thead>
          <tbody>
            {filtered.map((r) => (
              <tr key={r.fatwa_id} className="border-b border-line-soft">
                <Td><Link href={`/fatwa/${r.fatwa_id}/`} className="font-semibold no-underline hover:text-brand">{r.judul}</Link></Td>
                <Td>{r.akad.length ? r.akad.join(", ") : <span className="text-muted">—</span>}</Td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="m-0 text-xs text-muted">{filtered.length} dari {rows.length} fatwa DSN. Tag akad diambil apa adanya dari data (belum diaudit ulang).</p>
    </section>
  );
}

function heatColor(v: number, max: number) {
  if (v === 0) return "transparent";
  const t = Math.min(1, v / max);
  const alpha = 0.15 + t * 0.65;
  return `rgba(1,17,188,${alpha.toFixed(2)})`;
}

function KomponenTab({ heatmap, jumlah, fatwaMeta }: {
  heatmap: Record<string, Record<string, number>>; jumlah: Record<string, number>; fatwaMeta: Record<string, FatwaMeta>;
}) {
  const komponenKeys = Object.keys(KOMPONEN_LABEL);
  const fids = useMemo(() => Object.keys(heatmap).sort((a, b) => (jumlah[b] ?? 0) - (jumlah[a] ?? 0)), [heatmap, jumlah]);
  const [limit, setLimit] = useState(40);
  const max = Math.max(1, ...Object.values(heatmap).flatMap((c) => Object.values(c)));
  const lengkap = fids.slice(0, 5);
  const tipis = [...fids].reverse().slice(0, 5);
  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-4 text-sm">
        <div className="flex-1 min-w-[260px] p-4 rounded-xl bg-white border border-line">
          <span className="font-semibold text-muted block mb-1.5">Paling lengkap (banyak komponen berbeda)</span>
          {lengkap.map((id) => <div key={id}><Link href={`/fatwa/${id}/`} className="no-underline hover:text-brand">{fatwaMeta[id]?.judul ?? id}</Link> · {jumlah[id]} komponen</div>)}
        </div>
        <div className="flex-1 min-w-[260px] p-4 rounded-xl bg-white border border-line">
          <span className="font-semibold text-muted block mb-1.5">Paling tipis (cuma hukum dasar)</span>
          {tipis.map((id) => <div key={id}><Link href={`/fatwa/${id}/`} className="no-underline hover:text-brand">{fatwaMeta[id]?.judul ?? id}</Link> · {jumlah[id]} komponen</div>)}
        </div>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full text-sm border-collapse">
          <thead><tr className="text-left text-muted border-b border-line">
            <Th>Fatwa</Th>
            {komponenKeys.map((k) => <th key={k} className="px-2 py-2 font-medium whitespace-nowrap rotate-0 text-[11px]">{KOMPONEN_LABEL[k]}</th>)}
          </tr></thead>
          <tbody>
            {fids.slice(0, limit).map((id) => (
              <tr key={id} className="border-b border-line-soft">
                <Td><Link href={`/fatwa/${id}/`} className="no-underline hover:text-brand whitespace-nowrap">{fatwaMeta[id]?.judul ?? id}</Link></Td>
                {komponenKeys.map((k) => {
                  const v = heatmap[id]?.[k] ?? 0;
                  return <td key={k} className="text-center text-xs tabular-nums" style={{ background: heatColor(v, max) }}>{v || ""}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {limit < fids.length && (
        <button type="button" onClick={() => setLimit((n) => n + 40)} className="self-start px-4 py-2 rounded-lg border border-line text-sm font-semibold hover:border-brand cursor-pointer">
          Tampilkan {Math.min(40, fids.length - limit)} lagi ({fids.length - limit} tersisa)
        </button>
      )}
    </section>
  );
}

const JENIS_WARNA: Record<string, string> = { mencabut: "#8A1C1C", mengubah: "#7A4306", melengkapi: "#0111BC", merujuk: "#9EA4C4" };

function GrafRelasi({ edges, fatwaMeta, matriksIndustri }: { edges: RelasiEdge[]; fatwaMeta: Record<string, FatwaMeta>; matriksIndustri: MatriksIndustriRow[] }) {
  const [showMerujuk, setShowMerujuk] = useState(false);
  const [hover, setHover] = useState<string | null>(null);
  const primerOf = useMemo(() => Object.fromEntries(matriksIndustri.map((r) => [r.fatwa_id, r.primer])), [matriksIndustri]);

  const shown = edges.filter((e) => showMerujuk || e.jenis !== "merujuk");
  const nodeIds = useMemo(() => {
    const s = new Set<string>();
    for (const e of shown) { s.add(e.dari); s.add(e.ke); }
    return [...s].sort((a, b) => (primerOf[a] ?? "").localeCompare(primerOf[b] ?? "") || a.localeCompare(b));
  }, [shown, primerOf]);

  const R = 300, CX = 340, CY = 320;
  const pos = useMemo(() => {
    const m = new Map<string, { x: number; y: number }>();
    nodeIds.forEach((id, i) => {
      const a = (i / nodeIds.length) * 2 * Math.PI - Math.PI / 2;
      m.set(id, { x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) });
    });
    return m;
  }, [nodeIds]);

  return (
    <section className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 px-3 min-h-11 rounded-lg border border-line bg-white text-sm cursor-pointer">
          <input type="checkbox" checked={showMerujuk} onChange={(e) => setShowMerujuk(e.target.checked)} />
          Tampilkan juga relasi &ldquo;merujuk&rdquo; ({edges.filter((e) => e.jenis === "merujuk").length} edge, cukup ramai)
        </label>
        <div className="flex items-center gap-3 text-xs text-muted">
          {Object.entries(JENIS_WARNA).map(([j, c]) => (
            <span key={j} className="flex items-center gap-1.5"><span className="inline-block w-3 h-0.5" style={{ background: c }} />{j}</span>
          ))}
          <span>garis putus-putus = keyakinan rendah</span>
        </div>
      </div>
      <div className="rounded-xl border border-line bg-white overflow-hidden">
        <svg viewBox="0 0 680 640" className="w-full h-auto" role="img" aria-label="Graf relasi antar fatwa">
          {shown.map((e, i) => {
            const a = pos.get(e.dari), b = pos.get(e.ke);
            if (!a || !b) return null;
            const faded = hover && e.dari !== hover && e.ke !== hover;
            return (
              <line key={i} x1={a.x} y1={a.y} x2={b.x} y2={b.y}
                stroke={JENIS_WARNA[e.jenis]} strokeWidth={e.jenis === "merujuk" ? 0.6 : 1.6}
                strokeDasharray={e.keyakinan === "rendah" ? "4 3" : undefined}
                opacity={faded ? 0.06 : e.jenis === "merujuk" ? 0.25 : 0.8} />
            );
          })}
          {nodeIds.map((id) => {
            const p = pos.get(id)!;
            return (
              <g key={id} onMouseEnter={() => setHover(id)} onMouseLeave={() => setHover(null)} style={{ cursor: "pointer" }}>
                <a href={`/fatwa/${id}/`}>
                  <circle cx={p.x} cy={p.y} r={hover === id ? 6 : 3.5} fill="#0111BC" opacity={!hover || hover === id ? 1 : 0.3} />
                  {hover === id && (
                    <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="11" fill="#0B0F2E" fontWeight={600}>
                      {fatwaMeta[id]?.nomor ?? id}
                    </text>
                  )}
                </a>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="m-0 text-xs text-muted">{nodeIds.length} fatwa, {shown.length} edge ditampilkan. Arahkan kursor ke titik untuk menyorot relasinya, klik untuk buka fatwa.</p>
    </section>
  );
}

function KronologiTab({ data }: { data: Record<string, Record<string, number>> }) {
  const tahunSet = new Set<string>();
  Object.values(data).forEach((y) => Object.keys(y).forEach((t) => tahunSet.add(t)));
  const tahun = [...tahunSet].sort();
  const max = Math.max(1, ...Object.values(data).flatMap((y) => Object.values(y)));
  return (
    <section className="flex flex-col gap-4">
      {Object.entries(data).sort((a, b) => Object.values(b[1]).reduce((x, y) => x + y, 0) - Object.values(a[1]).reduce((x, y) => x + y, 0)).map(([ind, years]) => (
        <div key={ind} className="flex flex-col gap-1.5">
          <span className="text-sm font-semibold">{ind} <span className="text-muted font-normal">({Object.values(years).reduce((a, b) => a + b, 0)} fatwa)</span></span>
          <div className="flex items-end gap-0.5 h-16">
            {tahun.map((t) => {
              const v = years[t] ?? 0;
              return <div key={t} title={`${t}: ${v}`} className="flex-1 bg-brand/80 rounded-t" style={{ height: `${(v / max) * 100}%`, minHeight: v ? 3 : 0 }} />;
            })}
          </div>
          <div className="flex justify-between text-[10px] text-muted"><span>{tahun[0]}</span><span>{tahun[tahun.length - 1]}</span></div>
        </div>
      ))}
    </section>
  );
}

function KonkordansiTab({ pasalKeButir }: { pasalKeButir: Record<string, string[]> }) {
  const [q, setQ] = useState("");
  const result = q.trim() && pasalKeButir[q.trim()];
  return (
    <section className="flex flex-col gap-3 max-w-[640px]">
      <p className="m-0 text-sm text-muted">Konkordansi dua arah: cari nomor pasal untuk melihat butir fatwa asal yang menyusunnya. (Arah sebaliknya — butir ke pasal — sudah terlihat langsung sebagai sitasi di setiap pasal pada halaman /kodifikasi.)</p>
      <div className="flex gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} type="text" inputMode="numeric" placeholder="Nomor pasal, mis. 451"
          className="flex-1 min-h-11 px-3 rounded-lg border border-line bg-white text-sm" />
      </div>
      {q.trim() && (
        <div className="p-4 rounded-xl bg-white border border-line text-sm">
          {result ? (
            <>
              <p className="m-0 font-semibold mb-1.5">Pasal {q} disusun dari:</p>
              <ul className="m-0 pl-5 flex flex-col gap-1">
                {result.map((k, i) => <li key={i} className="font-mono text-xs">{k}</li>)}
              </ul>
            </>
          ) : <p className="m-0 text-muted">Pasal {q} tidak ditemukan.</p>}
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------

function Toolbar({ q, setQ, placeholder = "Cari judul atau id fatwa…", extra }: { q: string; setQ: (s: string) => void; placeholder?: string; extra?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap gap-2.5">
      <div className="flex-[1_1_260px] flex items-center gap-2 px-3 min-h-11 rounded-lg border border-line bg-white">
        <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder={placeholder} className="flex-1 min-w-0 border-0 outline-none bg-transparent text-sm" />
      </div>
      {extra}
    </div>
  );
}
const Th = ({ children }: { children: React.ReactNode }) => <th className="px-3 py-2.5 font-medium whitespace-nowrap">{children}</th>;
const Td = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => <td className={`px-3 py-2.5 ${className}`}>{children}</td>;
