import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const tau = Math.PI * 2;
export const rgb = value => new T.Color(value);
export const mix = (a, b, t) => rgb(a).lerp(rgb(b), Math.min(1, Math.max(0, t)));
export const clay = new T.MeshStandardMaterial({ vertexColors: true, roughness: .79 });
const shapes = new Map();

export function place(parent, object, x = 0, y = 0, z = 0) {
  object.position.set(x, y, z);
  parent.add(object);
  return object;
}

export function group(parent, ...position) {
  return place(parent, new T.Group(), ...position);
}

export function mesh(parent, geometry, material = clay, ...position) {
  const object = place(parent, new T.Mesh(geometry, material), ...position);
  object.castShadow = object.receiveShadow = true;
  return object;
}

export function paint(geometry, color) {
  const positions = geometry.attributes.position;
  const tint = new Float32Array(positions.count * 3);
  const base = rgb(color);
  for (let i = 0; i < positions.count; i++) base.toArray(tint, i * 3);
  geometry.setAttribute('color', new T.BufferAttribute(tint, 3));
  return geometry;
}

export function oval(parent, color, x, y, z, w, h = w, d = w, segments = 16) {
  if (segments>12) segments=Math.ceil(segments*.78);
  const key = color + '-' + segments;
  if (!shapes.has(key)) {
    shapes.set(key, paint(new T.SphereGeometry(1, segments, Math.ceil(segments * .6)), color));
  }
  const object = mesh(parent, shapes.get(key), clay, x, y, z);
  object.scale.set(w, h, d);
  return object;
}

// Join rigid parts in their parent's local coordinates, leaving joints independent.
export function fuse(parent, material = clay) {
  const parts = parent.children.filter(child => child.isMesh && child.material === clay);
  if (!parts.length) return;
  const buffers = parts.map(part => {
    part.updateMatrix();
    const geometry = part.geometry.clone().applyMatrix4(part.matrix);
    geometry.deleteAttribute('uv');
    parent.remove(part);
    return geometry;
  });
  return mesh(parent, mergeGeometries(buffers), material);
}

// A surface made of closed rings. Seams share vertices for smooth normals.
export function surface(parent, rows, sides, point, reverse = false) {
  const p = [], c = [], faces = [];
  for (let i = 0; i <= rows; i++) {
    for (let j = 0; j < sides; j++) {
      const [x,y,z,tint] = point(i / rows, j * tau / sides, j);
      p.push(x,y,z);
      rgb(tint).toArray(c, c.length);
      if (i === rows) continue;
      const a = i * sides + j, b = i * sides + (j+1) % sides;
      faces.push(a, b, a+sides, b, b+sides, a+sides);
    }
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  geometry.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  geometry.setIndex(reverse ? faces.reverse() : faces);
  geometry.computeVertexNormals();
  return mesh(parent, geometry);
}

// Sweep an elliptical section along a curved spine in the vertical plane.
// Each station is [forward, height, half width, half depth].
export function loft(parent, stations, paintAt, sides = 24, steps = 5) {
  const path = new T.CatmullRomCurve3(stations.map(([z,y]) => new T.Vector3(0,y,z)));
  const radii = new T.CatmullRomCurve3(stations.map(([, ,w,h=w], i) => new T.Vector3(w,h,i)));
  return surface(parent, (stations.length-1)*steps, sides, (t,a,j) => {
    const p = path.getPoint(t), n = path.getTangent(t), r = radii.getPoint(t);
    const u = Math.cos(a), v = Math.sin(a);
    const tint = typeof paintAt === 'function' ? paintAt(p.z,p.y,u,v,t,j) : paintAt;
    return [r.x*u, p.y + v*r.y*n.z, p.z - v*r.y*n.y, tint];
  });
}

export function stroke(parent, color, points, radius, edges = 8) {
  const path = new T.CatmullRomCurve3(points.map(v => new T.Vector3(...v)));
  return mesh(parent, paint(new T.TubeGeometry(path, points.length*3, radius, edges, false), color));
}

export function seeded(seed) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
