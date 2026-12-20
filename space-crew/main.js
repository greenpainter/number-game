import { stage, hint, score, sound, celebrate, onReset, isPrimaryPress, capturePointer } from '../playroom/shell.js';
import { Voyage, approach, parts, planets } from './mission.js';
import { rocketDefs, ship, workshop, surfaceArt, sprite } from './art.js';

const $ = s => stage.querySelector(s);
const stars = Array.from({length:72},(_,n) => `<i style="left:${(n*47.2+5)%100}%; top:${(n*n*1.9+7)%100}%; --r:${2+n%5}px; animation-delay:-${n%7/2}s"></i>`).join('');
let game, drag, timer, frame, craft, position, target, held;
const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
function scene(content) {
  cancelAnimationFrame(frame);
  craft = target = held = drag = null;
  stage.innerHTML = rocketDefs + `<div class="stars">${stars}</div>` + content;
}
function start() {
  clearTimeout(timer);
  game = new Voyage();
  scene(workshop());
  hint('부품을 눌러 로켓을 만들어요');
  score('0 / 4');
}

function fit(id) {
  if (!game.fit(id)) return;
  const button = $(`[data-install="${id}"]`);
  button.disabled = true;
  button.classList.add('used');
  $(`[data-part="${id}"]`).classList.remove('empty');
  score(`${game.installed.size} / 4`);
  sound('good');
  if (game.ready) {
    hint('로켓 완성! 발사 버튼을 눌러요');
    $('.go').hidden = false;
  } else hint(`${parts[id]} 장착! 다음 부품을 눌러요`);
}

function launch() {
  if (!game.launch()) return;
  $('.go').hidden = true;
  hint('우주로 출발해요!');
  let n = 3;
  function count() {
    if (n < 0) return orbit();
    $('.countdown').textContent = n || '';
    if (n === 0) {
      $('.dock').classList.add('lift');
      sound('engine');
    } else sound('ding');
    timer = setTimeout(count, motion ? n ? 430 : 1100 : 140);
    n--;
  }
  count();
}

function orbit() {
  if (!game.orbit()) return;
  const allDone = game.complete === planets.length;
  hint(allDone ? '세 별을 모두 탐험했어요!' : '별을 누르거나 로켓을 끌어 보세요');
  score(`${game.complete} / 3`);
  scene(`<div class="orbit-path"></div>`+planets.map(({name}, i) => {
    const count = game.treasures[i].size;
    return `<button class="planet p${i} ${count===3 ? 'visited':''}" data-target="${i}">
      ${sprite(i)}<span>${name} ${count===3?'✓':count+' / 3'}</span>
    </button>`;
  }).join('') + (allDone ? '<button class="go replay">다시 탐험</button>' : ''));
  pilot(allDone ? 64 : 79);
  if (allDone) celebrate('우주 탐험 대성공!');
}

const finds = [
  [[17,61],[49,45],[80,64]],
  [[23,40],[74,34],[52,72]],
  [[14,38],[47,18],[80,52]],
];
function explore(id) {
  if (!game.land(id)) return;
  const world = planets[id];
  scene(surfaceArt(id) + `<div class="place">${sprite(id)}${world.name}</div>
    <button class="leave">별 지도</button>
    ${finds[id].map(([x,y], n) => `<button aria-label="${world.treasure} ${n+1}" class="pickup" style="left:${x}%;top:${y}%" data-target="${n}">${sprite(id+3)}</button>`).join('')}`);
  for (const item of game.collected) found(item);
  hint(world.task);
  score(`${game.collected.size} / 3`);
  if (game.collected.size === 3) finish();
  pilot(80);
}

function found(id) {
  const item = $(`[data-target="${id}"]`);
  item.classList.add('found');
  item.disabled = true;
  item.removeAttribute('data-target');
  if (game.world === 0) {
    item.innerHTML = '<i class="flower"></i>';
  }
}
function finish() {
  $('.terrain').classList.add('restored');
  if (game.world === 2) {
    const points = finds[2].map(([x,y]) => `${x},${y}`).join(' ');
    $('.terrain').insertAdjacentHTML('afterend', `<svg class="constellation" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
      <polygon points="${points}" fill="#fff84e1a" stroke="#fff5a0" stroke-width=".35"/>
    </svg>`);
  }
  const title = game.complete === planets.length ? '탐험 완료!' : '다음 별로!';
  $('.leave').textContent = title;
  $('.leave').classList.add('ready');
  hint(planets[game.world].done);
}

function move(to) {
  target = to;
  if (!frame) {
    craft.classList.add('moving');
    let then = performance.now();
    function fly(now) {
      frame = null;
      const w = stage.clientWidth, h = stage.clientHeight;
      const cur = { x: position.x*w, y: position.y*h };
      const dest = { x: target.x*w, y: target.y*h };
      const step = Math.min(.065,(now-then)/1000) * Math.max(550,Math.hypot(w,h)*.96);
      then = now;
      const next = approach(cur,dest, motion ? Math.max(0, step) : Infinity);
      const angle = Math.atan2(dest.x-cur.x,cur.y-dest.y)*180/Math.PI;
      position = { x: next.x/w, y: next.y/h };
      const atRest = next.x === dest.x && next.y === dest.y;
      place(atRest ? 0 : angle);
      if (atRest) craft.classList.remove('moving');
      // Use current bounds so a rotation during flight cannot strand an item.
      const origin = stage.getBoundingClientRect();
      for (const button of stage.querySelectorAll('[data-target]')) {
        const id = Number(button.dataset.target);
        const rect = button.getBoundingClientRect();
        const dx = rect.left - origin.left + rect.width / 2 - next.x;
        const dy = rect.top - origin.top + rect.height / 2 - next.y;
        const reached = Math.hypot(dx,dy) < rect.width*.42;
        if (!reached && !(atRest && target.id === id)) continue;
        if (game.phase === 'orbit') {
          if (target.id != null && target.id !== id) continue;
          sound('swoosh');
          return explore(id);
        }
        if (game.collect(id)) {
          sound('ding');
          found(id);
          score(`${game.collected.size} / 3`);
          if (game.collected.size === 3) {
            finish();
            celebrate(planets[game.world].done);
          }
        }
      }
      if (!atRest) frame = requestAnimationFrame(fly);
    }
    frame = requestAnimationFrame(fly);
  }
}

function place(angle) {
  craft.style.left = position.x*100 + '%';
  craft.style.top = position.y*100 + '%';
  craft.style.transform = `translate(-50%,-50%) rotate(${angle}deg)`;
}
function pilot(y) {
  stage.insertAdjacentHTML('beforeend', `<div class="craft">${ship()}</div>`);
  craft = $('.craft');
  position = {x:.48, y:y/100};
  frame = null;
  place(0);
}
function navigate(x,y,button) {
  const bounds = stage.getBoundingClientRect();
  const dx = (x - bounds.left)/bounds.width, dy = (y - bounds.top)/bounds.height;
  if (button) {
    const box = button.getBoundingClientRect();
    move({x:(box.left+box.width/2-bounds.left)/bounds.width,
      y:(box.top+box.height/2-bounds.top)/bounds.height, id:Number(button.dataset.target)});
  } else move({x:Math.max(.05,Math.min(dx,.95)),y:Math.max(.09,Math.min(dy,.91))});
}

stage.addEventListener('pointerdown', event => {
  if (!isPrimaryPress(event) || held != null || drag) return;
  const button = event.target.closest('button');
  if (button?.disabled) return;
  if (button?.hasAttribute('data-install')) {
    event.preventDefault();
    capturePointer(button, event.pointerId);
    drag = { button, pointer:event.pointerId, x:event.clientX, y:event.clientY };
    button.classList.add('dragging');
  } else if (craft && (!button || button.hasAttribute('data-target'))) {
    event.preventDefault();
    held = event.pointerId;
    capturePointer(stage, held);
    navigate(event.clientX,event.clientY,button);
  }
});
window.addEventListener('pointermove', event => {
  if (drag?.pointer === event.pointerId) {
    drag.button.style.translate = `${event.clientX-drag.x}px ${event.clientY-drag.y}px`;
  } else if (event.pointerId === held) navigate(event.clientX,event.clientY);
});
function release(event) {
  if (event.pointerId === held) held = null;
  if (drag?.pointer !== event.pointerId) return;
  const button = drag.button;
  button.style.translate = '';
  button.classList.remove('dragging');
  drag = null;
  if (event.type === 'pointerup') fit(Number(button.dataset.install));
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('blur', () => {
  if (held != null) held = null;
  if (drag) release({ pointerId: drag.pointer, type: 'pointercancel' });
});
stage.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.classList.contains('leave')) { sound('swoosh'); orbit(); }
  else if (button.classList.contains('replay')) start();
  else if (button.classList.contains('go')) launch();
  else if (!event.detail && button.hasAttribute('data-install')) fit(Number(button.dataset.install));
  else if (!event.detail && button.hasAttribute('data-target')) navigate(0,0,button);
});
onReset(start);
start();
