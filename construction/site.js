export const projects = [
  { name: '햇살 유치원', floors: 3, colors: ['#ff8650','#ffcc47','#e74b4c'], sky: '#8cdffc' },
  { name: '바다 호텔', floors: 4, colors: ['#3c9fce','#46cece','#64d6ed','#3979bf'], sky: '#77ccef' },
  { name: '별빛 성', floors: 5, colors: ['#9173c4','#bd8cda','#ee94b8','#ffb4ca','#8b67ca'], sky: '#f1b7a0' },
];

export function newSite(index = 0) {
  return { index: index % projects.length, phase: 'dig', load: 0, floors: 0 };
}

export function advance(site) {
  switch (site.phase) {
    case 'dig': return { ...site, phase: 'load' };
    case 'load': return { ...site, phase: site.load < 2 ? 'dig' : 'drive', load: site.load + 1 };
    case 'drive': return { ...site, phase: 'dump' };
    case 'dump': return { ...site, phase: 'build', load: 0 };
    case 'build': return { ...site, phase: site.floors + 1 === projects[site.index].floors ? 'done' : 'build', floors: site.floors + 1 };
    case 'done': return newSite(site.index + 1);
  }
}

export function destination(site) {
  switch (site.phase) {
    case 'dig': return { x: 530, y: 419 + 10 * site.load };
    case 'load': return { x: 795, y: 252 - 18 * site.load };
    case 'drive': return { x: 1030, y: 265 };
    case 'dump': return { x: 524, y: 421 };
    case 'build': return { x: 540, y: 453 - 74 * site.floors };
  }
}

export function nearTarget(site, point) {
  const target = destination(site);
  if (!target) return false;
  const width = site.phase === 'build' ? 100 : 145;
  return Math.abs(target.x - point.x) < width && Math.abs(target.y - point.y) < 118;
}

// Solve a fixed-length two-link arm, folding the elbow above the bucket.
export const boom = 318;
export const stick = 294;
export function reach({ x, y }) {
  const dx = x - 315, dy = y - 396;
  const d = Math.max(120, Math.min(boom + stick, Math.hypot(dx, dy)));
  const angle = Math.atan2(dy, dx);
  const cos = Math.max(-1, Math.min(1, (d*d + boom*boom - stick*stick) / (2*d*boom)));
  const a = angle - Math.acos(cos);
  const elbow = { x: 315 + Math.cos(a)*boom, y: 396 + Math.sin(a)*boom };
  const tip = { x: 315 + d*Math.cos(angle), y: 396 + d*Math.sin(angle) };
  const b = Math.atan2(tip.y - elbow.y, tip.x - elbow.x);
  return { elbow, tip, a: a * 180 / Math.PI, b: b * 180 / Math.PI };
}
