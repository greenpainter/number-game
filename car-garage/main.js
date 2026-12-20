import { stage, hint, score, sound, celebrate, onReset, isPrimaryPress, capturePointer } from '../playroom/shell.js';
import { vehicles, colors, tireNames, sections, arrive, repair, wash, paint, depart } from './workshop.js';
import { definitions, chassis, wheel, mud } from './cars.js';

const $ = selector=>stage.querySelector(selector);
const savedKey = 'little-garage-fleet-v1';
let completed=0;
try { completed=Number(localStorage.getItem(savedKey))&7; } catch {}
let job, rim, tint, drag, timer;
const strokes = new Map();
const decals = [
  '<path fill="#ffdf4a" stroke="#ec821b" stroke-width="5" d="M50 5L65 34 97 39 74 62 79 94 50 79 21 94 26 62 3 39 35 34Z"/>',
  '<path fill="#ffdd44" stroke="#853d24" stroke-width="5" d="M52 4L14 56H43L28 96 87 37H60L83 4Z"/>',
  '<path fill="#fb6570" stroke="#9e3239" stroke-width="5" d="M50 91Q-18 46 15 19Q32 4 50 27Q68 4 85 19Q118 46 50 91Z"/>',
];
const decal = id=>`<svg viewBox="0 0 100 100" aria-hidden="true">${decals[id]}</svg>`;
function start(model) {
  clearTimeout(timer);
  job=arrive(model);
  rim=0;
  tint=(model+3)%colors.length;
  drag=null;
  strokes.clear();
  stage.dataset.phase=job.phase;
  stage.innerHTML = `${definitions}
  <section class="bay">
    <nav class="fleet" aria-label="정비할 자동차">
    ${vehicles.map((name,i)=>`<button data-model="${i}" aria-pressed="${model===i}">${completed & (1<<i)?'✓ ':''}${name}</button>`).join('')}
    </nav>
    <div class="car">
      ${chassis(model)}
      <div class="stuck"></div>
      <button class="hub front" data-wheel="0"></button>
      <button class="hub rear" data-wheel="1"></button>
      ${job.mud.map(({x,y},i)=>`<button data-dirt="${i}" aria-label="흙 닦기 ${i+1}" disabled style="left:${x/10}%;top:${y/4.8}%;--turn:${i*89}deg">${mud}</button>`).join('')}
      <div class="suds" aria-hidden="true"></div>
    </div>
  </section>
  <nav class="tools" aria-label="정비 도구"></nav>`;
  $('.tools').innerHTML=tireNames.map((name,i)=>`<button data-rim="${i}" aria-pressed="${rim===i}">${wheel(i)}<span>${name}</span></button>`).join('');
  showWheels();
}

function showWheels() {
  let progress=0;
  job.wheels.forEach(({bolts,rim},i)=>{
    const button=$(`[data-wheel="${i}"]`);
    button.disabled = rim!==null;
    progress+=3-bolts+Number(button.disabled);
    button.classList.toggle('empty', !bolts && !button.disabled);
    const name=i?'뒷바퀴':'앞바퀴';
    button.setAttribute('aria-label',name+(bolts?` 볼트 ${bolts}개 풀기`:button.disabled?' 장착 완료':' 장착하기'));
    button.innerHTML=bolts?wheel(-1,bolts):button.disabled?wheel(rim):'<span>+</span>';
  });
  score(`${progress} / 8`);
  hint(job.wheels.some(w=>!w.bolts&&w.rim===null)?'새 바퀴를 골라 + 자리에 끼워요':'바퀴를 톡톡 눌러 볼트를 풀어요');
}

function fix(index,installOnly=false) {
  if (!repair(job,index,rim,installOnly)) return;
  sound(job.wheels[index].rim!==null?'ding':'pop');
  showWheels();
  if (job.phase==='wash') {
    stage.dataset.phase='wash';
    hint('흙이 묻은 곳을 문질러요');
    score('0 / 10');
    for (const patch of stage.querySelectorAll('[data-dirt]')) patch.disabled=false;
    $('.tools').innerHTML = `<div class="washing"><i></i><progress value="0" max="10" aria-label="세차"></progress><span>세차 중</span></div>`;
  }
}

function scrub(from,to) {
  const hit = wash(job,from,to);
  if (!hit.length) return;
  sound('water');
  for(const i of hit) {
    const patch=$(`[data-dirt="${i}"]`);
    patch.hidden=true;
    const {x,y}=job.mud[i];
    for(let j=0;j<6;j++) {
      const b=document.createElement('i');
      b.style.cssText=`left:${x/10+Math.sin(j*2)*5}%;top:${y/4.8+Math.cos(j*2)*8}%;width:${2+(j%4)}%;animation-delay:${j*.018}s`;
      b.onanimationend=()=>b.remove();
      $('.suds').append(b);
    }
  }
  const count=job.mud.filter(s=>s.clean).length;
  $('progress').value=count;
  score(`${count} / 10`);
  if (job.phase==='paint') {
    strokes.clear();
    stage.dataset.phase='paint';
    hint('색을 골라 차의 세 곳을 칠해요');
    score('0 / 3');
    $('.tools').innerHTML=`<div class="palette">${colors.map(([hex,name],i)=>`<button data-tint="${i}" aria-label="${name}" aria-pressed="${tint===i}" style="--tint:${hex}"></button>`).join('')}</div>
      <div class="decals">${decals.map((_,i)=>`<button aria-label="${['별','번개','하트'][i]} 스티커" data-sticker="${i}">${decal(i)}</button>`).join('')}</div>
      <button class="go" disabled>출발 ›</button>`;
    $('.car').insertAdjacentHTML('beforeend',sections.map((name,i)=>`<button data-zone="${i}" aria-label="${name} 칠하기" style="left:${[0,32.2,65][i]}%;width:${[32.2,32.8,35][i]}%"><span>${i+1}</span></button>`).join(''));
    sound('good');
  }
}

function colorZone(index) {
  if (!paint(job,index,tint)) return;
  $(`#zone${index}`).setAttribute('fill',colors[tint][0]);
  $(`[data-zone="${index}"] span`).hidden=true;
  sound('swoosh');
  const count=job.finish.filter(s=>s!==null).length;
  score(`${count} / 3`);
  if(count===3){
    $('.go').disabled=false;
    hint('스티커도 붙이고 출발해요!');
  }
}

function drive() {
  if (!depart(job)) return;
  strokes.clear();
  stage.dataset.phase='drive';
  completed |= 1<<job.model;
  try {localStorage.setItem(savedKey,String(completed));} catch {}
  $('.tools').innerHTML='';
  hint('부릉부릉!');
  sound('engine');
  celebrate(completed===7?'정비의 달인!':'정비 완료!');
  timer=setTimeout(()=>start((job.model+1)%3),1900);
}

function select(attr, value) {
  for(const b of stage.querySelectorAll(`[data-${attr}]`)) b.setAttribute('aria-pressed',String(Number(b.dataset[attr])===value));
}

stage.addEventListener('click',e=>{
  const button=e.target.closest('button');
  if (!button || button.disabled || drag || job.phase==='drive') return;
  const data=button.dataset;
  if ('model' in data && Number(data.model)!==job.model) {sound('engine');start(Number(data.model));}
  else if ('wheel' in data) fix(Number(data.wheel));
  else if ('rim' in data && e.detail===0) {rim=Number(data.rim);select('rim',rim);}
  else if ('tint' in data) { tint=Number(data.tint);select('tint',tint);sound('tap'); }
  else if ('sticker' in data) { $('.stuck').innerHTML=decal(Number(data.sticker));select('sticker',Number(data.sticker));sound('pop'); }
  else if ('zone' in data && e.detail===0) colorZone(Number(data.zone));
  else if ('dirt' in data && e.detail===0) {const spot=job.mud[Number(data.dirt)];scrub(spot,spot);}
  else if(button.matches('.go')) drive();
});

function position(e) {
  const r=$('.car').getBoundingClientRect();
  return {x:(e.clientX-r.left)*1000/r.width,y:(e.clientY-r.top)*480/r.height};
}
function trace(e) {
  const b=position(e);
  const a=strokes.get(e.pointerId) || b;
  strokes.set(e.pointerId,b);
  if (job.phase==='wash') scrub(a,b);
  else if(job.phase==='paint' && b.y>=0 && b.y<=480 && b.x>=0 && b.x<=1000) {
    if ((a.x<322 && b.x>=650) || (a.x>=650 && b.x<322)) colorZone(1);
    colorZone(b.x<322?0:b.x<650?1:2);
  }
}

stage.addEventListener('pointerdown', e=>{
  if (!isPrimaryPress(e) || drag) return;
  const item=e.target.closest('[data-rim]');
  if (item) {
    e.preventDefault();
    rim=Number(item.dataset.rim);
    select('rim',rim);
    sound('tap');
    drag={x:e.clientX,y:e.clientY,id:e.pointerId,item};
    capturePointer(item, e.pointerId);
  } else if(e.target.closest('.car') && ['wash','paint'].includes(job.phase)) {
    e.preventDefault();
    capturePointer($('.car'), e.pointerId);
    trace(e);
  }
});
window.addEventListener('pointermove',e=>{
  if(strokes.has(e.pointerId)) trace(e);
  if (drag?.id!==e.pointerId) return;
  const x=e.clientX-drag.x, y=e.clientY-drag.y;
  if (!drag.moving && Math.hypot(x,y)<8) return;
  drag.moving=true;
  drag.item.style.transform=`translate(${x}px,${y}px) scale(1.15)`;
});
function release(e) {
  strokes.delete(e.pointerId);
  if(drag?.id!==e.pointerId) return;
  drag.item.style.removeProperty('transform');
  const moving=drag.moving;
  drag=null;
  if (!moving || e.type!=='pointerup') return;
  const {x,y}=position(e);
  const i=x<500?0:1;
  if (Math.hypot(x-[224,768][i],y-355)<165 && job.wheels[i].bolts===0) fix(i,true);
  else {sound('oops');hint('볼트를 풀고 바퀴를 끼워요');}
}
window.addEventListener('pointerup', release);
window.addEventListener('pointercancel', release);
window.addEventListener('blur', () => {
  strokes.clear();
  if (drag) release({ pointerId: drag.id, type: 'pointercancel' });
});
onReset(()=>start(job.model));
start(0);
