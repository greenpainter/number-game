// The clearing and all picking, camera and navigation positions share world X/Z units.
export const pond = { x:-1.85, z:-8.4, w:3.9, h:2.75 };
export const trees = [
  [-11.44,-9.4,1.23],[-8.9,-11.5,1.06],[3.48,-13.94,.99],
  [10.77,-8.08,1.12],[8.65,-4.54,.79],[-10.8,.18,1.05],
  [-6.08,1.12,.69],[7.67,4.37,1.04],[10.67,7.36,.72],[-10.55,7.45,.89],
];
export const spawn = {x:-1.41,z:1.1};
export const bounds = {left:-13,right:13,back:-14,front:10};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const heading=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const obstacles = [
  {...pond,w:pond.w+.46,h:pond.h+.49},
  ...trees.map(([x,z,r])=>({x,z,w:r*.7+.37,h:r*.7+.37})),
];

function offset(p,o) {
  return {x:(p.x-o.x)/o.w,z:(p.z-o.z)/o.h};
}

function inside(p) {
  return p.x>=bounds.left && p.x<=bounds.right && p.z>=bounds.back && p.z<=bounds.front;
}

export function walkable(p) {
  return inside(p) && obstacles.every(o=>{
    const {x,z}=offset(p,o);
    return x*x+z*z>=.99999;
  });
}

export function nearest(p) {
  const q={x:clamp(p.x,bounds.left,bounds.right),z:clamp(p.z,bounds.back,bounds.front)};
  for(const o of obstacles){
    const {x,z}=offset(q,o);
    if (x*x+z*z>=1) continue;
    const angle=Math.atan2(x,z);
    for(let i=0;i<=32;i++){
      const a=angle+Math.ceil(i/2)*Math.PI/16*(i%2?-1:1);
      const edge={x:o.x+Math.sin(a)*o.w*1.002,z:o.z+Math.cos(a)*o.h*1.002};
      if(walkable(edge))return edge;
    }
  }
  return q;
}

export function clear(a,b) {
  return obstacles.every(o=>{
    const p=offset(a,o),q=offset(b,o);
    const dx=q.x-p.x,dz=q.z-p.z;
    const t=clamp(-(dx*p.x+dz*p.z)/(dx*dx+dz*dz||1),0,1);
    return (p.x+dx*t)**2+(p.z+dz*t)**2>=.99999;
  });
}

// Precompute a small visibility graph around the pond and tree trunks.
const nodes=obstacles.flatMap((o,i)=>{
  const n=i===0?24:10, scale=1.005/Math.cos(Math.PI/n);
  return Array.from({length:n},(_,k)=>({
    x:o.x+Math.sin(k*Math.PI*2/n)*o.w*scale,
    z:o.z+Math.cos(k*Math.PI*2/n)*o.h*scale,
  }));
}).filter(walkable);
const edges=nodes.map(a=>nodes.flatMap((b,i)=>a!==b && clear(a,b)?[[i,distance(a,b)]]:[]));

export function route(from, destination) {
  const to=nearest(destination);
  if(clear(from,to))return [to];
  const cost=nodes.map(p=>clear(from,p)?distance(from,p):Infinity);
  const seen=new Set(), prev=[];
  let best=Infinity,end=-1;
  while(seen.size<nodes.length) {
    let i=-1,min=best;
    for(let j=0;j<nodes.length;j++)if(!seen.has(j)&&cost[j]<min){min=cost[j];i=j}
    if(i<0)break;
    seen.add(i);
    const finish=min+distance(nodes[i],to);
    if(finish<best && clear(nodes[i],to)){best=finish;end=i}
    for(const [j,d] of edges[i])if(min+d<cost[j]){
      cost[j]=min+d;
      prev[j]=i;
    }
  }
  if(end<0)return [];
  const path=[to];
  for(let i=end;i!==undefined;i=prev[i])path.unshift(nodes[i]);
  return path;
}

export function approach(friend) {
  const side=friend.x>0 ? -1 : 1;
  const space=friend.id==='para'?3.64:3.97;
  for(const z of [.46,-.46,1.45,-1.45]){
    for(const sign of [side,-side]){
      const p={x:friend.x+sign*space,z:friend.z+z};
      if(walkable(p)&&clear(friend,p))return p;
    }
  }
  return nearest({x:friend.x+side*space,z:friend.z});
}
