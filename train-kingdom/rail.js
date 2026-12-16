// The same 9 by 5 map is transposed on portrait tablets.
export const maps = [
  { name: '햇살 마을', rows: [
    't..w...pt',
    '..p...t..',
    'S...b...G',
    '.t....p..',
    'h..t...wt',
  ] },
  { name: '연못 공원', rows: [
    'h..t..w.t',
    '..b...p..',
    '.p..p...G',
    'S..t..c..',
    '..wt....t',
  ] },
  { name: '바람 언덕', rows: [
    '..w...t.h',
    'S...t.c..',
    '.tt...p..',
    '..b..t..G',
    't...w..t.',
  ] },
  { name: '솔잎 숲', rows: [
    '.b..t..w.',
    '...r...pG',
    '.p..d....',
    'S.t...rc.',
    '...h.t...',
  ] },
  { name: '무지개 성', rows: [
    'h..c...t.',
    '.......d.',
    'S.p...r.G',
    '..b......',
    't....w.pt',
  ] },
];
export const passengers = { b: '토끼', c: '고양이', d: '강아지' };
export function mapAt(index) {
  const map = maps[index];
  const cells = map.rows.join('');
  const stops = [];
  for (let i = 0; i < cells.length; i++) if (passengers[cells[i]]) stops.push(i);
  return { ...map, cells, stops, start: cells.indexOf('S'), end: cells.indexOf('G') };
}
export function adjacent(a, b) {
  return Math.abs(a % 9 - b % 9) + Math.abs(Math.floor(a / 9) - Math.floor(b / 9)) === 1;
}
export function ready(map, route) {
  return route.at(-1) === map.end && map.stops.every(i => route.includes(i));
}

// Snapping across several cells also lets a child build with taps alone.
export function connect(map, route, target) {
  if (target < 0 || target >= map.cells.length || route.at(-1) === target) return route;
  if (route.includes(target)) return route.slice(0, route.indexOf(target) + 1);
  if (route.at(-1) === map.end || /[tpwrh]/.test(map.cells[target])) return route;
  const seen = new Set(route);
  const queue = [route];
  for (let i = 0; i < queue.length; i++) {
    const path = queue[i];
    const here = path.at(-1);
    for (const next of [here+1, here-9, here+9, here-1]) {
      const cell = map.cells[next];
      if (!cell || seen.has(next) || !adjacent(here, next) || /[tpwrh]/.test(cell)) continue;
      if (next === map.end && (next !== target || !map.stops.every(s => path.includes(s)))) continue;
      if (next === target) return path.concat(next);
      seen.add(next);
      queue.push(path.concat(next));
    }
  }
  return route;
}

// Help can reroute around a dead end without closing off the next station.
export function suggestedRoute(map, route) {
  function visit(path) {
    if (ready(map, path)) return path;
    const remaining = map.stops.filter(s => !path.includes(s));
    for (const stop of remaining.length ? remaining : [map.end]) {
      const extended = connect(map, path, stop);
      if (extended === path) continue;
      const result = visit(extended);
      if (result) return result;
    }
  }
  for (let length = route.length; length; length--) {
    const attempt = visit(route.slice(0, length));
    if (attempt) return attempt;
  }
  return route;
}
