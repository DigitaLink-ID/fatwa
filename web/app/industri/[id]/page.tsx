import Link from "../../../components/Link";
import type { Metadata } from "next";
import PageHero, { ChipHero } from "../../../components/PageHero";
import { notFound } from "next/navigation";
import { allFatwa, industri, namaAkad } from "../../../lib/data";
import PagedFatwaList from "../../../components/PagedFatwaList";

export const dynamicParams = false;
export const generateStaticParams = () => industri().map((t) => ({ id: t.id }));
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const t = industri().find((x) => x.id === id);
  if (!t) return { title: "Industri" };
  const n = allFatwa().filter((f) => f.industri.includes(id)).length;
  return {
    title: `Fatwa DSN-MUI industri ${t.nama}`,
    description: `${n} fatwa DSN-MUI untuk industri ${t.nama}${t.isi ? ` (${t.isi.toLowerCase()})` : ""}, lengkap dengan akad, status, dan tautan ke PDF resmi. Bukan situs resmi MUI.`,
  };
}

export default async function Industri({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = industri().find((x) => x.id === id);
  if (!t) notFound();
  const list = allFatwa().filter((f) => f.industri.includes(id));
  return (
    <>
    <PageHero remah={[["Beranda", "/"], ["Daftar fatwa", "/fatwa/"], [t.nama]]} ikon={{ topik: id }} eyebrow="Fatwa DSN-MUI per industri" judul={t.nama}
      deskripsi={<p>{t.isi}.</p>}>
      <div className="flex flex-wrap gap-2">
        <ChipHero>{list.length} fatwa</ChipHero>
        <ChipHero href={`/fatwa/?industri=${id}`}>Saring lebih lanjut →</ChipHero>
      </div>
    </PageHero>
    <main className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-8 pb-16 flex flex-col gap-6" data-pagefind-ignore="all">
      <PagedFatwaList rows={list.map((f) => ({
        id: f.id, nomor: f.nomor, judul: f.judul, keterangan: f.akad.map(namaAkad).join(" · "),
        status: f.status, verifikasi: f.verifikasi.status,
      }))} />
    </main>
    </>
  );
}
