import { sin, cos, TAU, seeded } from './shapes.js';
import { nearest, clamp } from './reef.js';

function sparkle(c,x,y,r,color) {
  c.fillStyle=color;
  c.beginPath(); c.moveTo(x,y-r);
  c.quadraticCurveTo(x,y,x+r*.76,y);
  c.quadraticCurveTo(x,y,x,y+r);
  c.quadraticCurveTo(x,y,x-r*.76,y);
  c.quadraticCurveTo(x,y,x,y-r);
  c.fill();
}
function bubble(c,x,y,r){
  c.beginPath();c.arc(x,y,r,0,TAU);
  c.fillStyle='#b7fffb1c';c.fill();
  c.strokeStyle='#ccffff9c';c.lineWidth=1.25;c.stroke();
  c.beginPath();c.arc(x,y,r*.72,3.61,4.72);
  c.strokeStyle='white';c.lineWidth=r*.22;c.stroke();
  c.beginPath();c.arc(x+r*.33,y+r*.42,r*.12,0,TAU);c.fillStyle='white';c.fill();
}
function pulse(c,x,y,r,color,line=3) {
  c.beginPath();c.arc(x,y,r,0,TAU);c.lineWidth=line;c.strokeStyle=color;c.stroke();
}

export function effects(canvas) {
  const c=canvas.getContext('2d');
  const random=seeded(14155);
  const motes=Array.from({length:138},()=>({x:random(),y:random(),s:random(),p:TAU*random()}));
  let particles=[],nextBubble=0;
  function burst(x,y,type,n=1) {
    for(let i=0;i<n;i++){
      const a=i/n*TAU;
      const speed=.47+random()*1.42;
      const air=type==='air';
      const ring=type==='ping'||type==='tap';
      particles.push({x,y,type,life:0,size:.048+random()*.109,dx:ring?0:air?(random()-.5)*.5:cos(a)*speed,dy:ring?0:air?.57+random():sin(a)*speed+.76});
    }
    if(particles.length>95)particles.splice(0,particles.length-95);
  }
  function paint(t,dt,pilot,view,actors,focus) {
    const {w,h,unit}=view, width=w*unit,height=h*unit;
    const X=x=>(nearest(x,pilot.camera)-pilot.camera+w/2)*unit;
    const Y=y=>height-y*unit;
    const bx=X(pilot.x),by=Y(pilot.y),side=pilot.face;
    c.clearRect(0,0,width,height);
    // Headlight and small drifting plankton.
    c.save();
    c.translate(bx,by+.13*unit);c.scale(side,1);
    c.rotate(-pilot.vy*side*.049);
    c.translate(1.401*unit,0);
    const light=c.createLinearGradient(0,0,unit*4,0);
    light.addColorStop(0,'#ffffb73b');light.addColorStop(1,'#fffca000');
    c.fillStyle=light;
    c.beginPath();c.moveTo(0,-.085*unit);c.lineTo(unit*4,-unit*1.43);c.lineTo(unit*4,unit*1.43);c.lineTo(0,.085*unit);c.fill();
    c.restore();
    for(const p of motes) {
      const x=((p.x+sin(t*.51+p.p)*.015-pilot.camera*(.28+.46*p.s)/w)%1+1)%1*width;
      const y=(1-((p.y+t*(.007+.025*p.s))%1))*height;
      c.globalAlpha=.42+.26*sin(t*1.87+p.p);
      if(p.s>.914)bubble(c,x,y,unit*(p.s-.893)*1.13+1.4);
      else {c.fillStyle='#d3ffff';c.beginPath();c.arc(x,y,unit*(.008+p.s*.016),0,TAU);c.fill()}
    }
    c.globalAlpha=1;
    for(const a of actors){
      if(!a.model.root.visible)continue;
      const x=X(a.x),y=Y(a.y);
      if(a.id==='jelly'||a.id==='angler'){
        const bulb=a.model.bulb?.matrixWorld.elements;
        const ax=bulb?X(bulb[12]):x,ay=bulb?Y(bulb[13]):y;
        const r=unit*a.model.body.scale.x*(bulb?.714+.12*sin(4.1*t):1.49);
        const glow=c.createRadialGradient(ax,ay,0,ax,ay,r);
        glow.addColorStop(0,bulb?'#ffffbdbd':'#c994ff00');
        glow.addColorStop(.56,bulb?'#ffdf6741':'#6deeff45');
        glow.addColorStop(1,'#beffff00');
        c.fillStyle=glow;c.fillRect(ax-r,ay-r,r*2,r*2);
      }
      if(a.shell&&!a.found) {
        sparkle(c,x-unit*.475,y-unit*.584,(.129+.052*sin(t*4))*unit,'#fffd93');
        sparkle(c,x+unit*.376,y-unit*.789,(.088+.046*cos(t*5))*unit,'white');
      }
      if(a===focus) {
        const r=unit*(a.radius+.26+.09*sin(t*5));
        pulse(c,x,y,r,'#fff7afae',3);
        for(let i=0;i<4;i++)sparkle(c,x+cos(t*1.39+i*1.57)*r,y+sin(t*1.39+i*1.57)*r,.165*unit,'#ffec71');
      }
    }
    const speed=Math.hypot(pilot.vx,pilot.vy);
    if(t>=nextBubble) {
      nextBubble=t+.44/(1+speed*1.72);
      burst(pilot.x-1.712*side,pilot.y+sin(t*1.6)*.12-pilot.vy*.079,'air');
    }
    for(const p of particles){
      p.life+=dt;
      const f=p.life;
      p.x+=dt*p.dx;p.y+=dt*p.dy;
      const x=X(p.x),y=Y(p.y);
      c.globalAlpha=clamp((1-f)*2,0,1);
      if(p.type==='ping'||p.type==='tap'){
        pulse(c,x,y,unit*(.13+f*(p.type==='ping'?6:.64)),'#d5ffffb3');
      }else if(p.type==='air'){
        bubble(c,x,y,p.size*unit);
      }else {
        sparkle(c,x,y,p.size*unit*1.5,f<.51?'#fff296':'#fff');
      }
    }
    c.globalAlpha=1;
    particles=particles.filter(p=>p.life<1);
    if(pilot.goal && !pilot.goal.guide) {
      const x=X(pilot.goal.x),y=Y(pilot.goal.y);
      pulse(c,x,y,unit*(.205+.053*sin(t*6)),'#bfffffdb');
      sparkle(c,x,y,.102*unit,'white');
    }
  }
  return {paint,burst};
}
