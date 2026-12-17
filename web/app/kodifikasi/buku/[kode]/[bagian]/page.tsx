import type { Metadata } from "next";
import HalamanBab, { metaBab, paramsBab } from "../../../../../components/HalamanBab";

export const dynamicParams = false;
export const generateStaticParams = () => paramsBab(false);

export async function generateMetadata({ params }: { params: Promise<{ kode: string; bagian: string }> }): Promise<Metadata> {
  const { kode, bagian } = await params;
  return metaBab(kode, bagian, 1);
}

/** Halaman 1 sebuah Bab (Bab ≤ 100 pasal: seluruh isinya). Halaman 2+ ada di ./[hal]. */
export default async function Page({ params }: { params: Promise<{ kode: string; bagian: string }> }) {
  const { kode, bagian } = await params;
  return <HalamanBab kode={kode} bagianSlug={bagian} hal={1} />;
}
