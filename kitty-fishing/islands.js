import * as T from 'three';
import {part,group,ball,block,tube,ring,lifeRing,rope,stick,bake,pi,cream,red,blue,gold,v} from './forms.js';

const wood='#ab5c31', walnut='#784329', mint='#50b976', green='#98d643', snow='#f0ffff';

function tree(g,x,y,z,r,icy=false) {
  tube(g,wood,x,y+.44*r,z,.102*r,.92*r,.1*r,9);
  if(icy) {
    for(let i=0;i<3;i++){
      const h=y+(.84+i*.4)*r, w=(.66-.11*i)*r;
      tube(g,'#237b88',x,h,z,w,r,.055,10);
      tube(g,snow,x,h+.15*r,z,w*.96,r,.05,10);
    }
  } else {
    ball(g,'#268961',x,y+.86*r,z,.57*r,.48*r,.54*r,10);
    ball(g,x>0?mint:'#7fca42',x,y+1.29*r,z,.62*r,.795*r,.57*r,11);
    ball(g,green,x-.125*r,y+1.62*r,z+.08*r,.485*r,.49*r,.472*r,10);
  }
}

function palm(g,x,y,z,s) {
  const p=group(g,x,y,z);
  p.scale.setScalar(s);
  p.rotation.z=-Math.sin(x*3)*.23;
  for(let i=0;i<7;i++) tube(p,i%2?wood:'#cf8042',.05*Math.sin(i*.6),i*.33,z*.01,.147,.358,.191,11);
  for(let i=0;i<8;i++) {
    const frond=group(p,0,2.1,0);
    frond.rotation.y=i*pi/4;
    const a=i%2?.28:-.16;
    ball(frond,i%2?'#6bc52e':'#32ba68',.63,.21+a,0,.88,.15,.303,12).rotation.z=.37+a;
    ball(frond,i%2?'#81ca32':'#47c74c',1.35,.042+2*a,0,.67,.127,.255,12).rotation.z=-.75+a;
  }
  for(const d of [-1,1]) ball(p,'#ad5824',d*.19,1.91,.135,.219);
}

function beacon(g,x,y,z) {
  const house=group(g,x,y,z);
  tube(house,'#728e9b',0,.143,0,1.15,.286,1.055);
  for(let i=0;i<4;i++){
    tube(house,i%2===0?cream:red,0,.64+i*.772,0,.88-i*.074,.776,.806-i*.074,32);
  }
  tube(house,cream,0,3.388,0,.787,.19,.834);
  tube(house,blue,0,3.515,0,.846,.103);
  tube(house,'#ffdb68',0,3.996,0,.465,.942);
  tube(house,red,0,4.485,0,.729,.234,.601);
  tube(house,red,0,4.765,0,.62,.347,.128);
  ball(house,gold,0,4.988,0,.144);
  for(let i=0;i<10;i++){
    const a=i*pi/5;
    tube(house,blue,Math.sin(a)*.8,3.795,Math.cos(a)*.8,.023,.482,.023,8);
    if(i%2===0) tube(house,blue,Math.sin(a)*.47,3.987,Math.cos(a)*.47,.039,.855,.039,8);
  }
  ring(house,blue,0,4.008,0,.814,.04).rotation.x=pi/2;
  for(const h of [1.51,2.34]){
    ball(house,blue,0,h,.884-h*.076,.161,.161,.039);
    ring(house,'#fed76a',0,h,.905-h*.075,.171,.035);
  }
  block(house,blue,0,.61,.881,.441,.78,.112,.05);
  ball(house,blue,0,.98,.881,.219,.191,.057);
  ball(house,gold,.107,.652,.954,.04);
  house.rotation.y=-.38;
  house.scale.setScalar(.746);
}

function pier(scene) {
  const g=group(scene,-3.87,0,-.29);
  g.rotation.y=.23;
  for(let i=0;i<19;i++){
    block(g,i%3===0?'#de8c43':'#f7ad5b',0,.54,.79-i*.449,1.95,.168,.435,.032);
  }
  for(const side of [-1,1]){
    block(g,wood,.76*side,.36,-3.21,.19,.22,8.46,.02);
    for(let i=0;i<5;i++) {
      const z=.66-i*2;
      tube(g,wood,side*.866,.455,z,.146,1.47);
      tube(g,'#ffc173',side*.866,1.181,z,.151,.035);
      tube(g,walnut,side*.866,1.21,z,.064,.016);
      for(let j=0;j<3;j++) tube(g,'#fcd584',side*.866,.915+.061*j,z,.161,.054);
      if(i<4) rope(g,'#ffda83',[[side*.866,.951,z],[side*.866,.714,z-1],[side*.866,.951,z-2]],.034);
    }
  }
  for(let i=0;i<2;i++){
    const box = group(g,-.344,.991,-.036-i*.957);
    box.rotation.y=.49+i*.35;
    block(box,'#d58136',0,0,0,.692,.7,.692,.029);
    for(let j=0;j<4;j++){
      const face=group(box);
      face.rotation.y=j*pi/2;
      for(const y of [-.294,.294]) block(face,'#ffb559',0,y,.35,.73,.11,.055);
      block(face,'#ffb559',0,0,.353,.779,.096,.055).rotation.z=.67;
    }
  }
  lifeRing(g,.126,1.034,-2.881,.416).rotation.y=.83;
  const hut=group(g,-.26,.55,-6.86);
  block(hut,'#f7834a',0,1,0,3.49,1.999,2.487,.05);
  for(let i=0;i<9;i++) block(hut,'#ffac6a',-1.6+i*.4,1,1.25,.052,1.93,.03,.009);
  for(const x of [-1.67,1.67]) block(hut,cream,x,1,1.28,.135,2.073,.157);
  block(hut,cream,.451,1,1.28,1.036,1.926,.14,.085);
  block(hut,'#279ba7',.451,.931,1.349,.85,1.832,.14);
  ball(hut,gold,.709,.902,1.465,.086);
  for(const x of [-1.093,-.74]) block(hut,'#234676',x,1.226,1.296,.273,.62,.162);
  const gable=new T.Shape();
  gable.moveTo(-1.74,1.93); gable.lineTo(0,2.96); gable.lineTo(1.74,1.93);
  part(hut,new T.ExtrudeGeometry(gable,{depth:2.45,bevelEnabled:false}),'#ff9c47',0,0,-1.22);
  ball(hut,blue,0,2.263,1.247,.221,.221,.041);
  ring(hut,cream,0,2.263,1.259,.205,.043);
  for(const f of [-1,1]){
    block(hut,blue,f*.983,2.442,0,2.294,.215,2.962,.052).rotation.z=-f*.464;
    block(hut,cream,f*.983,2.442,1.467,2.294,.198,.15,.037).rotation.z=-f*.464;
  }
  lifeRing(hut,-.931,.443,1.434,.331);
  return bake(g);
}

function island(scene,x,z,zone) {
  const g = group(scene,x,0,z);
  const ice=zone===2;
  const base=zone===-1?5:zone===2?7:6;
  ball(g,ice?'#94dff6':'#f5b64e',0,-.075,0,base,.803,base*.61,28);
  ball(g,ice?snow:'#ffdc85',0,.074,0,base*.963,.741,base*.59,28);
  ball(g,ice?snow:'#86cc49',-.136,.376,-.313,base*.84,.916,base*.47,22);
  for(let i=0;i<13;i++) {
    const k=i*2.399;
    const x1=Math.cos(k)*base*.93, z1=Math.sin(k)*base*.53;
    const size=.31+.27*(i%4);
    ball(g,ice?'#85caee':i%2?'#859aa4':'#a5a89b',x1,.02,z1,size,.758*size,.8*size,9);
    if(ice) ball(g,snow,x1,.362*size,z1,.945*size,.545*size,.748*size,9);
    else if(i%2) ball(g,mint,x1*.91,.635,z1*.84,size,.62*size,.86*size,10);
  }
  if(zone===1) {
    for (const [a,b,s] of [[-3.58,-.28,1.04],[2.55,.914,1.48],[-2.41,.44,1.37],[3.92,-.141,.92]]) palm(g,a,.96,b,s);
    for (let i=0; i<8;i++){
      const c=i%2?'#ff8367':'#fe6e92';
      const coral=group(g,-4+i*1.1,.1,3.2+Math.sin(i));
      for(const d of [-1,0,1]){
        rope(coral,c,[[0,0,0],[.12*d,.25,0],[.28*d,.48,0],[.28*d,.62-.18*d,0]],.105);
        ball(coral,c,.28*d,.62-.18*d,0,.105);
      }
    }
  } else {
    for(const [a,b,s] of [[-3,.41,1],[-2.23,-.139,1.51],[2.75,.21,1.53],[3.72,.59,.974],[1.731,.934,.991],[-3.93,.92,.9]]){
      tree(g,a,.921,b,s,ice);
    }
    if(zone===0) beacon(g,.01,1.21,.29);
    if(ice) {
      ball(g,'#cfffff',0,1.13,.44,1.78,1.5,1.727);
      ball(g,snow,0,1.1,1.932,.828,.76,1.491);
      ball(g,'#25537c',0,.99,2.965,.477,.614,.562);
      for(let i=0;i<3;i++) ring(g,'#95c6e4',0,1.43+i*.39,.44,1.762-i*i*.103,.025).rotation.x=pi/2;
    }
  }
  return bake(g,false);
}

function gull(scene,s) {
  const bird=group(scene);
  ball(bird,'#ffffff',0,0,0,.241,.137,.14);
  ball(bird,'#ffffff',.15,.093,0,.136);
  ball(bird,'#303653',.193,.127,.124,.021);
  ball(bird,gold,.293,.073,0,.091,.041,.068);
  ball(bird,'#c5d8e5',-.16,.023,0,.25,.051,.126);
  bake(bird,false);
  const wings=[-1,1].map(d=>{
    const wing=group(bird,0,.062,d*.093);
    ball(wing,'#ffffff',0,.048,d*.254,.136,.062,.316).rotation.x=-d*.256;
    ball(wing,'#dbe9f4',-.065,.104,d*.497,.087,.036,.224).rotation.y=-d*.41;
    ball(wing,'#546382',-.119,.095,d*.638,.053,.025,.129).rotation.y=-d*.41;
    return bake(wing,false);
  });
  bird.scale.setScalar(s);
  return {bird,wings};
}

export function world(scene){
  const sky = new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
    depthWrite:false,depthTest:false,
    vertexShader:'varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,1.,1.);}',
    fragmentShader:`varying vec2 coord;
    void main(){
      float f=smoothstep(.659,1.065,coord.y);
      vec3 color=mix(vec3(.925,1.,.954),vec3(.22,.735,1.),f);
      gl_FragColor=vec4(color+vec3(.1,.06,0.)*(1.-coord.x),1.);
    }`
  }));
  sky.frustumCulled=false;
  sky.renderOrder=-10;
  scene.add(sky);
  scene.fog=new T.FogExp2(0xc5f6ff,.022);
  const land=[pier(scene),island(scene,-8,-8.7,-1),island(scene,9.97,-18,0),island(scene,35,-14,1),island(scene,64,-15,2)];
  const clouds=group(scene);
  for(let i=0;i<15;i++){
    const x=-70+i*13, h=4.05+(i%4)*1.016;
    const z=-31-4*Math.cos(i*2);
    const cloud=group(clouds,x,h,z);
    cloud.scale.y=.827;
    for(let j=0;j<5;j++){
      const r=.81+Math.abs(Math.sin(j*2.01+i))*.612;
      ball(cloud,'#fffcf2',j*1.597-3,j%2*.581,0,r*1.38,r,r,18);
    }
    ball(cloud,'#fffbee',0,-.355,0,4.5,.797,1.168,14);
  }
  bake(clouds,false);
  const far=group(scene);
  for(let i=0;i<24;i++){
    const x=i*7.72-48, h=1.4+1.87*(1+Math.sin(93*i));
    const z=-38-6*Math.cos(i);
    ball(far,'#268f97',x,-.95,z,6.6,h,4.11,13);
    ball(far,'#67b86c',x,-.37,z,5.35,h*.852,4.21,13);
    ball(far,'#2aa887',x+3,-.96,z+2,4.35,h*.795,4.21,12);
  }
  bake(far,false);
  const birds = [gull(scene,1),gull(scene,.76),gull(scene,.657)];
  const markers=[];
  for(let i=0;i<11;i++){
    const g=group(scene,2.58+i*7.1,0,-6.7-1.03*Math.cos(i*2));
    tube(g,red,0,.129,0,.269,.341,.167);
    tube(g,cream,0,.162,0,.238,.127,.206);
    tube(g,walnut,0,.441,0,.033,.285);
    ball(g,red,0,.626,0,.097);
    markers.push(bake(g,false));
  }
  return (t,pos)=>{
    clouds.position.x=3*Math.sin(t*.038)+pos.x*.16;
    for (const g of land) g.visible=Math.abs(g.position.x-pos.x)<26;
    birds.forEach(({bird,wings},i)=>{
      bird.position.set(pos.x + (t*.93+18+i*1.821)%36-18,3.756+.325*Math.sin(i*2.7+t),-6.713-i*1.3);
      bird.rotation.z=.056*Math.cos(t);
      wings[0].rotation.x=.18+Math.sin(t*5.18+i)*.56;
      wings[1].rotation.x=-wings[0].rotation.x;
    });
    markers.forEach((g,i)=>{
      g.position.y=.047*Math.cos(t*2.6+i);
      g.rotation.z=.151*Math.sin(t*2.1+i);
    });
  };
}
