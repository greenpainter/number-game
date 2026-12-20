import { stage, hint, score, celebrate, onReset, onMute, isPrimaryPress } from '../playroom/shell.js';
import { members, songs, tempo } from './score.js';
import { Orchestra } from './orchestra.js';

stage.innerHTML = `<div class="controls">
  <button class="track" aria-label="다음 곡"></button>
  <button class="all">모두 연주</button>
  <button class="pause"></button>
</div>
<div class="friends">
${members.map(([animal,part], i) => `
  <button class="member" aria-label="${animal} ${part}" aria-pressed="false">
    <i style="background-position:${(i%3)*50}% ${Math.floor(i/3)*100}%"></i>
    <span>${part}</span><b aria-hidden="true">♪</b>
  </button>`).join('')}
</div>
<div class="baton">
  <button class="slow" aria-label="느리게">−</button>
  <input type="range" min="60" max="176" step="1" aria-label="연주 빠르기">
  <button class="fast" aria-label="빠르게">+</button>
  <output></output>
  <div class="beats" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
</div>`;
const $ = s => stage.querySelector(s);
const buttons = [...stage.querySelectorAll('.member')];
const lamps = [...stage.querySelectorAll('.beats i')];
const band = new Orchestra(({step,players}) => {
  lamps.forEach((lamp,i) => lamp.classList.toggle('lit',i === Math.floor(step/2)%4));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (const id of players) {
    if (!band.enabled.has(id)) continue;
    const actor = buttons[id];
    const duration = 28000/band.bpm;
    actor.querySelector('i').animate([
      {transform:'translateY(0)'},{transform:'translateY(-4%)'},{transform:'translateY(0)'}
    ],{duration});
    if (step%2 === id%2) actor.querySelector('b').animate([
      {opacity:0,transform:'translateY(40%)'}, {opacity:1,offset:.25}, {opacity:0,transform:'translateY(-60%)'}
    ], {duration:duration*2});
  }
});

let song = 0, rewarded = false;
function update() {
  const n = band.enabled.size;
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(band.enabled.has(i))));
  $('.pause').textContent = band.playing ? '잠깐 멈춤' : '연주 시작';
  $('.pause').disabled = !n;
  $('.all').textContent = n === members.length ? '모두 끄기' : '모두 연주';
  hint(!n ? '동물을 누르면 연주를 시작해요' : band.playing ? '동물을 눌러 소리를 섞어 보세요' : '연주 시작을 누르면 이어져요');
  if (!band.playing) lamps.forEach(l => l.classList.remove('lit'));
  score(`${n} / 6`);
  if (!rewarded && n === 6) {
    rewarded = true;
    celebrate('여섯 친구가 모였어요!');
  }
}

function speed(value) {
  band.bpm = tempo(value);
  $('.baton output').textContent = band.bpm + ' BPM';
  $('input').value = band.bpm;
}

function select(index) {
  const resume = band.playing;
  band.stop();
  song = index;
  band.song = songs[index];
  band.step = 0;
  speed(band.song.bpm);
  $('.track').textContent = '♫  '+band.song.title+'  ›';
  if (resume) band.play();
  update();
}

buttons.forEach((button,id) => {
  const toggle = () => {
    band.unlock();
    band.toggle(id);
    if (band.enabled.size) band.play();
    else { band.stop(); band.step = 0; }
    update();
  };
  button.onpointerdown = e => {
    if (isPrimaryPress(e)) { e.preventDefault(); toggle(); }
  };
  button.onclick = e => { if (!e.detail) toggle(); };
});
$('.track').onclick = () => select((song+1)%songs.length);
$('.pause').onclick = () => {
  band.unlock();
  if (band.playing) band.stop();
  else band.play();
  update();
};
$('.all').onclick = () => {
  band.unlock();
  if (band.enabled.size === members.length) {
    band.stop();
    band.enabled.clear();
    band.step = 0;
  } else {
    buttons.forEach((_,id) => band.enabled.add(id));
    band.play();
  }
  update();
};
$('.slow').onclick = () => speed(band.bpm-5);
$('.fast').onclick = () => speed(band.bpm+5);
$('input').oninput = e => speed(Number(e.target.value));
stage.addEventListener('touchend', () => band.unlock(), {passive:true});
onMute(muted => band.audio.setVolume(muted ? 0 : 1));
function suspend() { band.stop(); update(); }
window.addEventListener('pagehide',suspend);
document.addEventListener('visibilitychange',()=>{ if(document.hidden) suspend(); });
onReset(() => {
  band.stop();
  band.enabled.clear();
  rewarded = false;
  select(0);
});
select(0);
