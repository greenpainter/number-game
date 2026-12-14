import { group, ball, bake, ring, tube, hull, star, PI, TAU, cos, sin } from './shapes.js';

const navy = 0x143c62, metal = 0x42819c, sun = 0xffca22, brass = 0xf38b10;
const cream = 0xfff8dd, red = 0xf13b31, white = 0xfffdf4, ink = 0x3a2024;

function captain(g) {
  const bear = group(g,.035,-.016,.08);
  ball(bear,0x148fc8,0,-.294,0,.254,.138,.14);
  for(const s of [-1,1]){
    ball(bear,cream,s*.233,.125,.03,.098,.109,.08);
    ball(bear,0xffb39a,s*.235,.123,.094,.058);
    ball(bear,cream,s*.226,-.302,.19,.10,.09,.094);
  }
  ball(bear,white,0,-.037,.06,.32,.274,.205);
  const eyes = group(bear,0,-.014,.254);
  for(const s of [-1,1]){
    ball(eyes,ink,.025+s*.134,0,-.008,.027,.037,.022);
    ball(eyes,white,.017+s*.134,.01,.012,.008);
    ball(bear,0xff9785,.02+s*.193,-.093,.216,.056,.028,.015);
    tube(bear,ink,.009,[[.035,-.095,.303],[.035+s*.035,-.125,.29],[.035+s*.072,-.108,.28]],8);
  }
  bake(eyes);
  ball(bear,cream,.035,-.093,.254,.116,.08,.043);
  ball(bear,ink,.035,-.067,.298,.045,.031,.021);
  const hat=group(bear,-.025,.201,.099);
  hat.rotation.z=.12;
  ball(hat,navy,0,0,0,.204,.062,.186);
  ball(hat,white,0,.086,0,.236,.118,.18);
  ball(hat,0x216497,.02,.009,.121,.201,.038,.093);
  ball(hat,navy,.035,-.016,.157,.18,.028,.13);
  star(hat,sun,.008,.08,.192,.056);
  bake(bear);
  return eyes;
}

export function makeBoat() {
  const root=group(), g=group(root);
  // Streamlined body and red tail planes.
  hull(g,sun,[[-1.46,0,.02],[-1.36,0,.24],[-.79,0,.56],[-.23,.01,.77],[.39,.025,.81],[.96,.028,.66],[1.33,.03,.31],[1.398,.03,.005]],48,38);
  for (const s of [-1,1]){
    ball(g,red,-1.13,s*.304,-.048,.146,.41,.115,s*.43);
    ball(g,0xff622a,-1.195,s*.468,-.012,.102,.14,.096,s*.42);
  }
  ball(g,navy,-1.37,0,0,.12,.247,.246);
  ball(g,brass,-1.43,0,0,.128,.174,.175);
  const rotor=group(g,-1.57,0,0);
  ball(rotor,navy,0,0,0,.178,.111,.111);
  ball(rotor,sun,-.111,0,0,.113,.095,.095);
  for(let i=0;i<3;i++){
    const r=group(rotor);
    r.rotation.x=TAU*i/3;
    ball(r,red,0,.26,0,.094,.222,.115,.14).rotation.y=.44;
    ball(r,cream,-.014,.38,0,.081,.034,.092,.14).rotation.y=.44;
  }
  bake(rotor);
  // Dive planes, ballast tanks, periscope and lamp.
  for (const s of [-1,1]){
    ball(g,brass,-.02,-.725,s*.345,.54,.13,.126);
    ball(g,navy,-.02,-.824,s*.345,.595,.077,.099);
  }
  ball(g,brass,-.29,.666,0,.455,.257,.39);
  ball(g,sun,-.29,.713,0,.439,.26,.367);
  ball(g,navy,-.29,.937,0,.343,.075,.294);
  ball(g,0xff661d,-.29,.984,0,.283,.063,.258);
  tube(g,sun,.098,[[-.3,1,0],[-.3,1.21,0],[-.25,1.32,0],[-.11,1.346,0],[.025,1.346,.02]],20,14);
  ball(g,navy,-.3,1.106,0,.109,.034,.108);
  const scope=group(g,.032,1.346,.022);
  scope.rotation.y=1.1;
  ball(scope,red,0,0,0,.186,.18,.173);
  ring(scope,cream,0,0,.082,.135,.021);
  ball(scope,navy,0,0,.137,.122,.122,.055);
  ball(scope,0x6deafc,-.02,.018,.182,.055,.066,.018);
  ball(g,brass,1.262,-.171,.136,.152,.223,.19,.48);
  ball(g,navy,1.326,-.157,.175,.128,.184,.177,.43);
  ball(g,0xfff8a3,1.371,-.137,.207,.119,.151,.156,.36);
  ball(g,white,1.42,-.115,.294,.055,.086,.077);
  ball(g,0xffef83,1.014,.468,.267,.151,.037,.046,-.57);
  // Deep brass-rimmed porthole with the captain and reflections.
  const port=group(g,.3,.045,.725);
  ball(port,brass,0,0,-.17,.705,.705,.275);
  ring(port,navy,0,0,-.02,.588,.103);
  ring(port,metal,0,0,.019,.589,.081);
  ring(port,0xacdfd9,0,0,.067,.626,.014);
  ball(port,navy,0,0,.025,.54,.54,.09);
  ball(port,0x077799,0,0,.058,.494,.496,.062);
  ring(port,0x62ddf1,0,0,.106,.495,.016);
  for(let i=0;i<12;i++){
    const a=i*TAU/12;
    ball(port,0xffea98,cos(a)*.579,sin(a)*.579,.096,.028);
  }
  const eyes=captain(port);
  ring(port,white,0,0,.32,.425,.025,.59,2.12);
  ball(port,white,-.413,.092,.32,.021,.036,.013,-.22);
  ring(port,0x93f3fc,0,0,.32,.427,.014,.51,5.68);
  // Bake the port first so that the bear and its eyelids can animate independently.
  bake(port);
  for(let j=0;j<3;j++){
    ball(g,brass,-.55-j*.128,.058,.654-j*.065,.042,.142-j*.015,.039,-.057);
    ball(g,navy,-.55-j*.128,.063,.669-j*.065,.032,.122-j*.015,.029,-.057);
  }
  ball(g,brass,-.704,-.292,.517,.388,.147,.159,.21);
  ball(g,red,-.737,-.27,.586,.395,.132,.15,.21);
  ball(g,0xff9672,-.79,-.21,.688,.187,.021,.025,.24);
  const badge=group(g,.935,.15,.59);
  star(badge,0xff761e,0,0,0,.181,.26);
  star(badge,0xfff9ad,0,0,.029,.142,.26);
  bake(badge);
  bake(g);
  return { root, badge, update(time,dt,speed,turn,tilt) {
    rotor.rotation.x -= dt*(6+speed*3);
    eyes.scale.y = Math.abs((time % 3.7)-.85)<.073 ? .09 : 1;
    g.rotation.z += (tilt - g.rotation.z)*(1-Math.exp(-7*dt));
    g.position.y=.062*sin(time*2.1);
    g.scale.x=turn;
  }};
}
