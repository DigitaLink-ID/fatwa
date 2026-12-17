/** "[DSN 53/2006, Pertama angka 1]" → "DSN 53/2006 · Pertama angka 1" */
export const rapikanSitasi = (s: string) => s.replace(/^\[|\]$/g, "").replace(", ", " · ");
