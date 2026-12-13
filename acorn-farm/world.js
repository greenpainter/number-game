import * as T from '../vendor/three.module.js';

const scene=new T.Scene(),cam=new T.OrthographicCamera(-10,10,6,-6,.1,100);
const hemi=new T.HemisphereLight(0xfff6e9,0xfad6c4,1.93),sun=new T.DirectionalLight(0xffefdb,1.83);
sun.position.set(-7,13,6);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-15,right:15,top:14,bottom:-14,near:.5,far:45});sun.shadow.normalBias=.016;sun.shadow.bias=-.00025;
scene.add(hemi,sun);scene.background=new T.Color(0x9bc971);
const V=T.Vector3,pi=Math.PI,sin=Math.sin,cos=Math.cos;
let rng=365;function rand(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng/4294967296}
const choose=a=>a[Math.floor(rand()*a.length)],brown=0x915632,wood=0xc98749,cream=0xffe1a0,dark=0x58342a,leafGreen=0x599643;
const G={box:new T.BoxGeometry(),orb:new T.SphereGeometry(1,11,7),rock:new T.SphereGeometry(1,7,4),soft:new T.SphereGeometry(1,9,6),cyl:new T.CylinderGeometry(1,1,1,12),cone:new T.ConeGeometry(1,1,10),petal:new T.OctahedronGeometry(1),ring:new T.TorusGeometry(1,.135,7,28)};
const batch={},dummy=new T.Object3D(),mats=new Map(),world=new T.Group();scene.add(world);
// A batch mixes scenery, roads and buildings. Keep the owner's name per instance.
let surface=null;
const material=new T.MeshLambertMaterial({side:T.DoubleSide});
function mat(c){if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));return mats.get(c)}
function part(kind,p,x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
 const obj=p===world?dummy:new T.Mesh(G[kind],mat(c));
 obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);
 if(p===world){obj.updateMatrix();(batch[kind]??=[]).push([obj.matrix.clone(),c,surface])}
 else {obj.receiveShadow=true;p.add(obj)}return obj
}
const box=(...a)=>part('box',...a),orb=(...a)=>part('orb',...a),cyl=(...a)=>part('cyl',...a),cone=(...a)=>part('cone',...a),rock=(...a)=>part('rock',...a),soft=(...a)=>part('soft',...a);
function group(x=0,y=0,z=0,parent=scene){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function surfaceAt(ray){
 const hit=ray.intersectObject(world)[0];
 return hit?.object.userData.surfaces[hit.instanceId]??null
}
function commit(){
 for(let [k,items] of Object.entries(batch)){
  const m=new T.InstancedMesh(G[k],material,items.length);
  m.userData.surfaces=items.map(item=>item[2]);
  items.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(c))});
  m.receiveShadow=true;m.castShadow=k!=='petal';m.computeBoundingSphere();world.add(m)
 }
}
const W=world;
box(W,-3,-.44,0,24,.86,46,0x9bbc65);
box(W,16,-.44,0,10,.86,32,0x94c15b);
box(W,10,-.34,0,3,.3,34,0x4bb9b3);
for(let i=0;i<70;i++){
 let z=-13+.42*i;
 for(let x of [8.86,11.23]){
  let o=.21*sin(z*.93)+.11*cos(z*2);soft(W,x+o,-.32,z,.52,.38,.67,choose([0x85b557,0x93bc53,0x75aa5a]));
  if(rand()<.6)rock(W,x+(x<10?.42:-.44)+o,-.16,z,.25,.27,.32,choose([0xb1b79c,0x938f75,0xc5b894]))
 }
 box(W,9.47+rand()*1.11,-.18,z,.18+rand()*.35,.014,.036,0x9be2d4)
}
for(let i=0;i<1120;i++){let x=rand()*21-12.2,z=rand()*21-10; if(x>8.59)continue;
 cyl(W,x,-.018+rand()*.012,z,.14+rand()*.64,.022,.14+rand()*.46,choose([0x9ebf67,0x98b965,0x93b462,0x99b964,0xa6c66f]))
}
function path(x,z,r){cyl(W,x,.004+rand()*.006,z,r,.023,r*.97,choose([0xe1b47b,0xe8c184,0xe9be85,0xe8bb80]));for(let i=0;i<3;i++)rock(W,x+(rand()-.5)*r*1.4,.024,z+(rand()-.5)*r*1.34,.03+rand()*.07,.014,.048,choose([0xd2a266,0xfdd992]))}
surface='road';
for(let z=-4;z<11;z+=.29)path(.18*cos(z*.86),z,.77+rand()*.15);
for(let x=-8.5;x<6.7;x+=.32)path(x,-1.02+.08*cos(x),.62+rand()*.16);
for(let z=-2.4;z<-1;z+=.25)path(-3.32,z,.83);
for(let i=0;i<65;i++)rock(W,rand()*4-5.7,.03,-1.3+rand()*.4,.09,.018,.08,0xc79763);
surface=null;
function flower(x,z,sz,col){
 const h=.2*sz;
 cyl(W,x,h*.5,z,.018*sz,h,.018*sz,0x54883f);
 for(let j=0;j<5;j++)orb(W,x+sin(j*1.256)*h*.34,h,z+cos(j*1.256)*h*.34,h*.24,h*.19,h*.25,col);
 orb(W,x,h+.026,z,h*.25,h*.23,h*.25,0xffc831)
}
function bush(x,z,r){
 const colors=[0x557e56,0x77a454,0x95b95d,0x8dae59];
 for(let j=0;j<5;j++){
    let a=j*2.4;
    orb(W,x+r*.48*sin(a),r*(.41+j*.14),z+r*.42*cos(a),r*.76,r*(.58+j*.033),r*.81,colors[Math.min(3,j)]);
 }
}
function tree(x,z,r,kind){
 r*=.9;
 cyl(W,x,.74*r,z,.207*r,1.48*r,.207*r,0x855038);
 for(let s of [-1,1])cyl(W,x+s*.32*r,1.05*r,z,.124*r,1.11*r,.124*r,0x905637,0,0,s*.77);
 if(kind===0){
   for(let i=0;i<4;i++){
     const radius=(.85-i*.143)*r;
     cone(W,x,(1.57+i*.54)*r,z,radius,1.55*r,radius,[0x316752,0x428161,0x529a75,0x7ab580][i]);
     for(let j=0;j<7;j++){
       const a=j*.898+i*.42;
       orb(W,x+radius*.63*sin(a),(1.22+i*.55)*r,z+radius*.63*cos(a),radius*.45,r*.43,radius*.42,[0x336d58,0x468867,0x579c74,0x78ac78][i],.23*cos(a),0,-.23*sin(a))
     }
   }
 }else{
   const col=kind===1?[0x386948,0x5e9351,0x84af59,0xaecc69]:[0xa94831,0xd67139,0xf29a4d,0xf7b756];
   orb(W,x,1.8*r,z,1.11*r,1.18*r,1.14*r,col[0]);
   for(let j=0;j<19;j++){
    const a=2.4*j,k=j/19,rad=r*(.85-.5*k*k);
    orb(W,x+rad*sin(a),(1.28+1.46*k)*r,z+rad*cos(a),.52*r,.59*r,.55*r,col[1+Math.floor(k*3)]);
   }
   orb(W,x,2.88*r,z,.758*r,.62*r,.75*r,col[3]);
   if(kind===1)for(let j=0;j<12;j++){
     const a=j*1.88,xx=x+1.31*r*sin(a),zz=z+1.31*r*cos(a),y=(1.53+.74*rand())*r;
     orb(W,xx,y,zz,.104*r,.108*r,.104*r,0xd74831);orb(W,xx+.027,y+.105*r,zz,.073,.022,.031,0x538b3a,0,a,.61)
   }
 }
}
for(let i=0;i<20;i++){tree(i*1.67-16,-8.1-rand()*2,.7+rand()*.66,i%4===1?2:i%2);bush(i*1.3-12,-6.7,.8)}
for(let j=0;j<12;j++){let z=j*1.64-7.9;tree(-9-rand()*1.6,z,.82+rand()*.36,j%3);tree(12+.3*sin(z),z,.93,j%2)}
for(let [x,z,r,k] of [[-7.67,-4.3,1.13,1],[7.47,-4.32,1.04,0],[-8.15,5.6,.98,0],[8.36,6.6,1.03,1],[-6.31,7.76,.86,2],[2.43,-5.5,.95,1]])tree(x,z,r,k);
for(let i=0;i<30;i++){let x=-8.3+rand()*16,z=5.98+rand()*3;bush(x,z,.32+rand()*.61)}
for(let i=0;i<1000;i++){
 const x=rand()*18-9.5,z=rand()*16-7;
 if(Math.abs(x)<.93||Math.abs(z+1)<.74||(x>-6.47&&x<-1&&z<4.06&&z>-.2)||(z<-1.7&&Math.abs(x)<6))continue;
 const s=.55+rand()*.66;
 if(i%6===0)flower(x,z,s,choose([0xfffeea,0xffbb26,0xff754c,0xfff4dc]));
 else for(let k=-1;k<=1;k++)part('petal',W,x+k*.044,.053*s,z,.038,.099*s,.032,choose([0x67a144,0x77b844,0xc0d950]),.21,0,-.4*k)
}
function fence(x,z,n,spacing,axis=0){
 const pt=(a,b)=>[x+(axis?0:a*spacing),b,z+(axis?a*spacing:0)];
 for(let i=0;i<=n;i++){
   box(W,...pt(i,.41),.125,.716,.125,wood);box(W,...pt(i,.772),.174,.077,.174,0xfbd795);
   if(i!==n)for(let h of [.255,.535])box(W,...pt(i+.5,h),axis?.092:spacing,.132,axis?spacing:.092,h>.5?0xe0a156:0xc47b3a)
 }
}
fence(-8.42,-6.1,14,1.17);fence(-8.35,-5.8,10,1.14,1);
fence(1.68,-.08,5,1.08);fence(7.08,-.08,4,1.09,1);fence(1.68,4.28,5,1.08);
fence(1.68,-.08,1,1.09,1);fence(1.68,3.19,1,1.09,1);
for(let i=0;i<12;i++){let x=-6.55+rand()*5.5;flower(x,4.21+rand()*.3,1.16,choose([0xffecbe,0xf38748,0xffbc34]))}
function cottage(x,z,s,barn){
 const b=barn?0xb64a32:0xffdb96,frame=0x8b482a,roof=barn?[0x42656b,0x4d7674,0x537f78]:[0xb7503d,0xc45845,0xd06649];
 const B=(dx,y,dz,w,h,d,c,...rot)=>box(W,x+s*dx,s*y,z+s*dz,s*w,s*h,s*d,c,...rot);
 B(0,1.26,0,4.3,2.49,3.14,b);
 B(0,.18,0,4.5,.38,3.4,0x957463);
 for(let j=0;j<12;j++)B(0,2.42+j*.134,0,4.5-j*.35,.14,3.14,j%2?b:barn?0xb95436:0xf9d087);
 for(let k of [-1,1]){
  B(2.06*k,1.35,1.6,.17,2.29,.17,frame);
  B(1.20*k,3.19,0,3.11,.22,3.98,dark,0,0,-.63*k);
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    let a=.18+i*.305;
    const tile=roof[(i+j+Math.floor(rand()*2))%3];
    B(k*a,4.20-.727*a,-1.73+.49*j,.46,.156,.494,tile,0,0,-k*.58);
    orb(W,x+k*(a+.111)*s,s*(4.20-.727*a),z+(-1.73+.49*j)*s,.186*s,.093*s,.256*s,tile,0,0,-k*.63)
  }
  B(1.25*k,3.20,2,3.16,.20,.16,cream,0,0,-k*.63);
  B(1.24*k,3.08,1.91,3.15,.11,.19,frame,0,0,-k*.63);
 }
 B(0,4.155,0,.32,.21,4.12,roof[0]);B(0,2.34,1.64,4.4,.15,.14,frame);
 B(0,1.19,1.67,1.34,2.09,.22,dark);
 for(let j=0;j<6;j++)B((j-2.5)*.187,1.175,1.805,.183,1.94,.09,barn?0x935735:0x388477);
 B(0,1.97,1.88,1.18,.095,.086,barn?cream:0x2a615c);B(0,.44,1.88,1.18,.12,.086,barn?cream:0x28564d);
 if(barn)for(let k of [-1,1])B(0,1.21,1.89,1.9,.104,.079,cream,0,0,.92*k);
 else{B(0,1.64,1.86,.59,.43,.07,0xffc549);B(0,1.64,1.91,.045,.49,.06,brown);B(0,1.64,1.91,.64,.045,.06,brown);orb(W,x+.37*s,1.05*s,z+1.93*s,.083,.083,.083,0xffbe26)}
 B(0,.135,2,1.96,.235,.67,0xb47a4b);B(0,.061,2.48,2.18,.115,.37,wood);
 for(let k of [-1,1]){
  B(k*1.37,1.38,1.63,1.04,1.13,.14,frame);B(k*1.37,1.38,1.72,.86,.90,.06,0xffcf63);
  B(k*1.37,1.38,1.79,.067,.93,.08,cream);B(k*1.37,1.38,1.79,.90,.076,.08,cream);
  B(k*1.37,.83,1.82,1.10,.23,.38,wood);
  for(let j=0;j<5;j++){soft(W,x+(k*1.37-.4+j*.2)*s,1*s,z+1.88*s,.14*s,.15*s,.145*s,0x5b8f38);orb(W,x+(k*1.37-.4+j*.2)*s,1.1*s,z+1.98*s,.092*s,.096*s,.091*s,j%2?0xff593d:0xffe976)}
 }
 part('ring',W,x,3.03*s,z+1.67*s,.401*s,.401*s,.46*s,frame);
 cyl(W,x,3.03*s,z+1.66*s,.387*s,.078*s,.387*s,0xffc752,pi/2);B(0,3.03,1.73,.072,.75,.075,frame);B(0,3.03,1.73,.75,.072,.075,frame);
// Warm timber fascia, handmade scalloped roof courses and flower boxes.
 for(const k of [-1,1]){
  for(let j=0;j<11;j++){
   const q=.11+.211*j;
   B(k*q,4.05-q*.725,2.075,.103,.067,.037,0xf4c684,0,0,-.63*k)
  }
  B(k*1.98,1.29,1.74,.046,2.18,.034,0xbb7750);
  B(k*.73,1.28,1.71,.071,2.28,.079,0x6a3829);
  for(let j=0;j<4;j++){
   const dx=k*1.37-.386+.256*j,dy=.998+.088*cos(j*1.8);
   orb(W,x+s*dx,s*dy,z+2.02*s,.131*s,.122*s,.122*s,0x608240);
   for(let f=0;f<5;f++)orb(W,x+s*(dx+.073*sin(f*1.257)),s*(dy+.07*cos(f*1.257)),z+s*2.14,.053*s,.054*s,.043*s,j%2?0xf48276:0xffefcd);
   orb(W,x+s*dx,s*dy,z+2.18*s,.048*s,.048*s,.045*s,0xffb934)
  }
 }
 if(!barn){
   for(let k of [-1,1]){
    B(k*.829,1.63,1.996,.044,.364,.053,0x5f3b33);
    B(k*.829,1.45,2.003,.238,.28,.221,0xffc34e);
    B(k*.829,1.274,2.003,.26,.076,.249,0x85523d);
    cone(W,x+s*k*.829,s*1.67,z+2.003*s,.199*s,.194*s,.19*s,0x723e2a)
   }
   for(let i=0;i<14;i++){
     let a=2*pi*i/14;
     orb(W,x+.284*s*sin(a),s*(1.27+.284*cos(a)),z+s*1.944,.095*s,.095*s,.082*s,i%2?0x43916c:0x89ae5e);
     if(i%3===1)orb(W,x+.284*s*sin(a),s*(1.27+.284*cos(a)),z+s*2.01,.055*s,.063*s,.05*s,0xdf4a3c)
   }
 }

 if(!barn){B(-1.47,3.47,-.7,.56,1.89,.56,0x9c4e34);B(-1.47,4.38,-.7,.68,.2,.68,0xec9257);
  for(let j=0;j<4;j++)B(-1.47,3.55+.2*j,-.7,.566,.028,.565,cream)}
}
surface='house';
cottage(-3.55,-4.05,.865,false);
surface='barn';
cottage(4.68,-3.78,.74,true);
surface=null;
const puff=Array.from({length:6},()=>orb(scene,0,0,0,.2,.2,.2,0xfff5db));
function bale(x,z,s){cyl(W,x,.39*s,z,.45*s,.80*s,.45*s,0xeab13b);for(const h of [.22,.6])cyl(W,x,h*s,z,.457*s,.05*s,.457*s,0xb56f2e)}
bale(6.84,-2.46,.86);bale(6.15,-2.07,.62);bale(6.47,.51,.62);
for(const [x,z] of [[-6.23,-2.48],[-6.5,-2.02],[-1.33,-2.23],[1.96,-2.15],[2.56,-2.26],[-6.96,3.9],[7.65,3.8]])bush(x,z,.51);
// Waxed canvas awning with split battens, a pastry plaque and a shaded counter.
surface='shop';
const centre=.37;
for(const s of [-1,1]){
 box(W,centre+s*.956,1,-3.38,.098,2,.107,brown);
 box(W,centre+s*.956,1.62,-2.89,.08,.086,1.32,wood,.28);
 orb(W,centre+s*.959,2.18,-3.77,.083,.104,.083,0xeac687)
}
box(W,centre,2.139,-3.81,2.269,.096,.114,0x8d4d32);
for(let j=0;j<9;j++){
 const x=centre+(j-4)*.242,c=j%2?0xffeac8:0xba5150;
 for(let k=0;k<8;k++){
   const u=(k+.5)/8;
   box(W,x,2.162-.23*u-.301*u*u,-3.801+1.403*u,.243,.053,.203,c,Math.atan((.23+.602*u)/1.403))
 }
 orb(W,x,1.623,-2.399,.121,.141,.052,j%2?0xf2d7a0:0xa44341);
 box(W,x,1.629,-2.41,.242,.076,.069,c)
}
box(W,centre,.43,-2.94,2.04,.86,.83,0x96503a);box(W,centre,.884,-2.94,2.18,.109,.93,dark);
for(let j=0;j<9;j++)box(W,centre+(j-4)*.224,.421,-2.507,.208,.715,.05,j%2?0xc97d42:0xe3a264);
for(const h of [.086,.773])box(W,centre,h,-2.457,2.112,.079,.07,0x915232);
for(let j=0;j<24;j++){
 const x=centre+((j%8)-3.5)*.24,z=-3.117+Math.floor(j/8)*.234;
 orb(W,x,1.024,z,.117,.109,.112,[0xd4462a,0x90a537,0xef992d][j%3]);
 orb(W,x+.03,1.125,z,.061,.019,.03,0x5c8335,0,j*.51,.51)
}
for(let j=-1;j<=1;j++)box(W,centre+j*.787,.953,-2.52,.7,.099,.057,0xb87538);
// Golden wheat on an enamel medallion.
function bakerySign(x,y,z){
 orb(W,x,y,z,.322,.291,.045,0xdca555);orb(W,x,y+.012,z+.023,.276,.247,.048,0x345c50);
 box(W,x,y+.004,z+.069,.021,.338,.03,0xfed689);
 for(let i=0;i<3;i++)for(let s of [-1,1])orb(W,x+s*.058,y-.087+i*.086,z+.086,.036,.062,.021,0xffe3a1,0,0,-s*.71)
}
bakerySign(centre,2.134,-2.738);
surface='well';
const waterX=-7.152;
cyl(W,waterX,.31,.76,.62,.61,.62,0x786048);cyl(W,waterX,.612,.76,.504,.03,.504,0x49b4bc);
for(let k=0;k<3;k++)for(let j=0;j<12;j++){
 const a=(j+.5*(k%2))*pi/6;
 box(W,waterX+.56*sin(a),.129+.215*k,.76+.56*cos(a),.301,.201,.217,k===2?0xe2bc83:(j+k)%2?0xb99771:0xb08b63,0,a)
}
for(let s of [-1,1]){
 box(W,waterX+s*.552,1,.76,.094,1.135,.099,brown);
 box(W,waterX+s*.359,1.642,.76,.853,.089,1.33,0x386f70,0,0,-s*.521);
 for(let j=0;j<5;j++)for(let k=0;k<3;k++)orb(W,waterX+s*(.142+k*.235),1.815-.134*k,.76+(j-2)*.252,.204,.064,.143,[0x407d7b,0x448985,0x57928b][k],0,0,-s*.53);
 box(W,waterX+s*.34,1.621,1.411,.878,.069,.059,0xd49c54,0,0,-s*.52)
}
box(W,waterX,1.294,.76,1.335,.089,.109,wood);cyl(W,waterX,.963,.76,.018,.702,.018,brown);
cyl(W,waterX,.744,.76,.139,.214,.139,wood);cyl(W,waterX,.821,.76,.147,.039,.147,dark);

surface=null;
for(let j=0;j<12;j++){const x=-5.47+(j%4)*1.28,z=.595+Math.floor(j/4)*1.27;
 box(W,x,.019,z,1.29,.056,1.28,0x844b2d);for(let t=0;t<9;t++)rock(W,x+(rand()-.5)*1.12,.095,z+(rand()-.5)*1.11,.042,.051,.046,0xbe854d)
}
for(let s of [-1,1]){box(W,-3.55,.09,1.87+s*1.98,5.48,.16,.14,0xbb763f);box(W,-3.55+s*2.67,.09,1.87,.14,.16,3.98,0xc88b52)}
// Complete the view beyond the near hedges when the tablet is held upright.
surface='road';
for(let z=11;z<21;z+=.36)path(.18*cos(z*.86)+.54*sin((z-11)*.72),z,.77+.11*rand());
surface=null;
for(let i=0;i<96;i++){
 const x=rand()*18-9,z=i%2?10.61+8*rand():-10.2-rand()*9;
 if(z<0||Math.abs(x)>1.37){
   soft(W,x,-.33,z,1.44,.36,1.23,choose([0x96b55f,0x9db658,0x8fad60]));
   if(i%3===0)bush(x,z,.38+rand()*.61);
   else flower(x,z,.97,choose([0xffdf7c,0xfff2c8,0xfbb658]))
 }
}
for(let i=0;i<13;i++)for(let k of [-1,1]){
 const x=-9+i*1.53,z=k*(11.4+4.83*rand());
 if(k===1&&Math.abs(x)<1.96)continue;
 const s=.93+rand()*.65;
 cyl(W,x,.77*s,z,.165,1.45*s,.165,brown);
 for(let j=0;j<3;j++)cone(W,x,(1.46+.58*j)*s,z,(1.11-.21*j)*s,1.68*s,(1.11-.21*j)*s,[0x386b4c,0x50845d,0x77a158][j]);
}
commit();

export {scene,cam,hemi,sun,V,pi,sin,cos,rand,brown,cream,mat,part,box,orb,cyl,cone,group,puff,waterX,surfaceAt};
