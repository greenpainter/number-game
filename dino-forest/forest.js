import * as T from 'three';
import {clay, group, mesh, oval, loft, paint, fuse, mix, seeded, tau} from './forms.js';
import {pond,trees} from './paths.js';

const grass = new T.MeshStandardMaterial({vertexColors:true, roughness:.96, side:T.DoubleSide});
const pick=(rand,list)=>list[Math.floor(rand()*list.length)];
const paths=[
  [[-14,5],[-8,4],[-3,2],[1,.5],[5,.25],[9,-.2],[14,-3]],
  [[-9,10],[-6,6],[-2,2],[.6,.3],[3,-3],[4.7,-7],[5.5,-11],[8,-15]],
  [[-1,1],[-5,-1],[-8,-4],[-8,-8],[-6,-12],[-4,-15]],
  [[3,0],[4,3],[4.7,6],[7,9],[10,12]],
  [[-7,-4],[-3,-4.1],[1,-4.3],[4,-5]],
].map(row=>new T.CatmullRomCurve3(row.map(([x,z])=>new T.Vector3(x,0,z))).getPoints(110));
const samples=paths.flat();
function trail(x,z) {
  return samples.some(p=>(p.x-x)**2+(p.z-z)**2<1.76);
}

function floor(scene,rand) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=2048;
  const c=canvas.getContext('2d');
  c.scale(2048/44,2048/44);
  c.translate(22,22);
  c.fillStyle='#a3ce55';
  c.fillRect(-22,-22,44,44);
  function patch(x,z,w,h,color,a=0) {
    c.fillStyle=color;
    c.beginPath();
    c.ellipse(x,z,w,h,a,0,tau);
    c.fill();
  }
  function wash(x,z,r,color) {
    const fog=c.createRadialGradient(x,z,0,x,z,r);
    fog.addColorStop(0,color);
    fog.addColorStop(1,color.slice(0,7)+'00');
    patch(x,z,r,r,fog);
  }
  for(let i=0;i<490;i++)wash(rand()*40-20,rand()*40-20,rand()*3.5+.4,pick(rand,['#ebef6677','#47a8568c','#458d626d','#f9de505e']));
  for(let i=0;i<10000;i++)patch(rand()*36-18,rand()*36-18,rand()*.12+.025,rand()*.065+.026,pick(rand,['#e7fa7e77','#5f9e505d','#fffcad66']),rand()*3);
  for(const [k,tint] of [[1.25,'#c8ca5b'],[1.12,'#ebbd6e'],[1,'#f5cc89']]){
    for(const [i,row] of paths.entries()){
      const w=i===4 ? .66 : 1.07;
      row.forEach((p,j)=>{
        const width=w*(k+.108*Math.sin(j*.39)+.056*Math.sin(j*1.8));
        patch(p.x,p.z,width,width*.92,tint);
      });
    }
  }
  for(let i=0;i<2600;i++){
    const p=pick(rand,samples), a=rand()*tau,r=rand()*1.59;
    patch(p.x+r*Math.cos(a),p.z+r*Math.sin(a),rand()**3*.133+.01,rand()*.046+.013,pick(rand,['#ffedac8a','#d38b507c','#ffe4a4ab']),rand()*tau);
  }
  for(const [x,z,r] of trees) {
    wash(x,z,r*3.4,'#277447cf');
    wash(x,z,r*1.77,'#144735c4');
    for(let j=0;j<26;j++) {
      const a=rand()*tau,dist=rand()*r*3.4;
      wash(x+Math.cos(a)*dist,z+Math.sin(a)*dist,.28+rand()*.83,'#245a4759');
    }
  }
  for(let i=0;i<460;i++) {
    const x=rand()*38-19,z=rand()*38-19;
    if(trail(x,z)&&rand()<.78) continue;
    wash(x,z,rand()*1.5+.5,rand()<.46?'#1b624e60':'#f6ff9768');
  }
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  texture.anisotropy=4;
  const ground=mesh(scene,new T.PlaneGeometry(44,44),new T.MeshStandardMaterial({map:texture,roughness:1}));
  ground.rotation.x=-Math.PI/2;
  ground.castShadow=false;
}

function leaf(parent, base, tip, length, width, height, drop, angle, split=0) {
  // A ribbed leaf with a raised midrib and optional notches in the blade.
  const p=[],c=[],idx=[];
  const n=split?15:6;
  for(let i=0;i<=n;i++) {
    const t=i/n, swell=Math.sin(Math.PI*t)**.71;
    const tint=mix(base,tip,Math.sqrt(t));
    for(let j=-1;j<=1;j++){
      const notch=split && ((i+j+split)%5===0) ? .52 : 1;
      const x=j*width*swell*notch, z=length*t, y=height*Math.sin(t*1.84)-drop*t**3+width*swell*(j===0?.3:-.22);
      p.push(x*Math.cos(angle)+z*Math.sin(angle),y,z*Math.cos(angle)-x*Math.sin(angle));
      tint.clone().multiplyScalar(j===0?1.18:j===1?.78:1).toArray(c,c.length);
      if(i<n&&j<1){
        const k=i*3+j+1;
        idx.push(k,k+3,k+1,k+1,k+3,k+4);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  mesh(parent,geo);
}

function palm(scene,x,z,r,rand) {
  const tree=group(scene,x,0,z);
  const trunk=group(tree), top=group(tree,0,4.18,.057);
  loft(trunk,[[0,-.16,.64],[0,.17,.537],[.12,.735,.403],[.19,1.716,.31],[.14,2.7,.264],[.054,4.27,.236]],
    (z,y,u,v)=>mix('#825040','#d8944b',.32+.16*u+.36*Math.pow(Math.abs(Math.sin(y*6)),10)),14,9);
  for(let j=0;j<6;j++){
    const a=j*tau/6;
    const root=oval(trunk,'#975535',.472*Math.sin(a),.144,.472*Math.cos(a),.191,.235,.453,10);
    root.rotation.order='YXZ';
    root.rotation.set(.38,a,0);
  }
  fuse(trunk);
  for(let i=0;i<15;i++){
    const a=i*2.4, high=i>8;
    leaf(top,high?'#5baf30':'#20744a',high?'#d2df3c':'#6dbb44',
      (high?1.48:2.3)+rand()*.49,.393+rand()*.225, high?1.57:.947, high?.74:1.93+rand()*.51,a,1+i%3);
  }
  for(let i=0;i<5;i++)oval(top,'#ce782e',.247*Math.sin(i*1.27),-.119,.247*Math.cos(i*1.27),.171,.216,.179,10);
  fuse(top,grass);
  tree.scale.setScalar(r);
  return tree;
}

function bush(rand,kind) {
  const plant=new T.Group(), big=kind===1;
  const tip=pick(rand,['#9bcf41','#79c443','#60c369','#47b887','#b2d73f']);
  for(let j=0;j<(big?9:6);j++){
    leaf(plant, '#146746',tip,(big?.95:.43)*(.5+rand()),big?.23:.098,(big?1.1:.448)*(.65+rand()*.64),rand()*(big?.97:.41),2.4*j,big?1:0);
  }
  return fuse(plant,grass);
}

function bouquet(rand,tint) {
  const flowers=new T.Group();
  for(let k=0;k<3;k++){
    const x=rand()*.34-.17,z=rand()*.39-.18,y=.138+rand()*.273;
    oval(flowers,'#508d2a',x,y/2,z,.019,y/2,.019,6);
    for(let i=0;i<5;i++){
      const a=i*tau/5;
      oval(flowers,tint,x+.055*Math.sin(a),y+.041*Math.cos(a),z-.042*Math.cos(a),.047,.052,.049,6);
    }
    oval(flowers,'#ffab18',x,y+.036,z+.03,.046,.046,.045,7);
  }
  return fuse(flowers,grass);
}

function mushroom() {
  const shrooms=new T.Group();
  for(const [x,r] of [[-.15,1],[.21,.718]]) {
    oval(shrooms,'#ffe0ab',x,.187*r,0,.105*r,.193*r,.105*r,10);
    oval(shrooms,'#e94b28',x,.353*r,0,.254*r,.171*r,.254*r,14);
    for(let k=0;k<5;k++)oval(shrooms,'#fff4ce',x+Math.sin(k*1.257)*.169*r,.477*r,Math.cos(k*1.257)*.169*r,.046*r,.023*r,.046*r,8);
  }
  return fuse(shrooms);
}

function scatter(scene,rand) {
  const proto = [bush(rand,0),bush(rand,0),bush(rand,1),bush(rand,1),
    ...['#fff8da','#fff6c6','#ffb916','#ff7d75','#f698ce'].map(t=>bouquet(rand,t)),mushroom()];
  const tufts=new T.Group();
  for(let i=0;i<4;i++)leaf(tufts,'#67a32e','#c5de54',.147,.038,.111+rand()*.189,0,i*2.4);
  proto.push(fuse(tufts,grass));
  const locations=proto.map(()=>[]);
  for(let i=0;i<1700;i++) {
    const x=rand()*34-17,z=rand()*31-17;
    if(((x-pond.x)/pond.w)**2+((z-pond.z)/pond.h)**2<1.12)continue;
    const edge=Math.abs(x)>12.8||z>10.15||z<-14;
    const dense=trees.some(([tx,tz,r])=>Math.hypot(tx-x,tz-z)<r*1.945);
    let k=rand()<.68?10:pick(rand,[0,1,4,5,6,7,8,9]);
    if(edge||dense)k=pick(rand,[0,1,2,2,3,3,0,1,10]);
    if(!edge && !dense && trail(x,z))continue;
    if(Math.abs(x)<4&&z>-2&&z<3&&k!==10)continue;
    const s=(.558+rand()*.61)*(z>9.3?.43:edge?1.38:1);
    locations[k].push([x,z,s]);
  }
  for(const [x,z] of [[-3.5,5.1],[4.3,5.15],[2.97,4.58],[-3.96,-.7],[5.95,-2.34],[-4.1,-5.52],[.67,-5.57]]){
    locations[2].push([x,z,1.09]);
    for (let j=0;j<7;j++)locations[pick(rand,[0,1,4,6,7,9])].push([x+rand()*1.52-.76,z+rand()*.84,.76+rand()*.44]);
  }
  // Merge by ground tile and material. Only the visible parts of the undergrowth
  // are submitted, even in the low-angle close-up camera.
  const tiles = new Map();
  for(const [k,source] of proto.entries()){
    const obj=new T.Object3D();
    for(const [x,z,s] of locations[k]){
      const key=[Math.floor(x/6),Math.floor(z/6),k<4].join('/');
      if(!tiles.has(key)) tiles.set(key,group(scene));
      obj.position.set(x,0,z);
      obj.rotation.y=rand()*tau;
      obj.scale.setScalar(s);
      const instance=mesh(tiles.get(key),source.geometry);
      instance.position.copy(obj.position);
      instance.rotation.copy(obj.rotation);
      instance.scale.copy(obj.scale);
    }
  }
  for(const [key,tile] of tiles){
    const batch=fuse(tile,grass);
    batch.castShadow=key.endsWith('true');
  }
}

function rocks(parent,rand,x,y,z,size,color) {
  const geo=paint(new T.DodecahedronGeometry(1,0),color);
  geo.computeVertexNormals();
  const boulder=mesh(parent,geo,clay,x,y,z);
  boulder.scale.set(size*(.79+rand()*.42),size*(.54+rand()*.36),size);
  boulder.rotation.set(rand()*.34,rand()*tau,rand()*.42);
  return boulder;
}

// Keep a low canopy along the south boundary so it never obscures the camera.
function border(scene,rand) {
  const woods=group(scene),rockery=group(scene);
  for(let i=0;i<120;i++){
    const x=rand()*42-21, z=rand()*32-21;
    if(x>-14.3&&x<14.3&&z>-15.5)continue;
    const h=4+rand()*6;
    oval(woods,'#875435',x,h*.38,z,.254,h*.59,.254,9);
    for(let k=0;k<5;k++) {
      oval(woods,pick(rand,['#208564','#277456','#55a145','#88bc44']),x+rand()*2-1,h*.735+rand()*1.85,z+rand()*2-1,1.97,1.82,1.92,10);
    }
  }
  for(let i=0;i<165;i++){
    const side=i%4, u=rand()*30-15;
    const x=side===0?-14.73:side===1?14.73:u,z=side===2?-15.86:side===3?11.75:u;
    const s=side===3?.48+rand()*.49:.795+rand()*1.32;
    rocks(rockery,rand,x,.061,z,s,pick(rand,['#64746b','#90917a','#a4a081','#768778']));
    oval(woods,pick(rand,['#499649','#689e39','#378652']),x,s*.453,z,s*.79,s*.368,s*.77,10);
  }
  for(let i=0;i<19;i++){
    const x=rand()*56-28;
    oval(woods,'#4b9872',x,0,-22-rand()*8,5,7+rand()*11,5,14);
  }
  fuse(woods);
  fuse(rockery);
}

function water(scene,rand) {
  const {x,z,w,h}=pond;
  const lake=group(scene,x,0,z), stones=group(lake), falls=group(lake), plants=group(lake);
  const pool=oval(lake,'#49dedd',0,.007,0,w,.057,h,66);
  pool.castShadow=false;
  const sand=oval(lake,'#f1cf86',0,.002,0,w+.26,.018,h+.241,60);
  sand.castShadow=false;
  const deep=oval(lake,'#29b8d1',0,.03,-.113,w-.341,.073,h-.39,60);
  deep.castShadow=false;
  for(let i=0;i<47;i++){
    const a=i*tau/47;
    if(Math.cos(a)>.48&&rand()<.76)continue;
    rocks(stones,rand,Math.sin(a)*w,.084,Math.cos(a)*h,.165+rand()*.384,pick(rand,['#888872','#918678','#bbaa86','#577264']));
  }
  for(let i=-2;i<=2;i++) {
    rocks(stones,rand,i*.934,.35,-2.9,1.251,'#61776d');
    rocks(stones,rand,i*.738,1.32,-3.13,1.155,'#77857a');
    oval(plants,'#76b42f',i*.775,2.031,-3.217,.776,.209,.686,12);
  }
  for (const side of [-1,1]){
    rocks(stones,rand,side*1.42,.56,-2.282,.999,'#54685d');
    oval(plants,'#598f34',side*1.396,1.167,-2.321,.731,.226,.61,12);
  }
  // Water folds over the lip of the rocks. Bright streaks drift down the face.
  const strokes=[],foam=[],ripples=[];
  for(let i=0;i<12;i++){
    const u=(i-5.5)*.144;
    const fall=loft(falls,[[-2.964,2.116,.081],[-2.462,2.115,.114],[-2.037,2.017,.122],[-1.8,1.58,.122],[-1.615,.87,.127],[-1.476,.012,.145]],
      i%3===0?'#86ece9':'#57d9eb',10,3);
    fall.position.x=u;
    strokes.push(oval(lake,'#c1ffff',u,1.1,-1.55,.024,.134+rand()*.242,.025,8));
  }
  for(let i=0;i<29;i++)foam.push(oval(lake,'#ecffff',rand()*2.04-1.02,.182,-1.46+rand()*.46,.089+rand()*.153,.16,.145,10));
  for(let i=0;i<15;i++){
    const a=rand()*tau,d=.36+rand()*.605;
    const ripple=oval(lake,'#adffef',Math.sin(a)*d*w,.104,Math.cos(a)*d*h,.1+rand()*.459,.009,.027,10);
    ripple.castShadow=false;
    ripples.push(ripple);
  }
  for(let i=0;i<9;i++) {
    const a=rand()*tau, x=Math.sin(a)*w*.821, z=Math.cos(a)*h*.786;
    oval(plants,'#66b732',x,.114,z,.233,.029,.215,14);
    if(i%3)continue;
    for(let k=0;k<6;k++)oval(plants,'#ff99c2',x+.085*Math.sin(k),.197,z+.085*Math.cos(k),.048,.089,.052,8);
    oval(plants,'#ffbf31',x,.217,z,.072,.053,.079,8);
  }
  fuse(plants);
  fuse(stones);
  fuse(falls);
  return t=>{
    foam.forEach((b,i)=>b.position.y=.155+.099*Math.sin(i*5+t*6));
    strokes.forEach((b,i)=>{
      const v=(t*1.57+i*.774)%1;
      b.position.y=1.777-v*1.548;
      b.position.z=-1.751+.406*v;
    });
    ripples.forEach((b,i)=>b.scale.x=.234+.201*Math.sin(t*2+i));
  };
}

function butterflies(scene,rand) {
  const bugs=[];
  for(let i=0;i<14;i++){
    const x=rand()*24-12, z=rand()*21-13;
    const bug=group(scene,x,1,z);
    const wings=[-1,1].map(s=>{
      const wing=group(bug);
      oval(wing,['#ffae17','#ff77ab','#6ce5ff'][i%3],s*.111,0,0,.131,.028,.092,10);
      oval(wing,'#ffed9d',s*.076,0,-.094,.079,.023,.061,8);
      fuse(wing);
      return wing;
    });
    bugs.push({bug,wings,x,z});
  }
  return t=>bugs.forEach(({bug,wings,x,z},i)=>{
    const a=t*.713+i;
    bug.position.set(x+Math.cos(a)*1.22,1.165+.435*Math.sin(a*3),z+Math.sin(a)*1.347);
    bug.rotation.y=-a;
    wings[0].rotation.z=.93*Math.cos(t*17+i);
    wings[1].rotation.z=-wings[0].rotation.z;
  });
}

export function forest(scene) {
  const rand=seeded(95197);
  scene.background=new T.Color('#c2efe1');
  scene.fog=new T.Fog('#b1ece1',9,37);
  floor(scene,rand);
  border(scene,rand);
  const palms=trees.map(([x,z,r])=>palm(scene,x,z,r,rand));
  for(let i=0;i<22;i++){
    const x=i<8?i*3.87-14:(i%2?1:-1)*14.23,z=i<8?-15.22:(i-8)*1.998-14;
    palm(scene,x,z,1+rand()*.54,rand);
  }
  scatter(scene,rand);
  const splash=water(scene,rand),flies=butterflies(scene,rand);
  const sun=new T.DirectionalLight('#ffedcf',2);
  scene.add(new T.HemisphereLight('#fffaff','#fed4c3',1.32),sun,sun.target);
  const rim=new T.DirectionalLight('#fff7ca',1.52);
  rim.position.set(3,5,-5);
  scene.add(rim);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:.5,far:48});
  sun.shadow.normalBias=.023;
  sun.shadow.bias=-.00025;
  sun.shadow.radius=3;
  const ray=new T.Vector3(), delta=new T.Vector3(), daylight=new T.Vector3(-8,14,7);
  return (t,dt,center,camera)=>{
    splash(t);
    flies(t);
    sun.target.position.set(Math.round(center.x),0,Math.round(center.z));
    sun.position.copy(sun.target.position).add(daylight);
    ray.subVectors(camera.position,center).normalize();
    for(const [i,tree] of palms.entries()){
      const [x,z,r]=trees[i];
      delta.set(x,2.6*r,z).sub(center);
      const dist=delta.dot(ray);
      const across=delta.addScaledVector(ray,-dist).length();
      const hide=(dist>1.1 && across<3.48*r+1.32) || (z>center.z-.5&&Math.abs(x-center.x)<1.67);
      tree.scale.setScalar(T.MathUtils.damp(tree.scale.x,hide?.04:r,12,dt));
    }
  };
}

export function contactShadow(parent, size) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=96;
  const c=canvas.getContext('2d');
  const shade=c.createRadialGradient(48,48,0,48,48,48);
  shade.addColorStop(0,'#512418ad');
  shade.addColorStop(.5,'#552b224f');
  shade.addColorStop(1,'#40271400');
  c.fillStyle=shade;
  c.fillRect(0,0,96,96);
  const material=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false});
  const shadow=mesh(parent,new T.PlaneGeometry(size,size*1.37),material,0,.014,0);
  shadow.rotation.x=-Math.PI/2;
  shadow.castShadow=shadow.receiveShadow=false;
  return shadow;
}
