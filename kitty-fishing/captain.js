import * as T from 'three';
import {group, ball, tube, block, rope, stick, part, ring, lifeRing, bake, v, pi, cream, blue, ink, red, gold} from './forms.js';

function hull(g) {
  const layers = [
    [-.29,.74,blue],[.13,.86,blue],[.16,.88,cream],[.215,.90,'#fb7530'],
    [.31,.935,'#ffae17'],[.6,1,'#ffb921'],[.68,1.016,'#ea6825'],
    [.7,1.045,cream],[.8,1.045,cream],[.84,1.025,cream],[.84,.94,'#cf7131'],
    [.78,.93,'#be5621'],[.56,.9,'#aa4920'],[.54,0,'#aa4920']
  ];
  const outline = (a, y, s) => {
    const u = Math.cos(a);
    return [2.15*s*u,y + (.19*u*u+.09*u)*s,
      .99*s*Math.sin(a)*(1-.24*u)];
  };
  const sections = 56;
  for(let j=0;j<layers.length-1;j++) {
    const coords=[], indices=[];
    for(let l=j;l<=j+1;l++){
      const [y,s] = layers[l];
      for(let i=0;i<sections;i++){
        coords.push(...outline(i*pi*2/sections,y,s));
        if(l===j){
          const a=i, b=(i+1)%sections;
          indices.push(a,a+sections,b,b,a+sections,b+sections);
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    part(g,geo,layers[j][2]);
  }
  for(let i=-5;i<=5;i++) {
    const a = Math.acos(i*.32/1.99);
    block(g,i%2?'#f8ae53':'#eda14e',i*.32,.59,0,.312,.06,1.47*Math.sin(a)*(1-.24*Math.cos(a)),.014);
  }
  for(const side of [-1,1]){
    block(g,'#f49a38',-.37,.79,0,.52,.14,1.76,.045);
    const donut = lifeRing(g,-.9,.57,side*1.058,.365);
    donut.rotation.y = -side*.1;
    rope(g,'#bd753f',[[-1.36,.88,.66*side],[-1.35,.78,.91*side],[-.88,.2,1.06*side],[-.42,.76,1.07*side],[-.43,.87,.88*side]],.025);
    for(const x of [.24,.96]){
      const port = group(g,x,.49,(x>.5?.81:.974)*side);
      port.rotation.y=side*(x>.5?.38:.17);
      ring(port,'#bb5d27',0,0,0,.145,.044);
      ring(port,cream,0,0,side*.032,.141,.033);
      ball(port,'#16416f',0,0,0,.143,.143,.058);
      ball(port,'#87ecff',-.04,.055,.054*side,.046,.024,.011).rotation.z=.53;
    }
    for (const [x,z] of [[1.31,.68],[1.85,.406]]) {
      stick(g,cream,v(x,.91,side*z),v(x,1.17+(x-1.31)*.3,side*z),.031);
    }
  }
  rope(g,'#f9ce82',[[1.3,1.17,.68],[1.85,1.335,.406],[2.17,1.44,0],[1.85,1.335,-.406],[1.3,1.17,-.68]],.048,22);
  for(const z of [-.68,.68]) ball(g,gold,1.3,1.17,z,.065);
  // Outboard motor and a striped pennant mast behind the captain.
  block(g,ink,-2.18,.2,0,.28,1.08,.4,.1);
  block(g,red,-2.18,.83,0,.57,.56,.62,.16);
  block(g,cream,-2.18,.78,0,.586,.098,.637,.04);
  block(g,blue,-1.43,.77,.17,.52,.36,.64,.06);
  block(g,'#85e5e6',-1.43,.985,.17,.56,.105,.68,.045);
  block(g,cream,-1.43,.9,.494,.11,.125,.025,.01);
  tube(g,'#ab622c',-1.49,1.65,-.4,.051,2.21,.041);
  tube(g,blue,-1.49,1.02,-.4,.077,.37);
  ball(g,gold,-1.49,2.79,-.4,.098);
  rope(g,cream,[[-1.49,2.72,-.4],[-1.71,1.83,-.42],[-1.88,.93,-.2]],.014);
  for(let i=0;i<3;i++){
    tube(g,cream,-1.49,1.26+i*.053,-.4,.058,.044);
  }
}

function ear(g,s){
  const e=group(g,s*.49,.355,0);
  e.rotation.z=-s*.37;
  e.rotation.y=s*.27;
  const shape = new T.Shape();
  shape.moveTo(-.213,0);
  shape.quadraticCurveTo(-.28,.08,-.067,.453);
  shape.quadraticCurveTo(0,.541,.07,.447);
  shape.quadraticCurveTo(.293,.08,.215,0);
  shape.closePath();
  const geom = new T.ExtrudeGeometry(shape,{depth:.052,bevelSegments:5,bevelSize:.064,bevelThickness:.09,curveSegments:9});
  part(e,geom,'#ff922f',0,0,0);
  part(e,geom.clone(),'#ffaca3',0,.076,.1).scale.set(.63,.69,.43);
}

function kitten(g) {
  const fur = '#fff9e8', tabby = '#ff952e', brown='#532b2b';
  // Little sailor sweater, scarf, life jacket and paws.
  ball(g,blue,0,1.093,0,.465,.535,.415);
  for(const y of [1,1.18]){
    ball(g,cream,0,y,0,.465,.078,.411);
  }
  for(const s of [-1,1]){
    ball(g,red,s*.34,1.21,.07,.165,.36,.38).rotation.z=s*.15;
    ball(g,gold,s*.34,1.27,.09,.171,.081,.383);
    ball(g,fur,s*.26,.845,.33,.169,.174,.195);
  }
  rope(g,tabby,[[-.26,.83,0],[-.57,.93,-.07],[-.82,1.13,.01],[-.87,1.43,.05],[-1.02,1.53,.08]],.112);
  ball(g,fur,-1.02,1.53,.08,.116);
  for(const [x,y] of [[-.85,1.21],[-.87,1.34]]) ball(g,'#dc6722',x,y,.038,.118,.057,.116);
  rope(g,'#ff4736',[[-.49,1.48,.1],[-.38,1.415,.376],[.045,1.33,.48],[.49,1.4,.24]],.1);
  ball(g,red,-.22,1.238,.469,.102,.206,.078).rotation.z=-.5;
  ball(g,fur,-.178,1.139,.506,.17,.256,.165).rotation.z=.739;
  ball(g,fur,.432,1.198,.285,.163,.249,.155).rotation.z=-.39;

  const head=group(null);
  const face=ball(head,fur,0,0,0,.761,.63,.633,92);
  // Place the ginger hood directly on the head, leaving a white blaze.
  const geo=face.geometry, p=geo.attributes.position, colors=[];
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
    const edge=Math.abs(x)-.85+Math.max(0,y+.05)*1.18;
    const amount=T.MathUtils.smoothstep(Math.max(edge,.12-z),-.09,.09);
    colors.push(...new T.Color(fur).lerp(new T.Color(tabby),amount).toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  for(const s of [-1,1]){
    ear(head,s);
    const cheek=ball(head,'#ffafa1',s*.419,-.177,.496,.112,.05,.03);
    cheek.rotation.y=s*.6;
    cheek.rotation.x=.25;
    for(let i=0;i<2;i++){
      const h=-.12-i*.095;
      rope(head,brown,[[s*.549,h,.41],[s*.677,h+.02-i*.05,.38],[s*.811,h+.05-i*.105,.33]],.013,7);
    }
    rope(head,brown,[[0,-.144,.631],[s*.042,-.194,.61],[s*.11,-.194,.6],[s*.15,-.154,.61]],.017,10);
    for(let i=0;i<2;i++){
      ball(head,'#da6327',s*.66,.133+i*.135,.269-i*.038,.066,.036,.145).rotation.y=-s*.51;
    }
  }
  ball(head,'#69312c',0,-.111,.636,.069,.048,.042);
  ball(head,'#ffb09a',-.018,-.096,.675,.022,.01,.008);
  const hat=group(head,-.051,.54,-.02);
  hat.rotation.z=.105;
  hat.rotation.x=.055;
  tube(hat,blue,0,.048,0,.447,.174,.459,40);
  tube(hat,gold,0,-.005,0,.451,.027,.451,40);
  ball(hat,cream,0,.186,-.015,.547,.183,.528,40);
  ball(hat,blue,0,.37,-.018,.077,.043,.077);
  ball(hat,ink,0,.007,.356,.424,.047,.273,32);
  ball(hat,blue,0,.028,.379,.403,.044,.264,32);
  ball(hat,blue,0,.182,.484,.15,.15,.034,28);
  ring(hat,gold,0,.182,.515,.135,.014);
  ring(hat,gold,0,.244,.53,.026,.011);
  stick(hat,gold,v(0,.22,.53),v(0,.105,.53),.012);
  rope(hat,gold,[[-.085,.163,.53],[-.065,.127,.53],[0,.104,.53],[.065,.127,.53],[.085,.163,.53]],.013);
  bake(head);
  head.position.y=1.961;
  const eyes=group(head,0,-.039,0);
  for(const s of [-1,1]){
    const eye=group(eyes,s*.284,0,.597);
    eye.rotation.y=s*.324;
    ball(eye,'#311f23',0,0,0,.089,.116,.051,24);
    ball(eye,'#ffffff',-.022,.042,.045,.027);
    ball(eye,'#ffc995',.024,-.052,.042,.013);
  }
  bake(eyes);
  return {head,eyes};
}

export function makeBoat(scene){
  const boat=group(scene);
  const base=group(boat);
  hull(base);
  bake(base);
  const body=group(boat,-.039,0,.1);
  body.rotation.y=.704;
  const {head,eyes}=kitten(body);
  bake(body);
  body.add(head);
  const flag=group(boat,-1.49,2.69,-.4);
  const flagShape = new T.Shape();
  flagShape.moveTo(-.036,0);
  flagShape.quadraticCurveTo(-.44,.088,-.952,-.19);
  flagShape.quadraticCurveTo(-.531,-.19,-.036,-.461);
  flagShape.closePath();
  part(flag, new T.ExtrudeGeometry(flagShape,{depth:.036,bevelThickness:.01,bevelSize:.01,bevelSegments:2}),red);
  ball(flag,cream,-.291,-.174,.039,.098,.098,.009);
  bake(flag);
  const rod = group(boat,.225,1.204,.465);
  stick(rod,'#6f3d28',v(-.24,-.204,0),v(.532,.437,0),.049,.046);
  for(const i of [-.24,.23,.49]) ball(rod,gold,i,i*.825,0,.057);
  const rodPath=[[.48,.4,0],[1.002,.846,0],[1.52,1.197,0],[2.1,1.491,0],[2.7,1.659,0]];
  rope(rod,'#563739',rodPath,.029,32);
  for(const [x,y] of rodPath){
    stick(rod,red,v(x-.055,y-.024,0),v(x+.037,y+.017,0),.039);
    ring(rod,'#6c4831',x,y-.051,0,.053,.013);
  }
  ball(rod,blue,.182,.069,.039,.172,.172,.083,24);
  ring(rod,gold,.182,.069,.116,.116,.022);
  stick(rod,ink,v(.182,.069,.085),v(.196,.018,.234),.019);
  ball(rod,red,.196,.018,.234,.045);
  bake(rod);
  const tip=group(rod,2.7,1.61,0);
  return {boat, head, eyes, rod, tip, flag};
}
