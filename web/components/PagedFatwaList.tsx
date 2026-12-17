"use client";
import Link from "./Link";
import { useRef } from "react";
import type { Fatwa } from "../lib/data";
import { StatusBadge, VerifBadge } from "./Badges";
import Pagination, { gulirKe, PER_HALAMAN, totalHalaman, useHalUrl } from "./Pagination";

export type BarisFatwa = {
  id: string; nomor: string; judul: string; keterangan: string;
  status: Fatwa["status"]; verifikasi: Fatwa["verifikasi"]["status"];
};

/** Daftar fatwa ringkas berhalaman (halaman industri). Halaman 1 dirender statis. */
export default function PagedFatwaList({ rows }: { rows: BarisFatwa[] }) {
  const total = totalHalaman(rows.length);
  const [hal, pindah] = useHalUrl(total);
  const ref = useRef<HTMLDivElement>(null);
  const tampil = rows.slice((hal - 1) * PER_HALAMAN, hal * PER_HALAMAN);

  return (
    <div ref={ref} className="scroll-mt-4 flex flex-col gap-4">
      <ul className="list-none m-0 p-0 flex flex-col divide-y divide-line bg-white border border-line rounded-xl">
        {tampil.map((f) => (
          <li key={f.id} className="px-5 py-4 flex flex-wrap gap-x-4 gap-y-2 items-center justify-between">
            <div className="flex-[1_1_380px] min-w-0 flex flex-col gap-1">
              <span className="font-mono text-[13px] text-muted">{f.nomor}</span>
              <Link href={`/fatwa/${f.id}/`} className="font-serif text-lg font-semibold text-ink no-underline hover:text-brand">{f.judul}</Link>
              {f.keterangan && <span className="text-sm text-muted">{f.keterangan}</span>}
            </div>
            <div className="flex gap-1.5">{f.status !== "berlaku" && <StatusBadge s={f.status} />}<VerifBadge v={f.verifikasi} /></div>
          </li>
        ))}
      </ul>
      <Pagination hal={hal} total={total} jumlah={rows.length}
        onPindah={(n) => { pindah(n); requestAnimationFrame(() => gulirKe(ref.current)); }} />
    </div>
  );
}
