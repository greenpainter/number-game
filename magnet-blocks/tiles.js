import { colors } from './blocks.js';

// Draw every tile in local coordinates, then rotate that same art and collision
// body during the tumble. Canvas units are one magnet wide.
const frames = [
  'M-.4 -.4 H.4 V.4 H-.4 Z',
  'M0 -.39 L.4 .4 H-.4 Z',
  'M-.9 -.4 H.9 V.4 H-.9 Z',
  'M-.4 .4 L.4 -.4 V.4 Z',
  'M.4 0 A.4 .4 0 1 0 -.4 0 A.4 .4 0 1 0 .4 0Z',
  'M-.4 .4 V-.4 H.4 V.4 H.29 V.12 A.29 .29 0 1 0 -.29 .12 V.4Z',
].map(path=>new Path2D(path));

const cache = new Map();
function sprite(kind, tint) {
  const id = kind*10 + tint;
  if (cache.has(id)) return cache.get(id);
  const canvas = document.createElement('canvas');
  const w = kind === 2 ? 2 : 1;
  canvas.width = 160*w;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.scale(160,160);
  ctx.translate(w/2,.5);
  const path = frames[kind];
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.fillStyle = colors[tint]+(kind===5?'b0':'49');
  ctx.fill(path);
  function edge(width,style,dx=0,dy=0) {
    ctx.save();
    ctx.translate(dx,dy);
    ctx.lineWidth = width;
    ctx.strokeStyle = style;
    ctx.stroke(path);
    ctx.restore();
  }
  edge(.174,colors[tint],0,.012);
  edge(.17,'#3909226b',0,.012);
  edge(.151,colors[tint],0,-.009);
  const glass = ctx.createLinearGradient(-.25,-.5,.25,.5);
  glass.addColorStop(0,'#ffffffa8');
  glass.addColorStop(.35,'#fff0');
  glass.addColorStop(.62,'#900b0030');
  glass.addColorStop(.85,'#fffeef90');
  glass.addColorStop(1,'#fff3');
  edge(.119,glass,0,-.015);
  edge(.028,'#fff9',-.018,-.028);
  edge(.025,'#59030047',.013,.022);
  if (kind !== 4) {
    function magnet(x,y,angle) {
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(angle);
      ctx.fillStyle = '#4404135c';
      ctx.fillRect(-.087,-.035,.174,.07);
      ctx.fillStyle = '#fff8dcbb';
      ctx.fillRect(-.073,-.02,.146,.02);
      ctx.restore();
    }
    magnet(0,kind===5?-.4:.4,0);
    if (kind===0 || kind===2) magnet(0,-.4,0);
    if (kind!==1) magnet(w/2-.1,0,Math.PI/2);
    if (kind!==1 && kind!==3) magnet(.1-w/2,0,Math.PI/2);
  }
  cache.set(id,canvas);
  return canvas;
}

export function drawTile(ctx, tile, x, y, unit, angle = tile.turn*Math.PI/2) {
  const w = tile.kind === 2 ? 2 : 1;
  ctx.save();
  ctx.translate(x,y);
  ctx.rotate(angle);
  ctx.drawImage(sprite(tile.kind,tile.color),-unit*w/2,-unit/2,unit*w,unit);
  ctx.restore();
}
