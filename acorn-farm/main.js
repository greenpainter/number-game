import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {Wardrobe} from './Wardrobe.js';
import {FarmAudio} from './audio.js';
import {guide, result, menu} from './voice.js';
import {scene,cam,hemi,sun,V,pi,sin,cos,rand,brown,cream,mat,part,box,orb,cyl,cone,group,puff,waterX,surfaceAt} from './world.js';

(async()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

const leaf='<path fill="#8fb644" d="M19 17Q4 17 4 4Q17 3 19 17"/><path fill="#519747" d="M18 17Q18 3 32 3Q32 15 18 17"/>';
const icons={
sun:'<path stroke="#d28826" stroke-width="3" d="M18 2v4M18 30v4M2 18h4M30 18h4M6 6l3 3M27 27l3 3M6 30l3-3M27 9l3-3"/><circle fill="#ffd852" cx="18" cy="18" r="9"/><path stroke="#fff9c0" d="M12 17q0-4 5-5"/>',
rain:'<path fill="#cfedff" d="M8 23a7 7 0 010-14A10 10 0 0127 12a6 6 0 010 12Z"/><path stroke="#3e85b8" stroke-width="3" d="M10 28l-2 4m11-4-2 4m11-4-2 4"/>',
coin:'<circle fill="#efa323" cx="18" cy="19" r="14"/><circle fill="#ffd85c" cx="18" cy="16" r="13"/><path fill="#faac2c" stroke="#df8f21" d="M18 7l3 6 6 1-5 5 1 6-5-3-5 3 1-6-5-5 6-1Z"/>',
carrot:'<path fill="#519744" d="M17 12 17 3q7-3 6 6L30 2q5 2-3 10 10-4 7 3l-11 3Z"/><path fill="#ff9038" d="M3 33Q0 24 13 11Q20 5 27 18Q28 24 3 33Z"/><path stroke="#bc512a" d="m10 16 4 3m-9 4 4 2m9-1 2 2"/>',
tomato:'<path fill="#ed5740" d="M18 10C0 6-2 31 17 33C37 32 35 6 18 10Z"/><path fill="#59933d" d="m18 9 1-6 4 1-2 6 9 3-9 1-2 6-4-6-8-1 7-3-4-5Z"/><path stroke="#ffca87" stroke-width="3" d="M8 21l1-3"/>',
pumpkin:'<path stroke="#588548" stroke-width="4" d="M19 14Q14 3 24 4"/><ellipse fill="#e67524" cx="18" cy="21" rx="16" ry="11"/><ellipse fill="#ff9f27" cx="18" cy="20" rx="11" ry="12"/><ellipse fill="#ffc237" cx="18" cy="21" rx="5" ry="11"/>',
bag:'<rect fill="#bb6a33" x="6" y="8" width="24" height="25" rx="6"/><rect fill="#f2ae58" x="4" y="6" width="28" height="14" rx="6"/><rect x="14" y="16" width="8" height="9" rx="2" fill="#fbd672"/><path fill="none" d="M13 6Q18-2 23 6"/>',
coat:'<path fill="#539578" d="M4 9 13 4Q18 12 23 4L32 9 35 19 28 22 25 17 27 32H9L10 17 7 22 1 19Z"/><path fill="#ffd36d" d="M12 4L18 8 23 4 24 11 18 16 11 11Z"/><path d="M18 16v16"/>',
shop:'<path fill="#e3a963" d="M6 13h24v18H6z"/><path fill="#87613f" d="M12 19h12v12H12z"/><path fill="#fff6db" d="M7 5H29L34 14Q30 21 25 15Q19 21 14 15Q7 20 2 14Z"/><path fill="#e46040" d="M7 5H14L11 15Q6 21 2 14ZM21 5H27L29 15Q25 21 21 15Z"/>',
moon:'<path fill="#ffcd45" d="M24 3Q11 24 33 23A16 16 0 1124 3Z"/><path fill="#f6a83c" d="M27 6l2 4 4 2-4 1-2 4-1-4-4-1 4-2Z"/>',
book:'<rect fill="#a95133" x="6" y="4" width="24" height="28" rx="3"/><path fill="#ffeac1" d="M11 4h17v24H11Z"/><path stroke="#ae7642" d="M15 11h9M15 16h8M15 21h5"/>',
bud:leaf+'<path fill="none" stroke="#53823c" stroke-width="3" d="M18 15v12"/><path fill="#b2743e" d="M3 31q13-15 29 0Z"/>',
check:'<path stroke="#edff98" stroke-width="5" fill="none" d="m6 17 8 8L31 7"/>',
food:'<path fill="#db9650" d="m10 3 8 4 7-4-2 10q18 18-5 20Q-3 32 12 13Z"/><path d="M10 13h15"/><circle cx="18" cy="23" r="5" fill="#ffdc77"/>',
egg:'<path fill="#fff9dc" d="M18 3c-9 0-22 30 0 30S27 3 18 3"/><circle cx="16" cy="23" r="6" fill="#ffd965"/>',
wool:'<path fill="#fffaf0" d="M9 10Q11 0 21 6Q31 3 30 15Q38 24 26 26Q24 35 16 30Q4 36 6 23Q-3 13 9 10Z"/><path fill="none" d="M13 23q-8-12 7-11t0 12q-8 0-3-6"/>',
milk:'<path fill="#fef5e2" d="M13 6h10v6l5 8v12H8V20l5-8Z"/><path fill="#8bc6d9" d="M8 21h20v7H8z"/><rect x="12" y="3" width="12" height="6" fill="#dd7054"/>'
};
function icon(id){return '<svg viewBox="0 0 36 36" stroke="#754927" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[id]+'</svg>'}
$('#bud').innerHTML=icon('bud');
const crops=[['당근','carrot',2,4,16],['토마토','tomato',3,7,28],['호박','pumpkin',4,10,46]], livestock=[['꼬꼬','달걀','egg',14,0],['구름이','양털','wool',26,0],['밀키','우유','milk',44,105]];
const items=crops.map(c=>[c[0],c[1],c[4]]).concat(livestock.map(a=>a.slice(1,4)));
const key='acornFarm1.20',clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
function initial(){
 return {ver:1,day:1,cash:45,seeds:[8,5,3],feed:8,bag:[0,0,0,0,0,0],plots:[0,1,2,0,1,2,0,1,0,2,-1,-1].map((id,i)=>({id,age:[2,2,3,1,1,4,0,3,1,2,0,0][i],wet:i===1||i===4})),
 animals:[0,1,2].map(i=>({own:i!==2,fed:false,love:0,ready:i===0})),look:[1,1,1,1],eye:2,served:0,cook:null,seed:0,harvest:0,produce:0,sold:0,quests:0,sound:true};
}
function checked(s){
 const num=n=>Number.isSafeInteger(n)&&n>=0&&n<1e9;
 if(!s||s.ver!==1||![s.day,s.cash,s.feed,s.seed,s.quests,s.harvest,s.produce,s.sold].every(num)||s.day<1||s.seed>2||s.look.length!==4||!s.look.every(x=>num(x)&&x<4)||s.plots.length!==12||!s.plots.every(p=>Number.isInteger(p.id)&&p.id>=-1&&p.id<=2&&num(p.age)&&typeof p.wet==='boolean')||s.animals.length!==3||!s.animals.every(a=>num(a.love)&&[a.fed,a.own,a.ready].every(v=>typeof v==='boolean'))||s.seeds.length!==3||s.bag.length!==6||![...s.bag,...s.seeds].every(num))throw Error('save');
 s.served??=0;s.cook??=null;
 if(!num(s.served)||s.cook&&(!num(s.cook.id)||s.cook.id>3||!num(s.cook.price)||s.cook.price>220||!Number.isFinite(s.cook.left)||s.cook.left<0||s.cook.left>16))throw Error('kitchen');
 for(const a of s.plots){if(a.id>=0)a.age=Math.min(a.age,crops[a.id][2]);if(!Number.isFinite(a.progress)||a.progress<0||a.progress>=9)a.progress=0}
 for(const a of s.animals)if(!Number.isFinite(a.wait)||a.wait<0||a.wait>27)a.wait=0;
 if(s.eye===undefined)s.eye=2;
 if(typeof s.sound!=='boolean')s.sound=true;
 if(!num(s.eye)||s.eye>=Wardrobe.tones.length)throw Error('eye');
 return s
}
let S=initial(),storageOK=true;
try{const json=localStorage.getItem(key);if(json)S=checked(JSON.parse(json))}catch{storageOK=false}
// Two independent saves. No economy action from the play garden touches the regular farm.
let little=true;
let regularState=S,playKey=key+'.little';
let smallState=initial();
smallState.look=[...S.look];smallState.eye=S.eye;smallState.sound=S.sound;
for(const [i,a] of smallState.plots.entries()){a.wet=false;if(i&&a.id>=0)a.age=Math.min(a.age,crops[a.id][2]-1)}
try{const json=localStorage.getItem(playKey);if(json)smallState=checked(JSON.parse(json))}catch{storageOK=false}
smallState.animals.forEach(a=>a.own=true);
if(little)S=smallState;
document.body.classList.toggle('little',little);
const audio=new FarmAudio(S.sound);
const sound=(hz,duration)=>audio.tone(hz,duration);
const soundLabel=()=>'음성·효과음 '+(S.sound?'끄기':'켜기');
function toggleSound(){
 S.sound=!S.sound;audio.reset(S.sound);audio.unlock();save();sound(620)
}
let timer;
function toast(t){if(little)return;clearTimeout(timer);$('#bubble').textContent=t;$('#bubble').style.opacity=1;timer=setTimeout(()=>$('#bubble').style.opacity=0,2400)}
const rain=()=>S.day%5===0;

const response=await fetch(new URL('./Juniper-Wardrobe.glb.gz',import.meta.url));
if(!response.ok)throw Error('캐릭터 파일을 불러오지 못했어요 ('+response.status+')');
let bytes=await response.arrayBuffer();
// Static hosts may already have decoded the gzip content.
if(new Uint8Array(bytes)[0]===0x1f){
 const data=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
 bytes=await new Response(data).arrayBuffer();
}
const gltf=await new GLTFLoader().parseAsync(bytes,'');
const canvas=$('#scene');
const renderer=new T.WebGLRenderer({canvas,stencil:true,antialias:true,alpha:false,powerPreference:'high-performance'});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;

const disk=document.createElement('canvas');disk.width=disk.height=96;const dc=disk.getContext('2d'),ramp=dc.createRadialGradient(48,48,4,48,48,48);ramp.addColorStop(0,'#321905ee');ramp.addColorStop(.56,'#32190588');ramp.addColorStop(1,'#32190500');dc.fillStyle=ramp;dc.fillRect(0,0,96,96);
const spot=new T.CanvasTexture(disk),shadeMat=new T.MeshBasicMaterial({map:spot,opacity:.30,transparent:true,depthWrite:false});
const circle=new T.PlaneGeometry(2,2);
function shadow(parent,x,z,w,d,h=.016){const m=new T.Mesh(circle,shadeMat);m.position.set(x,h,z);m.rotation.x=-pi/2;m.scale.set(w,d,1);parent.add(m);return m}


// actors
const hero=group(.06,.04,1.9),boy=gltf.scene;hero.add(boy);boy.scale.setScalar(1.40);
const faces=[];
boy.traverse(o=>{if(!o.isMesh)return;o.frustumCulled=false;const src=o.material;
 o.material=new T.MeshLambertMaterial({vertexColors:true,map:src.map,color:0xffffff,side:src.side,emissive:src.name==="Silk"||src.name==="Amber"?0x03040a:0x160901});o.material.name=src.name;
 if(o.morphTargetDictionary?.Smile!=null){faces.push(o);o.morphTargetInfluences[o.morphTargetDictionary.Smile]=1}
});
await Wardrobe.prepare(gltf,T);
Wardrobe.wear(boy,S.look,S.eye);
const mixer=new T.AnimationMixer(boy),acts=Object.fromEntries(gltf.animations.map(a=>[a.name,mixer.clipAction(a)]));let active;function motion(name){const a=acts[name];if(a===active)return;active?.fadeOut(.13);a.reset().fadeIn(.13).play();active=a}
motion('Idle');shadow(hero,0,0,.58,.39);
const can=group(-.37,.76,.27,hero);
const blue=0x248293,light=0x74cec2;
cyl(can,0,0,0,.154,.259,.154,blue);
cyl(can,0,.118,0,.166,.041,.166,light);
cyl(can,0,-.105,0,.165,.044,.165,blue);
part('ring',can,0,.19,0,.115,.12,.135,blue,0,pi/2);
cyl(can,0,.027,.20,.044,.29,.045,light,1.14);
cyl(can,0,.095,.343,.075,.058,.075,0xeeb642,1.14);
const drips=Array.from({length:5},()=>orb(hero,0,0,0,.025,.049,.025,0x71dfff));
can.visible=false;drips.forEach(o=>o.visible=false);let waterTime=0;
const interactive=[];
function target(type,i,x,z,y,r,walkX=x,walkZ=z){const t={type,i,x,z,y,r,wx:walkX,wz:walkZ};interactive.push(t);return t}
const house=target('house',0,-3.55,-3.25,1.28,0,-3.55,-1.38);
const stall=target('shop',0,.48,-2.86,1.11,0,.37,-1.44);
const barn=target('barn',0,4.68,-3.27,1.07,0,4.68,-1.27);
const well=target('well',0,waterX,.76,.92,0,-6.58,1.6);
const structures={house,shop:stall,barn,well};
// A glint floats above ripe plants and collectible produce.
const starPath=new T.Shape();
starPath.moveTo(0,1);for(let k=1;k<=8;k++){
 const u=k*pi/4,v=k%2?.46:1;starPath.lineTo(sin(u)*v,cos(u)*v)
}
const badgeShape=new T.ShapeGeometry(starPath);
const rim=new T.MeshBasicMaterial({color:0x94471f,side:T.DoubleSide}),shine=new T.MeshBasicMaterial({color:0xffdc3b,side:T.DoubleSide}),spark=new T.MeshBasicMaterial({color:0xfff7cb,side:T.DoubleSide});
function glint(parent){
 const g=group(0,1,0,parent);
 for(const [mat,n,z] of [[rim,1.14,0],[shine,.94,.012],[spark,.43,.024]]){
  const badge=new T.Mesh(badgeShape,mat);badge.scale.set(.142*n,.182*n,1);badge.position.z=z;g.add(badge);
 }
 g.rotation.x=-.69;return g
}
const plots=[];
for(let j=0;j<12;j++){
 const x=-5.47+(j%4)*1.28,z=.595+Math.floor(j/4)*1.27;
 const t=target('plot',j,x,z,.16,.73,x+.40,z+.48),g=group(x,.049,z);t.g=g;
 const mud=box(g,0,.04,0,1.19,.085,1.16,0x9f6137);mud.material=mat(0x9f6137).clone();t.mud=mud;
 for(const k of [-1,0,1]){const m=orb(g,0,.089,.34*k,.57,.053,.145,0xac6940);m.material=mud.material}
 t.plant=group(0,.13,0,g);t.star=glint(g);t.star.position.set(.409,.65,.22);plots.push(t)
}
const templates=new Map();
function plant(id,age){
 let key=id*10+age;if(templates.has(key))return templates.get(key);
 const g=new T.Group(),growth=age/crops[id][2],ready=growth>=1;
 const n=age===0?3:id===2?1:3;
 for(let j=0;j<n;j++){
   const t=2*pi*j/3,q=group(n===1?0:.295*sin(t),0,n===1?0:.26*cos(t),g),r=.68+growth*.46;
   if(!age){for(let s of [-1,1])orb(q,.06*s,.09,0,.052,.119,.065,0x94cb34,0,0,-s*.85);continue}
   const off=id===0?.11:id===1?.29*r:.02;
   if(id===0)cone(q,0,.06,0,.15*r,.37*r,.15*r,ready?0xff7423:0xe8ba4b,pi);
   if(id===1)cyl(q,0,.2*r,0,.027,.56*r,.027,0x447431);
   for(let k=0;k<5;k++){const a=k*1.256;const leaf=orb(q,.116*r*sin(a),.14*r+off,.116*r*cos(a),.093*r,.21*r,.066*r,k%2?0x5c9c2f:0x78ad32);
    leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=id===2?1.38:.86}
   if(id===1&&age>=2)for(let k of [-1,1]){orb(q,k*.112,.28*r,.155,.128,.123,.132,ready?0xf24527:0x99be3e);orb(q,k*.112,.4*r,.155,.071,.03,.064,0x438539)}
   if(id===2){const r=.37*growth;for(let k=0;k<8;k++)orb(q,sin(k*pi/4)*.65*r,r*.86,cos(k*pi/4)*.65*r,r*.59,r*.88,r*.59,ready?0xff8a15:age>2?0xf5b523:0x94bb2e);
    cyl(q,0,r*1.85,0,.057,.17,.056,0x507c30,.23)}
 }
 templates.set(key,g);return g
}
function animal(i){
 const chicken=i===0,sheep=i===1,q=new T.Group(),white=chicken?0xfff6d5:sheep?0xfff1cf:0xfff4da,skin=sheep?0x926451:white;
 if(chicken){
   orb(q,0,.42,0,.38,.37,.46,white);orb(q,0,.69,.29,.29,.3,.27,white);
   for(let j=-1;j<=1;j++){orb(q,0,.975,.29+j*.092,.067,.137-j*j*.03,.091,0xe23524);orb(q,.13*j,.64,-.34,.105,.27,.12,j===0?cream:0xffedb2,-.64)}
   cone(q,0,.624,.60,.10,.19,.085,0xff9d1b,pi/2);orb(q,0,.508,.51,.069,.12,.05,0xd93524);
   for(let k of [-1,1]){orb(q,k*.174,.74,.50,.044,.053,.034,0x342027);orb(q,k*.34,.47,-.01,.093,.2,.286,0xffd595,-.4);cyl(q,k*.143,.12,.08,.04,.23,.04,0xf4981a);orb(q,k*.143,.06,.15,.086,.045,.145,0xffa620)}
 }else{
  orb(q,0,.69,0,.50,.49,.65,white);orb(q,0,.91,.55,.39,.375,.33,skin);
  if(sheep){
   for(let j=0;j<16;j++){let a=j*2.4;orb(q,.36*sin(a),.65+.29*sin(j*1.91),.49*cos(a),.245,.27,.248,0xfff6e4)}
   for(let j=-1;j<=1;j++)orb(q,.19*j,1.214,.55,.165,.15,.20,white)
  }else{
    for(let k of [-1,1]){orb(q,.39*k,.73,.03,.165,.298,.26,0x49302c);cone(q,.22*k,1.33,.53,.081,.26,.086,cream,0,0,-.22*k)}
    orb(q,.205,.97,.751,.163,.186,.12,0x533429);orb(q,0,1.075,-.17,.295,.131,.32,0x503635)
  }
  for(let k of [-1,1]){
    for(let j of [-1,1]){cyl(q,k*.3,.27,j*.33,.108,.45,.105,skin);cyl(q,k*.3,.099,j*.33,.121,.165,.12,0x583b32)}
    orb(q,k*.405,1.06,.53,.179,.098,.113,skin,0,0,k*.23);orb(q,k*.165,.94,.858,.043,.058,.035,0x281823);
    orb(q,k*.158,.962,.888,.012,.015,.011,0xfff9da)
  }
  orb(q,0,.761,.836,.243,.164,.157,sheep?0xdfb288:0xf8ae93);
  for(let k of [-1,1])orb(q,.09*k,.79,.977,.029,.027,.022,0x654037)
  cyl(q,0,.564,.35,.342,.099,.34,0xdb3926);orb(q,0,.439,.658,.09,.099,.083,0xfac633)
 }
 return q
}
const herd=[[3.02,1.46],[5.51,2.24],[3.58,3.33]].map(([x,z],i)=>{
 const t=target('pet',i,x,z,.56,.74),g=group(x,.024,z);t.g=g;t.pet=animal(i);t.pet.scale.setScalar([.48,.65,.76][i]);t.y=[.34,.5,.51][i];g.add(t.pet);shadow(g,.05,0,[.48,.65,.75][i],[.34,.49,.57][i]);
 t.heart=glint(g);t.baseX=x;t.baseZ=z;return t
});
const marker=part('ring',scene,0,.158,0,.54,.54,.54,0xf8e274,pi/2);marker.visible=false;
const weatherDrops=new T.BufferGeometry(),coords=new Float32Array(950*3);
for(let i=0;i<coords.length;i+=3){coords[i]=rand()*22-11;coords[i+1]=rand()*12;coords[i+2]=rand()*18-9}
weatherDrops.setAttribute('position',new T.BufferAttribute(coords,3));const drops=new T.Points(weatherDrops,new T.PointsMaterial({size:.042,color:0xf1ffff,transparent:true,opacity:.75}));scene.add(drops);
function updateFarm(){
 Wardrobe.wear(boy,S.look,S.eye);
 plots.forEach((t,i)=>{const p=S.plots[i];t.mud.material.color.set(p.wet?0x6b4334:0xb1764d);
 const tag=p.id+'-'+p.age;if(t.last!==tag){t.plant.clear();if(p.id>=0)t.plant.add(plant(p.id,p.age).clone());t.last=tag}
 t.star.visible=!little&&p.id>=0&&p.age>=crops[p.id][2]});
 herd.forEach((t,i)=>{t.g.visible=S.animals[i].own;t.heart.visible=!little&&S.animals[i].ready});
 drops.visible=rain();sun.intensity=rain()?.97:1.83;hemi.color.set(rain()?0xc0e8ff:0xfff4e9)
}

// garden
// Ambient occlusion under roofs, planting beds and the fence.
for(const [x,z,r,b] of [[-3.55,-2.75,3.22,1.45],[4.68,-2.62,2.82,1.46],[.37,-2.45,1.57,1],[-7.23,.83,1.24,1.07],[-3.45,2.08,3.87,2.77],[-7.94,4,1.88,1.26],[7.66,4.84,1.64,1.26]])shadow(scene,x,z,r,b,.029);
// Project the equipped, animated skinned silhouette on the grass. Write only
// once per pixel so overlapping parts cannot make dark bands on the ground.
const castInk=new T.MeshBasicMaterial({color:0x56352b,transparent:true,opacity:.28,side:T.FrontSide,depthWrite:false,stencilWrite:true,stencilRef:1,stencilFunc:T.NotEqualStencilFunc,stencilZPass:T.ReplaceStencilOp});
const groundUniform={value:.03};
castInk.onBeforeCompile=sh=>{
 sh.uniforms.footHeight=groundUniform;
 sh.vertexShader='uniform float footHeight;\n'+sh.vertexShader.replace('#include <project_vertex>',`
 vec4 q=modelMatrix*vec4(transformed,1.);
 float altitude=max(0.,q.y-footHeight);
 q.xyz=vec3(q.x+.54*altitude,footHeight,q.z-.31*altitude);
 vec4 mvPosition=viewMatrix*q;
 gl_Position=projectionMatrix*mvPosition;`)
};
const casters=[];
boy.traverse(src=>{
 if(!src.isSkinnedMesh)return;
 const m=new T.SkinnedMesh(src.geometry,castInk);m.bind(src.skeleton,src.bindMatrix);
 m.matrixAutoUpdate=false;m.frustumCulled=false;m.renderOrder=-2;
 m.morphTargetInfluences=src.morphTargetInfluences;
 scene.add(m);casters.push({src,m})
});
const rabbit=group(1.51,.024,-1.86),bun=group(0,0,0,rabbit);
shadow(rabbit,0,.08,.53,.36);
orb(bun,0,.269,0,.227,.276,.212,0xead4b1);
orb(bun,0,.619,0,.316,.275,.282,0xffefcf);
for(const s of [-1,1]){
 orb(bun,s*.143,.939,-.036,.094,.264,.078,0xffebc6,0,0,-s*.26);
 orb(bun,s*.143,.939,.003,.06,.203,.061,0xf3ac96,0,0,-s*.26);
 orb(bun,s*.125,.622,.262,.029,.044,.026,0x492837);
 orb(bun,s*.162,.559,.232,.062,.03,.021,0xffada6);
 orb(bun,s*.148,.069,.087,.105,.067,.147,0xffeac6);
 orb(bun,s*.21,.25,.1,.072,.119,.084,0xffe4ba,0,0,s*.51)
}
orb(bun,0,.543,.285,.032,.022,.025,0xc27053);
cyl(bun,0,.4,0,.242,.098,.229,0xd85b3d);
orb(bun,-.116,.36,.204,.058,.118,.05,0xe9694e,0,0,.34);
let rabbitJump=-5;
const pastry=group(.34,.975,-2.32);
orb(pastry,0,0,0,.39,.065,.28,0xfff2ce);orb(pastry,0,.14,0,.283,.16,.204,0xdd8331);
for(let i=-1;i<=1;i++)orb(pastry,.126*i,.27,.025,.035,.028,.11,0xffe3aa,0,.41);
const steam=Array.from({length:4},()=>orb(scene,0,0,0,.1,.1,.1,0xffedce));
const rewards=[group(-1.33,.08,-2.06),group(-4.73,.01,-1.74),group(3.06,0,3.52)];
cyl(rewards[0],0,.525,0,.026,1.05,.026,brown);
const spinner=group(0,1,.01,rewards[0]);
for(let j=0;j<5;j++){
 const a=2*pi*j/5;
 orb(spinner,.168*sin(a),.168*cos(a),.037,.098,.2,.032,[0xef6658,0xffbf3e,0x8dc464,0x47a2ba,0xed8889][j],.18,0,-a-.39);
}
orb(spinner,0,0,.07,.084,.084,.051,0xffe677);
cyl(rewards[1],0,.18,0,.36,.358,.36,0xa05e37);
for(let j=0;j<15;j++)orb(rewards[1],sin(j*2.4)*.266,.459+.084*cos(j*4),cos(j*2.4)*.243,.108,.136,.088,[0xffe5bf,0xff8e68,0xeb6d76][j%3]);
const pal=bun.clone();pal.scale.setScalar(.64);rewards[2].add(pal);shadow(rewards[2],0,0,.33,.21);
const dials=[];
function dial(parent,height){
 const a=group(0,height,.04,parent);
 a.rotation.x=-.68;
 const rim=box(a,0,0,0,.62,.095,.036,0x633f34);
 const bar=box(a,0,0,.022,.55,.057,.034,0xffdb62);dials.push([a,bar]);return a
}
plots.forEach(t=>dial(t.g,.16).position.z=.49);herd.forEach((t,i)=>dial(t.g,[.83,1.24,1.35][i]));
function meter(i,k){
 const [g,b]=dials[i];g.visible=k>=0;
 if(g.visible){b.scale.x=.55*Math.max(.04,Math.min(1,k));b.position.x=(b.scale.x-.55)*.5}
}
function gardenMotion(dt){
 // Shadow mesh transforms use the same bones and active outfit.
 if(panel!=='coat'){
    hero.updateMatrixWorld(true);groundUniform.value=p.y+.007;
    for(const {src,m} of casters){m.visible=src.visible;if(m.visible)m.matrix.copy(src.matrixWorld)}
 }
 for(let i=0;i<plots.length;i++){
   const t=plots[i],a=S.plots[i],id=a.id;
   const z=id===-1?1:(a.age+(a.progress||0)/9)/crops[id][2],grow=Math.max(0,1-(clock-(t.growAt??-5))*1.7);
   t.plant.scale.setScalar((.69+.085*z)*(1+.17*sin(grow*pi)));
   t.plant.rotation.z=.026*sin(2*clock+i);meter(i,a.wet&&z<1?z:-1)
 }
 for(const t of herd){
   const a=S.animals[t.i],i=t.i,near=pending?.t===t||goal===t||actions.some(k=>k.t===t);
   if(!near&&!panel){const b=clock*.54+i*3;
     t.x+=dt*1.9*(t.baseX+.46*sin(b)-t.x);t.z+=dt*1.9*(t.baseZ+.28*cos(b*1.5)-t.z);
     t.wx=t.g.position.x=t.x;t.wz=t.g.position.z=t.z
   }
   if(near)t.pet.rotation.y=Math.atan2(p.x-t.x,p.z-t.z);
   t.pet.rotation.x=a.fed?.118*(1+sin(clock*6)):0;
   meter(12+i,a.fed&&!a.ready?(a.wait||0)/[16,22,27][i]:-1);
   t.heart.position.y=[.86,1.28,1.43][i]+.06*sin(clock*4+i)
 }
 pastry.visible=!!S.cook;
 steam.forEach((m,i)=>{let u=(clock*.61+.26*i)%1;m.visible=S.cook?.left>0;m.scale.setScalar(.029+.035*sin(u*pi));m.position.set(.36+.16*cos(u*8+i),1.3+.63*u,-2.21)});
 bun.position.y=.016*sin(clock*3)+Math.max(0,1-(clock-rabbitJump)*.9)*Math.abs(sin((clock-rabbitJump)*7))*.38;
 bun.rotation.y=-.45+.31*sin(clock*.8);
 spinner.rotation.z=clock*2;
 rewards.forEach((r,i)=>r.visible=S.served>i);
 pal.rotation.y=clock*.84;pal.position.y=Math.abs(sin(clock*2))*.116
}

// orders
// A choice between instant cash and a slower recipe, with a visible buyer.
const kitchen=[
 {title:'당근빵',need:[0,3],price:58,sec:8},
 {title:'토마토 수프',need:[1,0],price:79,sec:11},
 {title:'호박 파이',need:[2,3],price:104,sec:13},
 {title:'크림 스튜',need:[5,2,1],price:194,sec:16}
];
const badges=['바람개비','꽃바구니','토끼 친구'];
function offer(){return Math.min(S.served%4, S.animals[2].own?3:2)}
function nextOrder(){
 const r=kitchen[offer()];
 const miss=r.need.find(i=>S.bag[i]===0);
 return miss===undefined?'주방에서 '+r.title+' 만들기':items[miss][0]+' 구하기'
}
function tip(){
 if(S.cook)return S.cook.left<=0?kitchen[S.cook.id].title+' 완성 · 주방에서 건네주세요':'요리하는 동안 밭을 쓸어 보세요';
 if(!S.harvest)return '반짝이는 작물을 터치해 보세요';
 if(!S.produce&&S.animals[0].ready)return '닭을 터치해 첫 달걀을 받아 보세요';
 if(!S.served&&S.bag[0]&&S.bag[3])return '왼쪽 주문을 눌러 당근빵을 구워 보세요';
 if(S.plots.some(a=>a.id>=0&&!a.wet&&a.age<crops[a.id][2]))return '우물을 누르면 밭 전체에 물을 줄 수 있어요';
 if(S.animals.some(a=>a.own&&!a.fed&&!a.ready))return '배고픈 동물에게 먹이를 주세요';
 return '여러 칸을 쓸면 한 번에 돌봐요 · 두 손가락으로 확대'
}
function writeOrder(){
 const current=kitchen[S.cook?.id??offer()];
 const text=S.cook?(S.cook.left<=0?'완성 · 건네주기':current.title+' · '+Math.ceil(S.cook.left)+'초'):current.title+' 주문';
 const mini=S.cook?icon(S.cook.left<=0?'check':'food'):current.need.map(i=>'<i style="opacity:'+(S.bag[i]?1:.55)+'">'+icon(items[i][1])+'</i>').join('');
 $('#task').innerHTML='<span>'+text+'</span>'+mini;
 $('#task').classList.toggle('ready',S.cook?S.cook.left<=0:current.need.every(i=>S.bag[i]));
 $('#task').onclick=()=>open('kitchen');
}
function menuKitchen(){
 let html='<h2>달래의 작은 주방</h2>';
 const id=S.cook?.id??offer(),r=kitchen[id];
 if(S.cook){
   html+='<p>토끼 달래가 '+r.title+' 주문을 기다려요.</p><div id="baking"></div>'+big('농장으로 돌아가기','return');return html
 }
 html+='<p>지금 팔면 바로 돈을 받아요. 재료를 모아 요리하면 더 받을 수 있어요. 달래가 좋아하는 오늘의 주문은 12 G를 더 드려요.</p>';
 for(const j of [id,...kitchen.map((_,i)=>i).filter(k=>k!==id)]){
   const menu=kitchen[j],missing=menu.need.filter(i=>!S.bag[i]);
   const extra=id===j?12:0;
   html+='<article class="recipe"><b>'+(extra?'★ ':'')+menu.title+'　'+(menu.price+extra)+' G</b><small>'+menu.sec+'초 · 재료로 팔면 '+menu.need.reduce((a,i)=>a+items[i][2],0)+' G</small><div class="ingredients">'+menu.need.map(i=>'<span class="'+(S.bag[i]?'have':'miss')+'">'+icon(items[i][1])+items[i][0]+' '+S.bag[i]+'</span>').join('')+'<button data-do="cook'+j+'" '+(missing.length?'disabled':'')+'>요리하기</button></div></article>';
 }
 const reward=S.served<3?'다음 선물 · '+badges[S.served]:'달래의 선물 3종을 모두 받았어요';
 return html+'<p>건넨 요리 '+S.served+'개　·　'+reward+'</p>'+big('가방에서 재료 팔기','bag')
}
function baking(){
 const b=$('#baking');if(!b||!S.cook)return;
 const m=S.cook,r=kitchen[m.id];
 if(m.left>0)b.innerHTML='<p>'+r.title+' 만드는 중 · '+Math.ceil(m.left)+'초</p><progress max="'+r.sec+'" value="'+(r.sec-m.left)+'"></progress>';
 else if(!$('#deliver')){
   b.innerHTML='<button class="big" id="deliver">'+r.title+' 건네주기　+'+m.price+' G</button>';
   $('#deliver').onclick=deliver
 }
}
function bake(i){
 const r=kitchen[i];if(!r||S.cook||r.need.some(n=>!S.bag[n]))return;
 r.need.forEach(n=>S.bag[n]--);
 S.cook={id:i,left:r.sec,price:r.price+(i===offer()?12:0)};
 close();commitState();audio.say(guide.cook[i]);sound(548);toast(r.title+' 만들기 시작 · '+r.sec+'초')
}
function deliver(){
 if(!S.cook||S.cook.left>0)return;
 const money=S.cook.price;S.cash+=money;S.sold+=money;S.cook=null;S.served++;
 close();commitState();audio.say(result.delivered);toast('달래가 좋아해요! +'+money+' G'+(badges[S.served-1]?' · '+badges[S.served-1]+' 받음':''));burst(stall,0xffdc74);
 [610,770,915,1210].forEach((f,i)=>setTimeout(()=>sound(f,.22),i*107));rabbitJump=clock;
}
function seconds(a){return Math.max(0,Math.ceil((crops[a.id][2]-a.age)*9-(a.progress||0)))}
let serviceClock=0,saveAt=0;
function live(dt){
 let changed=false;
 for(const t of plots){
   const a=S.plots[t.i];if(a.id<0||a.age>=crops[a.id][2]||!a.wet)continue;
   a.progress=(a.progress||0)+dt*(little?8:1);
   if(a.progress>=9){
      a.age++;a.progress-=9;changed=true;t.growAt=clock;burst(t,0xf3d35f)
   }
 }
 for(const t of herd){
   const a=S.animals[t.i];if(!a.own||!a.fed||a.ready)continue;
   a.wait=(a.wait||0)+dt*(little?6:1);
   if(a.wait>=[16,22,27][t.i]){a.fed=false;a.ready=true;a.wait=0;t.jump=clock;burst(t,0xffbc6b);changed=true}
 }
 if(S.cook?.left>0){
    S.cook.left=Math.max(0,S.cook.left-dt);
    if(!S.cook.left){if(little){serveLittle();return}audio.say(result.ready[S.cook.id]);toast(kitchen[S.cook.id].title+' 완성! 달래가 기다려요');sound(940);changed=true}
 }
 if(changed){commitState();sound(706)}
 if(clock>saveAt){save();saveAt=clock+2}
}
function refreshOrders(){
 if(little)return;
 if(clock>serviceClock){writeOrder();baking();serviceClock=clock+.32}
}
const pickup=(t,item)=>{
 const el=document.createElement('div');el.className='pickup';el.innerHTML=icon(items[item][1])+' +1';document.body.append(el);
 const pt=new V(t.x,t.y+.6,t.z).project(cam),x=(pt.x+1)*innerWidth/2,y=(1-pt.y)*innerHeight/2;
 const bag=$('[data-open="bag"]').getBoundingClientRect();
 el.style.left=x+'px';el.style.top=y+'px';
 const dx=bag.left+bag.width/2-x,dy=bag.top+bag.height/2-y;
 const animation=el.animate([{transform:'translate(-50%,-15%) scale(.45)'},{transform:'translate(-50%,-150%) scale(1.08)',offset:.25},{transform:'translate(-50%,-166%)',offset:.55},{transform:'translate('+dx+'px,'+dy+'px) scale(.36)',opacity:.35}],{duration:990,easing:'ease-in-out'});
 animation.onfinish=()=>el.remove()
}

// touch
// Input is a pencil/finger tap, a single farm stroke or a two-finger zoom.
let actions=[],pending=null,stroke=null,distRun=0,walkSpeed=0,chain=0,flashAt=-5;
const minZoom=()=>Math.max(.64, Math.min(.89,innerWidth/innerHeight*15.6/16.6));
const touches=new Map();let pinch=0,pinchZoom=1;
const pathMarks=Array.from({length:12},()=>{
 const ring=part('ring',scene,0,0,0,.41,.41,.22,0xfff097,pi/2);ring.visible=false;return ring
});
const puffs=Array.from({length:29},(_,i)=>{
 const m=orb(scene,0,0,0,1,1,1,0xe6d5a8);
 m.material=new T.MeshBasicMaterial({color:i%2?0xffe6b9:0xf5d4a0,transparent:true,opacity:0,depthWrite:false});
 m.visible=false;return {m,life:0}
});
let dustIx=0;
function footprint(side){
 const a=hero.rotation.y,l=side*.107;
 if(groundHeight(p.x,p.z)>.1)return;
 for(let i=0;i<5;i++){
   const v=puffs[(dustIx++)%puffs.length],step=.16+rand()*.22;
   v.m.visible=true;v.life=.36+rand()*.16;v.age=0;
   v.dx=rand()*.43-.215-.39*sin(a);v.dz=rand()*.43-.215-.39*cos(a);v.r=.07+.065*rand();
   v.m.position.set(p.x+l*cos(a)-step*sin(a),.065,p.z-l*sin(a)-step*cos(a));
 }
 if(clock-flashAt>.19){sound(120+rand()*27,.049);flashAt=clock}
}
function drift(dt){
 for(const v of puffs)if(v.m.visible){
   v.age+=dt;const k=Math.min(1,v.age/v.life);v.m.material.opacity=.61*(1-k)**1.25;
   v.m.position.addScaledVector(new V(v.dx,.21+.14*k,v.dz),dt);
   v.m.scale.setScalar(v.r*(.38+1.48*Math.sqrt(k)));
   if(k===1)v.m.visible=false
 }
}
function addTouch(e){
 if(little)return playDown(e);
 if(panel||e.button>0)return;
 e.preventDefault();if(e.isTrusted)canvas.setPointerCapture?.(e.pointerId);
 touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size===1){
  const [t,pos]=pick(e);
  stroke={t,pos,x:e.clientX,y:e.clientY,list:t?.type==='plot'?[t]:[],old:e};
  sound(390,.05)
 }else {
   const [a,b]=touches.values();pinch=Math.max(8,Math.hypot(a.x-b.x,a.y-b.y));pinchZoom=zoom;stroke=null;
 }
}
function dragTouch(e){
 if(little)return;
 if(!touches.has(e.pointerId))return;
 const prev=touches.get(e.pointerId);touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(touches.size===2){
    const [a,b]=touches.values();zoom=clamp(pinchZoom*Math.hypot(a.x-b.x,a.y-b.y)/pinch,minZoom(),1.92);return
 }
 if(!stroke?.list.length)return;
 const n=Math.ceil(Math.hypot(e.clientX-prev.x,e.clientY-prev.y)/9);
 for(let j=1;j<=n;j++){
   const [t]=pick({clientX:prev.x+(e.clientX-prev.x)*j/n,clientY:prev.y+(e.clientY-prev.y)*j/n},true);
   if(t?.type==='plot'&&!stroke.list.includes(t)){stroke.list.push(t);sound(340+35*stroke.list.length,.057)}
 }
}
function releaseTouch(e){
 if(little)return playUp(e);
 if(!touches.has(e.pointerId))return;
 if(e.type!=='pointercancel')dragTouch(e);
 touches.delete(e.pointerId);
 if(e.type==='pointercancel'){stroke=null;return}
 if(!stroke||panel)return;
 const {t,pos,list}=stroke;stroke=null;
 if(list.length){schedule(list);return}
 if(t?.type==='pet'||t?.type==='well'){schedule([t]);return}
 cancel();go(t,pos)
}
function bindTouch(){
 for(const event of ['pointerdown','pointerup','click'])window.addEventListener(event,()=>audio.unlock(),true);
 canvas.addEventListener('pointerdown',addTouch);
 canvas.addEventListener('pointermove',dragTouch);
 canvas.addEventListener('pointerup',releaseTouch);
 canvas.addEventListener('pointercancel',releaseTouch);
 canvas.oncontextmenu=e=>e.preventDefault();
 $('#interact').onclick=()=>{cancel();toast('제자리에서 쉴게요')};
 $('#minus').onclick=()=>zoom=clamp(zoom-.19,minZoom(),1.92);
 $('#plus').onclick=()=>zoom=clamp(zoom+.19,minZoom(),1.92);
 $('#fit').onclick=()=>zoom=Math.min(1,innerWidth/innerHeight*15.6/16.68);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){audio.reset();save();touches.clear();stroke=null}});
 window.addEventListener('pagehide',()=>{audio.reset();save()});
}
function mood(t){
 if(t?.type==='plot'){
    const a=S.plots[t.i];return a.id===-1?'plant':a.age>=crops[a.id][2]?'harvest':a.wet?'check':'water'
 }
 if(t?.type==='pet'){
    const a=S.animals[t.i];return a.ready?'take':a.fed?'pat':'feed'
 }
 return t?.type
}
function schedule(list){
 if(!goal&&!pending&&!actions.length)chain=0;
 if(!goal&&!pending&&queue.length)cancel();
 for(const t of list){
   if(t===goal||t===pending?.t||actions.some(b=>b.t===t)||actions.length>=15)continue;
   if(list.length>1&&mood(t)==='check')continue;
   actions.push({t,seed:S.seed})
 }
 if(!pending&&!goal&&!queue.length)nextJob()
}
let chosenSeed=0;
function nextJob(){
 if(!actions.length||panel)return;
 const q=actions.shift();chosenSeed=q.seed;go(q.t)
}
function groundHeight(x,z){return .038+.117*clamp((x+6.45)*5,0,1)*clamp((-1+x*-1)*6,0,1)*clamp((z+.22)*5,0,1)*clamp((4.05-z)*5,0,1)}
function beginAction(t){
 const kind=mood(t);
 if(!['plot','well','pet'].includes(t.type)){work(t);return}
 const clip=kind==='water'||kind==='well'?'Water':t.type==='pet'?'Pat':'Tend';
 const duration=acts[clip].getClip().duration;
 pending={t,kind,clip,duration,time:0,done:false};
 motion(clip);walkSpeed=0;
 if(kind==='pat')t.jump=clock+.25;
 if(clip==='Water')waterTime=.95
}
function stepJobs(dt){
 const a=pending;
 if(!a)return;
 a.time+=dt;
 if(!a.done&&a.time>=a.duration*.52){
   a.done=true;work(a.t);
   if(!little&&a.kind==='harvest'){
      chain++;if(chain>=2){
        const extra=2*Math.min(5,chain-1);S.cash+=extra;commitState();
        toast('연속 수확 × '+chain+'　+'+extra+' G');sound(720+chain*59,.19)
      }
   }else chain=0
 }
 if(a.time>=a.duration-.012){pending=null;waterTime=0;marker.visible=false;nextJob()}
}
function move(dt){
 const target=queue[0];
 if(pending){stepJobs(dt);restTime=0}
 else if(target){
   let dx=target.x-p.x,dz=target.z-p.z,len=Math.hypot(dx,dz);
   if(len>.001)autoHeading=Math.atan2(dx,dz);
   const remain=len+(queue.length>1?2:0);
   const vmax=Math.min(3.42,Math.sqrt(36*remain));
   walkSpeed=Math.min(vmax,walkSpeed+17*dt);
   const d=Math.min(len,Math.max(.52,walkSpeed)*dt);
   if(len>.0001){p.x+=dx*d/len;p.z+=dz*d/len}
   const gait=1.40*(gltf.parser.json.asset.extras?.strideMeters||1.3322);
   let previous=distRun;distRun+=d;
   motion('Run');const run=acts.Run;
   run.setEffectiveTimeScale(0);run.time=(distRun/gait%1)*run.getClip().duration;
   if(Math.floor((previous/gait+.01)*2)!==Math.floor((distRun/gait+.01)*2))footprint(distRun%gait<gait/2?1:-1);
   restTime=0;
   if(len<=d+.003){
      queue.shift();
      if(!queue.length){
         const t=goal;goal=null;marker.visible=false;walkSpeed=0;
         if(t){autoHeading=Math.atan2(t.x-p.x,t.z-p.z);beginAction(t)}
      }
   }
 }else{
   motion('Idle');walkSpeed=0;
   if(actions.length)nextJob();
   if((restTime+=dt)>1.7)autoHeading=.07*sin(clock*.82);
 }
 const theta=autoHeading-hero.rotation.y;
 hero.rotation.y+=Math.atan2(sin(theta),cos(theta))*(1-Math.exp(-dt*(pending?19:15)));
 hero.position.y=groundHeight(p.x,p.z)
}
function markRoute(){
 if(little)return;
 const marks=stroke?.list.length?stroke.list:actions.map(a=>a.t);
 pathMarks.forEach((m,i)=>{
   const t=marks[i];m.visible=Boolean(t);if(t)m.position.set(t.x,t.type==='plot'?.2:.085,t.z)
 });
 const n=actions.length+(pending||goal?1:0),running=!!(queue.length||n);
 $('#interact').hidden=!running;
 if(running)$('#interact').textContent=n>1?'멈추기 · '+n:'멈추기';
 const t=pending?.t||goal;
 $('#hint').textContent=stroke?.list.length?'손을 떼면 '+marks.length+'칸을 차례로 돌봐요':pending?({plant:'씨앗을 심는 중',harvest:'수확하는 중',water:'물 주는 중',well:'우물물 길어 오기',pat:'쓰다듬는 중',take:'생산물 받는 중',feed:'먹이 주는 중',check:'작물을 살피는 중'}[pending.kind]||'돌보는 중'):t?desc(t):running?'달려가는 중':tip()
}

// little
// One suggestion at a time, with free play elsewhere on the farm.
Object.assign(icons,{
 bunny:'<path fill="#fff9e7" d="M9 14C-3 -4 14 -5 16 12H20C22 -5 39 -4 27 14C38 19 33 34 18 34S-2 19 9 14Z"/><path stroke="#f19c8e" stroke-width="3" d="M9 6L12 12M27 6L24 12"/><path stroke-width="3.2" d="M11 21v1m14-1v1"/><path stroke="#ff978e" stroke-width="3" d="M7 25h2m18 0h2"/><path fill="#f37d67" d="M16 24h4l-2 2z"/><path fill="none" d="M14 27q2 2 4-1 2 3 4 1"/>',
 heart:'<path fill="#fe7968" d="M18 32C-12 11 10 -3 18 10C26 -3 48 11 18 32Z"/><path d="M7 15q0-4 4-5" stroke="#fff6d3" fill="none" stroke-width="3"/>',
 water:'<path fill="#72d9f4" d="M18 2C16 8 6 15 6 21a12 12 0 0024 0C30 15 20 8 18 2Z"/><path d="M11 23q-1-3 2-6" stroke="white" stroke-width="3" fill="none"/>',
 bread:'<path fill="#f7bb57" d="M2 22Q0 8 18 7Q36 8 34 22L30 28Q18 32 6 28Z"/><path fill="none" stroke-width="3" stroke="#ad6229" d="M11 10l3 6m5-7l3 6m5-4l2 4"/><path d="M6 21q12 6 24 0" fill="none" stroke="#ffe19f"/>',
 soup:'<path d="M2 16q2 16 16 16t16-16" fill="#fff4d0"/><ellipse cx="18" cy="16" rx="16" ry="5" fill="#f57940"/><path d="M10 10q-4-3 0-6m9 5q-4-3 0-6m8 7q-4-3 0-6" stroke="#be7a42" fill="none"/><path d="M13 16l5-2 6 3" stroke="#8abc5a" stroke-width="3"/>',
 pie:'<path fill="#ee9340" d="M2 16l3 11q13 6 26 0l3-11"/><ellipse cx="18" cy="16" rx="16" ry="8" fill="#ffcc6b"/><path d="M6 13l16 10m-8-14l15 11m-23 0l15-11m-6 14l14-10" stroke="#b46a39"/>',
 stew:'<path fill="#f17250" d="M3 16h30l-4 14H7Z"/><ellipse cx="18" cy="16" rx="15" ry="6" fill="#fff5ca"/><path d="M9 16h2m12-2h2" stroke="#ff982e" stroke-width="4"/><path d="M15 14l3 3" stroke="#76ab51" stroke-width="4"/><path d="M11 8q-4-3 0-6m10 5q-4-3 0-6" fill="none"/>'
});
const dishes=['bread','soup','pie','stew'],spots=$('#tapSpot'),tray=$('#tray'),cue=$('#helpTap'),gate=$('#parents');
let babyTouch=null,gateTimer=0,gateStart=null,partyEnd=-1,lastTap=-1,lastHint='',trayKey='',partyId=0,showTarget=null;
function freeHint(){
 const need=kitchen[offer()].need;
 const i=need.find(i=>!S.bag[i]);
 if(i===undefined||S.cook)return stall;
 if(i>=3)return herd[i-3];
 const same=plots.filter(t=>S.plots[t.i].id===i);
 const score=t=>{const a=S.plots[t.i];return (a.age>=crops[a.id][2]?100:a.wet?20:0)+a.age};
 return same.sort((a,b)=>score(b)-score(a))[0]||plots.find(t=>S.plots[t.i].id===-1)||
  plots.find(t=>mood(t)==='harvest')||plots[0]
}
function seedFor(t){return kitchen[offer()].need.find(i=>i<3&&!S.bag[i]&&!S.plots.some(a=>a.id===i))??(t.i+S.served)%3}
function guidePoint(t){
 const v=t===stall?new V(rabbit.position.x,.41,rabbit.position.z):new V(t.x,t.type==='plot'?.39:t.type==='pet'?[.31,.48,.57][t.i]:t.y,t.z);
 v.project(cam);return {x:(v.x+1)*innerWidth/2,y:(1-v.y)*innerHeight/2}
}
function pictureFor(t){
 if(S.cook)return [dishes[S.cook.id],guide.cooking];
 if(t===stall)return ['bunny',kitchen[offer()].need.every(i=>S.bag[i])?guide.cook[offer()]:guide.hello];
 if(t===well)return ['water',guide.well];
 if(t.type==='plot'){
   const a=S.plots[t.i],id=a.id<0?seedFor(t):a.id;
   return {plant:['bud',guide.plant[id]],check:['sun',guide.check],water:['water',guide.water],harvest:[crops[id][1],guide.harvest[id]]}[mood(t)]
 }
 if(t.type==='pet'){
   return {take:[livestock[t.i][2],guide.take[t.i]],feed:['food',guide.feed[t.i]],pat:['heart',guide.pat]}[mood(t)]
 }
 return t===house?['sun',guide.house]:['heart',guide.barn]
}
function guideFrame(){
 const party=partyEnd>clock,busy=!!(pending||goal||S.cook||party);
 const t=goal||pending?.t||(party?stall:freeHint());
 const pt=guidePoint(t),dish=S.cook?.id??(party?partyId:offer()),req=kitchen[dish].need;
 const status=dish+':'+req.map(i=>+(party||S.cook!==null||S.bag[i]>0)).join('');
 if(status!==trayKey){
   trayKey=status;
   tray.innerHTML='<i>'+icon('bunny')+'</i>'+req.map(i=>'<i data-item="'+i+'" class="'+(party||S.cook||S.bag[i]?'got':'')+'">'+icon(items[i][1])+'</i>').join('');
 }
 const [pic,label]=party?[dishes[partyId],guide.served]:pictureFor(t);
 if(!busy&&!panel&&!gateStart)audio.suggest(label);
 if(pic+label!==lastHint){
   lastHint=pic+label;cue.innerHTML='<i>'+icon(pic)+'</i>'+label;
   cue.animate([{scale:'.93'},{scale:'1.05'},{scale:'1'}],{duration:320});
 }
 showTarget=t;spots.hidden=party||!!panel;spots.classList.toggle('busy',busy);cue.classList.toggle('busy',busy);
 spots.style.left=pt.x+'px';spots.style.top=pt.y+'px'
}
function floatPic(t,id,fly=false,big=false){
 const {x,y}=guidePoint(t),e=document.createElement('div');
 e.className='loots'+(big?' bonus':'');e.innerHTML=icon(id);e.style.left=x+'px';e.style.top=y+'px';$('#nursery').append(e);
 const dest=(tray.querySelector('[data-item="'+items.findIndex(i=>i[1]===id)+'"]')||tray).getBoundingClientRect();
 const anim=e.animate([{transform:'translate(-50%,-50%) scale(.24)'},{transform:'translate(-50%,-128%) scale(1.1)',offset:.32},{transform:'translate(-50%,-149%)',offset:.61},
  {transform:fly?'translate('+(dest.x+dest.width/2-x-32)+'px,'+(dest.y+dest.height/2-y-32)+'px) scale(.56)':'translate(-50%,-182%) scale(.9)',opacity:0}],{duration:big?1750:980,easing:'ease-in-out'});
 anim.onfinish=()=>e.remove()
}
function littleWork(t){
 let pic='heart',toTray=false,color=0xff9c91;
 if(t.type==='plot'){
   const a=S.plots[t.i],i=a.id;
   switch(mood(t)){
    case 'plant':Object.assign(a,{id:seedFor(t),wet:false,age:0,progress:0});pic='bud';color=0x91d754;break;
    case 'harvest':S.bag[i]++;S.harvest++;Object.assign(a,{id:-1,age:0,progress:0,wet:false});pic=items[i][1];toTray=kitchen[offer()].need.includes(i);color=0xffdf52;break;
    case 'water':a.wet=true;pic='water';color=0x62d6ff;break;
    case 'check':a.progress=Math.min(8.95,(a.progress||0)+6);pic='sun';color=0xffdb4a;break
   }
 }else if(t.type==='pet'){
   const a=S.animals[t.i];t.jump=clock;a.love++;
   if(a.ready){S.bag[t.i+3]++;S.produce++;a.ready=false;pic=items[t.i+3][1];toTray=kitchen[offer()].need.includes(t.i+3)}
   else if(!a.fed){a.fed=true;a.wait=0;pic='food'}
   else a.wait=(a.wait||0)+8;
 }else if(t===well){
   pic='water';color=0x62d6ff;for(const q of plots){const a=S.plots[q.i];if(a.id>=0&&!a.wet){a.wet=true;burst(q,color)}}
 }else if(t===stall){
   rabbitJump=clock;
   const id=offer(),r=kitchen[id];
   if(!S.cook&&r.need.every(i=>S.bag[i]>0)){r.need.forEach(i=>S.bag[i]--);S.cook={id,left:2.6,price:0};pic=dishes[id];audio.say(guide.cooking)}
 }else if(t===barn){herd.forEach(t=>t.jump=clock)}
 else if(t===house){pic='sun';$('#morning').animate([{opacity:.3},{opacity:0}],{duration:630})}
 burst(t,color);floatPic(t,pic,toTray);sound(toTray?854:588,.25);commitState()
}
function serveLittle(){
 audio.say(guide.served);
 partyId=S.cook.id;S.cook=null;S.served++;partyEnd=clock+1.85;rabbitJump=clock;
 burst(stall,0xffff83);burst({x:1.51,y:.36,z:-1.86},0xff8880);floatPic(stall,dishes[partyId],false,true);
 [523,659,784,1047].forEach((f,i)=>setTimeout(()=>{if(little)sound(f,.29)},i*116));commitState()
}
function playTap(t,point){
 if(!little||panel||clock-lastTap<.24)return;
 lastTap=clock;
 if(pending||goal||S.cook||clock<partyEnd){if(S.cook||clock<partyEnd)rabbitJump=clock;return}
 if(queue.length)cancel();
 if(t){audio.say(pictureFor(t)[1]);sound(428,.12);schedule([t])}else if(point){go(null,point);burst({x:clamp(point.x,-7.65,7.8),z:clamp(point.z,-1.52,5.04),y:.04},0xffdb6d);sound(470)}
}
function playDown(e){
 if(panel||e.button>0||babyTouch||!e.isPrimary)return;
 e.preventDefault();if(e.isTrusted)canvas.setPointerCapture?.(e.pointerId);
 babyTouch={id:e.pointerId,clientX:e.clientX,clientY:e.clientY};
 sound(360,.07)
}
function playUp(e){
 if(!babyTouch||babyTouch.id!==e.pointerId)return;
 const pt=babyTouch;babyTouch=null;
 if(e.type==='pointercancel'||panel)return;
 const guided=freeHint();
 const finger=$('#finger path'),matrix=finger.getScreenCTM();
 if(matrix&&finger.isPointInFill(new DOMPoint(pt.clientX,pt.clientY).matrixTransform(matrix.inverse())))return playTap(guided);
 const [t,p,road]=pick(pt);
 if(road||t)return playTap(t,p);
 // Let children tap the glowing hint, but never redirect a road or another target.
 const v=guidePoint(guided);
 const radius=guided===stall?spots.clientWidth/2:clamp(innerWidth*.08,58,102);
 if(Math.hypot(pt.clientX-v.x,pt.clientY-v.y)<radius)return playTap(guided);
 playTap(null,p)
}
function switchFarm(kid){
 if(little===kid)return;
 save();if(little)smallState=S;else regularState=S;
 cancel();touches.clear();stroke=null;babyTouch=null;pathMarks.forEach(v=>v.visible=false);
 little=kid;S=kid?smallState:regularState;partyEnd=-1;lastHint=trayKey='';lastTap=-1;
 audio.reset(S.sound);audio.unlock();
 document.body.classList.toggle('little',little);$('#grownups').hidden=true;$('#bubble').style.opacity=0;
 $$('.loots,.pickup').forEach(x=>x.remove());close();zoom=1;p.set(0,.05,1.9);hero.rotation.y=autoHeading=0;update();fit()
}
function stopHold(){clearTimeout(gateTimer);gateStart=null;gate.classList.remove('holding')}
function bindPlay(){
 window.addEventListener('resize',()=>{$$('.loots').forEach(e=>e.remove())});
 cue.onclick=tray.onclick=()=>playTap(freeHint());
 gate.oncontextmenu=e=>e.preventDefault();
 gate.onpointerdown=e=>{
  if(!little||panel||e.button>0||!e.isPrimary||gateStart)return;
  e.preventDefault();gate.setPointerCapture(e.pointerId);
  gateStart={x:e.clientX,y:e.clientY};gate.classList.add('holding');
  gateTimer=setTimeout(()=>{
    stopHold();if(!little||document.hidden)return;
    panel='parents';babyTouch=null;$('#grownups').hidden=false;
    $('#kidSound').textContent=soundLabel();audio.reset()
  },2000)
 };
 gate.onpointermove=e=>{if(gateStart&&Math.hypot(gateStart.x-e.clientX,gateStart.y-e.clientY)>22)stopHold()};
 gate.onlostpointercapture=gate.onpointercancel=gate.onpointerup=stopHold;
 window.addEventListener('blur',()=>{stopHold();babyTouch=null});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){stopHold();babyTouch=null}});
 $('#kidSound').onclick=e=>{toggleSound();e.currentTarget.textContent=soundLabel()};
 $('#normalFarm').onclick=()=>switchFarm(false);
 $('#resumeKid').onclick=()=>{$('#grownups').hidden=true;panel=''};
}

// play
let restTime=0,faceZoom=false;
function zoomFace(yes){
 faceZoom=yes;
 $('#faceZoom').setAttribute('aria-pressed',yes);
 $('#faceZoom').textContent=yes?'전신 보기':'얼굴 확대';
}
$('#faceZoom').onclick=()=>zoomFace(!faceZoom);
let panel='',zoom=1,clock=0,queue=[],goal=null,actionTimer=0,elapsed=0,autoHeading=0,hover=null;
const $card=$('#contents'),modal=$('#pop'),p=hero.position;
const studio=new T.Scene(),softbox=new T.DirectionalLight(0xfff5e4,1.86);
softbox.position.set(-6,9,8);studio.add(softbox,new T.HemisphereLight(0xfff6e8,0xffdfce,2.04));
const wash=document.createElement('canvas');wash.width=16;wash.height=256;
const paper=wash.getContext('2d'),bg=paper.createLinearGradient(0,0,0,256);
bg.addColorStop(0,'#fbe2b6');bg.addColorStop(.57,'#fff3d6');bg.addColorStop(1,'#ebbd85');paper.fillStyle=bg;paper.fillRect(0,0,16,256);
studio.background=new T.CanvasTexture(wash);studio.background.colorSpace=T.SRGBColorSpace;
function save(){try{localStorage.setItem(little?playKey:key,JSON.stringify(S));storageOK=true}catch{storageOK=false}}
function amount(){return S.bag.reduce((s,n,i)=>s+items[i][2]*n,0)}
function quest(){let tasks=[['작물 수확하기',S.harvest,3,20],['동물 생산물 모으기',S.produce,3,30],['가판대에서 판매하기',S.sold,100,40],['젖소 밀키 데려오기',+S.animals[2].own,1,60],['수확의 달인',S.harvest,20,90]];
 const k=S.quests;return tasks[k]||['농장 배송 의뢰',S.sold,300*(k-4),75]}
function update(){
 $('#day').textContent='도토리뜰  ·  '+S.day+'일';
 $('#season').textContent=['새싹의 달','햇살의 달','열매의 달','별빛의 달'][Math.floor((S.day-1)/10)%4]+'　'+(rain()?'비 내림':'맑음');
 $('#weather').innerHTML=icon(rain()?'rain':'sun');$('#balance').innerHTML=icon('coin')+S.cash;
 if(!little)writeOrder();
 $$('#bar [data-seed]').forEach((e,i)=>{e.setAttribute('aria-pressed',i===S.seed);e.querySelector('b').textContent=S.seeds[i]});
 $('#bagCount').textContent=S.bag.reduce((a,b)=>a+b,0);
 updateFarm()
}
function commitState(){update();save()}
function makeButtons(){
 $('#actions').insertAdjacentHTML('beforeend',[['shop','가게'],['food','축사'],['coat','옷장'],['book','일지'],['moon','취침']].map(([id,t])=>'<button class="round" data-open="'+id+'">'+icon(id)+t+'</button>').join(''));
 $('#bar').innerHTML=crops.map(([title,name],i)=>'<button data-seed="'+i+'" title="'+title+' 씨앗">'+icon(name)+title+'<b></b></button>').join('')+'<button data-open="bag">'+icon('bag')+'가방<b id="bagCount"></b></button>';
 $$('[data-open]').forEach(e=>e.onclick=()=>open(e.dataset.open));
 $$('#bar [data-seed]').forEach((e,i)=>e.onclick=()=>{S.seed=i;commitState();sound(530+90*i);toast(crops[i][0]+' 씨앗 선택 · 물을 주면 '+(crops[i][2]*9)+'초')});

}
function cancel(){queue=[];actions=[];pending=null;waterTime=0;goal=null;walkSpeed=0;chain=0;marker.visible=false}
function close(){modal.hidden=true;panel='';hover=null;modal.classList.remove('dress');canvas.focus({preventScroll:true})}
$('#close').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};
const line=(ico,label,tip,cta='',id='',disabled=false)=>'<div class="line">'+icon(ico)+'<span>'+label+'<small>'+tip+'</small></span>'+(cta?'<button data-do="'+id+'" '+(disabled?'disabled':'')+'>'+cta+'</button>':'')+'</div>';
const big=(title,id)=>'<button class="big" data-do="'+id+'">'+title+'</button>';
function open(kind){
 if(little)return;
 if(panel!==kind)audio.say(menu[kind]);
 cancel();panel=kind;modal.hidden=false;modal.classList.toggle('dress',kind==='coat');const gold='　'+S.cash+' G';
 const earned=amount();
 let body='';
 if(kind==='kitchen')body=menuKitchen();else if(kind==='shop'||kind==='bag'){
  body='<h2>'+(kind==='shop'?'나무 가판대':'수확 가방')+gold+'</h2>';
  if(kind==='shop'){
    body+=big('달래의 주방 · 요리와 주문','kitchen');
    body+=crops.map(([nm,id,days,cost,pr],i)=>line(id,nm+' 씨앗 × 3',days*9+'초 재배 · 판매 '+pr+' G',cost*3+' G','buy'+i,S.cash<cost*3)).join('');
    body+=line('food','동물 먹이 × 5','보유 '+S.feed+'개','10 G','feed',S.cash<10);
    if(!S.seeds.some(Boolean)&&S.cash<12&&!earned)body+=big('마을 무료 당근 씨앗 받기','gift')
  }else{
    body+='<p>씨앗 '+S.seeds.reduce((a,b)=>a+b,0)+'개　·　동물 먹이 '+S.feed+'개</p>';
    body+=items.map(([name,id,value],i)=>line(id,name+' × '+S.bag[i],'개당 '+value+' G',S.bag[i]?'판매 '+value+' G':'','sell'+i)).join('');
  }
  body+=earned?big('수확물 모두 판매　+'+earned+' G','sellAll'):'<p>수확한 작물과 동물 생산물은 이곳에서 팔 수 있어요.</p>';
  body+=big(kind==='shop'?'가방 열기':'씨앗과 먹이 사기',kind==='shop'?'bag':'shop')
 }else if(kind==='food'){
   body='<h2>우리 동물들</h2><p>먹이 '+S.feed+'개　·　동물을 터치해 먹이를 주세요. 생산물을 받을 때까지 쓰다듬어 주면 더 빨리 자라요.</p>';
   body+=livestock.map(([name,pr,ico,val,cost],i)=>{
     const a=S.animals[i];return line(ico,name+'　'+(a.own?'♥ '+a.love:'젖소'),a.own?(a.ready?pr+' 수집 가능':a.fed?'먹는 중 · '+Math.max(0,Math.ceil([16,22,27][i]-(a.wait||0)))+'초':'배고파요'):'우유 한 병 44 G',a.own?'돌보러 가기':cost+' G',a.own?'visit'+i:'adopt',!a.own&&S.cash<cost)
   }).join('')+big('먹이 사러 가기','shop')
 }else if(kind==='moon'){
   const dry=S.plots.filter(p=>p.id>=0&&!p.wet&&p.age<crops[p.id][2]).length,hungry=S.animals.filter(a=>a.own&&!a.fed&&!a.ready).length;
   body='<h2>오늘을 마칠까요?</h2>'+line('bud','물 줄 밭 '+dry+'칸','마른 밭은 내일도 그대로예요.')+line('food','배고픈 동물 '+hungry+'마리','먹이를 준 동물이 생산물을 남겨요.')+'<p>내일은 '+((S.day+1)%5===0?'비가 와서 모든 밭에 물이 채워져요.':'맑아요.')+'</p>'+big('잠자고 다음 날로','sleep')
 }else if(kind==='coat'){
    body='<h2>주니퍼 옷장</h2><div id="outfit"></div>'+big('이대로 농장으로','return')
 }else if(kind==='book'){
    let [name,c,n,g]=quest();
    body='<h2>농장 일지</h2><a class="farm-home" href="../">놀이 선택으로 돌아가기</a>'+big('아이 놀이로 돌아가기','little')+big('달래의 주방 · 요리와 주문','kitchen')+line('bud',name+'　'+Math.min(c,n)+' / '+n,'완료 보상 '+g+' G',c>=n?'받기':'','claim')+
    '<p>누적 수확 '+S.harvest+'개　·　동물 생산물 '+S.produce+'개<br>누적 판매 '+S.sold+' G　·　의뢰 '+S.quests+'건 완료</p><h3>하루 보내기</h3><p>빈 밭을 손가락으로 쓸어 씨앗을 여러 개 심어 보세요. 다시 쓸면 물을 줍니다. 우물은 모든 밭에 물을 줘요. 작물은 물을 주면 9초마다 자라고, 자고 일어나도 익어요. 반짝이는 밭을 연속으로 수확하면 추가 동전을 받아요.</p><p>동물에게 먹이를 주고 쓰다듬어 보세요. 달걀은 16초, 양털은 22초, 우유는 27초가 걸려요. 왼쪽 위 주문에서 요리하면 더 높은 값을 받아요. 농장과 주방에서는 조리 시간이 흐릅니다.</p><p>가고 싶은 곳을 터치하고 두 손가락을 벌려 확대하세요. 한 번에 여러 칸을 예약할 수 있어요. 멈추기를 누르면 남은 동작을 취소합니다.</p><h3>저장과 설정</h3><p>한국어 안내는 AI로 만든 음성이에요.</p><p>'+(storageOK?'이 브라우저에 자동 저장 중입니다.':'자동 저장을 사용할 수 없어 파일로 저장해야 합니다.')+'</p>'+big('저장 파일 받기','export')+big('저장 파일 불러오기','load')+big(soundLabel(),'sound')+big('새 농장 시작','reset')
 }else if(kind==='reset'){body='<h2>새 농장 시작</h2><p>지금 농장의 자동 저장 기록을 지웁니다. 먼저 일지에서 저장 파일을 받아 둘 수 있어요.</p>'+big('처음부터 시작','confirm')+big('돌아가기','book')}
 $card.innerHTML=body;$('#card').scrollTop=0;
 if(kind==='kitchen')baking();if(kind==='coat'){zoomFace(false);Wardrobe.menu($('#outfit'),S.look,(look,eye)=>{S.eye=eye;commitState();sound(730)},S.eye)}
 $$('[data-do]').forEach(e=>e.onclick=()=>perform(e.dataset.do));
}
function advance(){
 for(const p of S.plots){if(p.id>=0&&p.wet)p.age=crops[p.id][2];p.wet=false;p.progress=0}
 for(const a of S.animals){if(a.fed)a.ready=true;a.fed=false;a.wait=0}
 if(S.cook)S.cook.left=0;S.day++;if(rain())S.plots.forEach(p=>p.wet=true);
 audio.say(rain()?result.rain:result.morning);
 $('#morning').animate([{opacity:.68},{opacity:0}],{duration:720,easing:'ease-out'});autoHeading=0;p.set(-3.55,.045,-1.08);hero.rotation.y=0;close();commitState();sound(690,.32);toast(S.day+'일 아침 · '+(rain()?'촉촉한 비가 내려요':'좋은 아침이에요!'))
}
function perform(code){
 if(little)return;
 if(code==="little")return switchFarm(true);
 let i=Number(code.slice(-1));sound();
 if(code==='kitchen')return open('kitchen');
 if(code.startsWith('cook'))return bake(i);
 if(code.startsWith('visit')){close();schedule([herd[i]]);return}
 if(code.startsWith('buy')){const fee=crops[i][3]*3;if(S.cash<fee)return;S.cash-=fee;S.seeds[i]+=3;S.seed=i;audio.say(result.supplies);toast(crops[i][0]+' 씨앗 3개를 샀어요')}
 else if(code==='sellAll'){S.cash+=amount();S.sold+=amount();S.bag.fill(0);audio.say(result.sold);sound(840);toast('판매 완료!')}
 else if(code.startsWith('sell')){if(!S.bag[i])return;S.bag[i]--;S.cash+=items[i][2];S.sold+=items[i][2];audio.say(result.sold)}
 else if(code==='adopt'&&S.cash>=105&&!S.animals[2].own){S.animals[2].own=true;S.cash-=105;audio.say(result.adopted);toast(result.adopted)}
 else if(code==='feed'&&S.cash>=10){S.cash-=10;S.feed+=5;audio.say(result.supplies);toast('먹이 5개를 샀어요')}
 else if(code==='gift'&&!S.seeds.some(Boolean)&&S.cash<12&&!amount()){S.seeds[0]+=3;S.seed=0;audio.say(result.supplies)}
 else if(code==='claim'){let [txt,k,n,g]=quest();if(k>=n){S.cash+=g;S.quests++;audio.say(result.reward);sound(960);toast('보상 +'+g+' G')}}
 else if(code==='sleep')return advance();
 else if(code==='return')return close();
 else if(code==='sound')toggleSound();
 else if(code==='confirm'){S=initial();audio.reset(S.sound);p.set(0,.05,1.9);commitState();close();return}
 else if(code==='export'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(S)],{type:'application/json'}));a.href=url;a.download='Acorn-Day'+S.day+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);return}
 else if(code==='load'){$('#import').click();return}
 else if(['shop','bag','book','reset'].includes(code))return open(code);
 commitState();open(panel)
}
$('#import').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>65536)throw Error('size');const next=checked(JSON.parse(await f.text()));S=next;audio.reset(S.sound);commitState();close();toast('농장을 불러왔어요')}catch{toast('저장 파일을 읽지 못했어요')}e.target.value=''};
function desc(t){
 if(!t)return '밭 또는 동물을 눌러 돌보세요';
 if(t.type==='plot'){let a=S.plots[t.i];if(a.id<0)return crops[S.seed][0]+' 심기';let c=crops[a.id];return c[0]+(a.age>=c[2]?' 수확':a.wet?' · 성장까지 '+seconds(a)+'초':' 물 주기')}
 if(t.type==='pet'){let a=S.animals[t.i],c=livestock[t.i];return c[0]+' · '+(a.ready?c[1]+' 받기':a.fed?'쓰다듬기':'먹이 주기')}
 return {house:'집에서 잠자기',shop:'달래의 주방',barn:'축사 보기',well:'밭 전체에 물 주기'}[t.type]
}
const effects=[];
function burst(t,color){
 for(let i=0;i<9;i++){
   const m=part('petal',scene,t.x,t.y+.25,t.z,.06,.09,.06,color);effects.push({m,start:clock,dx:rand()-.5,dz:rand()-.5})
 }
}
function work(t){
 if(!t||panel)return;
 if(little)return littleWork(t);
 if(t.type==='house')return open('moon');
 if(t.type==='shop')return open('kitchen');
 if(t.type==='barn')return open('food');
 if(t.type==='well'){audio.say(result.well);for(const a of S.plots)a.wet=true;plots.forEach(q=>burst(q,0x74d9ff));toast('밭에 물을 가득 줬어요')}
 if(t.type==='plot'){
   const a=S.plots[t.i],i=a.id;
   if(i===-1){
     if(!S.seeds[chosenSeed]){audio.say(result.noSeeds);toast(result.noSeeds);return open('shop')}
     audio.say(result.plant[chosenSeed]);S.seeds[chosenSeed]--;a.id=chosenSeed;a.age=0;a.progress=0;burst(t,0x92d94a);toast(crops[a.id][0]+' 심기 완료'+(a.wet?'':' · 한 번 더 누르면 물을 줘요'))
   }else if(a.age>=crops[i][2]){
      audio.say(result.harvest[i]);S.bag[i]++;S.harvest++;pickup(t,i);a.id=-1;a.age=0;a.progress=0;a.wet=rain();burst(t,0xffcc48);toast(crops[i][0]+' 수확!　+1');sound(933)
    }else if(!a.wet){audio.say(result.water);a.wet=true;a.progress=0;burst(t,0x63c9ff);toast('물을 줬어요 · '+seconds(a)+'초 뒤 수확')}
   else{audio.say(result.check);toast(desc(t)+' · 오늘 물 주기 완료')}
 }
 if(t.type==='pet'){
   const a=S.animals[t.i],c=livestock[t.i];if(!a.own)return;
   if(a.ready){audio.say(result.take[t.i]);a.ready=false;pickup(t,t.i+3);S.bag[t.i+3]++;S.produce++;toast(c[1]+' 획득!　+1');sound(825)}
   else if(a.fed){audio.say(result.pat);a.wait=(a.wait||0)+3;toast('쓰담쓰담 · '+c[0]+'의 기다림이 3초 줄었어요')}
   else if(!S.feed){audio.say(result.noFeed);toast(result.noFeed);return open('shop')}
   else{audio.say(result.feed[t.i]);S.feed--;a.fed=true;a.wait=0;a.love++;toast(c[0]+' 먹이 주기 완료　♥ '+a.love)}
   t.jump=clock;burst(t,0xff7464)
 }
 sound(480);commitState()
}
const valid=t=>t.type!=='pet'||S.animals[t.i].own;
const nearest=()=>interactive.filter(valid).map(t=>[t,Math.hypot(t.wx-p.x,t.wz-p.z)]).sort((a,b)=>a[1]-b[1])[0];
function inside(x,z){return x>=1.65&&x<=7.12&&z>=-.16&&z<=4.3}
function constrain(x,z){x=clamp(x,-7.65,7.8);z=clamp(z,-1.52,5.04);
 if(x<-6.58&&z>-.04&&z<1.53)x=-6.58;
 return {x,z}
}
function go(t,point){
 queue=[];goal=t;
 let dest=constrain(t?t.wx:point.x,t?t.wz:point.z);
 if(t?.type==='pet'){dest.x-=.54;dest.z+=.38}
 const enter=inside(dest.x,dest.z),here=inside(p.x,p.z);
 if(enter!==here){
  if(enter){if(p.x>7.12&&p.z>-.16&&p.z<4.3)queue.push({x:p.x,z:-.72},{x:1.07,z:-.72});else if(p.x>1.44)queue.push({x:1.07,z:p.z});queue.push({x:1.05,z:2.09},{x:2.2,z:2.09})}
  else {queue.push({x:2.2,z:2.09},{x:1.05,z:2.09});if(dest.x>7.12&&dest.z>-.16&&dest.z<4.3)queue.push({x:1.05,z:-.72},{x:dest.x,z:-.72});else if(dest.x>1.65)queue.push({x:1.05,z:dest.z})}
 }else if(!here&&p.x>7.12&&dest.x<=7.12&&p.z>-.16&&p.z<4.3)queue.push({x:p.x,z:-.72},{x:1.05,z:-.72});
 else if(!here&&dest.x>7.12&&p.x<=7.12&&dest.z>-.16&&dest.z<4.3)queue.push({x:1.05,z:p.z},{x:1.05,z:-.72},{x:dest.x,z:-.72});
 else if(!here&&Math.max(p.x,dest.x)>1.65&&(Math.min(p.z,dest.z)<-.1||Math.max(p.z,dest.z)>4.25)&&Math.abs(dest.z-p.z)>.8)queue.push({x:1.05,z:p.z},{x:1.05,z:dest.z});
 queue.push(dest);marker.visible=true;marker.position.set(t?t.x:dest.x,t?.type==='plot'?.196:.07,t?t.z:dest.z)
}
const ray=new T.Raycaster(),plane=new T.Plane(new V(0,1,0),0);
function pick(e,plotsOnly=false){
 const u=e.clientX/innerWidth*2-1,v=1-e.clientY/innerHeight*2;ray.setFromCamera(new T.Vector2(u,v),cam);
 const pos=new V();ray.ray.intersectPlane(plane,pos);
 // Test the actual visible surfaces once per tap, never for interpolated farm strokes.
 if(!plotsOnly){
   if(ray.intersectObject(bun).length)return [stall,pos];
   const kind=surfaceAt(ray);
   if(kind==='road')return [null,pos,true];
   if(structures[kind])return [structures[kind],pos];
 }
 let best=null,sc=1.2;
 for(const t of interactive){
   if(!t.r||!valid(t)||(plotsOnly&&t.type!=='plot'))continue;
   const q=new V(t.x,t.y,t.z).project(cam);
   let cost=t.type==='plot'?Math.max(Math.abs(pos.x-t.x),Math.abs(pos.z+.17-t.z))/.61:Math.hypot((q.x-u)*cam.right,(q.y-v)*cam.top)/t.r;
   const star=t.star||t.heart;
   if(star?.visible){const d=star.getWorldPosition(new V()).project(cam);if(Math.hypot((d.x-u)*cam.right,(d.y-v)*cam.top)<.23)cost=-1}
   if(cost<sc){sc=cost;best=t}
 }
 return [best,pos]
}
function fit(){
 const w=innerWidth,h=innerHeight;
 zoom=Math.max(minZoom(),zoom);
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt(1900000/w/h)));renderer.setSize(w,h,false);
}
window.addEventListener('resize',fit);
let timeLast=performance.now(),stepHUD=0;
function frame(now){
 const dt=Math.min(.065,(now-timeLast)/1000);timeLast=now;clock+=dt;
 if(!panel){move(dt);live(dt)}else{motion('Idle');if(panel==='kitchen')live(dt)}
 refreshOrders();drift(dt);
 if(panel==='coat'){hero.rotation.y=(faceZoom?.38:.56)*sin(clock*1.15);boy.rotation.x=0}
 mixer.update(dt);
 waterTime=Math.max(0,waterTime-dt);
 can.visible=waterTime>0&&!panel;
 can.rotation.x=sin(pi*waterTime/.95)*.89;can.position.y=.68-.13*sin(pi*waterTime/.95);can.position.z=.36;
 drips.forEach((d,i)=>{d.visible=can.visible&&waterTime<.6;let u=(clock*3.5+i*.2)%1;d.position.set(-.365+sin(i*2)*.045,.59-.55*u*u,.61+.23*u)});
 for(const t of herd){const a=clock*.85+t.i*2.2;t.pet.rotation.y=-.42+.48*sin(a);t.pet.rotation.z=.033*sin(3*a);t.pet.position.y=.008+.014*sin(a*3)+.33*Math.max(0,1-(clock-(t.jump??-1))*2.3);t.heart.position.y=1.63+.1*sin(clock*4+t.i)}
 gardenMotion(dt);for(const t of plots){t.star.position.y=(.61)+.044*sin(clock*4+t.i);t.star.rotation.z=.17*sin(clock*2+t.i)}
 for(let i=0;i<puff.length;i++){const o=puff[i],t=(clock*.35+i/6)%1;o.scale.setScalar((1-t)*.16+.05);o.position.set(-5.02+t*t*.88,4.34+t*1.9,-4.81+.08*sin(t*9))}
 if(drops.visible){for(let i=1;i<coords.length;i+=3)coords[i]=(coords[i]-9*dt+12)%12;weatherDrops.attributes.position.needsUpdate=true}
 for(let i=effects.length-1;i>=0;i--){let f=effects[i],v=(clock-f.start)*1.23;f.m.position.y+=dt*4*(1.1-2*v);f.m.position.x+=f.dx*dt*2;f.m.position.z+=f.dz*dt*2;f.m.scale.multiplyScalar(.978);if(v>1){scene.remove(f.m);effects.splice(i,1)}}
 const ar=innerWidth/innerHeight,closet=panel==='coat',portrait=innerWidth<=560;
 const H=closet?(faceZoom?(portrait?1.63:Math.max(.91,1.38/ar)):(portrait?4.5:Math.max(2.75,2.58/ar))):little?Math.max(11.64,16.68/ar):Math.max(11.64,Math.min(15.6,16.68/ar))/Math.max(zoom,ar*10.9/34);
 cam.top=H/2;cam.bottom=-H/2;cam.right=H*ar/2;cam.left=-cam.right;cam.updateProjectionMatrix();
 const ax=closet?p.x+(portrait?0:cam.right*.32):clamp(p.x,-Math.max(0,8.85-cam.right),Math.max(0,8.85-cam.right));
 const az=closet?p.z:-.19+clamp(p.z*.83,-Math.max(0,5.72-cam.top),Math.max(0,5.72-cam.top));
 const ay=closet?p.y+(faceZoom?(portrait?1.012:1.407):(portrait?-.165:.925)):.15;
 cam.position.set(ax,ay+(closet?(faceZoom?.87:2.4):16.2),az+18.3);cam.lookAt(ax,ay,az);
 if(now>stepHUD){markRoute();
   stepHUD=now+100
 }
 const stage=closet?studio:scene;if(hero.parent!==stage)stage.add(hero);
 renderer.render(stage,cam);if(little)guideFrame();requestAnimationFrame(frame);
}
makeButtons();bindTouch();bindPlay();update();fit();frame(performance.now());$('#loading').hidden=true;document.body.dataset.ready='yes';

})().catch(e=>{console.error(e);document.body.dataset.ready='error';document.querySelector('#progress').textContent='농장을 열지 못했어요 · '+e.message})
