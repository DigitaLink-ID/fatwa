import Link from "../components/Link";
import PageHero from "../components/PageHero";
export default function NotFound() {
  return (
    <PageHero lebar="max-w-[900px]" ikon={{ topik: "hilang" }} eyebrow="404" judul="Halaman tidak ditemukan"
      deskripsi={<p>Mungkin alamatnya berubah. Coba <Link href="/kodifikasi/">kodifikasi</Link>, <Link href="/fatwa/">daftar fatwa</Link>, atau <Link href="/cari/">pencarian</Link>.</p>} />
  );
}
