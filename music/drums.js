// Each instrument has a stationary hit shape around a separately animated drawing.
const shells = {
  tom1: ['#077478', '#12b8ad', '#85fbda', '#2fdacf', '#0ca9ae', '#086d78'],
  tom2: ['#2856a9', '#468dea', '#95dbff', '#58b5fa', '#327ce5', '#20468e'],
  snare: ['#bd4926', '#ff7334', '#ffcd79', '#ffa643', '#f97b30', '#b14b24'],
  floor: ['#64349b', '#9158da', '#d7a6ff', '#b47bf7', '#9957d9', '#542884'],
};
const chrome = ['#566584', '#cfdae7', '#ffffff', '#8496b0', '#52617e', '#c2d4ed'];
const brass = ['#d37b12', '#ffc342', '#ffe492', '#ffc443', '#efa321', '#b6650e'];

function gradient(id, colors, vertical = false) {
  const stops = colors.map((color, i) =>
    `<stop offset="${i / (colors.length - 1)}" stop-color="${color}"/>`);
  return `<linearGradient id="${id}" ${vertical ? 'x2="0" y2="1"' : ''}>${stops.join('')}</linearGradient>`;
}

const defs = `<defs>
  ${Object.entries(shells).map(([name, colors]) => gradient(name, colors)).join('')}
  ${gradient('chrome', chrome)}
  ${gradient('rim', ['#fff', '#c3d4e8', '#8595b1', '#eff6fc', '#ffffff', '#95a8c2'], true)}
  ${gradient('skin', ['#c0c6d3', '#f5ede1', '#fffcf3', '#fffefb'], true)}
  ${gradient('red', ['#ffa684', '#ff6351', '#fa4033', '#ce282f', '#ac1726'], true)}
  ${gradient('brass', brass)}
  ${gradient('gold', ['#fff6b1', '#ffdf5d', '#ffba27', '#ffcf3c', '#ffda57'], true)}
  ${gradient('star', ['#fff18a', '#ffce30', '#ff9a16'], true)}
  <radialGradient id="shade"><stop stop-color="#b85c27" stop-opacity=".31"/><stop offset="1" stop-color="#d98b49" stop-opacity="0"/></radialGradient>
  <radialGradient id="face" cx=".48" cy=".58" r=".58">
    <stop stop-color="white"/><stop offset=".76" stop-color="#fff9ed"/><stop offset="1" stop-color="#e0cdb6"/>
  </radialGradient>
  <g id="bolt"><circle cy="2" r="8" fill="#162449" opacity=".26"/><circle r="7" fill="url(#rim)" stroke="#778097" stroke-width="1.2"/><path d="M-3 0h6M0 -3v6" stroke="#6f768b" stroke-width="1.8" stroke-linecap="round" transform="rotate(30)"/></g>
  <path id="starShape" d="M-9 -52 Q0 -69 10 -52 L22 -28 50 -24 Q69 -21 56 -6 L35 14 40 42 Q43 60 26 52 L0 39 -26 52 Q-43 60 -40 42 L-35 14 -56 -6 Q-69 -21 -50 -24 L-22 -28Z"/>
</defs>`;

function playable(id, name, key, x, y, angle, drawing, hit) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})" class="drum ${id}"
      data-note="${id}" data-code="Key${key}" role="button" tabindex="0" aria-label="${name}">
    <g class="drum-art">${drawing}</g>
    <g class="hitbox">${hit}</g>
  </g>`;
}

function label(name, y, color = '#44516d') {
  return `<text text-anchor="middle" y="${y}" fill="${color}" font-size="31">${name}</text>`;
}

function stand(x, top, bottom, span, legs = true) {
  const height = bottom - top;
  return `<g transform="translate(${x} ${top})">
    <rect x="-9" width="18" height="${height}" rx="7" fill="url(#chrome)" stroke="#52617e" stroke-width="2"/>
    <rect x="-14" y="${height * .4}" width="28" height="22" rx="6" fill="url(#chrome)" stroke="#4d5975" stroke-width="3"/>
    ${legs ? [-1, 1].map(dir => `<g transform="translate(0 ${height}) scale(${dir} 1)">
      <path d="M0 -83 L${span} 0" stroke="#637492" stroke-width="16" stroke-linecap="round"/>
      <path d="M0 -86 L${span} -3" stroke="#e1ebf7" stroke-width="6"/>
      <rect x="${span - 16}" y="-10" width="32" height="21" rx="9" fill="#3a4054"/>
      <rect x="${span - 12}" y="-8" width="24" height="6" rx="3" fill="#687389"/>
    </g>`).join('') : ''}
    <rect x="-16" y="${height - 95}" width="32" height="22" rx="6" fill="#455372"/>
  </g>`;
}

function drum(id, name, key, x, y, angle, r, h, depth) {
  // Curved hoops and lugs follow the front half of the drum.
  const arc = (dy, d) => `M${-r} ${dy} a${r} ${h} 0 0 0 ${2*r} 0 v${d} a${r} ${h} 0 0 1 ${-2*r} 0Z`;
  const lugs = [-.91, -.45, .45, .91].map(t => {
    const offset = Math.sqrt(1 - t*t) * h;
    const size = Math.abs(t) > .8 ? .8 : 1;
    return `<g transform="translate(${t*r} ${offset}) scale(${size} 1)" stroke="#606d87" stroke-width="1.6">
      <rect x="-6" y="5" width="12" height="${depth}" fill="url(#chrome)"/>
      <rect x="-13" y="${depth/2-14}" width="26" height="40" rx="9" fill="url(#chrome)"/>
      <rect x="-12" y="-5" width="24" height="22" rx="6" fill="url(#chrome)"/>
      <rect x="-13" y="${depth-8}" width="26" height="20" rx="6" fill="url(#chrome)"/>
    </g>`;
  }).join('');
  return playable(id, name, key, x, y, angle, `
    <path d="${arc(0, depth+17)}" fill="#4c5573" stroke="#59667b" stroke-width="3"/>
    <path d="${arc(0, depth+12)}" fill="url(#rim)"/>
    <path d="${arc(0, depth)}" fill="url(#${id})"/>
    <path d="${arc(0, 29)}" fill="#272437" opacity=".2"/>
    <path d="${arc(0, 17)}" fill="url(#chrome)" stroke="#657693" stroke-width="2"/>
    <ellipse rx="${r}" ry="${h}" fill="url(#rim)" stroke="#7788a4" stroke-width="2"/>
    <ellipse rx="${r-6}" ry="${h-5}" stroke="#fff" stroke-width="4" fill="none"/>
    <ellipse rx="${r-15}" ry="${h-13}" fill="url(#skin)" stroke="#717a8d" stroke-width="3"/>
    <ellipse rx="${r-23}" ry="${h-20}" fill="none" stroke="#ac9d91" stroke-width="2" opacity=".33"/>
    ${lugs}${label(name, 15)}`,
    `<ellipse rx="${r+3}" ry="${h+4}"/><path d="${arc(0, depth+17)}"/>`);
}

function cymbal(id, name, key, x, y, angle, r, h) {
  const grooves = [0.46, .5, .58, .72, .75, .84, .88, .92];
  const layer = `<ellipse cy="10" rx="${r}" ry="${h}" fill="url(#brass)" stroke="#c67712" stroke-width="4"/>
    <ellipse rx="${r}" ry="${h}" fill="url(#gold)" stroke="#eda121" stroke-width="3"/>`;
  return playable(id, name, key, x, y, angle, `
    ${id === 'hat' ? `<g transform="translate(0 24)">${layer}</g>` : ''}
    ${layer}
    <g transform="scale(${r/100} ${h/100})" fill="none">
      <circle r="97" stroke="#ffef9a" stroke-width="3"/>
      ${grooves.map(t => `<circle r="${t*100}" stroke="#bc7012" stroke-width="1" opacity=".29"/>`).join('')}
      <path d="M0 0 -91 -31 A96 96 0 0 1 -66 -70Z M0 0 89 36 A96 96 0 0 1 66 70Z" fill="#fffbd6" opacity=".42"/>
      <path d="M-83 -40A92 92 0 0 1 -32 -86" stroke="#fff9ce" stroke-width="6" stroke-linecap="round"/>
    </g>
    <ellipse cy="-8" rx="48" ry="23" fill="#bd660c" opacity=".36"/>
    <ellipse cy="-15" rx="46" ry="26" fill="url(#brass)" stroke="#ffed7f" stroke-width="3"/>
    <ellipse cy="-30" rx="25" ry="12" fill="#694819"/>
    <rect x="-11" y="-60" width="22" height="33" rx="6" fill="url(#chrome)" stroke="#635441" stroke-width="2"/>
    <rect x="-23" y="-60" width="46" height="14" rx="7" fill="url(#rim)" stroke="#655644" stroke-width="2"/>
    ${label(name, h*.59, '#864211')}`, `<ellipse cy="3" rx="${r+3}" ry="${h+14}"/>`);
}

function kick(x, y) {
  return playable('kick', '킥', 'F', x, y, 0, `
    <circle cy="-14" r="174" fill="#af2830" stroke="#9e242d" stroke-width="3"/>
    <circle r="176" fill="url(#red)" stroke="#ac2b26" stroke-width="3"/>
    <circle r="168" stroke="#ffaea0" stroke-width="4" fill="none" opacity=".67"/>
    <circle r="148" fill="url(#rim)" stroke="#a32532" stroke-width="5"/>
    <circle r="136" fill="url(#face)" stroke="#545669" stroke-width="4"/>
    <circle r="124" fill="none" stroke="#cead8c" stroke-width="2" stroke-dasharray="5 6" opacity=".6"/>
    ${Array.from({length:10}, (_, i) => `<use href="#bolt" transform="rotate(${i*36+18}) translate(0 -157) scale(1.22)"/>`).join('')}
    <g transform="translate(0 -23) scale(1.08)">
      <use href="#starShape" y="5" fill="#f48817" stroke="#e97b0e" stroke-width="4"/>
      <use href="#starShape" fill="url(#star)" stroke="#ffb329" stroke-width="4"/>
      <path d="M-14 -26l9 -18" stroke="white" stroke-width="6" stroke-linecap="round" opacity=".76"/>
      <g fill="#533128"><ellipse cx="-18" rx="5" ry="7"/><ellipse cx="18" rx="5" ry="7"/></g>
      <path d="M-6 7q6 9 12 0" fill="none" stroke="#533128" stroke-width="4" stroke-linecap="round"/>
      <g fill="#ff8567"><ellipse cx="-28" cy="10" rx="7" ry="5"/><ellipse cx="28" cy="10" rx="7" ry="5"/></g>
    </g>
    ${label('킥', 85)}`, '<circle r="178"/>');
}

export function drumKit(tall) {
  const drop = tall ? 200 : 0;
  const base = 580 + drop;
  return `<svg class="kit" viewBox="0 0 1150 ${650+drop}" role="group" aria-label="드럼 세트">
    ${defs}
    <g pointer-events="none">
      <ellipse cx="575" cy="${base}" rx="570" ry="71" fill="url(#shade)"/>
      ${[142,302,573,922].map(x => `<ellipse cx="${x}" cy="${base+(x===573 ? 36 : 0)}" rx="211" ry="29" fill="url(#shade)"/>`).join('')}
      ${stand(225, 125, base-45, 70)}${stand(923, 125, base-55, 60)}
      ${stand(141, 285 + drop/2, base, 74)}${stand(295, 420 + drop, base+21, 83)}
      ${stand(936, 390 + drop, base+23, 126)}${stand(573, 408 + drop, base+27, 184)}
      <image class="bear" href="./bear.webp" width="340" height="227" x="405" y="${2+drop*.5}"/>
    </g>
    ${cymbal('crash','크래시','Q',217,119+drop*.13,12,180,84)}
    ${cymbal('ride','라이드','R',929,117+drop*.15,-12,185,87)}
    ${drum('tom1','하이 탐','W',437,211+drop*.68,-10,133,76,94)}
    ${drum('tom2','미들 탐','E',713,211+drop*.68,10,133,76,94)}
    ${cymbal('hat','하이햇','A',150,294+drop*.56,4,139,68)}
    ${drum('snare','스네어','S',290,433+drop,-6,163,90,83)}
    ${drum('floor','플로어 탐','D',920,393+drop,6,168,95,141)}
    ${kick(573,458+drop)}
  </svg>`;
}
