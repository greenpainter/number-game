import { stage, hint, score, sound, celebrate, onReset, isPrimaryPress, capturePointer } from '../playroom/shell.js';
import { colors, shapes, columns, rows, designs, starter, block, size, covers, fits, matches, restore, snap } from './blocks.js';
import { releaseMagnets } from './tumble.js';
import { drawTile } from './tiles.js';

stage.innerHTML = `
  <div class="tools">
    <div class="design">
      <button id="prev" aria-label="이전 모양">‹</button><span id="name"></span><button id="next" aria-label="다음 모양">›</button>
    </div>
    <button id="undo">↶ 되돌리기</button>
    <button id="erase" aria-pressed="false">지우개</button>
    <button id="clear">비우기</button>
    <button id="drop">와르르!</button>
  </div>
  <div id="room"><canvas id="table" aria-label="자석 블록을 놓을 자리"></canvas></div>
  <div id="box"><div class="pieces"></div><div class="paints"></div></div>`;
const $ = s => stage.querySelector(s);
const table = $('#table');
const ctx = table.getContext('2d');
const colorNames = ['빨강','주황','노랑','초록','파랑','보라'];
const storeKey = 'magnet.workshop.v1';
let board, freeBoard, plan, mode = 0, history = [], drag, simulation, frame;
let erasing = false, finished = false, selected = 0, tint = 0;
let unit, width, height, left, floor;
try { freeBoard = restore(JSON.parse(localStorage.getItem(storeKey))); } catch {}
freeBoard ??= starter.map(block);

const palette = shapes.map((name,kind)=>{
  const b = document.createElement('button');
  b.dataset.kind = kind;
  b.setAttribute('aria-label', name);
  b.innerHTML = '<canvas width="200" height="120"></canvas>';
  $('.pieces').append(b);
  return b;
});
const paints = colors.map((color,i)=>{
  const b = document.createElement('button');
  b.style.setProperty('--paint',color);
  b.setAttribute('aria-label', colorNames[i]);
  b.onclick = () => { tint=i; select(selected); };
  $('.paints').append(b);
  return b;
});

function select(kind) {
  selected = kind;
  erasing = false;
  $('#erase').setAttribute('aria-pressed', 'false');
  palette.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(i === selected));
    const c = b.firstChild.getContext('2d');
    c.clearRect(0,0,200,120);
    drawTile(c,block([i, i===selected?tint:i,0,0]),100,60,i===2?90:108);
  });
  paints.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===tint)));
  hint(plan.length ? '점선에 맞는 블록을 끌어 놓아요' : '블록을 끌어 붙이고 톡 눌러 돌려요');
}

function status() {
  $('#undo').disabled = !history.length || !!simulation;
  $('#drop').disabled = !board.length;
  $('#clear').disabled = !board.length || !!simulation;
  $('#erase').disabled = !!simulation;
  $('#drop').textContent = simulation ? '다시 쌓기' : '와르르!';
  $('#box').inert = !!simulation;
  $('#box').classList.toggle('sleeping',!!simulation);
  if (plan.length) {
    const count = plan.filter(t=>board.some(p=>matches(p,t))).length;
    score(`${count} / ${plan.length}`);
    if (count === plan.length && !finished) {
      hint('완성! 와르르를 눌러 보세요');
      celebrate(`${designs[mode].name} 완성!`);
    }
    finished = count === plan.length;
  } else {
    score(`${board.length}개`);
    freeBoard = board;
    try { localStorage.setItem(storeKey,JSON.stringify(freeBoard)); } catch {}
  }
}

function position(p) {
  const [w,h] = size(p);
  return [left+(p.x+w/2)*unit, floor-(p.y+h/2)*unit];
}

function draw() {
  ctx.clearRect(0,0,width,height);
  if (simulation) {
    simulation.paint(ctx,unit,width/2,floor);
    return;
  }
  ctx.fillStyle = '#61785d4c';
  for (let x=0;x<=columns;x++) for (let y=1;y<=rows;y++) {
    ctx.beginPath();
    ctx.arc(left+x*unit, floor-y*unit,1.8,0,Math.PI*2);
    ctx.fill();
  }
  for (const target of plan) {
    if (board.some(p=>matches(p,target))) continue;
    ctx.save();
    ctx.globalAlpha = .45;
    drawTile(ctx,target,...position(target),unit);
    ctx.restore();
    const [x,y] = position(target);
    const [w,h] = size(target);
    ctx.setLineDash([6,5]);
    ctx.strokeStyle = '#34645e';
    ctx.lineWidth = 2;
    ctx.strokeRect(x-w*unit/2+2,y-h*unit/2+2,w*unit-4,h*unit-4);
    ctx.setLineDash([]);
  }
  board.forEach((p,i)=>{
    if (drag?.moving && i===drag.index) return;
    drawTile(ctx,p,...position(p),unit);
  });
  if (drag?.moving) {
    ctx.save();
    if (drag.dest) {
      ctx.globalAlpha = .56;
      drawTile(ctx,drag.dest,...position(drag.dest),unit);
    }
    ctx.globalAlpha = .88;
    ctx.shadowBlur = 18;
    ctx.shadowColor = '#173c46aa';
    drawTile(ctx,drag.tile,left+drag.x*unit,floor-drag.y*unit,unit*1.05);
    ctx.restore();
  }
}

function resize() {
  width = table.clientWidth;
  height = table.clientHeight;
  const ratio = Math.min(2,devicePixelRatio || 1);
  table.width = Math.round(width*ratio);
  table.height = Math.round(height*ratio);
  ctx.setTransform(ratio,0,0,ratio,0,0);
  floor = height*.928;
  unit = Math.min((width-6)/columns,(floor-4)/rows);
  left = (width-columns*unit)/2;
  if (simulation) rebuild();
  drag = null;
  draw();
}

function change(next) {
  history.push(board);
  if (history.length>60) history.shift();
  board = next;
  sound('pop');
  status();
  draw();
}

function load(i, reset = false) {
  if (simulation) rebuild();
  mode = (i+designs.length)%designs.length;
  plan = designs[mode].plan.map(block);
  board = mode ? [] : reset ? starter.map(block) : freeBoard;
  $('#name').textContent = designs[mode].name;
  history = [];
  drag = null;
  finished = false;
  select(0);
  status();
  resize();
}
function candidate({tile,index,x,y}) {
  if (plan.length) {
    // A correctly chosen piece rotates to match a nearby guide.
    const target = plan.find(p => {
      const [w,h] = size(p);
      return p.kind===tile.kind && fits(board,p,index) &&
        Math.abs(p.x+w/2-x)<w/2+.22 && Math.abs(p.y+h/2-y)<h/2+.22;
    });
    if (target) return {...target,color:tile.color};
    return;
  }
  return snap(board,tile,x,y,index);
}
function locate(e) {
  const rect = table.getBoundingClientRect();
  return { x:(e.clientX-rect.left-left)/unit, y:(floor-(e.clientY-rect.top))/unit };
}
function press(e) {
  if (drag || !isPrimaryPress(e)) return;
  const piece = e.target.closest('[data-kind]');
  if (!piece && e.target!==table) return;
  e.preventDefault();
  const {x,y} = locate(e);
  if (simulation) {
    if (!piece) {
      simulation.bounce(x,y);
      animate();
      sound('pop');
    }
    return;
  }
  const index = piece ? -1 : board.findIndex(p=>covers(p,x,y));
  if (erasing && !piece) {
    if (index>=0) change(board.filter((_,i)=>i!==index));
    return;
  }
  if (piece) {
    const k = Number(piece.dataset.kind);
    if (k!==selected) tint=k;
    select(k);
    sound('tap');
  }
  const tile = index<0 ? block([selected,tint,0,0]) : board[index];
  drag = {id:e.pointerId, palette:!!piece, tile,index,x,y, startX:x,startY:y};
  capturePointer(stage, e.pointerId);
}
function move(e) {
  if (drag?.id !== e.pointerId) return;
  Object.assign(drag,locate(e));
  if (Math.hypot(drag.startX-drag.x,drag.startY-drag.y)*unit > 8) drag.moving = true;
  if (drag.moving) {
    drag.dest = drag.y<-.45 ? null : candidate(drag);
    draw();
  }
}
function release(e) {
  if (drag?.id !== e.pointerId) return;
  move(e);
  const action = drag;
  drag = null;
  const {tile,index,palette,moving,y} = action;
  if (palette && !moving) {
    hint('놓을 자리를 눌러요');
    return;
  }
  if (index>=0 && y<-.45) return change(board.filter((_,i)=>i!==index));
  let dest = candidate(action);
  if (!moving && index>=0) {
    dest = [0,4].includes(tile.kind) ? {...tile,color:(tile.color+1)%6} : {...tile,turn:(tile.turn+1)%4};
    if (plan.length || !fits(board,dest,index)) dest = null;
  }
  if (!dest) {
    sound('oops');
    hint(plan.length ? '점선 속 블록과 같은 모양을 골라요' : '비어 있는 자리에 놓아요');
    draw();
    return;
  }
  const next = board.slice();
  next[index<0 ? next.length : index] = dest;
  select(selected);
  change(next);
}
function cancel(e) {
  if (drag?.id === e.pointerId) { drag=null; draw(); }
}
stage.addEventListener('pointerdown',press);
window.addEventListener('pointermove',move);
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',cancel);
window.addEventListener('blur', () => { if (drag) { drag = null; draw(); } });

function animate() {
  if (frame != null) return;
  let then = performance.now();
  function tick(now) {
    const live = simulation.advance(now-then);
    then = now;
    draw();
    frame = live ? requestAnimationFrame(tick) : null;
  }
  frame = requestAnimationFrame(tick);
}
function rebuild() {
  cancelAnimationFrame(frame);
  frame = null;
  simulation.clear();
  simulation = null;
  select(selected);
  status();
  draw();
}
$('#drop').onclick = () => {
  if (simulation) return rebuild();
  drag = null;
  simulation = releaseMagnets(board,width/unit);
  hint('블록을 톡 눌러 튕겨 보세요!');
  sound('swoosh');
  status();
  animate();
};
$('#prev').onclick = () => load(mode-1);
$('#next').onclick = () => load(mode+1);
$('#undo').onclick = () => {
  drag = null;
  board = history.pop();
  sound('tap');
  status();
  draw();
};
$('#erase').onclick = () => {
  erasing = !erasing;
  $('#erase').setAttribute('aria-pressed',String(erasing));
  hint(erasing ? '지울 블록을 눌러요' : '블록을 골라 놓아요');
};
$('#clear').onclick = () => { drag = null; change([]); select(selected); };
onReset(()=>load(mode,true));
load(0);
new ResizeObserver(resize).observe(table);
