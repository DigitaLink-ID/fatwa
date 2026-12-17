import type { Metadata } from "next";
import HalamanBab, { metaBab, paramsBab } from "../../../../../../components/HalamanBab";

export const dynamicParams = false;
export const generateStaticParams = () => paramsBab(true);

export async function generateMetadata({ params }: { params: Promise<{ kode: string; bagian: string; hal: string }> }): Promise<Metadata> {
  const { kode, bagian, hal } = await params;
  return metaBab(kode, bagian, Number(hal));
}

/** Halaman 2+ dari Bab yang lebih dari 100 pasal (lihat PER_HAL_BAB). */
export default async function Page({ params }: { params: Promise<{ kode: string; bagian: string; hal: string }> }) {
  const { kode, bagian, hal } = await params;
  return <HalamanBab kode={kode} bagianSlug={bagian} hal={Number(hal)} />;
}
