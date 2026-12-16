const repeat = (count, make) => Array.from({length:count},(_,i)=>make(i)).join('');
const rooflines = [
  'M40 306Q39 256 82 233Q123 214 231 196L330 100Q355 73 415 71L574 71Q647 70 716 126L797 191L935 202Q959 205 958 247L962 327Q960 370 916 371H74Q32 371 40 306Z',
  'M36 323L39 237Q41 188 99 186L225 176L297 63Q318 30 382 30H575Q637 30 637 91V187H945Q963 187 963 206V324Q963 368 921 368H69Q31 368 36 323Z',
  'M52 317L55 180L103 64Q119 24 182 24H852Q944 25 944 111V322Q944 377 875 377H128Q52 375 52 317Z',
];
const glass = [
  'M268 193L352 110Q374 91 418 91H486V193ZM517 91H576Q639 92 695 143L748 193H517Z',
  'M267 175L321 80Q343 53 380 53H443V175ZM471 53H564Q609 53 609 98V175H471Z',
  'M86 176L126 79Q137 59 161 59H265V176ZM287 59H478V176H287ZM500 59H693V176H500ZM715 59H853Q910 59 910 117V176H715Z',
];
const baseColor = ['#f35645','#19afae','#ffc125'];
function gradient(id, colors, horizontal=false) {
  return `<linearGradient id="${id}" x2="${+horizontal}" y2="${+!horizontal}">${colors.map((color,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${color}"/>`).join('')}</linearGradient>`;
}

export const definitions = `<svg class="defs" aria-hidden="true" width="0" height="0"><defs>
 ${gradient('sky',['#224364','#3a83ae','#80d8ed'])}
 ${gradient('rubber',['#484d60','#151827','#343c52','#0d1526'])}
 ${gradient('chrome',['#ffffff','#b5c9db','#75889d','#e3f3f9','#94abc6'])}
 ${gradient('gold',['#fff99f','#ffbf15','#ce6108','#ffdf47'])}
 ${gradient('blue',['#b6f3ff','#3296ee','#2b48af','#4dc5fc'])}
 ${gradient('mud',['#ac6c3c','#7a412b','#633626'])}
 <linearGradient id="lacquer" x2="0" y2="1">
  <stop stop-color="#fff" stop-opacity=".58"/><stop offset=".08" stop-color="#fff" stop-opacity=".15"/>
  <stop offset=".5" stop-color="#fff" stop-opacity=".04"/><stop offset=".57" stop-color="#fff" stop-opacity=".34"/>
  <stop offset=".62" stop-color="#fff" stop-opacity=".04"/><stop offset=".84" stop-color="#4c1233" stop-opacity=".08"/>
  <stop offset="1" stop-color="#301421" stop-opacity=".45"/>
 </linearGradient>
 <radialGradient id="lamp" cx=".3" cy=".3"><stop stop-color="white"/><stop offset=".5" stop-color="#fffad1"/><stop offset="1" stop-color="#ffc71d"/></radialGradient>
 <radialGradient id="bubble" cx=".35" cy=".33"><stop stop-color="white"/><stop offset=".5" stop-color="#c4f6ff"/><stop offset="1" stop-color="#52bcdf"/></radialGradient>
</defs></svg>`;

export function chassis(model) {
  const body = rooflines[model];
  const windows = glass[model];
  const flares = [224,768].map(x=>`
    <path d="M${x-123} 361a123 123 0 0 1 246 0" fill="#172035" stroke="#321a21" stroke-opacity=".42" stroke-width="10"/>
    <path d="M${x-128} 349a129 129 0 0 1 256 0" fill="none" stroke="#fff" stroke-opacity=".39" stroke-width="7"/>
    `).join('');
  return `<svg class="chassis" viewBox="0 0 1000 480" aria-hidden="true">
    <defs>
      <clipPath id="body"><path d="${body}"/></clipPath>
      <clipPath id="windows"><path d="${windows}"/></clipPath>
      <radialGradient id="shade"><stop stop-color="#0d2342" stop-opacity=".48"/><stop offset="1" stop-color="#1d1f35" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="500" cy="444" rx="498" ry="33" fill="url(#shade)"/>
    <rect x="129" y="337" width="723" height="55" rx="25" fill="#1c2231"/>
    ${model===0 ? '<path d="M849 205L871 166H916L890 209" fill="#283244"/><rect x="808" y="145" width="166" height="27" rx="13" fill="url(#rubber)"/>' : ''}
    <path d="${body}" stroke="#243447" stroke-width="9" fill="${baseColor[model]}"/>
    <g clip-path="url(#body)">
      ${[0,322,650].map((x,i)=>`<rect id="zone${i}" x="${x}" width="${i===0 ? 322 : i===1 ? 328 : 350}" height="400" fill="${baseColor[model]}"/>`).join('')}
      <path d="${body}" fill="url(#lacquer)"/>
      <path d="${windows}" fill="url(#sky)" stroke="#213651" stroke-width="11" stroke-linejoin="round"/>
      <g clip-path="url(#windows)" stroke="#b2ffff" stroke-opacity=".28" stroke-width="33">
        ${[230,465,525,730,900].map(x=>`<path d="M${x} 48l-103 150"/>`).join('')}
      </g>
      <path d="M25 352H982" stroke="#11223c" stroke-width="30" stroke-opacity=".52"/>
      <path d="M123 207H898" stroke="#fff" stroke-width="5" stroke-opacity=".4" stroke-linecap="round"/>
      <path d="M325 205L374 346H615L651 205M490 203V345" stroke="#02213c" stroke-opacity=".29" stroke-width="5" fill="none"/>
      ${[393,546].map(x=>`<rect x="${x}" y="218" width="60" height="18" rx="9" fill="url(#chrome)" stroke="#243447" stroke-opacity=".52" stroke-width="4"/>`).join('')}
      ${flares}
    </g>
    <ellipse cx="301" cy="177" rx="45" ry="24" fill="url(#rubber)"/>
    <ellipse cx="295" cy="172" rx="38" ry="17" fill="url(#chrome)"/>
    <rect x="40" y="257" width="81" height="47" rx="19" fill="url(#lamp)" stroke="#59361e" stroke-width="5"/>
    <rect x="896" y="222" width="61" height="71" rx="17" fill="#db352d" stroke="#933128" stroke-width="5"/>
    <rect x="903" y="230" width="47" height="23" rx="10" fill="#ff9892"/>
    <rect x="903" y="263" width="47" height="17" rx="8" fill="#ffe771"/>
    <rect x="23" y="321" width="90" height="51" rx="19" fill="url(#chrome)" stroke="#39404a" stroke-width="4"/>
    <rect x="888" y="321" width="89" height="51" rx="19" fill="url(#chrome)" stroke="#39404a" stroke-width="4"/>
  </svg>`;
}

export function wheel(style, bolts=0) {
  const worn = style===-1;
  const metal = ['chrome','gold','blue'][style] || 'chrome';
  const spokes = style===1?5:7;
  return `<svg class="wheel" viewBox="-110 -110 220 220" aria-hidden="true">
    <circle r="104" fill="url(#rubber)" stroke="#101527" stroke-width="7"/>
    ${repeat(26,i=>`<path d="M-7 -102l10 12" stroke="#777986" stroke-width="5" opacity=".44" transform="rotate(${360*i/26})"/>`)}
    <circle r="79" fill="#191e2b" stroke="#4a5262" stroke-width="5"/>
    <circle r="65" fill="url(#${metal})"/>
    <circle r="55" fill="#263342"/>
    ${repeat(spokes,i=>`<path d="${style===2?'M-11 0L10 -56H28L6 -23H20L-8 10':'M-13 0L-10 -57H10L13 0Z'}" fill="url(#${metal})" transform="rotate(${i*360/spokes})"/>`)}
    <circle r="31" fill="url(#${metal})" stroke="#344152" stroke-width="4"/>
    <circle r="16" fill="#243447"/>
    ${worn?`<path d="M-85 -63l24 19 -16 4 20 21M78 61l-24 -10 19 -10 -21 -10" stroke="#0e0f14" stroke-width="9" fill="none"/>
      ${repeat(bolts,i=>`<g transform="rotate(${i*120}) translate(0 -37)"><path d="M-21 1L-10 -18H10L21 1 10 18H-10Z" stroke="#72380e" stroke-width="4" fill="url(#gold)"/><path d="M-11 0H11" stroke="#834619" stroke-width="5"/></g>`)}`:''}
    </svg>`;
}

export const mud = `<svg viewBox="-65 -65 130 130" aria-hidden="true">
  <path fill="url(#mud)" d="M-29 -26Q-51 -54 -25 -45Q-11 -36 -8 -38Q7 -64 17 -32Q47 -45 40 -24Q35 -16 45 -7Q73 7 40 14Q31 44 8 32Q-9 58 -24 33Q-52 48 -43 15Q-66 9 -47 -9Q-48 -26 -29 -26"/>
  <g fill="#79432b"><circle cx="31" cy="-45" r="6"/><circle cx="-24" cy="53" r="6"/><circle cx="-52" cy="31" r="8"/></g>
  <path d="M-27 -13q5 -10 17 -11" stroke="#d59e6d" stroke-width="7" fill="none" stroke-linecap="round"/>
</svg>`;
