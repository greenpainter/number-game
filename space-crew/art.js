import { parts, planets } from './mission.js';

const gradient = (id, colors) => `<linearGradient id="${id}">${colors.map((c,i) => `<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
export const rocketDefs = `<svg aria-hidden="true" width="0" height="0" style="position:absolute">
  <defs>
    ${gradient('steel',['#405384','#b5c8ff','#fff','#84a1e1','#304575'])}
    ${gradient('candy',['#b02a3d','#ff5642','#ff8e6c','#fd4e46','#bd203f'])}
    ${gradient('gold',['#e48625','#ffdf56','#fff68f','#ffc742','#da6908'])}
    ${gradient('pearl',['#8092c1','#e5eeff','#fff','#f4f7ff','#94aad4'])}
    <radialGradient id="glass" cx=".25" cy=".2" r=".9">
      <stop stop-color="#7dffff"/><stop offset=".65" stop-color="#1484ea"/><stop offset="1" stop-color="#1f2978"/>
    </radialGradient>
    <g id="part0">
      <path d="M90 125Q98 59 154 13Q160 8 166 13Q222 59 230 125Q161 154 90 125Z" fill="url(#candy)" stroke="#b42748" stroke-width="3"/>
      <path d="M114 87Q118 66 142 40" stroke="#ffc0ae" stroke-width="10" stroke-linecap="round" fill="none"/>
      <path d="M91 122Q160 148 229 122" stroke="#f8bc4d" stroke-width="13" fill="none"/>
    </g>
    <g id="part1">
      <circle cx="160" cy="218" r="61" fill="url(#steel)" stroke="#334a89" stroke-width="4"/>
      <circle cx="160" cy="215" r="56" fill="url(#gold)"/>
      <circle cx="160" cy="215" r="43" fill="url(#glass)" stroke="#623342" stroke-width="3"/>
      ${Array.from({length:8},(_,i)=>`<circle transform="rotate(${i*45} 160 215)" cx="160" cy="165" r="3.3" fill="#ac5429"/>`).join('')}
      <path d="M130 212Q132 193 150 187" fill="none" stroke="white" stroke-width="8" opacity=".8" stroke-linecap="round"/>
      <circle cx="177" cy="226" r="10" fill="white" opacity=".44"/>
    </g>
    <g id="fin">
      <path d="M100 266Q23 281 15 413Q16 428 30 417L99 371Z" fill="url(#candy)" stroke="#b62b44" stroke-width="3"/>
      <path d="M37 365Q41 320 72 300" fill="none" stroke="#ffac91" stroke-width="9" stroke-linecap="round"/>
    </g>
    <g id="part2"><use href="#fin"/><use href="#fin" transform="translate(320) scale(-1 1)"/></g>
    <g id="bell">
      <path d="M-16 392 L-28 444 Q-29 455 0 455 Q29 455 28 444 L16 392Z" fill="url(#steel)" stroke="#374982" stroke-width="3"/>
      <ellipse cy="446" rx="27" ry="8" fill="#ff9346" stroke="#2a3775" stroke-width="4"/>
    </g>
    <g id="part3">
      <use href="#bell" x="127"/><use href="#bell" x="193"/>
      <rect x="92" y="377" width="136" height="30" rx="11" fill="url(#gold)" stroke="#bf6320" stroke-width="3"/>
      <path d="M99 390H220" stroke="#e47318" stroke-width="5" stroke-dasharray="5 8"/>
    </g>
  </defs>
</svg>`;

export function ship(building = false) {
  const piece = id => `<g class="socket ${building?'empty':''}" data-part="${id}"><use href="#part${id}"/></g>`;
  return `<svg class="rocket" viewBox="0 0 320 466" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
    <g class="thrust">
      ${[127,193].map(x=>`<g transform="translate(${x} 444)">
        <path d="M-24 0Q-34 54 0 115Q34 54 24 0" fill="#ff7127"/>
        <path d="M-15 0Q-24 35 0 80Q24 35 15 0" fill="#fff471"/>
      </g>`).join('')}
    </g>
    ${piece(2)}${piece(3)}
    <path d="M90 123Q44 238 100 379Q160 396 220 379Q276 238 230 123Q160 146 90 123Z" fill="url(#pearl)" stroke="#7895c9" stroke-width="4"/>
    <path d="M93 353Q160 369 227 353" stroke="url(#candy)" stroke-width="16" fill="none"/>
    <path d="M160 290 169 305 186 308 173 320 176 337 160 329 144 337 147 320 134 308 151 305Z" fill="url(#gold)" stroke="#e59922" stroke-width="3"/>
    ${piece(0)}${piece(1)}
  </svg>`;
}

const views = ['67 0 186 153','81 149 158 137','0 177 320 310','69 313 182 160'];
export function workshop() {
  return `<div class="dock"><div class="floor"></div><div class="tower"></div>
    <div class="hull">${ship(true)}</div>
    <div class="pad"></div>
    <button class="go" hidden>발사!</button>
    <div class="countdown"></div>
    ${parts.map((name,i)=>`<button class="component c${i}" data-install="${i}" aria-label="${name} 끼우기">
      <svg viewBox="${views[i]}" aria-hidden="true"><use href="#part${i}"/></svg><span>${name}</span>
    </button>`).join('')}
  </div>`;
}

export function sprite(index) {
  return `<i aria-hidden="true" class="orb" style="background-position:${(index%3)*50}% ${Math.floor(index/3)*100}%"></i>`;
}

function terrain(id, shift) {
  let ridge = 'M0 140';
  for (let n=0; n<13; n++) {
    const y = 25 + 65 * Math.abs(Math.sin(n * 77 + shift * 101));
    const x = n * 100;
    ridge += id===1 ? `L${x+42} ${y}l58 80` : `Q${x+44} ${y-33} ${x+100} ${y+55}`;
  }
  return `<path d="${ridge} V400 H0Z" fill="${shift ? 'var(--rock)':'var(--ridge)'}"/>`;
}

export function surfaceArt(id) {
  const {color,light,shadow} = planets[id];
  return `<div class="terrain t${id}" style="--ground:${color};--rock:${light};--ridge:${shadow}">
    <div class="sky-paint"></div><div class="sun"></div>
    <svg viewBox="0 0 1200 400" preserveAspectRatio="none">
      ${terrain(id,0)}<g transform="translate(0 50)">${terrain(id,1)}</g>
      <path fill="var(--ground)" d="M0 180Q350 132 610 169Q845 211 1200 168V400H0Z"/>
      ${Array.from({length:15},(_,i)=>`<ellipse cx="${i*87}" cy="${245 + Math.sin(i*83)*65}" rx="${12 + (i%5)*9}" ry="10" fill="var(--ridge)" opacity=".43" stroke="var(--rock)" stroke-width="4"/>`).join('')}
    </svg>
  </div>`;
}
