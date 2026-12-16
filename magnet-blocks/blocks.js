export const colors = ['#ec3544','#ff8f12','#ffcd16','#19b858','#0788e7','#974de6'];
export const shapes = ['네모','세모','긴 네모','지붕','동그라미','아치'];
export const columns = 11;
export const rows = 7;
export const starter = [
  [0,4,2,0],[0,2,3,0],[0,3,4,0],[5,0,5,0],[0,5,6,0],[0,2,7,0],[0,4,8,0],
  [0,0,2,1],[2,4,3,1],[0,2,5,1],[2,3,6,1],[0,0,8,1],
  [1,2,2,2],[0,3,4,2],[0,0,5,2],[0,4,6,2],[1,2,8,2],
  [3,5,4,3],[0,2,5,3],[3,5,6,3,1],[1,0,5,4],
];

export const designs = [
  { name:'자유 놀이', plan:[] },
  { name:'숲속 집', plan:[
    [0,2,4,0],[5,3,5,0],[0,2,6,0],[2,4,4,1],[0,4,6,1],
    [3,0,4,2],[0,0,5,2],[3,0,6,2,1],[1,0,5,3],
  ] },
  { name:'자동차', plan:[
    [4,5,3,0],[4,5,7,0],[2,0,3,1],[2,0,5,1],[0,0,7,1],
    [3,4,4,2],[0,4,5,2],[3,4,6,2,1],
  ] },
  { name:'우주선', plan:[
    [1,1,5,0,2],[3,0,4,1],[0,4,5,1],[3,0,6,1,1],
    [0,2,5,2],[4,4,5,3],[1,0,5,4],
  ] },
  { name:'무지개 성', plan:starter },
];

export function block([kind, color, x, y, turn = 0]) { return {kind,color,x,y,turn}; }
export function size({kind,turn}) {
  return kind === 2 ? (turn % 2 ? [1,2] : [2,1]) : [1,1];
}
export function covers(piece, x, y) {
  const [w,h] = size(piece);
  return x >= piece.x && x < piece.x+w && y >= piece.y && y < piece.y+h;
}
export function fits(board, piece, skip = -1) {
  const [w,h] = size(piece);
  if (piece.x < 0 || piece.y < 0 || piece.x+w > columns || piece.y+h > rows) return false;
  for (let x = piece.x; x < piece.x+w; x++) {
    for (let y = piece.y; y < piece.y+h; y++) {
      if (board.some((p,i)=>i !== skip && covers(p,x,y))) return false;
    }
  }
  return true;
}
export function matches(piece, target) {
  if (!piece || target.kind !== piece.kind || target.x !== piece.x || target.y !== piece.y) return false;
  const symmetry = [1,4,2,4,1,4][piece.kind];
  return piece.turn % symmetry === target.turn % symmetry;
}
export function restore(data) {
  if (!Array.isArray(data) || data.length > columns * rows) return;
  const out = [];
  for (const piece of data) {
    if (!piece || ![piece.kind,piece.x,piece.y,piece.color,piece.turn].every(Number.isInteger) ||
        !shapes[piece.kind] || !colors[piece.color] || piece.turn < 0 || piece.turn > 3 || !fits(out,piece)) return;
    out.push(piece);
  }
  return out;
}

// Snap into the nearest vacant cell. An isolated block drops until it touches
// the floor or a neighbor. Side magnets can hold up a bridge over empty space.
export function snap(board, piece, x, y, skip = -1) {
  const [w,h] = size(piece);
  const next = {...piece, x:Math.min(columns-w,Math.max(0,Math.round(x-w/2))),
                         y:Math.min(rows-h,Math.max(0,Math.round(y-h/2)))};
  if (!fits(board,next,skip)) return;
  while (next.y > 0) {
    const touches = [[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy]) => {
      if (next.x + dx < 0 || next.x+dx+w > columns || next.y+dy+h > rows) return false;
      return !fits(board,{...next,x:next.x+dx,y:next.y+dy},skip);
    });
    if (touches) break;
    next.y--;
  }
  return next;
}
