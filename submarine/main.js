import * as T from 'three';
import { makeBoat } from './boat.js';
import { animal, sizes } from './animals.js';
import { createWater } from './water.js';
import { buildScenery } from './scenery.js';
import { friends, shells, seas, prompts, readLog, nearest, seaAt, clamp, SPAN } from './reef.js';
import { Pilot, chooseFriend, viewport } from './voyage.js';
import { effects } from './effects.js';
import { Sounds } from './sound.js';

const $=s=>document.querySelector(s);
const canvas=$('#sea'), overlay=$('#bubbles'), album=$('dialog'), hint=$('#hint');
const storage='playbook.submarine.v1';
let saved;
try { saved=localStorage.getItem(storage) } catch {}
const log=readLog(saved);
const sound=new Sounds(log.sound);
const pilot=new Pilot();
const count=list=>list.filter(f=>log.seen.has(f.id)).length;
const save=()=>{
  try { localStorage.setItem(storage,JSON.stringify({sound:log.sound,seen:[...log.seen]})) } catch {}
};
const reach={whale:2.48,dolphin:1.81,turtle:1.46,ray:1.57,crab:1.12,clown:1.11,
  tang:.984,jelly:1.04,squid:1.12,octopus:1.08,puffer:1.15,angler:1.105};
let time=0, ready=false, paused=false, view, pointer, focus, focusUntil=0;
let hintUntil=0, journey, visitor, lastSea=0, first=true, lastFrame=0, nextHint=15;

function caption(text,seconds=3,high=false) {
  hintUntil=time+seconds;
  hint.classList.toggle('high',high);
  hint.textContent=text;
  hint.hidden=false;
}
function updateHUD() {
  const total=count(friends)+'/'+friends.length;
  $('#count').textContent=total;
  $('#book').setAttribute('aria-label','바다 도감 열기, 만난 친구 '+count(friends)+'마리');
  $('#album-title span').textContent=total;
  $('#pearls b').textContent=count(shells)+'/'+shells.length;
  $('#sound').setAttribute('aria-pressed',log.sound);
  $('#sound').setAttribute('aria-label',log.sound?'소리 끄기':'소리 켜기');
  for(const button of document.querySelectorAll('[data-friend]')){
    const known=log.seen.has(button.dataset.friend);
    button.className=known?'known':'missing';
    button.setAttribute('aria-label',button.textContent+(known?' 다시 만나기':' 찾으러 가기'));
  }
}
function start(){
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'low-power'});
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-7,7,10,0,.1,60);
  const water=createWater(scene), scenery=buildScenery(scene), boat=makeBoat(), fx=effects(overlay);
  scene.add(boat.root);
  boat.badge.visible=count(shells)===shells.length;
  const actors=[...friends,...shells].map((f,i)=>{
    const model=animal(f.id);
    const scale=sizes[f.id]||1, shell=i>=friends.length;
    model.root.scale.set(scale*f.direction,scale,scale);
    scene.add(model.root);
    return {...f,model,shell,base:f,found:log.seen.has(f.id),phase:i*2.15,
      radius:reach[f.id]||.877,touched:-10,drift:1,close:0};
  });

  function resize(){
    const {clientWidth:w,clientHeight:h}=canvas;
    if(!w||!h)return;
    pointer=null;
    view=viewport(w,h);
    const ratio=Math.min(window.devicePixelRatio||1,2,Math.sqrt(1900000/(w*h)));
    renderer.setSize(Math.round(w*ratio),Math.round(h*ratio),false);
    overlay.width=Math.round(w*ratio);overlay.height=Math.round(h*ratio);
    overlay.getContext('2d').setTransform(overlay.width/w,0,0,overlay.height/h,0,0);
    camera.left=-view.w/2;camera.right=view.w/2;camera.top=view.h;
    camera.updateProjectionMatrix();
  }

  function swim(a,dt){
    const {base,model,shell,id,phase}=a;
    const elapsed=time-a.touched;
    const play=elapsed<1.62?Math.sin(Math.PI*elapsed/1.62):0;
    const floor=shell||id==='crab';
    const t=time+phase;
    const portrait=clamp((12.3-view.w)/3.6,0,1);
    const drift=(id==='whale'?1.018:id==='turtle'?.85:.642)*(1-.38*portrait);
    const center=base.x-SPAN*base.sea;
    const shift=shell?0:portrait*(clamp(center,-2.61,2.62)-center);
    const rise=portrait*(base.y>6.75?(id==='tang'?.98:1.16):id==='whale'?.5:0);
    const pitch=id==='dolphin'?.5:id==='ray'?.29:.128;
    const greeting=visitor===a && elapsed<2.64;
    a.close+=((greeting?1:0)-a.close)*(1-Math.exp(-dt*4.16));
    a.anchor=base.x+shift;
    // Ease a swimming friend into a steady position as the boat draws alongside.
    a.drift+=((focus===a||elapsed<3 ? .11 : 1)-a.drift)*(1-Math.exp(-dt*3.5));
    a.x=nearest(a.anchor,pilot.camera)+(shell?0:a.drift*drift*Math.sin(.64*time+phase));
    a.y=base.y+rise+(floor?0:.283*Math.sin(t*1.31));
    if(!shell){
      if(id==='crab')a.x+=play*.404*Math.sin(elapsed*9);
      else if(id==='squid')a.y+=play*1.32;
      else if(id==='dolphin')a.y+=play*1.031;
      else a.y+=play*.318;
      a.y+=clamp(4.96-a.y,-.88,1.14)*a.close;
    }
    model.root.visible=Math.abs(a.x-pilot.camera)<view.w/2+a.radius+.5;
    if(!model.root.visible)return;
    model.root.position.set(a.x,a.y,shell?2.31:3.21+a.close*.72);
    model.body.rotation.z=floor?0:.083*Math.cos(t*1.26)+pitch*Math.sin(elapsed*5.05)*play;
    const sideView=['clown','tang','puffer','angler','whale','dolphin','turtle'].includes(id);
    model.body.rotation.y=shell?0:.089*Math.sin(t*1.5)-(sideView?.073+.141*a.close:0);
    const zoom=id==='whale'?.087:id==='dolphin'||id==='ray'?.148:.274;
    model.body.scale.setScalar(1+zoom*a.close+play*.05);
    model.animate(t,play,a.found);
  }

  function stopGuide(){
    journey=focus=visitor=null;
    hint.hidden=true;
    nextHint=time+14;
  }
  function travel(direction){
    stopGuide();
    pilot.sail(direction);
    journey={sea:seaAt(pilot.goal.x)};
    sound.play('splash');
  }
  function find(a){
    stopGuide();
    pilot.visit(a);
    journey={friend:a}; focus=a;focusUntil=time+15;
    fx.burst(pilot.x,pilot.y,'ping');
    sound.play('ping');
    if(!a.found) sound.say(prompts.ping);
  }
  function approach(a){
    stopGuide();
    const fresh=!a.found;
    log.seen.add(a.id);
    a.found=true;a.touched=time;
    if(!a.shell)visitor=a;
    pilot.visit(a,false);
    const win=fresh&&(a.shell?count(shells)===shells.length:count(friends)===friends.length);
    boat.badge.visible=count(shells)===shells.length;
    sound.play(win?'win':a.shell?'pearl':'hello');
    if(a.shell) {
      caption(win?'진주를 다 모았어요! 잠수함에 별이 생겼어요.':'반짝반짝 진주!  '+count(shells)+' / 3');
      sound.say(win?prompts.pearls:prompts.found);
    } else {
      caption(win?'바다 친구를 모두 만났어요!':a.name+(fresh?'  ✓':''),win?4:2.35,a.y<4.31);
      sound.say(a.line);
      if(win)sound.voice.say(prompts.complete);
    }
    fx.burst(a.x,a.y,'star',win?29:11);
    if(win)fx.burst(pilot.x,pilot.y,'star',22);
    if(fresh){updateHUD();save()}
  }
  function arrive(){
    if(!journey)return;
    if(journey.friend) {
      const a=journey.friend;
      if(a.found) approach(a);
      else {
        focusUntil=time+9;
        caption('반짝이는 '+a.name+'! 톡 눌러요.',3,a.y<4.31);
        if(a.x!==pilot.x)pilot.face=Math.sign(nearest(a.x,pilot.x)-pilot.x);
      }
    } else {
      sound.say(seas[journey.sea].line);
    }
    journey=null;
  }

  // All pointer positions stay in CSS pixels, independent of Retina resolution.
  const point=(x,y)=>({x:pilot.camera+x/view.unit-view.w/2,y:view.h-y/view.unit});
  const picker=new T.Raycaster();
  function target(x,y){
    const world=point(x,y);
    picker.setFromCamera(new T.Vector2(x/canvas.clientWidth*2-1,1-y/canvas.clientHeight*2),camera);
    const hit=object=>picker.intersectObject(object,true).length>0;
    if(hit(boat.root))return boat;
    let best,score=Infinity;
    for(const a of actors){
      if(!a.model.root.visible)continue;
      const dx=world.x-a.x,dy=world.y-a.y;
      const pad=Math.max(.15,14/view.unit);
      const r=a.radius*a.model.body.scale.x;
      const d=Math.hypot(dx/(r+pad),dy/(Math.min(1.08,a.radius)*a.model.body.scale.y+pad));
      if(d>1.55)continue;
      if(hit(a.model.root))return a;
      if(d<1&&d<score){best=a;score=d}
    }
    return best;
  }

  function movePointer(){
    const pos=point(pointer.x,pointer.y);
    pilot.move(pos.x,pos.y);
  }
  function down(e){
    if(pointer||!e.isPrimary||e.button!==0||!ready||album.open)return;
    const {clientX:x,clientY:y}=e;
    canvas.setPointerCapture(e.pointerId);
    const obj=target(x,y);
    pointer={id:e.pointerId,x,y,x0:x,y0:y,started:time,obj,drag:false};
    stopGuide();
    pilot.goal=null;
    if(!obj){
      movePointer();
      fx.burst(pilot.goal.x,pilot.goal.y,'tap');
      sound.play('splash');
      if(first)sound.say(prompts.hello);
    }
    first=false;
  }
  function drag(e){
    if(!pointer||pointer.id!==e.pointerId)return;
    pointer.x=e.clientX;pointer.y=e.clientY;
    if(Math.hypot(pointer.x-pointer.x0,pointer.y-pointer.y0)>12)pointer.drag=true;
    if(pointer.drag)movePointer();
  }
  function release(e){
    if(!pointer||pointer.id!==e.pointerId)return;
    const {obj,drag}=pointer;
    pointer=null;
    if(!obj||drag)return;
    if(obj===boat)find(chooseFriend(actors,log.seen,pilot));
    else approach(obj);
  }
  function cancel(e){
    if(pointer&&(!e||e.pointerId===pointer.id)){pointer=null;pilot.goal=null;stopGuide()}
  }
  canvas.addEventListener('pointerdown',down);
  canvas.addEventListener('pointermove',drag);
  canvas.addEventListener('pointerup',release);
  canvas.addEventListener('pointercancel',cancel);
  canvas.addEventListener('lostpointercapture',cancel);
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  window.addEventListener('blur',()=>cancel());
  window.addEventListener('pointerdown',()=>sound.unlock(),true);
  window.addEventListener('pointerup',()=>sound.unlock(),true);
  $('#prev').onclick=()=>travel(-1);
  $('#next').onclick=()=>travel(1);
  $('#sound').onclick=()=>{
    log.sound=!log.sound;sound.enable(log.sound);updateHUD();save();
    if(log.sound)sound.play('hello');
  };
  function closeBook(){
    album.close();
    sound.voice.stop();
    lastFrame=performance.now();
    nextHint=time+12;
  }
  $('#book').onclick=()=>{
    cancel();updateHUD();
    album.showModal();
    sound.say(prompts.book);
  };
  $('#close').onclick=closeBook;
  album.addEventListener('cancel',e=>{e.preventDefault();closeBook()});
  album.onclick=e=>{if(e.target===album)closeBook()};
  seas.forEach((sea,i)=>{
    const row=document.createElement('div');
    row.className='region';
    for(const a of [actors[friends.length+i],...actors.filter(a=>a.sea===i&&!a.shell)]){
      const btn=document.createElement('button');
      const img=document.createElement('img');
      img.src='./stickers/'+(a.shell?'shell0':a.id)+'.webp';
      img.alt='';
      btn.dataset.friend=a.id;
      btn.append(img,a.shell?sea.name:a.name);
      btn.onclick=()=>{closeBook();find(a)};
      row.append(btn);
    }
    $('#pages').append(row);
  });

  function render(now) {
    const dt=clamp((now-lastFrame)/1000,0,.075);
    lastFrame=now;
    if(paused||document.hidden||album.open)return;
    time+=dt;
    if(pointer&&(pointer.drag||(!pointer.obj&&time-pointer.started>.22)))movePointer();
    if(pilot.step(dt,view.w))arrive();
    if(time>focusUntil)focus=null;
    if(visitor&&time-visitor.touched>3.21)visitor=null;
    const buddy=focus||visitor;
    if(buddy&&!journey){
      const visible=nearest(buddy.x,pilot.x);
      const mid=(visible+pilot.x)*.5;
      pilot.camera+=(mid-pilot.camera)*(1-Math.exp(-dt*5));
    }
    if(time>hintUntil)hint.hidden=true;
    if(time>nextHint&&!pilot.goal&&!pointer&&!focus) {
      caption('잠수함을 누르면 친구를 찾아요!',4);
      nextHint=time+48;
    }
    const area=seaAt(pilot.camera);
    if(area!==lastSea){
      lastSea=area;$('#place strong').textContent=seas[area].name;
      document.querySelectorAll('#place i').forEach((dot,i)=>dot.classList.toggle('current',i===area));
      if(!journey&&!sound.voice.current)sound.say(seas[area].line);
    }
    camera.position.set(pilot.camera,0,20);
    boat.root.position.set(pilot.x,pilot.y,5.4);
    boat.update(time,dt,Math.hypot(pilot.vx,pilot.vy),pilot.face,pilot.vy*pilot.face*.052);
    water(time,pilot.camera,view.w,view.h);
    scenery(time,pilot.camera,view.w);
    for(const a of actors)swim(a,dt);
    renderer.render(scene,camera);
    fx.paint(time,dt,pilot,view,actors,focus);
  }
  function suspend(){
    cancel();sound.voice.stop();
    sound.context?.suspend().catch(()=>{});
  }
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden)suspend();
    else { resize();lastFrame=performance.now() }
  });
  window.addEventListener('pagehide',suspend);
  window.addEventListener('resize',resize);
  canvas.addEventListener('webglcontextlost',()=>{paused=true;cancel();caption('잠수함을 다시 준비하고 있어요.')});
  canvas.addEventListener('webglcontextrestored',()=>{paused=false;resize();hint.hidden=true});
  resize();
  updateHUD();
  $('#place i').classList.add('current');
  caption('가고 싶은 곳을 톡 눌러요!',5.7);
  lastFrame=performance.now();render(lastFrame);
  $('#start').remove();
  ready=true;
  renderer.setAnimationLoop(render);
}

try { start() } catch(error) {
  console.error(error);
  $('#start').innerHTML='잠수함을 준비하지 못했어요.<a href="./">다시 열기</a><a href="../">홈으로</a>';
}
