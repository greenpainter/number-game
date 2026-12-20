import { stage, hint, score, sound, celebrate, onReset, isPrimaryPress, capturePointer } from '../playroom/shell.js';
import { projects, newSite, advance, nearTarget, destination, reach } from './site.js';
import { defs, landscape, digger, truck, crane, tower } from './art.js';

const jobs = {
  dig: ['흙 푸기', '포클레인으로 흙을 떠요'],
  load: ['트럭에 싣기', '흙을 트럭 위로 옮겨요'],
  drive: ['출발!', '트럭을 오른쪽으로 밀어요'],
  dump: ['흙 쏟기', '짐칸을 위로 들어요'],
  build: ['블록 놓기', '블록을 점선 안에 놓아요'],
  done: ['다음 현장', '건물을 완성했어요!'],
};

const $ = selector => stage.querySelector(selector);
const set = (selector, transform) => $(selector).setAttribute('transform', transform);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const mix = (a,b,t) => a + (b-a)*t;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let site, drag, frame, busy, position;
const rest = { x: 471, y: 272 };
const loaded = { x: 559, y: 309 };
const pickup = { x: 214, y: 208 };

function mark() {
  const goal = destination(site);
  if (!goal) return '';
  const {x, y} = goal;
  const block = site.phase === 'build';
  const width = block ? 318 : 176;
  const height = block ? 80 : 104;
  const rotate = site.phase === 'drive' ? '-90' : '0';
  return `<g id="target" transform="translate(${x} ${y})">
    <rect x="${-width/2}" y="${-height/2}" rx="19" width="${width}" height="${height}"
      stroke="#137445" stroke-width="12" fill="#9bffb34d"/>
    <rect x="${-width/2}" y="${-height/2}" rx="19" width="${width}" height="${height}"
      stroke-width="7" stroke="white" stroke-dasharray="14 14" fill="none"/>
    <g transform="rotate(${rotate})"><path class="arrow" stroke="white" stroke-width="7" fill="#13815c"
      d="M-14 -105h28v34h21L0 -31 -35 -71h21Z"/></g>
  </g>`;
}

function render() {
  const p = projects[site.index];
  const {phase, load, floors} = site;
  stage.dataset.phase = phase;
  const building = phase === 'build' || phase === 'done';
  const digging = !building && phase !== 'dump';
  const count = building ? floors : load;
  const total = building ? p.floors : 3;
  const step = building ? 2 : phase === 'drive' || phase === 'dump' ? 1 : 0;
  hint(jobs[phase][1]);
  score(`${count} / ${total}`);
  stage.innerHTML = `${landscape(site.index)}
    <svg class="yard" viewBox="0 0 1130 560" role="img" aria-label="${p.name} 건설 현장"
      stroke="#343b4b" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
      ${defs}
      <g id="rig">${phase === 'done' ? '' : crane()}</g>
      ${building ? '' : truck(load)}
      <g id="excavator">${digging ? digger(load) : ''}</g>
      ${mark()}
      ${building ? tower(site) : ''}
      <g id="spill"></g>
    </svg>
    <div class="controls">
      <div class="project">
        <span>${p.name}</span>
        <div class="steps">${['굴착','운반','조립'].map((label,i) =>
          `<span class="${i===step?'now':i<step?'complete':''}">${label}</span>`).join('')}</div>
      </div>
      <button id="operate">${jobs[phase][0]} <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d="M9 5l12 11L9 27" fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
    </div>`;
  if (digging) {
    set('#rig','translate(2100 0)');
    $('#scoop').style.display = phase === 'load' ? '' : 'none';
    pose(phase === 'load' ? loaded : rest);
  } else if (phase === 'build') {
    pose(pickup);
  } else {
    position = {progress: 0};
  }
  $('#operate').onclick = operate;
}

function pose(point, tilt = 0) {
  position = point;
  if (site.phase === 'build') {
    const { x,y } = point;
    set('#module', `translate(${x} ${y})`);
    set('#pulley', `translate(${x} 0)`);
    $('#ropes').setAttribute('d', `M${x-22} 71V${y-54}M${x+22} 71V${y-54}`);
  } else {
    const { a, b, elbow, tip } = reach(point);
    set('#arm0', `translate(315 396) rotate(${a})`);
    set('#arm1', `translate(${elbow.x} ${elbow.y}) rotate(${b})`);
    set('#bucket', `translate(${tip.x} ${tip.y}) rotate(${tilt})`);
  }
}

function tween(ms, draw, after) {
  const t0 = performance.now();
  const duration = reduce.matches ? 70 : ms;
  function tick(now) {
    const t = clamp((now - t0) / duration,0,1);
    draw(t*t*(3-2*t));
    if (t < 1) frame = requestAnimationFrame(tick);
    else after();
  }
  frame = requestAnimationFrame(tick);
}

function swing(end, arc, after) {
  const start = position;
  const ms = Math.min(675, 230 + Math.hypot(end.x - start.x, end.y - start.y));
  tween(ms, t => {
    const arch = Math.sin(t * Math.PI);
    pose({
      x: mix(start.x,end.x,t),
      y: Math.max(131,mix(start.y,end.y,t) - arch * arc),
    }, site.phase === 'dig' ? -25*arch : 0);
  }, after);
}

function travel(t) {
  // Pan the work site while the truck drives to the next lot.
  set('#excavator', `translate(${-2100*t} 0)`);
  set('#rig', `translate(${2100*(1-t)} 0)`);
  const bump = Math.sin(10*Math.PI*t);
  set('#truck', `translate(${695-240*Math.sin(Math.PI*t)} ${511-4*bump})`);
  for (const wheel of stage.querySelectorAll('.wheel')) wheel.style.strokeDashoffset = -1050*t;
}

function unload(t) {
  set('#bed', `translate(4 -93) rotate(${-40*t})`);
}

function pour(x,y,dx,dy,after) {
  const spots = Array.from({length:8},(_,i) => `<use href="#rock" transform="scale(0)" data-index="${i}"/>`);
  const spill = $('#spill');
  spill.innerHTML = spots.join('');
  sound('swoosh');
  tween(455, t => {
    for (const stone of spill.children) {
      const i = +stone.dataset.index;
      const f = clamp(t*1.6 - .08*i,0,1);
      const spread = dx ? 29 : 17;
      const left = x + dx*f + ((i*5%8)-3)*spread*f;
      stone.setAttribute('transform', `translate(${left} ${y+dy*f*f}) scale(${f ? .57 : 0})`);
    }
  },after);
}

function finish() {
  site = advance(site);
  busy = false;
  sound('good');
  render();
  if (site.phase === 'done') celebrate(`${projects[site.index].name} 완성!`);
}

function operate() {
  if (busy || drag) return;
  busy = true;
  $('#operate').disabled = true;
  $('#target')?.remove();
  sound('engine');
  const end = destination(site);
  switch (site.phase) {
    case 'dig':
      swing(end, 10, () => {
        $('#scoop').style.display = '';
        sound('pop');
        swing(loaded, 0, finish);
      });
      break;
    case 'load':
      swing(end, 84, () => tween(215,t=>pose(end,-65*t),() => {
        $('#scoop').style.display = 'none';
        pour(end.x+14,end.y+32,0,70,() => {
          const bed = $('#truck');
          bed.insertAdjacentHTML('beforebegin', truck(site.load + 1));
          bed.remove();
          $('#spill').replaceChildren();
          swing(rest,50,finish);
        });
      }));
      break;
    case 'drive': {
      const from = position.progress || 0;
      tween(1250*(1-from)+50,t=>travel(mix(from,1,t)),finish);
      break;
    }
    case 'dump': {
      const from = position.progress || 0;
      tween(525,t=>unload(mix(from,1,t)),()=> {
        $('#bed').querySelectorAll('use').forEach(node => node.remove());
        pour(634,351,-104,126,()=> tween(725,t=>{
          unload(1-t);
          set('#truck',`translate(${695+t*t*520} 511)`);
        },finish));
      });
      break;
    }
    case 'build': swing(end,60,finish); break;
    case 'done': finish(); break;
  }
}

function pointer(event) {
  const svg = $('.yard');
  const pt = svg.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  return pt.matrixTransform(svg.getScreenCTM().inverse());
}

stage.addEventListener('pointerdown', event => {
  if (busy || drag || !isPrimaryPress(event) || event.target.closest('.controls') || site.phase === 'done') return;
  event.preventDefault();
  const point = pointer(event);
  drag = { id:event.pointerId, start:point, moved:false, original:position };
  capturePointer(stage, event.pointerId);
  sound('tap');
});

window.addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.id) return;
  const {x,y} = pointer(event);
  const dx = x - drag.start.x, dy = y - drag.start.y;
  if (!drag.moved && Math.hypot(dx,dy) < 12) return;
  drag.moved = true;
  if (site.phase === 'drive') {
    position = {progress: clamp(dx/320,0,.96)};
    travel(position.progress);
  } else if (site.phase === 'dump') {
    position = {progress: clamp(-dy/185,0,1)};
    unload(position.progress);
  } else {
    const build = site.phase === 'build';
    pose({ x:clamp(x,build?185:435,build?792:870), y:clamp(y,134,build?454:439) });
  }
});

function endDrag(event) {
  if (drag?.id !== event.pointerId) return;
  const {moved,original,start} = drag;
  drag = null;
  const complete = moved
    ? (position.progress ?? 0) > .35 || nearTarget(site,position)
    : nearTarget(site,start) || ['load','drive','dump'].includes(site.phase) && start.x > 635 && start.y > 200;
  if (event.type === 'pointerup' && complete) return operate();
  if (moved) {
    busy = true;
    if (site.phase === 'drive' || site.phase === 'dump') {
      const amount = position.progress;
      tween(275,t => (site.phase === 'drive' ? travel : unload)(amount*(1-t)),() => {
        busy = false;
        position = original;
      });
    } else swing(original,40,() => { busy = false; });
  }
  if (event.type === 'pointerup') {
    sound('oops');
    $('#operate').animate?.([{transform:'scale(1)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],300);
  }
}
window.addEventListener('pointerup', endDrag);
window.addEventListener('pointercancel', endDrag);
window.addEventListener('blur', () => { if (drag) endDrag({ pointerId: drag.id, type: 'pointercancel' }); });

function reset() {
  cancelAnimationFrame(frame);
  drag = null;
  busy = false;
  site = newSite();
  render();
}
onReset(reset);
reset();
