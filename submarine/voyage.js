import { SPAN, nearest, clamp, seaAt } from './reef.js';

export function viewport(width,height) {
  const ratio = width/height;
  const h = Math.max(6.75/ratio, Math.min(11.4,Math.max(10,10/ratio)));
  return { w:h*ratio, h, unit:height/h };
}

export class Pilot {
  constructor() {
    this.x=-1.38; this.y=5; this.camera=0;
    this.vx=0; this.vy=0; this.face=1;
    this.goal=null;
  }
  move(x,y,guide=false) {
    this.goal={ x, y:clamp(y,1.46,8.03), guide };
  }
  sail(direction) {
    const base=nearest(seaAt(this.camera)*SPAN,this.camera);
    this.move(base+direction*(SPAN-1.38),5,true);
  }
  visit(target,guide=true) {
    const x=nearest(target.anchor,this.x);
    const side=x>=this.x?1:-1;
    const distance=target.radius+1.91;
    this.move(x-side*distance,clamp(target.y+.12,2.27,7.55),guide);
    this.goal.look=side;
  }
  step(dt, width) {
    const g=this.goal;
    const dx=g?g.x-this.x:0, dy=g?g.y-this.y:0;
    const dist=Math.hypot(dx,dy);
    const speed=Math.min(g?.guide ? 7.8 : 5.8,dist*4.35);
    const ease=1-Math.exp(-dt*11.6);
    this.vx+=((dist?dx/dist*speed:0)-this.vx)*ease;
    this.vy+=((dist?dy/dist*speed:0)-this.vy)*ease;
    this.x+=this.vx*dt; this.y+=this.vy*dt;
    if(Math.abs(this.vx)>.42) this.face=Math.sign(this.vx);
    const limit=Math.min(1.38,width*.135);
    const offset=clamp(this.x-this.camera,-limit,limit);
    this.camera+=(this.x-offset-this.camera)*(1-Math.exp(-dt*8));
    if(g && dist<.052 && Math.hypot(this.vx,this.vy)<.31) {
      this.x=g.x;this.y=g.y;this.vx=0;this.vy=0;this.goal=null;
      if(g.look)this.face=g.look;
      return true;
    }
    return false;
  }
}

export function chooseFriend(list,seen,pilot) {
  const undiscovered=list.filter(f=>!seen.has(f.id));
  const distance=f=>Math.hypot(nearest(f.x,pilot.x)-pilot.x,f.y-pilot.y);
  return (undiscovered.length?undiscovered:list).reduce((a,b)=>distance(a)<distance(b)?a:b);
}
