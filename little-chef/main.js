import { stage, hint, score, sound, celebrate, onReset, isPrimaryPress, capturePointer } from '../playroom/shell.js';
import { recipes, order, changeMeal, chop, cook, serve, nextGuest, servedCount, touches } from './recipe.js';
import { defs, thumbnail, dish, board, produce, toppingBoard, stove, use } from './food.js';
import { room, customer } from './kitchen.js';

const $ = s => stage.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const stations = [0,1,2];
const labels = {
  slice: ['재료 썰기', '손가락으로 재료를 쓱 썰어요'],
  bake: ['피자 굽기', '피자를 노릇하게 구워요'],
  serve: ['음식 주기', '접시를 손님에게 옮겨요'],
  happy: ['다음 손님', '손님이 기뻐해요!'],
};
let state, drag, timer, locked;
const meal = () => recipes[state.id];
stage.innerHTML = `${defs}${room}<div class="customer"></div>
  <svg class="work" viewBox="0 0 960 418" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"></svg>
  <div class="order-bar">
    <div class="menu">${recipes.map((r,i)=>`<button data-meal="${i}">${thumbnail(i)}<span>${r.name}</span></button>`).join('')}</div>
    <div class="go">
      <div class="meter"></div>
      <button id="action"></button>
    </div>
  </div>`;
const work = $('.work');
const action = $('#action');

function progress() {
  const step = state.step;
  const value = step === 'slice' ? state.cut.length / 3 : state.progress / meal().goal;
  $('.meter').style.setProperty('--done', Math.min(1,value) * 100 + '%');
}

function render() {
  const {id, served, step} = state;
  stage.dataset.step = step;
  hint(labels[step]?.[1] || meal().hint);
  score(`${servedCount(served)} / 3`);
  action.textContent = step === 'happy' && served===7 ? '한 번 더' : labels[step]?.[0] || meal().button;
  action.disabled = false;
  $('.customer').innerHTML = customer(id,step==='happy');
  for (const button of stage.querySelectorAll('[data-meal]')) {
    const selected = Number(button.dataset.meal);
    button.setAttribute('aria-pressed',String(selected === id));
    button.classList.toggle('served',!!(served & 1<<selected));
  }
  progress();
  switch (step) {
    case 'slice': work.innerHTML = board(state); break;
    case 'toppings':
    case 'bake': work.innerHTML = toppingBoard(state); break;
    case 'stir':
    case 'flip': work.innerHTML = stove(state); break;
    case 'serve':
    case 'happy':
      work.innerHTML = `<g transform="translate(480 205)">
        ${step==='serve' ? `<g transform="translate(-304)">
          <path class="flip-arrow" d="M-25 56V-38H-63L0 -101L63 -38H25V56Z" fill="#159b6d" stroke="white" stroke-width="8"/></g>`:''}
        <g id="plate">${dish(id, true)}</g>
        ${step==='happy'?'<path fill="#ef4663" stroke="white" stroke-width="9" d="M262 -66C192 -169 132 -46 262 40C394 -46 331 -169 262 -66Z"/>':''}
      </g>`;
      break;
  }
}

function complete(next, ms = 0) {
  if (state === next || locked) return;
  const old = state.step;
  state = next;
  progress();
  function finish() {
    drag = null;
    locked = false;
    render();
    if (state.step === 'happy') celebrate(state.served === 7 ? '꼬마 요리사 최고!' : '정말 맛있어요!');
    else if (state.step !== old) sound('ding');
  }
  if (!ms) return finish();
  locked = true;
  action.disabled = true;
  timer = setTimeout(finish,reduce.matches ? 75 : ms);
}

function slice(i) {
  if (locked) return;
  const next = chop(state,i);
  if (next === state) return;
  sound('tap');
  $(`[data-food="${i}"]`).innerHTML = produce(meal().foods[i],true);
  if (next.step !== 'slice') complete(next,480);
  else { state = next; progress(); }
}

function lay(i) {
  const next = cook(state, i);
  if (state === next) { render(); return; }
  sound('pop');
  complete(next);
}

function stir(amount, angle) {
  const next = cook(state,amount);
  if (Math.floor(next.progress) !== Math.floor(state.progress)) sound('water');
  const degrees = next.progress * 72;
  $('#swirl').setAttribute('transform',`rotate(${degrees})`);
  const theta = angle ?? degrees * Math.PI / 180;
  const x = Math.cos(theta) * 105;
  const y = -22 + Math.sin(theta) * 47;
  $('#ladle').setAttribute('transform',`translate(${x} ${y}) rotate(${45+x*.14})`);
  if (next.step==='serve') complete(next,460);
  else { state = next; progress(); }
}

function toss() {
  sound('swoosh');
  $('#cakes').classList.add('toss');
  complete(cook(state),550);
}
function bake() {
  sound('swoosh');
  $('.pizza').classList.add('baking');
  complete(cook(state),850);
}
function feed() {
  sound('pop');
  const plate = $('#plate');
  const guestRect = $('.guest').getBoundingClientRect();
  const target = point({
    clientX: guestRect.left + guestRect.width*.33,
    clientY: guestRect.top + guestRect.height*.67,
  });
  plate.style.transition = 'transform .46s ease-in';
  plate.style.transform = `translate(${target.x-480}px,${target.y-205}px) scale(.24)`;
  complete(serve(state),520);
}
function actionStep() {
  if (locked || drag) return;
  switch(state.step) {
    case 'slice': slice(stations.find(i=>!state.cut.includes(i))); break;
    case 'toppings': lay(stations.find(i=>!state.topping.includes(i))); break;
    case 'bake': bake(); break;
    case 'stir': stir(1); break;
    case 'flip': toss(); break;
    case 'serve': feed(); break;
    case 'happy': complete(nextGuest(state)); break;
  }
}
action.onclick = actionStep;
for (const button of stage.querySelectorAll('[data-meal]')) {
  button.onclick = () => {
    if (drag || locked) return;
    const id = Number(button.dataset.meal);
    if (id === state.id && state.step === 'happy') complete(order(id,state.served));
    else complete(changeMeal(state,id));
  };
}

function point(event) {
  const pt = work.createSVGPoint();
  pt.x = event.clientX;
  pt.y = event.clientY;
  return pt.matrixTransform(work.getScreenCTM().inverse());
}

function swipe(from,to) {
  for (const i of stations) {
    if (touches({x:205+i*275,y:200},from,to,129)) slice(i);
  }
}

stage.addEventListener('pointerdown', event => {
  if (locked || drag || !isPrimaryPress(event) || event.target.closest('.order-bar')) return;
  event.preventDefault();
  const start = point(event);
  if (state.step==='happy') return actionStep();
  const step = state.step;
  if (step==='serve' && start.y < 0) return feed();
  if (start.y < -8 || start.y > 420) return;
  if (step==='bake') return bake();
  drag = { id:event.pointerId, start, last:start, distance:0, step };
  capturePointer(stage, event.pointerId);
  if (step==='slice') swipe(start,start);
  if (step==='toppings') {
    drag.item = stations.find(i=>Math.abs(start.y-(67+i*124))<66 && start.x<320 && !state.topping.includes(i));
    if (drag.item != null) work.insertAdjacentHTML('beforeend', `<g id="carried">${use(meal().foods[drag.item],0,0,1)}</g>`);
    $('#carried')?.setAttribute('transform',`translate(${start.x} ${start.y})`);
  }
});

window.addEventListener('pointermove', event => {
  if (event.pointerId !== drag?.id || locked) return;
  const pos = point(event);
  const {start,last} = drag;
  const d = Math.hypot(pos.x - last.x,pos.y-last.y);
  drag.distance += d;
  switch (drag.step) {
    case 'slice': swipe(last,pos); break;
    case 'toppings':
      $('#carried')?.setAttribute('transform',`translate(${pos.x} ${pos.y})`);
      break;
    case 'stir':
      if (Math.hypot(pos.x-480, pos.y-180) < 252) {
        stir(Math.min(d,165)/99, Math.atan2(pos.y-180, pos.x-480));
      }
      break;
    case 'flip':
      $('#cakes').style.transform = `translateY(${Math.max(-90,Math.min(0,pos.y-start.y))}px)`;
      break;
    case 'serve':
      $('#plate').style.transform = `translate(${pos.x-start.x}px, ${pos.y-start.y}px)`;
      break;
  }
  drag.last = pos;
});

function release(event) {
  if (drag?.id !== event.pointerId) return;
  const {start,last,distance,step,item} = drag;
  drag = null;
  if (locked) return;
  if (event.type !== 'pointerup') return render();
  const pos = point(event);
  const tap = distance < 18;
  if (step === 'slice') return swipe(last, pos);
  switch(step) {
    case 'toppings':
      if (item != null && (tap || Math.hypot(pos.x-620,pos.y-205) < 230)) lay(item);
      else if (item == null && tap && start.x>320) actionStep();
      else render();
      break;
    case 'stir': if(tap) stir(1); break;
    case 'flip':
      $('#cakes').style.transform = '';
      if (tap || start.y-pos.y > 40) toss();
      break;
    case 'serve':
      if (tap || pos.y < 65) feed();
      else $('#plate').style.transform = '';
      break;
  }
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('blur', () => { if (drag) release({ pointerId: drag.id, type: 'pointercancel' }); });

function reset() {
  clearTimeout(timer);
  locked = false;
  drag = null;
  state = order();
  render();
}
onReset(reset);
reset();
