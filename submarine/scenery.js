import * as T from 'three';
import { ball, dot, bake, group, piece, seeded, tube, star, ring, PI, TAU, sin, cos } from './shapes.js';
import { nearest, SPAN, LAP } from './reef.js';

const palettes=[
  {bed:0xd8b47c,rock:0x335285,ridge:0x086b89,leaves:[0x0a977a,0x0aced0,0x93d946],coral:[0xff523d,0xff86a9,0xffaf15],sponge:0xa653d4},
  {bed:0x87dfcb,rock:0x313d78,ridge:0x075777,leaves:[0x168c76,0x39cba9,0xacdf46],coral:[0xffb730,0xff694c,0x32e5cc],sponge:0xf48247},
  {bed:0x6252bd,rock:0x322163,ridge:0x352876,leaves:[0x2c90ed,0x7455e9,0x37fbd8],coral:[0xfd64ca,0x41e6e6,0x9e73fb],sponge:0xff54a0},
];

function branch(g,c,random){
  function limb(x,y,a,len,r,level){
    const ex=x+sin(a)*len,ey=y+cos(a)*len,z=level*.045;
    tube(g,c,r,[[x,y,z-.045],[x+sin(a)*len*.72,y+len*.414,z],[ex,ey,z]],5,7);
    dot(g,c,ex,ey,z,r*1.05);
    if(level<3){
      limb(ex,ey,a*.57+.23+random()*.57,len*.70,r*.726,level+1);
      limb(ex,ey,a*.57-.23-random()*.57,len*.73,r*.72,level+1);
    } else {
      dot(g,0xffdfaa,ex,ey+.035,z,.047,.062,.049);
    }
  }
  limb(0,-.11,-.09,.5,.117,0);
}

function grass(g,p,random,count){
  for(let i=0;i<count;i++){
    const angle=(i/count-.5)*2.24+.14*random();
    const h=.287+random()*.49;
    const stem=dot(g,p.leaves[i%3],sin(angle)*h*.8,cos(angle)*h*.81,random()*.41,.085+random()*.08,h,.067,-angle);
    stem.rotation.x=.55*random();
  }
}

function sponge(g,color,deep){
  for(let i=-1;i<=1;i++){
    const stem=group(g,i*.206,0,0);
    stem.rotation.z=-i*.33;
    const h=i===0?.884:i===1?.516:.688;
    const w=i===0?.168:.134;
    dot(stem,color,0,h*.43,0,w,h*.65,w);
    dot(stem,deep?0xffcdfc:0xffb48b,0,h,0,w*1.09,.091,w*1.077,.013);
    dot(stem,0x592668,0,h+.026,.031,w*.76,.078,w*.72);
    for(let j=0;j<3;j++)dot(stem,0xffc7d5,.055*sin(j*3+i*2),h*(.33+.19*j),w*.976,.023);
    stem.rotation.x=.32;
  }
}

function shelf(kind,seed,back=false){
  const g=group(), p=palettes[kind], random=seeded(seed);
  const rock=back?p.ridge:p.rock;
  const coral = group(g,-.14,.68,-.147);
  coral.scale.setScalar(1.32);
  branch(coral,p.coral[seed%3],random);
  for(let i=0;i<9;i++){
    const x=2.89*(i/8-.5);
    const r=.42+random()*.418;
    const y=.216+random()*.37-Math.abs(x)*.272;
    dot(g,rock,x,y,random()*.638,r,r*.796,r*.928,random()-.5);
    if(i%2===0) grass(group(g,x,y+r*.377,.37),p,random,6);
  }
  const side=seed%2?-1:1;
  const fan=group(g,side*.876,.522,.262);
  fan.scale.setScalar(.834);
  branch(fan,p.coral[(seed+1)%3],random);
  const tubes=group(g,-side*.824,.41,.922);
  tubes.scale.setScalar(1.052);
  sponge(tubes,p.sponge,kind===2);
  if(!back) {
    const sprout=group(g,side*.656,.059,1.236);
    sprout.scale.setScalar(.68);
    grass(sprout,p,random,11);
    star(g,0xff7242,-.127,.438,1.183,.31,.36);
    for(let n=0;n<25;n++){
      const r=.048+.101*random();
      dot(g,n%4?p.leaves[1]:p.coral[2],random()*.777-.151,.332*random(),1.318,r,r,r);
    }
  }
  return bake(g);
}

function landmark(kind){
  const g=group();
  if(kind===1) {
    // A weathered wooden wreck with three portholes and a listing mast.
    g.rotation.z=-.23;
    for(let i=0;i<6;i++) {
      const r=1.6+i*.167;
      ball(g,i%2?0x68505b:0x875c56,0,i*.24,0,r,.205,.54);
    }
    ball(g,0xb0744d,0,1.348,0,2.62,.105,.59);
    for(const x of [-1.19,0,1.19]){
      ball(g,0x142e53,x,.854,.49,.246,.246,.128);
      ring(g,0xd2934e,x,.854,.587,.243,.052);
    }
    tube(g,0x785243,.098,[[-.432,1,0],[-.445,2.3,0],[-.585,4.266,0]]);
    tube(g,0x705055,.08,[[-1.86,3.22,0],[-.521,3.09,0],[.987,2.87,0]]);
    tube(g,0x566168,.028,[[-2.268,1.304,0],[-1.05,2.447,0],[-.56,4.011,0],[.537,2.423,0],[2.102,1.304,0]],24);
    const flag= new T.Shape();
    flag.moveTo(-.58,4.264);flag.lineTo(.598,3.979);flag.lineTo(-.559,3.699);
    piece(g,new T.ShapeGeometry(flag),0xff6654);
  } else {
    const p=palettes[kind], cave=kind===2, random=seeded(423);
    for(const s of [-1,1]){
      for(let i=0;i<6;i++){
        const a=i*PI/10, x=s*cos(a)*2.059, y=sin(a)*(cave?6.46:4.353);
        dot(g,p.rock,x,y,0,.94+random()*.48,1.38,1.206,-s*a*.4);
        if(i===2||i===4)grass(group(g,x,y,.948),p,random,7);
        if(cave){
          for(let j=0;j<5;j++){
            const crystal=new T.OctahedronGeometry(1);
            piece(g,crystal,j%2?0x8266fc:0x39cde7,x+s*(j-2)*.202,y+.523,1.266,.182,.41+random()*.43,.246).rotation.z=(2-j)*.31;
          }
        }
      }
    }
    if(!cave) branch(group(g,.071,5.279,.3),0xff7061,random);
  }
  return bake(g);
}

function floor(kind) {
  const g=group(), random=seeded(477+kind),p=palettes[kind];
  const bed=new T.PlaneGeometry(SPAN+.03,8,68,18);
  bed.rotateX(-PI/2);
  const a=bed.attributes.position;
  for(let i=0;i<a.count;i++){
    const x=a.getX(i),z=a.getZ(i);
    a.setY(i,.572-z*.166+.12*sin(x*.993+z*.73)+.055*cos(z*2+x)-(z>3?(z-3)*.6:0));
  }
  bed.computeVertexNormals();
  piece(g,bed,p.bed);
  for(let i=0;i<101;i++){
    const x=random()*SPAN-SPAN/2, z=random()*5-2.1;
    const r=.036+.132*random();
    dot(g,i%4?0xffefbd:p.rock,x,.574-z*.166+.12*sin(x*.993+z*.73)+.055*cos(z*2+x),z,r,r*.383,r*.747);
  }
  for(let i=0;i<33;i++){
    const x=i*.591-SPAN/2;
    const h=.39+random()*.49;
    dot(g,p.ridge,x,1.032,-4,.976,h,.717);
    if(i%3===1)grass(group(g,x,1.259,-3.78),p,random,5);
  }
  return bake(g);
}

function school(color) {
  const g=group(), random=seeded(color);
  for(let i=0;i<8;i++){
    const x=random()*2.504,y=random()*1.125;
    const r=.092+random()*.127;
    dot(g,color,x,y,0,r,r*.457,r*.396);
    dot(g,color,x-r*1.131,y,0,r*.306,r*.624,r*.128);
    dot(g,0x294177,x+r*.52,y+r*.092,r*.349,r*.102);
  }
  return bake(g);
}

export function buildScenery(scene) {
  const props=[];
  function add(item,x,y,z,scale,parallax=1) {
    scene.add(item);
    item.position.set(x,y,z);
    item.scale.setScalar(scale);
    props.push({item,x,parallax});
  }
  for(let i=0;i<3;i++){
    const cx=i*SPAN;
    add(floor(i),cx,0,0,1);
    add(landmark(i),cx+SPAN*.5,.411,-6,.94,.886);
    for(let j=0;j<4;j++){
      const x=cx+(j-1.44)*4.73;
      const reef=shelf(i,i*5+j,true);
      add(reef,x,.779,-3.19,j%3===0?1.296:.713,.92);
      reef.children[0].material=reef.children[0].material.clone();
      reef.children[0].material.transparent=true;
      reef.children[0].material.opacity=.47;
      reef.children[0].renderOrder=-3;
    }
    for(const s of [-1,1]){
      add(shelf(i,307+i*2+s),cx+s*5.863,-.18,2.57,s<0?1.293:1.03);
      add(shelf(i,612+i+s),cx+s*8.563,-.317,3.1,.767);
    }
    add(shelf(i,i+53),cx-1.201,-.553,3.1,.579);
    const shoal=school([0xffd250,0x72f2f1,0xa3feff][i]);
    add(shoal,cx+7,4.05,-1.779,.984,.86);
    const small=shoal.clone();
    add(small,cx-4.3,4.351,-2.25,.684,.816);
    small.scale.x*=-1;
  }
  return (t,x,w)=>{
    for(const {item,x:base,parallax} of props){
      const school=parallax===.86||parallax===.816;
      const origin=base+(1-parallax)*(x-base-Math.round((x-base)/LAP)*LAP);
      const dx=school?1.47*sin(t*.519+base):0;
      item.position.x=nearest(origin+dx,x);
      item.visible=Math.abs(item.position.x-x)<w*.5+(parallax===1?10:5.15);
      if(school)item.position.y=4.062+.523*sin(t*.65+base);
    }
  };
}
