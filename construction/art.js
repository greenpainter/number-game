import { projects, boom, stick } from './site.js';

const seq = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
const gradient = (id, top, bottom) => `<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;
const stripe = (x,y,w,h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#stripes)" rx="4"/>`;
const hub = (x,y,r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#586077"/><circle cx="${x}" cy="${y}" r="${r*.56}" fill="#d1dde7"/>`;
const wheels = (xs,r) => xs.map(x => `<g transform="translate(${x} ${-r})">
  <circle r="${r}" fill="#313c51"/><circle r="${r*.84}" class="wheel" stroke="#5f7381" stroke-width="7" stroke-dasharray="8 5" fill="none"/>
  ${hub(0,0,r*.69)}<circle r="${r*.15}" fill="#4e6275"/></g>`).join('');

export function landscape(index) {
  return `<svg class="land" viewBox="0 0 1200 650" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    ${gradient('air',projects[index].sky, '#fffae4')}
    ${gradient('grass','#a6cf6a','#68b87a')}
    ${gradient('earth','#f9d998','#efa95e')}
    <g id="cloud" fill="#fff" opacity=".82"><rect x="-95" width="190" height="40" rx="23"/><circle cx="-35" r="35"/><circle cx="19" cy="-11" r="49"/><circle cx="56" cy="3" r="29"/></g>
    <g id="tree"><rect x="-6" y="-48" width="12" height="48" rx="5" fill="#965d39"/><ellipse cy="-63" rx="30" ry="44" fill="#49a778"/><ellipse cx="-7" cy="-75" rx="23" ry="32" fill="#71c970"/></g>
  </defs>
  <path fill="url(#air)" d="M0 0H1200V650H0z"/>
  <g class="sun">
  <circle cx="998" cy="115" r="76" fill="#fff5a2" opacity=".53"/><circle cx="998" cy="115" r="62" fill="#ffdc5c"/>
  <path d="M974 110v5m48-5v5m-32 10q8 11 16 0" stroke="#994d28" stroke-width="6" stroke-linecap="round" fill="none"/>
  </g>
  <use href="#cloud" transform="translate(192 122)"/><use href="#cloud" transform="translate(782 75) scale(.6)"/><use href="#cloud" transform="translate(1102 203) scale(.7)"/>
  <path fill="#81cacc" d="M0 305Q114 190 233 275T450 272Q530 158 643 277T854 238Q947 141 1091 254T1200 221V480H0Z"/>
  ${seq(18,i=>`<g transform="translate(${i*72-21} ${252 + i*47%89})"><rect width="65" height="155" rx="6" fill="${i%2?'#fae4ba':'#ffeecf'}"/><path d="M7 18h51M7 42h51M7 66h51" stroke-width="12" stroke-dasharray="11 9" stroke="#a8d4d6"/></g>`)}
  <path fill="url(#grass)" d="M0 343Q175 285 380 366Q521 294 743 337T1200 299V510H0Z"/>
  ${seq(17,i=>`<use href="#tree" transform="translate(${i*78+5} ${376+i*29%55}) scale(${.65+i%4*.11})"/>`)}
  <path fill="url(#earth)" d="M0 432Q540 399 1200 428V650H0Z"/>
  <path d="M0 484H1200M0 556H1200" stroke="#e3a75b" stroke-width="10" stroke-dasharray="20 12" opacity=".55"/>
  ${seq(64,i=>`<ellipse cx="${(i*417)%1200}" cy="${442+i*17%198}" rx="${i*11%13+5}" ry="4" fill="${i%3?'#dfa35a':'#ffeaae'}" opacity=".6"/>`)}
  </svg>`;
}

export const defs = `<defs>
  ${gradient('sunny','#ffe25f','#ffa20c')}
  ${gradient('glass','#c9f4f9','#6dc2d7')}
  ${gradient('engine','#fb8567','#da3f32')}
  ${gradient('steel','#c0d2e3','#617488')}
  ${gradient('dirt','#c48145','#99532a')}
  <pattern id="stripes" width="30" height="20" patternUnits="userSpaceOnUse" patternTransform="skewX(-30)"><path fill="#ffc332" d="M0 0h30v20H0z"/><path fill="#323c50" d="M0 0h14v20H0z"/></pattern>
  <g id="driver" stroke="none">
    <path d="M-24 12Q-41 -25 -21 -26L0 -10 20 -26Q42 -26 26 10Z" fill="#bc7039"/>
    <ellipse rx="32" ry="30" fill="#e99443"/>
    <ellipse cy="8" rx="18" ry="13" fill="#fff1bf"/>
    <path d="M-14 -3v4m28-4v4M-3 6h6" stroke="#422f2d" stroke-width="6"/>
    <path d="M-28 -12Q-28 -42 0 -42T28 -12" fill="#ffd445"/>
    <path d="M0 -46V-26M-33 -12h66" stroke="#ffba21" stroke-width="9"/>
    <circle cx="-22" cy="5" r="5" fill="#ff9682"/><circle cx="22" cy="5" r="5" fill="#ff9682"/>
  </g>
  <g id="rock"><path d="M-39 5Q-39 -12 -23 -12Q-17 -30 1 -22Q21 -33 31 -11Q42 -11 42 5Z" fill="url(#dirt)" stroke="#924b2c" stroke-width="3"/><path d="M-19 -8l8 -5M9 -8h7" stroke="#ebb179" stroke-width="6"/></g>
  <g id="cone"><path d="M-23 0L-6 -55Q0 -61 6 -55L23 0" fill="#fc632a"/><path d="M-13 -32H13L17 -19H-17Z" fill="white" stroke="none"/><rect x="-28" y="-9" width="56" height="10" rx="4" fill="#ff8734"/></g>
</defs>`;

export function digger(load) {
  return `<ellipse cx="215" cy="519" rx="192" ry="15" fill="#82432642" stroke="none"/>
    <g transform="translate(0 511)">
      <rect x="43" y="-86" width="333" height="90" rx="45" fill="#273348"/>
      <rect x="51" y="-78" width="317" height="74" rx="37" stroke="#627183" stroke-width="11" stroke-dasharray="12 7" fill="none"/>
      ${[98,155,211,267,323].map(x=>hub(x,-41,24)).join('')}
      <rect x="108" y="-112" width="196" height="27" rx="7" fill="url(#steel)"/>
      <path d="M98 -178v-52h-13v-10h32v62" fill="#505d74"/>
      <path d="M31 -158Q31 -193 64 -193H176L186 -249Q189 -263 205 -263H294Q311 -263 315 -245L344 -126 311 -103H63Q31 -103 31 -132Z" fill="url(#sunny)"/>
      <path d="M189 -158L200 -246H294L315 -158Z" fill="url(#glass)"/>
      <use href="#driver" transform="translate(228 -187) scale(.88)"/>
      <path d="M270 -160l34 -37m-12 -11 24 23" stroke-width="7"/>
      <path d="M61 -167v23m13-23v23m13-23v23m13-23v23" stroke-width="8"/>
      <rect x="187" y="-276" width="129" height="18" rx="8" fill="#ffba23"/>
      <rect x="208" y="-296" width="29" height="19" rx="8" fill="#ff663a"/>
      ${stripe(152,-139,116,21)}
      <path d="M40 -122H131" stroke="#fff2a2" stroke-width="7"/>
    </g>
    <g transform="translate(530 510) scale(${1-load*.13} ${1-load*.22})">
      <path d="M-129 0L-73 -43Q-33 -98 0 -87Q34 -102 63 -51L134 0Z" fill="url(#dirt)" stroke="#8b552b"/>
      <path d="M-82 -32L-56 -45M-29 -62L-14 -55M27 -49h17M-21 -28h19M58 -23h8" stroke="#f0aa62" stroke-width="12"/>
    </g>
    ${[0,1].map(i=>{
      const len=i?stick:boom;
      return `<g id="arm${i}">
        <path d="M23 -14 L70 -51 H${len-70}L${len-20} -4" stroke-width="11" fill="none"/>
        <path d="M49 -51 H${len-155}" stroke-width="22"/><path d="M49 -51 H${len-155}" stroke="#d7e2e6" stroke-width="12"/>
        <path d="M-5 -25L${len*.59} -30L${len} -16Q${len+23} -1 ${len} 17L0 27Q-41 0 -5 -25Z" fill="url(#sunny)"/>
        <path d="M52 -10H${len*.6}" stroke-width="9" stroke="#fff2ac"/>
        ${hub(0,0,21)}
      </g>`;
    }).join('')}
    <g id="bucket">
      <g id="scoop"><use href="#rock" x="-12" y="33"/></g>
      <path d="M12 -12Q70 37 20 66L-67 61L-76 44L-22 38L-9 -6Z" fill="url(#steel)"/>
      <path d="M-58 57l-8 13m28-12 -8 14m28-12 -8 13" stroke-width="8"/>
      ${hub(0,0,15)}
    </g>`;
}

export function truck(load) {
  return `<g id="truck" transform="translate(695 511)">
    <ellipse cx="179" cy="6" rx="220" ry="16" fill="#82432645" stroke="none"/>
    <rect x="-17" y="-81" width="402" height="37" rx="12" fill="#586377"/>
    <path d="M254 -75V-214Q254 -228 270 -228H333Q351 -228 359 -209L396 -126V-54H254Z" fill="url(#engine)"/>
    <path d="M272 -133V-209H338L370 -133Z" fill="url(#glass)"/>
    <use href="#driver" transform="translate(312 -162) scale(.88)"/>
    <rect x="273" y="-120" width="28" height="10" rx="5" fill="#ffde84"/>
    <rect x="370" y="-102" width="29" height="23" rx="6" fill="#ffffca"/>
    <rect x="375" y="-70" width="34" height="23" rx="8" fill="url(#steel)"/>
    <g id="bed" transform="translate(4 -93)">
      ${seq(load,i=>`<use href="#rock" transform="translate(${51+59*i} ${-99-i%2*27}) scale(1.82)"/>`)}
      <path d="M-28 -123H224L246 -167H272L229 2H0Z" fill="url(#sunny)"/>
      <path d="M-27 -122H226" stroke-width="17"/><path d="M-27 -122H226" stroke="#ffe777" stroke-width="8"/>
      ${seq(4,i=>`<path d="M${10+i*53} -92l15 63" stroke="#be6b17" stroke-width="16"/><path d="M${7+i*53} -92l15 63" stroke="#ffeb86" stroke-width="10"/>`)}
      ${hub(5,-2,11)}
    </g>
    ${wheels([52,153,319],48)}
  </g>`;
}

export function crane() {
  return `<g stroke-width="5">
    <g stroke="#c88629" fill="#ffb921"><rect x="884" y="47" width="70" height="442" fill="#ffeba1"/>
    ${seq(6,i=>`<path d="M884 ${i*70+62}l70 69h-70l70 -69Z" stroke-width="7" fill="none"/>`)}
    <rect x="860" y="466" width="120" height="40" rx="5" fill="#627687"/></g>
    <rect x="842" y="58" width="100" height="99" rx="14" fill="url(#sunny)"/>
    <rect x="854" y="74" width="77" height="72" rx="6" fill="url(#glass)"/>
    <use href="#driver" transform="translate(894 118) scale(.84)"/>
    <rect x="52" y="17" width="1006" height="48" rx="8" fill="url(#sunny)"/>
    ${seq(16,i=>`<path d="M${61+i*60} 55l30 -30 30 30Z" stroke="#ce8010" fill="#fff6b9"/>`)}
    <rect x="958" y="65" width="103" height="54" rx="8" fill="#8190a4"/>
    ${stripe(964,84,91,21)}
    <use href="#cone" x="799" y="517"/><use href="#cone" x="263" y="510"/>
    </g>`;
}

export function block(index, n, finished = false) {
  const p = projects[index];
  const roof = n === p.floors - 1;
  const color = p.colors[n];
  const window = x => `<g transform="translate(${x} 0)">
    <rect x="-25" y="-23" width="50" height="40" rx="9" fill="url(#glass)" stroke="#f6ffff" stroke-width="6"/>
    <path d="M-28 23h56" stroke="#355065"/><path d="M0 -23v39" stroke="#fff"/>
  </g>`;
  if (roof) return `<g>
    <path fill="${color}" d="${index===2?'M-160 35V-35h52v26h45v-26h50v26h30v-26h50v26h42v-26h51v70Z':'M-173 35L-97 -35H97L173 35Z'}"/>
    <circle r="24" cy="4" fill="#fff4ca"/>
    <path d="M0 -10V4L10 10" stroke="#5c4e55" fill="none"/>
    ${finished ? '<path d="M0 -36V-116" stroke-width="7"/><path d="M4 -115L87 -87L4 -64Z" fill="#ef4557"/>' : ''}
  </g>`;
  return `<rect x="-154" y="-37" width="308" height="74" rx="5" fill="${color}"/>
    <path d="M-146 -28H146" stroke="#ffffff75"/>
    ${window(-98)}${window(98)}
    ${n ? window(0) : '<path d="M-29 37V-7a29 24 0 0 1 58 0V37Z" fill="#884935"/><circle cx="13" cy="10" r="6" stroke="none" fill="#ffdf47"/>'}`;
}

export function tower(site) {
  const {index, floors,phase}=site;
  const finished = phase === 'done';
  return `<rect x="357" y="488" width="366" height="22" rx="9" fill="url(#steel)"/>
    ${seq(floors,i=>`<g transform="translate(540 ${453-i*74})">${block(index,i,finished)}</g>`)}
    ${finished ? '' : `<g id="lift">
      <path id="ropes" stroke="#3a4759" fill="none"/>
      <g id="pulley"><rect x="-49" y="27" width="98" height="44" rx="8" fill="#524d4b"/>${stripe(-40,39,80,19)}</g>
      <g id="module"><rect x="-40" y="-54" width="80" height="17" rx="4" fill="#df4944"/>${block(index,floors)}</g>
    </g>`}`;
}
