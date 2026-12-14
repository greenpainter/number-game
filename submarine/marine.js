import * as T from 'three';
import { group, V, cos, sin, PI, TAU } from './shapes.js';

// Character surfaces are painted once in their own coordinates. The same map
// is carried along when a spine bends or a tentacle curls.
export function paint(bounds, draw, resolution=512) {
  const [left,bottom,right,top]=bounds;
  const canvas=document.createElement('canvas');
  const w=right-left,h=top-bottom;
  canvas.width=w<h*.68?resolution/2:resolution;
  canvas.height=h<w*.68?resolution/2:resolution;
  const c=canvas.getContext('2d');
  c.scale(canvas.width/w,-canvas.height/h);
  c.translate(-left,-top);
  c.lineCap=c.lineJoin='round';
  function colors(gradient,stops) {
    stops.forEach((color,i)=>Array.isArray(color)
      ?gradient.addColorStop(color[0],color[1])
      :gradient.addColorStop(i/(stops.length-1),color));
    return gradient;
  }
  const grad=(x,y,x2,y2,...stops)=>colors(c.createLinearGradient(x,y,x2,y2),stops);
  const fill=color=>{c.fillStyle=color;c.fillRect(left,bottom,w,h)};
  const path=(d,color,stroke,size)=>{
    const shape=new Path2D(d);
    if(color){c.fillStyle=color;c.fill(shape)}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=size;c.stroke(shape)}
  };
  const oval=(x,y,a,b,color,r=0)=>{
    c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fillStyle=color;c.fill();
  };
  const soft=(x,y,a,b,color)=>{
    c.save();c.translate(x,y);c.scale(a,b);
    const brush=colors(c.createRadialGradient(0,0,0,0,0,1),[color,color.slice(0,7)+'00']);
    oval(0,0,1,1,brush);c.restore();
  };
  draw({c,grad,fill,path,oval,soft});
  const map=new T.CanvasTexture(canvas);
  map.anisotropy=2;
  return {map,uv:(x,y)=>[(x-left)/w,(y-bottom)/h]};
}

const vertexShader=`
  varying vec2 coord;
  varying vec3 N;
  uniform float clock,energy,phase;
  uniform vec3 flex;
  uniform int motion;
  void main(){
    coord=uv;
    vec3 p=position;
    vec3 n=normal;
    if(motion==1 || motion==2){
      // A travelling wave grows from the peduncle towards the tail.
      float s=max(0.,(flex.x-p.x)/flex.y);
      float a=clock+phase-s*1.55;
      float k=flex.z*(1.+.69*energy);
      float shift=k*s*s*sin(a);
      float slope=-k*s*(2.*sin(a)-1.55*s*cos(a))/flex.y;
      if(motion==1){p.z+=shift; n.x-=n.z*slope;}
      else {p.y+=shift;n.x-=n.y*slope;}
    }else if(motion==3){
      float u=uv.x;
      float angle=clock+phase-u*4.7;
      p+=flex*vec3(sin(angle),cos(angle*.84),cos(angle))*u*u*(1.+energy);
    }else if(motion==4){
      float w=abs(p.y);
      float a=clock-2.14*w+.74*p.x;
      float k=.27+.12*energy;
      p.z+=k*sin(a)*w*w;
      n.y-=k*(2.*w*sin(a)-2.14*w*w*cos(a))*sign(p.y)*n.z;
    }
    N=normalMatrix*n;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`;
const fragmentShader=`
  varying vec2 coord;
  varying vec3 N;
  uniform sampler2D pattern;
  uniform float gloss, shine, opacity;
  void main(){
    vec3 n=normalize(N);
    if(!gl_FrontFacing)n=-n;
    vec3 pigment=texture2D(pattern,coord).rgb;
    float d=dot(n,normalize(vec3(-.41,.78,.51)));
    float shade=smoothstep(-.84,.87,d);
    float edge=pow(max(0.,1.-abs(n.z)),2.4);
    float glossAngle=max(0.,dot(n,normalize(vec3(-.39,.6,.75))));
    float highlight=pow(glossAngle,15.)*.135+pow(glossAngle,105.)*.43;
    float crown=smoothstep(-.34,.97,n.y-.24*n.x);
    float sky=smoothstep(.12,.87,n.y);
    float contact=pow(max(0.,-n.y),5.);
    vec3 color=pigment*mix(vec3(.56,.53,.71),vec3(1.075,1.045,.99),shade);
    color+=vec3(.021,.013,.072)*(1.-shade);
    color+=vec3(.0,.14,.23)*contact;
    color+=vec3(.06,.16,.21)*sky*sky;
    color+=edge*mix(vec3(.08,.14,.23),vec3(.50,.88,1.),crown);
    color+=gloss*vec3(1.,.99,.94)*highlight;
    color=mix(color,pigment,shine);
    gl_FragColor=vec4(color,opacity+(1.-opacity)*edge);
  }`;

export function finish(parent,geo,ink,style={}) {
  const {motion=0,flex=[0,0,0],phase=0,gloss=1,shine=0,opacity=1}=style;
  const mat=new T.ShaderMaterial({
    vertexShader,fragmentShader,side:T.DoubleSide,
    transparent:opacity<1,depthWrite:opacity===1,
    uniforms:{
      pattern:{value:ink.map},clock:{value:0},energy:{value:0},gloss:{value:gloss},
      motion:{value:motion},flex:{value:V(...flex)},phase:{value:phase},
      shine:{value:shine},opacity:{value:opacity}
    }
  });
  const mesh=new T.Mesh(geo,mat);
  parent.add(mesh);
  return mesh;
}

// Build a closed ring of vertices for each cross section. UV seams on
// tentacles deliberately run underneath to hide the join.
export function grid(rows,cols,sample,reverse=false,seam=false) {
  const xyz=[],tex=[],indices=[];
  const width=cols+Number(seam);
  for(let i=0;i<=rows;i++)for(let j=0;j<width;j++){
    const [x,y,z,u,v]=sample(i/rows,j/cols);
    xyz.push(x,y,z);tex.push(u,v);
    if(i&&j<cols){
      const a=i*width+j,b=i*width+(j+1)%width;
      if(reverse)indices.push(a-width,a,b-width,b-width,a,b);
      else indices.push(a-width,b-width,a,b-width,b,a);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(tex,2));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

// Interpolated stations are [length, upper edge, lower edge, half depth,
// depth offset]. Closely spaced stations control noses, lips and flukes.
function section(profile,t) {
  const end=profile.length-1,f=t*end,i=Math.min(end-1,Math.floor(f)),s=f-i;
  const a=profile[Math.max(i-1,0)],b=profile[i],c=profile[i+1],d=profile[Math.min(end,i+2)];
  return [0,1,2,3,4].map(k=>{
    const x=b[k]||0,y=c[k]||0;
    const m=(y-(a[k]||0))*.5,n=((d[k]||0)-x)*.5;
    return x+(y-x)*s*s*(3-2*s)+s*(1-s)*(m*(1-s)-n*s);
  });
}
export function loft(parent,profile,ink,options={}) {
  const {vertical=false,sides=36,steps=profile.length*5}=options;
  let last=-1,row;
  const geo=grid(steps,sides,(t,v)=>{
    if(last!==t){last=t;row=section(profile,t)}
    const [axis,hi,lo,depth,offset]=row;
    const p=(hi+lo)*.5+(hi-lo)*.5*cos(TAU*v);
    const x=vertical?p:axis, y=vertical?axis:p;
    const z=offset+Math.max(.0001,depth)*sin(TAU*v);
    return [x,y,z,...ink.uv(x,y)];
  },vertical);
  const mesh=finish(parent,geo,ink,options);
  // Depth at any projected point, used to fit the eye sockets to each face.
  mesh.front=(x,y)=>{
    let l=0,r=1;
    for(let i=0;i<15;i++){
      const m=(l+r)/2;
      if(section(profile,m)[0]<(vertical?y:x))l=m;else r=m;
    }
    const [,hi,lo,radius,offset]=section(profile,(l+r)/2);
    const v=((vertical?x:y)*2-hi-lo)/Math.max(.0001,hi-lo);
    return offset+radius*Math.sqrt(Math.max(0,1-v*v));
  };
  return mesh;
}

export function stroke(mesh,time,play){
  const u=mesh.material.uniforms;
  u.clock.value=time;u.energy.value=play;
}

const iris=new Map();
const lens=new T.SphereGeometry(1,32,22);
const p=lens.attributes.position;
for(let k=0;k<p.count;k++)lens.attributes.uv.setXY(k,(p.getX(k)+1)*.5,(p.getY(k)+1)*.5);
export function eye(parent,x,y,z,size,color='#22779a',yaw=0){
  if(!iris.has(color))iris.set(color,paint([-1,-1,1,1],({fill,oval,grad,path})=>{
    fill('#251430');
    oval(.015,-.083,.937,.887,grad(0,.86,0,-1,'#ffd8ab','#ffffff','#c2def4'));
    oval(.069,.045,.815,.889,'#160f27');
    oval(.069,-.014,.746,.784,grad(0,.35,0,-.87,'#211630',color,'#9cfafa'));
    oval(.074,.127,.624,.666,'#100d23');
    oval(-.183,.44,.239,.206,'#fff',.43);
    oval(.395,.115,.105,.119,'#c9ffff');
    oval(.442,-.352,.058,.049,'#fffbdc');
    path('M-.47 -.435 Q-.28 -.70 .104 -.59',null,'#ffffff99',.04);
  },192));
  const pivot=group(parent,x,y,z);
  pivot.rotation.y=yaw;
  const globe=finish(pivot,lens,iris.get(color),{shine:.86,gloss:.62});
  globe.scale.set(size,size*1.09,size*.56);
  return (t,play)=>{
    const w=(t+1.24)%4.29;
    const blink=Math.max(0,1-Math.abs(w-2.89)/.105);
    pivot.scale.y=1-.933*blink+.056*play;
    pivot.rotation.z=.035*sin(t*1.9);
  };
}
export function faceEye(parent,mesh,x,y,r,color,yaw=.22){
  return eye(parent,x,y,mesh.front(x,y)+r*.049,r,color,yaw);
}

export function cheek(art,x,y,w=.115){
  const {soft,oval}=art;
  soft(x,y,w*1.32,w*.765,'#fc4958c0');
  oval(x,y,w*.673,w*.306,'#ff9685b8',.08);
  oval(x-w*.245,y+.009,.013,.008,'#ffffec99');
}
export function laugh({c,path},x,y,s=1,angle=0){
  c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
  path('M-.107 .012 Q-.015 -.034 .108 .023 Q.049 -.126 -.024 -.092 Q-.079 -.075 -.107 .012','#4d1b36','#471935',.014);
  path('M-.066 -.053 Q-.013 -.026 .054 -.052 Q-.005 -.121 -.066 -.053','#ff7284');
  path('M-.12 .003 Q-.116 .02 -.095 .023',null,'#502038',.016);
  c.restore();
}

// A ribbed fin between two cubic rails with a curved trailing edge.
// Thickness decays at both edges, so side views still have a soft outline.
function bezier(curve,t) {
  const u=1-t;
  return [0,1,2].map(k=>u*u*u*(curve[0][k]||0)+3*u*u*t*(curve[1][k]||0)+3*u*t*t*(curve[2][k]||0)+t*t*t*(curve[3][k]||0));
}
const finMaps=new Map();
export function fin(parent,upper,lower,colors,style={}){
  const {bow=0,thickness=.052,ribs=7,scallop=0}=style;
  const key=JSON.stringify([colors,ribs]);
  if(!finMaps.has(key))finMaps.set(key,paint([0,0,1,1],({fill,grad,path})=>{
    fill(grad(0,0,1,0,...colors));
    for(let i=1;i<=ribs;i++){
      const v=i/(ribs+1);
      path('M.08 '+v+' Q.52 '+(v-.018)+' .942 '+v,null,'#fff4bf51',.014);
    }
    path('M0 .97 Q.66 .91 1 .972',null,'#fff7a866',.035);
  },192));
  const geo=grid(22,32,(u,v)=>{
    const a=TAU*v,f=.5+.5*cos(a);
    const t=u+Math.pow(u,4)*(bow*sin(PI*f)+scallop*sin(TAU*ribs*f));
    const high=bezier(upper,t),low=bezier(lower,t);
    const xyz=low.map((val,k)=>val+(high[k]-val)*f);
    xyz[2]+=sin(a)*thickness*(.22+.78*sin(PI*(u*.81+.17)))*(1-u**8);
    return [...xyz,u,f];
  },upper[3][0]+lower[3][0]<upper[0][0]+lower[0][0]);
  return finish(parent,geo,finMaps.get(key),style);
}

export function tendril(parent,points,radii,ink,style={}) {
  const path=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  const n=style.steps||34;
  const frames=path.computeFrenetFrames(n,false);
  const geo=grid(n,style.sides||12,(u,v)=>{
    const k=Math.round(u*n),a=TAU*v;
    const i=Math.min(radii.length-2,Math.floor(u*(radii.length-1)));
    const r=T.MathUtils.lerp(radii[i],radii[i+1],u*(radii.length-1)-i);
    const pt=path.getPointAt(u);
    pt.addScaledVector(frames.normals[k],r*cos(a));
    pt.addScaledVector(frames.binormals[k],r*sin(a));
    return [pt.x,pt.y,pt.z,u,v];
  },false,true);
  return finish(parent,geo,ink,style);
}
