"use client";
import { useEffect, useState } from "react";

/**
 * Tahun berjalan. HTML statis berisi tahun saat build (`build`); setelah dimuat di browser
 * diganti tahun sekarang, jadi tetap benar walau situs tidak di-build ulang tiap tahun.
 */
export default function Tahun({ build }: { build: number }) {
  const [t, setT] = useState(build);
  useEffect(() => setT(new Date().getFullYear()), []);
  return <>{t}</>;
}
