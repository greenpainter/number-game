import * as T from 'three';
import {makeDino} from './dinosaurs.js';
import {forest,contactShadow} from './forest.js';
import {friends,lines} from './friends.js';
import {ForestGame} from './game.js';
import {ForestAudio,effects} from './effects.js';

const el=id=>document.getElementById(id);
const canvas=el('world'), book=el('book'), hint=el('hint');
const key='play.dino-forest.v1';
let saved;
try { saved=JSON.parse(localStorage.getItem(key)); } catch {}
const audio=new ForestAudio(saved?.sound!==false);
const game=new ForestGame(Array.isArray(saved?.met)?saved.met:[], (event,data)=>{
  if(event==='say')audio.say(data);
  if(event==='save')save();
  if(event==='effect')audio.play(data);
});

function save(){
  try { localStorage.setItem(key,JSON.stringify({sound:audio.enabled,met:[...game.met]})); } catch {}
}

const scene=new T.Scene();
const camera=new T.PerspectiveCamera(41,1,.09,80);
let renderer;
try {
  renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
} catch(error) {
  el('loading').textContent='3D 그래픽을 사용할 수 없어요. 다른 브라우저에서 열어 주세요.';
  throw error;
}
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=T.PCFSoftShadowMap;
const updateForest=forest(scene);
const updateEffects=effects(scene);
const players=[game.hero,...game.animals];
const actors=new Map(players.map((p,i)=>{
  const model=makeDino(scene,p.id,i*1.29);
  contactShadow(model.root,i?2.63:2.18);
  model.root.traverse(o=>{if(o.isMesh&&o.castShadow)o.userData.actor=p});
  return [p.id,model];
}));

const pointer=new T.Vector2(), ray=new T.Raycaster();
const floor=new T.Plane(new T.Vector3(0,1,0),0), target=new T.Vector3();
const center=new T.Vector3(), desired=new T.Vector3();
let pitch=.42, radius=10.8, wide=false, snap=true;
let density=1;
function resize(){
  camera.aspect=innerWidth/innerHeight;
  camera.fov=T.MathUtils.clamp(41/Math.pow(camera.aspect,.44),41,63);
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7,Math.sqrt(2350000/(innerWidth*innerHeight)))*density);
  renderer.setSize(innerWidth,innerHeight,false);
  snap=true;
}
resize();
window.addEventListener('resize',resize);
function frameCamera(dt) {
  const {hero,selected:f}=game;
  const aspect=camera.aspect, portrait=aspect<.86;
  const vertical=Math.tan(T.MathUtils.degToRad(camera.fov/2))*2;
  let height=wide?12.1:8.35, minWidth=wide?12.5:6.9, angle=wide?.81:.545;
  desired.set(hero.x,1.09,hero.z-.58);
  if(game.opening&&!wide){
    desired.set(portrait?.718:.18,1.14,.27);
    height=8.01; minWidth=7.65; angle=portrait?.59:.415;
  } else if(game.playing){
    const tall=f.id==='brachio';
    desired.set((hero.x+f.x)*.5,tall?1.36:1.005,(hero.z+f.z)*.5+.59);
    minWidth=7.89;
    height=(tall?6.85:5.74)*(innerHeight<490?1.1:1);
    angle=portrait?.412:.285;
    // Keep both faces and feet above the action buttons on a short screen.
    if(innerHeight<490)desired.y-=.32;
  } else if(game.action?.kind==='roar'){
    height=5.42; minWidth=4.6; angle=.309;
    desired.set(hero.x+.25,1.28,hero.z+.4);
  } else if(game.companion){
    const c=game.companion;
    desired.x+=T.MathUtils.clamp((c.x-hero.x)*.4,-1.67,1.67);
    desired.z+=T.MathUtils.clamp((c.z-hero.z)*.4,-1.55,1.55);
    minWidth=Math.max(minWidth,8.4);
  }
  const follow=snap?1:1-Math.exp(-dt*(game.playing?4.42:6.51));
  center.lerp(desired,follow);
  pitch+=(angle-pitch)*follow;
  radius+=(Math.max(height,minWidth/aspect)/vertical-radius)*follow;
  camera.position.copy(center);
  camera.position.y+=Math.sin(pitch)*radius;
  camera.position.z+=Math.cos(pitch)*radius;
  camera.lookAt(center);
  camera.updateMatrixWorld();
  updateForest(game.time,snap?1:dt,center,camera);
  snap=false;
}

function animate(dt) {
  const {selected,action,time:t,progress:p}=game;
  for(const who of players){
    const model=actors.get(who.id);
    const hero=who===game.hero;
    model.root.position.set(who.x,0,who.z);
    model.root.rotation.y=who.angle;
    if(hero)model.crown.visible=game.complete;
    const pose={};
    if(game.playing&&(who===selected||hero)){
      pose.look=hero?Math.sign(selected.x-who.x)*.13:Math.sign(game.hero.x-who.x)*.14;
      if(selected.id==='brachio')pose.tilt=hero?-.32:.39;
    }
    if(action) {
      const kind=action.kind, wave=Math.sin(p*Math.PI);
      if(kind==='roar'){
        const q=hero?p:p-.29;
        pose.call=q>0&&q<.61?Math.sin(q/.61*Math.PI):0;
        pose.play=hero?wave:0;
      } else if(hero||who===action.friend) {
        pose.play=wave;
        if(kind==='jump'){
          const a=Math.max(0,(p-(hero?.08:0))*3.84);
          pose.jump=Math.sin((a%1)*Math.PI)*wave*.936;
        }
        if(kind==='glow')pose.glow=wave;
        if(kind==='feed'&&!hero)pose.chew=T.MathUtils.smoothstep(p,.21,.38)*(1-T.MathUtils.smoothstep(p,.67,.85));
        if(kind==='splash'&&!hero)pose.call=wave*.6;
        if(kind==='sing')pose.call=(.55+.388*Math.sin(22*t))*wave;
        if(kind==='walk')pose.call=wave*.49;
      }
    }
    model.animate(t,dt,who.speed,pose);
  }
  updateEffects(game,actors);
}

function updatePage() {
  for(const item of el('pages').children) {
    const met=game.met.has(item.dataset.id);
    item.classList.toggle('met',met);
    item.setAttribute('aria-label',item.querySelector('span').textContent+(met?' 친구':' 만나러 가기'));
  }
  book.querySelector('p').textContent=game.complete?'꽃 왕관을 받았어! 또 만나고 싶은 친구를 골라 봐.':'공룡을 누르면 만나러 가요.';
}
let lastPanel='';
function hud(){
  const current=[game.opening,game.playing,game.selected?.id,game.companion?.id,game.met.size,game.action?.kind,audio.enabled,wide].join('-');
  if(current===lastPanel)return;
  lastPanel=current;
  el('sound').setAttribute('aria-pressed',String(audio.enabled));
  el('zoom').setAttribute('aria-pressed',String(wide));
  el('zoom').hidden=!!game.selected;
  el('count').textContent=game.met.size+'/'+friends.length;
  el('play').hidden=!game.playing;
  el('part').hidden=!game.companion;
  el('roar').hidden=!!game.selected || !!game.companion;
  hint.hidden=!game.opening;
  if(game.companion) el('part').querySelector('img').src='./'+game.companion.id+'.webp';
  if(game.playing) {
    el('name').textContent=(game.met.has(game.info.id)?'♥ ':'')+game.info.name;
    el('trick').querySelector('span').textContent=game.info.trick;
  }
}

function visit(id){
  game.visit(id);
  hud();
}
for(const f of friends){
  const btn=document.createElement('button');
  btn.style.background=f.color;
  btn.dataset.id=f.id;
  btn.innerHTML='<img src="./'+f.id+'.webp" alt=""><span>'+f.name+'</span><b aria-hidden="true">♥</b>';
  btn.onclick=()=>{book.close();visit(f.id)};
  el('pages').append(btn);
}
el('album').onclick=()=>{
  updatePage();
  book.showModal();
  audio.say(lines.book);
};
book.querySelector('button').onclick=()=>book.close();
book.addEventListener('close',()=>{if(!game.selected)audio.voice.stop()});
el('sound').onclick=()=>{
  audio.set(!audio.enabled);
  if(audio.enabled){ audio.unlock();audio.say(lines.intro) }
  save();
  hud();
};
el('zoom').onclick=()=>{wide=!wide;hud()};
el('roar').onclick=()=>{game.roar();hud()};
el('leave').onclick=()=>{game.leave();audio.say(lines.bye);hud()};
el('part').onclick=()=>{game.release();audio.say(lines.bye);hud()};
for(const id of ['feed','trick','walk'])el(id).onclick=()=>{game.interact(id);hud()};
function aim(e){
  pointer.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);
  ray.setFromCamera(pointer,camera);
}
function pick(){
  const hits=ray.intersectObjects([...actors.values()].map(m=>m.root),true);
  for(const hit of hits){
    if(!hit.object.userData.actor)continue;
    let obj=hit.object;
    while(obj&&obj.visible)obj=obj.parent;
    if(!obj)return hit.object.userData.actor;
  }
}
function move(e) {
  aim(e);
  if(ray.ray.intersectPlane(floor,target))game.walk(target);
}
let touch=null;
const keys=new Set();
document.addEventListener('pointerdown',()=>audio.unlock(),true);
canvas.addEventListener('pointerdown',e=>{
  if(touch || e.button!==0 || !e.isPrimary)return;
  canvas.setPointerCapture(e.pointerId);
  aim(e);
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,actor:pick(),drag:false};
});
canvas.addEventListener('pointermove',e=>{
  if(touch?.id!==e.pointerId)return;
  if(!touch.drag && Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<11)return;
  touch.drag=true;
  touch.point={clientX:e.clientX,clientY:e.clientY};
});
canvas.addEventListener('pointerup',e=>{
  if(touch?.id!==e.pointerId)return;
  const {actor,drag}=touch;
  touch=null;
  if(actor&&!drag) {
    if(game.playing && (game.selected===actor||actor===game.hero))game.interact('trick');
    else if(actor===game.hero)game.roar();
    else visit(actor.id);
  } else {
    if(game.opening)audio.say(lines.intro);
    else if(game.selected)audio.voice.stop();
    move(e);
  }
  hud();
});
canvas.addEventListener('lostpointercapture',()=>touch=null);
canvas.addEventListener('contextmenu',e=>e.preventDefault());
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.altKey||e.metaKey||book.open)return;
  audio.unlock();
  if(e.code==='Escape'){game.leave();game.release();audio.voice.stop();hud();return}
  if(!/^(Arrow(Left|Right|Up|Down)|Key[WASD])$/.test(e.code))return;
  e.preventDefault();
  keys.add(e.code);
});
window.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>{keys.clear();touch=null});
window.addEventListener('pagehide',()=>audio.stop());
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){audio.stop();keys.clear();touch=null}
  else if(audio.ctx)audio.unlock();
});
const down=(a,b)=>Number(keys.has(a)||keys.has(b));
let last=performance.now(), frameCount=0, elapsed=0;
function frame(now) {
  const delta=(now-last)/1000;
  last=now;
  if(!book.open && !document.hidden){
    const dx=down('ArrowRight','KeyD')-down('ArrowLeft','KeyA');
    const dz=down('ArrowDown','KeyS')-down('ArrowUp','KeyW');
    if(touch?.drag)move(touch.point);
    let dt=Math.min(.24,Math.max(0,delta));
    // Bound each simulation step even when a device drops several frames.
    while(dt>0){
      const step=Math.min(dt,1/40);
      if(dx||dz)game.steer(dx,dz,step);
      game.step(step);
      dt-=step;
    }
    animate(Math.min(delta,.24));
    frameCamera(Math.min(delta,.24));
    hud();
    renderer.render(scene,camera);
    if(frameCount++>3)elapsed+=delta;
    if(frameCount===32 && elapsed>1.08 && density===1){
      density=.78;
      resize();
    }
    if(!el('loading').hidden)el('loading').hidden=true;
  }
  requestAnimationFrame(frame);
}
frame(last);
