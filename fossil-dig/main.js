import { stage, hint, score, sound, celebrate, onReset, isPrimaryPress, capturePointer } from '../playroom/shell.js';
import { dinosaurs, parts, expedition, stroke, radius, uncover, assemble, fit } from './expedition.js';
import { picture, slots } from './bones.js';

const key = 'fossil-explorers-1';
let album = 0;
try { album = Number(localStorage.getItem(key)) & 7; } catch {}
let game;
let drag;
let brush;
let selected = null;
let lastBrush = 0;
const contacts = new Map();
const $ = selector => stage.querySelector(selector);
const dirt = new Image();
dirt.src = './dirt.webp';
const sticker = id => `<i class="sticker" style="background-position:${id%2*100}% ${Math.floor(id/2)*100}%"></i>`;
const pct = (x,y) => `left:${x/10}%;top:${y/5.2}%`;

function start(id) {
  contacts.clear();
  drag = brush = selected = null;
  game = expedition(id);
  stage.dataset.mode = game.mode;
  stage.innerHTML = `<section class="dig-site" aria-label="발굴 현장"></section>
    <nav class="specimens" aria-label="발굴한 화석"></nav>
    <nav class="journal" aria-label="공룡 발굴지"></nav>`;
  journal();
  $('.dig-site').innerHTML = game.bones.map(({part,x,y}) =>
    `<button class="pit" aria-label="${parts[part]} 발굴" data-pit="${part}" style="${pct(x,y)}">
        ${picture(id,part)}</button>`).join('') +
    '<canvas width="1000" height="520" aria-hidden="true"></canvas>' +
    game.bones.map(({part,x,y}) => `<span class="glint" data-glint="${part}" style="${pct(x,y)};animation-delay:-${part*.35}s"></span>`).join('');
  $('.specimens').innerHTML = game.bones.map(({part}) =>
    `<button class="specimen" data-part="${part}" aria-label="${parts[part]}" disabled>${picture(id,part)}<span>${parts[part]}</span></button>`
  ).join('');
  hint('반짝이는 흙을 문질러요');
  score('0 / 6');
  const ctx = $('canvas').getContext('2d');
  function coat() {
    if (brush !== ctx || game.found || contacts.size || game.mode !== 'dig') return;
    ctx.globalCompositeOperation = 'source-over';
    if (dirt.naturalWidth) ctx.drawImage(dirt,0,0,1000,520);
    else { ctx.fillStyle='#ffc05d'; ctx.fillRect(0,0,1000,520); }
    for (const {x,y} of game.bones) {
      const mound = ctx.createRadialGradient(x,y,13,x,y,91);
      mound.addColorStop(0,'#a04a1952');
      mound.addColorStop(.68,'#c269222b');
      mound.addColorStop(1,'#cf773900');
      ctx.fillStyle=mound;
      ctx.fillRect(x-95,y-95,190,190);
      for (let i=0; i<20; i++) {
        const angle = i*2.39;
        const size = 3 + (i%3);
        const dx=x+Math.sin(angle)*(35+i*2), dy=y+Math.cos(angle)*(35+i*1.6);
        ctx.beginPath();
        ctx.ellipse(dx,dy,size,size*.65,angle,0,Math.PI*2);
        ctx.fillStyle = ['#b95b1f70','#ffe19496','#df7d28a3'][i%3];
        ctx.fill();
      }
    }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = '#000';
    for (const {x,y} of game.bones) erase(x,y,23);
  }
  brush = ctx;
  coat();
  if (!dirt.complete) dirt.onload = coat;
}

function journal() {
  $('.journal').innerHTML = dinosaurs.map(({name},i) =>
    `<button data-site="${i}" aria-label="${name} 발굴지" aria-pressed="${i===game.species}">
      ${sticker(album & 1<<i ? i : 3)}<span>${album & 1<<i ? name : (i+1)+'번 발굴지'}</span></button>`
  ).join('');
}

function erase(x,y,r) {
  brush.beginPath();
  brush.arc(x,y,r,0,Math.PI*2);
  brush.fill();
}

function dig(x,y) {
  if (game.mode !== 'dig') return;
  erase(x,y,radius);
  const found = uncover(game,x,y);
  if (!found.length && performance.now()-lastBrush > 230) {
    sound('swoosh');
    lastBrush = performance.now();
  }
  for (const {part,x,y} of found) {
    erase(x,y,114);
    $(`[data-glint="${part}"]`).remove();
    $(`[data-pit="${part}"]`).classList.add('lifted');
    $(`[data-part="${part}"]`).classList.add('found');
    sound('ding');
    score(`${game.found} / 6`);
  }
  if (game.mode === 'ready') {
    contacts.clear();
    hint('화석을 모두 찾았어요!');
    sound('good');
    stage.dataset.mode = 'ready';
    $('.dig-site').insertAdjacentHTML('beforeend','<button class="action" data-assemble>뼈 맞추기 ›</button>');
  }
}

function puzzle() {
  assemble(game);
  stage.dataset.mode = 'fit';
  sound('tap');
  score('0 / 6');
  hint('아래 뼈를 그림자에 맞춰요');
  $('.dig-site').innerHTML = `<div class="notebook">${slots[game.species].map(([x,y,w,h],i)=>
    `<button class="slot" data-slot="${i}" style="${pct(x,y)};width:${w/10}%;height:${h/5.2}%" aria-label="${parts[i]} 자리">${picture(game.species,i)}</button>`
  ).join('')}</div>`;
  for (const b of stage.querySelectorAll('.specimen')) b.disabled = false;
}

function pick(part) {
  if (game.mode !== 'fit') return;
  selected = part;
  for (const b of stage.querySelectorAll('.specimen')) b.setAttribute('aria-pressed', String(Number(b.dataset.part) === part));
  for (const b of stage.querySelectorAll('.slot')) b.classList.toggle('target', Number(b.dataset.slot)===part);
  hint(`${parts[part]} 뼈를 빛나는 곳에 놓아요`);
  sound('tap');
}

function place(slot) {
  if (selected === null) { hint('아래에서 뼈를 먼저 골라요'); return; }
  if (!fit(game, selected, slot)) { sound('oops'); return; }
  const b = $(`[data-part="${slot}"]`);
  const shadow = $(`[data-slot="${slot}"]`);
  b.disabled = shadow.disabled = true;
  b.setAttribute('aria-pressed','false');
  shadow.classList.remove('target');
  selected = null;
  score(`${game.placed} / 6`);
  sound('ding');
  hint('다른 뼈도 맞춰 봐요');
  if (game.mode === 'complete') {
    hint('공룡 뼈를 완성했어요!');
    celebrate('멋진 발굴 대원!');
    album |= 1<<game.species;
    try { localStorage.setItem(key,String(album)); } catch {}
    $('.specimens').innerHTML='<button class="action" data-meet>어떤 공룡일까?</button>';
  }
}

function meet() {
  const dino = dinosaurs[game.species];
  journal();
  stage.dataset.mode='meet';
  $('.dig-site').innerHTML = `<article class="discovery" style="--accent:${dino.color}">
    ${sticker(game.species)}<section><h2>${dino.name}</h2><p>${dino.fact}</p></section></article>`;
  const count = dinosaurs.filter((_,i)=>album & 1<<i).length;
  score(`${count} / 3`);
  hint(count===3?'공룡 도감을 완성했어요!':'공룡 도감에 새 친구가 생겼어요!');
  $('.specimens').innerHTML = `<button class="action" data-next>${count===3?'다시 발굴하기':'다음 발굴지'} ›</button>`;
  sound('good');
}

function pointer(e) {
  const r=$('.dig-site').getBoundingClientRect();
  return {x:(e.clientX-r.left)*1000/r.width, y:(e.clientY-r.top)*520/r.height};
}
stage.addEventListener('pointerdown',e=>{
  if (!isPrimaryPress(e) || drag) return;
  const item = e.target.closest('.specimen:enabled');
  if (item && game.mode==='fit') {
    e.preventDefault();
    const part = Number(item.dataset.part);
    pick(part);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,item};
    capturePointer(item, e.pointerId);
  } else if (game.mode==='dig' && e.target.closest('.dig-site')) {
    e.preventDefault();
    const point=pointer(e);
    capturePointer($('.dig-site'), e.pointerId);
    contacts.set(e.pointerId,point);
    dig(point.x,point.y);
  }
});

window.addEventListener('pointermove',e=>{
  if (contacts.has(e.pointerId)) {
    const p=pointer(e);
    stroke(contacts.get(e.pointerId),p,dig);
    if (game.mode==='dig') contacts.set(e.pointerId,p);
  } else if (drag?.id===e.pointerId) {
    const dx=e.clientX-drag.x, dy=e.clientY-drag.y;
    if (!drag.moving && Math.hypot(dx,dy)<8) return;
    drag.moving=true;
    drag.item.style.transform=`translate(${dx}px,${dy}px) scale(1.15)`;
  }
});

function release(e) {
  contacts.delete(e.pointerId);
  if (drag?.id !== e.pointerId) return;
  const moving = drag.moving;
  drag.item.style.removeProperty('transform');
  drag=null;
  if (!moving || e.type!=='pointerup') return;
  const r=$('.slot.target').getBoundingClientRect();
  const pad=Math.max(24,r.width*.2);
  if (e.clientX>=r.left-pad && e.clientX<=r.right+pad && e.clientY>=r.top-pad && e.clientY<=r.bottom+pad) place(selected);
  else sound('oops');
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('blur', () => {
  contacts.clear();
  if (drag) release({ pointerId: drag.id, type: 'pointercancel' });
});
stage.addEventListener('click',e=>{
  const button = e.target.closest('button');
  if (!button || button.disabled || drag) return;
  const data=button.dataset;
  if ('site' in data && Number(data.site)!==game.species) { sound('tap'); start(Number(data.site)); }
  else if ('assemble' in data) puzzle();
  else if ('meet' in data) meet();
  else if ('next' in data) {
    const next = dinosaurs.findIndex((_,i)=>!(album & 1<<i));
    start(next<0 ? (game.species+1)%3 : next);
  } else if ('slot' in data) place(Number(data.slot));
  else if ('part' in data && e.detail===0) pick(Number(data.part));
  else if ('pit' in data && e.detail===0) {
    const b=game.bones.find(b=>b.part===Number(data.pit));
    dig(b.x,b.y);
  }
});

onReset(()=>start(game.species));
start(0);
