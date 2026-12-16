import { columns, size } from './blocks.js';
import { drawTile } from './tiles.js';

const { Engine, Bodies, Body, Composite, Vector, Query } = window.Matter;
const step = 1000/60;
const scale = 60;
const pixels = n => n * scale;

// Coordinates are relative to the middle of the table at floor height.
function loose(tile) {
  const [w,h] = size(tile);
  const x = pixels(tile.x + (w-columns)/2);
  const y = -pixels(tile.y + h/2);
  const angle = tile.turn * Math.PI/2;
  const material = { friction: .51, restitution: .32, frictionAir: .012 };
  let body;
  let anchor = {x:0,y:0};
  if (tile.kind === 4) {
    body = Bodies.circle(0,0,29,{ ...material, restitution:.64 });
  } else if (tile.kind === 1 || tile.kind === 3) {
    const slope = tile.kind === 3;
    body = Bodies.fromVertices(0,0,[
      {x:slope?29:0,y:-29},{x:29,y:29},{x:-29,y:29}
    ],material);
    // Matter places a triangle at its centroid, offset from the drawing center.
    anchor = {x:slope?29/3:0,y:29/3};
  } else if (tile.kind === 5) {
    body = Body.create({...material, parts:[
      Bodies.rectangle(0,-20,58,18),
      Bodies.rectangle(-23,9,12,40),
      Bodies.rectangle(23,9,12,40)
    ]});
    anchor = {...body.position};
  } else {
    body = Bodies.rectangle(0,0,tile.kind===2?118:58,58,{...material,chamfer:{radius:4}});
  }
  Body.setAngle(body,angle);
  Body.setPosition(body, Vector.add({x,y}, Vector.rotate(anchor,angle)));
  const direction = Math.random()-.5;
  Body.setVelocity(body,{x:direction*10, y:-(2+Math.random()*6)});
  Body.setAngularVelocity(body,direction*.29);
  return {tile, body, anchor};
}

export function releaseMagnets(board, width) {
  const engine = Engine.create({enableSleeping:true});
  const pieces = board.map(loose);
  const bodies = pieces.map(p=>p.body);
  const worldWidth = pixels(width);
  Composite.add(engine.world, [
    Bodies.rectangle(0,50,worldWidth+100,100,{isStatic:true}),
    ...[-1,1].map(sign=>Bodies.rectangle(sign*(worldWidth/2+30),-520,60,1250,{isStatic:true})),
    ...bodies,
  ]);
  let remainder = 0;
  return {
    advance(ms) {
      remainder += Math.min(66,ms);
      while (remainder >= step) {
        Engine.update(engine,step);
        remainder -= step;
      }
      return bodies.some(b=>!b.isSleeping);
    },
    paint(ctx, unit, center, floor) {
      for (const {tile,body,anchor} of pieces) {
        const pos = Vector.sub(body.position,Vector.rotate(anchor,body.angle));
        drawTile(ctx,tile,center+pos.x*unit/scale,floor+pos.y*unit/scale,unit,body.angle);
      }
    },
    bounce(x,y) {
      const at = {x:pixels(x-columns/2), y:-pixels(y)};
      const hit = Query.point(bodies,at);
      for (const body of hit.length ? hit : bodies) {
        window.Matter.Sleeping.set(body,false);
        Body.setVelocity(body,{x:(Math.random()-.5)*10, y:-8-Math.random()*6});
        Body.setAngularVelocity(body,Math.random()*.24-.12);
      }
    },
    clear() { Composite.clear(engine.world,false); Engine.clear(engine); },
  };
}
