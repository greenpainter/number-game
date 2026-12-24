export const stage = document.getElementById('stage');
const instruction = document.getElementById('play-hint');
const counter = document.getElementById('play-score');
const reward = document.getElementById('play-reward');
const speaker = document.getElementById('play-sound');
const listeners = new Set();
let muted = false;
let context, volume, timer, resetGame;
try { muted = localStorage.getItem('playroom.muted') === '1'; } catch {}

export function hint(text) {
  if (instruction.textContent !== text) instruction.textContent = text;
}
export function score(text) {
  if (counter.textContent !== String(text)) counter.textContent = text;
}
export function onReset(callback) { resetGame = callback; }
export function onMute(callback) {
  listeners.add(callback);
  callback(muted);
  return () => listeners.delete(callback);
}
function updateSpeaker() {
  speaker.setAttribute('aria-pressed', String(muted));
  speaker.title = muted ? '소리 켜기' : '소리 끄기';
  speaker.setAttribute('aria-label', speaker.title);
  if (volume) volume.gain.value = muted ? 0 : .12;
  for (const listener of listeners) listener(muted);
}
updateSpeaker();

function unlock() {
  if (muted) return;
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return;
  if (!context) {
    try {
      context = new Context({ latencyHint: 'interactive' });
      volume = context.createGain();
      volume.gain.value = .12;
      volume.connect(context.destination);
    } catch { return; }
  }
  if (context.state !== 'running') context.resume().catch(() => {});
}
export function isPrimaryPress(event) {
  return event.pointerType === 'mouse' ? event.button === 0 : event.button <= 0;
}
export function capturePointer(element, pointerId) {
  try {
    element?.setPointerCapture?.(pointerId);
  } catch {
    // iPad WebKit can reject capture on Apple Pencil; window listeners keep tracking.
  }
}
document.addEventListener('pointerdown', unlock, true);
document.addEventListener('touchend', unlock, { capture: true, passive: true });
document.addEventListener('keydown', unlock, true);
stage.addEventListener('contextmenu', e => e.preventDefault());
stage.addEventListener('dragstart', e => e.preventDefault());
stage.addEventListener('selectstart', e => e.preventDefault());
for (const type of ['gesturestart', 'gesturechange', 'gestureend']) {
  document.addEventListener(type, e => e.preventDefault(), { passive: false });
}
document.addEventListener('touchmove', event => {
  if (event.touches?.length > 1) event.preventDefault();
}, { passive: false });
window.visualViewport?.addEventListener('resize', () => {
  if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
});
stage.addEventListener('touchmove', event => {
  if (!event.target?.closest?.('input,textarea,select')) event.preventDefault();
}, { passive: false });
stage.addEventListener('touchstart', event => {
  const stylus = Array.from(event.changedTouches || []).some(t => t.touchType === 'stylus');
  if (stylus && !event.target?.closest?.('button,a,input,textarea,select')) {
    event.preventDefault();
  }
}, { passive: false });

function tone(hz, end, length, delay = 0, type = 'sine', strength = 1) {
  const osc = context.createOscillator();
  const amp = context.createGain();
  const at = context.currentTime + delay;
  osc.type = type;
  osc.frequency.setValueAtTime(hz, at);
  osc.frequency.exponentialRampToValueAtTime(end, at + length);
  amp.gain.setValueAtTime(0, at);
  amp.gain.linearRampToValueAtTime(strength, at + .006);
  amp.gain.exponentialRampToValueAtTime(.001, at + length);
  osc.connect(amp).connect(volume);
  osc.start(at);
  osc.stop(at + length);
}
export function sound(id = 'tap') {
  if (muted || !volume || document.hidden) return;
  switch (id) {
    case 'good':
      [523,659,784,1047].forEach((hz,i) => tone(hz,hz,.38,i*.083));
      break;
    case 'ding': tone(880,880,.28); tone(1320,1320,.3,.06); break;
    case 'engine': tone(72,156,.52,0,'sawtooth',.65); tone(104,232,.67,.08,'triangle'); break;
    case 'whistle': tone(620,710,.65); tone(824,950,.65); tone(693,692,.48,.34); break;
    case 'chug': tone(147,80,.14,0,'triangle',.48); tone(108,61,.11,.11,'triangle',.42); break;
    case 'water': [460,620,380,540].forEach((hz,i) => tone(hz,hz*2,.1,i*.04)); break;
    case 'oops': tone(294,156,.24,0,'triangle'); break;
    case 'swoosh': tone(160,1100,.28,0,'triangle'); break;
    case 'pop': tone(320,850,.14); break;
    default: tone(480,280,.088);
  }
}

export function celebrate(text = '참 잘했어요!') {
  clearTimeout(timer);
  reward.replaceChildren();
  const label = document.createElement('strong');
  label.textContent = text;
  reward.append(label);
  const colors = ['#ff6554','#ffca37','#4cd695','#5cb7ff','#b38eff'];
  for (let i = 0; i < 35; i++) {
    const paper = document.createElement('i');
    paper.style.background = colors[i % colors.length];
    paper.style.left = Math.random()*100+'%';
    paper.style.animationDelay = Math.random()*.32+'s';
    paper.style.setProperty('--wind', (Math.random()-.5)*36+'vw');
    reward.append(paper);
  }
  sound('good');
  timer = setTimeout(() => reward.replaceChildren(), 1900);
}

document.getElementById('play-reset').addEventListener('click', () => {
  clearTimeout(timer);
  reward.replaceChildren();
  resetGame?.();
  sound('pop');
});
speaker.addEventListener('click', () => {
  muted = !muted;
  try { localStorage.setItem('playroom.muted', muted ? '1' : '0'); } catch {}
  updateSpeaker();
  unlock();
  sound('tap');
});
if (navigator.serviceWorker?.register) {
  navigator.serviceWorker.register(
    new URL('../sw.js', import.meta.url).href,
    { scope: new URL('../', import.meta.url).href },
  ).catch(() => {});
}
