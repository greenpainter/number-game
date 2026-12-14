import { FrontSide } from 'three';
import { group, cos, sin, TAU, seeded } from './shapes.js';
import { paint, loft, grid, finish, tendril, stroke, eye, faceEye, cheek, laugh } from './marine.js';

function freckles(art,width,y,rise,tint){
  const random=seeded(261);
  for(let i=0;i<29;i++){
    const x=width*(random()*2-1),h=y+rise*random()-.3*x*x;
    const r=.008+.024*random();
    art.oval(x,h,r*1.17,r,tint,-x*.6);
  }
}

function armSkin(squid){
  return paint([0,0,1,1],({fill,grad,oval,path})=>{
    fill(grad(0,0,1,.03,...(squid?['#d54850','#ff9645','#ffab73','#fff0ae']:
      ['#c42e62','#fb4075','#ff6b79','#ffb585'])));
    for(const v of [.23,.74]){
      path('M0 '+v+'h1',null,'#ffd3a896',.19);
      for(let j=0;j<10;j++){
        const u=.116+j*.088;
        oval(u,v,.037,.081,'#ffe7c7');
        oval(u,v,.023,.038,'#dd5178');
        oval(u-.005,v+.009,.011,.022,'#ff9993');
      }
    }
  },256);
}

function arm(parent,points,ink,i,width,amplitude,length=1){
  const anchor=group(parent,...points[0]);
  const local=points.map(p=>p.map((v,k)=>v-points[0][k]));
  const limb=tendril(anchor,local,[1,1.06,.93,.75,.55,.388,.284,.18,.012].map(f=>f*width),ink,
    {motion:3,flex:[amplitude,.127*length,.062],phase:i*1.421,sides:14,steps:35});
  return (t,play)=>{
    stroke(limb,t*3.083,play);
    anchor.rotation.z=sin(t*2.71+i*1.61)*(.072+.231*play);
  };
}

export function octopus(g){
  const ink=paint([-.636,-.386,.636,.836],art=>{
    const {fill,grad,oval,soft,path}=art;
    fill(grad(0,-.394,0,.852,'#f54375','#ee285e','#ff5461','#ff9679'));
    soft(0,-.243,.506,.358,'#ffb187d4');
    freckles(art,.494,.415,.295,'#ffe49c8a');
    for(const s of [-1,1]){
      soft(s*.257,.085,.172,.165,'#7d10488a');
      cheek(art,s*.371,-.047,.107);
      path('M'+(.262*s-.065)+' .26 q.054 .048 .116 .018',null,'#a9224cc9',.021);
    }
    oval(0,-.064,.125,.118,'#be2148');
    oval(0,-.051,.122,.11,grad(0,-.161,0,.045,'#ff6d71','#ffcc99'));
    oval(0,-.046,.073,.071,'#6e1a3c');
    oval(0,-.072,.045,.026,'#ff6672');
    oval(-.064,.012,.026,.012,'#fff5cd',.52);
  });
  const head=loft(g,[[-.346,.047,-.047,.037],[-.304,.336,-.336,.284],[-.139,.506,-.506,.427],
    [.079,.57,-.57,.486],[.395,.561,-.561,.509],[.596,.444,-.444,.421],[.733,.249,-.249,.284],
    [.788,.113,-.113,.129],[.804,.002,-.002,.002]],ink,{vertical:true});
  const moves=[],skin=armSkin(false);
  for(const s of [-1,1]){
    moves.push(faceEye(g,head,s*.25,.093,.124,'#752774',s*.254));
    const limbs=[
      [[.351,-.136,-.114],[.631,-.224,-.173],[.834,-.012,-.189],[.785,.122,-.161],[.692,.039,-.153]],
      [[.269,-.198,-.131],[.56,-.395,-.202],[.789,-.423,-.161],[.861,-.348,-.139],[.805,-.327,-.126]],
      [[.251,-.126,.113],[.471,-.339,.282],[.697,-.293,.305],[.717,-.179,.318],[.645,-.165,.336]],
      [[.117,-.143,.153],[.134,-.419,.468],[.313,-.566,.514],[.472,-.521,.503],[.454,-.413,.499],[.383,-.449,.471]]
    ];
    limbs.forEach((points,i)=>{
      moves.push(arm(g,points.map(([x,y,z])=>[x*s,y,z]),skin,i*2+s*.62,i<2?.118:.135,.072));
    });
  }
  return (t,play)=>{
    const breath=.024*sin(t*3.25);
    g.scale.set(1+breath,1-breath,1+breath);
    moves.forEach(fn=>fn(t,play));
  };
}

export function squid(g){
  const headInk=paint([-.497,-.417,.497,1.16],art=>{
    const {fill,grad,soft,path,oval}=art;
    fill(grad(0,-.416,0,1.16,'#ffad5e','#ff6739','#fa554d','#f88444','#ffdc73'));
    path('M-.555 .242 Q0 .112 .555 .242 L.55 .296 Q0 .157 -.55 .285Z','#ce304486');
    path('M-.482 .22 Q0 .107 .493 .228',null,'#ffcc81',.038);
    soft(0,-.181,.365,.187,'#ffe093a8');
    for(const sign of [-1,1]){
      soft(sign*.219,.012,.176,.189,'#6d1c3489');
      cheek(art,sign*.287,-.136,.11);
      for(let i=0;i<8;i++)oval(sign*(.266-.014*i),.33+i*.074,.025,.032,'#ffda6da1',sign*.485);
    }
    for(let j=0;j<4;j++)
      path('M-.114 '+(.472+.114*j)+'q.114 .072 .228 0',null,'#ffcd746e',.022);
    laugh(art,0,-.092,.794);
  });
  const head=loft(g,[[-.393,.06,-.06,.046],[-.32,.253,-.253,.226],[-.116,.406,-.406,.352],
    [.058,.414,-.414,.345],[.175,.364,-.364,.318],[.24,.424,-.424,.346],[.595,.335,-.335,.287],
    [.894,.187,-.187,.169],[1.09,.055,-.055,.052],[1.137,.001,-.001,.001]],headInk,{vertical:true});
  const mantle=paint([-.671,.268,.671,1.136],({fill,path,grad})=>{
    fill(grad(0,.223,0,1.039,'#ff5f42','#f04f4a','#ffca6c'));
    for(const s of [-1,1]){
      for(let i=0;i<9;i++)path('M0 .946 L'+(s*(.197+i*.074))+' .25',null,'#ffc35895',.012);
      path('M0 1.08 Q'+s*.776+' .566 '+s*.602+' .389',null,'#ffc67e',.034);
    }
  },256);
  const wings=loft(g,[[.297,.333,-.333,.007],[.354,.574,-.574,.037],[.443,.644,-.644,.05],
    [.577,.583,-.583,.071],[.839,.334,-.334,.087],[1.059,.079,-.079,.025],[1.112,0,0,.001]],
    mantle,{vertical:true,sides:18});
  wings.position.z=-.141;
  const moves=[],skin=armSkin(true);
  for(const s of [-1,1]){
    moves.push(faceEye(g,head,s*.208,.008,.129,'#147c9e',s*.24));
    for(let i=0;i<4;i++){
      const x=.056+i*.074,z=.21-i*.115;
      moves.push(arm(g,[[s*x*.78,-.195,z*.58],[s*x*1.194,-.421,z],[s*x*1.171,-.609+.05*i,z+.04],
        [s*(x*1.4+.017),-.773+.079*i,z+.051],[s*(x*1.31+.105),-.677+.069*i,z+.067]],
      skin,2*i+s*.484,.074,.057,.61));
    }
    const reach=tendril(g,[[s*.239,-.167,-.034],[s*.493,-.419,.018],[s*.513,-.69,.047],
      [s*.337,-.891,.124],[s*.344,-1.054,.151],[s*.448,-1.106,.201]],
    [.079,.064,.046,.041,.041,.052,.091,.052,.001],skin,
    {motion:3,flex:[.103,.11,.084],phase:s*1.2});
    moves.push((t,play)=>stroke(reach,t*3.1,play));
  }
  return (t,play)=>{
    wings.scale.x=1+.079*sin(5*t+play*3);
    moves.forEach(fn=>fn(t,play));
  };
}

export function jelly(g){
  // Azimuthal UVs let the veins follow the umbrella from crown to scallops.
  const bellInk=paint([0,0,1,1],art=>{
    const {fill,grad,path,oval,soft,c}=art;
    fill(grad(0,0,0,1,'#ffcff4','#9f69ef','#6250d8','#439df0','#9afcf7'));
    for(let i=0;i<14;i++){
      const f=i/14;
      path('M'+f+' 0q.023 .249 0 .51T'+f+' 1',null,'#c6ffff50',.004);
      for(let k=0;k<3;k++){
        const x=f+.015+k*.014,y=.098+.027*(k%2);
        soft(x,y,.021,.077,'#effeffb0');
        oval(x,y,k===1?.006:.004,k===1?.023:.016,'#ebffff');
      }
    }
    path('M0 .049H1',null,'#f5e2ff',.03);
    c.save();
    c.translate(.5,.198);
    c.scale(.236,.69);
    for(const s of [-1,1])cheek(art,s*.363,-.04,.114);
    laugh(art,0,.041,.917);
    c.restore();
  });
  const bellGeo=grid(32,98,(u,v)=>{
    const a=(v-.5)*TAU, r=.722*sin(u*1.735)*(1-.018*cos(14*a)*u);
    const y=.805-.836*(1-cos(u*1.598))-.054*(1+cos(a*14))*u**4;
    return [r*sin(a),y,r*cos(a)*.883,v,1-u];
  },true,true);
  const bell=finish(g,bellGeo,bellInk,{opacity:.869,gloss:1.25,shine:.164});
  bell.material.side=FrontSide;
  bell.renderOrder=3;
  const trim=paint([0,0,1,1],({grad,fill})=>fill(grad(0,0,0,1,'#f9cffe','#a160ea','#f3aaff','#f5edff')),128);
  const frills=finish(g,grid(12,112,(u,v)=>{
    const a=TAU*v;
    const r=.638+.074*sin(u*Math.PI)+.033*cos(a*14);
    return [r*sin(a),-.032-u*.213-.069*cos(a*14),r*cos(a)*.877,v,1-u];
  },true,true),trim,{gloss:.59});
  const moves=[];
  const ribbons=[['#ce6eff','#ee96ff','#74f8ff'],['#6848e1','#5cddff','#fbf8ff']].map(colors=>
    paint([0,0,1,1],({grad,fill})=>fill(grad(0,0,1,0,...colors)),96));
  for(let i=0;i<13;i++){
    const x=(i-6)*.093,z=.236*sin(i*3.53),long=i%2===0;
    const len=long?.912+.151*cos(i):.631+.093*cos(i*3.21);
    const width=long?.024:.079;
    const pts=Array.from({length:8},(_,j)=>{
      const u=j/7;
      return [x+.065*sin(7*u+i*.81)+u*.044,-.106-u*len,z+.074*cos(j*1.36+i)];
    });
    const arm=tendril(g,pts,[1.2,1,.833,.895,.674,.812,.42,.005].map(f=>width*f),
      ribbons[i%2],{motion:3,flex:[.202,.053,.085],phase:i*.742,shine:.36,sides:9});
    moves.push((t,play)=>stroke(arm,t*3.265,play));
  }
  for(const s of [-1,1]){
    const blink=eye(g,s*.246,.256,.604,.108,'#563bb1',s*.184);
    moves.push(blink);
  }
  return (t,play)=>{
    const b=sin(t*3.076+play*2.396);
    bell.scale.set(1+.084*b,1-.092*b,1+.049*b);
    frills.scale.x=1+.077*b;
    moves.forEach(fn=>fn(t,play));
  };
}

export function crab(g){
  const ink=paint([-.741,-.43,.741,.524],art=>{
    const {fill,grad,path,oval,soft}=art;
    fill(grad(0,-.249,0,.392,'#df3228','#fc4324','#ff9334','#ffb854'));
    path('M-.726 -.065 Q0 -.253 .726 -.065L.765 -.479H-.765Z',
      grad(0,-.429,0,-.098,'#ee7f2a','#ffce6a','#ffefa2'),'#d74820',.017);
    for(let i=0;i<3;i++){
      path('M-.389 '+(-.146-i*.069)+' q.352 -.127 .778 0',null,'#cc5a294f',.012);
    }
    for(const s of [-1,1]){
      soft(s*.268,.205,.182,.171,'#aa3e2198');
      cheek(art,s*.332,.012,.135);
      for(let j=0;j<4;j++)oval(s*(.396+j*.044),.171+.033*cos(j*2.19),.016,.022,'#fff2a9');
    }
    laugh(art,.013,.014,1.18);
  });
  loft(g,[[-.401,.011,-.011,.006],[-.356,.278,-.278,.193],[-.218,.528,-.528,.315],
    [-.053,.647,-.647,.408],[.108,.684,-.684,.398],[.208,.567,-.567,.362],
    [.331,.364,-.364,.239],[.389,.024,-.024,.018]],ink,{vertical:true});
  const armInk=paint([0,0,1,1],({fill,grad})=>fill(grad(0,0,1,0,'#b1251d','#fa5221','#ff9741',[.79,'#f34b21'],'#ffcf6a')),128);
  const clawInk=paint([-.184,-.182,.492,.583],({fill,grad,path,oval})=>{
    fill(grad(0,-.139,0,.49,'#c62b21','#fa3314','#ff7d34','#fff4ad'));
    path('M-.098 .319 Q.156 .214 .429 .364 L.488 .644H-.149Z','#fff4bb');
    oval(.015,.089,.018,.025,'#fff2a9');
    oval(.076,.132,.032,.023,'#fff2a9');
  },256);
  const moves=[];
  for(const s of [-1,1]){
    const side=group(g);
    side.scale.x=s;
    const stalk=group(side,.273,.18,.235);
    tendril(stalk,[[0,0,0],[.02,.138,.024],[.035,.228,.031]],[.111,.081,.106],armInk,{steps:12});
    const blink=eye(stalk,.038,.233,.059,.163,'#79421d',.052);
    moves.push((t,p)=>{stalk.rotation.z=.047*sin(3*t+s)+.116*p;blink(t,p)});
    for(let j=0;j<4;j++){
      const leg=group(side,.39,-.185+j*.068,.153-j*.129);
      leg.rotation.y=.166*j;
      tendril(leg,[[0,0,0],[.136+.034*j,-.067,.03],[.207+.057*j,-.009,.043],[.291+.048*j,-.089,.072],[.31+.06*j,-.307,.166]],
        [.079,.057,.088,.065,.047,.081,.062,.036,.001],armInk,{steps:21,sides:10});
      moves.push((t,play)=>{leg.rotation.z=-.047+sin(t*6.27+j*2.71+s)*(.092+.225*play)});
    }
    const arm=group(side,.539,.041,-.045);
    tendril(arm,[[0,0,0],[.185,-.078,.032],[.31,-.039,.057],[.374,.168,.091]],[.093,.11,.084,.125],armInk,{steps:18});
    const hand=group(arm,.367,.227,.104);
    hand.rotation.z=.207;
    loft(hand,[[-.164,.054,.047,.01],[-.121,.168,-.065,.102],[.012,.255,-.151,.172],
      [.171,.273,-.106,.153],[.309,.203,.033,.102],[.415,.124,.042,.051],
      [.479,.056,.056,.001]],clawInk,{vertical:true,sides:22});
    const thumb=group(hand,-.061,.059,.061);
    loft(thumb,[[-.101,.072,-.066,.059],[.021,.121,-.111,.118],[.197,.066,-.116,.091],
      [.321,.011,-.059,.057],[.386,-.019,-.019,.001]],clawInk,{vertical:true,sides:20});
    moves.push((t,play)=>{
      arm.rotation.z=.034+.104*sin(t*3.16+s*.842)+play*.345;
      thumb.rotation.z=.382+.192*cos(t*4.47+s)+play*.367*sin(t*14);
    });
  }
  return (t,play)=>moves.forEach(fn=>fn(t,play));
}
