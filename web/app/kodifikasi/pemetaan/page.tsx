import Link from "../../../components/Link";
import PageHero from "../../../components/PageHero";
import type { Metadata } from "next";
import { allFatwa } from "../../../lib/data";
import { matriksIndustri, pemetaan, relasiData, konkordansi } from "../../../lib/kodifikasi";
import PemetaanView from "../../../components/PemetaanView";

export const metadata: Metadata = {
  title: "Pemetaan isi fatwa",
  description: "Matriks fatwa × industri, fatwa × akad, peta komponen isi, graf relasi, kronologi, dan konkordansi pasal–butir.",
};

export default function Pemetaan() {
  const all = allFatwa();
  const fatwaMeta = Object.fromEntries(all.map((f) => [f.id, { nomor: f.nomor, judul: f.judul }]));
  return (
    <>
    <PageHero remah={[["Beranda", "/"], ["Kodifikasi", "/kodifikasi/"], ["Pemetaan"]]} ikon={{ topik: "pemetaan" }} judul="Pemetaan isi fatwa"
      deskripsi={<p>Enam tabel/visual pendukung kodifikasi: matriks industri dan akad, komponen isi tiap fatwa, graf relasi antar fatwa, kronologi penerbitan per industri, dan konkordansi pasal↔butir. Lihat <Link href="/kodifikasi/metodologi/">metodologi</Link> untuk cara kerjanya.</p>} />
    <main className="max-w-[1200px] mx-auto px-4 sm:px-8 pt-8 pb-16 flex flex-col gap-6">
      <PemetaanView
        matriksIndustri={matriksIndustri()}
        pemetaan={pemetaan()}
        edges={relasiData().edges}
        fatwaMeta={fatwaMeta}
        pasalKeButir={konkordansi().pasal_ke_butir}
      />
    </main>
    </>
  );
}
