// Anomali + ilustrasi siluet geometris (SVG inline, tanpa gambar eksternal)
const INK = '#0c0d0f', SLATE = '#2b313a', EDGE = '#59636f', PAPER = '#f4f0e8';
const RED = '#d94a2b', TEAL = '#2b7a78', GOLD = '#c89b3c';

const art = (label, body) =>
  `<svg viewBox="0 0 240 240" role="img" aria-label="${label}"><ellipse cx="120" cy="218" rx="78" ry="10" fill="${INK}"/>${body}</svg>`;

export const MONSTERS = {
  silogisme: {
    name: 'Silogisme Retak', hp: 200, attack: 18,
    intro: 'Premisnya kelihatan rapi. Sambungannya yang patah.',
    art: art('Silogisme Retak',
      `<path d="M120 22L206 190H34Z" fill="${SLATE}" stroke="${EDGE}" stroke-width="3"/>
       <path d="M120 22l-12 52 20 30-22 38 16 48" fill="none" stroke="${RED}" stroke-width="6"/>
       <circle cx="120" cy="124" r="24" fill="${PAPER}"/><path d="M120 108l14 16-14 16-14-16z" fill="${INK}"/>`)
  },
  slogan: {
    name: 'Slogan Jebakan', hp: 200, attack: 18,
    intro: 'Kata-katanya terdengar benar. Itu jebakannya.',
    art: art('Slogan Jebakan',
      `<path d="M38 46h164v112h-62l-20 40-20-40H38z" fill="${SLATE}" stroke="${EDGE}" stroke-width="3"/>
       <path d="M58 72h96M58 96h124M58 120h72" stroke="${PAPER}" stroke-width="8"/>
       <path d="M148 110l38 38M186 110l-38 38" stroke="${RED}" stroke-width="9"/>`)
  },
  labirin: {
    name: 'Labirin Paragraf Tanpa Jeda', hp: 200, attack: 16,
    intro: 'Tidak ada titik. Tidak ada napas. Cari intinya.',
    art: art('Labirin Paragraf Tanpa Jeda',
      `<rect x="42" y="30" width="156" height="180" fill="${PAPER}"/>
       <path d="M60 52h120v136H60V74h98v92H82V96h54v48h-30v-24" fill="none" stroke="${INK}" stroke-width="7"/>
       <circle cx="118" cy="120" r="9" fill="${RED}"/>`)
  },
  jamPasir: {
    name: 'Jam Pasir Panik', hp: 190, attack: 22,
    intro: 'Pasirnya jatuh lebih cepat setiap kali kamu ragu.',
    art: art('Jam Pasir Panik',
      `<path d="M62 30h116M62 208h116" stroke="${GOLD}" stroke-width="12"/>
       <path d="M74 36h92c0 46-34 62-34 84s34 38 34 82H74c0-44 34-60 34-82S74 82 74 36z" fill="${SLATE}" stroke="${EDGE}" stroke-width="3"/>
       <path d="M90 68h60l-30 42zM86 198l34-42 34 42z" fill="${GOLD}"/><path d="M120 108v62" stroke="${GOLD}" stroke-width="5" stroke-dasharray="6 7"/>
       <path d="M96 52l16 8M144 52l-16 8" stroke="${RED}" stroke-width="6"/>`)
  },
  penjaga: {
    name: 'Penjaga Rak Terlarang', hp: 240, attack: 24, boss: true,
    intro: 'Pustakawan yang lupa pulang. Tiga lapis segel menjaganya.',
    art: art('Penjaga Rak Terlarang',
      `<path d="M54 212L76 78l44-52 44 52 22 134z" fill="${SLATE}" stroke="${EDGE}" stroke-width="3"/>
       <path d="M88 82l32-36 32 36-10 30H98z" fill="${INK}"/><path d="M102 82h12M126 82h12" stroke="${RED}" stroke-width="7"/>
       <path d="M22 128h46v62H22zM172 128h46v62h-46z" fill="${TEAL}"/><path d="M32 142h26M32 156h26M182 142h26M182 156h26" stroke="${PAPER}" stroke-width="4"/>
       <path d="M120 130l20 24-20 24-20-24z" fill="${GOLD}"/>`)
  }
};
