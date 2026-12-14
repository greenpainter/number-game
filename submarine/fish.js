import { group, sin, cos, TAU, ball, bake, seeded } from './shapes.js';
import { paint, loft, fin, stroke, faceEye, cheek, laugh, tendril } from './marine.js';

const midnight='#142048';
const orange=['#bd3b17','#ff8016',[.73,'#ffaf22'],[.82,'#fe6316'],[.86,'#30203a'],[.96,'#1c1532'],'#fff6cd'];
const gold=['#fff3a1','#ffd025',[.82,'#ffb41b'],[.88,midnight],'#3073d6'];

function reefSkin(blue) {
  return paint([-.87,-.57,.78,.61],art=>{
    const {grad,fill,path,soft,oval}=art;
    if(blue){
      fill(grad(.17,-.5,.1,.54,'#7ddfff','#0586ee','#1a52df','#3baaff'));
      path('M-.82 .19 Q-.46 .56 .2 .52 Q.54 .42 .57 .18 C.37 .33 -.05 .3 -.11 .17 Q-.16 .039 .11 -.028 Q-.34 -.13 -.84 -.08Z','#101942');
      path('M-.476 .095 C-.43 .24 -.224 .224 -.232 .14 C-.222 .061 -.382 .04 -.476 .095','#1593f7');
      path('M-.87 .18 Q-.681 .045 -.541 .01 Q-.704 -.04 -.866 -.167Z','#ffe537');
      path('M-.56 -.223 Q.1 -.438 .558 -.162 Q-.005 -.526 -.56 -.223','#4acbff');
      path('M-.51 .299 Q-.03 .607 .412 .328',null,'#5ea6ff',.035);
    }else{
      fill(grad(.2,-.41,.03,.51,'#ffbe58','#fa5112','#ff7010','#ffb51a'));
      path('M-.546 -.2 Q-.068 -.542 .69 -.117 L.78 -.57H-.73Z',grad(0,-.18,0,-.5,'#ffba58','#fff3bb'));
      // Each band wraps all the way around to the far cheek.
      for(const d of [
        'M.105 .57 C.218 .307 .11 .106 .186 -.076 Q.23 -.275 .18 -.54 L.374 -.54 C.388 -.28 .32 -.101 .332 .049 Q.35 .31 .294 .57Z',
        'M-.358 .57 C-.25 .23 -.366 .058 -.347 -.109 Q-.291 -.314 -.353 -.54 H-.158 Q-.102 -.297 -.144 -.138 C-.182 .031 -.011 .009 -.084 .142 Q-.171 .28 -.102 .57Z',
        'M-.791 .203 Q-.719 -.009 -.765 -.239 L-.641 -.245 Q-.596 .017 -.641 .248Z'
      ])path(d,grad(0,-.448,0,.475,'#ecb4a6','#fffcf5','#ffffff','#fff3ce'),'#291b34',.042);
      soft(.58,.135,.139,.141,'#ffcc444f');
    }
    soft(-.084,-.079,.296,.164,'#3c082b86');
    soft(.463,.081,.178,.154,'#480e36a8');
    for(let i=0;i<4;i++)oval(.374+.036*i,.264+.023*sin(i*2),.012,.009,'#fffbc38c');
    cheek(art,.415,-.082,.101);
    laugh(art,.591,-.069,.78,.025);
    oval(.652,.051,.012,.008,'#62273d');
  });
}

export function reefFish(g,id) {
  const blue=id==='tang';
  const motion={motion:1,flex:[.02,1.2,.452]};
  const body=loft(g,[
    [-.818,.019,-.018,.01],[-.789,.086,-.07,.055],[-.62,.111,-.103,.104],
    [-.463,.245,-.243,.165],[-.246,.391,-.353,.262],[.048,.471,-.399,.333],
    [.328,.427,-.364,.304],[.522,.331,-.292,.237],[.657,.185,-.187,.169],
    [.724,.062,-.092,.092],[.737,.004,-.031,.046],[.74,-.013,-.013,.001]
  ],reefSkin(blue),motion);
  if(blue)g.scale.set(.962,1.125,1);
  const finTint=blue?gold:orange;
  const tail=fin(g,[[-.682,.076],[-.792,.077],[-1.016,.394],[-1.105,.315]],
    [[-.682,-.076],[-.856,-.093],[-1.014,-.356],[-1.109,-.291]],finTint,{...motion,bow:blue?-.126:.129,thickness:.062,scallop:.008,ribs:8});
  const dorsals=paint([-.68,-.54,.441,.64],({fill,grad,path})=>{
    fill(blue?'#133679':'#ff8f11');
    const top='M-.626 .149 C-.592 .477 -.477 .425 -.358 .545 Q-.319 .607 -.226 .556 Q-.13 .628 -.039 .563 Q.089 .604 .12 .531 Q.288 .548 .414 .328';
    const bottom='M-.595 -.127 Q-.607 -.451 -.497 -.454 Q-.28 -.563 .056 -.29';
    for(let j=0;j<15;j++){
      const x=-.62+j*.067;
      path('M'+x+' .64 l.174 -.38 M'+x+' -.52 l.142 .274',null,'#fffabb6b',.009);
    }
    for(const d of [top,bottom]){
      path(d,null,midnight,.087);
      path(d,null,blue?'#4494ff':'#ffebbc',.018);
    }
  },256);
  const top=loft(g,[[-.61,.153,.153,.001],[-.56,.329,.09,.044],[-.446,.44,.133,.056],[-.326,.551,.219,.072],[-.23,.545,.286,.071],[-.13,.579,.32,.069],[-.05,.555,.343,.067],[.041,.561,.359,.062],[.111,.528,.371,.046],[.243,.477,.391,.038],[.37,.358,.358,.001]],dorsals,{...motion,sides:14});
  const bottom=loft(g,[[-.59,-.126,-.127,.001],[-.561,-.115,-.389,.046],[-.473,-.098,-.458,.058],[-.26,-.206,-.455,.063],[.042,-.352,-.352,.001]],dorsals,{...motion,sides:14});
  const flap=group(g,.086,-.006,.325);
  fin(flap,[[0,.032],[-.167,.093,.076],[-.391,.087,.087],[-.38,-.014,.065]],
    [[0,-.043],[-.091,-.18,.069],[-.213,-.218,.088],[-.32,-.195,.066]],finTint,{bow:.109,thickness:.05,ribs:5});
  const blink=faceEye(g,body,.482,.102,.119,blue?'#7945c1':'#9a450a',.34);
  return (t,play)=>{
    for(const mesh of [body,top,bottom,tail])stroke(mesh,t*6.8,play);
    flap.rotation.y=.28+.39*sin(t*5.72);
    flap.rotation.z=.147*sin(t*5.72)+play*.41;
    blink(t,play);
  };
}

export function roundFish(g,id){
  const puff=id==='puffer', motion={motion:1,flex:[-.24,.87,.394]};
  const tint=puff?['#ffe366','#ffab12','#ff6c12','#ffcd42']:['#4dd1bd','#30eada','#1192d7','#b6fff1'];
  const ink=paint([-.74,-.656,.764,.701],art=>{
    const {fill,grad,path,oval,soft}=art;
    fill(puff?grad(0,-.22,0,.61,'#ffdf50','#ffb616','#fb7614'):grad(0,-.45,0,.61,'#e191fc','#8644ce','#292582'));
    path('M-.71 -.068 C-.369 -.06 -.241 -.343 .154 -.183 Q.466 -.068 .8 -.05 L.86 -.756 H-.75Z',puff?'#fff1b4':'#eeabff');
    const rand=seeded(86);
    for(let k=0;k<49;k++){
      const x=rand()*.964-.615,y=rand()*.597-.046;
      if(x>.094&&y<.31)continue;
      const r=.012+rand()*.032;
      oval(x,y,r,r*.897,puff?'#bc4811b0':'#5fdaf598');
      if(k%2)oval(x-.005,y+.005,r*.452,r*.446,puff?'#ffc34c':'#93fbff');
    }
    if(!puff)for(let j=0;j<6;j++){
      const x=-.497+j*.113,y=.222+.07*sin(j*.634);
      soft(x,y,.077,.084,'#32ffeccc'); oval(x,y,.027,.026,'#d1fff4');
    }
    soft(-.224,-.096,.232,.179,'#5715396f');
    soft(.311,.132,.242,.231,'#47164596');
    cheek(art,.223,-.058,.129);
    laugh(art,.526,-.062,1.014,.076);
    if(!puff){
      path('M.429 -.051 l.037 -.039 l.011 .037 M.579 -.056 l.015 -.041 l.028 .055','#fff5eb');
    }
  });
  const body=loft(g,[[-.747,.003,.003,.001],[-.672,.097,-.078,.082],[-.55,.197,-.202,.212],
    [-.401,.432,-.417,.366],[-.12,.584,-.562,.499],[.144,.586,-.586,.548],
    [.431,.454,-.495,.429],[.608,.269,-.332,.297],[.696,.103,-.124,.158],
    [.71,-.011,-.011,.001]],ink,motion);
  const tail=fin(g,[[-.598,.06],[-.684,.054],[-.945,.296],[-1.01,.202]],
    [[-.598,-.06],[-.717,-.054],[-.965,-.339],[-1.007,-.195]],tint,{...motion,bow:.124});
  const dorsal=fin(g,[[-.224,.442],[-.228,.578],[-.498,.737],[-.586,.627]],
    [[-.19,.349],[-.347,.32],[-.547,.312],[-.59,.418]],tint,{...motion,bow:.085});
  const flap=group(g,-.078,-.001,.502);
  fin(flap,[[0,.052],[-.107,.089,.061],[-.314,.158,.064],[-.36,.071,.053]],
    [[0,-.047],[-.071,-.122,.047],[-.286,-.222,.069],[-.342,-.151,.059]],tint,{bow:.168,scallop:.012});
  const blink=faceEye(g,body,.316,.136,.153,puff?'#96440e':'#3c83b3',.32);
  const lure=group(g,0,.477,0);
  if(puff){
    for(let j=0;j<23;j++){
      const a=TAU*j/23,x=.602*cos(a)+.06,y=.544*sin(a);
      if((x>.195&&y<.441)||x<-.442)continue;
      ball(lure,y>0?0xff9b20:0xffda75,x,y-.477,.038,.121,.052,.058,a);
    }
    for(const [x,y] of [[-.149,.383],[.009,.425],[-.316,.217],[.095,.29],[-.195,.157],[-.33,-.221],[-.073,-.326],[.103,-.379],[.308,-.264]]){
      ball(lure,y>0?0xffac1e:0xffe0a0,x,y-.477,body.front(x,y),.036,.049,.061,x*.54);
    }
  }else{
    const wire=paint([0,0,1,1],({grad,fill})=>fill(grad(0,0,1,0,'#624cde','#59fbfb','#ffdf8e')),64);
    tendril(g,[[0,.484,0],[.061,.802,0],[.254,1.004,0],[.538,1.027,0],[.741,.808,0]], [.056,.04,.03,.033,.037],wire);
    ball(lure,0xffb826,.741,.29,0,.156,.188,.15);
    ball(lure,0xfffdab,.743,.286,.023,.144,.177,.164);
    ball(lure,0xffffde,.792,.351,.151,.058,.063,.048);
  }
  bake(lure);
  if(!puff)g.userData.bulb=group(lure,.741,.29,.175);
  return (t,play)=>{
    for(const mesh of [body,tail,dorsal])stroke(mesh,t*6.14,play);
    flap.rotation.z=.315*sin(7*t)+play*.5;
    flap.rotation.y=.27+.24*sin(7*t+1.29);
    if(puff)g.scale.set(1+.19*play,1+.437*play,1+.306*play);
    else lure.rotation.z=.038*sin(3*t+play*4);
    blink(t,play);
  };
}
