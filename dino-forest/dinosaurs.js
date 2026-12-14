import * as T from 'three';
import { clay, group, mesh, oval, fuse, surface, loft, stroke, mix, tau } from './forms.js';

const ivory = '#fff0c9', ink = '#412234', peach = '#ff887a';
const shine = new T.MeshBasicMaterial({color: '#fffdf1'});
const glass = new T.MeshStandardMaterial({vertexColors:true,roughness:.24});
const colors = {
  rex:     ['#ff8743','#ce4030','#ffe3a0','#ffad35'],
  trike:   ['#48c8a0','#157e79','#ffeeae','#fcb445'],
  stego:   ['#b08de7','#7050ae','#ffe1be','#fc7276'],
  brachio: ['#5bcbea','#287ebe','#c5f7db','#f8bc4e'],
  para:    ['#ffbf42','#df662b','#fff1bc','#e75c43'],
};
const signedPow = (x, n) => Math.sign(x)*Math.pow(Math.abs(x), n);
const ease = T.MathUtils.smoothstep;
const sides = [-1,1];

function eyes(head, skin, accent) {
  const lids = [];
  for (const s of sides) {
    const socket = group(head, s*.629, .464, .275);
    socket.rotation.y = s*1.01;
    socket.rotation.x = -.05;
    oval(socket, skin, 0,.013,-.06, .299,.347,.12,24);
    oval(socket, mix(skin,ink,.45).getHex(), 0,.015,-.003, .239,.277,.097,24);
    const eye = group(socket);
    oval(eye,'#fff3d8', 0,0,.015,.242,.264,.125,28);
    oval(eye,'#401f28', -s*.023,.005,.069,.211,.249,.111,28);
    oval(eye,'#ac5422', -s*.024,-.027,.098,.188,.207,.097,24);
    oval(eye,'#ffb531', -s*.024,-.088,.119,.155,.139,.082,28);
    oval(eye,'#241622', -s*.029,.027,.121,.17,.204,.108,32);
    fuse(eye,glass);
    for (const [x,y,z,r] of [[-.052,.109,.216,.049],[.077,-.058,.202,.023]]) {
      const dot = oval(eye,ivory,x,y,z,r,r,r*.46);
      dot.material = shine;
      dot.castShadow = false;
    }
    const blink = group(socket);
    oval(blink, skin,0,.013,.028,.267,.31,.116,24);
    stroke(blink,ink,[[-.18,-.01,.117],[-.09,.04,.148],[.04,.055,.15],[.19,-.018,.11]],.024);
    fuse(blink);
    lids.push({eye,blink});
    const brow = loft(socket,[[-.13,0,.001],[0,.022,.043],[.12,0,.001]],accent,12);
    brow.rotation.y = s*1.57;
    brow.position.set(.018*s,.345,-.094);
    fuse(socket);
  }
  return lids;
}

// Both jaws use the same curved lip line, including a raised smile at the cheeks.
function face(head, id, palette) {
  const [skin, stripe, belly] = palette;
  const rex = id==='rex', beak = id==='para'||id==='trike';
  const jaw = group(head);
  const end = rex ? 1.205 : 1.086;
  const profile = new T.CatmullRomCurve3([
    [-.74,.003,.004],[-.68,.36,.55],[-.46,.605,.856],[-.14,.73,.955],
    [.13,.727,.914],[.39,.654,.73],[.58,.615,.597],[.78,rex?.631:.534,.567],
    [end-.127,rex?.562:.425,.514],[end-.026,rex?.338:.26,.35],[end,.003,.004],
  ].map(p=>new T.Vector3(...p)));
  for (const lower of [false,true]) {
    surface(lower ? jaw : head, 48, 44, (t,a) => {
      const {x:z,y:width,z:height} = profile.getPoint(t);
      const u=signedPow(Math.cos(a),.84), v=signedPow(Math.sin(a),.82);
      const lip=.028+.094*Math.exp(-(((z-.08)*3.1)**2))+.08*ease(-z,.22,.73)+.03*ease(z,.84,end);
      let tint;
      if (lower) {
        tint = v>0 ? '#8a3745' : mix(belly,ivory,-v*.43);
      } else {
        tint = v<0 ? '#883642' : mix(skin, stripe, .17*ease(v,.54,1));
        if (beak && z>.82-.09*v) tint = v<0 ? '#703234' : mix('#f7a137',ivory,v*.42);
        if (v>.77 && z<.1) tint = mix(tint,stripe,ease(v,.82+.1*Math.cos(z*23),1)*.64);
      }
      const h = lower ? (v<0 ? Math.min(width*.52,.303):.078*width) : (v<0?.027*width:height);
      const chin=lower ? 1-.095*ease(z,.69,end) : 1;
      return [u*width*chin*(lower?.952:1),lip+v*h-(lower?.04:0),z*(lower?.974:1),tint];
    });
  }
  oval(head,skin,0,.22,-.281,.67,.564,.48,32);
  oval(jaw,'#7e3340',0,.047,.52,.49,.076,.552,24);
  oval(jaw,'#ff7880',0,.086,.704,.411,.063,.362,24);
  const lids=eyes(head, skin, stripe);
  for(const s of sides) {
    const nostril=group(head,s*(rex?.458:.384),rex?.413:.395,rex?1.003:.895);
    nostril.rotation.order='YXZ';
    nostril.rotation.y=s*.76;
    nostril.rotation.x=-.59;
    oval(nostril,beak?'#f8b45c':skin,0,0,-.02,.088,.109,.061);
    oval(nostril,beak?'#8c4b31':mix(stripe,ink,.64).getHex(),0,0,.018,.051,.073,.025);
    fuse(nostril);
    oval(head,rex?'#ff6960':peach,s*.722,.202,.082,.026,.078,.147).rotation.y=s*.22;
    for (const [z,y,size] of [[-.026,.324,.034],[-.14,.279,.046],[-.235,.365,.029]]) {
      oval(head,belly,s*(.731+z*.09),y,z,size*.51,size,size);
    }
    if (rex) {
      for(const [x,z,r] of [[.571,.52,.073],[.582,.828,.093],[.424,1.087,.066]]) {
        const tooth=loft(head,[[.025,.035,r],[.016,-.017,r*.87],[.005,-r*1.21,r*.38],[0,-r*1.39,.002]],ivory,16);
        tooth.position.set(s*x,.054,z);
      }
    }
  }
  if (id==='trike') frill(head,palette);
  if (id==='para') {
    loft(head,[[-.82,.36,.01],[-.67,.79,.25],[-.29,1.03,.268],[.12,.976,.215],[.27,.8,.13],[.3,.6,.01]],
      (z,y,u,v,t)=>mix(stripe,'#ffdb69',.57*ease(t,.4,1)),28);
    loft(head,[[-1.42,1.071,.001],[-1.37,1.09,.121],[-1.13,1.125,.185],[-.65,1.12,.185],[-.18,1,.26],[.16,.854,.14],[.29,.72,.001]],
      (z,y,u,v)=>mix('#d44c45','#ff9141',v*.49+.44),28);
  }
  if (id==='brachio') {
    oval(head,skin,0,.772,-.005,.451,.303,.442,26);
    for(const s of sides) oval(head,stripe,s*.168,1.033,.148,.054,.024,.069);
  }
  if(rex || id==='stego') {
    for (const [z,y,size] of [[-.17,.91,.192],[-.443,.809,.166],[-.649,.627,.12]]) {
      const scute = oval(head,rex?'#f3532d':'#ff8b70',0,y,z,size*.72,size,size*.79,22);
      scute.rotation.x=-.56;
    }
  }
  fuse(head);
  fuse(jaw);
  return {jaw,lids,end};
}

function frill(head,[skin,stripe,belly,accent]) {
  const fan = group(head,0,.543,-.494);
  fan.rotation.x=-.222;
  surface(fan,32,100,(t,a)=>{
    const r=Math.sin(t*Math.PI), v=Math.sin(a), width=1+.057*Math.cos(10*a);
    const tint=r>.952 ? '#92e6ab' : r>.86 ? skin : mix(stripe,skin,v*.44+.1);
    return [1.067*r*Math.cos(a)*width,.928*r*v*width,-.152*Math.cos(t*Math.PI)+.12*r*r,tint];
  });
  for(let i=0;i<10;i++){
    const a=i*tau/10, x=Math.cos(a),y=Math.sin(a);
    if(y<-.65)continue;
    oval(fan,belly,x*1.079,y*.936,.111,.119,.149,.09).rotation.z=a-1.57;
    oval(fan,accent,x*.861,y*.75,.218,.107,.132,.035).rotation.z=a-1.57;
  }
  fuse(fan);
  for (const s of sides) {
    const horn=loft(head,[[0,-.075,.01],[0,0,.174],[.045,.185,.147],[.17,.405,.107],[.328,.601,.06],[.426,.674,.002]],
      (z,y,u,v,t)=>mix('#e79c51',ivory,ease(t,0,.66)),24);
    horn.position.set(s*.421,.788,.11);
    horn.rotation.z=-s*.234;
  }
  loft(head,[[.66,.46,.001],[.71,.544,.158],[.769,.7,.112],[.88,.882,.048],[.926,.923,.002]],ivory,22);
}

function flowerCrown(head) {
  const crown=group(head,0,.835,-.036);
  const hoop=mesh(crown,new T.TorusGeometry(.548,.044,8,44),new T.MeshStandardMaterial({color:'#5ca12c'}));
  hoop.rotation.x=1.57;
  for(let i=0;i<10;i++){
    const a=tau*i/10, x=Math.sin(a),z=Math.cos(a);
    const flower=group(crown,x*.544,.045,z*.543);
    flower.rotation.order='YXZ';
    flower.rotation.y=a;
    flower.rotation.x=-.68;
    for(let j=0;j<6;j++) {
      const q=j*tau/6;
      oval(flower,[ivory,'#ff6894','#ffb01c'][i%3],.093*Math.sin(q),.093*Math.cos(q),0,.061,.102,.052,10).rotation.z=-q;
    }
    oval(flower,'#ffb52f',0,0,.051,.076);
    fuse(flower);
  }
  crown.visible=false;
  return crown;
}

function legPair(rig, skin, belly, z, w, height, girth, biped) {
  return sides.map(s => {
    const hip=group(rig,s*w,height,z);
    const knee=biped ? .216 : .07;
    const leg=loft(hip,[
      [0,.234,.001],[.005,.153,.229],[knee*.55,-.048,.31],[knee,-.268,.252],
      [.012,-height+.346,.185],[-.012,-height+.162,.18],[.018,-height+.098,.005],
    ],(z,y,u,v,t)=>mix(skin,belly,t**4*.38),22);
    leg.scale.set(girth,1,girth);
    const foot=group(hip,0,-height+.15,.074);
    oval(foot,skin,0,0,.006,.252,.162,.315,22);
    for(let i=-1;i<=1;i++){
      const tip = .243-.054*Math.abs(i);
      oval(foot,skin,i*.151,-.017,tip,.111,.131,.181,18);
      oval(foot,ivory,i*.157,-.042,tip+.114,.078,.084,.114,14);
    }
    foot.scale.set(girth,1,girth);
    fuse(hip);
    fuse(foot);
    return {hip,foot,s,height};
  });
}

function armPair(rig, skin, para) {
  return sides.map(s=>{
    const arm = group(rig,s*.468,1.282,.412);
    const limb = loft(arm,[[0,.105,.001],[0,0,.137],[.027,-.154,.11],[.155,-.234,.088],[.264,-.234,.078],[.296,-.206,.001]],skin,18);
    limb.rotation.y=s*.16;
    for (const j of [-1,1]) {
      oval(arm,skin,.042*s+j*.049,-.235,.291,.055,.071,.094);
      oval(arm,ivory,.042*s+j*.049,-.249,.365,.033,.039,.055);
    }
    if(para) arm.scale.set(1.24,1.65,1.55);
    fuse(arm);
    return arm;
  });
}

// Paint the skin in spine coordinates so each side mirrors the other. Sampling
// across the section keeps the soft belly boundary continuous around the neck.
function hidePattern(geometry, rows, sides, skin, stripe, belly) {
  const canvas=document.createElement('canvas');
  canvas.width=1024;
  canvas.height=384;
  const c=canvas.getContext('2d');
  const gradient=c.createLinearGradient(0,0,0,384);
  gradient.addColorStop(0,mix(skin,stripe,.45).getStyle());
  gradient.addColorStop(.53,skin);
  gradient.addColorStop(1,mix(skin,stripe,.23).getStyle());
  c.fillStyle=gradient;
  c.fillRect(0,0,1024,384);
  c.fillStyle=stripe;
  c.globalAlpha=.73;
  for(let i=0;i<10;i++) {
    const x=36+i*78, y=93+Math.cos(i*2)*37;
    c.beginPath();
    c.moveTo(x-44,0);
    c.bezierCurveTo(x-16,32,x-27,y-8,x-7,y);
    c.bezierCurveTo(x+11,y+6,x+11,22,x+36,0);
    c.fill();
  }
  c.fillStyle=belly;
  c.globalAlpha=.94;
  for(let i=0;i<13;i++) {
    const x=46+i*55,y=168+Math.cos(i*2.66)*21;
    const r=7+6*Math.sin(i*1.57+.9)**2;
    c.beginPath();
    c.ellipse(x,y,r*.87,r*1.21,.22,0,tau);
    c.fill();
    if(i%3===1){
      c.beginPath();
      c.arc(x-21,y+17,6,0,tau);
      c.fill();
    }
  }
  c.globalAlpha=1;
  c.beginPath();
  c.moveTo(0,384);
  for(let i=0;i<=1024;i++)c.lineTo(i,287+8*Math.sin(.049*i)+14*Math.cos(.013*i));
  c.lineTo(1024,384);
  c.fill();
  const uv=[];
  for(let i=0;i<=rows;i++)for(let j=0;j<sides;j++)uv.push(i/rows,.5+.5*Math.sin(tau*j/sides));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.anisotropy=4;
  return new T.MeshStandardMaterial({map,roughness:.74});
}

function torso(rig,id,[skin,stripe,belly,accent]) {
  const tall=id==='brachio', biped=id==='rex'||id==='para';
  const back = biped ? [
    [-2.23,.93,.003],[-2.152,.924,.085],[-1.815,.821,.158],[-1.321,.777,.258],
    [-.839,.898,.365],[-.456,.999,.498,.517],[0,1.025,.587,.615],[.383,1.154,.532,.566],
    [.554,1.436,.453,.4],[.584,1.744,.398,.378],[.633,1.943,.003],
  ] : [
    [-2.65,1.145,.002],[-2.57,1.132,.08],[-2.154,.96,.156],[-1.659,.895,.272],
    [-1.13,1.01,.44],[-.584,1.115,.678,.665],[-.084,1.158,.739,.727],[.423,1.135,.681,.682],
    [.769,1.167,.5,.514],
    ...(tall ? [[.978,1.52,.421],[1.025,2.166,.337],[1.096,2.789,.31],[1.177,3.226,.31],[1.204,3.367,.002]]
      : [[1.064,1.342,.399],[1.259,1.425,.224],[1.321,1.45,.002]]),
  ];
  const body=loft(rig,back,skin,32,6);
  body.material=hidePattern(body.geometry,(back.length-1)*6,32,skin,stripe,belly);
  if(id==='rex'){
    // A little expedition scarf, fastened on one side.
    const scarf=loft(rig,[[.497,1.281,.417],[.51,1.331,.512],[.528,1.433,.516],[.549,1.515,.465],[.569,1.57,.343]],
      (z,y,u,v,t)=>mix('#009494','#39dfc3',t),32);
    scarf.scale.z=1.084;
    oval(rig,'#18baa7',.458,1.404,.423,.129,.114,.134);
    for(let i=0;i<2;i++){
      const flap=oval(rig,i?'#14aa9e':'#23ccab',.515,1.344+i*.109,.187,.073,.094,.242);
      flap.rotation.x=i? .34:-.53;
    }
    oval(rig,'#ffb623',0,1.348,1.116,.129,.129,.049);
    oval(rig,ivory,0,1.348,1.161,.066,.066,.018);
  }

  let plates;
  if(id==='stego') {
    plates=group(rig);
    for(const [i,[z,y,h]] of [[-1.88,1.037,.32],[-1.55,1.138,.407],[-1.188,1.351,.548],[-.749,1.602,.739],[-.262,1.741,.87],[.224,1.715,.73],[.623,1.571,.535],[.944,1.473,.382]].entries()) {
      const scale=loft(plates,[[0,-.08,.001],[0,.04,.107,.165],[-.03,.26,.15,.239],[-.13,.539,.113,.225],[-.098,.789,.06,.098],[0,.854,.003]],
        (z,y,u,v,t)=>mix('#d33860','#ffc151',t**1.3),16);
      scale.scale.setScalar(h/.78);
      scale.position.set((i%2?1:-1)*.093,y,z);
      scale.rotation.z=(i%2?1:-1)*-.149;
    }
    fuse(plates,clay.clone());
    for (const s of sides) {
      for (const z of [-2.13,-2.374]) {
        const point=loft(rig,[[0,0,.089],[-.025,.18,.055],[-.078,.434,.002]],ivory,14);
        point.position.set(.042*s,1.047,z);
        point.rotation.z=s*-.867;
      }
    }
  } else {
    for (const z of [-1.024,-.753,-.453,-.145]) {
      const height=biped?1.593+z*.374:1.866+z*.377;
      oval(rig,accent,0,height,z,.08,.129,.145,18).rotation.x=-.39;
    }
  }
  const ornaments=fuse(rig);
  // Skin the flexible tail using distance from the pelvis, including its markings.
  const deformers=[body,ornaments].map(part=>{
    const pos=part.geometry.attributes.position;
    const verts=[];
    for(let i=0;i<pos.count;i++){
      const z=pos.getZ(i);
      if(z<-.56) verts.push([i,pos.getX(i),pos.getY(i),z,Math.pow((z+.56)/2,2)]);
    }
    pos.setUsage(T.DynamicDrawUsage);
    return {pos,verts};
  });
  return (t,walk,play,glow)=>{
    const sway=(.31+.17*walk+.35*play)*Math.sin(t*2.65);
    const wave=.135*Math.sin(t*3.1)+.27*play;
    for(const {pos,verts} of deformers){
      for(const [i,x,y,z,weight] of verts) {
        pos.setXYZ(i,x+sway*weight,y+weight*wave,z+.2*sway*sway*weight);
      }
      pos.needsUpdate=true;
    }
    if(plates) {
      const mat=plates.children[0].material;
      mat.emissive.setHSL((t*.86)%1,1,.53);
      mat.emissiveIntensity=glow*.96;
    }
  };
}

export function makeDino(parent,id,phase=0){
  const root=group(parent), rig=group(root), head=group(rig);
  const palette=colors[id], [skin,,belly]=palette;
  const rex=id==='rex', tall=id==='brachio', biped=rex||id==='para';
  const [size,headY,headZ] = {
    rex:[1.036,1.837,.573], trike:[.925,1.366,1.184], stego:[.847,1.344,1.229],
    brachio:[.862,3.192,1.261], para:[.91,1.856,.679],
  }[id];
  head.scale.setScalar(size);
  const {jaw,lids,end}=face(head,id,palette);
  const crown=rex?flowerCrown(head):null;
  const mouth=group(head,0,-.035,end);
  const hips = legPair(rig,skin,belly,biped?-.058:-.556,biped?.425:.492,biped?.953:1.019,biped?1.085:1.06,biped);
  const legs=biped?hips:hips.concat(legPair(rig,skin,belly,.586,.454,1,1,false));
  const arms=biped ? armPair(rig,skin,!rex) : [];
  const flex=torso(rig,id,palette);
  let gait=0, stride=0;
  const dino = {
    id,root,head,mouth,crown,headY,reach:headZ+end*size,
    animate(time,dt, speed, motion={}) {
      const {call=0, chew=0, play=0, jump=0, glow=0, look=0, tilt=0}=motion;
      const t=time+phase, breath=Math.sin(t*2.64);
      stride=T.MathUtils.damp(stride, Math.min(1,speed/2.35), 16, dt);
      gait+=dt*(5.5+speed*1.56);
      const bounce=Math.abs(Math.sin(gait))*stride;
      const nod=Math.sin(t*10)*play;
      rig.position.y=.019*breath+.082*bounce+jump;
      rig.rotation.z=.047*Math.sin(gait)*stride+.088*play*Math.sin(t*8);
      rig.rotation.x=.055*stride-.073*call;
      rig.scale.y=1+.009*breath;
      for(const [i,{hip,foot,s,height}] of legs.entries()) {
        const angle=gait+(s===-1?Math.PI:0)+(i>1?Math.PI:0);
        hip.rotation.x=-.437*Math.cos(angle)*stride;
        hip.position.y=height+(.229*Math.max(0,Math.sin(angle))-.067*Math.abs(Math.sin(angle)))*stride;
        foot.rotation.x=-hip.rotation.x*.83;
      }
      for(const [i,arm] of arms.entries()){
        arm.rotation.x=.34*Math.cos(gait+i*Math.PI)*stride-.18*breath-.692*call-.433*play;
      }
      head.position.set(0,headY+.023*breath-.085*chew,headZ);
      head.rotation.set(-.055+.043*breath+.042*bounce-.207*call+.184*chew+.067*nod+tilt,
        .095*Math.sin(t*1.573)+look,.052*Math.cos(t*1.682)+.101*nod,'YXZ');
      jaw.rotation.x=.052+.023*breath+.403*call+chew*(.18+.167*Math.sin(t*16))+.111*play;
      const shut = Math.sin(t*2.097)>.989 || (chew>.5 && Math.sin(t*7)>.3) || (play>.6 && Math.sin(t*6)>.65);
      for (const {eye,blink} of lids) {
        blink.visible=shut;
        eye.visible=!shut;
      }
      flex(t,stride,play,glow);
    },
  };
  dino.animate(0,0,0);
  return dino;
}

