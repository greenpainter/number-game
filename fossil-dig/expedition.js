export const dinosaurs = [
  { name: '티라노사우루스', fact: '작은 앞발에는 손가락이 두 개씩 있어요.', color: '#138574' },
  { name: '트리케라톱스', fact: '얼굴에 뿔이 세 개나 있어요!', color: '#c85420' },
  { name: '브라키오사우루스', fact: '긴 목을 쭉 뻗어 높은 나뭇잎을 먹었어요.', color: '#6f62bd' },
];

export const parts = ['머리', '목', '갈비뼈', '앞다리', '뒷다리', '꼬리'];
export const radius = 83;
const probes = [[-48, 0], [48, 0], [0, -41], [0, 41], [-35, -32], [35, 32]];
const pits = [[192,145],[482,166],[788,131],[241,381],[534,356],[808,373]];

export function expedition(species = 0, random = Math.random) {
  const order = parts.map((_, i) => i);
  for (let i = order.length - 1; i > 0; --i) {
    const j = Math.floor(random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  const bones = order.map((part, i) => ({
    part, x: pits[i][0], y: pits[i][1], exposed: new Set(), found: false, placed: false,
  }));
  return { species, bones, mode: 'dig', found: 0, placed: 0 };
}

// Sample the whole brush path, even when the browser coalesces fast swipes.
export function stroke(from, to, draw) {
  const steps = Math.max(1, Math.ceil(Math.hypot(to.x-from.x, to.y-from.y) / 28));
  for (let i = 1; i <= steps; ++i) {
    draw(from.x + (to.x-from.x)*i/steps, from.y + (to.y-from.y)*i/steps);
  }
}

export function uncover(game, x, y) {
  if (game.mode !== 'dig') return [];
  const discovered = [];
  for (const bone of game.bones) {
    if (bone.found) continue;
    for (const [i, [dx, dy]] of probes.entries()) {
      if ((x-bone.x-dx)**2 + (y-bone.y-dy)**2 < radius**2) bone.exposed.add(i);
    }
    if (bone.exposed.size >= 5) {
      bone.found = true;
      game.found++;
      discovered.push(bone);
    }
  }
  if (game.found === parts.length) game.mode = 'ready';
  return discovered;
}

export function assemble(game) {
  if (game.mode === 'ready') game.mode = 'fit';
}

export function fit(game, part, slot) {
  if (game.mode !== 'fit' || part !== slot) return false;
  const bone = game.bones.find(b => b.part === part);
  if (!bone || bone.placed || !bone.found) return false;
  bone.placed = true;
  game.placed++;
  if (game.placed === game.bones.length) game.mode = 'complete';
  return true;
}
