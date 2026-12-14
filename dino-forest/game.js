import {friends,lines} from './friends.js';
import {spawn,approach,route,distance,heading,nearest,clear} from './paths.js';

const actor = ({x,z,id}) => ({id,x,z,speed:0,angle:x>0?-.97:.86,path:[]});
const turn = (a,b,dt) => a + Math.atan2(Math.sin(b-a),Math.cos(b-a))*(1-Math.exp(-10*dt));

function travel(who,dt,speed) {
  const start={x:who.x,z:who.z};
  let left=speed*dt;
  while(left>0 && who.path.length) {
    const target=who.path[0], d=distance(who,target);
    if(d<=left){
      who.x=target.x;
      who.z=target.z;
      who.path.shift();
      left-=d;
    } else {
      who.x+=(target.x-who.x)*left/d;
      who.z+=(target.z-who.z)*left/d;
      break;
    }
  }
  who.speed=distance(start,who)/dt;
  if (who.speed>.01)who.angle=turn(who.angle,heading(start,who),dt);
}

export class ForestGame {
  constructor(met=[], emit=()=>{}) {
    this.hero=actor({...spawn,id:'rex'});
    this.animals=friends.map(actor);
    this.met=new Set(friends.filter(f=>met.includes(f.id)).map(f=>f.id));
    this.emit=emit;
    this.selected=null;
    this.companion=null;
    this.opening=true;
    this.time=0;
    this.action=null;
    this.playing=false;
    this.repath=0;
  }
  get complete(){return this.met.size===friends.length}
  get info(){return friends.find(f=>f.id===this.selected?.id)}
  get progress(){return this.action?Math.min(1,(this.time-this.action.start)/this.action.duration):0}

  release() {
    if(this.companion) {
      const home=friends.find(f=>f.id===this.companion.id);
      this.companion.path=route(this.companion,home);
      this.companion=null;
    }
  }

  leave(){
    this.selected=null;
    this.playing=false;
    this.action=null;
    this.hero.path=[];
  }

  walk(point) {
    this.opening=false;
    this.leave();
    let goal=nearest(point);
    for(const friend of this.animals) {
      if(friend===this.companion || distance(goal,friend)>1.78)continue;
      const angle=heading(friend,goal);
      goal=nearest({x:friend.x+Math.sin(angle)*1.78,z:friend.z+Math.cos(angle)*1.78});
    }
    this.hero.path=route(this.hero,goal);
  }

  steer(dx,dz,dt) {
    this.opening=false;
    this.leave();
    const p=this.hero, step=dt*4.5/Math.hypot(dx,dz);
    const next=nearest({x:p.x+dx*step,z:p.z+dz*step});
    if(clear(p,next))p.path=[next];
  }

  visit(id) {
    const friend=this.animals.find(f=>f.id===id);
    if(!friend)return;
    this.leave();
    if(friend===this.companion)this.companion=null;
    this.release();
    this.opening=false;
    this.selected=friend;
    friend.path=[];
    this.hero.path=route(this.hero,approach(friend));
    this.emit('say',this.info.greeting);
  }

  interact(type) {
    if(!this.playing || !['feed','trick','walk'].includes(type))return;
    const friend=this.selected, info=this.info;
    const first=!this.met.has(friend.id);
    if(first){
      this.met.add(friend.id);
      this.emit('save');
    }
    const reward=first && this.complete;
    this.emit('say',reward?lines.crown:type==='feed'?lines.feed:type==='walk'?lines.walk:info.invitation);
    if(type==='walk') {
      this.companion=friend;
      this.repath=0;
      this.leave();
    }
    this.action={kind:type==='trick'?info.effect:type,friend,start:this.time,duration:3.18,reward};
    this.emit('effect',this.action);
  }

  roar() {
    if(this.playing)return;
    this.leave();
    this.opening=false;
    this.action={kind:'roar',start:this.time,duration:2.34};
    this.emit('say',lines.roar);
    this.emit('effect',this.action);
  }

  step(dt) {
    if(dt<=0)return;
    this.time+=dt;
    if(this.progress===1)this.action=null;
    const hero=this.hero;
    travel(hero,dt,5.35);
    if(this.selected && !hero.path.length) {
      this.playing=true;
      const sign=this.selected.x>hero.x?1:-1;
      hero.angle=turn(hero.angle,sign*1.08,dt);
      this.selected.angle=turn(this.selected.angle,-sign*1.024,dt);
    } else if(this.action?.kind==='roar')hero.angle=turn(hero.angle,.47,dt);

    for(const [i,f] of this.animals.entries()) {
      if(this.companion===f && this.time>=this.repath){
        this.repath=this.time+.21;
        const d=distance(f,hero);
        if(d>3.55){
          const path=route(f,hero);
          let cut=3.15;
          while(path.length) {
            const last=path.at(-1), p=path.at(-2)??f, length=distance(p,last);
            if(length<=cut){cut-=length;path.pop();continue}
            path[path.length-1]={x:last.x+(p.x-last.x)*cut/length,z:last.z+(p.z-last.z)*cut/length};
            break;
          }
          f.path=path;
        }else f.path=[];
      }
      travel(f,dt,this.companion===f?5.1:3.25);
      if(!f.speed && (!this.playing||this.selected!==f)) {
        const angle=distance(f,hero)<5.3 ? heading(f,hero) : (friends[i].x>0?-.96:.96);
        f.angle=turn(f.angle,angle,dt*.36);
      }
    }
  }
}
