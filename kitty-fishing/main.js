import {Voyage,readLog,storageKey,lines,fish,places,clamp} from './voyage.js';
import {createScene} from './scene.js';
import {FishingAudio} from './audio.js';

const $ = id => document.getElementById(id);
const canvas=$('sea'), action=$('action'), shade=$('shade'), sound=$('sound');
const audio = new FishingAudio();
let saved;
try { saved=localStorage.getItem(storageKey); } catch {}
const game=new Voyage(readLog(saved));
const ui = {
  dock: ['출항하기','wheel'],
  travel: ['항해 중','wheel'],
  sail: ['낚시하기','float'],
  cast: ['기다려요','float'],
  bite: ['당겨요!','pull'],
  reel: ['영차!','pull'],
};
let view, lastTime, lastZone=0, lastPhase, dragging, opener, guidePlayed=false;
let visibleHint='';
const gesture=()=>audio.unlock();
document.addEventListener('pointerdown',gesture,true);
document.addEventListener('keydown',gesture,true);
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault(),{passive:false});
document.addEventListener('visibilitychange',()=>{
  lastTime=undefined;
  dragging=null;
  if(document.hidden) audio.pause();
  else if(audio.context) audio.unlock();
});
window.addEventListener('pagehide',()=>audio.pause());
window.addEventListener('pageshow',()=>{ if(audio.context) audio.unlock(); });
window.addEventListener('resize',()=>{
  dragging=null;
  view?.resize();
  if(view && !shade.hidden) view.draw(0);
});
function updateSound(){
  sound.querySelector('use').setAttribute('href',audio.enabled?'#volume':'#silent');
  sound.setAttribute('aria-pressed',String(audio.enabled));
  sound.setAttribute('aria-label',audio.enabled?'소리 끄기':'소리 켜기');
}
sound.onclick=()=>{
  audio.toggle();
  updateSound();
  if(audio.enabled) audio.notes([523,784]);
};

function updateLocation(){
  lastZone=game.zone;
  $('location').textContent=game.phase==='dock'?'항구':places[game.zone];
  $('map').setAttribute('aria-label','바다 지도 열기, 현재 '+$('location').textContent);
}
function showHint(text) {
  if(visibleHint===text) return;
  visibleHint=text;
  $('hint').textContent=text;
  $('hint').hidden=!text;
}
function celebrate(){
  const {id,length,first,newBest}=game.hooked;
  $('congrats').textContent=game.found===fish.length&&first?'도감 완성!':first?'새 친구를 만났어요!':newBest?'최고 기록!':'잡았다!';
  $('name').textContent=fish[id][0];
  $('length').textContent=length+' cm';
  $('confetti').replaceChildren();
  for(let i=0;i<55;i++){
    const piece=document.createElement('i');
    piece.style.left=Math.random()*100+'%';
    piece.style.background=['#ff6846','#ffbf0f','#fffed5','#46dbba','#f895c2'][i%5];
    piece.style.animationDelay=Math.random()*.98+'s';
    $('confetti').append(piece);
  }
  audio.notes([523,659,784,1047,1319],.146);
  audio.say(lines.caught[id]);
  try {localStorage.setItem(storageKey,JSON.stringify(game.log));} catch {}
}

function refresh(){
  const phase=game.phase, previous=lastPhase;
  lastPhase=phase;
  $('play').dataset.phase=phase;
  $('score').textContent=game.found+' / '+fish.length;
  $('map').hidden=!['dock','sail'].includes(phase);
  $('splash').hidden=phase!=='bite';
  $('prize').hidden=$('rays').hidden=phase!=='catch';
  $('control').hidden=phase==='catch';
  updateLocation();
  showHint('');
  if(ui[phase]){
    const [label,icon]=ui[phase];
    action.querySelector('span').textContent=label;
    action.querySelector('use').setAttribute('href','#'+icon);
    action.disabled=phase==='travel'||phase==='cast'||phase==='reel';
  }
  switch(phase){
    case 'dock':
      if(previous) audio.say(lines.port);
      break;
    case 'travel':
      audio.notes([392,523,784]);
      if(game.start.x===0) audio.say(lines.depart);
      break;
    case 'sail':
      if(previous==='travel' && game.start.x!==0) audio.say(lines.arrival[game.zone]);
      break;
    case 'cast':
      audio.prepare(game.hooked.id);
      audio.say(lines.cast);
      break;
    case 'bite':
      audio.notes([880,1175,880,1175],.105);
      audio.say(lines.bite);
      break;
    case 'reel':
      audio.splash();
      break;
    case 'catch': celebrate();break;
  }
}

function primary(sign=1){
  if(!shade.hidden || !view) return;
  if(game.phase==='dock') game.travel(0);
  else if(game.phase==='sail') game.cast(sign);
  else if(game.phase==='bite') game.pull();
  if(lastPhase!==game.phase) refresh();
}
action.onclick=()=>primary(game.phase==='sail'?game.direction:1);
$('cruise').onclick=()=>{ game.resume(); refresh(); };
$('repeat').onclick=()=>{ game.resume(); primary(game.direction); };

function steer(x,y){
  const p=view.target(x,y);
  game.steer(p.x,p.z);
}
canvas.addEventListener('pointerdown',event=>{
  if(!event.isPrimary||event.button!==0||!shade.hidden||!view) return;
  event.preventDefault();
  const {clientX:x,clientY:y,pointerId:id}=event;
  if(game.phase==='bite') {primary();return;}
  if(!['dock','sail'].includes(game.phase)) return;
  canvas.setPointerCapture(id);
  dragging={id,x,y,phase:game.phase,held:false};
});
canvas.addEventListener('pointermove',event=>{
  if(!dragging || event.pointerId!==dragging.id || game.phase!=='sail') return;
  const {clientX:x,clientY:y}=event;
  if(Math.hypot(x-dragging.x,y-dragging.y)>12) dragging.held=true;
  if(dragging.held) {
    dragging.current={x,y};
    steer(x,y);
  }
});
canvas.addEventListener('pointerup',event=>{
  if(!dragging||event.pointerId!==dragging.id) return;
  const {x,y,held,phase}=dragging;
  dragging=null;
  if(phase!==game.phase || held) return;
  if(phase==='dock') {primary();return;}
  const sign=view.hitSchool(x,y);
  if(sign) primary(sign);
  else steer(x,y);
});
for(const event of ['pointercancel','lostpointercapture']) canvas.addEventListener(event,()=>{dragging=null;});

function openPanel(which) {
  if(!view) return;
  dragging=null;
  opener=$(which);
  const chart=which==='map', contents=$('contents');
  contents.replaceChildren();
  contents.className=chart?'chart':'journal';
  $('title').textContent=chart?'어디로 갈까요?':'물고기 도감';
  $('detail').textContent=chart?'':(game.found===fish.length?'열두 친구를 모두 만났어요!':'그림을 눌러 보세요.');
  shade.hidden=false;
  $('play').inert=true;
  $('close').focus();
  audio.update(0,0);
  audio.say(chart?lines.chart:lines.book);
  if(chart){
    const go=id=>{
      closePanel();
      game.travel(id);
      refresh();
    };
    places.forEach((place,id)=>{
      const b=document.createElement('button');
      const count=game.log.slice(id*4,id*4+4).filter(r=>r.count).length;
      b.innerHTML='<img alt="" src="./island-'+id+'.webp">'+place+'<small>'+count+' / 4</small>';
      b.onclick=()=>go(id);
      if(game.phase==='sail' && game.zone===id) b.className='selected';
      contents.append(b);
    });
    if(game.phase==='sail'){
      const port=document.createElement('button');
      port.className='port';
      port.innerHTML='<svg><use href="#wheel"/></svg>항구로 돌아가기';
      port.onclick=()=>go(-1);
      contents.append(port);
    }
  } else {
    fish.forEach(([name],id)=>{
      const b=document.createElement('button');
      const {best,count}=game.log[id], location=places[Math.floor(id/4)];
      b.className=count?'':'unknown';
      b.innerHTML='<img alt="" src="./fish-'+id+'.webp">'+(count?name:'?');
      b.setAttribute('aria-label',count?name:location+'에서 만날 수 있는 물고기');
      b.onclick=()=>{
        contents.querySelector('.selected')?.classList.remove('selected');
        b.classList.add('selected');
        $('detail').textContent=count?location+' · '+name+' '+count+'마리 · 최대 '+best+' cm':location+'에서 만날 수 있어요!';
        if(count) audio.say(lines.caught[id]);else audio.notes([440,659]);
      };
      contents.append(b);
    });
  }
}
function closePanel(){
  shade.hidden=true;
  $('play').inert=false;
  audio.voice.stop();
  opener?.focus({preventScroll:true});
  if(game.phase==='bite') audio.say(lines.bite);
  lastTime=undefined;
}
$('book').onclick=()=>openPanel('book');
$('map').onclick=()=>openPanel('map');
$('close').onclick=closePanel;
shade.onclick=e=>{if(e.target===shade) closePanel();};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!shade.hidden) closePanel();
  if(e.code==='Space'&&!e.repeat&&document.activeElement===document.body) primary();
});

function frame(now){
  const dt=lastTime===undefined?0:clamp((now-lastTime)/1000,0,.15);
  lastTime=now;
  if(!document.hidden && shade.hidden){
    if(dragging?.current) steer(dragging.current.x,dragging.current.y);
    const elapsed=game.elapsed;
    game.tick(dt);
    if(game.phase!==lastPhase) refresh();
    else if(lastZone!==game.zone) {
      updateLocation();
      if(game.phase==='sail') audio.say(lines.arrival[game.zone]);
    }
    if(game.phase==='cast' && elapsed<.807 && game.elapsed>=.807) audio.splash();
    if(game.phase==='sail'){
      showHint(game.elapsed<7&&!game.speed?'물고기를 누르면 낚싯줄을 던져요':'');
      if(!guidePlayed && game.elapsed>2.25 && game.last<0) {
        guidePlayed=true;
        audio.say(lines.guide);
      }
    }
    const point=view.draw(dt);
    audio.update(game.speed,now*.001);
    if(game.phase==='bite') {
      $('splash').style.left=point.x+'px';
      $('splash').style.top=point.y+'px';
    }
    $('course').hidden=!game.target||game.phase!=='sail';
    if(!$('course').hidden){
      const c=view.screen({x:game.target.x,y:0,z:game.target.z});
      $('course').style.left=c.x+'px';
      $('course').style.top=c.y+'px';
    }
  }
  requestAnimationFrame(frame);
}

function failed(){
  $('loading').hidden=false;
  $('loading').className='error';
  $('loading').textContent='바다를 열 수 없어요. 홈으로 돌아가서 다시 시작해 주세요.';
  $('control').hidden=$('map').hidden=true;
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();failed();});
canvas.addEventListener('webglcontextrestored',()=>location.reload());
try{
  updateSound();
  view=createScene(canvas,game);
  refresh();
  frame(performance.now());
  $('loading').hidden=true;
}catch(error){failed();console.error(error);}

