import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export const pi = Math.PI;
export const v = (x,y,z) => new T.Vector3(x,y,z);
export const cream = '#fff7db', blue = '#225294', ink = '#253653', red = '#f44c35', gold = '#ffb71c';
export function group(parent, x=0, y=0, z=0) {
  const g = new T.Group();
  parent?.add(g);
  g.position.set(x,y,z);
  return g;
}
const paint = new T.MeshStandardMaterial({vertexColors:true, roughness:.74});
const shades = new Map();
export function part(g, geometry, color, x=0, y=0, z=0) {
  if (!shades.has(color)) shades.set(color, new T.MeshStandardMaterial({color, roughness:.67}));
  const mesh = new T.Mesh(geometry, shades.get(color));
  mesh.position.set(x,y,z);
  mesh.castShadow = mesh.receiveShadow = true;
  g.add(mesh);
  return mesh;
}
export function ball(g,c,x,y,z,a,b=a,d=a,res=16) {
  const m = part(g,new T.SphereGeometry(1,res,Math.max(6,res*.625)),c,x,y,z);
  m.scale.set(a,b,d);
  return m;
}
export function block(g,c,x,y,z,w,h,d,r=.025) {
  r = Math.min(w*.49,h*.49,d*.49,r);
  const geo = new T.BoxGeometry(w,h,d,r?5:1,r?5:1,r?5:1);
  if (r) {
    const p = geo.attributes.position, n = geo.attributes.normal;
    const half = v(w*.5-r,h*.5-r,d*.5-r), low = half.clone().negate();
    for(let i=0; i<p.count; i++){
      const pt = v().fromBufferAttribute(p,i);
      // Keep the large central faces planar, round only the border.
      for(const axis of ['x','y','z']){
        const f = pt[axis]/(half[axis]+r);
        pt[axis] = Math.sign(f)*(half[axis]+r*Math.max(0,(Math.abs(f)-.2)/.8));
      }
      const center = pt.clone().clamp(low,half);
      const norm = pt.sub(center).normalize();
      const at = center.addScaledVector(norm,r);
      p.setXYZ(i,at.x,at.y,at.z);
      n.setXYZ(i,norm.x,norm.y,norm.z);
    }
  }
  return part(g,geo,c,x,y,z);
}
export function tube(g,c,x,y,z,r,h,top=r,n=20) {
  return part(g,new T.CylinderGeometry(top,r,h,n),c,x,y,z);
}
export function stick(g,c,a,b,r,top=r,n=12) {
  const vec = b.clone().sub(a), mid = a.clone().lerp(b,.5);
  const m = tube(g,c,mid.x,mid.y,mid.z,r,vec.length(),top,n);
  m.quaternion.setFromUnitVectors(v(0,1,0),vec.normalize());
  return m;
}
export function rope(g,c,points,r=.02,steps=16,closed=false) {
  const path = new T.CatmullRomCurve3(points.map(p=>v(...p)), closed);
  return part(g,new T.TubeGeometry(path,steps,r,7,closed),c);
}
export function ring(g,c,x,y,z,r,t,arc=pi*2) {
  return part(g,new T.TorusGeometry(r,t,10,Math.max(6,Math.ceil(6*r/t*arc/(pi*2))),arc),c,x,y,z);
}
export function lifeRing(g,x,y,z,s) {
  const buoy = group(g,x,y,z);
  buoy.scale.setScalar(s);
  ring(buoy,cream,0,0,0,.79,.22);
  for(let i=0;i<4;i++) ring(buoy,red,0,0,0,.79,.235,.75).rotation.z = i*pi/2-.375;
  return buoy;
}

// Flatten rigid parts to a single vertex-colored draw call. Articulated pieces stay separate.
export function bake(g, casts=true) {
  const pieces = [];
  g.updateWorldMatrix(true,true);
  const inv = g.matrixWorld.clone().invert();
  g.traverse(obj=>{
    if (!obj.isMesh) return;
    const geo = obj.geometry.index ? obj.geometry.toNonIndexed() : obj.geometry.clone();
    geo.deleteAttribute('uv');
    geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld));
    if(!geo.attributes.color){
      const colors = new Float32Array(geo.attributes.position.count*3);
      for(let k=0;k<colors.length;k+=3) obj.material.color.toArray(colors,k);
      geo.setAttribute('color',new T.BufferAttribute(colors,3));
    }
    pieces.push(geo);
    obj.geometry.dispose();
  });
  const merged = new T.Mesh(mergeGeometries(pieces),paint);
  merged.castShadow = casts;
  merged.receiveShadow = true;
  g.clear();
  g.add(merged);
  return g;
}
