import { InstrumentAudio } from './audio.js';
import { bindPerformance } from './input.js';
import { instruments, drawInstrument, spritePosition } from './instruments.js';
import { getLesson } from './lessons.js';
import { Recorder } from './recorder.js';

const $ = selector => document.querySelector(selector);
const surface = $('#surface');
const stage = $('#stage');
const audio = new InstrumentAudio();
const playing = new Map();
const presses = new WeakMap();
const pitched = () => !['drums', 'percussion'].includes(current);
const adjustable = () => pitched() && current !== 'guitar';
let current = 'drums';
let root = 60;
let count = 15;
let tall;
let lesson, songIndex = 0;
let messageTimer, lastBounce = 0;

function toggle(button, active, title) {
  button.setAttribute('aria-pressed', String(active));
  if (title) {
    button.setAttribute('aria-label', title);
    button.title = title;
  }
}

function message(text, duration = 1300) {
  clearTimeout(messageTimer);
  const box = $('#message');
  box.textContent = text;
  box.hidden = false;
  messageTimer = setTimeout(() => { box.hidden = true; }, duration);
}

// Paint after audio starts. Limit the number of live animations on rapid sweeps.
const sparkColors = ['#f85846', '#10baa3', '#ffbd18', '#9652e8', '#4290f0'];
const effects = $('#effects');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const pendingSparks = [];
let bounce = false;
let effectsFrame = null;

// Share one layout read per frame across fingers. A busy frame can drop
// decorations, never notes. Keep layout reads together before writing SVG.
function paintFeedback() {
  effectsFrame = null;
  const origin = stage.getBoundingClientRect();
  for (const point of pendingSparks) {
    if (point.element) {
      const rect = point.element.getBoundingClientRect();
      point.x = rect.left + rect.width / 2;
      point.y = rect.top + rect.height / 2;
    }
  }
  for (const point of pendingSparks) {
    if (!point.element || point.element.isConnected) spark(point.x - origin.left, point.y - origin.top);
  }
  pendingSparks.length = 0;
  if (bounce) {
    bounce = false;
    surface.querySelector('.bear')?.animate([
      { transform: 'translateY(0)' }, { transform: 'translateY(-9px)' }, { transform: 'translateY(0)' },
    ], { duration: 185 });
  }
}

function spark(x, y) {
  if (reduceMotion.matches || effects.childElementCount >= 30) return;
  const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  icon.setAttribute('class', 'spark');
  icon.setAttribute('viewBox', '0 0 40 40');
  icon.style.left = x + 'px';
  icon.style.top = y + 'px';
  icon.style.setProperty('--drift', Math.random()*160-130 + '%');
  icon.style.setProperty('--turn', Math.random()*100-50 + 'deg');
  icon.setAttribute('fill', sparkColors[Math.floor(Math.random()*sparkColors.length)]);
  const shape = Math.random() > .4
    ? 'M12 4 37 1v25a8 7 -20 1 1 -6-7V10L18 12v18a8 7 -20 1 1 -6-7Z'
    : 'M20 1 26 13 39 15 29 25 32 38 20 32 8 38 11 25 1 15 14 13Z';
  icon.innerHTML = `<path d="${shape}" stroke="white" stroke-width="2" stroke-linejoin="round"/>`;
  icon.addEventListener('animationend', () => icon.remove(), { once: true });
  effects.append(icon);
}

function light(element, event) {
  if (!element) return () => {};
  const pressure = (presses.get(element) || 0) + 1;
  presses.set(element, pressure);
  element.classList.add('down');
  if (event?.type !== 'pointermove' && !reduceMotion.matches) {
    if (current === 'drums' && performance.now() - lastBounce > 185) {
      lastBounce = performance.now();
      bounce = true;
    }
    if (pendingSparks.length < 4 && effects.childElementCount < 12) {
      pendingSparks.push(event?.type === 'pointerdown'
        ? { x: event.clientX, y: event.clientY } : { element });
    }
    if ((bounce || pendingSparks.length) && effectsFrame == null) {
      effectsFrame = requestAnimationFrame(paintFeedback);
    }
  }
  return () => {
    const remaining = presses.get(element) - 1;
    presses.set(element, remaining);
    if (!remaining) element.classList.remove('down');
  };
}

function findNote(note) {
  return surface.querySelector(`[data-note="${note}"]`);
}

function onPress(element, id, event) {
  const note = pitched() ? Number(element.dataset.note) : element.dataset.note;
  const velocity = event.pointerType === 'pen' && event.pressure > 0 ? .45 + .55 * event.pressure : 1;
  const release = audio.play(current, note, velocity);
  const end = tape.note(current, note, velocity);
  const clear = light(element, event);
  playing.set(id, () => { release(); end?.(); clear(); });
  if (lesson && lesson.notes[lesson.index] === note) advanceLesson();
}

const input = bindPerformance(surface, {
  onPress,
  onGesture: () => audio.unlock(),
  onRelease(element, id) {
    playing.get(id)?.();
    playing.delete(id);
  },
});

function render(id = current) {
  input.reset();
  if (id !== current) {
    root = 60;
    songIndex = 0;
    if (!tape.playing) audio.stopAll();
  }
  current = id;
  audio.prepare(id);
  count = stage.clientWidth <= 630 ? 8 : 15;
  tall = stage.clientWidth / stage.clientHeight < 1.32;
  if (count === 15 && root > 60) root = 60;
  surface.className = id;
  surface.setAttribute('aria-label', instruments[id]);
  surface.toggleAttribute('data-glide', pitched());
  surface.innerHTML = drawInstrument(id, count, root, tall);
  $('#range').hidden = !adjustable();
  $('#lower').disabled = root <= 48;
  $('#higher').disabled = root >= (count === 8 ? 72 : 60);
  for (const button of $('#instruments').children) toggle(button, button.dataset.id === id);
  if (lesson) startLesson();
}

Object.entries(instruments).forEach(([id, name], index) => {
  const button = document.createElement('button');
  button.dataset.id = id;
  button.innerHTML = `<span class="instrument-icon" style="--sprite:${spritePosition(index,5)}"></span>${name}`;
  button.addEventListener('click', () => {
    audio.unlock();
    if (current !== id) render(id);
  });
  $('#instruments').append(button);
});

$('#lower').onclick = () => { root -= 12; render(); };
$('#higher').onclick = () => { root += 12; render(); };

function startLesson() {
  lesson = { ...getLesson(current, songIndex, root), index: 0 };
  $('.lesson').hidden = false;
  toggle($('#guide'), true);
  $('#song').textContent = lesson.title;
  $('#steps').max = lesson.notes.length;
  highlight();
}

function highlight() {
  surface.querySelector('.target')?.classList.remove('target');
  const target = findNote(lesson.notes[lesson.index]);
  target.classList.add('target');
  $('#hint').textContent = target.getAttribute('aria-label').replace(/[0-9]/g, '');
  $('#steps').value = lesson.index;
}

function advanceLesson() {
  lesson.index++;
  if (lesson.index === lesson.notes.length) {
    finishLesson();
    message('멋진 연주였어요!');
    const { width, height } = stage.getBoundingClientRect();
    for (let i = 0; i < 20; i++) spark(Math.random()*width, (.25 + Math.random()*.65)*height);
    songIndex++;
  } else {
    highlight();
  }
}

function finishLesson() {
  lesson = null;
  surface.querySelector('.target')?.classList.remove('target');
  $('.lesson').hidden = true;
  toggle($('#guide'), false);
}
$('#guide').onclick = () => { audio.unlock(); lesson ? finishLesson() : startLesson(); };
$('#finish').onclick = finishLesson;
$('#song').onclick = () => { songIndex++; startLesson(); };

const tape = new Recorder(audio, event => light(event.instrument === current && findNote(event.note)),
  () => toggle($('#playback'), false, '녹음 듣기'));
let timer;
function stopRecording() {
  clearInterval(timer);
  const saved = tape.finish();
  $('#timer').textContent = '녹음';
  toggle($('#record'), false, '녹음 시작');
  $('#playback').hidden = !tape.events.length;
  message(saved ? '녹음했어요! ▶ 를 눌러 봐요' : '녹음할 때 악기를 눌러 봐요');
}

function stopPlayback() {
  tape.stop();
  input.reset();
  audio.stopAll();
  toggle($('#playback'), false, '녹음 듣기');
}

$('#record').onclick = () => {
  audio.unlock();
  if (tape.recording) return stopRecording();
  if (tape.playing) stopPlayback();
  $('#playback').hidden = true;
  toggle($('#record'), true, '녹음 끝내기');
  tape.start();
  $('#timer').textContent = '0:00';
  timer = setInterval(() => {
    const elapsed = Math.floor((performance.now() - tape.startTime) / 1000);
    $('#timer').textContent = Math.floor(elapsed / 60) + ':' + String(elapsed % 60).padStart(2, '0');
    if (elapsed >= 120) stopRecording();
  }, 200);
};

$('#playback').onclick = () => {
  audio.unlock();
  if (tape.playing) return stopPlayback();
  toggle($('#playback'), true, '재생 정지');
  tape.play();
};

const speed = $('#speed');
let beatTimer, beatCount, nextBeat;
function beat() {
  audio.click(beatCount++ % 4 === 0);
  $('#tempo').classList.add('beat');
  setTimeout(() => $('#tempo').classList.remove('beat'), 100);
  nextBeat += 60000 / Number(speed.value);
  beatTimer = setTimeout(beat, Math.max(0, nextBeat - performance.now()));
}
function setTick(enabled) {
  clearTimeout(beatTimer);
  beatTimer = null;
  toggle($('#tick'), enabled);
  $('#tick span').textContent = enabled ? '끄기' : '켜기';
  $('#tempo').classList.toggle('ticking', enabled);
  if (enabled) {
    audio.unlock();
    beatCount = 0;
    nextBeat = performance.now();
    beat();
  }
}
function setTempo(value) {
  speed.value = value;
  $('#bpm').value = speed.value + ' BPM';
}
$('#tick').onclick = () => setTick(!beatTimer);
speed.oninput = () => setTempo(speed.value);
$('#slower').onclick = () => setTempo(Number(speed.value) - 5);
$('#faster').onclick = () => setTempo(Number(speed.value) + 5);
function panel(show) {
  $('#tempo-panel').hidden = !show;
  $('#tempo').setAttribute('aria-expanded', String(show));
}
$('#tempo').onclick = () => panel($('#tempo-panel').hidden);
document.addEventListener('pointerdown', event => {
  if (!$('#tempo-panel').hidden && !event.target.closest('#tempo, #tempo-panel')) panel(false);
});

let muted = false;
$('#sound').onclick = () => {
  muted = !muted;
  if (!muted) audio.unlock();
  audio.setVolume(muted ? 0 : 1);
  toggle($('#sound'), muted, muted ? '소리 켜기' : '소리 끄기');
};

function focusStage(active) {
  $('.studio').classList.toggle('focus', active);
  toggle($('#expand'), active, active ? '작게 보기' : '크게 보기');
}
$('#expand').onclick = async () => {
  const entering = !$('.studio').classList.contains('focus');
  focusStage(entering);
  try {
    if (entering) await document.documentElement.requestFullscreen?.();
    else if (document.fullscreenElement) await document.exitFullscreen();
  } catch {
    // On iPad the in-page stage can still expand without browser fullscreen.
  }
};
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement) focusStage(false); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') { panel(false); focusStage(false); }
});
function suspend() {
  input.reset();
  if (tape.recording) stopRecording();
  stopPlayback();
  setTick(false);
}
window.addEventListener('pagehide', suspend);
document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });

render();
audio.prepare('piano');
new ResizeObserver(() => {
  const portraitKit = stage.clientWidth / stage.clientHeight < 1.32;
  if ((current === 'drums' && portraitKit !== tall) ||
      (adjustable() && (count === 8) !== (stage.clientWidth <= 630))) render();
}).observe(stage);
