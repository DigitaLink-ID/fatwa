// Setelah `next build`: tulis out/robots.txt dan (bila NEXT_PUBLIC_SITE_URL di-set) out/sitemap.xml
// dari semua halaman HTML yang benar-benar dihasilkan export statis.
import fs from "node:fs";
import path from "node:path";

const out = path.resolve(import.meta.dirname, "../out");
const site = (process.env.NEXT_PUBLIC_SITE_URL || "").replace(/\/$/, "");

const urls = [];
(function jalan(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) {
      if (dir === out && ["_next", "data", "pagefind", "404"].includes(e.name)) continue;
      jalan(p);
    } else if (e.name === "index.html") {
      urls.push("/" + path.relative(out, dir).split(path.sep).filter(Boolean).map(encodeURIComponent).join("/") + (dir === out ? "" : "/"));
    }
  }
})(out);
urls.sort();

const prioritas = (u) => (u === "/" ? "1.0" : /^\/(fatwa|kodifikasi)\/$/.test(u) ? "0.9" : u.startsWith("/fatwa/") ? "0.8" : "0.6");
if (site) {
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${site}${u}</loc><priority>${prioritas(u)}</priority></url>`).join("\n")}\n</urlset>\n`;
  fs.writeFileSync(path.join(out, "sitemap.xml"), xml);
}
fs.writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n${site ? `\nSitemap: ${site}/sitemap.xml\n` : ""}`);
console.log(`robots.txt ditulis; sitemap: ${site ? `${urls.length} URL` : "dilewati (NEXT_PUBLIC_SITE_URL kosong)"}`);
