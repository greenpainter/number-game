import * as T from 'three';
import {v, group, tube, ball, bake, cream, red, gold} from './forms.js';

function noiseTexture(){
  const pixels=new Uint8Array(256*256);
  let seed=97;
  for(let i=0;i<pixels.length;i++) {
    seed=(seed*16807)%2147483647;
    pixels[i]=seed%256;
  }
  const tex=new T.DataTexture(pixels,256,256,T.RedFormat);
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  tex.minFilter=tex.magFilter=T.LinearFilter;
  tex.needsUpdate=true;
  return tex;
}

export function makeWater(scene) {
  const uniforms = {
    t:{value:0}, ship:{value:new T.Vector2()}, motion:{value:0},
    dir:{value:1}, noiseMap:{value:noiseTexture()}
  };
  const material = new T.ShaderMaterial({
    uniforms,
    vertexShader:`
      varying vec3 world;
      void main(){
        vec4 pos = modelMatrix * vec4(position,1.);
        world = pos.xyz;
        gl_Position = projectionMatrix * viewMatrix * pos;
      }`,
    fragmentShader:`
      varying vec3 world;
      uniform float t, motion, dir;
      uniform vec2 ship;
      uniform sampler2D noiseMap;
      float noise(vec2 p){
        vec2 f=fract(p);
        return texture2D(noiseMap,(floor(p)+f*f*(3.-2.*f)+.5)/256.).r;
      }
      float shore(vec2 center, vec2 size) {
        return length((world.xz-center)/size);
      }
      void main(){
        vec2 p=world.xz;
        float depth=cameraPosition.z-world.z;
        float farSea=smoothstep(7.,32.,depth);
        vec2 uv=p*vec2(.73,2.6);
        float n=noise(uv+vec2(t*.41,t*.22));
        float n2=noise(uv*1.95-vec2(t*.36,t*.73));
        float wave=n*.56+n2*.44;
        float distanceToShore=min(min(shore(vec2(9.97,-18.),vec2(6.,3.7)),shore(vec2(-8.,-8.7),vec2(5.,3.6))),
          min(shore(vec2(35.,-14.),vec2(6.2,3.8)),shore(vec2(64.,-15.),vec2(7.,4.2))));
        float shoal=1.-smoothstep(.98,1.76,distanceToShore+.18*wave);
        float cove=noise(p*.19+vec2(.05*t,0.))*.25;
        vec3 c=mix(vec3(.04,.735,.835),vec3(.075,.52,.805),farSea);
        c=mix(c,vec3(.34,.922,.831),clamp(shoal+.52*cove+(.7-farSea)*.13,0.,1.));
        c=mix(c,vec3(.35,.80,.92),smoothstep(33.,80.,depth));
        c+=vec3(.35,.2,.1)*(wave-.54)*.49;
        c+=vec3(.05,.043,.025)*smoothstep(.69,.75,wave);
        float line=noise(uv*vec2(.9,3.3)+vec2(.8*t,t*.18));
        float glint=smoothstep(.72,.77,wave*.51+line*.49);
        float glitter=smoothstep(.8,.91,n2*.5+line*.5);
        c=mix(c,vec3(.83,1.,1.),glint*.52+glitter*.46);
        float pattern=distanceToShore+.037*n+.045*n2;
        float coast=abs(fract(pattern*6.-t*.25)-.5);
        float foam=(1.-smoothstep(.044,.092,coast))*shoal*smoothstep(.26,.7,n);
        c=mix(c,vec3(.9,1.,1.),foam*.87);
        // Broken reflection, wake and a pair of bow waves in the boat's own heading.
        vec2 q=(p-ship)*vec2(dir,1.);
        float x=.948*q.x+.318*q.y;
        float z=q.y*.948-q.x*.318;
        float edges=length(vec2(x*.495,z*1.01))+(wave-.5)*.24;
        float reflection=length(vec2((x+(line-.5)*1.55)*.51,(z-.45)*.84));
        c=mix(c,vec3(.015,.39,.54),.54*(1.-smoothstep(.68,1.45,reflection)));
        c=mix(c,vec3(.065,.515,.54),.52*(1.-smoothstep(.74,1.08,edges)));
        float hullFoam=(1.-smoothstep(.014,.092,abs(edges-1.01)))*(.34+.66*n);
        float ripple=abs(edges-1.33-.1*sin(t*2.1+x));
        hullFoam+=.55*(1.-smoothstep(.008,.026,ripple))*smoothstep(.32,.62,n2);
        float jet=(1.-smoothstep(.1,.35,abs(abs(z)-.79+x*.26+.21*n)));
        jet+=smoothstep(.32,.8,n2)*(1.-smoothstep(.25,1.1,abs(z)));
        jet*=smoothstep(-8.,-1.6,x)*(1.-smoothstep(-1.,1.8,x))*motion;
        c=mix(c,vec3(.87,1.,1.),min(1.,hullFoam+jet));
        c=mix(c,vec3(.81,.959,.993),smoothstep(44.,77.,depth));
        gl_FragColor=vec4(c,1.);
      }`
  });
  const sea=new T.Mesh(new T.PlaneGeometry(290,200),material);
  sea.position.set(32,0,-46);
  sea.rotation.x=-Math.PI/2;
  scene.add(sea);
  return (time,game)=>{
    uniforms.t.value=time;
    uniforms.ship.value.set(game.pos.x,game.pos.z);
    uniforms.motion.value=Math.min(1,game.speed*.4);
    uniforms.dir.value=game.direction;
  };
}

export function makeTackle(scene) {
  const float = group(scene);
  ball(float,red,0,.093,0,.133,.17,.133);
  tube(float,cream,0,.132,0,.14,.081,.131);
  tube(float,'#2b4556',0,.3,0,.02,.21);
  ball(float,gold,0,.41,0,.049);
  bake(float);
  const line = new T.Mesh(new T.BufferGeometry(),new T.MeshBasicMaterial({color:'#3c5063'}));
  const pts = Array.from({length:21},()=>v());
  const attr = new T.BufferAttribute(new Float32Array(pts.length*2*3),3);
  const triangles=[];
  for (let i=0;i<pts.length-1;i++){
    const a=2*i;
    triangles.push(a,a+1,a+2,a+2,a+1,a+3);
  }
  line.geometry.setAttribute('position',attr);
  line.geometry.setIndex(triangles);
  line.material.side = T.DoubleSide;
  line.frustumCulled=false;
  scene.add(line);
  const ripples=[];
  for(let i=0;i<3;i++){
    const r=new T.Mesh(new T.RingGeometry(.96,1,64),new T.MeshBasicMaterial({color:'#efffff',transparent:true,depthWrite:false}));
    r.rotation.x=-Math.PI/2;
    scene.add(r);
    ripples.push(r);
  }
  const drops = new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:'#f3ffff'}),23);
  drops.frustumCulled=false;
  scene.add(drops);
  const temp=new T.Object3D();
  return (time,start,end,angle,water,active,burst)=>{
    float.position.copy(end);
    float.rotation.z=angle;
    const to = float.localToWorld(v(0,.43,0));
    pts.forEach((p,i)=>{
      const f=i/(pts.length-1);
      p.lerpVectors(start,to,f);
      p.y-=Math.sin(f*Math.PI)*.18;
      p.x+=Math.sin(f*Math.PI)*.05;
    });
    pts.forEach((p,i)=>{
      const tangent=pts[Math.min(i+1,pts.length-1)].clone().sub(pts[Math.max(0,i-1)]).normalize();
      const dx=tangent.y*.009, dy=-tangent.x*.009;
      attr.setXYZ(i*2,p.x+dx,p.y-dy,p.z);
      attr.setXYZ(i*2+1,p.x-dx,p.y+dy,p.z);
    });
    attr.needsUpdate=true;
    ripples.forEach((r,i)=>{
      const k=(time*(active?1.34:.74)+i/3)%1;
      r.position.copy(water);
      r.position.y=.025;
      r.scale.setScalar(.18+k*(active?.99:.8));
      r.material.opacity=1-k;
      r.visible=burst>=0;
    });
    drops.visible=burst>=0 && burst<.68;
    if(drops.visible){
      for(let i=0;i<drops.count;i++){
        const d=burst*(1.15+.66*Math.sin(i*29))+.05;
        const h=burst*(3.6+Math.cos(i*15)*1.1-7.6*burst);
        temp.position.set(water.x+Math.sin(i*4)*d,h,water.z+Math.cos(i*4)*d);
        const s=(1-burst)*(.03+.039*(i%5)/4);
        temp.scale.set(s,s*1.7,s);
        temp.rotation.z=burst*Math.sin(i*4)*3.2;
        temp.updateMatrix();drops.setMatrixAt(i,temp.matrix);
      }
      drops.instanceMatrix.needsUpdate=true;
    }
  };
}
