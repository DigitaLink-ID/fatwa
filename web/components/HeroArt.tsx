/**
 * Ilustrasi hero: kitab terbuka (kodifikasi) memancarkan cahaya ke bohlam (ide),
 * dinaungi bulan sabit, bintang, dan bintang delapan (nuansa Islami).
 * SVG inline + animasi CSS (transform/opacity saja) di globals.css, bagian "Hero".
 * Tanpa gambar dan tanpa JS; animasi mati bila pengguna memilih reduced motion.
 */
export default function HeroArt({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 360" className={`hero-art ${className}`} aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="ha-glow">
          <stop offset="0" stopColor="#FFE27A" stopOpacity=".75" />
          <stop offset=".45" stopColor="#FFE27A" stopOpacity=".22" />
          <stop offset="1" stopColor="#FFE27A" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="ha-beam" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0" stopColor="#FFF6D6" stopOpacity=".5" />
          <stop offset="1" stopColor="#FFF6D6" stopOpacity="0" />
        </linearGradient>
        <mask id="ha-moon">
          <rect width="400" height="360" fill="#fff" />
          <circle cx="345" cy="56" r="21" fill="#000" />
        </mask>
        <path id="ha-spark" d="M0-9C1-3 3-1 9 0C3 1 1 3 0 9C-1 3-3 1-9 0C-3-1-1-3 0-9Z" />
      </defs>

      {/* bulan sabit & bintang */}
      <g className="ha-float">
        <circle cx="334" cy="66" r="24" fill="#FFF3C4" mask="url(#ha-moon)" />
      </g>
      <g transform="translate(286 38)"><use href="#ha-spark" className="ha-twinkle" fill="#fff" /></g>
      <g transform="translate(372 120) scale(.6)"><use href="#ha-spark" className="ha-twinkle ha-d2" fill="#fff" /></g>
      <g transform="translate(40 150) scale(.7)"><use href="#ha-spark" className="ha-twinkle ha-d3" fill="#fff" /></g>
      <g transform="translate(116 34) scale(.5)"><use href="#ha-spark" className="ha-twinkle ha-d4" fill="#fff" /></g>
      <g transform="translate(352 212) scale(.45)"><use href="#ha-spark" className="ha-twinkle ha-d3" fill="#37FF21" /></g>
      {/* bintang delapan (rub el hizb) */}
      <g transform="translate(64 78)">
        <g className="ha-spin" fill="none" stroke="#37FF21" strokeWidth="2" strokeLinejoin="round">
          <rect x="-11" y="-11" width="22" height="22" />
          <rect x="-11" y="-11" width="22" height="22" transform="rotate(45)" />
        </g>
      </g>

      {/* berkas cahaya dari kitab ke atas */}
      <path className="ha-beam" d="M168 262 L232 262 L300 60 L100 60 Z" fill="url(#ha-beam)" />

      {/* bohlam */}
      <circle className="ha-glow" cx="200" cy="136" r="96" fill="url(#ha-glow)" />
      <g className="ha-rays" stroke="#FFE27A" strokeWidth="3" strokeLinecap="round">
        <path d="M200 74v-14M244 92l10-10M156 92l-10-10M262 136h14M138 136h-14" />
      </g>
      <path d="M184 170 L216 170 L213 184 L187 184 Z" fill="#FFF0B3" />
      <circle className="ha-bulb" cx="200" cy="136" r="38" fill="#FFF0B3" />
      <path d="M189 172 L191 150 L195 140 L200 150 L205 140 L209 150 L211 172" fill="none" stroke="#F59E0B" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      <rect x="184" y="185" width="32" height="7" rx="3" fill="#DDE1FF" />
      <rect x="185" y="194" width="30" height="7" rx="3" fill="#B8BFF5" />
      <rect x="192" y="203" width="16" height="6" rx="3" fill="#DDE1FF" />

      {/* kitab terbuka */}
      <path d="M200 274C164 260 110 259 58 270V334C110 324 164 325 200 340C236 325 290 324 342 334V270C290 259 236 260 200 274Z" fill="#37FF21" />
      <path d="M200 264C170 250 120 248 70 257V321C120 311 170 313 200 327Z" fill="#fff" />
      <path d="M200 264C230 250 280 248 330 257V321C280 311 230 313 200 327Z" fill="#F4F5FD" />
      <g fill="none" stroke="#C9CEF5" strokeWidth="3" strokeLinecap="round">
        <path d="M86 271C120 264 160 265 186 275M86 285C120 278 160 279 186 289M86 299C120 292 150 293 170 300" />
        <path d="M214 275C240 265 280 264 314 271M214 289C240 279 280 278 314 285M230 300C250 293 280 292 314 299" />
      </g>
      <path className="ha-page" d="M200 264C230 250 280 248 330 257V321C280 311 230 313 200 327Z" fill="#E8EAFB" />
      <path d="M200 264V327" stroke="#B8BFF5" strokeWidth="2" />
    </svg>
  );
}
