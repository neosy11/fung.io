// Ilustrasi SVG inline: pahlawan, penjaga, latar
const COLORS = { analis: '#2b7a78', pembaca: '#c89b3c', taktik: '#d94a2b' };

const WEAPONS = {
  // Analis: penggaris-bilah. Pembaca: buku terbuka. Taktik: pensil-tombak.
  analis: '<path d="M150 150L214 62l12 9-64 88z" fill="#f4f0e8" stroke="#0c0d0f" stroke-width="3"/><path d="M168 132l8 6M180 116l8 6M192 100l8 6M204 84l8 6" stroke="#0c0d0f" stroke-width="3"/>',
  pembaca: '<path d="M148 128l34-10 34 10v44l-34-10-34 10z" fill="#f4f0e8" stroke="#0c0d0f" stroke-width="3"/><path d="M182 118v44M158 138l16-5M158 150l16-5M190 133l16 5M190 145l16 5" stroke="#0c0d0f" stroke-width="3"/>',
  taktik: '<path d="M142 178l70-124 14 8-70 124z" fill="#c89b3c" stroke="#0c0d0f" stroke-width="3"/><path d="M212 54l20-24-6 32z" fill="#f4f0e8" stroke="#0c0d0f" stroke-width="3"/>'
};

export function hero(build) {
  const c = COLORS[build] || COLORS.analis;
  return `<svg viewBox="0 0 240 240" role="img" aria-label="Karaktermu">
    <ellipse cx="112" cy="220" rx="62" ry="9" fill="#000" opacity=".45"/>
    <path d="M92 160l-12 58h24l10-42 12 42h24l-14-60z" fill="#20252c" stroke="#59636f" stroke-width="3"/>
    <path d="M70 92q42-24 84 0l-8 76H78z" fill="#343c47" stroke="#8a949f" stroke-width="3"/>
    <path d="M106 86l8 22 10-22 6 76h-32z" fill="#e8e6e1"/><path d="M110 108h8l6 36-10 12-10-12z" fill="${c}"/>
    <circle cx="114" cy="58" r="30" fill="#e3b48c"/>
    <path d="M82 60q-4-38 34-38 36 0 32 40l-12-20q-18 12-44 8z" fill="#1a1a1a"/>
    <path d="M122 60h8M102 60h8" stroke="#1a1a1a" stroke-width="5"/>
    <path d="M76 100q-22 20-16 48M148 100l20 40" stroke="#343c47" stroke-width="18" fill="none"/>
    ${WEAPONS[build] || WEAPONS.analis}
    <circle cx="166" cy="142" r="10" fill="#e3b48c"/></svg>`;
}

export const keeper = () => `<svg viewBox="0 0 240 240" role="img" aria-label="Bu Laras">
  <path d="M46 238q6-112 74-118 68 6 74 118z" fill="#2b7a78"/><path d="M100 124l20 60 20-60z" fill="#f4f0e8"/>
  <circle cx="120" cy="82" r="42" fill="#d9a67e"/><path d="M74 92q-8-64 46-64t46 64l-18-36q-28 16-62 4z" fill="#3a3f47"/><circle cx="120" cy="28" r="17" fill="#3a3f47"/>
  <g fill="none" stroke="#c89b3c" stroke-width="4"><circle cx="103" cy="86" r="11"/><circle cx="137" cy="86" r="11"/><path d="M114 86h12"/></g>
  <path d="M108 108q12 8 24 0" stroke="#1a1a1a" stroke-width="3" fill="none"/></svg>`;

const books = (x, y, w) => {
  const colors = ['#2b313a', '#353c46', '#243d3f', '#4a2a24', '#4a3d24'];
  let out = '', cx = x, i = x + y;
  while (cx < x + w - 14) {
    const bw = 9 + (i * 7) % 10, bh = 34 + (i * 13) % 22;
    out += `<rect x="${cx}" y="${y - bh}" width="${bw}" height="${bh}" fill="${colors[i % colors.length]}"/>`;
    cx += bw + 2;
    i += 3;
  }
  return `${out}<rect x="${x - 4}" y="${y}" width="${w + 8}" height="7" fill="#363d46"/>`;
};

// Latar perpustakaan tengah malam dengan jendela bulan & jam 23:59
export function library() {
  const shelves = [0, 1].flatMap((side) => [130, 220, 310, 400].map((y) => books(side ? 560 : 20, y, 220))).join('');
  return `<svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <rect width="800" height="500" fill="#15181d"/>
    <path d="M300 410V150q100-150 200 0v260z" fill="#1f2a35" stroke="#59636f" stroke-width="7"/>
    <circle cx="446" cy="132" r="34" fill="#f4f0e8" opacity=".9"/><path d="M400 62v348M300 230h200M300 320h200" stroke="#59636f" stroke-width="5"/>
    ${shelves}
    <path d="M0 414h800v86H0z" fill="#0f1114"/><path d="M400 414L250 500M400 414l150 86M400 414L60 500M400 414l340 86" stroke="#242930" stroke-width="3"/>
  </svg>`;
}

export const motes = (n = 18) => Array.from({ length: n }, (_, i) =>
  `<i class="mote" style="left:${(i * 53) % 100}%;animation-delay:-${(i * 1.7) % 12}s;animation-duration:${9 + (i % 6) * 2}s"></i>`).join('');
