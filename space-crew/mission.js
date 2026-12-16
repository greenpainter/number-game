export const parts = ['지붕', '창문', '날개', '엔진'];
export const planets = [
  {name:'새싹별', treasure:'새싹', task:'씨앗을 모아 꽃을 피워요', done:'꽃밭이 활짝 피었어요!', color:'#8ed657', light:'#e5fb76', shadow:'#20936e'},
  {name:'얼음별', treasure:'수정', task:'수정을 모아 오로라를 만들어요', done:'오로라가 춤을 춰요!', color:'#8fd6ff', light:'#effffd', shadow:'#488de0'},
  {name:'노을별', treasure:'별', task:'작은 별을 모아 별자리를 이어요', done:'반짝이는 별자리가 완성됐어요!', color:'#ffab6f', light:'#ffe0a2', shadow:'#c7584b'},
];

export class Voyage {
  phase = 'build';
  installed = new Set();
  treasures = planets.map(() => new Set());
  world = -1;
  get complete() { return this.treasures.filter(items => items.size === 3).length; }
  get ready() { return this.installed.size === parts.length; }
  get collected() { return this.treasures[this.world]; }

  fit(part) {
    if (this.phase !== 'build' || !parts[part] || this.installed.has(part)) return false;
    this.installed.add(part);
    return true;
  }

  launch() {
    if (this.phase !== 'build' || !this.ready) return false;
    this.phase = 'launch';
    return true;
  }

  orbit() {
    if (this.phase !== 'launch' && this.phase !== 'explore') return false;
    this.phase = 'orbit';
    this.world = -1;
    return true;
  }

  land(world) {
    if (this.phase !== 'orbit' || !planets[world]) return false;
    this.world = world;
    this.phase = 'explore';
    return true;
  }

  collect(id) {
    if (this.phase !== 'explore' || ![0,1,2].includes(id) || this.collected.has(id)) return false;
    this.collected.add(id);
    return true;
  }
}

// Advance toward a tap or a dragged finger at a constant distance per second.
// All distances are physical CSS pixels, so portrait and landscape behave alike.
export function approach(from, target, step) {
  const dx = target.x - from.x;
  const dy = target.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= step) return { ...target };
  return { x: from.x + dx * step / distance, y: from.y + dy * step / distance };
}
