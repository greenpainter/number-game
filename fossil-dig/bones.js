// Each drawing has its own viewBox so the same artwork fits the pit, tray and skeleton.
const skull = `<path fill-rule="evenodd" d="M9 77 Q5 44 37 43 L90 32 Q126 -3 174 18 Q214 26 211 76 L185 111 Q160 128 139 120 L37 138 Q10 139 12 117 L130 102 L138 88 L114 89 107 102 96 90 74 95 68 108 56 96 37 99 26 111 19 99 Q8 98 9 77Z
M126 56a24 23 0 1 0 48 0a24 23 0 1 0-48 0 M28 70a11 9 0 1 0 22 0a11 9 0 1 0-22 0 M78 70l17 -18 8 19Z"/>`;
const frill = `<path d="M100 65Q97 34 129 32Q145 -3 166 18Q203 1 206 37Q239 48 220 76Q245 108 206 120Q193 147 162 131L123 113Z"/>
<path fill-rule="evenodd" d="M18 83L43 74L13 30Q49 40 64 68L91 61L60 9Q100 19 129 53L171 85L132 130L46 148Q12 141 18 117L7 105Z M90 89a18 16 0 1 0 36 0a18 16 0 1 0-36 0 M36 95a8 7 0 1 0 16 0a8 7 0 1 0-16 0"/><path d="M20 119l53-9" fill="none"/>`;
function link(x,y,angle,length,width=22) {
  return `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${length/100} ${width/22})">
    <path d="M13 -9 Q55 -5 87 -9 C103 -29 111 -4 101 0 C111 12 99 24 87 9 Q55 5 13 9 C1 26 -13 7 -2 0 C-11 -15 5 -24 13 -9Z"/></g>`;
}
function spine(points) {
  return points.map(([x,y,angle,w,h])=>`<rect x="${x-w/2}" y="${y-h/2}" width="${w}" height="${h}" rx="${w*.25}" transform="rotate(${angle} ${x} ${y})"/>`).join('');
}
const ribs = `<path d="M12 34Q125 -10 262 33L252 62Q146 33 15 67Z"/>` +
  Array.from({length:7},(_,i)=>`<path d="M${27+32*i} 48 q-29 ${76-i*4} 8 ${126-i*6}l11 -9q-20 -55 2 -113Z"/>`).join('')+
  '<path d="M231 50q-22 21 10 49l38 -14 5 -37Z"/>';
const tail = spine(Array.from({length:13},(_,i)=>[19+i*24,31+93*Math.sin(i/6.3),30*Math.cos(i/6.3),22-i*.45,55-i*3.3]));
const neck = spine(Array.from({length:6},(_,i)=>[17+i*20,24+i*8,22,18,39]));
const tallNeck = spine(Array.from({length:11},(_,i)=>[32+i*12+24*Math.sin(i*.7),21+i*20,56-34*Math.sin(i*.7),22,42]));
const foot = '<path d="M12 225Q16 202 78 204L104 198Q131 200 128 234H10ZM39 211L34 232M66 209L63 232"/>';
const back = link(88,25,111,91,39)+link(61,120,58,95,27)+foot;
const front = link(69,27,77,94,28)+link(88,123,89,82,22)+foot;
const arms = link(112,19,127,72)+link(64,81,182,43,16)+'<path d="M32 77L8 104L40 94 17 121 61 89Z"/>';

// Each entry is [x, y, width, height] within the assembled 1000x520 workbench.
export const slots = [
  [[69,63,253,166],[302,121,118,83],[399,153,262,169],[309,234,106,98],[523,236,154,230],[648,161,295,149]],
  [[54,135,254,194],[270,143,128,88],[382,147,305,188],[350,243,145,205],[559,249,146,207],[661,158,271,156]],
  [[72,36,143,100],[163,61,197,214],[346,212,306,155],[299,280,122,198],[517,286,133,191],[632,228,304,128]],
];
export function picture(species, part) {
  const art = [species===1 ? frill : skull, species===2 ? tallNeck : neck, ribs, species===0 ? arms : front, back, tail][part];
  const box = [[242,160],species===2 ? [174,260] : [138,90],[300,190],species===0 ? [144,132] : [142,246],[142,246],[336,156]][part];
  return `<svg aria-hidden="true" viewBox="0 0 ${box.join(' ')}" class="bone" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
}
