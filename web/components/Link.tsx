import NextLink from "next/link";
import type { ComponentProps } from "react";

/**
 * next/link tanpa prefetch otomatis. Bawaannya, setiap tautan yang terlihat di layar memicu unduhan
 * payload halaman tujuan (~30–130 KB per tautan); di halaman daftar fatwa totalnya ~780 KB per
 * kunjungan, boros kuota di ponsel. Halaman statis dari CDN sudah cepat dimuat saat diklik.
 * Tetap bisa diaktifkan per tautan: <Link prefetch>.
 */
export default function Link(props: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={false} {...props} />;
}
