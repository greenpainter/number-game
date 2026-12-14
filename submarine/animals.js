import { group, TAU, sin, cos } from './shapes.js';
import { paint, loft, grid, finish } from './marine.js';
import { reefFish, roundFish } from './fish.js';
import { cetacean, ray, turtle } from './flippers.js';
import { crab, jelly, octopus, squid } from './invertebrates.js';

const builders={clown:reefFish,tang:reefFish,puffer:roundFish,angler:roundFish,
  whale:cetacean,dolphin:cetacean,ray,turtle,crab,jelly,octopus,squid};
export const sizes={clown:1.23,tang:1.08,turtle:1.31,octopus:1.12,whale:1.76,dolphin:1.29,
  crab:1.02,puffer:1.17,jelly:1.16,squid:1.04,angler:1.08,ray:1.19};

function makeValve(){
  const ink=paint([0,0,1,1],({fill,grad,path})=>{
    fill(grad(0,0,1,0,'#ac3760','#ff7666','#ffc892',[.89,'#ff8b7f'],[.95,'#fff4c7'],'#ffbd6b'));
    for(let i=0;i<12;i++){
      path('M.02 '+i/12+'h.92',null,'#cf255b4b',.024);
      path('M.16 '+(i+.45)/12+'h.78',null,'#fff3cc63',.011);
    }
  },256);
  const geo=grid(28,96,(u,v)=>{
    const a=(v-.5)*2.28;
    const fold=sin(12*TAU*v+.9*Math.PI);
    const r=u*(1+.047*fold);
    const x=.867*r*sin(a),z=1.056*r*cos(a);
    const y=-.227*sin(Math.PI*u)*cos(a)+.034*u*fold;
    return [x,y,z,u,v];
  },false,true);
  return {ink,geo};
}

let valve,pearlInk;
function shell(g) {
  valve??=makeValve();
  pearlInk??=paint([-.3,-.3,.3,.3],({grad,fill,oval,soft})=>{
    fill(grad(.1,-.274,-.1,.26,'#d5eefa','#e2afe6','#fff6e5','#fffefc','#98faff'));
    soft(-.093,.133,.115,.106,'#ffffffef');
    oval(-.104,.121,.059,.041,'#fff',.638);
    oval(.127,-.117,.021,.012,'#fffff4');
  },192);
  const pivot=group(g,0,-.088,-.52);
  const lower=finish(pivot,valve.geo,valve.ink);
  const lid=finish(pivot,valve.geo,valve.ink);
  lower.rotation.x=-.021;
  lid.scale.y=-1;
  const cushion=paint([-.74,-.25,.74,.145],({grad,fill,soft})=>{
    fill(grad(0,-.22,0,.109,'#de508b','#fc8777','#ffcf98','#fff1c7'));
    soft(0,.027,.397,.187,'#78275dda');
  },256);
  const lip=loft(g,[[-.718,-.063,-.067,.003],[-.526,.019,-.138,.246],
    [-.278,.045,-.225,.348],[0,.061,-.252,.381],[.278,.045,-.225,.348],
    [.526,.019,-.138,.246],[.718,-.063,-.067,.003]],cushion,{sides:22});
  lip.position.z=.052;
  const pearl=loft(g,Array.from({length:15},(_,j)=>{
    const a=TAU*(j/28-.25);
    const r=.276*cos(a);
    return [.276*sin(a),r,-r,r];
  }),pearlInk,{gloss:1.46,shine:.32});
  pearl.position.z=.075;
  return (t,play,seen)=>{
    lid.rotation.x=-(seen?1.38:1.05)-.053*sin(t*2)-.25*play;
    pearl.position.y=.258+.872*play;
    pearl.visible=!seen||play>.1;
  };
}
export function animal(id){
  const root=group(), body=group(root), rig=group(body);
  const animate=(builders[id]||shell)(rig,id);
  return {root,body,animate,bulb:rig.userData.bulb};
}
