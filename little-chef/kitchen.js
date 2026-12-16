import { dish } from './food.js';

export const room = `<div class="wall" aria-hidden="true">
  <div class="awning"></div>
  <svg class="tools" viewBox="0 0 260 220">
    <rect x="6" y="14" width="248" height="17" rx="9" fill="#9e5e44"/>
    <rect x="10" y="11" width="240" height="12" rx="6" fill="#df9268"/>
    <use href="#spoon" transform="translate(39 144) scale(.65)"/>
    <path d="M109 48V150" stroke="#869ba2" stroke-width="16"/>
    <rect x="96" y="23" width="26" height="83" rx="13" fill="#e4614f"/>
    <path d="M80 136L85 194Q110 201 134 194L140 136Z" fill="#d9eced" stroke="#97afb2" stroke-width="5"/>
    <path d="M99 150v30m11-30v30m11-30v30" stroke="#9eb8b2" stroke-width="5" stroke-linecap="round"/>
    <path d="M202 16q-20 10 -1 36" fill="none" stroke="#af5144" stroke-width="8"/>
    <path d="M174 49H227V158Q213 205 175 171L151 126Q150 100 174 114Z" fill="#ef7560" stroke="#c04f40" stroke-width="5"/>
    <path d="M172 68h57" stroke="#ffe4ad" stroke-width="14"/>
    <path d="M200 106q-22 -13 -19 10l19 17 19 -19q0 -20 -19 -8" fill="#ffdeb6"/>
  </svg>
  <svg class="window" viewBox="0 0 280 214">
    <rect x="14" y="8" width="252" height="191" rx="21" fill="#98e2f4" stroke="#fff5d3" stroke-width="14"/>
    <circle cx="209" cy="61" r="32" fill="#fff788"/>
    <path d="M58 76Q25 74 45 56Q45 30 73 44Q111 21 113 56Q146 76 119 76Z" fill="#fff"/>
    <path d="M20 140Q55 68 139 123Q207 80 260 122V192H20Z" fill="#85c760"/>
    <path d="M19 168Q62 114 150 157T260 126V192H19Z" fill="#52aa72"/>
    <path d="M20 100H265M139 13V190" stroke="#fff6df" stroke-width="12"/>
    <rect x="0" y="189" width="280" height="24" rx="12" fill="#ca8766"/>
    <rect x="0" y="187" width="280" height="15" rx="8" fill="#f5bd8a"/>
  </svg>
</div><div class="counter"></div>`;

const heart = `<path fill="#ec4568" stroke="#fff" stroke-width="5" d="M0 -12C-31 -57 -62 -12 0 31C63 -12 31 -57 0 -12Z"/>`;

export function customer(id, happy) {
  const fur = ['#fff8f0','#ffbe60','#fffdf7'][id];
  const outline = ['#ae7859','#bb6b32','#253b45'][id];
  const ear = [
    '<ellipse cy="-86" rx="30" ry="72"/><ellipse cy="-94" rx="14" ry="44" fill="#f8b6ae" stroke="none"/>',
    '<path d="M-51 -42L-47 -119Q-47 -133 -31 -127L27 -74Z"/><path d="M-34 -62V-104L6 -70Z" fill="#fb8e76" stroke="none"/>',
    '<circle cy="-62" r="44" fill="#334451"/>',
  ][id];
  const eyes = [-1,1].map(sign=>`<g transform="translate(${sign*39} 8)">
    ${id===2?`<ellipse rx="27" ry="35" transform="rotate(${-31*sign})" fill="#344154"/>`:''}
    ${happy?`<path d="M-13 2Q0 -19 13 2" fill="none" stroke="${id===2?'white':'#483322'}" stroke-width="8"/>`
      : `<ellipse rx="10" ry="14" fill="#3b2821"/><circle cx="-3" cy="-6" r="4" fill="#fff"/>`}
    <ellipse cx="${sign*24}" cy="28" rx="17" ry="10" fill="#f58f82"/>
  </g>`).join('');
  return `<svg class="guest" viewBox="0 0 650 300" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">
    <g transform="translate(205 164)" fill="${fur}" stroke="${outline}" stroke-width="6">
      <rect x="-70" y="51" width="140" height="107" rx="58" fill="${['#f47058','#6cb3df','#a877e5'][id]}"/>
      <g transform="translate(-63 0) rotate(-11)">${ear}</g>
      <g transform="scale(-1 1) translate(-63 0) rotate(-11)">${ear}</g>
      <path d="M-110 3Q-103 -98 0 -92Q103 -98 110 3C128 112 -128 112 -110 3Z"/>
      <g stroke="none">
        ${id===1?'<path d="M-31 -86l13 35L-9 -86 3 -40 15 -86 22 -49 34 -86Z" fill="#dc7e37"/><ellipse cy="38" rx="43" ry="30" fill="#fff8e7"/>':''}
        ${eyes}
        <ellipse cy="19" rx="9" ry="7" fill="#603626"/>
        ${happy?'<path d="M-19 32Q0 78 19 32Z" fill="#e7636a" stroke="#82382c" stroke-width="5"/>'
          :'<path d="M-17 34Q-8 43 0 31Q8 43 17 34" fill="none" stroke="#573024" stroke-width="5"/>'}
      </g>
      <g transform="translate(0 112)"><ellipse cx="-81" rx="28" ry="21"/><ellipse cx="81" rx="28" ry="21"/></g>
    </g>
    <g transform="translate(462 140)">
      <path d="M-105 38L-146 77 -83 71Q-47 104 5 104Q141 105 141 -5Q139 -103 5 -103Q-135 -100 -105 38Z" fill="#ffe6be"/>
      <path d="M-105 32L-146 71 -83 65Q-47 98 5 98Q141 99 141 -11Q139 -109 5 -109Q-135 -106 -105 32Z" fill="#fffdf7" stroke="#d39369" stroke-width="4"/>
      <g transform="translate(13 -5) scale(${happy?2:.47})">${happy ? heart : dish(id,false)}</g>
    </g>
  </svg>`;
}
