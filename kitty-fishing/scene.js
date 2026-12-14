import * as T from 'three';
import {v, group, pi} from './forms.js';
import {world} from './islands.js';
import {makeBoat} from './captain.js';
import {makeWater, makeTackle} from './water.js';
import {makeFish} from './fish.js';
import {clamp} from './voyage.js';

function schools(scene) {
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#03516c';
  ctx.beginPath();
  ctx.moveTo(249,64);
  ctx.bezierCurveTo(229,28,168,13,119,26);
  ctx.quadraticCurveTo(92,1,81,7);
  ctx.lineTo(89,28);
  ctx.quadraticCurveTo(61,34,46,51);
  ctx.quadraticCurveTo(23,32,8,27);
  ctx.quadraticCurveTo(23,64,8,101);
  ctx.quadraticCurveTo(23,96,46,77);
  ctx.quadraticCurveTo(61,94,89,100);
  ctx.lineTo(81,121);
  ctx.quadraticCurveTo(92,127,119,102);
  ctx.bezierCurveTo(168,115,229,100,249,64);
  ctx.fill();
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(1.025,.753);
  geo.rotateX(-pi/2);
  const groups=[-1,1].map(sign=>{
    const anchor=group(scene);
    const fish=Array.from({length:3},(_,i)=>{
      const m=new T.Mesh(geo,new T.MeshBasicMaterial({map, transparent:true, depthWrite:false}));
      m.scale.setScalar([1,.67,.54][i]);
      anchor.add(m);
      return m;
    });
    return {anchor,fish,sign};
  });
  return groups;
}

function sparkles(scene) {
  const shape=new T.Shape();
  shape.moveTo(0,1);
  for(let i=1;i<=8;i++){
    const r=i%2?.245:1;
    shape.lineTo(Math.sin(i*pi/4)*r*.734,Math.cos(i*pi/4)*r);
  }
  const stars = new T.InstancedMesh(new T.ShapeGeometry(shape),new T.MeshBasicMaterial({color:'#fffddb',side:T.DoubleSide}),56);
  stars.frustumCulled=false;
  scene.add(stars);
  const temp=new T.Object3D();
  return (t,game,shoals)=>{
    for(let i=0;i<stars.count;i++){
      const near=i<6;
      const anchor=shoals[i%2].anchor;
      const pulse=Math.max(0,Math.sin(t*(near?3.8:2.2)+i*4.811))**4;
      const s=near?(.034+.089*pulse)*(anchor.visible?1:0):pulse*(.037+.066*Math.sin(i*147)**2);
      temp.scale.setScalar(s);
      if(near) {
        temp.position.copy(anchor.position).add(v(.524*Math.cos(i*2.3),.29+.056*Math.sin(t+i),.77*Math.sin(i)));
      } else {
        temp.position.set(game.pos.x+((i*3.87-game.pos.x*.6+90)%17)-8.5,.087,game.pos.z-7.5+(i*5.8751)%11.995);
      }
      temp.updateMatrix();stars.setMatrixAt(i,temp.matrix);
    }
    stars.instanceMatrix.needsUpdate=true;
  };
}

function light(scene,shadows) {
  scene.add(new T.HemisphereLight(0xfffbf1,0xb0dfff,1.88));
  const sun=new T.DirectionalLight(0xffe8c9,2.26);
  sun.position.set(-5,9,5);
  sun.castShadow=shadows;
  Object.assign(sun.shadow.camera,{left:-5,right:5,bottom:-5,top:5,near:.1,far:23});
  sun.shadow.normalBias=.019;
  sun.shadow.mapSize.set(1024,1024);
  scene.add(sun,sun.target);
  return sun;
}

export function createScene(canvas, game) {
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(41,1,.1,147);
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'});
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  const sun=light(scene,true);
  const animateLand=world(scene), water=makeWater(scene), tackle=makeTackle(scene);
  const {boat,head,eyes,rod,tip,flag}=makeBoat(scene);
  const shoals=schools(scene);
  const glitter=sparkles(scene);
  const catchScene=new T.Scene();
  light(catchScene,false);
  const fishCamera=new T.PerspectiveCamera(35,1,.1,20);
  const models=new Map();
  function model(id) {
    if(!models.has(id)) models.set(id,makeFish(id));
    return models.get(id);
  }
  const ray=new T.Raycaster(), seaPlane=new T.Plane(v(0,1,0),0);
  const float=v(), end=v(), from=v();
  let width=1,height=1,time=0,focus=0,side=1,reach=0,zoom=1;
  let modelOnLine=null;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function resize(){
    width=canvas.clientWidth;
    height=canvas.clientHeight;
    if(!width||!height) return;
    // Cap the actual number of pixels, including on Retina iPads.
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.8,Math.sqrt(2050000/(width*height))));
    renderer.setSize(width,height,false);
    camera.aspect=fishCamera.aspect=width/height;
    const portrait=Math.max(1,1.13/camera.aspect);
    camera.fov=2*Math.atan(.374*portrait)*180/pi;
    camera.updateProjectionMatrix();
    fishCamera.updateProjectionMatrix();
    zoom=clamp(camera.aspect/1.43,.855,1);
  }

  function screen(point) {
    const p=v(point.x,point.y,point.z).project(camera);
    return {x:(p.x+1)*width*.5,y:(1-p.y)*height*.5};
  }
  function hitSchool(x,y){
    for(const {anchor,sign} of shoals){
      if(!anchor.visible) continue;
      const c=screen(anchor.position);
      const rx=Math.max(47,Math.min(width*.19,height*.164)),ry=Math.max(42,rx*.607);
      if(((x-c.x)/rx)**2+((y-c.y)/ry)**2<1) return sign;
    }
    return 0;
  }
  function target(x,y) {
    ray.setFromCamera(new T.Vector2(x/width*2-1,1-y/height*2),camera);
    const aim=ray.ray.intersectPlane(seaPlane,v());
    return aim && aim.z>game.pos.z-9 ? aim :
      v(game.pos.x+(x/width-.5)*14,0,game.pos.z-7);
  }

  function displayFish(id,t) {
    const {root,tail}=model(id);
    if(root.parent!==catchScene) catchScene.add(root);
    fishCamera.position.z=6;
    const size= Math.min(.737*width,([2,3,5,6].includes(id)?.65:.807)*height);
    root.position.set(0,.047*3.784,0);
    root.scale.setScalar(3.784*size/height/2.83);
    root.rotation.set(.032*Math.sin(t*2),-.24+.163*Math.sin(t*1.98),.063*Math.sin(t*3.07));
    tail.rotation.y=Math.sin(t*4.3)*.56;
    renderer.render(catchScene,fishCamera);
  }
  function draw(dt) {
    time+=dt;
    const t=time, {pos,phase,elapsed,direction,speed}=game;
    if(phase==='catch'){
      displayFish(game.hooked.id,elapsed);
      return;
    }
    const fishing=['cast','bite','reel'].includes(phase);
    const casting=phase==='cast',pull=phase==='reel',bite=phase==='bite';
    const flight=casting?clamp(elapsed/.807,0,1):fishing?1:0;
    const lift=pull?game.progress:0;
    const travel=phase==='travel';
    const moving=Math.min(1,speed/3.8);
    const sway=reduce?.23:1;
    focus=T.MathUtils.damp(focus,fishing?1:0,5.7,dt);
    side=T.MathUtils.damp(side,direction,6,dt);
    const portrait=Math.max(0,1-camera.aspect);
    reach=2.94*zoom;
    const framing=.48+.98*focus;
    const harbor=phase==='dock'?1:travel&&game.start.x===0?1-game.progress:
      travel&&game.target.x===0?game.progress:0;
    const cx=pos.x+side*framing;
    const rise=.254*harbor*clamp((camera.aspect-1)*5,0,1);
    camera.position.set(cx,3.63+.65*focus+.56*moving+portrait, pos.z+9.26+1.125*moving-.94*focus);
    camera.lookAt(cx,1.28+rise-.423*focus+.074*moving,pos.z);
    camera.updateMatrixWorld();
    sun.position.set(pos.x-5,9,pos.z+5);
    sun.target.position.set(pos.x,0,pos.z);
    const bob=.054*sway*Math.sin(t*2.37);
    boat.position.set(pos.x,bob,pos.z);
    boat.scale.x=direction;
    boat.rotation.y=-direction*(.32+.114*sway*Math.sin(t*2)*moving);
    boat.rotation.x=.018*sway*Math.sin(t*2.39);
    boat.rotation.z=direction*(.022*sway*Math.sin(t*1.94)+moving*.081-.067*Math.sin(pi*lift));
    head.rotation.y=-.117+.077*sway*Math.cos(t*1.6)+.446*focus;
    head.rotation.z=.04*sway*Math.sin(t*1.57)-.062*focus;
    head.rotation.x=.066+.183*focus;
    eyes.scale.y=1-.949*Math.max(0,Math.cos(t*1.765+2.6))**206;
    rod.rotation.z=.025*sway*Math.sin(t*1.98)-.321*focus+.358*Math.sin(pi*flight*2.02)+.79*Math.sin(lift*pi);
    flag.rotation.y=.18+.234*sway*Math.sin(t*4.1);
    boat.updateMatrixWorld();
    tip.getWorldPosition(from);
    end.set(pos.x+direction*reach,0,pos.z+1.61);
    float.set(from.x+.136*direction*Math.sin(t*2),from.y-1.628,from.z);
    float.lerp(end,flight);
    float.y+=Math.sin(pi*flight)*1.14;
    if(flight>=1) float.y=bite?-.16+.16*Math.sin(t*12):.021+.047*Math.sin(t*5);
    if(pull){
      float.lerp(from,lift*.849);
      float.y+=.78*Math.sin(pi*lift);
    }
    const splash=pull?elapsed:bite?elapsed%1.32:casting?elapsed-.807:-1;
    tackle(t,from,float,bite?.432*Math.sin(t*9):.138*Math.sin(t*2.01),end,bite,splash);
    shoals.forEach(({anchor,fish,sign})=>{
      const near=fishing && direction===sign;
      anchor.visible=(phase==='sail'&&moving<.32)||(phase==='dock'&&sign===1)||near&&!pull;
      const offset=phase==='sail' && sign!==direction ? .58*sign : 0;
      anchor.position.set(pos.x+sign*reach-offset,.04,pos.z+1.61);
      const approach=near?clamp((elapsed-.9)/1.54,0,1):0;
      fish.forEach((m,i)=>{
        const k=i*2.094+t*.52;
        const distance=near && !i ? bite?.12:.67*(1-approach):.644;
        m.position.set(Math.cos(k)*distance,i*.002,Math.sin(k)*distance);
        const heading=Math.atan2(-Math.cos(k),-Math.sin(k)*2.25);
        m.rotation.y=heading+.116*Math.sin(t*6+i);
        m.material.opacity=near && i?.21:.56;
      });
    });
    if(modelOnLine&&!pull) {
      modelOnLine.removeFromParent();
      modelOnLine=null;
    }
    if(pull){
      const {root,tail}=model(game.hooked.id);
      if(!modelOnLine) { scene.add(root); modelOnLine=root; }
      const scale=.349+.128*Math.sin(pi*lift);
      root.scale.set(-direction*scale,scale,scale);
      root.position.copy(float);
      root.position.y-=.305;
      root.rotation.set(0,.053,-direction*(.793+.335*Math.sin(14*lift)));
      tail.rotation.y=Math.sin(20*lift)*.85;
    }
    animateLand(t,pos);water(t,game);glitter(t,game,shoals);
    renderer.render(scene,camera);
    return screen(end);
  }
  resize();
  return {resize,draw,hitSchool,target,screen};
}
