import { drumKit } from './drums.js';

export const instruments = {
  drums: '드럼', piano: '피아노', marimba: '마림바', harp: '하프', percussion: '타악기',
  epiano: '전자피아노', organ: '오르간', bells: '핸드벨', kalimba: '칼림바', guitar: '기타',
};
const percussion = {
  bongo: '봉고', conga: '콩가', tambourine: '탬버린', shaker: '마라카스',
  triangle: '트라이앵글', claves: '클라베스', cowbell: '카우벨', clap: '손뼉',
};
const solfege = ['도', '도♯', '레', '레♯', '미', '파', '파♯', '솔', '솔♯', '라', '라♯', '시'];
const scale = [0, 2, 4, 5, 7, 9, 11];
const colors = ['#eb5246', '#f58630', '#f3ba25', '#58bb60', '#21bbb7', '#4d8bea', '#9c65d9'];
const whiteKeys = ['KeyA','KeyS','KeyD','KeyF','KeyG','KeyH','KeyJ','KeyK','KeyL','Semicolon','Quote','KeyZ','KeyX','KeyC','KeyV'];
const blackKeys = ['KeyW','KeyE','KeyT','KeyY','KeyU','KeyO','KeyP','BracketLeft','BracketRight','Backslash'];

export function spritePosition(index, columns) {
  return `${index % columns * 100 / (columns - 1)}% ${Math.floor(index / columns) * 100}%`;
}

export function midi(degree, root = 60) {
  return root + scale[degree % 7] + Math.floor(degree / 7) * 12;
}

function key(note, code, className, style, content) {
  const name = typeof note === 'number' ? solfege[note % 12] + (Math.floor(note / 12) - 1) : percussion[note];
  return `<button class="${className}" style="${style}" data-note="${note}" ${code ? `data-code="${code}"` : ''}
            aria-label="${name}">${content}</button>`;
}

function label(note) {
  const height = Math.floor(note / 12) - 5;
  return `<span class="note-name ${height < 0 ? 'low' : ''}">${solfege[note%12]}<small>${'•'.repeat(Math.abs(height))}</small></span>`;
}

function keyboard(count, root, organ) {
  const whites = [], blacks = [];
  for (let i = 0; i < count; i++) {
    const note = midi(i, root);
    whites.push(key(note, whiteKeys[i], 'white', `--tint:${colors[i%7]}`, label(note)));
    if (i < count - 1 && midi(i+1, root) - note === 2) {
      blacks.push(key(note + 1, blackKeys[blacks.length], 'black', `left:${(i+1)*100/count}%`, ''));
    }
  }
  const pipes = Array.from({ length: 19 }, (_, i) => `<i style="height:${100-Math.abs(9-i)*6}%"></i>`);
  return `<div class="piano-frame">
    ${organ ? `<div class="pipes">${pipes.join('')}</div>` : ''}
    <div class="fallboard"><i></i><b>♫</b><i></i></div>
    <div class="keys" style="--count:${count}">${whites.join('')}${blacks.join('')}</div>
  </div>`;
}

// Neck and string endpoints follow the same cubic curve at any aspect ratio.
function harpHeight(t) {
  const u = 1 - t;
  return 100 - (5*u**3 + 3*39*u*u*t + 3*36*u*t*t + 18*t**3);
}

function harpNeck(count) {
  const edge = 500 / count;
  return `<svg class="neck" viewBox="0 0 1000 500" preserveAspectRatio="none" aria-hidden="true">
    <defs><path id="curve" d="M-5 25H${edge} C${(1000+edge)/3} 195 ${(2000-edge)/3} 180 ${1000-edge} 90 H987"/></defs>
    <g fill="none" stroke-linecap="round">
      <use href="#curve" y="5" stroke="#b06a14" stroke-width="41"/>
      <use href="#curve" stroke="#eba022" stroke-width="40"/>
      <use href="#curve" y="-4" stroke="#ffca39" stroke-width="30"/>
      <use href="#curve" y="-11" stroke="#ffea86" stroke-width="10"/>
    </g>
  </svg>`;
}

const bell = `<svg class="bell" viewBox="0 0 110 172" aria-hidden="true">
  <rect x="45" y="5" width="20" height="54" rx="10" fill="#934329"/>
  <path d="M51 33V16" stroke="#ffb87b" stroke-width="4" stroke-linecap="round"/>
  <rect x="35" y="42" width="40" height="14" rx="7" fill="#f0a418"/>
  <path d="M6 137C33 113 2 50 55 50S77 113 104 137Z" fill="currentColor"/>
  <path d="M28 99Q29 63 49 61" fill="none" stroke="#fff" stroke-opacity=".43" stroke-linecap="round" stroke-width="7"/>
  <ellipse cx="55" cy="138" rx="50" ry="12" fill="#7d4021" stroke="currentColor" stroke-width="7"/>
  <circle cx="55" cy="146" r="13" fill="#ffbd20" stroke="#d78d1a" stroke-width="2"/>
  <circle cx="50" cy="142" r="4" fill="#ffeba4"/>
</svg>`;

function pitched(id, count, root) {
  const pads = [];
  for (let i = 0; i < count; i++) {
    const note = midi(i, root);
    const ratio = i / (count - 1);
    const height = {
      harp: harpHeight(ratio),
      kalimba: 93 - ratio * 55,
      marimba: 97 - ratio * 43,
      bells: 95,
    }[id];
    // The lowest kalimba tine is in the middle, then alternate left and right.
    const order = i % 2 === 0 ? i/2 : -(i+1)/2;
    pads.push(key(note, whiteKeys[i], 'pitched',
      `--tint:${colors[i%7]};--length:${height}%;order:${id === 'kalimba' ? order : i}`,
      `${id === 'bells' ? bell : '<i></i>'}${label(note)}`));
  }
  return `<div class="frame" data-count="${count}">${id === 'harp' ? harpNeck(count) : ''}${pads.join('')}</div>`;
}

// Six open strings in standard tuning, shifted up one octave.
function guitar() {
  return `<div class="fretboard">${[76,71,67,62,57,52].map((open, row) => {
    const frets = Array.from({ length: 8 }, (_, fret) => {
      const note = open + fret;
      const code = !fret ? 'Key' + 'HGFDSA'[row] : '';
      return key(note, code, 'fret', '', label(note));
    });
    return `<div class="string" style="--gauge:${row+2}px">${frets.join('')}</div>`;
  }).join('')}</div>`;
}

export function drawInstrument(id, count, root, tall) {
  switch (id) {
    case 'drums': return drumKit(tall);
    case 'percussion':
      return `<div class="percussion-grid">${Object.entries(percussion).map(([note,name], i) =>
        key(note, 'Key' + 'QWERASDF'[i], 'percussion-pad', `--sprite:${spritePosition(i,4)};--tint:${colors[i%7]}`,
          `<i></i><span>${name}</span>`)).join('')}</div>`;
    case 'guitar': return guitar();
    case 'epiano':
    case 'organ':
    case 'piano': return keyboard(count, root, id === 'organ');
    default: return pitched(id, count, root);
  }
}
