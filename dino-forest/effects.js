import * as T from 'three';
import { KoreanNarrator } from '../narration.js';
import {group, oval, fuse, tau} from './forms.js';

export class ForestAudio {
  constructor(enabled) {
    this.voice=new KoreanNarrator();
    this.set(enabled);
  }
  set(on) {
    this.enabled=on;
    this.voice.setEnabled(on);
    if(this.gain)this.gain.gain.value=on?1:0;
  }
  unlock() {
    if(!this.enabled)return;
    try {
      if(!this.ctx){
        this.ctx=new (window.AudioContext||window.webkitAudioContext)();
        this.gain=this.ctx.createGain();
        this.gain.connect(this.ctx.destination);
        this.voice.connect(this.ctx);
      }
      if(this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
    }catch{ /* The game also works with sound unavailable. */ }
  }
  say(text) {
    if(!this.enabled || !this.ctx)return;
    this.voice.stop();
    this.voice.say(text);
  }
  stop() {
    this.voice.stop();
    if(this.ctx)this.ctx.suspend().catch(()=>{});
  }
  note(hz,end,seconds,volume,delay=0,type='sine') {
    if(!this.enabled||!this.ctx||document.hidden)return;
    const ctx=this.ctx, osc=ctx.createOscillator(), env=ctx.createGain(), t=ctx.currentTime+delay;
    osc.type=type;
    osc.frequency.setValueAtTime(hz,t);
    osc.frequency.exponentialRampToValueAtTime(end,t+seconds);
    env.gain.setValueAtTime(.001,t);
    env.gain.exponentialRampToValueAtTime(volume,t+.022);
    env.gain.exponentialRampToValueAtTime(.001,t+seconds);
    osc.connect(env).connect(this.gain);
    osc.start(t);
    osc.stop(t+seconds+.01);
  }
  play({kind,reward}){
    if(kind==='roar'){
      for(const hz of [119,124,242]){
        this.note(hz,hz*1.77,.27,.079,.02,'triangle');
        this.note(hz*1.77,hz*.8,.68,.105,.255,'triangle');
      }
    }
    if(kind==='jump')for(const t of [.83,1.66,2.49])this.note(175,47,.4,.225,t);
    if(kind==='feed')for(const t of [1,1.3,1.6])this.note(480,111,.146,.153,t,'triangle');
    if(kind==='splash')for(let i=0;i<19;i++)this.note(400+Math.random()*550,1631,.221,.046,i*.102);
    if(kind==='sing'||kind==='glow'||reward||kind==='walk'){
      const melody=kind==='sing'?[523,659,784,659,880,784,1047]:[523,659,784,1047];
      melody.forEach((f,i)=>this.note(f,f,.52,.098,.093+i*(kind==='sing'?.302:.137)));
    }
  }
}

function sticker(symbol,fill) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  const c=canvas.getContext('2d');
  c.font='bold 94px Arial,sans-serif';
  c.textAlign='center';
  c.textBaseline='middle';
  c.fillStyle=fill;
  c.strokeStyle='white';
  c.lineWidth=9;
  c.lineJoin='round';
  c.strokeText(symbol,64,67);
  c.fillText(symbol,64,67);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  return new T.SpriteMaterial({map,transparent:true,depthWrite:false,depthTest:false});
}

export function effects(scene){
  const pos=new T.Vector3(),end=new T.Vector3();
  const heart=sticker('♥','#ff466e'),star=sticker('★','#ffb42c'),note=sticker('♫','#9143bf');
  const food=group(scene);
  for(let i=0;i<5;i++) {
    const leaf=oval(food,i%2?'#82d832':'#43b633',(i-2)*.115,.123,0,.116,.328,.087);
    leaf.rotation.z=(2-i)*.43;
  }
  oval(food,'#fff0a9',0,-.117,0,.124,.174,.095);
  fuse(food);
  const pieces=Array.from({length:23},(_,i)=>{
    const sprite=new T.Sprite(heart);
    sprite.renderOrder=5;
    scene.add(sprite);
    return sprite;
  });
  const drops=Array.from({length:42},(_,i)=>oval(scene,i%2?'#32beff':'#bcf8ff',0,0,0,.07,.103,.073,8));
  const ring=new T.Mesh(new T.RingGeometry(.325,.427,36),
    new T.MeshBasicMaterial({color:'#fff8b0',transparent:true,depthWrite:false,side:T.DoubleSide}));
  ring.rotation.x=-Math.PI/2;
  scene.add(ring);
  return (game,actors)=>{
    const {action,progress:p,hero}=game;
    const goal=hero.path.at(-1);
    ring.visible=!!goal;
    if(goal){
      ring.position.set(goal.x,.045,goal.z);
      ring.scale.setScalar(1+.138*Math.sin(game.time*9));
    }
    for(const item of [food,...pieces,...drops])item.visible=false;
    if(!action)return;
    const {kind,friend,reward}=action;
    const rex=actors.get('rex'), other=actors.get(friend?.id)??rex;
    rex.mouth.getWorldPosition(pos);
    other.mouth.getWorldPosition(end);
    if(kind==='feed'&&p<.63) {
      const k=T.MathUtils.smoothstep(p,0,.39);
      food.visible=true;
      food.position.lerpVectors(pos,end,k);
      food.position.y+=Math.sin(k*Math.PI)*.72;
      food.position.z+=.24;
      food.rotation.z=Math.sin(k*tau)*.31;
      food.scale.setScalar(1.12*(1-T.MathUtils.smoothstep(p,.37,.63)));
    }
    if(kind==='splash') {
      drops.forEach((drop,i)=>{
        const u=(p-i*.014)/.4;
        if(u<0||u>1)return;
        drop.visible=true;
        drop.position.lerpVectors(end,pos,u);
        drop.position.y+=(1.27+.43*Math.sin(i))*4*u*(1-u)-u*.45;
        drop.position.z+=Math.cos(i*6.7)*u*.912;
        drop.position.x+=Math.sin(i*4)*u*.861;
      });
    }
    const count=reward?23:kind==='glow'?17:kind==='sing'?10:6;
    const start=kind==='feed'?.4:.04;
    for(let i=0;i<count;i++){
      const q=(p-start)/(1-start)*1.63-i/count;
      if(q<0||q>1)continue;
      const sprite=pieces[i];
      sprite.material=kind==='sing'?note:(kind==='roar'||kind==='glow'||reward&&i%2?star:heart);
      sprite.visible=true;
      const radius=reward?3.69:kind==='glow'?1.72:1.15;
      sprite.position.copy(other.root.position);
      if(reward)sprite.position.lerp(rex.root.position,.5);
      sprite.position.x+=Math.sin(i*2.49)*radius*(.42+q);
      sprite.position.y+=other.headY+.48+q*1.616+.352*Math.sin(i*5);
      sprite.position.z+=.32;
      sprite.scale.setScalar((.47+.21*Math.cos(i))*Math.sin(q*Math.PI));
    }
  };
}
