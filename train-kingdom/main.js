import { stage, hint, score, sound, celebrate, onReset, isPrimaryPress, capturePointer } from '../playroom/shell.js';
import { maps, mapAt, passengers, ready, connect, suggestedRoute } from './rail.js';

stage.innerHTML = `
  <div class="valley"><svg id="board" aria-label="철로를 놓을 들판"></svg></div>
  <div class="console">
    <div class="route-select">
      <button id="prev" aria-label="이전 마을">‹</button>
      <span id="village"></span>
      <button id="next" aria-label="다음 마을">›</button>
    </div>
    <button id="undo">↶ 한 칸</button>
    <button id="help">길 찾기</button>
    <button id="speed">보통</button>
    <button id="go">출발 ▶</button>
  </div>`;
const $ = s => stage.querySelector(s);
const board = $('#board');
const art = { w:'mill', r:'rock', p:'pond', h:'cabin', b:'bunny', c:'cat', d:'puppy', G:'castle' };
const speedNames = ['천천히','보통','빠르게'];
let level = 0, speed = 1, portrait, map, route, state, progress, riderCount;
let animation, lastTick, length, held, lastCell, puffAt;
let won = [];
try { won = JSON.parse(localStorage.getItem('train.stamps') || '[]'); } catch {}
if (!Array.isArray(won)) won = [];

function center(cell) {
  const x = (cell % 9)*100+50, y = Math.floor(cell/9)*100+50;
  return portrait ? [y,x] : [x,y];
}

function picture(name, size, dy = 0) {
  return `<image href="./${name}.webp" x="${-size/2}" y="${dy-size/2}" width="${size}" height="${size}"/>`;
}

const engine = `<g id="loco">
  <rect x="-45" y="-28" width="88" height="62" rx="15" fill="#152f3b" opacity=".35"/>
  <rect x="-44" y="-31" width="82" height="62" rx="15" fill="#293952"/>
  <rect x="-34" y="-25" width="77" height="50" rx="11" fill="#dd2d1b" stroke="#831e0e" stroke-width="3"/>
  <rect x="35" y="-20" width="10" height="40" rx="5" fill="#ffd35e"/>
  <path d="M2 -23v46M28 -23v46" stroke="#ffc445" stroke-width="6"/>
  <circle cx="16" r="15" fill="#24314a" stroke="#ffc640" stroke-width="4"/>
  <circle cx="14" cy="-3" r="8" fill="#11192c"/>
  <rect x="-47" y="-32" width="46" height="64" rx="9" fill="#138dc5" stroke="#122f51" stroke-width="4"/>
  <path d="M-40 20v-40Q-40 -25 -35 -25h25" fill="none" stroke="#91ebff" stroke-width="4" stroke-linecap="round"/>
  <g transform="translate(-23 0)">${picture('star',32)}</g>
</g>`;

function tile(cell, i) {
  const [x,y] = center(i);
  const blocked = /[tpwrh]/.test(cell);
  const prop = cell === 't' ? (i%3 ? 'trees' : 'pine') : art[cell];
  const stop = passengers[cell];
  let drawing = '';
  if (prop) {
    drawing = `<ellipse rx="41" ry="17" cy="29" fill="#386f39" opacity=".21"/>`;
    if (stop) drawing += '<circle r="40" fill="#fff3c9" stroke="#fff" stroke-width="4"/>';
    drawing += picture(prop, stop ? 70 : cell === 'G' ? 111 : 96, stop ? -5 : -4);
  } else if (cell === '.') {
    drawing = `<circle r="7" fill="#fffed9" opacity=".8"/>`;
  }
  return `<g transform="translate(${x} ${y})" data-cell="${i}" class="${blocked?'scenery':'land'}"
    ${blocked ? '' : `tabindex="0" role="button" aria-label="${stop || (cell==='S'?'출발역':cell==='G'?'도착할 성':`철로 ${i+1}`)}"`}>
    <rect x="-49" y="-49" width="98" height="98" rx="21" fill="${i%2?'#fff69e37':'#e6ffde22'}" stroke="#528b472c" stroke-dasharray="5 5" stroke-width="2"/>
    <g class="prop">${drawing}</g>
    ${stop || cell === 'G' ? `<g transform="translate(0 38)">
      <rect x="-32" width="64" y="-12" height="25" rx="12" fill="${stop?'#c35424':'#aa4068'}"/>
      <text y="7" font-size="18" fill="#fffaf0" text-anchor="middle">${stop|| '도착'}</text>
    </g>` : ''}
  </g>`;
}

function drawBoard() {
  board.setAttribute('viewBox', portrait ? '-9 -9 518 918' : '-9 -9 918 518');
  board.innerHTML = `
    <g>${[...map.cells].map(tile).join('')}</g>
    <defs><path id="line"/></defs>
    <g class="track" fill="none" stroke-linejoin="round">
      <use href="#line" stroke="#a97548" stroke-width="60" stroke-dasharray="13 9"/>
      <use href="#line" stroke="#5b412d" stroke-width="40" stroke-dasharray="none"/>
      <use href="#line" stroke="#dae6ed" stroke-width="35" stroke-dasharray="none"/>
      <use href="#line" stroke="#765035" stroke-width="24" stroke-dasharray="none"/>
      <use href="#line" stroke="#bd925c" stroke-width="20" stroke-dasharray="13 9"/>
    </g>
    <g class="markers"></g>
    <g id="cars"></g>
    ${engine}`;
  const station = board.querySelector(`[data-cell="${map.start}"] .prop`);
  station.innerHTML = picture('station',84);
  station.classList.add('station');
  drawRoute();
}

function drawRoute() {
  const points = route.map(center);
  // Quadratic corners make the engine and every trailing wagon turn smoothly.
  const mid = (a,b) => a.map((v,i) => (v + b[i])/2);
  let d = 'M'+points[0];
  for (let j = 1; j < points.length; j++) {
    const a = points[j-1], b = points[j];
    d += (j === 1 ? 'L' : 'Q'+a+' ') + mid(a,b);
    if (j === points.length - 1) d += 'L'+b;
  }
  $('#line').setAttribute('d',d);
  length = $('#line').getTotalLength();
  const connected = map.stops.filter(s => route.includes(s));
  $('.station').style.visibility = state === 'build' ? 'hidden' : 'visible';
  $('.markers').innerHTML = connected.map(s =>
    `<g data-pickup="${s}" transform="translate(${center(s)})"><circle r="31" fill="#fff4bb" stroke="#fff" stroke-width="3"/>${picture(art[map.cells[s]],56)}<g transform="translate(24 -25)">${picture('star',32)}</g></g>`).join('') +
    (state === 'build' && route.length > 1 ? `<circle cx="${points.at(-1)[0]}" cy="${points.at(-1)[1]}" r="40" fill="none" stroke="#ffe45b" stroke-width="7"/>` : '');
  for (const s of map.stops) board.querySelector(`[data-cell="${s}"] .prop`).style.visibility = connected.includes(s) ? 'hidden' : 'visible';
  $('#undo').disabled = state !== 'build' || route.length < 2;
  $('#help').disabled = state !== 'build' || ready(map,route);
  $('#go').disabled = state === 'build' && !ready(map,route);
  if (state === 'build') {
    const remaining = map.stops.filter(s=>!route.includes(s));
    hint(remaining.length ? `${remaining.map(i=>passengers[map.cells[i]]).join(' · ')} 친구에게 철로를 이어요` :
      ready(map,route) ? '출발 버튼을 눌러요!' : '분홍색 성까지 철로를 이어요');
    score(`${connected.length} / ${map.stops.length}`);
  }
  drawTrain();
}

function drawTrain() {
  const line = $('#line');
  function move(el, distance, car = false) {
    const at = line.getPointAtLength(distance);
    const a = line.getPointAtLength(Math.max(distance-2,0));
    const b = line.getPointAtLength(Math.min(distance+2,length));
    const angle = Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    el.setAttribute('transform',`translate(${at.x} ${at.y}) rotate(${angle})`);
    if (car) el.lastElementChild.setAttribute('transform',`rotate(${-angle})`);
  }
  const loco = $('#loco');
  if (length) move(loco, progress*length);
  else loco.setAttribute('transform',`translate(${center(map.start)}) rotate(${portrait?90:0})`);
  for (let j=0; j<riderCount; j++) move($('#cars').children[j], Math.max(0,progress*length-78-j*69),true);
}

function edit(i) {
  if (state !== 'build' || i === lastCell) return;
  lastCell = i;
  const path = connect(map,route,i);
  if (path === route) {
    if (i === map.end && !ready(map,route)) hint('친구들을 먼저 만나요. 길 찾기도 눌러 봐요!');
    else if (i !== route.at(-1)) hint('다른 길을 그리거나 길 찾기를 눌러요');
    return;
  }
  sound(path.length < route.length ? 'tap' : 'pop');
  route = path;
  drawRoute();
}

function load(index) {
  cancelAnimationFrame(animation);
  level = (index+maps.length) % maps.length;
  map = mapAt(level);
  state = 'build';
  route = [map.start];
  held = null;
  progress = riderCount = 0;
  puffAt = 0;
  $('#village').textContent = `${won.includes(level)?'★ ':''}${level+1}. ${map.name}`;
  $('#go').textContent = '출발 ▶';
  drawBoard();
}

function update(time) {
  if (state !== 'run') return;
  progress = Math.min(1, progress + Math.min(50,time-lastTick)*[.115,.21,.345][speed]/length);
  lastTick = time;
  const stops = route.filter(i => map.stops.includes(i));
  if (riderCount < stops.length) {
    const next = stops[riderCount];
    if (progress >= route.indexOf(next)/(route.length-1)) {
      const cell = map.cells[next];
      $('#cars').insertAdjacentHTML('beforeend', `<g>
        <rect x="-33" y="-31" width="66" height="65" rx="17" fill="#5b3724"/>
        <rect x="-31" y="-30" width="62" height="59" rx="16" fill="#ffaf30"/>
        <g>${picture(art[cell],51)}</g></g>`);
      board.querySelector(`[data-pickup="${next}"]`)?.remove();
      riderCount++;
      score(`${riderCount} / ${stops.length}`);
      hint(`${passengers[cell]} 탑승! 성으로 가요`);
      sound('ding');
    }
  }
  drawTrain();
  if (time >= puffAt) {
    puffAt = time + [620,410,290][speed];
    const { x,y } = $('#line').getPointAtLength(progress*length);
    const puff = document.createElementNS('http://www.w3.org/2000/svg','circle');
    puff.setAttribute('class','puff');
    puff.setAttribute('cx',x);
    puff.setAttribute('cy',y);
    puff.setAttribute('r','10');
    board.append(puff);
    setTimeout(()=>puff.remove(),680);
    sound('chug');
  }
  if (progress === 1) {
    state = 'arrived';
    if (!won.includes(level)) won.push(level);
    try { localStorage.setItem('train.stamps',JSON.stringify(won)); } catch {}
    $('#go').textContent = '다음 마을 ▶';
    hint('친구들과 함께 도착했어요!');
    celebrate('칙칙폭폭, 도착!');
    return;
  }
  animation = requestAnimationFrame(update);
}

$('#go').onclick = () => {
  if (state === 'arrived') return load(level+1);
  if (state === 'run') {
    state = 'paused';
    cancelAnimationFrame(animation);
    $('#go').textContent = '계속 ▶';
    hint('잠깐 멈췄어요');
  } else if (ready(map,route)) {
    sound('whistle');
    state = 'run';
    $('#go').textContent = '멈추기 Ⅱ';
    hint('속도를 조절하며 달려요');
    score(`${riderCount} / ${map.stops.length}`);
    if (!progress) drawRoute();
    lastTick = performance.now();
    animation = requestAnimationFrame(update);
  }
};
$('#speed').onclick = () => {
  speed = (speed+1)%3;
  $('#speed').textContent = speedNames[speed];
  sound('tap');
};
$('#prev').onclick = () => load(level-1);
$('#next').onclick = () => load(level+1);
$('#undo').onclick = () => { if (route.length > 1) { route.pop(); sound('tap'); drawRoute(); } };
$('#help').onclick = () => {
  const solution = suggestedRoute(map,route);
  const firstChange = solution.findIndex((s,i)=>route[i]!==s);
  route = solution.slice(0, firstChange+1);
  drawRoute();
  sound('ding');
};
function touch(event) {
  const cell = document.elementFromPoint(event.clientX,event.clientY)?.closest('[data-cell]');
  if (cell) edit(Number(cell.dataset.cell));
}
board.onpointerdown = e => {
  if (!isPrimaryPress(e) || held != null || state !== 'build') return;
  e.preventDefault();
  held = e.pointerId;
  capturePointer(board, held);
  lastCell = null;
  touch(e);
};
window.addEventListener('pointermove', e => { if (e.pointerId === held) touch(e); });
function releaseBoard(e) { if (e.pointerId === held) held = null; }
window.addEventListener('pointerup', releaseBoard);
window.addEventListener('pointercancel', releaseBoard);
window.addEventListener('blur', () => { held = null; });
board.onkeydown = e => {
  if (['Enter',' '].includes(e.key) && e.target.dataset.cell) {
    e.preventDefault();
    lastCell = null;
    edit(Number(e.target.dataset.cell));
  }
};
function isPortrait() { return stage.clientWidth < stage.clientHeight; }
portrait = isPortrait();
load(0);
onReset(() => load(level));
new ResizeObserver(() => {
  if (portrait !== isPortrait()) {
    portrait = isPortrait();
    const cars = $('#cars').innerHTML;
    const boarded = route.filter(i=>map.stops.includes(i)).slice(0,riderCount);
    riderCount = 0;
    drawBoard();
    $('#cars').innerHTML = cars;
    riderCount = boarded.length;
    for (const i of boarded) board.querySelector(`[data-pickup="${i}"]`)?.remove();
    drawTrain();
  }
}).observe(stage);
