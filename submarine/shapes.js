import * as T from 'three';

export const { cos, sin, PI } = Math;
export const TAU = PI * 2;
export const V = (x, y, z) => new T.Vector3(x, y, z);

export function group(parent, x = 0, y = 0, z = 0) {
  const g = new T.Group();
  g.position.set(x, y, z);
  if (parent) parent.add(g);
  return g;
}

// Bake each rigid part separately. A whole school, coral bed or character body
// costs one draw call, while fins, eyelids and the propeller keep their pivots.
const clay = new T.ShaderMaterial({
  vertexColors: true,
  vertexShader: `
    varying vec3 tint, n;
    void main(){
      tint = color;
      n = normalMatrix * normal;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
    }`,
  fragmentShader: `
    varying vec3 tint, n;
    void main(){
      vec3 N = normalize(n);
      float sun = dot(N, normalize(vec3(-.45,.79,.55)));
      float d = smoothstep(-.78,.97,sun);
      vec3 shade = mix(vec3(.59,.60,.78),vec3(1.09,1.06,1.0),d);
      float rim = pow(max(0.,1.0-abs(N.z)),3.0);
      float spec = clamp(dot(N,normalize(vec3(-.34,.57,.75))),0.,1.);
      float glow = smoothstep(.0,1.,N.y*.67-N.x*.35+.33);
      vec3 c = tint * shade + vec3(.01,.022,.065)*(1.-d);
      c += vec3(.37,.71,.86)*rim*(.16+.44*glow);
      c += vec3(1.,.97,.83)*(.12*pow(spec,9.)+.21*pow(spec,78.));
      gl_FragColor = vec4(c,1.);
    }`,
});

const sphere = new T.SphereGeometry(1, 24, 16);
const bead = new T.SphereGeometry(1, 12, 8);
const pebble = new T.SphereGeometry(1, 9, 6);
export function piece(parent, geo, color, x=0, y=0, z=0, sx=1, sy=sx, sz=sx) {
  const obj = new T.Object3D();
  obj.userData.shape = { geo, color };
  obj.position.set(x,y,z);
  obj.scale.set(sx,sy,sz);
  parent.add(obj);
  return obj;
}
export function ball(g,c,x,y,z,w,h=w,d=w,angle=0) {
  const part = piece(g, w < .13 && h < .13 ? bead : sphere, c, x,y,z,w,h,d);
  part.rotation.z = angle;
  return part;
}
export function dot(g,c,x,y,z,w,h=w,d=w,angle=0) {
  const part = piece(g,pebble,c,x,y,z,w,h,d);
  part.rotation.z = angle;
  return part;
}
export function ring(g,c,x,y,z,r,w,arc=TAU,start=0) {
  const geo = new T.TorusGeometry(r,w,10,Math.ceil(46*arc/TAU),arc);
  const part = piece(g,geo,c,x,y,z);
  part.rotation.z = start;
  return part;
}
export function tube(g,c,r,pts,steps=15,segments=8) {
  const path = new T.CatmullRomCurve3(pts.map(p => V(...p)));
  return piece(g, new T.TubeGeometry(path,steps,r,segments,false), c);
}

// A loft along x, with independently shaped height and depth per section.
export function hull(g,c,sections,rows=32,sides=24) {
  const p = [], indices = [];
  const profile = new T.CatmullRomCurve3(sections.map(([x,y,h])=>V(x,y,h)));
  const depth = new T.CatmullRomCurve3(sections.map(([x,y,h,d=h])=>V(x,y,d)));
  for(let i=0;i<=rows;i++){
    const {x,y,z:h} = profile.getPoint(i/rows);
    const d = depth.getPoint(i/rows).z;
    for(let j=0;j<sides;j++){
      const a = TAU*j/sides;
      p.push(x,y+h*cos(a),d*sin(a));
      if(i){
        const b = i*sides+j, n = i*sides+(j+1)%sides;
        indices.push(b-sides,n-sides,b, n-sides,n,b);
      }
    }
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return piece(g,geo,c);
}
export function bake(g) {
  const pos=[], norm=[], colors=[], idx=[];
  const v=V(), m=new T.Matrix3();
  const collect=(obj,parentMatrix)=>{
    obj.updateMatrix();
    const mat = new T.Matrix4().multiplyMatrices(parentMatrix,obj.matrix);
    if(obj.userData.shape){
      const {geo,color} = obj.userData.shape;
      const {position,normal} = geo.attributes;
      const tint = new T.Color(color).convertLinearToSRGB();
      const offset = pos.length/3;
      m.getNormalMatrix(mat);
      for(let k=0;k<position.count;k++){
        v.fromBufferAttribute(position,k).applyMatrix4(mat);
        pos.push(v.x,v.y,v.z);
        v.fromBufferAttribute(normal,k).applyNormalMatrix(m);
        norm.push(v.x,v.y,v.z);
        colors.push(tint.r,tint.g,tint.b);
      }
      if(geo.index) for(const i of geo.index.array) idx.push(i+offset);
      else for(let i=0;i<position.count;i++) idx.push(i+offset);
    }
    for(const child of obj.children) collect(child,mat);
  };
  for(const obj of [...g.children]){
    if(obj.userData.rigid) continue;
    collect(obj,new T.Matrix4());
    g.remove(obj);
  }
  if(pos.length){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(idx);
    g.add(new T.Mesh(geo,clay));
  }
  g.userData.rigid = true;
  return g;
}

export function star(g,c,x,y,z,r,angle=0) {
  for(let k=0;k<5;k++){
    const a = TAU*k/5 + angle;
    dot(g,c,x-sin(a)*r*.42,y+cos(a)*r*.42,z,r*.255,r*.58,r*.19,a);
  }
  dot(g,c,x,y,z+r*.03,r*.45,r*.45,r*.23);
}

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
