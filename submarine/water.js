import * as T from 'three';
import { seeded, sin, cos, TAU } from './shapes.js';
import { SPAN, LAP, wrap, clamp } from './reef.js';

// A seamless strip of submerged cliffs, distant fish, and the glittering
// water surface. The three channels move at different speeds in the shader.
function oceanTexture() {
  const canvas=document.createElement('canvas');
  canvas.width=1536; canvas.height=768;
  const ctx=canvas.getContext('2d'), random=seeded(541);
  const w=canvas.width,h=canvas.height;
  ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);
  const oval=(x,y,a,b,rotation=0)=>{
    ctx.beginPath();ctx.ellipse(x,y,a,b,rotation,0,TAU);ctx.fill();
  };
  for(let layer=0;layer<3;layer++){
    ctx.fillStyle=['#3c0000','#7e0000','#d00000'][layer];
    const ridge=x=> h*(.685+.111*layer+.105*sin(x*TAU/w*3+layer*3)+.047*cos(x*TAU/w*7+layer*4)+.044*sin(x*TAU/w*2));
    for(let x=0;x<w;x+=17){
      const of=random()*61;
      for(const xx of [x,x+w,x-w]){
        const y=ridge(x)+of;
        oval(xx,y+151,57,183,.06*sin(x));
        ctx.fillRect(xx-16,y,35,h-y);
        for(let k=0;k<5;k++){
          const a=k*.44-.94+sin(x)*.23;
          oval(xx+sin(a)*21,y-14+cos(a)*17,8,22+14*cos(x*k),-a);
        }
        if(x%221===0){
          const high=59+49*(1+cos(x*3));
          oval(xx,y-high*.37,41,high*.65,-.064);
          oval(xx+17,y-high*.54,34,high*.57,.1);
          for(let j=0;j<7;j++)oval(xx+sin(j*3)*33,y-high,14,21+j*3,sin(j));
        }
      }
    }
  }
  ctx.globalCompositeOperation='lighter';
  ctx.fillStyle='#00bd00';
  for(let i=0;i<9;i++){
    const x=94+i*166, y=135+random()*289;
    for(let k=0;k<9;k++){
      const px=x+random()*135-69, py=y+random()*77-37;
      const s=3+random()*6, dir=i%2?1:-1;
      oval(px,py,s,s*.38);
      ctx.beginPath();ctx.moveTo(px+dir*s*.54,py);
      ctx.lineTo(px+dir*s*1.57,py-.58*s);ctx.lineTo(px+dir*s*1.57,py+.58*s);
      ctx.fill();
    }
  }
  // Organic, connected cells seen from beneath the waves.
  const cols=20, rows=10, cell=w/cols;
  const corners = Array.from({length:cols},()=>Array.from({length:rows},()=>[(random()-.5)*.54,(random()-.5)*.54]));
  const corner=(i,j)=>{
    const v=corners[(i+cols)%cols][(j+rows)%rows];
    return [(i+v[0]+.27*(j%2))*cell,(j+v[1])*cell];
  };
  ctx.strokeStyle='#0000a9'; ctx.lineWidth=4;ctx.shadowColor='#0000ff';ctx.shadowBlur=10;
  for(let j=-1;j<=rows;j++)for(let i=-1;i<=cols;i++){
    const p=corner(i,j);
    ctx.beginPath();
    for(const [a,b] of [[i+1,j],[i,j+1]]){
      const q=corner(a,b);
      ctx.moveTo(...p);
      const sign=random()-.5;
      ctx.quadraticCurveTo((p[0]+q[0])*.5+(q[1]-p[1])*sign*.6,(p[1]+q[1])*.5+(p[0]-q[0])*sign*.6,...q);
    }
    ctx.stroke();
  }
  const tex=new T.CanvasTexture(canvas);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  return tex;
}

export function createWater(scene) {
  const uniforms={
    atlas:{value:oceanTexture()},time:{value:0},view:{value:new T.Vector3()},
    blue:{value:0},deep:{value:0}
  };
  const mat=new T.ShaderMaterial({
    uniforms, depthTest:false, depthWrite:false,
    vertexShader:`
      varying vec2 st;
      void main(){st=uv; gl_Position=vec4(position.xy,1.0,1.0);}`,
    fragmentShader:`
      varying vec2 st;
      uniform float time, blue, deep;
      uniform vec3 view;
      uniform sampler2D atlas;
      void main(){
        float t=time*.48, y=st.y;
        float x=(st.x-.5)*view.y/view.z;
        float world=x+view.x*.022;
        float ripple=sin(14.*world+t+sin(world*7.+t*.32))*0.006;
        float v=y+ripple;
        vec3 top=mix(vec3(.22,.92,.90),vec3(.27,.79,.99),blue);
        top=mix(top,vec3(.18,.25,.60),deep);
        vec3 mid=mix(vec3(.0,.50,.78),vec3(.04,.395,.77),blue);
        mid=mix(mid,vec3(.055,.08,.34),deep);
        vec3 bottom=mix(vec3(.025,.22,.45),vec3(.14,.039,.32),deep);
        vec3 col=mix(bottom,mid,smoothstep(-.06,.56,y));
        col=mix(col,top,smoothstep(.45,1.03,v));
        float sun=exp(-2.8*length(vec2((world+.19)*.83,(v-1.)*1.25)));
        col+=vec3(.48,.42,.31)*sun*(1.-deep*.82);
        vec2 reefUV=vec2(world*.5+.48,clamp(y+.002*sin(13.*x+2.*t+y*6.),.01,.99));
        float cliff=texture2D(atlas,reefUV, 2.).r;
        col=mix(col,bottom*.68,cliff*.51);
        float fish=texture2D(atlas,reefUV+vec2(.03*sin(t*.39)+.36*view.x*.022,.014*sin(t*1.2))).g;
        col=mix(col,bottom,fish*.33);
        float u=(world+.23)/(1.36-y*.49) + .018*sin(t*.36+world*4.);
        float light=sin(26.*u+t*.42)+.72*sin(44.*u-t*.3)+.41*sin(84.*u+t*.57);
        light=smoothstep(-.75,1.95,light)+.077*sin(147.*u+t*.63)+.029*sin(270.*u);
        col+=vec3(.128,.163,.153)*light*pow(y,1.52)*(.88-.52*deep);
        float depth=max(.01,1.-v);
        vec2 surface=vec2(world*.39/(depth+.51)+t*.021, .16/(depth+.13)+t*.025);
        surface+=vec2(.018*sin(10.*surface.y+2.*t),.04*cos(8.*world+2.*t));
        float caustic=texture2D(atlas,surface).b;
        float glow=pow(y,10.);
        col+=vec3(.36,.39,.31)*(caustic+.17)*glow*(1.-deep*.88);
        col*=1.-.32*dot(st-.5,st-.5);
        gl_FragColor=vec4(col,1.);
      }`
  });
  const ocean=new T.Mesh(new T.PlaneGeometry(2,2),mat);
  ocean.frustumCulled=false;
  ocean.renderOrder=-100;
  scene.add(ocean);
  return (t,x,w,h)=>{
    const strength=center=>{
      const d=Math.abs(wrap(x-center+LAP/2)-LAP/2);
      const f=clamp((SPAN*.75-d)/(SPAN*.5),0,1);
      return f*f*(3-2*f);
    };
    uniforms.view.value.set(x,w,h);
    uniforms.time.value=t;
    uniforms.blue.value=strength(SPAN);
    uniforms.deep.value=strength(2*SPAN);
  };
}
