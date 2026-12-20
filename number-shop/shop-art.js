const CUSTOMERS = {
  rabbit: {
    fur: '#fff8ef',
    outline: '#a47154',
    shirt: '#f46f5c',
    cheek: '#f89890',
    ears: `
      <g transform="translate(-52 -24) rotate(-14)">
        <ellipse cy="-66" rx="24" ry="62" fill="#fff8ef" stroke="#a47154" stroke-width="6"/>
        <ellipse cy="-70" rx="11" ry="38" fill="#f9b5b2" stroke="none"/>
      </g>
      <g transform="translate(52 -24) rotate(14)">
        <ellipse cy="-66" rx="24" ry="62" fill="#fff8ef" stroke="#a47154" stroke-width="6"/>
        <ellipse cy="-70" rx="11" ry="38" fill="#f9b5b2" stroke="none"/>
      </g>`,
    extras: '',
  },
  cat: {
    fur: '#ffc26e',
    outline: '#aa622c',
    shirt: '#4ea7df',
    cheek: '#f58478',
    ears: `
      <g transform="translate(-56 -12) rotate(-10)">
        <path d="M-38 -22 L-30 -96 Q-28 -108 -14 -100 L30 -48 Z" fill="#ffc26e" stroke="#aa622c" stroke-width="6"/>
        <path d="M-24 -38 L-19 -78 L12 -48 Z" fill="#fa9b89" stroke="none"/>
      </g>
      <g transform="scale(-1 1) translate(-56 -12) rotate(-10)">
        <path d="M-38 -22 L-30 -96 Q-28 -108 -14 -100 L30 -48 Z" fill="#ffc26e" stroke="#aa622c" stroke-width="6"/>
        <path d="M-24 -38 L-19 -78 L12 -48 Z" fill="#fa9b89" stroke="none"/>
      </g>`,
    extras: `
      <path d="M-24 -78 L-14 -48 L-4 -78 L6 -44 L16 -78 L24 -50 L32 -76 Z" fill="#d97a32" stroke="none"/>
      <ellipse cy="34" rx="38" ry="26" fill="#fff6e4" stroke="none"/>
      <path d="M-84 18 h-26 M-84 32 h-24 M84 18 h26 M84 32 h24" stroke="#aa622c" stroke-width="4.5"/>`,
  },
  bear: {
    fur: '#d49a66',
    outline: '#7f4c28',
    shirt: '#40b384',
    cheek: '#f38c7e',
    ears: `
      <circle cx="-68" cy="-64" r="30" fill="#d49a66" stroke="#7f4c28" stroke-width="6"/>
      <circle cx="-68" cy="-64" r="15" fill="#f7c89c" stroke="none"/>
      <circle cx="68" cy="-64" r="30" fill="#d49a66" stroke="#7f4c28" stroke-width="6"/>
      <circle cx="68" cy="-64" r="15" fill="#f7c89c" stroke="none"/>`,
    extras: `<ellipse cy="30" rx="38" ry="28" fill="#fae0bc" stroke="none"/>`,
  },
  puppy: {
    fur: '#f5d29c',
    outline: '#966134',
    shirt: '#f6b93b',
    cheek: '#f69285',
    ears: `
      <ellipse cx="-88" cy="10" rx="28" ry="52" transform="rotate(18 -88 10)" fill="#b97542" stroke="#7d4a23" stroke-width="6"/>
      <ellipse cx="88" cy="10" rx="28" ry="52" transform="rotate(-18 88 10)" fill="#b97542" stroke="#7d4a23" stroke-width="6"/>`,
    extras: `
      <ellipse cx="-34" cy="4" rx="28" ry="24" fill="#d3965e" opacity="0.45" stroke="none"/>
      <ellipse cy="32" rx="36" ry="25" fill="#fff8eb" stroke="none"/>`,
  },
  panda: {
    fur: '#fffdf8',
    outline: '#303f4d',
    shirt: '#9b74e2',
    cheek: '#f69498',
    ears: `
      <circle cx="-66" cy="-62" r="30" fill="#324150" stroke="#222e3a" stroke-width="6"/>
      <circle cx="66" cy="-62" r="30" fill="#324150" stroke="#222e3a" stroke-width="6"/>`,
    extras: `
      <ellipse cx="-36" cy="4" rx="24" ry="30" transform="rotate(-24 -36 4)" fill="#324150" stroke="none"/>
      <ellipse cx="36" cy="4" rx="24" ry="30" transform="rotate(24 36 4)" fill="#324150" stroke="none"/>`,
  },
  fox: {
    fur: '#f28b45',
    outline: '#9a4722',
    shirt: '#2ea889',
    cheek: '#f8a290',
    ears: `
      <g transform="translate(-58 -16) rotate(-14)">
        <path d="M-36 -18 L-28 -100 Q-24 -112 -10 -102 L32 -42 Z" fill="#f28b45" stroke="#9a4722" stroke-width="6"/>
        <path d="M-22 -34 L-17 -80 L14 -44 Z" fill="#fff6e6" stroke="none"/>
      </g>
      <g transform="scale(-1 1) translate(-58 -16) rotate(-14)">
        <path d="M-36 -18 L-28 -100 Q-24 -112 -10 -102 L32 -42 Z" fill="#f28b45" stroke="#9a4722" stroke-width="6"/>
        <path d="M-22 -34 L-17 -80 L14 -44 Z" fill="#fff6e6" stroke="none"/>
      </g>`,
    extras: `
      <path d="M-94 26 Q-52 -4 0 24 Q52 -4 94 26 Q72 82 0 80 Q-72 82 -94 26 Z" fill="#fff7e8" stroke="none"/>`,
  },
};

function renderEyes(id, mood) {
  const isPanda = id === 'panda';
  const strokeColor = isPanda ? '#ffffff' : '#3a2720';
  return [-1, 1].map(sign => {
    const x = sign * 36;
    if (mood === 'happy') {
      return `<g transform="translate(${x} 4)">
        <path d="M-14 4 Q0 -16 14 4" fill="none" stroke="${strokeColor}" stroke-width="7.5" stroke-linecap="round"/>
      </g>`;
    }
    if (mood === 'oops') {
      return `<g transform="translate(${x} 2)">
        <circle r="11" fill="${isPanda ? '#fff' : '#3a2720'}"/>
        <circle cx="${sign * 2}" cy="-3" r="4" fill="${isPanda ? '#324150' : '#ffffff'}"/>
      </g>`;
    }
    return `<g transform="translate(${x} 2)">
      <ellipse rx="10" ry="13" fill="${isPanda ? '#ffffff' : '#3a2720'}"/>
      ${isPanda ? '<circle r="5.5" fill="#23303d"/>' : ''}
      <circle cx="-3" cy="-5" r="3.8" fill="#ffffff"/>
    </g>`;
  }).join('');
}

function renderMouth(mood) {
  if (mood === 'happy') {
    return `<path class="mouth-happy" d="M-20 30 Q0 68 20 30 Z" fill="#eb616f" stroke="#7d332d" stroke-width="5"/>`;
  }
  if (mood === 'oops') {
    return `<ellipse class="mouth-oops" cx="0" cy="36" rx="10" ry="12" fill="#eb616f" stroke="#7d332d" stroke-width="5"/>`;
  }
  return `<g class="mouth-talk">
    <path class="mouth-rest" d="M-16 32 Q-8 41 0 30 Q8 41 16 32" fill="none" stroke="#5a3427" stroke-width="5"/>
    <ellipse class="mouth-open" cx="0" cy="36" rx="12" ry="11" fill="#ec6873" stroke="#78342c" stroke-width="4.5"/>
  </g>`;
}

function renderGiftBag(label) {
  if (!label) return '';
  const size = label.length >= 2 ? 26 : 34;
  return `<g class="gift-bag" transform="translate(106 86)">
    <path d="M-24 -30 Q0 -58 24 -30" fill="none" stroke="#c87b3e" stroke-width="6"/>
    <rect x="-34" y="-32" width="68" height="68" rx="14" fill="#fff6dc" stroke="#c87b3e" stroke-width="5"/>
    <rect x="-34" y="-32" width="68" height="16" rx="8" fill="#ffd166" stroke="#c87b3e" stroke-width="4"/>
    <text x="0" y="16" text-anchor="middle" font-family="Jua, sans-serif" font-size="${size}" fill="#b93e2e" stroke="none">${label}</text>
  </g>`;
}

export function renderCustomerSvg(id, mood = 'asking', receivedLabel = '') {
  const c = CUSTOMERS[id] || CUSTOMERS.rabbit;
  const celebrationSparkles = mood === 'happy'
    ? `<g class="happy-hearts" stroke="none">
        <path d="M-128 -78 C-146 -104 -170 -76 -128 -48 C-86 -76 -110 -104 -128 -78 Z" fill="#ff5478"/>
        <path d="M126 -72 C110 -94 90 -70 126 -46 C162 -70 142 -94 126 -72 Z" fill="#ff9f1c"/>
        <circle cx="-112" cy="-16" r="7" fill="#ffd166"/>
        <circle cx="114" cy="-22" r="8" fill="#52d1a0"/>
      </g>`
    : '';

  return `<svg class="customer-svg" viewBox="-175 -162 350 286" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    ${celebrationSparkles}
    <g class="customer-body" fill="${c.fur}" stroke="${c.outline}" stroke-width="6">
      <!-- Body / Shirt -->
      <rect x="-74" y="44" width="148" height="96" rx="56" fill="${c.shirt}"/>
      <path d="M-40 58 Q0 76 40 58" fill="none" stroke="#ffffffaa" stroke-width="7"/>
      <!-- Ears -->
      ${c.ears}
      <!-- Head -->
      <path d="M-98 4 Q-94 -88 0 -84 Q94 -88 98 4 C112 96 -112 96 -98 4 Z"/>
      ${c.extras}
      <!-- Cheeks -->
      <ellipse cx="-56" cy="28" rx="15" ry="9" fill="${c.cheek}" opacity="0.82" stroke="none"/>
      <ellipse cx="56" cy="28" rx="15" ry="9" fill="${c.cheek}" opacity="0.82" stroke="none"/>
      <!-- Eyes -->
      ${renderEyes(id, mood)}
      <!-- Nose -->
      <ellipse cy="17" rx="9" ry="7" fill="#543326" stroke="none"/>
      <!-- Mouth -->
      ${renderMouth(mood)}
      <!-- Paws on the counter -->
      <g transform="translate(0 106)">
        <ellipse cx="-72" rx="25" ry="18"/>
        <ellipse cx="72" rx="25" ry="18"/>
      </g>
    </g>
    ${mood === 'happy' ? renderGiftBag(receivedLabel) : ''}
  </svg>`;
}

export const SHOP_WINDOW_SVG = `<svg class="shop-window" viewBox="0 0 210 156" aria-hidden="true">
  <rect x="8" y="8" width="194" height="132" rx="20" fill="#a2e3f6" stroke="#fff6dd" stroke-width="11"/>
  <circle cx="158" cy="48" r="22" fill="#fff07a"/>
  <path d="M36 62 Q18 60 32 48 Q34 30 56 38 Q78 24 84 48 Q104 60 84 62 Z" fill="#ffffff"/>
  <path d="M14 108 Q58 64 114 96 Q160 72 196 98 V134 H14 Z" fill="#8bd06e"/>
  <path d="M14 124 Q72 90 132 114 Q168 98 196 112 V134 H14 Z" fill="#56b377"/>
  <path d="M14 74 H196 M105 14 V134" stroke="#fff6dd" stroke-width="9"/>
  <rect x="2" y="132" width="206" height="18" rx="9" fill="#cf8a5c"/>
  <rect x="2" y="130" width="206" height="10" rx="5" fill="#f3be87"/>
</svg>`;

export const SHOP_REGISTER_SVG = `<svg class="shop-register" viewBox="0 0 132 120" aria-hidden="true">
  <rect x="20" y="12" width="54" height="32" rx="8" fill="#576878" stroke="#3c4b59" stroke-width="4"/>
  <rect x="28" y="20" width="38" height="16" rx="4" fill="#9bf0c0"/>
  <rect x="42" y="44" width="12" height="14" fill="#6d7e8d"/>
  <path d="M12 66 Q16 52 34 52 H98 Q116 52 120 66 L124 94 H8 Z" fill="#ffcf5c" stroke="#c78332" stroke-width="4.5"/>
  <rect x="6" y="92" width="120" height="22" rx="8" fill="#e59d43" stroke="#b36c24" stroke-width="4"/>
  <circle cx="66" cy="103" r="5" fill="#fff6d6"/>
  <g fill="#fff8e3" stroke="#c78332" stroke-width="2.5">
    <rect x="24" y="62" width="18" height="12" rx="4"/>
    <rect x="48" y="62" width="18" height="12" rx="4"/>
    <rect x="72" y="62" width="18" height="12" rx="4"/>
    <rect x="96" y="62" width="14" height="22" rx="4" fill="#f26b5b"/>
  </g>
</svg>`;

export const SPEAKER_WAVE_SVG = `<svg class="bubble-speaker" viewBox="0 0 40 40" aria-hidden="true">
  <path d="M6 15 H13 L22 8 V32 L13 25 H6 Z" fill="currentColor" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
  <path class="wave wave-1" d="M27 14 A8 8 0 0 1 27 26" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
  <path class="wave wave-2" d="M31.5 10 A14 14 0 0 1 31.5 30" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/>
</svg>`;

const TREAT_ART = {
  apple: `
    <path d="M40 22 Q41 11 49 9" fill="none" stroke="#7d4a26" stroke-width="4.5" stroke-linecap="round"/>
    <path d="M43 16 Q58 8 60 22 Q48 26 43 16 Z" fill="#52b85e" stroke="#2c7f3b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 24 C23 19 12 34 15 51 C18 67 31 73 40 69 C49 73 62 67 65 51 C68 34 57 19 40 24 Z" fill="#f04a47" stroke="#ab2727" stroke-width="3.5"/>
    <ellipse cx="28" cy="39" rx="5.5" ry="9" transform="rotate(-18 28 39)" fill="#ff9e96" opacity="0.72"/>`,
  strawberry: `
    <path d="M40 20 C24 20 15 32 18 46 C22 61 32 71 40 72 C48 71 58 61 62 46 C65 32 56 20 40 20 Z" fill="#f3445f" stroke="#a62039" stroke-width="3.5"/>
    <path d="M24 23 Q32 12 40 18 Q48 12 56 23 Q48 28 40 24 Q32 28 24 23 Z" fill="#4cb963" stroke="#287a3b" stroke-width="3" stroke-linejoin="round"/>
    <path d="M40 16 V10" stroke="#287a3b" stroke-width="4" stroke-linecap="round"/>
    <g fill="#ffe37a">
      <ellipse cx="29" cy="37" rx="2.2" ry="3.2"/>
      <ellipse cx="40" cy="34" rx="2.2" ry="3.2"/>
      <ellipse cx="51" cy="37" rx="2.2" ry="3.2"/>
      <ellipse cx="33" cy="49" rx="2.2" ry="3.2"/>
      <ellipse cx="47" cy="49" rx="2.2" ry="3.2"/>
      <ellipse cx="40" cy="60" rx="2.2" ry="3.2"/>
    </g>`,
  orange: `
    <circle cx="40" cy="46" r="24" fill="#ff9a2e" stroke="#c86411" stroke-width="3.5"/>
    <path d="M40 22 Q42 13 48 10" fill="none" stroke="#6f4421" stroke-width="4" stroke-linecap="round"/>
    <path d="M41 18 Q56 12 58 24 Q46 27 41 18 Z" fill="#52b85e" stroke="#2c7f3b" stroke-width="2.8" stroke-linejoin="round"/>
    <ellipse cx="30" cy="38" rx="5.5" ry="8.5" transform="rotate(-24 30 38)" fill="#ffd485" opacity="0.72"/>
    <circle cx="51" cy="54" r="2" fill="#dc7417"/>
    <circle cx="45" cy="59" r="1.8" fill="#dc7417"/>`,
  donut: `
    <circle cx="40" cy="42" r="25" fill="#e9ad66" stroke="#a6692d" stroke-width="3.5"/>
    <path d="M16 40 C16 24 27 17 40 17 C53 17 64 24 64 40 C64 46 58 49 54 46 C50 43 46 49 40 48 C34 49 30 43 26 46 C22 49 16 46 16 40 Z" fill="#ff79a8" stroke="#c94677" stroke-width="3"/>
    <circle cx="40" cy="42" r="8.5" fill="#fff8ea" stroke="#a6692d" stroke-width="3"/>
    <g stroke-width="3.2" stroke-linecap="round">
      <path d="M27 28 L31 26" stroke="#ffe14d"/>
      <path d="M47 25 L52 28" stroke="#5ad2f4"/>
      <path d="M55 37 L58 40" stroke="#7de27b"/>
      <path d="M23 38 L26 41" stroke="#fff6b3"/>
      <path d="M38 22 L42 22" stroke="#ffffff"/>
    </g>`,
  cupcake: `
    <path d="M20 46 L26 70 Q40 74 54 70 L60 46 Z" fill="#f3a65b" stroke="#ab6426" stroke-width="3.5" stroke-linejoin="round"/>
    <path d="M31 48 L33 69 M40 48 V70 M49 48 L47 69" stroke="#cf7f38" stroke-width="2.6" stroke-linecap="round"/>
    <path d="M16 46 C15 35 24 29 31 30 C32 22 48 22 49 30 C56 29 65 35 64 46 Z" fill="#fff2f6" stroke="#d87f9f" stroke-width="3.2" stroke-linejoin="round"/>
    <path d="M24 37 Q40 42 56 37" fill="none" stroke="#f6b2ca" stroke-width="3" stroke-linecap="round"/>
    <circle cx="40" cy="21" r="6.5" fill="#ee3e54" stroke="#a11e32" stroke-width="2.6"/>
    <path d="M40 15 Q44 9 49 10" fill="none" stroke="#6f4421" stroke-width="2.6" stroke-linecap="round"/>`,
  candy: `
    <path d="M40 52 V73" stroke="#fffdf8" stroke-width="6.5" stroke-linecap="round"/>
    <path d="M40 52 V73" stroke="#d7b999" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="40" cy="34" r="22" fill="#ff7096" stroke="#be365e" stroke-width="3.5"/>
    <path d="M40 34 m0 -14 a14 14 0 1 1 -12 7 a10 10 0 1 1 8 15 a6 6 0 1 1 -4 -10" fill="none" stroke="#fff8de" stroke-width="5" stroke-linecap="round"/>
    <circle cx="32" cy="24" r="3" fill="#ffffff" opacity="0.8"/>`,
};

export function renderTreatSvg(goodId) {
  const art = TREAT_ART[goodId] || TREAT_ART.apple;
  return `<svg class="treat-svg" viewBox="0 0 80 80" aria-hidden="true">${art}</svg>`;
}
