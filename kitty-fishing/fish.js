import * as T from 'three';
import {group, ball, rope, bake, v, pi, ink, cream} from './forms.js';
import {fish} from './voyage.js';

// Curves and color bands run in the local coordinates of each fish, so the
// preview and the fish jumping out of the sea are the same animal.
export function makeFish(id) {
  const [,,,back,belly,fin,kind]=fish[id];
  const tall=[.52,.358,.702,.613,.53,.644,.727,.481,.415,.407,.345,.397][id];
  const depth=kind==='spots'?.603:tall*.617;
  const root=group(null), body=group(root,.172,0,0);
  const skin=ball(body,back,0,0,0,1,tall,depth,72).geometry;
  const p=skin.attributes.position;
  const colors=[];
  const {smoothstep}=T.MathUtils;
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const color=new T.Color(belly).lerp(new T.Color(back),smoothstep(y,-.61,.26));
    const stripe=x+.062*Math.sin(5*y);
    const mark=(c,amount=1)=>color.lerp(new T.Color(c),amount);
    if(kind==='bars' && Math.sin((x+.093*y*y)*17)>.08) mark('#253a51',.95);
    if(kind==='clown') {
      const d=Math.min(Math.abs(x-.412+.116*y*y),Math.abs(x+.174+.126*Math.cos(3*y)),Math.abs(x+.791));
      if(d<.19) mark('#42282b');
      if(d<.13) mark('#fffdf5');
    }
    if(kind==='butterfly'){
      if(Math.abs(x-.62+.22*y)<.123 || x<-.67) mark(ink);
      else if(Math.sin((x+.303*y)*28)>.25) mark('#fff7cc',.75);
    }
    if(kind==='blue'){
      if(y>.4+x*.25 || Math.abs(y-.232*x-.099)<.201 && x<.4) mark('#152974');
      if((x+.268)**2+(y-.32)**2<.054) mark('#2979fd');
    }
    if(kind==='waves' && y>.14 && Math.sin(34*stripe)>.06) mark('#114072',.95);
    if(kind==='salmon' && x>.51+.086*y) mark('#488577');
    if(kind==='parrot'){
      if(x>.15 && Math.cos(17*y+18*x)>.128) mark('#ff77bc',.713);
      if(x<-.34 && Math.cos(20*x+Math.sin(y*8))>.356) mark('#4250bb',.46);
    }
    if(kind==='cod' && Math.abs(y-.12-.194*x)<.065) mark('#fff8cb');
    if(kind==='herring' && Math.abs(y-.034)<.106) mark('#f5ff7d');
    if(kind==='tuna' && Math.abs(y-.013+.13*x*x)<.055) mark('#ffca22');
    colors.push(...color.toArray());
    // Narrow at the tail and swell toward the head.
    const taper=1+x*(kind==='spots'?.066:.237);
    p.setXYZ(i,x,y*taper,z*taper);
  }
  skin.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  skin.computeVertexNormals();
  const point=(x,y,d) => {
    const m=1+x*(kind==='spots'?.066:.237);
    return v(x,tall*y*m,d*depth*m*Math.sqrt(Math.max(0,1-x*x-y*y)));
  };
  if(['spots','dots','salmon','cod','herring'].includes(kind)){
    for(const d of [-1,1]){
      for(let i=0;i<14;i++){
        const x=-.738+(i%7)*.178+.063*Math.sin(i*6.78);
        const y=.17+.29*Math.floor(i/7)+.091*Math.cos(i*4.89);
        const s=kind==='spots'?.059:kind==='cod'?.044:.027;
        const c=kind==='dots'?'#9cf3ff':kind==='cod'?'#774a32':'#283456';
        ball(body,c,...point(x,y,d).toArray(),s,s,s*.522,9);
      }
    }
  }
  for(const d of [-1,1]) {
    const eye = group(body,...point(.647,.185,d).toArray());
    eye.rotation.y=d*.307;
    ball(eye,cream,0,0,0,.166,.174,.075,22);
    ball(eye,'#18243b',.024,.002,d*.045,.126,.136,.087,24);
    ball(eye,'#ffffff',.048,.041,d*.123,.041);
    ball(eye,'#c3e4ff',-.018,-.044,d*.124,.016);
    ball(body,fin,-.086,-.073,depth*d,.27,.106,.071,22).rotation.z=.375;
    ball(body,'#ffd896',-.094,-.063,depth*d+.059*d,.146,.018,.018).rotation.z=.372;
    rope(body,'#5e3b3a',[[.805,-.098,d*depth*.7],[.875,-.137,d*depth*.56],[.976,-.087,d*depth*.167],[.996,-.077,0]],.017,10);
    if(kind==='spots') ball(body,'#ffa59d',.592,-.116,d*.504,.11,.052,.041);
  }
  if(kind==='cod') rope(body,fin,[[.793,-.25,0],[.77,-.413,0],[.71,-.452,0]],.015);
  if(kind==='tuna'){
    for(let i=0;i<4;i++) for(const d of [-1,1]){
      ball(body,fin,-.86+i*.13,(.196+.041*i)*d,0,.047,.084,.021).rotation.z=.61*d;
    }
  }
  const round=kind==='spots'||kind==='clown'||kind==='blue';
  ball(body,fin,-.04,tall*.836,0,.461,round?.204:.239,.071,23).rotation.z=-.196;
  ball(body,fin,-.317,-tall*.787,0,.242,.103,.048).rotation.z=.412;
  bake(body);
  const tail=group(root,-.666,0,0);
  if(round) ball(tail,fin,-.281,0,0,.287,.359,.074,22);
  for(const d of [-1,1]){
    const wide=kind==='tuna'||kind==='salmon';
    ball(tail,fin,-.278,.178*d,0,wide?.466:.391,round?.146:.124,.068,22).rotation.z=-d*(wide?.806:.66);
    ball(tail,'#fff2ae',-.309,.219*d,.06,.171,.017,.015).rotation.z=-d*.71;
  }
  bake(tail);
  return {root,tail};
}
